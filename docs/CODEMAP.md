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

index.html: 5382 lines, 30 regions. Line numbers are refreshed by the script; search by marker, not by number.

| Region | Lines | What is in it |
|---|---|---|
| `CSS` | 8-281 | All styles: theme variables (light/dark), layout, tabs, cards, buttons, word popup |
| `MARKUP` | 284-294 | Static page shell: header, #view, bottom nav |
| `COURSES` | 298-727 | Course content per language (sv, en): links, tips, verb forms/groups, error categories, weekPlan, scenarios, starter words, letters, phrases |
| `GPT_PROMPTS` | 728-781 | SKILLS, KIND_FA and the ChatGPT voice-session prompts (GPT_PROMPTS, gptPrompt) |
| `HELPERS` | 783-853 | Helpers and interface language: UI(), isFa(), tx() translation, el() DOM builder, sv(), dates/numbers, toast, aiErrorText |
| `TTS` | 855-955 | Device text-to-speech (speechSynthesis) |
| `CLOUD_VOICE` | 957-1126 | Cloud Swedish voice via Speko, cached audio in col('audio'), TTS prefs and sayBtn() |
| `STATE` | 1128-1182 | Global state S, C() active course, db paths (base, courseRef, col), week info, error status/score, card day (cardDay), due cards |
| `DATA` | 1184-1552 | Writes: sessions, readings, applyAnalysis, cards, starter words, day words made by themselves (makeDayWords, autoDayWords), day phrases, pronunciation/example fill, card sessions and grading |
| `EXERCISES_DATA` | 1553-1607 | Exercise documents in col('exercises'): kinds, save, drafts, legacy drill migration, recordPractice |
| `PROMPTS` | 1609-1702 | Claude prompts: analysis, day exercises, grading, reading, card generation, pronunciation, writing task, roleplay rules; ai()/aiJson() |
| `UI_SHARED` | 1704-1711 | Small shared UI pieces: busyButton, aiMissingNote, errPair |
| `DECK` | 1712-1745 | Card deck shared by grammar, phrases, day practice and shadowing: counter, previous/next, swipe |
| `LOOKUP` | 1747-2032 | Word lookup popup (hover/tap), lookup cache and prefetch, findCard, analysisReview (review of an analysed report) |
| `NAV` | 2034-2081 | Bottom navigation groups, icons, sub-navigation |
| `VIEWS` | 2082-2195 | VIEWS router table, route(), render(), home view, session rows |
| `PLAN` | 2197-2947 | Daily plan: day/calendar math, days strip (rope or calendar), grammar lesson and shadowing (as decks: lessonDeck, pronDeck), buildSteps(), ChatGPT session prompt, plan/lesson/pron/scores/cards pages, card generation |
| `VERBS` | 2949-3067 | Verb conjugation tables: scan, build with Claude, verbs page, verb groups guide, practicePage() |
| `DRILL` | 3068-3288 | Day practice (#drill) and all exercises (#exercises): make, deck with check per card (checkOne), similar, delete, render |
| `READING_TALK` | 3289-3701 | Reading aloud (RA player), reading, writing, talk page, ChatGPT report import, roleplay list/pick/chat |
| `LEITNER` | 3702-3871 | Leitner box: config, boxes, due queue, grading, settings, Leitner page |
| `PROGRESS` | 3872-3995 | Progress page, weekly score heatmap, settings block (UI language, voice source, plan view) |
| `COURSE_SWITCH` | 3997-4058 | Course documents per language, switchCourse(), new course form, courses block |
| `BACKUP` | 4060-4195 | Backup module (dump/validate/wipe/restore). Keep BACKUP-BEGIN/END: tests/backup.test.mjs extracts it |
| `LIVE_DATA` | 4197-4252 | Realtime listeners for profile and course collections into S |
| `CONFIRM` | 4254-4276 | In-page confirm dialog askConfirm() (window.confirm is blocked) |
| `MAINT_UI` | 4278-4373 | Backup/restore/reset UI, APP_VERSION, about and danger blocks |
| `SETUP` | 4375-4424 | Setup page for an empty store: levels, UI languages, setupView() |
| `I18N_EN` | 4425-5355 | UI_EN: English strings keyed by the Persian text, used by tx() |
| `BOOT` | 5357-5377 | Boot: connect db/user/sample, start listeners, first render |

### Top-level names per region

**COURSES**: `COURSES:300`

**GPT_PROMPTS**: `SKILLS:729`, `KIND_FA:730`, `GPT_PROMPTS:731`, `gptEn:764`, `GPT_PROMPTS_EN:779`, `gptPrompt:780`

**HELPERS**: `FA_ONLY:791`, `UI:792`, `isFa:793`, `uiDir:794`, `NL:795`, `sameLang:796`, `markRule:797`, `tx:798`, `cName:804`, `tPlan:805`, `uiApplied:806`, `applyUiLang:807`, `$:817`, `el:818`, `TL:832`, `sv:833`, `LOC:835`, `faNum:836`, `DAY:837`, `fmtDate:838`, `clean:839`, `norm:840`, `toast:842`, `aiErrorText:843`

**TTS**: `ttsText:857`, `TTS:860`

**CLOUD_VOICE**: `Cloud:961`, `prefetchText:1053`, `prefetchProgress:1058`, `compressAudio:1059`, `voiceHelp:1087`, `ttsPrefs:1105`, `TTS_RATES:1107`, `ttsRate:1108`, `deviceFirst:1110`, `setTtsPref:1111`, `SPEAKER_SVG:1116`, `sayBtn:1117`

**STATE**: `S:1130`, `C:1131`, `courseWeeks:1133`, `catLabel:1134`, `base:1135`, `courseRef:1136`, `col:1137`, `weekInfo:1139`, `level:1145`, `VOL_RATES:1147`, `volRate:1148`, `vol:1149`, `errStatus:1151`, `STATUS_FA:1157`, `errScore:1158`, `activeErrors:1159`, `seenToday:1161`, `cardDay:1165`, `addedToday:1166`, `todayCards:1167`, `dueCards:1168`, `extraCards:1170`, `nextDueText:1171`, `reviewButton:1172`, `weekMinutes:1178`

**DATA**: `sessionDay:1188`, `addSession:1189`, `newId:1193`, `saveReading:1195`, `applyAnalysis:1200`, `addCard:1218`, `starterBusy:1225`, `starterMissing:1226`, `addStarter:1230`, `starterButton:1246`, `dayWordsBusy:1254`, `hasDayWords:1257`, `startTodayReview:1258`, `makeDayWords:1265`, `autoDayWords:1295`, `dayPhrases:1304`, `phraseRule:1316`, `phraseNoCard:1323`, `phraseCardable:1324`, `phraseMissing:1325`, `dropListCards:1327`, `phraseBusy:1332`, `addPhrases:1333`, `phraseEx:1351`, `morePhraseExamples:1352`, `phraseList:1368`, `phraseItem:1370`, `phraseStep:1383`, `autoPhrases:1394`, `renderPhrases:1401`, `phrasesFor:1410`, `phraseAddButton:1413`, `renderAllPhrases:1420`, `pronBusy:1458`, `ensurePron:1459`, `exFaBusy:1483`, `ensureExampleFa:1484`, `mixQueue:1511`, `startCardSession:1534`, `gradeCard:1541`

**EXERCISES_DATA**: `EX_KINDS:1559`, `exKindOf:1560`, `exKindLabel:1561`, `exKindsAllowed:1566`, `exOpen:1567`, `exChain:1568`, `exWrite:1570`, `saveExDraft:1571`, `exRecord:1572`, `saveExercises:1578`, `migrateDrill:1585`, `recordPractice:1599`

**PROMPTS**: `catSpec:1611`, `analysisPrompt:1612`, `exKindSpec:1636`, `exJsonSpec:1645`, `dayExercisePrompt:1650`, `similarPrompt:1664`, `gradePrompt:1671`, `readingPrompt:1676`, `cardGenPrompt:1681`, `pronSpec:1684`, `pronFaSpec:1685`, `pronPrompt:1686`, `writingTaskPrompt:1691`, `roleplayRules:1695`, `ai:1700`, `aiJson:1701`

**UI_SHARED**: `busyButton:1706`, `aiMissingNote:1707`, `errPair:1708`

**DECK**: `deckGo:1716`, `deck:1722`

**LOOKUP**: `fnv:1749`, `WORD_RE:1750`, `str:1751`, `svText:1753`, `LAT_RUN:1767`, `mixedText:1768`, `markedText:1779`, `unmark:1789`, `sentenceAround:1790`, `cardKey:1796`, `findCard:1797`, `lookupPrompt:1798`, `lookMem:1805`, `rememberLookup:1806`, `lookupWord:1807`, `lookKey:1825`, `pfLookTimer:1826`, `pausePrefetch:1828`, `storeLookup:1829`, `schedulePrefetchLookups:1830`, `prefetchLookups:1831`, `batchLookupPrompt:1861`, `WP:1867`, `wordPopEl:1868`, `hideWordPopSoon:1878`, `hideWordPop:1879`, `placeWordPop:1885`, `fillWordPop:1895`, `openWord:1922`, `openSelection:1927`, `openLookup:1944`, `analysisReview:1990`

**NAV**: `NAV_ICONS:2038`, `NAV_GROUPS:2039`, `navGroupOf:2045`, `navLast:2046`, `navLink:2047`, `buildNav:2053`, `subNav:2065`, `subNavCollapsed:2074`, `syncSubNav:2075`

**VIEWS**: `VIEWS:2084`, `current:2085`, `freshTransient:2086`, `transient:2087`, `route:2089`, `render:2099`, `renderPending:2126`, `talkQuiet:2128`, `rerenderIfQuiet:2129`, `renderHome:2139`, `sessionRow:2175`, `logTimeBlock:2187`

**PLAN**: `dayKey:2201`, `startOfToday:2202`, `totalDays:2203`, `courseStartDate:2204`, `dayInfo:2206`, `todayN:2214`, `fmtLongDate:2215`, `sessionsOn:2216`, `didOn:2217`, `manualOn:2218`, `skippedOn:2220`, `isSetup:2221`, `setStepDone:2224`, `minutesField:2235`, `stepMinutes:2239`, `goTo:2240`, `dayCards:2242`, `openDayWords:2245`, `linkList:2250`, `LK:2252`, `lessonId:2255`, `LESSON_LABELS:2257`, `LL_ALL:2261`, `reEsc:2262`, `lessonPrompt:2263`, `lessonTopic:2277`, `writeLesson:2284`, `lessonBlock:2301`, `autoTried:2309`, `autoMake:2310`, `pronLessonId:2313`, `pronPrompt2:2314`, `makePron:2320`, `pronBlock:2334`, `pronDeck:2342`, `NUM_RE:2372`, `numOf:2373`, `lessonCards:2374`, `lessonDeck:2430`, `fillLesson:2437`, `buildSteps:2451`, `linkButtons:2503`, `copyStartButton:2504`, `copyPromptButton:2507`, `lessonExamples:2511`, `sessionPrompt:2517`, `sessionPromptBlock:2539`, `stepDone:2545`, `dayStatus:2547`, `REL_FA:2552`, `planView:2555`, `setPlanView:2556`, `daysBlock:2560`, `ROPE_ART:2565`, `SVGNS:2566`, `ropeArt:2568`, `ropePiece:2569`, `ropeKnot:2573`, `ropeBlock:2574`, `selectDay:2601`, `calendarBlock:2602`, `dayHeader:2627`, `dayRecord:2646`, `currentDay:2661`, `taskItem:2666`, `renderPlan:2684`, `dayPageHead:2709`, `renderPron:2716`, `pageDoneRow:2728`, `remakeButton:2741`, `renderScores:2745`, `markDoneRow:2747`, `renderLesson:2753`, `renderAllGrammar:2762`, `renderCards:2784`, `cardRows:2841`, `renderAllWords:2849`, `exMoreBusy:2863`, `moreExamples:2864`, `cardFace:2897`, `openBrowse:2926`, `closeBrowse:2931`, `manualCardStart:2939`, `addCardBlock:2940`

**VERBS**: `verbScanTimer:2953`, `saveVerb:2954`, `scheduleVerbScan:2955`, `scanVerbs:2956`, `verbForms:2977`, `verbTablePrompt:2978`, `verbBusy:2982`, `buildVerbTable:2983`, `verbList:2995`, `renderVerbs:3000`, `verbGroupsGuide:3043`, `seg:3056`, `practicePage:3059`

**DRILL**: `dayNOf:3072`, `exDayLabel:3073`, `exShownOpen:3079`, `exAnswer:3080`, `exOrder:3082`, `exKindsSel:3089`, `exClean:3090`, `exSaveError:3091`, `makeDayExercises:3092`, `makeSimilar:3105`, `showNewSet:3119`, `deleteExercise:3129`, `checkExercises:3134`, `checkOne:3165`, `exItem:3191`, `exGroup:3222`, `exRootSet:3233`, `renderDaily:3234`, `renderAllExercises:3266`

**READING_TALK**: `splitSentences:3293`, `RA:3294`, `sentPlayBtn:3392`, `openReading:3398`, `readingDay:3403`, `readingBusy:3406`, `makeReading:3407`, `readingView:3419`, `writingView:3472`, `renderTalk:3506`, `importView:3514`, `RP_MAX:3541`, `savedRoleplays:3542`, `rpTitle:3543`, `saveRoleplays:3544`, `deleteRoleplay:3545`, `rpScenarioPrompt:3549`, `rpGptPrompt:3557`, `freeScenario:3580`, `newPick:3585`, `openFreeTalk:3586`, `roleplayView:3587`, `pickRoleplay:3592`, `rpListView:3593`, `rpPickView:3627`, `rpGptView:3640`, `roleplayChat:3661`, `startRoleplay:3688`, `rpReply:3689`

**LEITNER**: `LB_UNITS:3710`, `LB_PRESETS:3711`, `LB_MAX:3717`, `lbConf:3718`, `lbCount:3725`, `lbName:3726`, `lbEvery:3727`, `lbLearned:3728`, `lbBox:3730`, `lbNextDue:3731`, `lbDue:3735`, `lbPracticedToday:3736`, `lbNewToday:3737`, `lbFresh:3738`, `lbTodayQueue:3739`, `lbNextText:3746`, `startLeitner:3753`, `setLeitnerBox:3762`, `gradeLeitner:3769`, `saveLbConf:3777`, `lbSettingsBlock:3780`, `renderLeitner:3809`

**PROGRESS**: `renderProgress:3873`, `heatStyle:3893`, `scoresBlock:3894`, `uiLangRow:3914`, `settingsBlock:3925`, `planViewRow:3957`, `voiceSourceRow:3967`

**COURSE_SWITCH**: `courseDocs:4000`, `readCourseDocs:4001`, `switchCourse:4006`, `newCourseForm:4015`, `coursesBlock:4040`

**BACKUP**: `Backup:4062`

**LIVE_DATA**: `courseUnsubs:4201`, `clearCourseState:4202`, `stopCourseListeners:4208`, `startProfileListener:4209`, `startCourseListeners:4223`

**CONFIRM**: `askConfirm:4256`

**MAINT_UI**: `allCodes:4280`, `maintView:4281`, `maintTick:4288`, `setMaint:4289`, `saveBackupFile:4290`, `countsText:4302`, `readFileText:4306`, `restoreFromFile:4310`, `startOver:4324`, `runMaint:4333`, `backupBlock:4349`, `APP_VERSION:4362`, `aboutBlock:4363`, `dangerBlock:4368`

**SETUP**: `LEVELS:4377`, `LEVEL_FA:4378`, `levelOpt:4379`, `UI_LANGS:4380`, `setupView:4381`

**I18N_EN**: `UI_EN:4427`

<!-- AUTO-END -->
