// The conversation page: free conversation and role-plays, played with Claude or in ChatGPT, and role-plays Claude creates.
// Run with: npm test
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import { createFakeDb } from "./fake-db.mjs";
import { fillStore, ROOT, UID } from "./fixture.mjs";

const html = readFileSync(fileURLToPath(new URL("../index.html", import.meta.url)), "utf8");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const open = [];
after(() => { for (const a of open) a.close(); });
async function until(fn, what, ms = 4000) {
  const t0 = Date.now();
  for (;;) { const v = fn(); if (v) return v; if (Date.now() - t0 > ms) throw new Error("timed out waiting for " + what); await sleep(10); }
}
function boot(db, sample) {
  const dom = new JSDOM(html, { url: "https://example.test/#talk", runScripts: "dangerously", pretendToBeVisual: true,
    beforeParse(w) { w.scrollTo = () => {}; w.claude = { use: async n => n === "db" ? db : n === "user" ? { id: async () => UID } : n === "sample" ? sample : null }; } });
  const w = dom.window, d = w.document;
  const text = () => d.querySelector("#view").textContent;
  const button = label => [...d.querySelectorAll("#view button")].find(b => b.textContent.trim() === label);
  const click = async label => { const b = await until(() => button(label), "button " + label); assert.ok(!b.disabled, label + " is disabled"); b.click(); await sleep(80); };
  const app = { w, d, text, button, click, close: () => { db._listeners.clear(); w.close(); } };
  open.push(app);
  return app;
}
function fakeSample(prompts) {
  const s = async () => ({ text: "Hej! Välkommen." });
  s.json = async p => { prompts.push(p); return { title: "تعمیرگاه ماشین", role: "a car mechanic", desc: "The learner's car makes a noise; the mechanic needs it for two days.", goals: ["توضیح مشکل", "پرسیدن قیمت"], phrases: ["Bilen låter konstigt.", "Hur mycket kostar det?"] }; };
  return s;
}

test("the conversation page has no tabs: free conversation is the first kind, and opens the ChatGPT start message", async () => {
  const db = createFakeDb(); await fillStore(db, { ui: "fa", course: "sv" });
  const app = boot(db, fakeSample([]));
  await until(() => app.text().includes("نوع گفت‌وگو را انتخاب کن"), "conversation list");
  assert.equal(app.d.querySelector("#view .seg"), null, "no tab bar");
  const first = app.d.querySelector("#view .opts button");
  assert.match(first.textContent, /^مکالمه آزاد/);
  first.click(); await sleep(80);
  await app.click("صوتی در ChatGPT");
  assert.match(app.text(), /دستورالعمل ثابت برای ChatGPT/);
  assert.ok(app.d.querySelector("#repText"), "report box");
  await app.click("بازگشت به فهرست");
  assert.match(app.text(), /سفارش در کافه/);
  app.close();
});

test("a role-play in ChatGPT gives a starting message with the scenario and the report format", async () => {
  const db = createFakeDb(); await fillStore(db, { ui: "fa", course: "sv" });
  const app = boot(db, fakeSample([]));
  await until(() => app.button("سفارش در کافه") || [...app.d.querySelectorAll("#view .opts button")].find(b => b.textContent.includes("سفارش در کافه")), "café");
  [...app.d.querySelectorAll("#view .opts button")].find(b => b.textContent.includes("سفارش در کافه")).click(); await sleep(80);
  await app.click("صوتی در ChatGPT");
  const pre = app.d.querySelector("#view pre.prompt").textContent;
  assert.match(pre, /barista/); assert.match(pre, /«گزارش»/); assert.match(pre, /سوئدی/);
  assert.ok(app.d.querySelector("#rpRep"), "report box");
  app.close();
});

test("Claude creates a role-play from a place the learner gives; it is kept on the course and can be deleted", async () => {
  const db = createFakeDb(); await fillStore(db, { ui: "fa", course: "sv" });
  const prompts = [], app = boot(db, fakeSample(prompts));
  const inp = await until(() => app.d.querySelector("#rpReq"), "request box");
  inp.value = "تعمیرگاه"; inp.dispatchEvent(new app.w.Event("input"));
  await app.click("ساختن نقش‌آفرینی");
  await until(() => app.text().includes("تعمیرگاه ماشین") && app.text().includes("Bilen låter konstigt."), "new role-play");
  assert.match(prompts[0], /تعمیرگاه/);
  const saved = await until(() => (db._store.get(ROOT + "/course-sv").roleplays || [])[0], "saved role-play");
  assert.equal(saved.title, "تعمیرگاه ماشین"); assert.equal(saved.custom, true);
  await app.click("بازگشت به فهرست");
  await until(() => app.text().includes("ساخته‌شده با Claude"), "made list");
  // An empty request lets Claude choose, and avoids the roles already there.
  await app.click("ساختن نقش‌آفرینی");
  await until(() => prompts.length === 2, "second prompt");
  assert.match(prompts[1], /Be creative/); assert.match(prompts[1], /a car mechanic/);
  app.close();
});
