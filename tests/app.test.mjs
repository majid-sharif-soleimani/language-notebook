// End-to-end tests of the setup page, backup, restore and reset, running the real index.html
// in jsdom against the in-memory store. Run with: npm test
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import { createFakeDb } from "./fake-db.mjs";

const html = readFileSync(fileURLToPath(new URL("../index.html", import.meta.url)), "utf8");
const UID = "u1", ROOT = "data/users/" + UID;
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, what, ms = 4000) {
  const t0 = Date.now();
  for (;;) { const v = fn(); if (v) return v; if (Date.now() - t0 > ms) throw new Error("timed out waiting for " + what); await sleep(10); }
}
const userPaths = db => [...db._store.keys()].filter(k => k.startsWith(ROOT + "/")).map(k => k.slice(ROOT.length + 1)).sort();
const userData = db => Object.fromEntries(userPaths(db).map(p => [p, db._store.get(ROOT + "/" + p)]));
// The day's phrases are added to the cards by themselves when the plan shows today; leave them out of store comparisons.
const sansPhrases = d => Object.fromEntries(Object.entries(d).filter(([, v]) => !(v && v.source === "phrase")));

const open = [];
after(() => { for (const a of open) a.close(); });
function boot(db, sample) {
  const saved = [];
  const dom = new JSDOM(html, {
    url: "https://example.test/#plan", runScripts: "dangerously", pretendToBeVisual: true,
    beforeParse(w) {
      w.scrollTo = () => {};
      w.claude = { use: async name => name === "db" ? db : name === "user" ? { id: async () => UID } : name === "downloads" ? { save: async f => { saved.push(f); } } : name === "sample" ? sample || null : null };
    },
  });
  const w = dom.window, doc = w.document;
  const text = () => doc.querySelector("#view").textContent;
  const button = label => [...doc.querySelectorAll("button")].find(b => b.textContent.trim() === label);
  const click = async label => { const b = await until(() => button(label), "button " + label); assert.ok(!b.disabled, label + " is disabled"); b.click(); };
  const app = { dom, w, doc, text, button, click, saved, close: () => { db._listeners.clear(); w.close(); } };
  open.push(app);
  return app;
}
// Clicks «بعدی» until the setup wizard reaches step n (1-based), or its last step when n is left out.
async function toStep(app, n = 5) {
  for (let k = 1; k < n; k++) { await until(() => app.text().includes(`قدم ${"۱۲۳۴۵"[k - 1]} از`), "setup step " + k); await app.click("بعدی"); }
  await until(() => app.text().includes(`قدم ${"۱۲۳۴۵"[n - 1]} از`), "setup step " + n);
}
async function finishSetup(app) { await toStep(app); await app.click("شروع یادگیری"); }
async function setUp(app) {
  await until(() => app.text().includes("راه‌اندازی دفتر زبان"), "setup page");
  await finishSetup(app);
  await until(() => app.text().includes("تکالیف روز"), "plan after setup");
}

