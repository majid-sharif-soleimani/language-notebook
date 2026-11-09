# Code map: index.html

Read this file first. It says where things are in `index.html`, so a change needs only the region it touches, not the whole file (about 5,000 lines, most of it course content and English strings).

## How to use it

1. Find the region for the task in the table below (or in "Where to find things").
2. Read only that region: `grep -n "#region KEY\|#endregion KEY" index.html` gives its exact lines.
3. Read the whole file only for structural changes (new region, moving code between regions, boot order).
4. After changing code, run `node scripts/codemap.mjs` and commit `docs/CODEMAP.md` with the change. CI runs `--check` and fails if markers are broken or this file is stale.

## Rules for the markers

- Every line of the main `<script>` lives inside exactly one region. Regions do not nest.
- Marker format, one line each: `// #region KEY — one-line description` and `// #endregion KEY` (`/* … */` in CSS, `<!-- … -->` in HTML).
- New code goes into the region it belongs to. A new feature that fits no region gets its own region, with a short description.
- The description after the dash is what appears in the table below: keep it short and true.
- `BACKUP-BEGIN` / `BACKUP-END` inside the `BACKUP` region stay as they are: `tests/backup.test.mjs` extracts the code between them.

## Where to find things

| Task | Region |
|---|---|
| Change week plans, error categories, scenarios, starter words, day phrases, letters and their sounds (`letters`) | `COURSES` (object `COURSES.sv` / `COURSES.en`) |
| Change the prompt pasted into ChatGPT voice sessions | `GPT_PROMPTS`, and `sessionPrompt()` in `PLAN` |
| Change a Claude prompt (analysis, exercises, grading, reading, lessons) | `PROMPTS`; lesson prompts `lessonPrompt()` / `pronPrompt2()` are in `PLAN` |
| Add or change UI text | Persian text in the code, English translation in `I18N_EN` (`UI_EN`), looked up by `tx()` in `HELPERS` |
| Daily routine steps on the first page | `buildSteps()` in `PLAN`; the «واژه‌ها» step makes missing day words with `makeDayWords()` in `DATA` |
| A new page or tab | `VIEWS` (router table) and `NAV` (menu groups: practice pages belong to the selected day, More pages to no day) |
| Cards and spaced review | grading in `DATA`, Leitner boxes in `LEITNER` (its settings block `lbSettingsBlock()` is shown in Settings), words page `renderCards()` and All words `renderAllWords()` in `PLAN` |
| Grammar lesson of a day / grammar of all days | `renderLesson()` / `renderAllGrammar()` in `PLAN` |
| Time field and «انجام شد» at the bottom of practice pages | `pageDoneRow()` / `markDoneRow()` in `PLAN` |
| Card deck of the practice pages (counter, previous/next, swipe) | `deck()` / `deckGo()` in `DECK`; used by `lessonDeck()` / `lessonCards()` and `pronDeck()` in `PLAN`, `renderPhrases()` in `DATA`, `renderDaily()` in `DRILL` |
| Content made on first open, remake buttons in the task box | `autoMake()` / `writeLesson()` / `makePron()` / `remakeButton()` / `pageDoneRow(di, ids, extras)` in `PLAN`; phrases into cards: `autoPhrases()` in `DATA`; reading texts: `makeReading()` in `READING_TALK` |
| Persian-only switch | `FA_ONLY` in `HELPERS` |
| Day practice: checking one card at once | `checkOne()` in `DRILL` (one practice session per visit in `transient.exRun`) |
| Words of a day made by themselves | `autoDayWords()` / `makeDayWords()` / `hasDayWords()` in `DATA`; a card's day is `cardDay()` in `STATE` |
| Error list, status rules (active / improving / resolved) | `errStatus()` / `activeErrors()` in `STATE`, writes in `applyAnalysis()` in `DATA` |
| Exercises | storage in `EXERCISES_DATA`, pages in `DRILL` |
| «یک سری دیگر مثل این» (in the task box of Day practice), scrolling to a new set | end of `renderDaily()` and `showNewSet()` in `DRILL` |
| Which phrase items are teaching lists, never cards (letters, number lists marked `"list"`), removal of old ones | `phraseNoCard()` / `dropListCards()` in `DATA` |
| Import a ChatGPT report, roleplay | `READING_TALK` (`importView`, `rp*`), review screen `analysisReview()` in `LOOKUP` |
| Settings, weekly scores | `PROGRESS` |
| Read / write the database | paths in `STATE`, listeners in `LIVE_DATA` |
| Backup, restore, reset | logic in `BACKUP`, UI in `MAINT_UI` |
| App version | `APP_VERSION` / `APP_DATE` in `MAINT_UI` |

