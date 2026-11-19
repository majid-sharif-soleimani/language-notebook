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
| How the plan shows the course days: rope (mode 1, default) or coloured calendar (mode 2) | `daysBlock()` / `ropeBlock()` (rope picture symbols `ROPE_ART`, drawn by `ropePiece()` / `ropeKnot()`) / `calendarBlock()` / `planView()` in `PLAN`; the setting `planViewRow()` in `PROGRESS` (`profile.planView`) |
| Which day is shown when none is chosen (the day after the last complete day) | `defaultDayN()` / `currentDay()` / `selectDay()` in `PLAN`; `sessionDay()` in `DATA` dates work for it |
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

- `data/users/<uid>/profile`: `activeCourse`, `uiLang`, `nativeLang`, `tts`, `planView` (`rope` / `calendar`), `created`
- `data/users/<uid>/course-<code>` (one per language, e.g. `course-sv`): `lang`, `level`, `targetLevel`, `weeks`, `startDate`, `volume`, `leitner`, `roleplays`
- Card fields of note: `day` (course day a day-word was made for, when not the day it was added) and, on shadowing texts in `lessons`, `said` (sentences marked «تکرار کردم»)
- Collections under the course document (`col(name)` in `STATE`): `errors` (one doc per category), `cards`, `sessions`, `scores`, `days`, `exercises`, `readings`, `lessons`, `verbs`, `lookups`, `audio`, and `drills` (old format, migrated by `migrateDrill()`)

## Generated map

<!-- AUTO-BEGIN: generated by scripts/codemap.mjs, do not edit by hand -->

index.html: 5460 lines, 30 regions. Line numbers are refreshed by the script; search by marker, not by number.

