// Every view opens in the (Persian-only) interface without script errors, on today and on other course days,
// and the practice pages show their content as card decks. Run with: npm test
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { JSDOM, VirtualConsole } from "jsdom";
import { createFakeDb } from "./fake-db.mjs";
import { fillStore, TABS, ROOT, UID } from "./fixture.mjs";

const html = readFileSync(fileURLToPath(new URL("../index.html", import.meta.url)), "utf8");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const open = [];
after(() => { for (const a of open) a.close(); });
async function until(fn, what, ms = 5000) {
  const t0 = Date.now();
  for (;;) { const v = fn(); if (v) return v; if (Date.now() - t0 > ms) throw new Error("timed out waiting for " + what); await sleep(10); }
}

test("every view opens without errors, and lesson, phrases and shadowing are decks", async () => {
  const db = createFakeDb();
  await fillStore(db, { ui: "en", course: "sv" }); // a stored English choice is ignored: the interface is Persian
  const c = `${ROOT}/course-sv`;
  await db.doc(`${c}/lessons/w2-d3`).set({ week: 2, part: 3, level: "A1", created: 1, text: "موضوع امروز: V2\nتوضیح: فعل دوم است.\nالگو: Idag + فعل + فاعل\nمثال‌ها:\n1. Idag äter jag. — امروز غذا می‌خورم.\nخودآزمایی:\n1. Nu ___ jag.\nپاسخ‌ها:\n1. äter" });
  await db.doc(`${c}/lessons/p2-d3`).set({ kind: "pron", week: 2, part: 3, level: "A1", title: "En dag", focus_fa: "a", sentences: [{ sv: "Jag tar tåget.", fa: "قطار می‌گیرم.", tip_fa: "" }, { sv: "Vi har tid.", fa: "وقت داریم.", tip_fa: "" }], created: 1 });
  const errors = [], vc = new VirtualConsole(); vc.on("jsdomError", e => errors.push(e.message));
  const dom = new JSDOM(html, { url: "https://example.test/#plan", runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) { w.scrollTo = () => {}; w.claude = { use: async n => n === "db" ? db : n === "user" ? { id: async () => UID } : null }; } });
  const w = dom.window, d = w.document;
  open.push({ close: () => { db._listeners.clear(); w.close(); } });
  await until(() => d.querySelector("#view").textContent.includes("تکالیف روز"), "Persian plan");
  assert.equal(d.querySelector(".wrap").dir, "rtl");
  for (const tab of TABS) { w.location.hash = "#" + tab; await sleep(120); }
  // Day 10 of the course (week 2, day 3) is today in the fixture.
  w.location.hash = "#lesson"; await sleep(150);
  assert.ok(d.querySelector("#view [data-deck]"), "lesson deck");
  assert.ok(d.querySelector("#view [data-deck]").textContent.includes("فعل دوم است"), "explanation card first");
  assert.ok(d.querySelector("#view").textContent.includes("تکلیف: درس گرامر"), "task box");
  w.location.hash = "#pron"; await sleep(150);
  assert.ok(d.querySelector("#view [data-deck]").textContent.includes("Jag tar tåget."));
  [...d.querySelectorAll("#view button")].find(b => b.textContent === "بعدی").click(); await sleep(120);
  assert.ok(d.querySelector("#view [data-deck]").textContent.includes("Vi har tid."), "next card");
  w.location.hash = "#phrases"; await sleep(150);
  assert.ok(d.querySelector("#view [data-deck]"), "phrase deck");
  w.location.hash = "#cards"; await sleep(150);
  assert.equal(d.querySelector("#view [data-card]"), null, "no word list on the words page");
  // The end-of-week test day (day 7, past) has no grammar task, but its grammar page still has the time field and «انجام شد».
  w.location.hash = "#plan"; await sleep(80); d.querySelector('.dchip[data-n="7"]').click(); await sleep(80);
  w.location.hash = "#lesson"; await sleep(120);
  assert.ok(d.querySelector("#view .minf"), "time field on the test day's grammar page");
  assert.ok(!d.querySelector("#view .dayhead button"), "no day button in the page head");
  for (const n of [7, 1, 20, 56]) { w.location.hash = "#plan"; await sleep(80); d.querySelector(`.dchip[data-n="${n}"]`).click(); await sleep(80); for (const tab of ["lesson", "drill", "phrases", "cards", "pron"]) { w.location.hash = "#" + tab; await sleep(80); } }
  assert.deepEqual(errors, []);
});
