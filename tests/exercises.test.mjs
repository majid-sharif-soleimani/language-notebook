// Day practice and all exercises: the old drill is migrated, today's exercises are made by themselves,
// answers are checked and kept, and more exercises can be made from one. Run with: npm test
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
const open = [];
after(() => { for (const a of open) a.close(); });
const item = (kind, prompt, answer, extra = {}) => ({ kind, cat: "v2", focus_fa: "ترتیب V2", instruction_fa: "دستور", prompt, answer, alt: [], hint_fa: "راهنما", ...extra });
function fakeSample(prompts) {
  const json = async p => {
    prompts.push(p);
    if (p.startsWith("Grade")) return { results: [] };
    if (p.startsWith("Create new short")) return { items: [item("fill", "Nu ___ jag.", "äter", { gap_fa: "äta" }), item("fill", "Idag ___ hon.", "sover", { gap_fa: "sova" }), item("rewrite", "Jag är glad.", "Vi är glada.")] };
    return { items: [item("fill", "Idag ___ jag hemma.", "arbetar", { gap_fa: "arbeta" }), item("translate", "من خسته هستم.", "Jag är trött."), item("translate_back", "Vi bor här.", "ما اینجا زندگی می‌کنیم."), item("rewrite", "Han har en bil.", "Han har ett hus.")] };
  };
  const s = async p => ({ text: JSON.stringify(await json(p)) });
  s.json = json;
  return s;
}
function boot(db, sample) {
  const dom = new JSDOM(html, { url: "https://example.test/#plan", runScripts: "dangerously", pretendToBeVisual: true,
    beforeParse(w) { w.scrollTo = () => {}; w.claude = { use: async n => n === "db" ? db : n === "user" ? { id: async () => UID } : n === "sample" ? sample : null }; } });
  const w = dom.window, d = w.document;
  const app = { w, d, close: () => { db._listeners.clear(); w.close(); } };
  app.go = async hash => { w.location.hash = hash; await sleep(150); };
  app.text = () => d.querySelector("#view").textContent;
  app.button = label => [...d.querySelectorAll("#view button")].find(b => b.textContent.trim() === label && !b.disabled);
  open.push(app);
  return app;
}
const exs = db => [...db._store.entries()].filter(([k]) => k.startsWith(ROOT + "/course-sv/exercises/")).map(([k, v]) => ({ id: k.split("/").pop(), ...v }));
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