| Region | Lines | What is in it |
|---|---|---|
| `CSS` | 8-285 | All styles: theme variables (light/dark), layout, tabs, cards, buttons, word popup |
| `MARKUP` | 288-298 | Static page shell: header, #view, bottom nav |
| `COURSES` | 302-756 | Course content per language (sv, en): links, tips, verb forms/groups, error categories, weekPlan, scenarios, starter words, letters, phrases |
| `GPT_PROMPTS` | 757-810 | SKILLS, KIND_FA and the ChatGPT voice-session prompts (GPT_PROMPTS, gptPrompt) |
| `HELPERS` | 812-882 | Helpers and interface language: UI(), isFa(), tx() translation, el() DOM builder, sv(), dates/numbers, toast, aiErrorText |
| `TTS` | 884-984 | Device text-to-speech (speechSynthesis) |
| `CLOUD_VOICE` | 986-1155 | Cloud Swedish voice via Speko, cached audio in col('audio'), TTS prefs and sayBtn() |
| `STATE` | 1157-1211 | Global state S, C() active course, db paths (base, courseRef, col), week info, error status/score, card day (cardDay), due cards |
| `DATA` | 1213-1581 | Writes: sessions, readings, applyAnalysis, cards, starter words, day words made by themselves (makeDayWords, autoDayWords), day phrases, pronunciation/example fill, card sessions and grading |
| `EXERCISES_DATA` | 1582-1636 | Exercise documents in col('exercises'): kinds, save, drafts, legacy drill migration, recordPractice |
| `PROMPTS` | 1638-1731 | Claude prompts: analysis, day exercises, grading, reading, card generation, pronunciation, writing task, roleplay rules; ai()/aiJson() |
| `UI_SHARED` | 1733-1740 | Small shared UI pieces: busyButton, aiMissingNote, errPair |
| `DECK` | 1741-1774 | Card deck shared by grammar, phrases, day practice and shadowing: counter, previous/next, swipe |
| `LOOKUP` | 1776-2061 | Word lookup popup (hover/tap), lookup cache and prefetch, findCard, analysisReview (review of an analysed report) |
| `NAV` | 2063-2110 | Bottom navigation groups, icons, sub-navigation |
| `VIEWS` | 2111-2225 | VIEWS router table, route(), render(), home view, session rows |
| `PLAN` | 2227-2986 | Daily plan: day/calendar math, days strip (rope or calendar), grammar lesson and shadowing (as decks: lessonDeck, pronDeck), buildSteps(), ChatGPT session prompt, plan/lesson/pron/scores/cards pages, card generation |
| `VERBS` | 2988-3145 | Verb conjugation: scan, build with Claude, verbs page (rules guide, my verbs table, verb page with forms row and examples table), practicePage() |
| `DRILL` | 3146-3366 | Day practice (#drill) and all exercises (#exercises): make, deck with check per card (checkOne), similar, delete, render |
| `READING_TALK` | 3367-3779 | Reading aloud (RA player), reading, writing, talk page, ChatGPT report import, roleplay list/pick/chat |
| `LEITNER` | 3780-3949 | Leitner box: config, boxes, due queue, grading, settings, Leitner page |
| `PROGRESS` | 3950-4073 | Progress page, weekly score heatmap, settings block (UI language, voice source, plan view) |
| `COURSE_SWITCH` | 4075-4136 | Course documents per language, switchCourse(), new course form, courses block |
| `BACKUP` | 4138-4273 | Backup module (dump/validate/wipe/restore). Keep BACKUP-BEGIN/END: tests/backup.test.mjs extracts it |
| `LIVE_DATA` | 4275-4330 | Realtime listeners for profile and course collections into S |
| `CONFIRM` | 4332-4354 | In-page confirm dialog askConfirm() (window.confirm is blocked) |
| `MAINT_UI` | 4356-4451 | Backup/restore/reset UI, APP_VERSION, about and danger blocks |
| `SETUP` | 4453-4502 | Setup page for an empty store: levels, UI languages, setupView() |
| `I18N_EN` | 4503-5433 | UI_EN: English strings keyed by the Persian text, used by tx() |
| `BOOT` | 5435-5455 | Boot: connect db/user/sample, start listeners, first render |

### Top-level names per region

**COURSES**: `COURSES:304`

**GPT_PROMPTS**: `SKILLS:758`, `KIND_FA:759`, `GPT_PROMPTS:760`, `gptEn:793`, `GPT_PROMPTS_EN:808`, `gptPrompt:809`

**HELPERS**: `FA_ONLY:820`, `UI:821`, `isFa:822`, `uiDir:823`, `NL:824`, `sameLang:825`, `markRule:826`, `tx:827`, `cName:833`, `tPlan:834`, `uiApplied:835`, `applyUiLang:836`, `$:846`, `el:847`, `TL:861`, `sv:862`, `LOC:864`, `faNum:865`, `DAY:866`, `fmtDate:867`, `clean:868`, `norm:869`, `toast:871`, `aiErrorText:872`

**TTS**: `ttsText:886`, `TTS:889`

**CLOUD_VOICE**: `Cloud:990`, `prefetchText:1082`, `prefetchProgress:1087`, `compressAudio:1088`, `voiceHelp:1116`, `ttsPrefs:1134`, `TTS_RATES:1136`, `ttsRate:1137`, `deviceFirst:1139`, `setTtsPref:1140`, `SPEAKER_SVG:1145`, `sayBtn:1146`

**STATE**: `S:1159`, `C:1160`, `courseWeeks:1162`, `catLabel:1163`, `base:1164`, `courseRef:1165`, `col:1166`, `weekInfo:1168`, `level:1174`, `VOL_RATES:1176`, `volRate:1177`, `vol:1178`, `errStatus:1180`, `STATUS_FA:1186`, `errScore:1187`, `activeErrors:1188`, `seenToday:1190`, `cardDay:1194`, `addedToday:1195`, `todayCards:1196`, `dueCards:1197`, `extraCards:1199`, `nextDueText:1200`, `reviewButton:1201`, `weekMinutes:1207`

**DATA**: `sessionDay:1217`, `addSession:1218`, `newId:1222`, `saveReading:1224`, `applyAnalysis:1229`, `addCard:1247`, `starterBusy:1254`, `starterMissing:1255`, `addStarter:1259`, `starterButton:1275`, `dayWordsBusy:1283`, `hasDayWords:1286`, `startTodayReview:1287`, `makeDayWords:1294`, `autoDayWords:1324`, `dayPhrases:1333`, `phraseRule:1345`, `phraseNoCard:1352`, `phraseCardable:1353`, `phraseMissing:1354`, `dropListCards:1356`, `phraseBusy:1361`, `addPhrases:1362`, `phraseEx:1380`, `morePhraseExamples:1381`, `phraseList:1397`, `phraseItem:1399`, `phraseStep:1412`, `autoPhrases:1423`, `renderPhrases:1430`, `phrasesFor:1439`, `phraseAddButton:1442`, `renderAllPhrases:1449`, `pronBusy:1487`, `ensurePron:1488`, `exFaBusy:1512`, `ensureExampleFa:1513`, `mixQueue:1540`, `startCardSession:1563`, `gradeCard:1570`

**EXERCISES_DATA**: `EX_KINDS:1588`, `exKindOf:1589`, `exKindLabel:1590`, `exKindsAllowed:1595`, `exOpen:1596`, `exChain:1597`, `exWrite:1599`, `saveExDraft:1600`, `exRecord:1601`, `saveExercises:1607`, `migrateDrill:1614`, `recordPractice:1628`

**PROMPTS**: `catSpec:1640`, `analysisPrompt:1641`, `exKindSpec:1665`, `exJsonSpec:1674`, `dayExercisePrompt:1679`, `similarPrompt:1693`, `gradePrompt:1700`, `readingPrompt:1705`, `cardGenPrompt:1710`, `pronSpec:1713`, `pronFaSpec:1714`, `pronPrompt:1715`, `writingTaskPrompt:1720`, `roleplayRules:1724`, `ai:1729`, `aiJson:1730`

**UI_SHARED**: `busyButton:1735`, `aiMissingNote:1736`, `errPair:1737`

**DECK**: `deckGo:1745`, `deck:1751`

**LOOKUP**: `fnv:1778`, `WORD_RE:1779`, `str:1780`, `svText:1782`, `LAT_RUN:1796`, `mixedText:1797`, `markedText:1808`, `unmark:1818`, `sentenceAround:1819`, `cardKey:1825`, `findCard:1826`, `lookupPrompt:1827`, `lookMem:1834`, `rememberLookup:1835`, `lookupWord:1836`, `lookKey:1854`, `pfLookTimer:1855`, `pausePrefetch:1857`, `storeLookup:1858`, `schedulePrefetchLookups:1859`, `prefetchLookups:1860`, `batchLookupPrompt:1890`, `WP:1896`, `wordPopEl:1897`, `hideWordPopSoon:1907`, `hideWordPop:1908`, `placeWordPop:1914`, `fillWordPop:1924`, `openWord:1951`, `openSelection:1956`, `openLookup:1973`, `analysisReview:2019`

**NAV**: `NAV_ICONS:2067`, `NAV_GROUPS:2068`, `navGroupOf:2074`, `navLast:2075`, `navLink:2076`, `buildNav:2082`, `subNav:2094`, `subNavCollapsed:2103`, `syncSubNav:2104`

**VIEWS**: `VIEWS:2113`, `current:2114`, `freshTransient:2115`, `transient:2116`, `route:2118`, `render:2128`, `renderPending:2156`, `talkQuiet:2158`, `rerenderIfQuiet:2159`, `renderHome:2169`, `sessionRow:2205`, `logTimeBlock:2217`

**PLAN**: `dayKey:2231`, `startOfToday:2232`, `totalDays:2233`, `courseStartDate:2234`, `dayInfo:2236`, `todayN:2244`, `fmtLongDate:2245`, `sessionsOn:2246`, `didOn:2247`, `manualOn:2248`, `skippedOn:2250`, `isSetup:2251`, `setStepDone:2254`, `minutesField:2265`, `stepMinutes:2269`, `goTo:2270`, `dayCards:2272`, `openDayWords:2275`, `linkList:2280`, `LK:2282`, `lessonId:2285`, `LESSON_LABELS:2287`, `LL_ALL:2291`, `reEsc:2292`, `lessonPrompt:2293`, `lessonTopic:2307`, `writeLesson:2314`, `lessonBlock:2331`, `autoTried:2339`, `autoMake:2340`, `pronLessonId:2343`, `pronPrompt2:2344`, `makePron:2350`, `pronBlock:2364`, `pronDeck:2372`, `NUM_RE:2402`, `numOf:2403`, `lessonCards:2404`, `lessonDeck:2460`, `fillLesson:2467`, `buildSteps:2481`, `linkButtons:2533`, `copyStartButton:2534`, `copyPromptButton:2537`, `lessonExamples:2541`, `sessionPrompt:2547`, `sessionPromptBlock:2569`, `stepDone:2575`, `dayStatus:2577`, `REL_FA:2582`, `planView:2585`, `setPlanView:2586`, `daysBlock:2590`, `ROPE_ART:2595`, `SVGNS:2596`, `ropeArt:2598`, `ropePiece:2599`, `ropeKnot:2603`, `ropeBlock:2604`, `selectDay:2631`, `calendarBlock:2632`, `dayHeader:2657`, `dayRecord:2676`, `defDayN:2693`, `defaultDayN:2694`, `currentDay:2701`, `taskItem:2705`, `renderPlan:2723`, `dayPageHead:2748`, `renderPron:2755`, `pageDoneRow:2767`, `remakeButton:2780`, `renderScores:2784`, `markDoneRow:2786`, `renderLesson:2792`, `renderAllGrammar:2801`, `renderCards:2823`, `cardRows:2880`, `renderAllWords:2888`, `exMoreBusy:2902`, `moreExamples:2903`, `cardFace:2936`, `openBrowse:2965`, `closeBrowse:2970`, `manualCardStart:2978`, `addCardBlock:2979`

**VERBS**: `verbScanTimer:2992`, `saveVerb:2993`, `scheduleVerbScan:2994`, `scanVerbs:2995`, `verbForms:3016`, `VERB_LAST:3018`, `verbOrder:3019`, `verbShown:3020`, `verbTablePrompt:3021`, `verbBusy:3025`, `buildVerbTable:3026`, `verbList:3038`, `verbFormOf:3044`, `verbTd:3045`, `verbAllBusy:3046`, `buildAllVerbTables:3047`, `openVerb:3052`, `renderVerbs:3053`, `verbGroupsGuide:3115`, `seg:3134`, `practicePage:3137`

**DRILL**: `dayNOf:3150`, `exDayLabel:3151`, `exShownOpen:3157`, `exAnswer:3158`, `exOrder:3160`, `exKindsSel:3167`, `exClean:3168`, `exSaveError:3169`, `makeDayExercises:3170`, `makeSimilar:3183`, `showNewSet:3197`, `deleteExercise:3207`, `checkExercises:3212`, `checkOne:3243`, `exItem:3269`, `exGroup:3300`, `exRootSet:3311`, `renderDaily:3312`, `renderAllExercises:3344`

**READING_TALK**: `splitSentences:3371`, `RA:3372`, `sentPlayBtn:3470`, `openReading:3476`, `readingDay:3481`, `readingBusy:3484`, `makeReading:3485`, `readingView:3497`, `writingView:3550`, `renderTalk:3584`, `importView:3592`, `RP_MAX:3619`, `savedRoleplays:3620`, `rpTitle:3621`, `saveRoleplays:3622`, `deleteRoleplay:3623`, `rpScenarioPrompt:3627`, `rpGptPrompt:3635`, `freeScenario:3658`, `newPick:3663`, `openFreeTalk:3664`, `roleplayView:3665`, `pickRoleplay:3670`, `rpListView:3671`, `rpPickView:3705`, `rpGptView:3718`, `roleplayChat:3739`, `startRoleplay:3766`, `rpReply:3767`

**LEITNER**: `LB_UNITS:3788`, `LB_PRESETS:3789`, `LB_MAX:3795`, `lbConf:3796`, `lbCount:3803`, `lbName:3804`, `lbEvery:3805`, `lbLearned:3806`, `lbBox:3808`, `lbNextDue:3809`, `lbDue:3813`, `lbPracticedToday:3814`, `lbNewToday:3815`, `lbFresh:3816`, `lbTodayQueue:3817`, `lbNextText:3824`, `startLeitner:3831`, `setLeitnerBox:3840`, `gradeLeitner:3847`, `saveLbConf:3855`, `lbSettingsBlock:3858`, `renderLeitner:3887`

**PROGRESS**: `renderProgress:3951`, `heatStyle:3971`, `scoresBlock:3972`, `uiLangRow:3992`, `settingsBlock:4003`, `planViewRow:4035`, `voiceSourceRow:4045`

**COURSE_SWITCH**: `courseDocs:4078`, `readCourseDocs:4079`, `switchCourse:4084`, `newCourseForm:4093`, `coursesBlock:4118`

**BACKUP**: `Backup:4140`

**LIVE_DATA**: `courseUnsubs:4279`, `clearCourseState:4280`, `stopCourseListeners:4286`, `startProfileListener:4287`, `startCourseListeners:4301`

**CONFIRM**: `askConfirm:4334`

**MAINT_UI**: `allCodes:4358`, `maintView:4359`, `maintTick:4366`, `setMaint:4367`, `saveBackupFile:4368`, `countsText:4380`, `readFileText:4384`, `restoreFromFile:4388`, `startOver:4402`, `runMaint:4411`, `backupBlock:4427`, `APP_VERSION:4440`, `aboutBlock:4441`, `dangerBlock:4446`

**SETUP**: `LEVELS:4455`, `LEVEL_FA:4456`, `levelOpt:4457`, `UI_LANGS:4458`, `setupView:4459`

**I18N_EN**: `UI_EN:4505`

<!-- AUTO-END -->