## Data model (short)

The README has the full description and is the authority if this summary disagrees.

- `data/users/<uid>/profile`: `activeCourse`, `uiLang`, `nativeLang`, `tts`, `created`
- `data/users/<uid>/course-<code>` (one per language, e.g. `course-sv`): `lang`, `level`, `targetLevel`, `weeks`, `startDate`, `volume`, `leitner`, `roleplays`
- Card fields of note: `day` (course day a day-word was made for, when not the day it was added) and, on shadowing texts in `lessons`, `said` (sentences marked «تکرار کردم»)
- Collections under the course document (`col(name)` in `STATE`): `errors` (one doc per category), `cards`, `sessions`, `scores`, `days`, `exercises`, `readings`, `lessons`, `verbs`, `lookups`, `audio`, and `drills` (old format, migrated by `migrateDrill()`)

## Generated map

<!-- AUTO-BEGIN: generated by scripts/codemap.mjs, do not edit by hand -->

index.html: 5273 lines, 30 regions. Line numbers are refreshed by the script; search by marker, not by number.

| Region | Lines | What is in it |
|---|---|---|
| `CSS` | 8-263 | All styles: theme variables (light/dark), layout, tabs, cards, buttons, word popup |
| `MARKUP` | 266-276 | Static page shell: header, #view, bottom nav |
| `COURSES` | 280-709 | Course content per language (sv, en): links, tips, verb forms/groups, error categories, weekPlan, scenarios, starter words, letters, phrases |
| `GPT_PROMPTS` | 710-763 | SKILLS, KIND_FA and the ChatGPT voice-session prompts (GPT_PROMPTS, gptPrompt) |
| `HELPERS` | 765-835 | Helpers and interface language: UI(), isFa(), tx() translation, el() DOM builder, sv(), dates/numbers, toast, aiErrorText |
| `TTS` | 837-937 | Device text-to-speech (speechSynthesis) |
| `CLOUD_VOICE` | 939-1108 | Cloud Swedish voice via Speko, cached audio in col('audio'), TTS prefs and sayBtn() |
| `STATE` | 1110-1164 | Global state S, C() active course, db paths (base, courseRef, col), week info, error status/score, card day (cardDay), due cards |
| `DATA` | 1166-1534 | Writes: sessions, readings, applyAnalysis, cards, starter words, day words made by themselves (makeDayWords, autoDayWords), day phrases, pronunciation/example fill, card sessions and grading |
| `EXERCISES_DATA` | 1535-1589 | Exercise documents in col('exercises'): kinds, save, drafts, legacy drill migration, recordPractice |
| `PROMPTS` | 1591-1684 | Claude prompts: analysis, day exercises, grading, reading, card generation, pronunciation, writing task, roleplay rules; ai()/aiJson() |
| `UI_SHARED` | 1686-1693 | Small shared UI pieces: busyButton, aiMissingNote, errPair |
| `DECK` | 1694-1727 | Card deck shared by grammar, phrases, day practice and shadowing: counter, previous/next, swipe |
| `LOOKUP` | 1729-2014 | Word lookup popup (hover/tap), lookup cache and prefetch, findCard, analysisReview (review of an analysed report) |
| `NAV` | 2016-2063 | Bottom navigation groups, icons, sub-navigation |
| `VIEWS` | 2064-2177 | VIEWS router table, route(), render(), home view, session rows |
| `PLAN` | 2179-2855 | Daily plan: day/calendar math, grammar lesson and shadowing (as decks: lessonDeck, pronDeck), buildSteps(), ChatGPT session prompt, plan/lesson/pron/scores/cards pages, card generation |
| `VERBS` | 2857-2975 | Verb conjugation tables: scan, build with Claude, verbs page, verb groups guide, practicePage() |
| `DRILL` | 2976-3196 | Day practice (#drill) and all exercises (#exercises): make, deck with check per card (checkOne), similar, delete, render |
| `READING_TALK` | 3197-3604 | Reading aloud (RA player), reading, writing, talk page, ChatGPT report import, roleplay list/pick/chat |
| `LEITNER` | 3605-3774 | Leitner box: config, boxes, due queue, grading, settings, Leitner page |
| `PROGRESS` | 3775-3887 | Progress page, weekly score heatmap, settings block (UI language, voice source) |
| `COURSE_SWITCH` | 3889-3950 | Course documents per language, switchCourse(), new course form, courses block |
| `BACKUP` | 3952-4087 | Backup module (dump/validate/wipe/restore). Keep BACKUP-BEGIN/END: tests/backup.test.mjs extracts it |
| `LIVE_DATA` | 4089-4144 | Realtime listeners for profile and course collections into S |
| `CONFIRM` | 4146-4168 | In-page confirm dialog askConfirm() (window.confirm is blocked) |
| `MAINT_UI` | 4170-4264 | Backup/restore/reset UI, APP_VERSION, about and danger blocks |
| `SETUP` | 4266-4315 | Setup page for an empty store: levels, UI languages, setupView() |
| `I18N_EN` | 4316-5246 | UI_EN: English strings keyed by the Persian text, used by tx() |
| `BOOT` | 5248-5268 | Boot: connect db/user/sample, start listeners, first render |

### Top-level names per region

**COURSES**: `COURSES:282`

**GPT_PROMPTS**: `SKILLS:711`, `KIND_FA:712`, `GPT_PROMPTS:713`, `gptEn:746`, `GPT_PROMPTS_EN:761`, `gptPrompt:762`

**HELPERS**: `FA_ONLY:773`, `UI:774`, `isFa:775`, `uiDir:776`, `NL:777`, `sameLang:778`, `markRule:779`, `tx:780`, `cName:786`, `tPlan:787`, `uiApplied:788`, `applyUiLang:789`, `$:799`, `el:800`, `TL:814`, `sv:815`, `LOC:817`, `faNum:818`, `DAY:819`, `fmtDate:820`, `clean:821`, `norm:822`, `toast:824`, `aiErrorText:825`

**TTS**: `ttsText:839`, `TTS:842`

**CLOUD_VOICE**: `Cloud:943`, `prefetchText:1035`, `prefetchProgress:1040`, `compressAudio:1041`, `voiceHelp:1069`, `ttsPrefs:1087`, `TTS_RATES:1089`, `ttsRate:1090`, `deviceFirst:1092`, `setTtsPref:1093`, `SPEAKER_SVG:1098`, `sayBtn:1099`

**STATE**: `S:1112`, `C:1113`, `courseWeeks:1115`, `catLabel:1116`, `base:1117`, `courseRef:1118`, `col:1119`, `weekInfo:1121`, `level:1127`, `VOL_RATES:1129`, `volRate:1130`, `vol:1131`, `errStatus:1133`, `STATUS_FA:1139`, `errScore:1140`, `activeErrors:1141`, `seenToday:1143`, `cardDay:1147`, `addedToday:1148`, `todayCards:1149`, `dueCards:1150`, `extraCards:1152`, `nextDueText:1153`, `reviewButton:1154`, `weekMinutes:1160`

**DATA**: `sessionDay:1170`, `addSession:1171`, `newId:1175`, `saveReading:1177`, `applyAnalysis:1182`, `addCard:1200`, `starterBusy:1207`, `starterMissing:1208`, `addStarter:1212`, `starterButton:1228`, `dayWordsBusy:1236`, `hasDayWords:1239`, `startTodayReview:1240`, `makeDayWords:1247`, `autoDayWords:1277`, `dayPhrases:1286`, `phraseRule:1298`, `phraseNoCard:1305`, `phraseCardable:1306`, `phraseMissing:1307`, `dropListCards:1309`, `phraseBusy:1314`, `addPhrases:1315`, `phraseEx:1333`, `morePhraseExamples:1334`, `phraseList:1350`, `phraseItem:1352`, `phraseStep:1365`, `autoPhrases:1376`, `renderPhrases:1383`, `phrasesFor:1392`, `phraseAddButton:1395`, `renderAllPhrases:1402`, `pronBusy:1440`, `ensurePron:1441`, `exFaBusy:1465`, `ensureExampleFa:1466`, `mixQueue:1493`, `startCardSession:1516`, `gradeCard:1523`

**EXERCISES_DATA**: `EX_KINDS:1541`, `exKindOf:1542`, `exKindLabel:1543`, `exKindsAllowed:1548`, `exOpen:1549`, `exChain:1550`, `exWrite:1552`, `saveExDraft:1553`, `exRecord:1554`, `saveExercises:1560`, `migrateDrill:1567`, `recordPractice:1581`

**PROMPTS**: `catSpec:1593`, `analysisPrompt:1594`, `exKindSpec:1618`, `exJsonSpec:1627`, `dayExercisePrompt:1632`, `similarPrompt:1646`, `gradePrompt:1653`, `readingPrompt:1658`, `cardGenPrompt:1663`, `pronSpec:1666`, `pronFaSpec:1667`, `pronPrompt:1668`, `writingTaskPrompt:1673`, `roleplayRules:1677`, `ai:1682`, `aiJson:1683`

**UI_SHARED**: `busyButton:1688`, `aiMissingNote:1689`, `errPair:1690`

**DECK**: `deckGo:1698`, `deck:1704`

**LOOKUP**: `fnv:1731`, `WORD_RE:1732`, `str:1733`, `svText:1735`, `LAT_RUN:1749`, `mixedText:1750`, `markedText:1761`, `unmark:1771`, `sentenceAround:1772`, `cardKey:1778`, `findCard:1779`, `lookupPrompt:1780`, `lookMem:1787`, `rememberLookup:1788`, `lookupWord:1789`, `lookKey:1807`, `pfLookTimer:1808`, `pausePrefetch:1810`, `storeLookup:1811`, `schedulePrefetchLookups:1812`, `prefetchLookups:1813`, `batchLookupPrompt:1843`, `WP:1849`, `wordPopEl:1850`, `hideWordPopSoon:1860`, `hideWordPop:1861`, `placeWordPop:1867`, `fillWordPop:1877`, `openWord:1904`, `openSelection:1909`, `openLookup:1926`, `analysisReview:1972`

**NAV**: `NAV_ICONS:2020`, `NAV_GROUPS:2021`, `navGroupOf:2027`, `navLast:2028`, `navLink:2029`, `buildNav:2035`, `subNav:2047`, `subNavCollapsed:2056`, `syncSubNav:2057`

**VIEWS**: `VIEWS:2066`, `current:2067`, `freshTransient:2068`, `transient:2069`, `route:2071`, `render:2081`, `renderPending:2108`, `talkQuiet:2110`, `rerenderIfQuiet:2111`, `renderHome:2121`, `sessionRow:2157`, `logTimeBlock:2169`

**PLAN**: `dayKey:2183`, `startOfToday:2184`, `totalDays:2185`, `courseStartDate:2186`, `dayInfo:2188`, `todayN:2196`, `fmtLongDate:2197`, `sessionsOn:2198`, `didOn:2199`, `manualOn:2200`, `skippedOn:2202`, `isSetup:2203`, `setStepDone:2206`, `minutesField:2217`, `stepMinutes:2221`, `goTo:2222`, `dayCards:2224`, `openDayWords:2227`, `linkList:2232`, `LK:2234`, `lessonId:2237`, `LESSON_LABELS:2239`, `LL_ALL:2243`, `reEsc:2244`, `lessonPrompt:2245`, `lessonTopic:2259`, `writeLesson:2266`, `lessonBlock:2283`, `autoTried:2291`, `autoMake:2292`, `pronLessonId:2295`, `pronPrompt2:2296`, `makePron:2302`, `pronBlock:2316`, `pronDeck:2324`, `NUM_RE:2354`, `numOf:2355`, `lessonCards:2356`, `lessonDeck:2396`, `fillLesson:2403`, `buildSteps:2417`, `linkButtons:2469`, `copyStartButton:2470`, `copyPromptButton:2473`, `lessonExamples:2477`, `sessionPrompt:2483`, `sessionPromptBlock:2505`, `stepDone:2511`, `dayStatus:2513`, `REL_FA:2518`, `selectDay:2520`, `calendarBlock:2521`, `dayHeader:2546`, `dayRecord:2564`, `currentDay:2579`, `taskItem:2584`, `renderPlan:2602`, `dayPageHead:2626`, `renderPron:2636`, `pageDoneRow:2645`, `remakeButton:2652`, `renderScores:2656`, `markDoneRow:2658`, `renderLesson:2664`, `renderAllGrammar:2673`, `renderCards:2695`, `cardRows:2749`, `renderAllWords:2757`, `exMoreBusy:2771`, `moreExamples:2772`, `cardFace:2805`, `openBrowse:2834`, `closeBrowse:2839`, `manualCardStart:2847`, `addCardBlock:2848`

**VERBS**: `verbScanTimer:2861`, `saveVerb:2862`, `scheduleVerbScan:2863`, `scanVerbs:2864`, `verbForms:2885`, `verbTablePrompt:2886`, `verbBusy:2890`, `buildVerbTable:2891`, `verbList:2903`, `renderVerbs:2908`, `verbGroupsGuide:2951`, `seg:2964`, `practicePage:2967`

**DRILL**: `dayNOf:2980`, `exDayLabel:2981`, `exShownOpen:2987`, `exAnswer:2988`, `exOrder:2990`, `exKindsSel:2997`, `exClean:2998`, `exSaveError:2999`, `makeDayExercises:3000`, `makeSimilar:3013`, `showNewSet:3027`, `deleteExercise:3037`, `checkExercises:3042`, `checkOne:3073`, `exItem:3099`, `exGroup:3130`, `exRootSet:3141`, `renderDaily:3142`, `renderAllExercises:3174`

**READING_TALK**: `splitSentences:3201`, `RA:3202`, `sentPlayBtn:3300`, `openReading:3306`, `readingDay:3311`, `readingBusy:3314`, `makeReading:3315`, `readingView:3327`, `writingView:3379`, `renderTalk:3409`, `importView:3417`, `RP_MAX:3444`, `savedRoleplays:3445`, `rpTitle:3446`, `saveRoleplays:3447`, `deleteRoleplay:3448`, `rpScenarioPrompt:3452`, `rpGptPrompt:3460`, `freeScenario:3483`, `newPick:3488`, `openFreeTalk:3489`, `roleplayView:3490`, `pickRoleplay:3495`, `rpListView:3496`, `rpPickView:3530`, `rpGptView:3543`, `roleplayChat:3564`, `startRoleplay:3591`, `rpReply:3592`

**LEITNER**: `LB_UNITS:3613`, `LB_PRESETS:3614`, `LB_MAX:3620`, `lbConf:3621`, `lbCount:3628`, `lbName:3629`, `lbEvery:3630`, `lbLearned:3631`, `lbBox:3633`, `lbNextDue:3634`, `lbDue:3638`, `lbPracticedToday:3639`, `lbNewToday:3640`, `lbFresh:3641`, `lbTodayQueue:3642`, `lbNextText:3649`, `startLeitner:3656`, `setLeitnerBox:3665`, `gradeLeitner:3672`, `saveLbConf:3680`, `lbSettingsBlock:3683`, `renderLeitner:3712`

**PROGRESS**: `renderProgress:3776`, `heatStyle:3796`, `scoresBlock:3797`, `uiLangRow:3817`, `settingsBlock:3828`, `voiceSourceRow:3859`

**COURSE_SWITCH**: `courseDocs:3892`, `readCourseDocs:3893`, `switchCourse:3898`, `newCourseForm:3907`, `coursesBlock:3932`

**BACKUP**: `Backup:3954`

**LIVE_DATA**: `courseUnsubs:4093`, `clearCourseState:4094`, `stopCourseListeners:4100`, `startProfileListener:4101`, `startCourseListeners:4115`

**CONFIRM**: `askConfirm:4148`

**MAINT_UI**: `allCodes:4172`, `maintView:4173`, `maintTick:4180`, `setMaint:4181`, `saveBackupFile:4182`, `countsText:4194`, `readFileText:4198`, `restoreFromFile:4202`, `startOver:4216`, `runMaint:4225`, `backupBlock:4240`, `APP_VERSION:4253`, `aboutBlock:4254`, `dangerBlock:4259`

**SETUP**: `LEVELS:4268`, `LEVEL_FA:4269`, `levelOpt:4270`, `UI_LANGS:4271`, `setupView:4272`

**I18N_EN**: `UI_EN:4318`

<!-- AUTO-END -->
