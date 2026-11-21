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
| First-run setup wizard (steps, checks, what it saves) | `setupView()` / `SETUP_STEPS` / `setupCheck()` / `setupSave()` in `SETUP` |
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

index.html: 5577 lines, 30 regions. Line numbers are refreshed by the script; search by marker, not by number.

| Region | Lines | What is in it |
|---|---|---|
| `CSS` | 8-295 | All styles: theme variables (light/dark), layout, tabs, cards, buttons, word popup |
| `MARKUP` | 298-308 | Static page shell: header, #view, bottom nav |
| `COURSES` | 312-766 | Course content per language (sv, en): links, tips, verb forms/groups, error categories, weekPlan, scenarios, starter words, letters, phrases |
| `GPT_PROMPTS` | 767-820 | SKILLS, KIND_FA and the ChatGPT voice-session prompts (GPT_PROMPTS, gptPrompt) |
| `HELPERS` | 822-892 | Helpers and interface language: UI(), isFa(), tx() translation, el() DOM builder, sv(), dates/numbers, toast, aiErrorText |
| `TTS` | 894-994 | Device text-to-speech (speechSynthesis) |
| `CLOUD_VOICE` | 996-1165 | Cloud Swedish voice via Speko, cached audio in col('audio'), TTS prefs and sayBtn() |
| `STATE` | 1167-1221 | Global state S, C() active course, db paths (base, courseRef, col), week info, error status/score, card day (cardDay), due cards |
| `DATA` | 1223-1591 | Writes: sessions, readings, applyAnalysis, cards, starter words, day words made by themselves (makeDayWords, autoDayWords), day phrases, pronunciation/example fill, card sessions and grading |
| `EXERCISES_DATA` | 1592-1646 | Exercise documents in col('exercises'): kinds, save, drafts, legacy drill migration, recordPractice |
| `PROMPTS` | 1648-1741 | Claude prompts: analysis, day exercises, grading, reading, card generation, pronunciation, writing task, roleplay rules; ai()/aiJson() |
| `UI_SHARED` | 1743-1750 | Small shared UI pieces: busyButton, aiMissingNote, errPair |
| `DECK` | 1751-1784 | Card deck shared by grammar, phrases, day practice and shadowing: counter, previous/next, swipe |
| `LOOKUP` | 1786-2071 | Word lookup popup (hover/tap), lookup cache and prefetch, findCard, analysisReview (review of an analysed report) |
| `NAV` | 2073-2120 | Bottom navigation groups, icons, sub-navigation |
| `VIEWS` | 2121-2235 | VIEWS router table, route(), render(), home view, session rows |
| `PLAN` | 2237-2996 | Daily plan: day/calendar math, days strip (rope or calendar), grammar lesson and shadowing (as decks: lessonDeck, pronDeck), buildSteps(), ChatGPT session prompt, plan/lesson/pron/scores/cards pages, card generation |
| `VERBS` | 2998-3155 | Verb conjugation: scan, build with Claude, verbs page (rules guide, my verbs table, verb page with forms row and examples table), practicePage() |
| `DRILL` | 3156-3376 | Day practice (#drill) and all exercises (#exercises): make, deck with check per card (checkOne), similar, delete, render |
| `READING_TALK` | 3377-3789 | Reading aloud (RA player), reading, writing, talk page, ChatGPT report import, roleplay list/pick/chat |
| `LEITNER` | 3790-4012 | Leitner box: config, boxes, due queue, grading, settings, card editing (word, meaning, examples), Leitner page |
| `PROGRESS` | 4013-4136 | Progress page, weekly score heatmap, settings block (UI language, voice source, plan view) |
| `COURSE_SWITCH` | 4138-4199 | Course documents per language, switchCourse(), new course form, courses block |
| `BACKUP` | 4201-4336 | Backup module (dump/validate/wipe/restore). Keep BACKUP-BEGIN/END: tests/backup.test.mjs extracts it |
| `LIVE_DATA` | 4338-4393 | Realtime listeners for profile and course collections into S |
| `CONFIRM` | 4395-4417 | In-page confirm dialog askConfirm() (window.confirm is blocked) |
| `MAINT_UI` | 4419-4514 | Backup/restore/reset UI, APP_VERSION, about and danger blocks |
| `SETUP` | 4516-4619 | First-run setup wizard for an empty store, step by step: course, level, schedule, display and voice, review (setupView) |
| `I18N_EN` | 4620-5550 | UI_EN: English strings keyed by the Persian text, used by tx() |
| `BOOT` | 5552-5572 | Boot: connect db/user/sample, start listeners, first render |

### Top-level names per region

**COURSES**: `COURSES:314`

**GPT_PROMPTS**: `SKILLS:768`, `KIND_FA:769`, `GPT_PROMPTS:770`, `gptEn:803`, `GPT_PROMPTS_EN:818`, `gptPrompt:819`

**HELPERS**: `FA_ONLY:830`, `UI:831`, `isFa:832`, `uiDir:833`, `NL:834`, `sameLang:835`, `markRule:836`, `tx:837`, `cName:843`, `tPlan:844`, `uiApplied:845`, `applyUiLang:846`, `$:856`, `el:857`, `TL:871`, `sv:872`, `LOC:874`, `faNum:875`, `DAY:876`, `fmtDate:877`, `clean:878`, `norm:879`, `toast:881`, `aiErrorText:882`

**TTS**: `ttsText:896`, `TTS:899`

**CLOUD_VOICE**: `Cloud:1000`, `prefetchText:1092`, `prefetchProgress:1097`, `compressAudio:1098`, `voiceHelp:1126`, `ttsPrefs:1144`, `TTS_RATES:1146`, `ttsRate:1147`, `deviceFirst:1149`, `setTtsPref:1150`, `SPEAKER_SVG:1155`, `sayBtn:1156`

**STATE**: `S:1169`, `C:1170`, `courseWeeks:1172`, `catLabel:1173`, `base:1174`, `courseRef:1175`, `col:1176`, `weekInfo:1178`, `level:1184`, `VOL_RATES:1186`, `volRate:1187`, `vol:1188`, `errStatus:1190`, `STATUS_FA:1196`, `errScore:1197`, `activeErrors:1198`, `seenToday:1200`, `cardDay:1204`, `addedToday:1205`, `todayCards:1206`, `dueCards:1207`, `extraCards:1209`, `nextDueText:1210`, `reviewButton:1211`, `weekMinutes:1217`

**DATA**: `sessionDay:1227`, `addSession:1228`, `newId:1232`, `saveReading:1234`, `applyAnalysis:1239`, `addCard:1257`, `starterBusy:1264`, `starterMissing:1265`, `addStarter:1269`, `starterButton:1285`, `dayWordsBusy:1293`, `hasDayWords:1296`, `startTodayReview:1297`, `makeDayWords:1304`, `autoDayWords:1334`, `dayPhrases:1343`, `phraseRule:1355`, `phraseNoCard:1362`, `phraseCardable:1363`, `phraseMissing:1364`, `dropListCards:1366`, `phraseBusy:1371`, `addPhrases:1372`, `phraseEx:1390`, `morePhraseExamples:1391`, `phraseList:1407`, `phraseItem:1409`, `phraseStep:1422`, `autoPhrases:1433`, `renderPhrases:1440`, `phrasesFor:1449`, `phraseAddButton:1452`, `renderAllPhrases:1459`, `pronBusy:1497`, `ensurePron:1498`, `exFaBusy:1522`, `ensureExampleFa:1523`, `mixQueue:1550`, `startCardSession:1573`, `gradeCard:1580`

**EXERCISES_DATA**: `EX_KINDS:1598`, `exKindOf:1599`, `exKindLabel:1600`, `exKindsAllowed:1605`, `exOpen:1606`, `exChain:1607`, `exWrite:1609`, `saveExDraft:1610`, `exRecord:1611`, `saveExercises:1617`, `migrateDrill:1624`, `recordPractice:1638`

**PROMPTS**: `catSpec:1650`, `analysisPrompt:1651`, `exKindSpec:1675`, `exJsonSpec:1684`, `dayExercisePrompt:1689`, `similarPrompt:1703`, `gradePrompt:1710`, `readingPrompt:1715`, `cardGenPrompt:1720`, `pronSpec:1723`, `pronFaSpec:1724`, `pronPrompt:1725`, `writingTaskPrompt:1730`, `roleplayRules:1734`, `ai:1739`, `aiJson:1740`

**UI_SHARED**: `busyButton:1745`, `aiMissingNote:1746`, `errPair:1747`

**DECK**: `deckGo:1755`, `deck:1761`

**LOOKUP**: `fnv:1788`, `WORD_RE:1789`, `str:1790`, `svText:1792`, `LAT_RUN:1806`, `mixedText:1807`, `markedText:1818`, `unmark:1828`, `sentenceAround:1829`, `cardKey:1835`, `findCard:1836`, `lookupPrompt:1837`, `lookMem:1844`, `rememberLookup:1845`, `lookupWord:1846`, `lookKey:1864`, `pfLookTimer:1865`, `pausePrefetch:1867`, `storeLookup:1868`, `schedulePrefetchLookups:1869`, `prefetchLookups:1870`, `batchLookupPrompt:1900`, `WP:1906`, `wordPopEl:1907`, `hideWordPopSoon:1917`, `hideWordPop:1918`, `placeWordPop:1924`, `fillWordPop:1934`, `openWord:1961`, `openSelection:1966`, `openLookup:1983`, `analysisReview:2029`

**NAV**: `NAV_ICONS:2077`, `NAV_GROUPS:2078`, `navGroupOf:2084`, `navLast:2085`, `navLink:2086`, `buildNav:2092`, `subNav:2104`, `subNavCollapsed:2113`, `syncSubNav:2114`

**VIEWS**: `VIEWS:2123`, `current:2124`, `freshTransient:2125`, `transient:2126`, `route:2128`, `render:2138`, `renderPending:2166`, `talkQuiet:2168`, `rerenderIfQuiet:2169`, `renderHome:2179`, `sessionRow:2215`, `logTimeBlock:2227`

**PLAN**: `dayKey:2241`, `startOfToday:2242`, `totalDays:2243`, `courseStartDate:2244`, `dayInfo:2246`, `todayN:2254`, `fmtLongDate:2255`, `sessionsOn:2256`, `didOn:2257`, `manualOn:2258`, `skippedOn:2260`, `isSetup:2261`, `setStepDone:2264`, `minutesField:2275`, `stepMinutes:2279`, `goTo:2280`, `dayCards:2282`, `openDayWords:2285`, `linkList:2290`, `LK:2292`, `lessonId:2295`, `LESSON_LABELS:2297`, `LL_ALL:2301`, `reEsc:2302`, `lessonPrompt:2303`, `lessonTopic:2317`, `writeLesson:2324`, `lessonBlock:2341`, `autoTried:2349`, `autoMake:2350`, `pronLessonId:2353`, `pronPrompt2:2354`, `makePron:2360`, `pronBlock:2374`, `pronDeck:2382`, `NUM_RE:2412`, `numOf:2413`, `lessonCards:2414`, `lessonDeck:2470`, `fillLesson:2477`, `buildSteps:2491`, `linkButtons:2543`, `copyStartButton:2544`, `copyPromptButton:2547`, `lessonExamples:2551`, `sessionPrompt:2557`, `sessionPromptBlock:2579`, `stepDone:2585`, `dayStatus:2587`, `REL_FA:2592`, `planView:2595`, `setPlanView:2596`, `daysBlock:2600`, `ROPE_ART:2605`, `SVGNS:2606`, `ropeArt:2608`, `ropePiece:2609`, `ropeKnot:2613`, `ropeBlock:2614`, `selectDay:2641`, `calendarBlock:2642`, `dayHeader:2667`, `dayRecord:2686`, `defDayN:2703`, `defaultDayN:2704`, `currentDay:2711`, `taskItem:2715`, `renderPlan:2733`, `dayPageHead:2758`, `renderPron:2765`, `pageDoneRow:2777`, `remakeButton:2790`, `renderScores:2794`, `markDoneRow:2796`, `renderLesson:2802`, `renderAllGrammar:2811`, `renderCards:2833`, `cardRows:2890`, `renderAllWords:2898`, `exMoreBusy:2912`, `moreExamples:2913`, `cardFace:2946`, `openBrowse:2975`, `closeBrowse:2980`, `manualCardStart:2988`, `addCardBlock:2989`

**VERBS**: `verbScanTimer:3002`, `saveVerb:3003`, `scheduleVerbScan:3004`, `scanVerbs:3005`, `verbForms:3026`, `VERB_LAST:3028`, `verbOrder:3029`, `verbShown:3030`, `verbTablePrompt:3031`, `verbBusy:3035`, `buildVerbTable:3036`, `verbList:3048`, `verbFormOf:3054`, `verbTd:3055`, `verbAllBusy:3056`, `buildAllVerbTables:3057`, `openVerb:3062`, `renderVerbs:3063`, `verbGroupsGuide:3125`, `seg:3144`, `practicePage:3147`

**DRILL**: `dayNOf:3160`, `exDayLabel:3161`, `exShownOpen:3167`, `exAnswer:3168`, `exOrder:3170`, `exKindsSel:3177`, `exClean:3178`, `exSaveError:3179`, `makeDayExercises:3180`, `makeSimilar:3193`, `showNewSet:3207`, `deleteExercise:3217`, `checkExercises:3222`, `checkOne:3253`, `exItem:3279`, `exGroup:3310`, `exRootSet:3321`, `renderDaily:3322`, `renderAllExercises:3354`

**READING_TALK**: `splitSentences:3381`, `RA:3382`, `sentPlayBtn:3480`, `openReading:3486`, `readingDay:3491`, `readingBusy:3494`, `makeReading:3495`, `readingView:3507`, `writingView:3560`, `renderTalk:3594`, `importView:3602`, `RP_MAX:3629`, `savedRoleplays:3630`, `rpTitle:3631`, `saveRoleplays:3632`, `deleteRoleplay:3633`, `rpScenarioPrompt:3637`, `rpGptPrompt:3645`, `freeScenario:3668`, `newPick:3673`, `openFreeTalk:3674`, `roleplayView:3675`, `pickRoleplay:3680`, `rpListView:3681`, `rpPickView:3715`, `rpGptView:3728`, `roleplayChat:3749`, `startRoleplay:3776`, `rpReply:3777`

**LEITNER**: `LB_UNITS:3798`, `LB_PRESETS:3799`, `LB_MAX:3805`, `lbConf:3806`, `lbCount:3813`, `lbName:3814`, `lbEvery:3815`, `lbLearned:3816`, `lbBox:3818`, `lbNextDue:3819`, `lbDue:3823`, `lbPracticedToday:3824`, `lbNewToday:3825`, `lbFresh:3826`, `lbTodayQueue:3827`, `lbNextText:3834`, `startLeitner:3841`, `setLeitnerBox:3850`, `gradeLeitner:3857`, `saveLbConf:3865`, `lbSettingsBlock:3868`, `lbEditStart:3900`, `saveCardEdit:3906`, `lbEditBlock:3916`, `renderLeitner:3946`

**PROGRESS**: `renderProgress:4014`, `heatStyle:4034`, `scoresBlock:4035`, `uiLangRow:4055`, `settingsBlock:4066`, `planViewRow:4098`, `voiceSourceRow:4108`

**COURSE_SWITCH**: `courseDocs:4141`, `readCourseDocs:4142`, `switchCourse:4147`, `newCourseForm:4156`, `coursesBlock:4181`

**BACKUP**: `Backup:4203`

**LIVE_DATA**: `courseUnsubs:4342`, `clearCourseState:4343`, `stopCourseListeners:4349`, `startProfileListener:4350`, `startCourseListeners:4364`

**CONFIRM**: `askConfirm:4397`

**MAINT_UI**: `allCodes:4421`, `maintView:4422`, `maintTick:4429`, `setMaint:4430`, `saveBackupFile:4431`, `countsText:4443`, `readFileText:4447`, `restoreFromFile:4451`, `startOver:4465`, `runMaint:4474`, `backupBlock:4490`, `APP_VERSION:4503`, `aboutBlock:4504`, `dangerBlock:4509`

**SETUP**: `LEVELS:4518`, `LEVEL_FA:4519`, `levelOpt:4520`, `UI_LANGS:4521`, `SETUP_STEPS:4522`, `setupCheck:4524`, `setupSave:4533`, `setupView:4539`

**I18N_EN**: `UI_EN:4622`

<!-- AUTO-END -->