test("an empty store shows the setup page, and setup creates profile and course", async () => {
  const db = createFakeDb(), app = boot(db);
  await until(() => app.text().includes("راه‌اندازی دفتر زبان"), "setup page");
  assert.ok(app.doc.body.classList.contains("gated"), "tab bar hidden on setup page");
  assert.match(app.text(), /قدم ۱ از ۵: دوره/);
  assert.equal(app.button("شروع یادگیری"), undefined, "no start button before the last step");
  await toStep(app, 2);
  const sel = app.doc.querySelector("#suTarget"); sel.value = "B1"; sel.dispatchEvent(new app.w.Event("change"));
  await app.click("بعدی");
  await until(() => app.doc.querySelector("#suWeeks"), "schedule step");
  const wk = app.doc.querySelector("#suWeeks"); wk.value = "10"; wk.dispatchEvent(new app.w.Event("input"));
  const vr = app.doc.querySelector("#suVolume"); vr.value = "1.5"; vr.dispatchEvent(new app.w.Event("change"));
  await app.click("بعدی");
  await until(() => app.doc.querySelector("#suPlanView"), "display step");
  const pv = app.doc.querySelector("#suPlanView"); pv.value = "calendar"; pv.dispatchEvent(new app.w.Event("change"));
  await app.click("بعدی");
  await until(() => app.text().includes("قدم ۵ از ۵"), "review step");
  assert.match(app.text(), /سوئدی/); assert.match(app.text(), /A1 ← B1/);
  // «قبلی» goes back with the answers kept.
  await app.click("قبلی");
  assert.equal(app.doc.querySelector("#suPlanView").value, "calendar");
  await app.click("بعدی");
  await app.click("شروع یادگیری");
  await until(() => app.text().includes("تکالیف روز"), "plan after setup");
  assert.equal(app.doc.body.classList.contains("gated"), false);
  const p = db._store.get(ROOT + "/profile"), c = db._store.get(ROOT + "/course-sv");
  assert.equal(p.activeCourse, "sv"); assert.equal(p.nativeLang, "fa");
  assert.equal(c.level, "A1"); assert.equal(c.targetLevel, "B1"); assert.equal(c.weeks, 10); assert.equal(c.volume, 1.5);
  assert.equal(p.planView, "calendar"); assert.deepEqual(p.tts, { source: "cloud", rate: 1 });
  assert.match(app.doc.querySelector("#hdrWeek").textContent, /۱۰/);
  app.close();
});

test("setup rejects a course length outside 1-52 weeks", async () => {
  const db = createFakeDb(), app = boot(db);
  await until(() => app.text().includes("راه‌اندازی دفتر زبان"), "setup page");
  await toStep(app, 3);
  const wk = app.doc.querySelector("#suWeeks"); wk.value = "0"; wk.dispatchEvent(new app.w.Event("input"));
  await app.click("بعدی");
  await until(() => app.text().includes("بین ۱ تا ۵۲"), "validation note");
  assert.match(app.text(), /قدم ۳ از ۵/, "stays on the schedule step");
  assert.equal(db._store.has(ROOT + "/profile"), false);
  app.close();
});

test("a card can be edited in the Leitner box: word, meaning, and examples added, changed and removed", async () => {
  const db = createFakeDb();
  await db.doc(ROOT + "/profile").set({ activeCourse: "sv", nativeLang: "fa" });
  await db.doc(ROOT + "/course-sv").set({ lang: "sv", level: "A1", startDate: "2026-11-03" });
  const key = "course-sv/cards/c1";
  await db.doc(ROOT + "/" + key).set({ front: "langsam", back: "آهسته", example: "Han är langsam.", exampleFa: "او کند است.", ipa: "x", pronFa: "ل",
    examples: [{ sv: "En langsam bil.", fa: "یک ماشین کند.", created: 5 }, { sv: "Ta bort mig.", created: 6 }], due: 0, interval: 0, ease: 2.5, reps: 0, lapses: 0, created: 1, lbox: 1, ldue: 0 });
  const app = boot(db), d = app.doc;
  await until(() => app.text().includes("تکالیف روز"), "plan");
  app.w.location.hash = "#leitner"; await sleep(100);
  app.w.eval(`startLeitner(S.cards.filter(c => c.id === "c1"), "test")`);
  await app.click("ویرایش کارت");
  await until(() => d.querySelector("#leFront"), "edit form");
  const set = (id, v) => { const n = d.querySelector(id); n.value = v; n.dispatchEvent(new app.w.Event("input")); };
  assert.equal(d.querySelector("#leSv0").value, "Han är langsam.");
  assert.equal(d.querySelector("#leSv2").value, "Ta bort mig.");
  set("#leFront", "långsam"); set("#leSv0", "Han är långsam."); set("#leSv1", "En långsam bil.");
  [...d.querySelectorAll("#view .leex")][2].querySelector("button").click(); await sleep(50);
  await app.click("افزودن مثال"); await sleep(50);
  set("#leSv2", "Läraren pratar långsamt."); set("#leFa2", "معلم آهسته صحبت می‌کند.");
  await app.click("ذخیره تغییرها");
  await until(() => !d.querySelector("#leFront"), "form closed");
  const c = userData(db)[key];
  assert.equal(c.front, "långsam"); assert.equal(c.back, "آهسته");
  assert.equal(c.example, "Han är långsam."); assert.equal(c.exampleFa, "او کند است.");
  assert.deepEqual(c.examples.map(x => x.sv), ["En långsam bil.", "Läraren pratar långsamt."]);
  assert.equal(c.examples[0].created, 5); assert.equal(c.examples[1].fa, "معلم آهسته صحبت می‌کند.");
  assert.equal(c.ipa, ""); assert.equal(c.lbox, 1, "box unchanged");
  assert.ok(app.text().includes("långsam"), "card shows the new word");
  // Removing the main example makes the next one the main example.
  await app.click("ویرایش کارت"); await until(() => d.querySelector("#leFront"), "edit form again");
  [...d.querySelectorAll("#view .leex")][0].querySelector("button").click(); await sleep(50);
  await app.click("ذخیره تغییرها"); await until(() => !d.querySelector("#leFront"), "closed again");
  const c2 = userData(db)[key];
  assert.equal(c2.example, "En långsam bil."); assert.deepEqual(c2.examples.map(x => x.sv), ["Läraren pratar långsamt."]);
  await sleep(100);
  app.close();
});

