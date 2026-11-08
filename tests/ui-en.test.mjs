// The English interface: every view is opened with an English-language store, and the test fails if any
// Persian text is left (visible text, titles, placeholders, aria labels) or any text has no translation.
// Run with: npm test
import { test as nodeTest, after } from "node:test";
// The app is Persian-only for now (FA_ONLY in index.html), so these English-interface tests are skipped.
// Set FA_ONLY to false and remove this skip to bring the English interface back.
const test = (name, fn) => nodeTest(name, { skip: "Persian-only interface (FA_ONLY)" }, fn);
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { JSDOM, VirtualConsole } from "jsdom";
import { createFakeDb } from "./fake-db.mjs";
import { fillStore, TABS, ROOT, UID } from "./fixture.mjs";

const html = readFileSync(fileURLToPath(new URL("../index.html", import.meta.url)), "utf8");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const FA = /[؀-ۿ]/;
const open = [];
after(() => { for (const a of open) a.close(); });
async function until(fn, what, ms = 4000) {
  const t0 = Date.now();
  for (;;) { const v = fn(); if (v) return v; if (Date.now() - t0 > ms) throw new Error("timed out waiting for " + what); await sleep(10); }
}
function boot(db) {
  const errors = [];
  const vc = new VirtualConsole(); vc.on("jsdomError", e => errors.push(e.message));
  const dom = new JSDOM(html, { url: "https://example.test/#plan", runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) { w.scrollTo = () => {}; w.claude = { use: async n => n === "db" ? db : n === "user" ? { id: async () => UID } : n === "downloads" ? { save: async () => {} } : null }; } });
  const w = dom.window, d = w.document;
  const app = { w, d, errors, close: () => { db._listeners.clear(); w.close(); } };
  app.go = async hash => { w.location.hash = hash; await sleep(120); };
  app.button = label => [...d.querySelectorAll("button, [role=button]")].find(b => b.textContent.trim().startsWith(label));
  app.click = async label => { const b = await until(() => app.button(label), "button " + label); b.click(); await sleep(120); };
  /* Persian left anywhere a reader or a screen reader meets it. */
  app.persian = where => {
    const bad = [];
    for (const n of [d.querySelector("header.top"), d.querySelector("nav.tabs"), d.querySelector("#view"), ...d.querySelectorAll(".modal, .wpop")].filter(Boolean)) {
      const walker = d.createTreeWalker(n, w.NodeFilter.SHOW_TEXT);
      // The language menus name each language in itself (فارسی), as language pickers do.
      for (let x = walker.nextNode(); x; x = walker.nextNode()) if (FA.test(x.textContent) && !(x.parentElement.closest("#suUi, #setUi") && x.textContent === "فارسی")) bad.push(x.textContent.trim().slice(0, 80));
      for (const e of [n, ...n.querySelectorAll("*")]) for (const a of ["placeholder", "title", "aria-label"]) { const v = e.getAttribute(a); if (v && FA.test(v)) bad.push(a + ": " + v.slice(0, 80)); }
    }
    if (FA.test(d.title)) bad.push("title: " + d.title);
    if (bad.length) app.found.push(where + ": " + bad.join(" | "));
    if (w.tx.missing.size) app.found.push(where + " (no translation): " + [...w.tx.missing].join(" | "));
    w.tx.missing.clear();
  };
  app.found = [];
  app.done = () => assert.deepEqual(app.found, [], "Persian text left in the English interface");
  open.push(app);
  return app;
}
async function englishStore(course) {
  const db = createFakeDb();
  await fillStore(db, { ui: "en", course });
  const c = `${ROOT}/course-${course}`, sv = course === "sv";
  const ex = sv ? ["Jag är trött.", "Idag arbetar jag hemma."] : ["I am tired.", "Today I work at home."];
  // A saved lesson in the English format, with the course language marked ⟦…⟧, and a shadowing text.
  for (const id of ["w2-d3", "w2-d6", "w1-d1"]) await db.doc(`${c}/lessons/${id}`).set({ week: 2, part: 3, level: "A1", created: 1,
    text: `Today's topic: ⟦${ex[0]}⟧ and word order\nExplanation: The verb comes second, as in ⟦${ex[1]}⟧.\nPattern: ⟦${ex[1]}⟧\nExamples:\n1. ⟦${ex[0]}⟧ — I am tired.\nCommon mistakes: wrong ⟦x⟧, right ⟦y⟧\nSelf-check: 1. Say ⟦${ex[0]}⟧\nAnswers: 1. ⟦${ex[0]}⟧` });
  await db.doc(`${c}/lessons/p2-d3`).set({ kind: "pron", week: 2, part: 3, level: "A1", title: sv ? "En dag" : "A day", focus_fa: "Listen for the long vowels.", sentences: [{ sv: ex[0], fa: "I am tired.", tip_fa: "long a" }], created: 1 });
  // A checked drill, so its results are shown.
  await db.doc(`${c}/drills/current`).set({ t0: 1, updated: 1, answers: ["x", ""], items: [
    { cat: sv ? "v2" : "tense", kind: "fill", instruction_fa: "Fill in ⟦är⟧.", prompt: "Jag ___ trött.", answer: "är", alt: [], gap_fa: "am", hint_fa: "the verb ⟦vara⟧" },
    { cat: "other", kind: "translate", instruction_fa: "Translate.", prompt: "I am tired.", answer: ex[0], alt: [], hint_fa: "" }],
    results: [{ ok: false, correct: "är", feedback_fa: "Use ⟦är⟧.", cat: sv ? "v2" : "tense" }, { ok: true, correct: ex[0], feedback_fa: "", cat: "other" }] });
  return db;
}

