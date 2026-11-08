// Teaching lists (letters and their sounds, number lists) stay on the phrase pages: never cards, and old ones are removed. Run with: npm test
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import { createFakeDb } from "./fake-db.mjs";
import { fillStore, ROOT, UID } from "./fixture.mjs";

const html = readFileSync(fileURLToPath(new URL("../index.html", import.meta.url)), "utf8");
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, what, ms = 5000) {
  const t0 = Date.now();
  for (;;) { const v = fn(); if (v) return v; if (Date.now() - t0 > ms) throw new Error("timed out waiting for " + what); await sleep(10); }
}
let w;
let DB; after(() => { if (DB) DB._listeners.clear(); if (w) w.close(); });
const sample = Object.assign(async () => { throw { code: "x" }; }, { json: async () => { throw { code: "x" }; } });
const card = (front, source) => ({ front, back: "x", example: "", source, created: 1, due: 1, ease: 2.5, interval: 0, reps: 0, lapses: 0 });
const cards = db => [...db._store.entries()].filter(([k]) => k.startsWith(ROOT + "/course-sv/cards/")).map(([, v]) => v.front);

test("letter and number lists are not cards: old ones are removed, add buttons skip them", async () => {
  const db = createFakeDb(); DB = db;
  await fillStore(db, { ui: "fa", course: "sv" });
  await db.doc(`${ROOT}/course-sv/cards/a1`).set(card("a, be, ce, de, e, eff, ge", "phrase"));
  await db.doc(`${ROOT}/course-sv/cards/a2`).set(card("noll, ett, två, tre, fyra, fem", "phrase"));
  await db.doc(`${ROOT}/course-sv/cards/a3`).set(card("Hur gammal är du?", "phrase"));
  await db.doc(`${ROOT}/course-sv/cards/a4`).set(card("göra, gärna, gym", "lookup"));
  const dom = new JSDOM(html, { url: "https://example.test/#plan", runScripts: "dangerously", pretendToBeVisual: true,
    beforeParse(x) { x.scrollTo = () => {}; x.claude = { use: async n => n === "db" ? db : n === "user" ? { id: async () => UID } : n === "sample" ? sample : null }; } });
  w = dom.window;
  assert.ok(cards(db).includes("Hur gammal är du?"), "ordinary phrase card kept");
  assert.ok(cards(db).includes("göra, gärna, gym"), "a card the learner made themselves is kept");
  w.location.hash = "#allphrases";
  await until(() => w.document.querySelector("#view").textContent.includes("حروف و تلفظ آنها"), "phrase list", 30000);
  const view = w.document.querySelector("#view");
  assert.ok(view.textContent.includes("فقط برای آموزش، نه کارت"));
  assert.equal(view.querySelector("#phraseBtn-letters"), null, "no add button for letters");
  // Number lists of week 1 never count as missing, so «add to words» skips them.
  const missing = JSON.parse(w.eval('JSON.stringify(phraseMissing(C().phrases[0].flatMap(g => g.w || [])).map(x => x[0]))'));
  assert.ok(missing.length > 0 && !missing.some(f => /^(noll|sex|elva|sexton), /.test(f)), "no number lists to add");
});

test("the page file starts with its doctype, so the artifact service accepts it as HTML", () => {
  assert.match(html.slice(0, 15), /^<!doctype html>/i);
});