test("setup says so when this account may not write", async () => {
  const db = createFakeDb(), app = boot(db);
  await until(() => app.text().includes("راه‌اندازی دفتر زبان"), "setup page");
  const realDoc = db.doc.bind(db);
  db.doc = path => { const r = realDoc(path); return { ...r, set: async () => { throw { code: "invalid_argument", message: "denied" }; } }; };
  await finishSetup(app);
  await until(() => app.text().includes("اجازه ذخیره"), "no-write note");
  app.close();
});

test("an existing learner skips the setup page", async () => {
  const db = createFakeDb();
  await db.doc(ROOT + "/profile").set({ activeCourse: "sv", nativeLang: "fa" });
  await db.doc(ROOT + "/course-sv").set({ lang: "sv", level: "A1", startDate: "2026-11-03" });
  const app = boot(db);
  await until(() => app.text().includes("تکالیف روز"), "plan");
  assert.equal(app.text().includes("راه‌اندازی دفتر زبان"), false);
  app.close();
});

test("save to file, then restore from file, gives back the whole store", async () => {
  const db = createFakeDb(), app = boot(db);
  await setUp(app);
  await db.doc(ROOT + "/course-sv/cards/c1").set({ front: "snäll", back: "مهربان", due: 1, lbox: 3, examples: [{ sv: "Du är snäll.", fa: "تو مهربانی." }] });
  await db.doc(ROOT + "/course-sv/days/2026-11-04").set({ date: "2026-11-04", done: { grammar: 5 } });
  await db.doc(ROOT + "/course-sv/audio/azs-1-5").set({ text: "snäll", b64: "QUJD", mime: "audio/mpeg", created: 2 });
  await db.doc(ROOT + "/course-sv/lessons/w1-d1").set({ week: 1, part: 1, text: "درس", created: 3 });
  await sleep(300);
  const before = structuredClone(userData(db));
  app.w.location.hash = "#setup";
  await app.click("ذخیره تنظیمات در فایل");
  await until(() => app.saved.length, "download");
  const file = JSON.parse(app.saved[0].data);
  assert.match(app.saved[0].filename, /^language-notebook-backup-\d{4}-\d{2}-\d{2}\.json$/);
  assert.deepEqual(file.docs, before);

  // Change things after the backup.
  await db.doc(ROOT + "/course-sv/cards/c1").delete();
  await db.doc(ROOT + "/course-sv/cards/c2").set({ front: "ny", back: "تازه" });
  await db.doc(ROOT + "/course-sv").update({ level: "B1" });

  // Restore: pick the file, confirm.
  const input = app.doc.querySelector("#restoreFile");
  const f = new app.w.File([JSON.stringify(file)], "backup.json", { type: "application/json" });
  Object.defineProperty(input, "files", { value: [f], configurable: true });
  input.dispatchEvent(new app.w.Event("change"));
  await until(() => app.doc.querySelector(".modal"), "confirmation dialog");
  assert.match(app.doc.querySelector(".modal").textContent, /[۰-۹]+ کارت/);
  await app.click("بازیابی کن");
  await until(() => !app.doc.querySelector(".modal") && app.text().includes("تکالیف روز"), "plan after restore", 8000);
  assert.deepEqual(sansPhrases(userData(db)), sansPhrases(before));
  app.close();
});