for (const course of ["sv", "en"]) {
  test(`English interface, ${course} course: every view is in English`, async () => {
    const db = await englishStore(course), app = boot(db);
    await until(() => app.d.querySelector("#view").textContent.includes("Day's tasks"), "plan in English");
    assert.equal(app.d.querySelector(".wrap").dir, "ltr");
    assert.equal(app.d.querySelector("nav.tabs").dir, "ltr");
    for (const tab of TABS) { await app.go("#" + tab); app.persian("#" + tab); }
    // Course days: today, the week test (day 7), a past day and a future day.
    await app.go("#plan");
    for (const n of [7, 1, 20, 56]) { const chip = app.d.querySelector(`.dchip[data-n="${n}"]`); chip.click(); await sleep(80); app.persian("plan day " + n); }
    await app.go("#lesson"); await app.click("Today's lesson"); app.persian("lesson");
    // Sub-views.
    await app.go("#cards"); await app.click("Review"); app.persian("card review");
    app.d.querySelector(".card-stage").click(); await sleep(120); app.persian("card shown");
    await app.click("End review"); await sleep(100);
    await app.go("#plan"); await app.go("#leitner"); await app.click("Start practice"); app.persian("leitner");
    await app.click("Show the meaning"); app.persian("leitner shown"); await app.click("End practice");
    // The reading page lists only the texts of the selected day; the fixture text is from yesterday.
    await app.go("#reading"); app.persian("reading, no text today"); assert.equal(app.d.querySelector(".rlist"), null);
    // Practice pages have no day buttons: the day is chosen in the plan.
    assert.equal(app.button("← Previous day"), undefined);
    await app.go("#plan"); app.d.querySelector(`.dchip[data-n="${app.w.todayN() - 1}"]`).click(); await sleep(80);
    await app.go("#reading"); app.d.querySelector(".rlist button").click(); await sleep(120); app.persian("reading text");
    app.d.querySelector(".opts button").click(); await sleep(120); app.persian("reading answered");
    await app.go("#verbs"); app.d.querySelector("#view .li.open").click(); await sleep(120); app.persian("verb table");
    await app.go("#talk"); app.persian("conversation list");
    await app.click("Free conversation"); await app.click("By voice in ChatGPT"); app.persian("free conversation in ChatGPT");
    await app.click("Back to the list"); app.d.querySelectorAll(".opts button")[1].click(); await sleep(120);
    await app.click("By voice in ChatGPT"); app.persian("role-play in ChatGPT"); await app.click("Back to the list");
    await app.go("#words"); const card = app.d.querySelector("[data-card]"); card.click(); await sleep(120); app.persian("card from list");
    // A word popup on a pointable word.
    await app.go("#reading"); const rb = app.d.querySelector(".rlist button"); if (rb) { rb.click(); await sleep(120); }
    app.d.querySelector("#view .tw .w").click(); await sleep(120); app.persian("word popup");
    // Settings: new course form and the start-over dialog.
    await app.go("#setup");
    const other = course === "sv" ? "English" : "Swedish";
    await app.click("Start " + other); app.persian("new course form");
    await app.click("Cancel");
    await app.click("Start over"); await until(() => app.d.querySelector(".modal"), "dialog"); app.persian("start over dialog");
    await app.click("Cancel");
    app.done();
    assert.deepEqual(app.errors, []);
    app.close();
  });
}

