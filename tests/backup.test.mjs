// Unit tests for the backup / restore / reset module inside index.html.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createFakeDb } from "./fake-db.mjs";

const html = readFileSync(fileURLToPath(new URL("../index.html", import.meta.url)), "utf8");
const src = html.slice(html.indexOf("/* BACKUP-BEGIN"), html.indexOf("/* BACKUP-END */"));
assert.ok(src.length > 500, "backup module not found in index.html");
const Backup = new Function(src + "\nreturn Backup;")();
Backup.backoff = 1; // keep retries fast in tests

const ROOT = "data/users/u1", CODES = ["sv", "en"];
const put = (db, rel, body) => db.doc(ROOT + "/" + rel).set(body);
const userPaths = db => [...db._store.keys()].filter(k => k.startsWith(ROOT + "/")).map(k => k.slice(ROOT.length + 1)).sort();

async function seed(db) {
  await put(db, "profile", { activeCourse: "sv", nativeLang: "fa", created: 1 });
  await put(db, "course-sv", { lang: "sv", level: "A1", startDate: "2026-11-03", leitner: { boxes: [{ n: 10, u: "m" }, { n: 1, u: "d" }], newPerDay: 15 } });
  await put(db, "course-sv/cards/c1", { front: "snäll", back: "مهربان", due: 5, lbox: 2, examples: [{ sv: "Hon är snäll.", fa: "او مهربان است." }] });
  await put(db, "course-sv/cards/c2", { front: "sjunga", back: "آواز خواندن", due: 7 });
  await put(db, "course-sv/days/2026-11-04", { date: "2026-11-04", done: { grammar: 123, cards: 456 } });
  await put(db, "course-sv/audio/azs-abc-5", { text: "snäll", b64: "AAAA", mime: "audio/mpeg", created: 9 });
  await put(db, "course-sv/lookups/lk-1", { word: "är", fa: "است", created: 3 });
  await put(db, "course-sv/drills/current", { items: [], updated: 2 });
  await put(db, "course-sv/errors/word_order", { count: 3, firstSeen: 1 });
  await put(db, "course-en/cards/e1", { front: "kind", back: "مهربان" });
  // Not app data: must survive a reset untouched.
  await db.doc("data/users/u2/profile").set({ other: true });
  await db.doc("shared/x").set({ keep: true });
}

test("dump captures every collection, nested values and both courses", async () => {
  const db = createFakeDb(); await seed(db);
  const b = await Backup.dump(db, ROOT, CODES);
  assert.equal(b.format, "language-notebook-backup");
  assert.equal(b.version, 2);
  assert.deepEqual(Object.keys(b.docs).sort(), userPaths(db));
  assert.deepEqual(b.docs["course-sv/cards/c1"].examples[0], { sv: "Hon är snäll.", fa: "او مهربان است." });
  assert.deepEqual(b.docs["course-sv/days/2026-11-04"].done, { grammar: 123, cards: 456 });
  assert.equal(b.docs["course-sv/audio/azs-abc-5"].b64, "AAAA");
  assert.equal(b.docs["course-sv"].leitner.newPerDay, 15);
  assert.equal(b.counts["course-sv/cards"], 2);
  assert.ok(!Object.keys(b.docs).some(k => k.includes("u2") || k.startsWith("shared")));
});

test("backup survives a JSON round trip and validates", async () => {
  const db = createFakeDb(); await seed(db);
  const b = JSON.parse(JSON.stringify(await Backup.dump(db, ROOT, CODES)));
  const v = Backup.validate(b, CODES);
  assert.equal(v.ok, true);
  assert.equal(Object.keys(v.docs).length, userPaths(db).length);
});

test("restore after reset gives back exactly the same data", async () => {
  const db = createFakeDb(); await seed(db);
  const before = new Map(userPaths(db).map(p => [p, structuredClone(db._store.get(ROOT + "/" + p))]));
  const file = JSON.parse(JSON.stringify(await Backup.dump(db, ROOT, CODES)));
  await Backup.wipe(db, ROOT, CODES);
  assert.deepEqual(userPaths(db), []);
  const v = Backup.validate(file, CODES);
  await Backup.restore(db, ROOT, v.docs, CODES);
  assert.deepEqual(userPaths(db), [...before.keys()].sort());
  for (const [p, body] of before) assert.deepEqual(db._store.get(ROOT + "/" + p), body, p);
});

test("restore replaces current data instead of merging", async () => {
  const db = createFakeDb(); await seed(db);
  const file = JSON.parse(JSON.stringify(await Backup.dump(db, ROOT, CODES)));
  await put(db, "course-sv/cards/new-after-backup", { front: "ny" });
  await put(db, "course-sv/cards/c1", { front: "changed" });
  await Backup.restore(db, ROOT, Backup.validate(file, CODES).docs, CODES);
  assert.equal(db._store.has(ROOT + "/course-sv/cards/new-after-backup"), false);
  assert.equal(db._store.get(ROOT + "/course-sv/cards/c1").front, "snäll");
});