test("cancelling a restore changes nothing", async () => {
  const db = createFakeDb(), app = boot(db);
  await setUp(app);
  const backup = { format: "language-notebook-backup", version: 2, docs: { profile: { activeCourse: "sv" }, "course-sv": { lang: "sv", level: "B2" } } };
  const before = structuredClone(userData(db));
  app.w.location.hash = "#setup";
  const input = await until(() => app.doc.querySelector("#restoreFile"), "restore input");
  Object.defineProperty(input, "files", { value: [new app.w.File([JSON.stringify(backup)], "b.json")], configurable: true });
  input.dispatchEvent(new app.w.Event("change"));
  await until(() => app.doc.querySelector(".modal"), "dialog");
  await app.click("انصراف");
  await sleep(50);
  assert.equal(app.doc.querySelector(".modal"), null);
  assert.deepEqual(userData(db), before);
  app.close();
});

test("a file that is not a backup is refused without touching the store", async () => {
  const db = createFakeDb(), app = boot(db);
  await setUp(app);
  const before = structuredClone(userData(db));
  app.w.location.hash = "#setup";
  const input = await until(() => app.doc.querySelector("#restoreFile"), "restore input");
  Object.defineProperty(input, "files", { value: [new app.w.File(["{\"hello\":1}"], "x.json")], configurable: true });
  input.dispatchEvent(new app.w.Event("change"));
  await until(() => app.doc.querySelector(".toast") && app.doc.querySelector(".toast").textContent.includes("پشتیبان"), "error toast");
  assert.equal(app.doc.querySelector(".modal"), null);
  assert.deepEqual(userData(db), before);
  app.close();
});

test("start over needs the typed confirmation, empties the store and shows setup again", async () => {
  const db = createFakeDb(), app = boot(db);
  await setUp(app);
  await db.doc(ROOT + "/course-sv/cards/c1").set({ front: "hej", back: "سلام" });
  await db.doc("shared/keep").set({ x: 1 });
  app.w.location.hash = "#setup";
  await app.click("شروع دوباره");
  await until(() => app.doc.querySelector(".modal"), "dialog");
  const ok = app.button("همه را پاک کن");
  assert.equal(ok.disabled, true, "disabled until the word is typed");
  const inp = app.doc.querySelector("#cfType"); inp.value = "پاک کن"; inp.dispatchEvent(new app.w.Event("input"));
  assert.equal(ok.disabled, false);
  ok.click();
  await until(() => app.text().includes("راه‌اندازی دفتر زبان"), "setup page after reset", 8000);
  assert.deepEqual(userPaths(db), []);
  assert.ok(db._store.has("shared/keep"));
  // And the app can be set up again from there.
  await finishSetup(app);
  await until(() => app.text().includes("تکالیف روز"), "plan after second setup");
  assert.ok(db._store.has(ROOT + "/profile"));
  app.close();
});

