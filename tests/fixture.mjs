// A learner store with something in every part of the app, used to open every view in the page tests.
export const UID = "u1", ROOT = "data/users/" + UID;
export async function fillStore(db, { ui = "fa", course = "sv" } = {}) {
  const day = 864e5, now = Date.now();
  const start = new Date(now - 9 * day).toISOString().slice(0, 10);
  const c = `${ROOT}/course-${course}`;
  const sv = course === "sv", en = ui === "en";
  const L = (fa, english) => en ? english : fa;
  await db.doc(ROOT + "/profile").set({ activeCourse: course, nativeLang: ui, uiLang: ui, created: 1 });
  await db.doc(c).set({ lang: course, level: "A1", targetLevel: "A2", weeks: 8, startDate: start, created: 1 });
  const cards = sv
    ? [["hej", L("سلام", "hello"), "Hej! Jag heter Majid."], ["arbeta", L("کار کردن", "to work"), "Jag arbetar hemma."], ["en lägenhet", L("آپارتمان", "a flat"), "Vi bor i en lägenhet."]]
    : [["hello", L("سلام", "a greeting"), "Hello! My name is Majid."], ["to work", L("کار کردن", "to do your job"), "I work at home."], ["a flat", L("آپارتمان", "a home on one floor"), "We live in a flat."]];
  for (const [k, [front, back, example]] of cards.entries())
    await db.doc(`${c}/cards/k${k}`).set({ front, back, example, ipa: "hej", pronFa: L("هِی", ""), due: k ? now + 3 * day : 0, interval: k, ease: 2.5, reps: k, lapses: 0, created: now - k * day, source: "starter", lbox: k + 1, ldue: k ? now + day : 0, llast: k === 2 ? now : 0 });
  await db.doc(`${c}/errors/${sv ? "v2" : "tense"}`).set({ cat: sv ? "v2" : "tense", count: 4, firstSeen: now - 5 * day, lastSeen: now - day, sinceSeen: 0, examples: [{ mine: sv ? "Idag jag arbetar." : "Yesterday I go.", correct: sv ? "Idag arbetar jag." : "Yesterday I went.", note: L("یادداشت", "note"), date: now, src: "chatgpt" }], recent: [true, false], pTotal: 2, pCorrect: 1 });
  for (const kind of ["chatgpt", "practice", "reading", "cards", "leitner", "log", "writing", "roleplay"])
    await db.doc(`${c}/sessions/s-${kind}`).set({ kind, date: now - day, minutes: 20, topic: "topic", errorCount: 2, score: 75, level: "A1" });
  await db.doc(`${c}/scores/w1`).set({ week: 1, listening: 3, reading: 2.5, writing: 3, speaking: 2, grammar: 3, vocab: 3.5, updated: now });
  await db.doc(`${c}/readings/r1`).set({ date: now - day, title: sv ? "En dag i Stockholm" : "A day in London", text: sv ? "Jag bor i Stockholm. Jag arbetar hemma." : "I live in London. I work at home.", text_fa: L("متن", "text"), glossary: [{ sv: sv ? "arbeta" : "to work", fa: L("کار کردن", "to work") }], questions: [{ q: L("سؤال؟", "Question?"), options: L(["الف", "ب", "ج", "د"], ["a", "b", "c", "d"]), correct: 0, explain_fa: L("توضیح", "because") }], level: "A1", week: 1, reads: 1, lastScore: 50 });
  await db.doc(`${c}/verbs/k1`).set({ verb: true, inf: sv ? "arbeta" : "work", fa: L("کار کردن", "to work"), card: "x", created: 1, table: { group: sv ? "1" : "regular", note_fa: L("یادداشت", "note"), forms: [{ key: sv ? "presens" : "present", form: sv ? "arbetar" : "work / works", example: sv ? "Jag arbetar." : "I work.", example_fa: L("کار می‌کنم.", "I work.") }] } });
  await db.doc(`${c}/verbs/k0`).set({ verb: false, card: "x", created: 1 });
  await db.doc(`${c}/verbs/k2`).set({ verb: false, card: "x", created: 1 });
}
// Every tab of the app, with the hash that opens it.
export const TABS = ["plan", "lesson", "cards", "drill", "phrases", "allphrases", "reading", "writing", "talk", "exercises", "leitner", "verbs", "setup", "grammar", "words", "pron"];