test("the old drill becomes exercises, today's set is made by itself, answers are kept, and similar ones can be made", async () => {
  const db = createFakeDb();
  await fillStore(db, { ui: "fa", course: "sv" });
  const t0 = Date.now() - 864e5;
  await db.doc(`${ROOT}/course-sv/drills/current`).set({ t0, updated: t0, answers: ["är", "x"], items: [item("fill", "Jag ___ trött.", "är"), item("transform", "Jag är glad.", "Vi är glada.")],
    results: [{ ok: true, correct: "är", feedback_fa: "", cat: "v2" }, { ok: false, correct: "Vi är glada.", feedback_fa: "نه", cat: "v2" }] });
  const prompts = [], app = boot(db, fakeSample(prompts));
  await until(() => app.text().includes("تکالیف روز"), "plan");
  app.w.selectDay(app.w.todayN());
  // Migration: two legacy exercises on the drill's day, the drill marked as moved.
  await until(() => exs(db).filter(x => x.origin === "legacy").length === 2, "legacy exercises");
  assert.equal(db._store.get(`${ROOT}/course-sv/drills/current`).migrated, true);
  const legacy = exs(db).filter(x => x.origin === "legacy");
  assert.deepEqual(legacy.map(x => x.status).sort(), ["done", "wrong"]);
  assert.ok(legacy.some(x => x.kind === "rewrite"), "transform is read as rewrite");
  // Day practice for today: made by itself on the first visit, from the day's lesson prompt.
  await app.go("#drill");
  await until(() => exs(db).filter(x => x.day === today()).length === 4, "today's exercises");
  assert.ok(prompts.some(p => p.includes("Course week")), "day prompt used");
  // One card at a time, starting at the first exercise not tried yet.
  await until(() => app.d.querySelector("#view [data-deck] .q"), "deck shown");
  assert.equal(app.d.querySelectorAll("#view .q").length, 1);
  assert.ok(app.text().includes("۱ از ۴"));
  // Find the gap card with «بعدی», answer it and check that card alone: kept as a try, status done, practice session recorded.
  const fill = exs(db).find(x => x.prompt === "Idag ___ jag hemma.");
  for (let k = 0; k < 4 && !app.d.querySelector("#ex-" + fill.id); k++) { app.button("بعدی").click(); await sleep(30); }
  const inp = app.d.querySelector("#ex-" + fill.id); inp.value = "arbetar"; inp.dispatchEvent(new app.w.Event("input"));
  app.button("بررسی").click();
  await until(() => exs(db).find(x => x.id === fill.id).status === "done", "checked");
  assert.equal(exs(db).find(x => x.id === fill.id).attempts.length, 1);
  await until(() => [...db._store.entries()].some(([k, v]) => k.includes("/sessions/") && v.kind === "practice" && v.score === 100), "practice session");
  await until(() => app.d.querySelector(`#view .q[data-ex="${fill.id}"] .res`), "result on the card");
  // A second card checked in the same visit adds to the same session.
  app.button("بعدی").click(); await sleep(30);
  const next = app.d.querySelector("#view .q input"); next.value = "fel"; next.dispatchEvent(new app.w.Event("input"));
  app.button("بررسی").click();
  await until(() => [...db._store.entries()].filter(([k, v]) => k.includes("/sessions/") && v.kind === "practice" && !k.endsWith("/s-practice")).map(([, v]) => v.score).join() === "50", "one session, two cards");
  // All exercises: open ones by default (the wrong legacy one and three new ones; the checked one stays visible this visit).
  await app.go("#exercises");
  await until(() => app.text().includes("همه تمرین‌ها"), "all exercises");
  assert.ok(app.text().includes("تمرین · "), "day groups shown");
  // Three more like one exercise, linked to it.
  const btn = [...app.d.querySelectorAll(`#view .q[data-ex="${fill.id}"] button`)].find(b => b.textContent.includes("مثل این"));
  btn.click();
  await until(() => exs(db).filter(x => x.parent === fill.id).length === 3, "similar exercises");
  assert.ok(exs(db).filter(x => x.parent === fill.id).every(x => x.day === today() && x.origin === "similar"));
  // Done items can be practised again: the deck stays on the card it was on.
  await app.go("#drill");
  await until(() => app.d.querySelector("#view [data-deck]"), "deck again");
  for (let k = 0; k < 6 && !app.d.querySelector(`#view .q[data-ex="${fill.id}"]`); k++) { app.button("قبلی")?.click(); await sleep(30); }
  const again = [...app.d.querySelectorAll(`#view .q[data-ex="${fill.id}"] button`)].find(b => b.textContent.includes("دوباره تمرین"));
  again.click(); await sleep(50);
  assert.ok(app.d.querySelector("#ex-" + fill.id), "input back for a solved exercise");
  // «One more set like this» sits in the task box at the bottom and copies the newest set; the deck jumps to it.
  const more = app.button("یک سری دیگر مثل این");
  assert.ok(more && more.closest("section").textContent.includes("تکلیف: "), "button in the task box");
  assert.ok(!more.closest("[data-deck]"), "not inside the deck");
  more.click();
  await until(() => exs(db).some(x => x.parentSet), "copied set");
  const first = exs(db).filter(x => x.parentSet).sort((a, b) => a.created - b.created)[0];
  await until(() => app.d.querySelector(`#view .q[data-ex="${first.id}"]`), "deck on the new set");
  app.close();
});
