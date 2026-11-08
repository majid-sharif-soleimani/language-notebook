# CLAUDE.md

Context for Claude when working on this repository.

## Owner

Majid, a backend C#/.NET developer (20+ years) living in Sweden. He speaks Persian with Claude. He is taking an intensive 8-week Swedish course that started on 2026-11-03 (about 4 hours a day, A1 to end of A2) and uses this app every day.

When replying in Persian: every line, including the first item of every list and every table row, must start with a Persian word, never with an English word, a name such as Claude, code, or a command.

## What this is

Language Notebook (دفتر زبان): a personal, AI-assisted language-learning notebook for Persian speakers. See README.md for features, data model, prompts and progress rules.

- **v1 (live):** `index.html`, published as a claude.ai artifact at https://claude.ai/artifact/K6tMWajbY7WPgEMfQDLGeM with capabilities `db`, `user`, `sample`, `downloads`, `mcp` (Speko voice). Swedish and English courses, Persian or English interface; used by Majid.
- **v2 (planned):** standalone cloud app, ASP.NET Core + PostgreSQL + PWA, Google sign-in, `Microsoft.Extensions.AI` with Claude as default, in-app voice conversation, profiles per learner (Majid: Swedish; his teenage son: English) with a read-only parent view, content filtering for teenagers, import of the v1 JSON export. Budget about 20 USD a month for AI and hosting.

## Files

| File | Contents |
|---|---|
| `docs/CODEMAP.md` | Map of `index.html`: its regions with line ranges, where each kind of change goes, short data model. Read it first |
| `index.html` | The whole v1 app, split into `#region` sections; course content is in the `COURSES` object |
| `scripts/codemap.mjs` | Regenerates the generated part of `docs/CODEMAP.md` from the region markers (`--check` to verify) |
| `README.md` | Features, data model, progress rules, prompts, limitations, roadmap |
| `tests/` | Unit tests for backup/restore/reset and jsdom tests of the page (`npm test`) |
| `docs/swedish-8-week-plan.md` | Majid's original 8-week Swedish plan (Persian) |
| `docs/glossary.md` | Names of the app's parts used in conversation with Majid (Persian), with their names in the code; keep it updated when UI parts are added or renamed |
| `docs/claude-project/project-instructions.md` | Full instructions for the claude.ai Project (Persian). The Project's own instructions field holds only a short pointer to this file plus the Persian writing rule, so rule changes are made here and reach the Project by a repo Sync |

## Code map: always keep it current

- Start every task by reading `docs/CODEMAP.md`, not the whole `index.html`. Then read only the region(s) the task needs: `grep -n "#region KEY\|#endregion KEY" index.html` gives the line range.
- Read the whole `index.html` only for structural changes (a new region, moving code between regions, boot order).
- Every line of the main `<script>` stays inside exactly one `#region KEY — description` / `#endregion KEY` pair. New code goes into the region it belongs to; a feature that fits nowhere gets a new region with a one-line description.
- **Every change to `index.html` updates the code map in the same commit:** run `node scripts/codemap.mjs`, and if what a region holds has changed, update its description in the marker and the "Where to find things" table and data model in `docs/CODEMAP.md`. A commit that changes `index.html` without an up-to-date `docs/CODEMAP.md` is incomplete.
- CI (`.github/workflows/codemap.yml`) fails on broken markers and regenerates the map on `main` as a safety net; don't rely on it instead of running the script.

## Rules for changes to v1

- Always republish to the **same artifact URL** so learner data is kept. Never publish a new artifact for the app.
- **The repo is the source of truth.** Start from `git pull` on `main`; there is no need to download the live page and compare it before work. Every change goes in this order: edit, test (see "Testing"), commit and push to `main`, then publish that same `index.html` to the artifact. Nothing is published that is not pushed, and a change whose tests fail is neither pushed nor published. If the live page ever differs from `main`, `main` wins: republish it.
- After publishing, check the page by its sha256 only: the `read_file` summary gives it; compare with `sha256sum index.html`. No full download is needed.
- Read the current `index.html` (after `git pull`) before editing.
- Every published change raises `APP_VERSION` in `index.html` (shown in Settings → «درباره برنامه») and sets `APP_DATE` to the release day: minor for a new feature or changed behaviour, patch for a fix or small adjustment, major only for a breaking change such as a data migration.
- `index.html` in the repo is the page exactly as the artifact service returns it (with its `<!doctype html>…<body>` wrapper). To publish, send only what is between `<body>` and `</body></html>`, without the one newline right after `<body>` and the one right before `</body>`: the service adds both back. With `publish_files` (preferred), publish the whole `index.html` unchanged instead (a body-only file is stored as is, without the wrapper). Then compare sha256 as above.
- Keep it a single file with no build step and no external libraries (Google Fonts only).
- **Persian only for now (since 1.15.0, Majid's decision, until he asks again):** `FA_ONLY = true` in `HELPERS` makes `UI()` always Persian and hides the interface-language choice; the English tests in `tests/ui-en.test.mjs` are skipped. New texts still go through `tx("…")` but need no `UI_EN` entry while this holds. To bring English back: set `FA_ONLY` to false, remove the skip, and add the missing `UI_EN` entries.
- UI text is Persian, right-to-left, and goes through `tx("…")`; (while English is on) every new or changed Persian text needs its English entry in `UI_EN` (the English interface, left-to-right). `npm test` fails on a missing one. Target-language text uses `lang` of the course (`TL()`), left-to-right, serif face.
- The Persian interface must stay exactly as it is when the English one changes: `tx()` returns Persian keys unchanged.
- Colours come from the theme tokens in `:root` (light and dark).
- Database writes are awaited one at a time, never from render code or snapshot callbacks.
- Don't change document paths or field names without a migration for existing data. A new collection must be added to `Backup.SUBS`, or backup, restore and reset miss it.
- Course content (week plan, error categories, scenarios, starter deck) lives in the `COURSES` object.
- Keep v1 small and stable: the main risk of this project is that building the tool eats the time meant for learning Swedish.

## Testing

Every change to `index.html` is tested before it is pushed. One run is enough; don't repeat a passing run to be sure.

- `npm run check` does everything at once: installs dev dependencies if `node_modules` is missing, checks the code map, and runs all tests with a 60-second limit per test, so a stuck test fails fast instead of hanging.
- For a change limited to one area, running only the files for that area is enough: `node --test --test-timeout=60000 tests/<file>`. Always include `tests/views.test.mjs` (every view opens without script errors; `tests/ui-en.test.mjs` is skipped while the app is Persian-only) (it catches missing English strings) plus the file for the area:

| Area | Test file |
|---|---|
| Setup page, plan, words, Leitner, phrases, backup/restore/reset end to end | `tests/app.test.mjs` |
| Backup module alone | `tests/backup.test.mjs` |
| Day practice, all exercises | `tests/exercises.test.mjs` |
| Conversation page, role-plays | `tests/roleplay.test.mjs` |
| Letter and number lists kept out of the cards | `tests/phrase-lists.test.mjs` |
| Every view opens; lesson, phrases and shadowing decks | `tests/views.test.mjs` |

- Run the full `npm run check` when the change touches data, setup, backup, reset or boot, or when unsure.
- If a test times out or fails without a clear reason, stop and report it; don't rerun it in a loop.

## Git

- Work on `main`. Clear commit messages. Update README.md when behaviour or the data model changes.