test("restoring from the setup page brings a wiped learner back", async () => {
  const src = createFakeDb();
  await src.doc(ROOT + "/profile").set({ activeCourse: "sv", nativeLang: "fa" });
  await src.doc(ROOT + "/course-sv").set({ lang: "sv", level: "A2", startDate: "2026-11-03" });
  await src.doc(ROOT + "/course-sv/cards/c9").set({ front: "bok", back: "کتاب" });
  const file = { format: "language-notebook-backup", version: 2, docs: userData(src) };
  const db = createFakeDb(), app = boot(db);
  await until(() => app.text().includes("راه‌اندازی دفتر زبان"), "setup page");
  const input = app.doc.querySelector("#suRestore");
  Object.defineProperty(input, "files", { value: [new app.w.File([JSON.stringify(file)], "b.json")], configurable: true });
  input.dispatchEvent(new app.w.Event("change"));
  await until(() => app.doc.querySelector(".modal"), "dialog");
  await app.click("بازیابی کن");
  await until(() => app.text().includes("تکالیف روز"), "plan after restore", 8000);
  assert.deepEqual(sansPhrases(userData(db)), file.docs);
  app.close();
});

test("setup can start an English course, with its own plan and words", async () => {
  const db = createFakeDb(), app = boot(db);
  await until(() => app.text().includes("راه‌اندازی دفتر زبان"), "setup page");
  const lang = app.doc.querySelector("#suLang"); lang.value = "en"; lang.dispatchEvent(new app.w.Event("change"));
  await finishSetup(app);
  await until(() => app.text().includes("تکالیف روز"), "plan after setup");
  assert.equal(db._store.get(ROOT + "/profile").activeCourse, "en");
  assert.equal(db._store.get(ROOT + "/course-en").lang, "en");
  assert.equal(db._store.has(ROOT + "/course-sv"), false);
  assert.match(app.doc.querySelector("#hdrSub").textContent, /انگلیسی/);
  assert.match(app.text(), /پایه‌ها و معرفی خود/);
  await app.click("افزودن واژه‌های پایه");
  await until(() => [...db._store.keys()].filter(k => k.startsWith(ROOT + "/course-en/cards/")).length >= 40, "English starter cards", 8000);
  assert.ok([...db._store.values()].some(v => v && v.front === "hello"));
  app.close();
});

test("a second course can be started from settings, and switching back keeps the first one's data", async () => {
  const db = createFakeDb(), app = boot(db);
  await setUp(app);
  await db.doc(ROOT + "/course-sv/cards/c1").set({ front: "hej", back: "سلام", due: 1 });
  app.w.location.hash = "#setup";
  await until(() => app.text().includes("هنوز شروع نشده"), "courses list");
  await app.click("شروع انگلیسی");
  const lv = await until(() => app.doc.querySelector("#ncLevel"), "new course form");
  lv.value = "B1"; lv.dispatchEvent(new app.w.Event("change"));
  await app.click("شروع دوره انگلیسی");
  await until(() => app.doc.querySelector("#hdrSub").textContent.includes("انگلیسی"), "English course open");
  const en = db._store.get(ROOT + "/course-en");
  assert.equal(en.level, "B1"); assert.equal(en.targetLevel, "B2");
  assert.equal(db._store.get(ROOT + "/profile").activeCourse, "en");
  assert.ok(db._store.has(ROOT + "/course-sv/cards/c1"), "Swedish data kept");
  // No Swedish card shows in the English course.
  app.w.location.hash = "#cards";
  await until(() => app.text().includes("مرور فاصله‌دار"), "cards page");
  assert.equal(app.text().includes("hej"), false);
  // And back to Swedish.
  app.w.location.hash = "#setup";
  await app.click("رفتن به این دوره");
  await until(() => app.doc.querySelector("#hdrSub").textContent.includes("سوئدی"), "Swedish course open");
  assert.equal(db._store.get(ROOT + "/profile").activeCourse, "sv");
  app.w.location.hash = "#cards";
  await until(() => app.w.eval("S.cards.some(c => c.front === 'hej')"), "Swedish cards back");
  app.close();
});

