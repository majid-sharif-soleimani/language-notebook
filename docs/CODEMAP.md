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
| How the plan shows the course days: rope (mode 1, default) or coloured calendar (mode 2) | `daysBlock()` / `ropeBlock()` / `calendarBlock()` / `planView()` in `PLAN`; the setting `planViewRow()` in `PROGRESS` (`profile.planView`) |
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

index.html: 5370 lines, 30 regions. Line numbers are refreshed by the script; search by marker, not by number.

| Region | Lines | What is in it |
|---|---|---|
| `CSS` | 8-282 | All styles: theme variables (light/dark), layout, tabs, cards, buttons, word popup |
| `MARKUP` | 285-295 | Static page shell: header, #view, bottom nav |
| `COURSES` | 299-728 | Course content per language (sv, en): links, tips, verb forms/groups, error categories, weekPlan, scenarios, starter words, letters, phrases |
| `GPT_PROMPTS` | 729-782 | SKILLS, KIND_FA and the ChatGPT voice-session prompts (GPT_PROMPTS, gptPrompt) |
| `HELPERS` | 784-854 | Helpers and interface language: UI(), isFa(), tx() translation, el() DOM builder, sv(), dates/numbers, toast, aiErrorText |
| `TTS` | 856-956 | Device text-to-speech (speechSynthesis) |
| `CLOUD_VOICE` | 958-1127 | Cloud Swedish voice via Speko, cached audio in col('audio'), TTS prefs and sayBtn() |
| `STATE` | 1129-1183 | Global state S, C() active course, db paths (base, courseRef, col), week info, error status/score, card day (cardDay), due cards |
| `DATA` | 1185-1553 | Writes: sessions, readings, applyAnalysis, cards, starter words, day words made by themselves (makeDayWords, autoDayWords), day phrases, pronunciation/example fill, card sessions and grading |
| `EXERCISES_DATA` | 1554-1608 | Exercise documents in col('exercises'): kinds, save, drafts, legacy drill migration, recordPractice |
| `PROMPTS` | 1610-1703 | Claude prompts: analysis, day exercises, grading, reading, card generation, pronunciation, writing task, roleplay rules; ai()/aiJson() |
| `UI_SHARED` | 1705-1712 | Small shared UI pieces: busyButton, aiMissingNote, errPair |
| `DECK` | 1713-1746 | Card deck shared by grammar, phrases, day practice and shadowing: counter, previous/next, swipe |
| `LOOKUP` | 1748-2033 | Word lookup popup (hover/tap), lookup cache and prefetch, findCard, analysisReview (review of an analysed report) |
| `NAV` | 2035-2082 | Bottom navigation groups, icons, sub-navigation |
| `VIEWS` | 2083-2196 | VIEWS router table, route(), render(), home view, session rows |
| `PLAN` | 2198-2935 | Daily plan: day/calendar math, days strip (rope or calendar), grammar lesson and shadowing (as decks: lessonDeck, pronDeck), buildSteps(), ChatGPT session prompt, plan/lesson/pron/scores/cards pages, card generation |
| `VERBS` | 2937-3055 | Verb conjugation tables: scan, build with Claude, verbs page, verb groups guide, practicePage() |
| `DRILL` | 3056-3276 | Day practice (#drill) and all exercises (#exercises): make, deck with check per card (checkOne), similar, delete, render |
| `READING_TALK` | 3277-3689 | Reading aloud (RA player), reading, writing, talk page, ChatGPT report import, roleplay list/pick/chat |
| `LEITNER` | 3690-3859 | Leitner box: config, boxes, due queue, grading, settings, Leitner page |
| `PROGRESS` | 3860-3983 | Progress page, weekly score heatmap, settings block (UI language, voice source, plan view) |
| `COURSE_SWITCH` | 3985-4046 | Course documents per language, switchCourse(), new course form, courses block |
| `BACKUP` | 4048-4183 | Backup module (dump/validate/wipe/restore). Keep BACKUP-BEGIN/END: tests/backup.test.mjs extracts it |
| `LIVE_DATA` | 4185-4240 | Realtime listeners for profile and course collections into S |
| `CONFIRM` | 4242-4264 | In-page confirm dialog askConfirm() (window.confirm is blocked) |
| `MAINT_UI` | 4266-4361 | Backup/restore/reset UI, APP_VERSION, about and danger blocks |
| `SETUP` | 4363-4412 | Setup page for an empty store: levels, UI languages, setupView() |
| `I18N_EN` | 4413-5343 | UI_EN: English strings keyed by the Persian text, used by tx() |
| `BOOT` | 5345-5365 | Boot: connect db/user/sample, start listeners, first render |

### Top-level names per region

**COURSES**: `COURSES:301`

**GPT_PROMPTS**: `SKILLS:730`, `KIND_FA:731`, `GPT_PROMPTS:732`, `gptEn:765`, `GPT_PROMPTS_EN:780`, `gptPrompt:781`

**HELPERS**: `FA_ONLY:792`, `UI:793`, `isFa:794`, `uiDir:795`, `NL:796`, `sameLang:797`, `markRule:798`, `tx:799`, `cName:805`, `tPlan:806`, `uiApplied:807`, `applyUiLang:808`, `$:818`, `el:819`, `TL:833`, `sv:834`, `LOC:836`, `faNum:837`, `DAY:838`, `fmtDate:839`, `clean:840`, `norm:841`, `toast:843`, `aiErrorText:844`

**TTS**: `ttsText:858`, `TTS:861`

**CLOUD_VOICE**: `Cloud:962`, `prefetchText:1054`, `prefetchProgress:1059`, `compressAudio:1060`, `voiceHelp:1088`, `ttsPrefs:1106`, `TTS_RATES:1108`, `ttsRate:1109`, `deviceFirst:1111`, `setTtsPref:1112`, `SPEAKER_SVG:1117`, `sayBtn:1118`

**STATE**: `S:1131`, `C:1132`, `courseWeeks:1134`, `catLabel:1135`, `base:1136`, `courseRef:1137`, `col:1138`, `weekInfo:1140`, `level:1146`, `VOL_RATES:1148`, `volRate:1149`, `vol:1150`, `errStatus:1152`, `STATUS_FA:1158`, `errScore:1159`, `activeErrors:1160`, `seenToday:1162`, `cardDay:1166`, `addedToday:1167`, `todayCards:1168`, `dueCards:1169`, `extraCards:1171`, `nextDueText:1172`, `reviewButton:1173`, `weekMinutes:1179`

**DATA**: `sessionDay:1189`, `addSession:1190`, `newId:1194`, `saveReading:1196`, `applyAnalysis:1201`, `addCard:1219`, `starterBusy:1226`, `starterMissing:1227`, `addStarter:1231`, `starterButton:1247`, `dayWordsBusy:1255`, `hasDayWords:1258`, `startTodayReview:1259`, `makeDayWords:1266`, `autoDayWords:1296`, `dayPhrases:1305`, `phraseRule:1317`, `phraseNoCard:1324`, `phraseCardable:1325`, `phraseMissing:1326`, `dropListCards:1328`, `phraseBusy:1333`, `addPhrases:1334`, `phraseEx:1352`, `morePhraseExamples:1353`, `phraseList:1369`, `phraseItem:1371`, `phraseStep:1384`, `autoPhrases:1395`, `renderPhrases:1402`, `phrasesFor:1411`, `phraseAddButton:1414`, `renderAllPhrases:1421`, `pronBusy:1459`, `ensurePron:1460`, `exFaBusy:1484`, `ensureExampleFa:1485`, `mixQueue:1512`, `startCardSession:1535`, `gradeCard:1542`

**EXERCISES_DATA**: `EX_KINDS:1560`, `exKindOf:1561`, `exKindLabel:1562`, `exKindsAllowed:1567`, `exOpen:1568`, `exChain:1569`, `exWrite:1571`, `saveExDraft:1572`, `exRecord:1573`, `saveExercises:1579`, `migrateDrill:1586`, `recordPractice:1600`

**PROMPTS**: `catSpec:1612`, `analysisPrompt:1613`, `exKindSpec:1637`, `exJsonSpec:1646`, `dayExercisePrompt:1651`, `similarPrompt:1665`, `gradePrompt:1672`, `readingPrompt:1677`, `cardGenPrompt:1682`, `pronSpec:1685`, `pronFaSpec:1686`, `pronPrompt:1687`, `writingTaskPrompt:1692`, `roleplayRules:1696`, `ai:1701`, `aiJson:1702`

**UI_SHARED**: `busyButton:1707`, `aiMissingNote:1708`, `errPair:1709`

**DECK**: `deckGo:1717`, `deck:1723`

**LOOKUP**: `fnv:1750`, `WORD_RE:1751`, `str:1752`, `svText:1754`, `LAT_RUN:1768`, `mixedText:1769`, `markedText:1780`, `unmark:1790`, `sentenceAround:1791`, `cardKey:1797`, `findCard:1798`, `lookupPrompt:1799`, `lookMem:1806`, `rememberLookup:1807`, `lookupWord:1808`, `lookKey:1826`, `pfLookTimer:1827`, `pausePrefetch:1829`, `storeLookup:1830`, `schedulePrefetchLookups:1831`, `prefetchLookups:1832`, `batchLookupPrompt:1862`, `WP:1868`, `wordPopEl:1869`, `hideWordPopSoon:1879`, `hideWordPop:1880`, `placeWordPop:1886`, `fillWordPop:1896`, `openWord:1923`, `openSelection:1928`, `openLookup:1945`, `analysisReview:1991`

**NAV**: `NAV_ICONS:2039`, `NAV_GROUPS:2040`, `navGroupOf:2046`, `navLast:2047`, `navLink:2048`, `buildNav:2054`, `subNav:2066`, `subNavCollapsed:2075`, `syncSubNav:2076`

**VIEWS**: `VIEWS:2085`, `current:2086`, `freshTransient:2087`, `transient:2088`, `route:2090`, `render:2100`, `renderPending:2127`, `talkQuiet:2129`, `rerenderIfQuiet:2130`, `renderHome:2140`, `sessionRow:2176`, `logTimeBlock:2188`

**PLAN**: `dayKey:2202`, `startOfToday:2203`, `totalDays:2204`, `courseStartDate:2205`, `dayInfo:2207`, `todayN:2215`, `fmtLongDate:2216`, `sessionsOn:2217`, `didOn:2218`, `manualOn:2219`, `skippedOn:2221`, `isSetup:2222`, `setStepDone:2225`, `minutesField:2236`, `stepMinutes:2240`, `goTo:2241`, `dayCards:2243`, `openDayWords:2246`, `linkList:2251`, `LK:2253`, `lessonId:2256`, `LESSON_LABELS:2258`, `LL_ALL:2262`, `reEsc:2263`, `lessonPrompt:2264`, `lessonTopic:2278`, `writeLesson:2285`, `lessonBlock:2302`, `autoTried:2310`, `autoMake:2311`, `pronLessonId:2314`, `pronPrompt2:2315`, `makePron:2321`, `pronBlock:2335`, `pronDeck:2343`, `NUM_RE:2373`, `numOf:2374`, `lessonCards:2375`, `lessonDeck:2431`, `fillLesson:2438`, `buildSteps:2452`, `linkButtons:2504`, `copyStartButton:2505`, `copyPromptButton:2508`, `lessonExamples:2512`, `sessionPrompt:2518`, `sessionPromptBlock:2540`, `stepDone:2546`, `dayStatus:2548`, `REL_FA:2553`, `planView:2556`, `setPlanView:2557`, `daysBlock:2561`, `ropeBlock:2564`, `selectDay:2589`, `calendarBlock:2590`, `dayHeader:2615`, `dayRecord:2634`, `currentDay:2649`, `taskItem:2654`, `renderPlan:2672`, `dayPageHead:2697`, `renderPron:2704`, `pageDoneRow:2716`, `remakeButton:2729`, `renderScores:2733`, `markDoneRow:2735`, `renderLesson:2741`, `renderAllGrammar:2750`, `renderCards:2772`, `cardRows:2829`, `renderAllWords:2837`, `exMoreBusy:2851`, `moreExamples:2852`, `cardFace:2885`, `openBrowse:2914`, `closeBrowse:2919`, `manualCardStart:2927`, `addCardBlock:2928`

**VERBS**: `verbScanTimer:2941`, `saveVerb:2942`, `scheduleVerbScan:2943`, `scanVerbs:2944`, `verbForms:2965`, `verbTablePrompt:2966`, `verbBusy:2970`, `buildVerbTable:2971`, `verbList:2983`, `renderVerbs:2988`, `verbGroupsGuide:3031`, `seg:3044`, `practicePage:3047`

**DRILL**: `dayNOf:3060`, `exDayLabel:3061`, `exShownOpen:3067`, `exAnswer:3068`, `exOrder:3070`, `exKindsSel:3077`, `exClean:3078`, `exSaveError:3079`, `makeDayExercises:3080`, `makeSimilar:3093`, `showNewSet:3107`, `deleteExercise:3117`, `checkExercises:3122`, `checkOne:3153`, `exItem:3179`, `exGroup:3210`, `exRootSet:3221`, `renderDaily:3222`, `renderAllExercises:3254`

**READING_TALK**: `splitSentences:3281`, `RA:3282`, `sentPlayBtn:3380`, `openReading:3386`, `readingDay:3391`, `readingBusy:3394`, `makeReading:3395`, `readingView:3407`, `writingView:3460`, `renderTalk:3494`, `importView:3502`, `RP_MAX:3529`, `savedRoleplays:3530`, `rpTitle:3531`, `saveRoleplays:3532`, `deleteRoleplay:3533`, `rpScenarioPrompt:3537`, `rpGptPrompt:3545`, `freeScenario:3568`, `newPick:3573`, `openFreeTalk:3574`, `roleplayView:3575`, `pickRoleplay:3580`, `rpListView:3581`, `rpPickView:3615`, `rpGptView:3628`, `roleplayChat:3649`, `startRoleplay:3676`, `rpReply:3677`

**LEITNER**: `LB_UNITS:3698`, `LB_PRESETS:3699`, `LB_MAX:3705`, `lbConf:3706`, `lbCount:3713`, `lbName:3714`, `lbEvery:3715`, `lbLearned:3716`, `lbBox:3718`, `lbNextDue:3719`, `lbDue:3723`, `lbPracticedToday:3724`, `lbNewToday:3725`, `lbFresh:3726`, `lbTodayQueue:3727`, `lbNextText:3734`, `startLeitner:3741`, `setLeitnerBox:3750`, `gradeLeitner:3757`, `saveLbConf:3765`, `lbSettingsBlock:3768`, `renderLeitner:3797`

**PROGRESS**: `renderProgress:3861`, `heatStyle:3881`, `scoresBlock:3882`, `uiLangRow:3902`, `settingsBlock:3913`, `planViewRow:3945`, `voiceSourceRow:3955`

**COURSE_SWITCH**: `courseDocs:3988`, `readCourseDocs:3989`, `switchCourse:3994`, `newCourseForm:4003`, `coursesBlock:4028`

**BACKUP**: `Backup:4050`

**LIVE_DATA**: `courseUnsubs:4189`, `clearCourseState:4190`, `stopCourseListeners:4196`, `startProfileListener:4197`, `startCourseListeners:4211`

**CONFIRM**: `askConfirm:4244`

**MAINT_UI**: `allCodes:4268`, `maintView:4269`, `maintTick:4276`, `setMaint:4277`, `saveBackupFile:4278`, `countsText:4290`, `readFileText:4294`, `restoreFromFile:4298`, `startOver:4312`, `runMaint:4321`, `backupBlock:4337`, `APP_VERSION:4350`, `aboutBlock:4351`, `dangerBlock:4356`

**SETUP**: `LEVELS:4365`, `LEVEL_FA:4366`, `levelOpt:4367`, `UI_LANGS:4368`, `setupView:4369`

**I18N_EN**: `UI_EN:4415`

<!-- AUTO-END -->
