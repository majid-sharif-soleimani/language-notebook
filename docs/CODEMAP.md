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

index.html: 5391 lines, 30 regions. Line numbers are refreshed by the script; search by marker, not by number.

| Region | Lines | What is in it |
|---|---|---|
| `CSS` | 8-280 | All styles: theme variables (light/dark), layout, tabs, cards, buttons, word popup |
| `MARKUP` | 283-293 | Static page shell: header, #view, bottom nav |
| `COURSES` | 297-726 | Course content per language (sv, en): links, tips, verb forms/groups, error categories, weekPlan, scenarios, starter words, letters, phrases |
| `GPT_PROMPTS` | 727-780 | SKILLS, KIND_FA and the ChatGPT voice-session prompts (GPT_PROMPTS, gptPrompt) |
| `HELPERS` | 782-852 | Helpers and interface language: UI(), isFa(), tx() translation, el() DOM builder, sv(), dates/numbers, toast, aiErrorText |
| `TTS` | 854-954 | Device text-to-speech (speechSynthesis) |
| `CLOUD_VOICE` | 956-1125 | Cloud Swedish voice via Speko, cached audio in col('audio'), TTS prefs and sayBtn() |
| `STATE` | 1127-1181 | Global state S, C() active course, db paths (base, courseRef, col), week info, error status/score, card day (cardDay), due cards |
| `DATA` | 1183-1551 | Writes: sessions, readings, applyAnalysis, cards, starter words, day words made by themselves (makeDayWords, autoDayWords), day phrases, pronunciation/example fill, card sessions and grading |
| `EXERCISES_DATA` | 1552-1606 | Exercise documents in col('exercises'): kinds, save, drafts, legacy drill migration, recordPractice |
| `PROMPTS` | 1608-1701 | Claude prompts: analysis, day exercises, grading, reading, card generation, pronunciation, writing task, roleplay rules; ai()/aiJson() |
| `UI_SHARED` | 1703-1710 | Small shared UI pieces: busyButton, aiMissingNote, errPair |
| `DECK` | 1711-1744 | Card deck shared by grammar, phrases, day practice and shadowing: counter, previous/next, swipe |
| `LOOKUP` | 1746-2031 | Word lookup popup (hover/tap), lookup cache and prefetch, findCard, analysisReview (review of an analysed report) |
| `NAV` | 2033-2080 | Bottom navigation groups, icons, sub-navigation |
| `VIEWS` | 2081-2195 | VIEWS router table, route(), render(), home view, session rows |
| `PLAN` | 2197-2956 | Daily plan: day/calendar math, days strip (rope or calendar), grammar lesson and shadowing (as decks: lessonDeck, pronDeck), buildSteps(), ChatGPT session prompt, plan/lesson/pron/scores/cards pages, card generation |
| `VERBS` | 2958-3076 | Verb conjugation tables: scan, build with Claude, verbs page, verb groups guide, practicePage() |
| `DRILL` | 3077-3297 | Day practice (#drill) and all exercises (#exercises): make, deck with check per card (checkOne), similar, delete, render |
| `READING_TALK` | 3298-3710 | Reading aloud (RA player), reading, writing, talk page, ChatGPT report import, roleplay list/pick/chat |
| `LEITNER` | 3711-3880 | Leitner box: config, boxes, due queue, grading, settings, Leitner page |
| `PROGRESS` | 3881-4004 | Progress page, weekly score heatmap, settings block (UI language, voice source, plan view) |
| `COURSE_SWITCH` | 4006-4067 | Course documents per language, switchCourse(), new course form, courses block |
| `BACKUP` | 4069-4204 | Backup module (dump/validate/wipe/restore). Keep BACKUP-BEGIN/END: tests/backup.test.mjs extracts it |
| `LIVE_DATA` | 4206-4261 | Realtime listeners for profile and course collections into S |
| `CONFIRM` | 4263-4285 | In-page confirm dialog askConfirm() (window.confirm is blocked) |
| `MAINT_UI` | 4287-4382 | Backup/restore/reset UI, APP_VERSION, about and danger blocks |
| `SETUP` | 4384-4433 | Setup page for an empty store: levels, UI languages, setupView() |
| `I18N_EN` | 4434-5364 | UI_EN: English strings keyed by the Persian text, used by tx() |
| `BOOT` | 5366-5386 | Boot: connect db/user/sample, start listeners, first render |

### Top-level names per region

**COURSES**: `COURSES:299`

**GPT_PROMPTS**: `SKILLS:728`, `KIND_FA:729`, `GPT_PROMPTS:730`, `gptEn:763`, `GPT_PROMPTS_EN:778`, `gptPrompt:779`

**HELPERS**: `FA_ONLY:790`, `UI:791`, `isFa:792`, `uiDir:793`, `NL:794`, `sameLang:795`, `markRule:796`, `tx:797`, `cName:803`, `tPlan:804`, `uiApplied:805`, `applyUiLang:806`, `$:816`, `el:817`, `TL:831`, `sv:832`, `LOC:834`, `faNum:835`, `DAY:836`, `fmtDate:837`, `clean:838`, `norm:839`, `toast:841`, `aiErrorText:842`

**TTS**: `ttsText:856`, `TTS:859`

**CLOUD_VOICE**: `Cloud:960`, `prefetchText:1052`, `prefetchProgress:1057`, `compressAudio:1058`, `voiceHelp:1086`, `ttsPrefs:1104`, `TTS_RATES:1106`, `ttsRate:1107`, `deviceFirst:1109`, `setTtsPref:1110`, `SPEAKER_SVG:1115`, `sayBtn:1116`

**STATE**: `S:1129`, `C:1130`, `courseWeeks:1132`, `catLabel:1133`, `base:1134`, `courseRef:1135`, `col:1136`, `weekInfo:1138`, `level:1144`, `VOL_RATES:1146`, `volRate:1147`, `vol:1148`, `errStatus:1150`, `STATUS_FA:1156`, `errScore:1157`, `activeErrors:1158`, `seenToday:1160`, `cardDay:1164`, `addedToday:1165`, `todayCards:1166`, `dueCards:1167`, `extraCards:1169`, `nextDueText:1170`, `reviewButton:1171`, `weekMinutes:1177`

**DATA**: `sessionDay:1187`, `addSession:1188`, `newId:1192`, `saveReading:1194`, `applyAnalysis:1199`, `addCard:1217`, `starterBusy:1224`, `starterMissing:1225`, `addStarter:1229`, `starterButton:1245`, `dayWordsBusy:1253`, `hasDayWords:1256`, `startTodayReview:1257`, `makeDayWords:1264`, `autoDayWords:1294`, `dayPhrases:1303`, `phraseRule:1315`, `phraseNoCard:1322`, `phraseCardable:1323`, `phraseMissing:1324`, `dropListCards:1326`, `phraseBusy:1331`, `addPhrases:1332`, `phraseEx:1350`, `morePhraseExamples:1351`, `phraseList:1367`, `phraseItem:1369`, `phraseStep:1382`, `autoPhrases:1393`, `renderPhrases:1400`, `phrasesFor:1409`, `phraseAddButton:1412`, `renderAllPhrases:1419`, `pronBusy:1457`, `ensurePron:1458`, `exFaBusy:1482`, `ensureExampleFa:1483`, `mixQueue:1510`, `startCardSession:1533`, `gradeCard:1540`

**EXERCISES_DATA**: `EX_KINDS:1558`, `exKindOf:1559`, `exKindLabel:1560`, `exKindsAllowed:1565`, `exOpen:1566`, `exChain:1567`, `exWrite:1569`, `saveExDraft:1570`, `exRecord:1571`, `saveExercises:1577`, `migrateDrill:1584`, `recordPractice:1598`

**PROMPTS**: `catSpec:1610`, `analysisPrompt:1611`, `exKindSpec:1635`, `exJsonSpec:1644`, `dayExercisePrompt:1649`, `similarPrompt:1663`, `gradePrompt:1670`, `readingPrompt:1675`, `cardGenPrompt:1680`, `pronSpec:1683`, `pronFaSpec:1684`, `pronPrompt:1685`, `writingTaskPrompt:1690`, `roleplayRules:1694`, `ai:1699`, `aiJson:1700`

**UI_SHARED**: `busyButton:1705`, `aiMissingNote:1706`, `errPair:1707`

**DECK**: `deckGo:1715`, `deck:1721`

**LOOKUP**: `fnv:1748`, `WORD_RE:1749`, `str:1750`, `svText:1752`, `LAT_RUN:1766`, `mixedText:1767`, `markedText:1778`, `unmark:1788`, `sentenceAround:1789`, `cardKey:1795`, `findCard:1796`, `lookupPrompt:1797`, `lookMem:1804`, `rememberLookup:1805`, `lookupWord:1806`, `lookKey:1824`, `pfLookTimer:1825`, `pausePrefetch:1827`, `storeLookup:1828`, `schedulePrefetchLookups:1829`, `prefetchLookups:1830`, `batchLookupPrompt:1860`, `WP:1866`, `wordPopEl:1867`, `hideWordPopSoon:1877`, `hideWordPop:1878`, `placeWordPop:1884`, `fillWordPop:1894`, `openWord:1921`, `openSelection:1926`, `openLookup:1943`, `analysisReview:1989`

**NAV**: `NAV_ICONS:2037`, `NAV_GROUPS:2038`, `navGroupOf:2044`, `navLast:2045`, `navLink:2046`, `buildNav:2052`, `subNav:2064`, `subNavCollapsed:2073`, `syncSubNav:2074`

**VIEWS**: `VIEWS:2083`, `current:2084`, `freshTransient:2085`, `transient:2086`, `route:2088`, `render:2098`, `renderPending:2126`, `talkQuiet:2128`, `rerenderIfQuiet:2129`, `renderHome:2139`, `sessionRow:2175`, `logTimeBlock:2187`

**PLAN**: `dayKey:2201`, `startOfToday:2202`, `totalDays:2203`, `courseStartDate:2204`, `dayInfo:2206`, `todayN:2214`, `fmtLongDate:2215`, `sessionsOn:2216`, `didOn:2217`, `manualOn:2218`, `skippedOn:2220`, `isSetup:2221`, `setStepDone:2224`, `minutesField:2235`, `stepMinutes:2239`, `goTo:2240`, `dayCards:2242`, `openDayWords:2245`, `linkList:2250`, `LK:2252`, `lessonId:2255`, `LESSON_LABELS:2257`, `LL_ALL:2261`, `reEsc:2262`, `lessonPrompt:2263`, `lessonTopic:2277`, `writeLesson:2284`, `lessonBlock:2301`, `autoTried:2309`, `autoMake:2310`, `pronLessonId:2313`, `pronPrompt2:2314`, `makePron:2320`, `pronBlock:2334`, `pronDeck:2342`, `NUM_RE:2372`, `numOf:2373`, `lessonCards:2374`, `lessonDeck:2430`, `fillLesson:2437`, `buildSteps:2451`, `linkButtons:2503`, `copyStartButton:2504`, `copyPromptButton:2507`, `lessonExamples:2511`, `sessionPrompt:2517`, `sessionPromptBlock:2539`, `stepDone:2545`, `dayStatus:2547`, `REL_FA:2552`, `planView:2555`, `setPlanView:2556`, `daysBlock:2560`, `ROPE_ART:2565`, `SVGNS:2566`, `ropeArt:2568`, `ropePiece:2569`, `ropeKnot:2573`, `ropeBlock:2574`, `selectDay:2601`, `calendarBlock:2602`, `dayHeader:2627`, `dayRecord:2646`, `defDayN:2663`, `defaultDayN:2664`, `currentDay:2671`, `taskItem:2675`, `renderPlan:2693`, `dayPageHead:2718`, `renderPron:2725`, `pageDoneRow:2737`, `remakeButton:2750`, `renderScores:2754`, `markDoneRow:2756`, `renderLesson:2762`, `renderAllGrammar:2771`, `renderCards:2793`, `cardRows:2850`, `renderAllWords:2858`, `exMoreBusy:2872`, `moreExamples:2873`, `cardFace:2906`, `openBrowse:2935`, `closeBrowse:2940`, `manualCardStart:2948`, `addCardBlock:2949`

**VERBS**: `verbScanTimer:2962`, `saveVerb:2963`, `scheduleVerbScan:2964`, `scanVerbs:2965`, `verbForms:2986`, `verbTablePrompt:2987`, `verbBusy:2991`, `buildVerbTable:2992`, `verbList:3004`, `renderVerbs:3009`, `verbGroupsGuide:3052`, `seg:3065`, `practicePage:3068`

**DRILL**: `dayNOf:3081`, `exDayLabel:3082`, `exShownOpen:3088`, `exAnswer:3089`, `exOrder:3091`, `exKindsSel:3098`, `exClean:3099`, `exSaveError:3100`, `makeDayExercises:3101`, `makeSimilar:3114`, `showNewSet:3128`, `deleteExercise:3138`, `checkExercises:3143`, `checkOne:3174`, `exItem:3200`, `exGroup:3231`, `exRootSet:3242`, `renderDaily:3243`, `renderAllExercises:3275`

**READING_TALK**: `splitSentences:3302`, `RA:3303`, `sentPlayBtn:3401`, `openReading:3407`, `readingDay:3412`, `readingBusy:3415`, `makeReading:3416`, `readingView:3428`, `writingView:3481`, `renderTalk:3515`, `importView:3523`, `RP_MAX:3550`, `savedRoleplays:3551`, `rpTitle:3552`, `saveRoleplays:3553`, `deleteRoleplay:3554`, `rpScenarioPrompt:3558`, `rpGptPrompt:3566`, `freeScenario:3589`, `newPick:3594`, `openFreeTalk:3595`, `roleplayView:3596`, `pickRoleplay:3601`, `rpListView:3602`, `rpPickView:3636`, `rpGptView:3649`, `roleplayChat:3670`, `startRoleplay:3697`, `rpReply:3698`

**LEITNER**: `LB_UNITS:3719`, `LB_PRESETS:3720`, `LB_MAX:3726`, `lbConf:3727`, `lbCount:3734`, `lbName:3735`, `lbEvery:3736`, `lbLearned:3737`, `lbBox:3739`, `lbNextDue:3740`, `lbDue:3744`, `lbPracticedToday:3745`, `lbNewToday:3746`, `lbFresh:3747`, `lbTodayQueue:3748`, `lbNextText:3755`, `startLeitner:3762`, `setLeitnerBox:3771`, `gradeLeitner:3778`, `saveLbConf:3786`, `lbSettingsBlock:3789`, `renderLeitner:3818`

**PROGRESS**: `renderProgress:3882`, `heatStyle:3902`, `scoresBlock:3903`, `uiLangRow:3923`, `settingsBlock:3934`, `planViewRow:3966`, `voiceSourceRow:3976`

**COURSE_SWITCH**: `courseDocs:4009`, `readCourseDocs:4010`, `switchCourse:4015`, `newCourseForm:4024`, `coursesBlock:4049`

**BACKUP**: `Backup:4071`

**LIVE_DATA**: `courseUnsubs:4210`, `clearCourseState:4211`, `stopCourseListeners:4217`, `startProfileListener:4218`, `startCourseListeners:4232`

**CONFIRM**: `askConfirm:4265`

**MAINT_UI**: `allCodes:4289`, `maintView:4290`, `maintTick:4297`, `setMaint:4298`, `saveBackupFile:4299`, `countsText:4311`, `readFileText:4315`, `restoreFromFile:4319`, `startOver:4333`, `runMaint:4342`, `backupBlock:4358`, `APP_VERSION:4371`, `aboutBlock:4372`, `dangerBlock:4377`

**SETUP**: `LEVELS:4386`, `LEVEL_FA:4387`, `levelOpt:4388`, `UI_LANGS:4389`, `setupView:4390`

**I18N_EN**: `UI_EN:4436`

<!-- AUTO-END -->