test("backup covers both courses", async () => {
  const db = createFakeDb(), app = boot(db);
  await setUp(app);
  await db.doc(ROOT + "/course-en").set({ lang: "en", level: "A2", startDate: "2026-11-05" });
  await db.doc(ROOT + "/course-en/cards/e1").set({ front: "a flat", back: "آپارتمان" });
  app.w.location.hash = "#setup";
  await app.click("ذخیره تنظیمات در فایل");
  await until(() => app.saved.length, "download");
  const file = JSON.parse(app.saved[0].data);
  assert.ok(file.docs["course-en/cards/e1"]); assert.ok(file.docs["course-sv"]);
  app.close();
});

test("the voice order setting is saved in the profile as soon as it is chosen", async () => {
  const db = createFakeDb(), app = boot(db);
  await setUp(app);
  app.w.location.hash = "#setup";
  const sel = await until(() => app.doc.querySelector("#setVoiceSrc"), "voice order select");
  assert.equal(sel.value, "cloud");
  sel.value = "device";
  sel.dispatchEvent(new app.w.Event("change"));
  await until(() => (db._store.get(ROOT + "/profile").tts || {}).source === "device", "saved voice order");
  await until(() => !app.doc.querySelector("#setVoiceSrc").disabled, "select enabled again");
});

test("settings show the app version", async () => {
  const db = createFakeDb(), app = boot(db);
  await setUp(app);
  app.w.location.hash = "#setup";
  await until(() => /\d+\.\d+\.\d+/.test([...app.doc.querySelectorAll("section.block h2")].find(h => h.textContent === "درباره برنامه")?.parentNode.textContent || ""), "version in about block");
  app.close();
});

test("a card added by hand goes to the Leitner box today and to word review from tomorrow", async () => {
  const db = createFakeDb();
  await db.doc(ROOT + "/profile").set({ activeCourse: "sv", nativeLang: "fa" });
  await db.doc(ROOT + "/course-sv").set({ lang: "sv", level: "A1", startDate: "2026-11-03" });
  const app = boot(db);
  await until(() => app.text().includes("تکالیف روز"), "plan");
  app.w.location.hash = "#words";
  await until(() => app.doc.querySelector("#cFront"), "add card form");
  app.doc.querySelector("#cFront").value = "en katt"; app.doc.querySelector("#cBack").value = "گربه";
  await app.click("افزودن کارت");
  const key = await until(() => userPaths(db).find(p => p.startsWith("course-sv/cards/")), "card saved");
  const card = userData(db)[key], t = new Date(); t.setHours(0, 0, 0, 0);
  assert.equal(card.source, "manual");
  assert.equal(card.lbox, 1);
  assert.ok(card.ldue <= Date.now());
  assert.equal(card.due, t.getTime() + 864e5);
  await until(() => app.doc.querySelector("#cFront").value === "", "form cleared"); await sleep(200);
  app.close();
});

test("the phrase list in More shows every week and finds phrases by search", async () => {
  const db = createFakeDb();
  await db.doc(ROOT + "/profile").set({ activeCourse: "sv", nativeLang: "fa" });
  await db.doc(ROOT + "/course-sv").set({ lang: "sv", level: "A1", startDate: "2026-11-03" });
  const app = boot(db);
  await until(() => app.text().includes("تکالیف روز"), "plan");
  app.w.location.hash = "#allphrases";
  await until(() => app.doc.querySelector("#phraseSearch"), "phrase list");
  const more = [...app.doc.querySelectorAll(".subnav a")].map(a => a.dataset.tab);
  assert.deepEqual(more, ["grammar", "verbs", "leitner", "allphrases", "words", "exercises", "scores", "setup"]);
  assert.equal(app.doc.querySelectorAll('details[data-k^="aph-"]').length, 9);
  // Letters and their sounds are their own first section, not part of week 1.
  assert.equal(app.doc.querySelector('details[data-k^="aph-"]').dataset.k, "aph-letters");
  assert.ok(app.doc.querySelector('details[data-k="aph-letters"]').textContent.includes("göra, gärna, gym"));
  assert.equal(app.doc.querySelector('details[data-k="aph-1"]').textContent.includes("göra, gärna, gym"), false);
  assert.ok(app.doc.querySelector('details[data-k="aph-1"]').textContent.includes("Hur stavas det?"));
  const q = app.doc.querySelector("#phraseSearch"); q.value = "god morgon"; q.dispatchEvent(new app.w.Event("input"));
  assert.ok(app.text().includes("صبح بخیر"));
  app.close();
});