test("profile is written last during restore", async () => {
  const db = createFakeDb(); await seed(db);
  const file = await Backup.dump(db, ROOT, CODES);
  const order = [];
  const origDoc = db.doc;
  db.doc = p => { const r = origDoc(p); const s = r.set; r.set = async d => { order.push(p.slice(ROOT.length + 1)); return s(d); }; return r; };
  await Backup.restore(db, ROOT, file.docs, CODES);
  assert.equal(order.at(-1), "profile");
  assert.ok(order.indexOf("course-sv") > order.indexOf("course-sv/cards/c1"));
});

test("reset removes all app data and nothing else", async () => {
  const db = createFakeDb(); await seed(db);
  const n = await Backup.wipe(db, ROOT, CODES);
  assert.equal(n, 10);
  assert.deepEqual(userPaths(db), []);
  assert.ok(db._store.has("data/users/u2/profile"));
  assert.ok(db._store.has("shared/x"));
});

test("reset and dump handle more than 1000 documents in a collection", async () => {
  const db = createFakeDb();
  await put(db, "profile", { activeCourse: "sv" });
  for (let i = 0; i < 2350; i++) await put(db, `course-sv/lookups/lk-${String(i).padStart(5, "0")}`, { word: "w" + i, created: 1000 + Math.floor(i / 3) });
  const b = await Backup.dump(db, ROOT, ["sv"]);
  assert.equal(b.counts["course-sv/lookups"], 2350);
  await Backup.wipe(db, ROOT, ["sv"]);
  assert.deepEqual(userPaths(db), []);
});

test("busy store errors are retried, other errors are not", async () => {
  const db = createFakeDb({ failEvery: 4 });
  for (const [k, v] of createFakeDbSeeded()) db._store.set(k, v);
  const b = await Backup.dump(db, ROOT, CODES);
  assert.ok(Object.keys(b.docs).length >= 10);
  await Backup.wipe(db, ROOT, CODES);
  assert.deepEqual(userPaths(db), []);
  const bad = { doc: () => ({ get: async () => { throw { code: "invalid_argument" }; } }) };
  await assert.rejects(Backup.dump(bad, ROOT, CODES), e => e.code === "invalid_argument");
});
function createFakeDbSeeded() {
  const m = new Map();
  m.set(ROOT + "/profile", { activeCourse: "sv" });
  for (let i = 0; i < 9; i++) m.set(ROOT + "/course-sv/cards/c" + i, { front: "x" + i });
  return m;
}

test("validate rejects files that are not backups or that reach outside the app's data", () => {
  assert.equal(Backup.validate(null, CODES).ok, false);
  assert.equal(Backup.validate([1, 2], CODES).ok, false);
  assert.equal(Backup.validate({ hello: 1 }, CODES).ok, false);
  const base = { format: "language-notebook-backup", version: 2 };
  assert.equal(Backup.validate({ ...base, docs: {} }, CODES).ok, false);
  assert.equal(Backup.validate({ ...base, docs: { "course-sv/cards/c1": { a: 1 } } }, CODES).ok, false, "no profile");
  for (const k of ["../x", "course-sv/cards/../../x", "course-xx/cards/c1", "course-sv/secrets/c1", "course-sv/cards/c1/deep/d", "shared/x", "course-sv/cards/a b"])
    assert.equal(Backup.validate({ ...base, docs: { profile: {}, [k]: { a: 1 } } }, CODES).ok, false, k);
  assert.equal(Backup.validate({ ...base, docs: { profile: {}, "course-sv/cards/c1": [1] } }, CODES).ok, false, "array body");
  assert.equal(Backup.validate({ ...base, docs: { profile: { activeCourse: "sv" }, "course-sv/cards/c1": { a: 1 } } }, CODES).ok, true);
});

test("old version 1 export files can still be restored", async () => {
  const v1 = { exportedAt: "2026-11-01", version: 1, profile: { activeCourse: "sv", nativeLang: "fa" }, course: { lang: "sv", level: "A1" },
    errors: [{ cat: "word_order", count: 2 }], cards: [{ id: "c1", front: "hej", back: "سلام" }], sessions: [{ id: "s1", kind: "cards", date: 5 }],
    scores: [{ week: 1, reading: 3 }], readings: [], verbs: [{ id: "c1", verb: false }] };
  const v = Backup.validate(v1, CODES);
  assert.equal(v.ok, true);
  const db = createFakeDb();
  await Backup.restore(db, ROOT, v.docs, CODES);
  assert.deepEqual(db._store.get(ROOT + "/course-sv/cards/c1"), { front: "hej", back: "سلام" });
  assert.equal(db._store.get(ROOT + "/course-sv/scores/w1").reading, 3);
  assert.equal(db._store.get(ROOT + "/course-sv/errors/word_order").count, 2);
  assert.ok(db._store.has(ROOT + "/profile"));
});