test("the setup page switches to English when English is chosen, and setup stores it", async () => {
  const db = createFakeDb(), app = boot(db);
  await until(() => app.d.querySelector("#suUi"), "setup page");
  const ui = app.d.querySelector("#suUi"); ui.value = "en"; ui.dispatchEvent(new app.w.Event("change")); await sleep(80);
  assert.match(app.d.querySelector("#view").textContent, /Set up Language Notebook/);
  assert.equal(app.d.querySelector(".wrap").dir, "ltr");
  app.persian("setup page");
  await app.click("Start learning");
  await until(() => app.d.querySelector("#view").textContent.includes("Day's tasks"), "plan after setup");
  const p = db._store.get(ROOT + "/profile");
  assert.equal(p.uiLang, "en"); assert.equal(p.nativeLang, "en");
  app.persian("first plan");
  app.done();
  // Starter words get English meanings.
  await app.click("Add the starter words");
  await until(() => [...db._store.keys()].filter(k => k.startsWith(ROOT + "/course-sv/cards/")).length >= 40, "starter cards", 8000);
  const backs = [...db._store.entries()].filter(([k]) => k.startsWith(ROOT + "/course-sv/cards/")).map(([, v]) => v.back);
  assert.ok(backs.every(b => !FA.test(b)), "starter meanings are English");
  assert.ok(backs.includes("hello"));
  app.close();
});

test("the interface language can be changed in settings, and back, without touching the data", async () => {
  const db = createFakeDb();
  await fillStore(db, { ui: "fa", course: "sv" });
  const before = JSON.stringify([...db._store.entries()].filter(([k]) => !k.endsWith("/profile")));
  const app = boot(db);
  await until(() => app.d.querySelector("#view").textContent.includes("تکالیف روز"), "Persian plan");
  assert.equal(app.d.querySelector(".wrap").dir, "rtl");
  await app.go("#setup");
  const sel = await until(() => app.d.querySelector("#setUi"), "language select");
  sel.value = "en"; sel.dispatchEvent(new app.w.Event("change"));
  await until(() => app.d.querySelector("#view").textContent.includes("Course settings"), "English settings");
  assert.equal(app.d.querySelector(".wrap").dir, "ltr");
  assert.equal(db._store.get(ROOT + "/profile").uiLang, "en");
  const sel2 = app.d.querySelector("#setUi"); sel2.value = "fa"; sel2.dispatchEvent(new app.w.Event("change"));
  await until(() => app.d.querySelector("#view").textContent.includes("تنظیمات دوره"), "Persian settings again");
  assert.equal(app.d.querySelector(".wrap").dir, "rtl");
  assert.equal(JSON.stringify([...db._store.entries()].filter(([k]) => !k.endsWith("/profile"))), before);
  app.close();
});

test("the reading speed in settings is saved at once and used by the voices", async () => {
  const db = createFakeDb();
  await fillStore(db, { ui: "fa", course: "sv" });
  const app = boot(db);
  await until(() => app.d.querySelector("#view").textContent.includes("تکالیف روز"), "Persian plan");
  await app.go("#setup");
  const sel = await until(() => app.d.querySelector("#setVoiceRate"), "speed select");
  assert.equal(sel.value, "1");
  sel.value = "0.6"; sel.dispatchEvent(new app.w.Event("change"));
  await until(() => (db._store.get(ROOT + "/profile").tts || {}).rate === 0.6, "rate saved");
  await until(() => !app.d.querySelector("#setVoiceRate").disabled, "select enabled again");
  await new Promise(r => setTimeout(r, 300));
  assert.equal(app.w.eval("ttsRate()"), 0.6);
  assert.equal(app.d.querySelector(".toggles"), null, "no autoplay/slow checkboxes");
  app.close();
});

test("the voice order is saved at once and survives a re-render", async () => {
  const db = createFakeDb();
  await fillStore(db, { ui: "fa", course: "sv" });
  const app = boot(db);
  await until(() => app.d.querySelector("#view").textContent.includes("تکالیف روز"), "Persian plan");
  await app.go("#setup");
  const sel = await until(() => app.d.querySelector("#setVoiceSrc"), "voice order select");
  sel.value = "device"; sel.dispatchEvent(new app.w.Event("change"));
  await until(() => (db._store.get(ROOT + "/profile").tts || {}).source === "device", "source saved");
  await until(() => !app.d.querySelector("#setVoiceSrc").disabled, "select enabled again");
  app.w.eval("render()");
  assert.equal(app.d.querySelector("#setVoiceSrc").value, "device");
  await new Promise(r => setTimeout(r, 300));
  app.close();
});