test("the plan's words step opens the review itself, and a day without words gets them by itself", async () => {
  const db = createFakeDb(), d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const ymd = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  await db.doc(ROOT + "/profile").set({ activeCourse: "sv", nativeLang: "fa" });
  await db.doc(ROOT + "/course-sv").set({ lang: "sv", level: "A1", startDate: ymd(d0.getTime() - 3 * 864e5) });
  await db.doc(ROOT + "/course-sv/cards/y1").set({ front: "en stol", back: "صندلی", source: "generated", created: d0.getTime() - 864e5 + 3600e3, due: d0.getTime() + 5 * 864e5 });
  await db.doc(ROOT + "/course-sv/cards/t1").set({ front: "ett bord", back: "میز", source: "generated", created: Date.now(), due: 1 });
  const prompts = [];
  const json = async p => { prompts.push(p); return p.startsWith("Give ") ? { words: [{ sv: "en lampa", fa: "چراغ", example_sv: "Lampan är ny." }, { sv: "ett fönster", fa: "پنجره", example_sv: "Fönstret är öppet." }] } : {}; };
  const sample = async p => ({ text: JSON.stringify(await json(p)) }); sample.json = json;
  const app = boot(db, sample);
  await until(() => app.text().includes("تکالیف روز"), "plan");
  app.w.selectDay(app.w.todayN()); // no day is complete, so the plan opens on day 1 by itself
  // Today has its words already, so the plan makes none.
  await sleep(200); assert.ok(!prompts.some(p => p.startsWith("Give ")), "no words made for today");
  // Yesterday: its one word is reviewed at once, without the words page in between.
  await app.click("→ روز قبل");
  await app.click("شروع مرور واژه‌ها");
  await until(() => [...app.doc.querySelectorAll("#view h2")].some(h => h.textContent === "مرور"), "review started");
  assert.ok(app.text().includes("تکلیف: واژه‌ها"), "task box stays during the review");
  assert.ok(app.text().includes("en stol")); assert.ok(app.text().includes("۱ از ۱"));
  await app.click("پایان مرور");
  await until(() => app.text().includes("مرور تمام شد") || !app.text().includes("پایان مرور"), "review ended");
  // Two days ago has no words: its words page opens and makes them for that day, on its own.
  app.w.location.hash = "#plan";
  await until(() => app.text().includes("تکالیف روز"), "plan again");
  await app.click("→ روز قبل");
  await until(() => app.text().includes("گذشته"), "a past day");
  await app.click("شروع مرور واژه‌ها");
  const key = ymd(d0.getTime() - 2 * 864e5);
  await until(() => [...db._store.values()].filter(v => v.day === key && v.source === "generated").length === 2, "words of that day");
  assert.ok(prompts.some(p => p.includes("ett bord")), "words already in the cards are avoided");
  await until(() => app.button("مرور واژه‌های این روز"), "review of that day's words");
  assert.ok(!app.text().includes("en lampa"), "no list of words on the words page");
  // They are not today's words, and they don't wait in the Leitner box of a future day.
  assert.ok(!app.w.eval("todayCards().some(c => c.day)"), "no other day's words among today's");
  app.close();
});

