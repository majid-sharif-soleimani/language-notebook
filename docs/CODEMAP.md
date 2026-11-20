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
| Edit a card in the Leitner box (word, meaning, examples) | `lbEditStart()` / `lbEditBlock()` / `saveCardEdit()` in `LEITNER` |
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

index.html: 5522 lines, 30 regions. Line numbers are refreshed by the script; search by marker, not by number.

| Region | Lines | What is in it |
|---|---|---|
| `CSS` | 8-294 | All styles: theme variables (light/dark), layout, tabs, cards, buttons, word popup |
| `MARKUP` | 297-307 | Static page shell: header, #view, bottom nav |
| `COURSES` | 311-765 | Course content per language (sv, en): links, tips, verb forms/groups, error categories, weekPlan, scenarios, starter words, letters, phrases |
| `GPT_PROMPTS` | 766-819 | SKILLS, KIND_FA and the ChatGPT voice-session prompts (GPT_PROMPTS, gptPrompt) |
| `HELPERS` | 821-891 | Helpers and interface language: UI(), isFa(), tx() translation, el() DOM builder, sv(), dates/numbers, toast, aiErrorText |
| `TTS` | 893-993 | Device text-to-speech (speechSynthesis) |
| `CLOUD_VOICE` | 995-1164 | Cloud Swedish voice via Speko, cached audio in col('audio'), TTS prefs and sayBtn() |
| `STATE` | 1166-1220 | Global state S, C() active course, db paths (base, courseRef, col), week info, error status/score, card day (cardDay), due cards |
| `DATA` | 1222-1590 | Writes: sessions, readings, applyAnalysis, cards, starter words, day words made by themselves (makeDayWords, autoDayWords), day phrases, pronunciation/example fill, card sessions and grading |
| `EXERCISES_DATA` | 1591-1645 | Exercise documents in col('exercises'): kinds, save, drafts, legacy drill migration, recordPractice |
| `PROMPTS` | 1647-1740 | Claude prompts: analysis, day exercises, grading, reading, card generation, pronunciation, writing task, roleplay rules; ai()/aiJson() |
| `UI_SHARED` | 1742-1749 | Small shared UI pieces: busyButton, aiMissingNote, errPair |
| `DECK` | 1750-1783 | Card deck shared by grammar, phrases, day practice and shadowing: counter, previous/next, swipe |
| `LOOKUP` | 1785-2070 | Word lookup popup (hover/tap), lookup cache and prefetch, findCard, analysisReview (review of an analysed report) |
| `NAV` | 2072-2119 | Bottom navigation groups, icons, sub-navigation |
| `VIEWS` | 2120-2234 | VIEWS router table, route(), render(), home view, session rows |
| `PLAN` | 2236-2995 | Daily plan: day/calendar math, days strip (rope or calendar), grammar lesson and shadowing (as decks: lessonDeck, pronDeck), buildSteps(), ChatGPT session prompt, plan/lesson/pron/scores/cards pages, card generation |
| `VERBS` | 2997-3154 | Verb conjugation: scan, build with Claude, verbs page (rules guide, my verbs table, verb page with forms row and examples table), practicePage() |
| `DRILL` | 3155-3375 | Day practice (#drill) and all exercises (#exercises): make, deck with check per card (checkOne), similar, delete, render |
| `READING_TALK` | 3376-3788 | Reading aloud (RA player), reading, writing, talk page, ChatGPT report import, roleplay list/pick/chat |
| `LEITNER` | 3789-4011 | Leitner box: config, boxes, due queue, grading, settings, card editing (word, meaning, examples), Leitner page |
| `PROGRESS` | 4012-4135 | Progress page, weekly score heatmap, settings block (UI language, voice source, plan view) |
| `COURSE_SWITCH` | 4137-4198 | Course documents per language, switchCourse(), new course form, courses block |
| `BACKUP` | 4200-4335 | Backup module (dump/validate/wipe/restore). Keep BACKUP-BEGIN/END: tests/backup.test.mjs extracts it |
| `LIVE_DATA` | 4337-4392 | Realtime listeners for profile and course collections into S |
| `CONFIRM` | 4394-4416 | In-page confirm dialog askConfirm() (window.confirm is blocked) |
| `MAINT_UI` | 4418-4513 | Backup/restore/reset UI, APP_VERSION, about and danger blocks |
| `SETUP` | 4515-4564 | Setup page for an empty store: levels, UI languages, setupView() |
| `I18N_EN` | 4565-5495 | UI_EN: English strings keyed by the Persian text, used by tx() |
| `BOOT` | 5497-5517 | Boot: connect db/user/sample, start listeners, first render |

### Top-level names per region

**COURSES**: `COURSES:313`

**GPT_PROMPTS**: `SKILLS:767`, `KIND_FA:768`, `GPT_PROMPTS:769`, `gptEn:802`, `GPT_PROMPTS_EN:817`, `gptPrompt:818`

**HELPERS**: `FA_ONLY:829`, `UI:830`, `isFa:831`, `uiDir:832`, `NL:833`, `sameLang:834`, `markRule:835`, `tx:836`, `cName:842`, `tPlan:843`, `uiApplied:844`, `applyUiLang:845`, `$:855`, `el:856`, `TL:870`, `sv:871`, `LOC:873`, `faNum:874`, `DAY:875`, `fmtDate:876`, `clean:877`, `norm:878`, `toast:880`, `aiErrorText:881`

**TTS**: `ttsText:895`, `TTS:898`

**CLOUD_VOICE**: `Cloud:999`, `prefetchText:1091`, `prefetchProgress:1096`, `compressAudio:1097`, `voiceHelp:1125`, `ttsPrefs:1143`, `TTS_RATES:1145`, `ttsRate:1146`, `deviceFirst:1148`, `setTtsPref:1149`, `SPEAKER_SVG:1154`, `sayBtn:1155`

**STATE**: `S:1168`, `C:1169`, `courseWeeks:1171`, `catLabel:1172`, `base:1173`, `courseRef:1174`, `col:1175`, `weekInfo:1177`, `level:1183`, `VOL_RATES:1185`, `volRate:1186`, `vol:1187`, `errStatus:1189`, `STATUS_FA:1195`, `errScore:1196`, `activeErrors:1197`, `seenToday:1199`, `cardDay:1203`, `addedToday:1204`, `todayCards:1205`, `dueCards:1206`, `extraCards:1208`, `nextDueText:1209`, `reviewButton:1210`, `weekMinutes:1216`

**DATA**: `sessionDay:1226`, `addSession:1227`, `newId:1231`, `saveReading:1233`, `applyAnalysis:1238`, `addCard:1256`, `starterBusy:1263`, `starterMissing:1264`, `addStarter:1268`, `starterButton:1284`, `dayWordsBusy:1292`, `hasDayWords:1295`, `startTodayReview:1296`, `makeDayWords:1303`, `autoDayWords:1333`, `dayPhrases:1342`, `phraseRule:1354`, `phraseNoCard:1361`, `phraseCardable:1362`, `phraseMissing:1363`, `dropListCards:1365`, `phraseBusy:1370`, `addPhrases:1371`, `phraseEx:1389`, `morePhraseExamples:1390`, `phraseList:1406`, `phraseItem:1408`, `phraseStep:1421`, `autoPhrases:1432`, `renderPhrases:1439`, `phrasesFor:1448`, `phraseAddButton:1451`, `renderAllPhrases:1458`, `pronBusy:1496`, `ensurePron:1497`, `exFaBusy:1521`, `ensureExampleFa:1522`, `mixQueue:1549`, `startCardSession:1572`, `gradeCard:1579`

**EXERCISES_DATA**: `EX_KINDS:1597`, `exKindOf:1598`, `exKindLabel:1599`, `exKindsAllowed:1604`, `exOpen:1605`, `exChain:1606`, `exWrite:1608`, `saveExDraft:1609`, `exRecord:1610`, `saveExercises:1616`, `migrateDrill:1623`, `recordPractice:1637`

**PROMPTS**: `catSpec:1649`, `analysisPrompt:1650`, `exKindSpec:1674`, `exJsonSpec:1683`, `dayExercisePrompt:1688`, `similarPrompt:1702`, `gradePrompt:1709`, `readingPrompt:1714`, `cardGenPrompt:1719`, `pronSpec:1722`, `pronFaSpec:1723`, `pronPrompt:1724`, `writingTaskPrompt:1729`, `roleplayRules:1733`, `ai:1738`, `aiJson:1739`

**UI_SHARED**: `busyButton:1744`, `aiMissingNote:1745`, `errPair:1746`

**DECK**: `deckGo:1754`, `deck:1760`

**LOOKUP**: `fnv:1787`, `WORD_RE:1788`, `str:1789`, `svText:1791`, `LAT_RUN:1805`, `mixedText:1806`, `markedText:1817`, `unmark:1827`, `sentenceAround:1828`, `cardKey:1834`, `findCard:1835`, `lookupPrompt:1836`, `lookMem:1843`, `rememberLookup:1844`, `lookupWord:1845`, `lookKey:1863`, `pfLookTimer:1864`, `pausePrefetch:1866`, `storeLookup:1867`, `schedulePrefetchLookups:1868`, `prefetchLookups:1869`, `batchLookupPrompt:1899`, `WP:1905`, `wordPopEl:1906`, `hideWordPopSoon:1916`, `hideWordPop:1917`, `placeWordPop:1923`, `fillWordPop:1933`, `openWord:1960`, `openSelection:1965`, `openLookup:1982`, `analysisReview:2028`

**NAV**: `NAV_ICONS:2076`, `NAV_GROUPS:2077`, `navGroupOf:2083`, `navLast:2084`, `navLink:2085`, `buildNav:2091`, `subNav:2103`, `subNavCollapsed:2112`, `syncSubNav:2113`

**VIEWS**: `VIEWS:2122`, `current:2123`, `freshTransient:2124`, `transient:2125`, `route:2127`, `render:2137`, `renderPending:2165`, `talkQuiet:2167`, `rerenderIfQuiet:2168`, `renderHome:2178`, `sessionRow:2214`, `logTimeBlock:2226`

**PLAN**: `dayKey:2240`, `startOfToday:2241`, `totalDays:2242`, `courseStartDate:2243`, `dayInfo:2245`, `todayN:2253`, `fmtLongDate:2254`, `sessionsOn:2255`, `didOn:2256`, `manualOn:2257`, `skippedOn:2259`, `isSetup:2260`, `setStepDone:2263`, `minutesField:2274`, `stepMinutes:2278`, `goTo:2279`, `dayCards:2281`, `openDayWords:2284`, `linkList:2289`, `LK:2291`, `lessonId:2294`, `LESSON_LABELS:2296`, `LL_ALL:2300`, `reEsc:2301`, `lessonPrompt:2302`, `lessonTopic:2316`, `writeLesson:2323`, `lessonBlock:2340`, `autoTried:2348`, `autoMake:2349`, `pronLessonId:2352`, `pronPrompt2:2353`, `makePron:2359`, `pronBlock:2373`, `pronDeck:2381`, `NUM_RE:2411`, `numOf:2412`, `lessonCards:2413`, `lessonDeck:2469`, `fillLesson:2476`, `buildSteps:2490`, `linkButtons:2542`, `copyStartButton:2543`, `copyPromptButton:2546`, `lessonExamples:2550`, `sessionPrompt:2556`, `sessionPromptBlock:2578`, `stepDone:2584`, `dayStatus:2586`, `REL_FA:2591`, `planView:2594`, `setPlanView:2595`, `daysBlock:2599`, `ROPE_ART:2604`, `SVGNS:2605`, `ropeArt:2607`, `ropePiece:2608`, `ropeKnot:2612`, `ropeBlock:2613`, `selectDay:2640`, `calendarBlock:2641`, `dayHeader:2666`, `dayRecord:2685`, `defDayN:2702`, `defaultDayN:2703`, `currentDay:2710`, `taskItem:2714`, `renderPlan:2732`, `dayPageHead:2757`, `renderPron:2764`, `pageDoneRow:2776`, `remakeButton:2789`, `renderScores:2793`, `markDoneRow:2795`, `renderLesson:2801`, `renderAllGrammar:2810`, `renderCards:2832`, `cardRows:2889`, `renderAllWords:2897`, `exMoreBusy:2911`, `moreExamples:2912`, `cardFace:2945`, `openBrowse:2974`, `closeBrowse:2979`, `manualCardStart:2987`, `addCardBlock:2988`

**VERBS**: `verbScanTimer:3001`, `saveVerb:3002`, `scheduleVerbScan:3003`, `scanVerbs:3004`, `verbForms:3025`, `VERB_LAST:3027`, `verbOrder:3028`, `verbShown:3029`, `verbTablePrompt:3030`, `verbBusy:3034`, `buildVerbTable:3035`, `verbList:3047`, `verbFormOf:3053`, `verbTd:3054`, `verbAllBusy:3055`, `buildAllVerbTables:3056`, `openVerb:3061`, `renderVerbs:3062`, `verbGroupsGuide:3124`, `seg:3143`, `practicePage:3146`

**DRILL**: `dayNOf:3159`, `exDayLabel:3160`, `exShownOpen:3166`, `exAnswer:3167`, `exOrder:3169`, `exKindsSel:3176`, `exClean:3177`, `exSaveError:3178`, `makeDayExercises:3179`, `makeSimilar:3192`, `showNewSet:3206`, `deleteExercise:3216`, `checkExercises:3221`, `checkOne:3252`, `exItem:3278`, `exGroup:3309`, `exRootSet:3320`, `renderDaily:3321`, `renderAllExercises:3353`

**READING_TALK**: `splitSentences:3380`, `RA:3381`, `sentPlayBtn:3479`, `openReading:3485`, `readingDay:3490`, `readingBusy:3493`, `makeReading:3494`, `readingView:3506`, `writingView:3559`, `renderTalk:3593`, `importView:3601`, `RP_MAX:3628`, `savedRoleplays:3629`, `rpTitle:3630`, `saveRoleplays:3631`, `deleteRoleplay:3632`, `rpScenarioPrompt:3636`, `rpGptPrompt:3644`, `freeScenario:3667`, `newPick:3672`, `openFreeTalk:3673`, `roleplayView:3674`, `pickRoleplay:3679`, `rpListView:3680`, `rpPickView:3714`, `rpGptView:3727`, `roleplayChat:3748`, `startRoleplay:3775`, `rpReply:3776`

**LEITNER**: `LB_UNITS:3797`, `LB_PRESETS:3798`, `LB_MAX:3804`, `lbConf:3805`, `lbCount:3812`, `lbName:3813`, `lbEvery:3814`, `lbLearned:3815`, `lbBox:3817`, `lbNextDue:3818`, `lbDue:3822`, `lbPracticedToday:3823`, `lbNewToday:3824`, `lbFresh:3825`, `lbTodayQueue:3826`, `lbNextText:3833`, `startLeitner:3840`, `setLeitnerBox:3849`, `gradeLeitner:3856`, `saveLbConf:3864`, `lbSettingsBlock:3867`, `lbEditStart:3899`, `saveCardEdit:3905`, `lbEditBlock:3915`, `renderLeitner:3945`

**PROGRESS**: `renderProgress:4013`, `heatStyle:4033`, `scoresBlock:4034`, `uiLangRow:4054`, `settingsBlock:4065`, `planViewRow:4097`, `voiceSourceRow:4107`

**COURSE_SWITCH**: `courseDocs:4140`, `readCourseDocs:4141`, `switchCourse:4146`, `newCourseForm:4155`, `coursesBlock:4180`

**BACKUP**: `Backup:4202`

**LIVE_DATA**: `courseUnsubs:4341`, `clearCourseState:4342`, `stopCourseListeners:4348`, `startProfileListener:4349`, `startCourseListeners:4363`

**CONFIRM**: `askConfirm:4396`

**MAINT_UI**: `allCodes:4420`, `maintView:4421`, `maintTick:4428`, `setMaint:4429`, `saveBackupFile:4430`, `countsText:4442`, `readFileText:4446`, `restoreFromFile:4450`, `startOver:4464`, `runMaint:4473`, `backupBlock:4489`, `APP_VERSION:4502`, `aboutBlock:4503`, `dangerBlock:4508`

**SETUP**: `LEVELS:4517`, `LEVEL_FA:4518`, `levelOpt:4519`, `UI_LANGS:4520`, `setupView:4521`

**I18N_EN**: `UI_EN:4567`

<!-- AUTO-END -->