test("a written lesson becomes a deck: examples, one card per mistake and per self-check question with its answer; topic and explanation first", async () => {
  const db = createFakeDb(), app = boot(db);
  await until(() => app.text().includes("راه‌اندازی دفتر زبان"), "setup page");
  const text = ["موضوع امروز: ترتیب V2", "توضیح: " + "فعل همیشه دوم است. ".repeat(40), "الگو: Idag + فعل + فاعل",
    "مثال‌ها:", ...[1, 2, 3, 4, 5].map(k => `${k}. Idag äter jag. — امروز غذا می‌خورم.`),
    "اشتباه رایج:", "Idag jag äter ✗", "Idag äter jag ✓",
    "خودآزمایی:", "1. جای خالی: Nu ___ jag.", "2. ترجمه کن: من خسته‌ام.", "پاسخ‌ها:", "1. äter", "2. Jag är trött."].join("\n");
  const cards = JSON.parse(app.w.eval(`JSON.stringify(lessonCards(${JSON.stringify(text)}).map(c => ({ tag: c.tag, text: el("div", null, ...c.body()).textContent })))`));
  const tags = cards.map(c => c.tag);
  const ex = tags.filter(t => t && t.startsWith("توضیح"));
  assert.ok(ex.length >= 2, "long explanation over several cards");
  assert.ok(tags[0].startsWith("توضیح") && cards[0].text.includes("ترتیب V2"), "topic on the first explanation card");
  assert.ok(!tags.some(t => t && t.startsWith("موضوع")), "no separate topic card");
  assert.ok(tags[ex.length].startsWith("الگو"), "pattern after the explanation");
  assert.equal(tags.filter(t => t.startsWith("مثال‌ها")).length, 2, "examples four to a card");
  assert.equal(tags.filter(t => t.startsWith("اشتباه رایج")).length, 2, "one card per mistake");
  const qs = cards.filter(c => c.tag.startsWith("خودآزمایی"));
  assert.equal(qs.length, 2);
  assert.ok(qs[1].text.includes("Jag är trött."), "answer kept with its question");
  assert.ok(!tags.some(t => t.startsWith("پاسخ")), "no separate answers card when every question has one");
  app.close();
});

test("the reading page makes a text by itself for a day without one, once, and opens it", async () => {
  const db = createFakeDb(), d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const ymd = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  await db.doc(ROOT + "/profile").set({ activeCourse: "sv", nativeLang: "fa" });
  await db.doc(ROOT + "/course-sv").set({ lang: "sv", level: "A1", startDate: ymd(d0.getTime() - 3 * 864e5) });
  let made = 0;
  const json = async p => { if (p.startsWith("Write a short")) { made++; return { title: "Min dag", text: "Jag vaknar tidigt. Jag dricker kaffe.", text_fa: "زود بیدار می‌شوم.", glossary: [], questions: [{ q: "سؤال؟", options: ["a", "b"], correct: 0, explain_fa: "" }] }; } return {}; };
  const sample = async p => ({ text: JSON.stringify(await json(p)) }); sample.json = json;
  const app = boot(db, sample);
  await until(() => app.text().includes("تکالیف روز"), "plan");
  app.w.selectDay(app.w.todayN());
  app.w.location.hash = "#reading";
  await until(() => app.text().includes("Jag vaknar tidigt."), "reading text made and opened");
  assert.equal(made, 1);
  await until(() => [...db._store.values()].some(v => v.title === "Min dag" && v.day === ymd(d0.getTime())), "saved for today");
  await app.click("فهرست متن‌ها");
  await until(() => app.text().includes("متن‌های این روز"), "list of the day's texts");
  await new Promise(r => setTimeout(r, 200));
  assert.equal(made, 1, "not made again when the day has a text");
  assert.ok(app.button("متن تازه"), "another text from the task box");
  app.close();
});
