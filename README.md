# Language Notebook · دفتر زبان

A personal, AI-assisted language-learning notebook for Persian speakers. It tracks the mistakes a learner actually makes, turns them into targeted practice, schedules vocabulary with spaced repetition, and keeps a measurable record of progress over a structured course.

Version 1 is a single-page app that runs as a **claude.ai artifact** and is used for an intensive 8-week Swedish course (A1 to A2). It has a Swedish and an English course, each with its own data, and a Persian or English interface. Version 2 will be a standalone app (ASP.NET Core + PostgreSQL) with separate learner profiles, including English for a teenage learner and a read-only parent view.

---

## خلاصه فارسی

«دفتر زبان» یک دفتر شخصی برای یادگیری زبان است که خطاهای واقعی زبان‌آموز را ثبت و شمارش می‌کند، از درس هر روز و همان خطاها تمرین می‌سازد، واژه‌ها را با مرور فاصله‌دار و جعبه لایتنر زمان‌بندی می‌کند و پیشرفت را در طول یک دوره هشت‌هفته‌ای اندازه می‌گیرد.

- **نسخه اول:** یک صفحه روی claude.ai با دیتابیس داخلی و دسترسی مستقیم به Claude، برای یادگیری سوئدی از A1 تا A2.
- **زبان‌ها:** دوره سوئدی و دوره انگلیسی، هر کدام با داده‌های جدا، و رابط فارسی یا انگلیسی.
- **مکالمه:** صفحه گفت‌وگو فهرستی از نقش‌آفرینی‌هاست که اولینش «مکالمه آزاد» است. هر کدام را می‌شود نوشتاری با Claude داخل برنامه انجام داد، یا صوتی در ChatGPT با پیام شروعی که برنامه می‌سازد و بعد گزارش پایان جلسه را اینجا تحلیل کرد. Claude می‌تواند نقش‌آفرینی تازه هم بسازد، با مکان یا موضوعی که کاربر می‌گوید یا با خلاقیت خودش.
- **اصطلاحات روزمره:** جدا از گرامر، هر روز دوره یک دسته اصطلاح ثابت دارد (سلام و خداحافظی، الفبا و هجی، اعداد، ساعت، جهت‌ها، باز و بسته کردن، سوار و پیاده شدن، بردن و آوردن بچه‌ها، جلسه و کلاس و …)، با معنی فارسی و جمله نمونه، که با یک دکمه به واژه‌ها اضافه می‌شوند.
- **نسخه دوم:** اپلیکیشن مستقل با ASP.NET Core و PostgreSQL، پروفایل جدا برای هر زبان‌آموز (از جمله انگلیسی برای پسرم) و نمای ناظر برای والد.

---

## Contents

- [Why](#why)
- [Features](#features)
- [Daily workflow](#daily-workflow)
- [How progress is tracked](#how-progress-is-tracked)
- [Architecture (v1)](#architecture-v1)
- [Data model](#data-model)
- [AI prompts](#ai-prompts)
- [Using the app](#using-the-app)
- [Export format](#export-format)
- [Limitations](#limitations)
- [Roadmap](#roadmap)
- [Development](#development)

---

## Why

General-purpose chatbots are good conversation partners but poor record keepers. Their memory holds loose summaries ("struggles with word order"), not counts, dates and examples. A course needs something sturdier:

- **Which** mistakes keep coming back, how often, and when they were last seen.
- **Whether** practice is fixing them.
- **What** vocabulary is due for review today.
- **How** each skill scores week by week.

This app is that record. The AI is used for what it is good at (analysis, generating exercises, role-play), and the state lives in a database the learner owns and can export.

## Features

### Navigation
The bottom bar has three sections: **تکلیف** (`#plan`), **تمرین** (`#lesson`, `#drill`, `#phrases`, `#cards`, `#reading`, `#writing`, `#pron`, `#talk`) and **بیشتر** (`#grammar`, `#verbs`, `#leitner`, `#allphrases`, `#words`, `#exercises`, `#scores`, `#setup`). Since 1.10.0 the rule is: every practice page belongs to the day selected in the plan, and every page under More belongs to no single day. Practice pages show the selected day in their heading, with no day buttons (since 1.17.0 the «برو به امروز» / «درس امروز» button is gone too; the day is chosen in the plan), and each ends with the task box «تکلیف: …» with the time field and «انجام شد» of the task it serves (`pageDoneRow()`; the grammar lesson, day practice, phrases, words, reading or the reading test, writing or the writing test, shadowing, conversation or the speaking test). **Same on every practice page (since 1.17.0):** day head, AI note, content, task box, in that order, on every view of the page: also while a reading text is open, during a word review, and on a chosen role-play or in a role-play chat. When the selected day's plan has no such task (for example the grammar page on the end-of-week test day, which shows the week's review lesson), the box still has the time field and «انجام شد» under the page's own title, with the minutes the task has earlier in the week; it logs time like any task but does not count in the day's progress. Writing now belongs to the selected day too (its week topic, and its draft is dropped when another day is opened); its topic is made by itself on the first visit of a day, and «موضوع دیگر» is in the task box. The words page lists the selected day's words (today: reviewed as before; another day: «مرور واژه‌های این روز» repeats them without moving their schedule; the add forms appear only on today's page). The conversation page's start message is that of the selected day. Under More, «گرامر» (`#grammar`) shows the lessons already written for every day, week by week, without the done controls (lessons are written on the day's own page); «همه واژه‌ها» (`#words`) lists every card with a search; «همه تمرین‌ها» moved here from practice; the Leitner box settings moved from the Leitner page to Settings. A section with several pages shows them as a row of chips at the top of the page (scrolled so the open page is in view; since 1.5.1 the row sticks below the header while the page scrolls), and its tab opens the page last used in it. Since 1.6.1, with a mouse (desktop) the chips wrap onto several rows instead of one row that cannot be scrolled; once the page is scrolled down, only the open page's chip stays in the sticky row, and clicking it goes back to the top. Touch screens keep the single swipeable row. The same layout (bottom bar plus chips) is used at every screen width; there is no side column on wide screens. Every page keeps its own address, so links from the day's tasks are unchanged.

### Today's assignment (`#plan`, the start page)
The app decides what to do now. All of the day's tasks (**تکالیف روز**) are shown as one list; each task opens in place, and the first task still to do opens by itself. Every course day sits in a single horizontal strip (one row, scrolled sideways, with a label at the start of each week); the selected day is kept in view.

- **Day shown by default (since 1.20.0):** the day after the last day whose tasks are all done (`defaultDayN()`; day 1 while none is done), not today. It moves on by itself when a day is completed. Work done while it is shown counts for that day, like a day chosen by hand. Today is only labelled «امروز» above its knot, with no ring. «برو به امروز» goes to today.

- **Two ways to show the days (since 1.18.0),** chosen in Settings under «نمایش روزها در تکالیف» and saved at once in `profile.planView`. **Mode 1, rope (`rope`, the default):** one knot per day on a horizontal rope, with no dates or weekdays (the date is in the tooltip; only week labels and «امروز» are shown). Since 1.19.0 the knots and rope pieces are cut from Majid's colour rope picture (a vector file, black background removed, small paths dropped, about 94 KB) and kept in `ROPE_ART` as four SVG symbols: green knot, cream knot, green rope, cream rope, each drawn with `<use>`. A finished day has a green knot, every other day (past, today or future) a cream one, and the rope is green only between two finished days, as in the picture; falling behind shows no orange or red. A pill under the rope gives the share of course days finished, and an unfinished past day's header says «گره هنوز باز نشده» in a calm pill. Every knot opens its day, future days included. **Mode 2, coloured calendar (`calendar`):** the older chips, with orange or red marks on unfinished past days and a red pill in the day header.

- **Setup day** (until there are cards and a first conversation): check course settings, add the starter deck, first review, first ChatGPT conversation and report import.
- **Study days 1-6 of each week**, in this order: grammar lesson (40 min), everyday phrases (15), words (25: the review of the day's words; since 1.11.0, opening it today makes the day's words with Claude for the week's topic when none were added today, and starts the review at once; since 1.14.0 every day gets its words by itself: today's as soon as the plan is shown, any other day's when its words page is opened, see «Day words» below; the old separate «new words» step is gone), day practice (25), reading on odd days or writing on even days (30), conversation (50); then the steps without a tab of their own: pronunciation and shadowing (20) and listening (40). The weekly test day keeps the same idea: words, reading, writing, speaking, listening, scores.
- Tasks show no previews: each one has a short line on why it matters and an «Open …» button to its page (listening opens the external sources).
- **Every task card has the same controls** (since 1.5.0): while open, a minutes field prefilled with the planned time and «انجام شد»; once done (by hand or ticked by the app), «برگرداندن به «مانده»». On future days the field and button are shown disabled. Moving an app-ticked task back stores a `skip` mark for that day, so it stays undone until «انجام شد» is pressed again. Conversation also has buttons to copy today's start message and the standing ChatGPT instruction.
- **Day 7:** weekly test in reading, writing, speaking and listening, then the weekly scores.
- Steps done inside the app tick themselves (a review, checked exercises, report or text saved today). External steps (grammar book, shadowing, listening) are ticked by hand.
- **Work counts for the day it was done for.** While a past or future day is open in the calendar (chosen by hand or shown by default), every session saved (card review, Leitner, writing, ChatGPT report, role-play) is dated at noon of that day, so its step is ticked there and not on today. Checked exercises always count for the day the exercise belongs to, and a reading for the day of its text.
- **Time spent:** in-app work is measured: card review, the Leitner box, exercises, reading, writing (from opening the page to the analysis) and in-app role-play. Writing and role-play show the measured minutes before saving so they can be corrected; a ChatGPT report or ChatGPT role-play asks for the minutes. Every task ticked by hand (including an in-app task done elsewhere, and setup tasks) has a minutes field, prefilled with the planned time, and logs a `log` session with `step` set to the task id; unticking removes that log. Below the tasks, the day's activities are listed with their minutes, and any of them can be corrected in place («ویرایش زمان»). The day header shows the minutes actually logged that day against the planned total.
- **Made by themselves, minimal pages (since 1.15.0).** Opening Grammar lesson, Day practice or Shadowing for a day the first time makes its content with Claude (`autoMake()`, once per visit; day practice writes the day's lesson first when it is missing). Buttons that remake or add (نوشتن دوباره درس، ساخت سری تازه، یک سری دیگر مثل این، متن تازه، واژه‌های بیشتر) are in the task box «تکلیف: …» at the bottom of the page, which also shows on future days without the done row. Old explanation texts, the lesson tips and links, the «ساخت تمرین» block with its kind picker, the shadowing method text and the week lines in the page headings are gone. The lesson deck holds the whole lesson: since 1.17.0 the topic and the explanation are cards again (explanation in parts of about 700 characters, topic as the heading of the first), so what is seen while Claude writes is all still there afterwards. Everyday phrases go into the cards by themselves (today's when the plan is shown, another day's with `day` when its page is opened), so the phrases task is ticked by hand. The words page shows no list of words: only the review button and the task box; adding a card by hand moved to «همه واژه‌ها». The interface is Persian only (`FA_ONLY`) until Majid asks for English again.
- **Practice pages as card decks (since 1.14.0).** Grammar lesson, everyday phrases, day practice and shadowing show one item at a time on a card (`deck()`), with «n از m», a progress bar, «قبلی» / «بعدی» and swiping (right to left is forward in the Persian interface). The position is kept per page and day for the visit. Grammar: the written lesson is cut into cards (`lessonCards()`): the explanation in parts of about 420 characters with the topic on the first card, the pattern, examples four to a card with a speaker each, one card per common mistake, and one card per self-check question with its own answer behind «دیدن پاسخ» (matched by number, or by order; a last «پاسخ‌ها» card only when some question has no answer). While Claude writes, the text streams in as before. Phrases: one phrase per card with its rule, speakers and «مثال بیشتر». Day practice: one exercise per card, oldest set first, starting at the first exercise not tried; «بررسی» (or Enter) checks that card at once (`checkOne()`), and the checks of one visit add up in one `practice` session of that day. Shadowing: one sentence per card with its speaker, translation, tip and «تکرار کردم», which is kept on the text (`said`); the last card has the whole text with the player. The lists stay in «بیشتر» (Grammar, Phrase list, All exercises). Reading is unchanged.
- The grammar task only has a button to the separate **Grammar lesson** tab (`#lesson`), which shows the lesson of the day selected in the plan, with previous/next day buttons and a «I read the lesson» button that ticks the task. The lesson is written by Claude for that day: the week's grammar is split into five parts for days 1-5 and reviewed on day 6, with forms, examples, typical Persian-speaker mistakes and a self-check with hidden answers (an explanation of 200-300 words, 12 examples, 4 typical mistakes and 10 self-check questions, sized to fill the 40-minute step). The pronunciation step opens its own page (`#pron`, also «سایه‌خوانی» in the Practice section, after Writing) for the selected day, with a «Done» button that ticks the task. It has its own shadowing text, written by Claude for the week's sound focus: sixteen short sentences with Persian translation and sound tips, read aloud sentence by sentence with the same player as reading texts. Reading texts and shadowing texts have a small speaker beside each sentence to replay just that sentence. Word meanings are looked up in the background as soon as a page is drawn (one entry per word form, 25 per quick Claude call) and kept in `lookups`; a word already looked up in another sentence shows at once, and a hovered word that is still unknown pauses the background batch so it is answered first. Every Swedish word in the lesson can be pointed at for its meaning and phonetics, and clicked to add it to the cards, like in reading texts. Selecting a few words (a phrase) opens the same card for the whole phrase, which can also be added to the cards.
- **Everyday phrases** (اصطلاحات روزمره): fixed expressions that are not grammar, taught beside it. `COURSES.sv.phrases[week-1][day-1]` holds one group per study day (about 300 items in all: greetings, alphabet and spelling, place versus movement (hemma/hem, ute/ut, borta/bort, framme/fram, var/vart), compass points with «väster om» (outside a place) versus «i västra» (inside it), numbers, prices, the clock, days, months and dates, shopping, directions, prepositions of place, direction adverbs such as ut/ute, points of the compass, open/close and on/off verbs, work and meetings, classes, clothes, daily routine, housework, getting around, getting on and off vehicles, children and school, health, the phone, offices, appointments, weather, opinions, lägga/ligga and similar pairs, tricky verbs, feelings, invitations, spoken particles, job hunting, work meetings, software work, banking, renting, news, common expressions, time words, holidays). Each item is `[Swedish, Persian, example, English]`. Most groups also have `r: [[front, Persian, English], …]`: short rule notes (place versus movement, i versus på, förlåt versus ursäkta, tycka/tro/tänka, för … sedan/om/i, reflexive verbs, particle stress and so on), each shown in a box right above the phrase whose Swedish text matches `front`, on day pages, the day-7 review and review days alike. Like the other tasks, the plan step only has a button («باز کردن اصطلاحات روزمره») to its own page, **Everyday phrases** (`#phrases`, «اصطلاحات روزمره» in the Practice section after Day practice), which shows the phrases of the day selected in the plan with the same day heading and previous/next day buttons. The page lists the day's phrases with a speaker to hear each one with its example; Each phrase and each extra example has its speaker at the start of its line, and the words of the phrase itself open the word card on hover or tap, like those of its example (since 1.5.2). «مثال بیشتر» under a phrase asks Claude for three more example sentences with translation (kept for the visit; «باز هم مثال» asks for three different ones), and «افزودن … اصطلاح به واژه‌ها» adds the missing ones as cards (`source: "phrase"`, Persian or English meaning by interface), so spaced review covers them; phrases already in the cards are skipped. The task ticks itself once all of the day's phrases are in the cards, on past days too. Day 7 lists the whole week's phrases; week 8 days 4-6 are review days (`rev: [fromWeek, toWeek]`) that show the phrases of those weeks forgotten in review (most lapses first) and those not yet added. The day's phrases are also put in the ChatGPT start message (with a request to use them in the role-play) and in the day-practice prompt (three items). The English course has no phrase list yet, so the task does not appear there. Since 1.7.0, **Phrase list** (`#allphrases`, «فهرست اصطلاحات» under «بیشتر») shows every phrase of the course by week (collapsed, the current week open) and day, with the same rule boxes, speakers and «مثال بیشتر»; each week has its own «افزودن … اصطلاح به واژه‌ها» button, and a search box matches the target-language text, both meanings and the example (at most 60 results, with an add button for the matches). Since 1.9.0 the letters and their sounds are not part of a course day: `COURSES.sv.letters` (same shape as a phrase group, `{r, w}`) holds the letter names and the sound rules of letter combinations, one rule per item with its own example words (soft g and k, the tj- and sj-sounds, silent d/g/h/l before j, rs/rt/rn/rd, ng/gn, long and short vowels (one vs two consonants) and word stress), shown as the first section of the phrase list, «حروف و تلفظ آنها», with its rule boxes, speakers, search and add button. Week 1 day 2 (alphabet and spelling) keeps only the spelling phrases. Since 1.13.0 these teaching lists are never added as cards: every item of `letters.w`, and the number lists marked with a fifth element `"list"` (0-20 in week 1 day 3, tens and ordinals in week 2), are shown on the phrase pages only, do not count as missing for the add buttons or the plan step, and the letters section has no add button. Cards made from them earlier (`source: "phrase"`) are deleted once on load (`dropListCards()`).
- The card-review task is complete once every card due that day has been seen once (in Vocabulary or in the Leitner box); a card seen once today is not asked again until tomorrow.
- On the weekly test day, the score task opens the weekly scores page (`#scores`, under «بیشتر»).
- Completion is stored per day under `course-<lang>/days/<YYYY-MM-DD>`.

### Vocabulary (`#cards`)
- Spaced-repetition review with three grades: hard, good and «I knew it» (بلد بودم). Each grade also places the word in the Leitner box: hard → box 1, good → box 3, «I knew it» → learned. «Again» lives only in the Leitner box.
- **Random order:** in a review session and in the Leitner box, the chosen cards are shown in random order, and two words added one after the other are kept apart when possible, so related words don't come back to back. Which cards are chosen (due first, then new) does not change.
- A card seen once today (here or in the Leitner box) is not due again the same day. Cards practised in the Leitner box today carry a «practised» badge in the card list.
- «Another example» on the back of a card asks Claude for a new short sentence with the word, with Persian translation, and saves it on the card (`examples[]`, up to 12), so it comes back on every later review; more can be added.
- A starter deck of 46 high-frequency A1 Swedish words, each with a Persian meaning and an example sentence. It is added once: words already in the cards are skipped, so the button never creates duplicates, it shows progress while adding, and it disappears once every starter word is in the cards.
- Manual card entry.
- Topic-based card generation with Claude (20 words per topic, with en/ett and example sentences), with a checklist before anything is saved.
- Searchable card list with due dates.

### Leitner box (`#leitner`)
- Every word from every lesson goes through a Leitner box. «I knew it» moves a card one box up; «Again» sends it back to box 1 and repeats it in the same session. After the last box a card is *learned*.
- The boxes are the learner's own settings: how many boxes (2-9) and, for each, how often its cards come back, in minutes, hours or days. Four presets (classic 1-2-4-8-16 days, intensive, very intensive, long-term) fill the form. Day intervals land at the start of the day; minute and hour intervals count from the answer. New cards enter box 1, a set number per day (default 20). A card added by hand («افزودن کارت دستی», since 1.7.0) skips that limit: it goes straight into box 1, due at once, and stays out of today's word review (its spaced-review `due` is the start of tomorrow). Settings are saved on the course document (`leitner`) so they follow every device.
- **Editing a card (since 1.22.0):** during Leitner practice, «ویرایش کارت» opens a form for the word, its Persian meaning and all its examples, each with an optional translation. Examples can be changed, removed («حذف مثال») or added («افزودن مثال»). On save the first example is stored as `example` / `exampleFa` and the rest as `examples` (no new fields); removing the main example makes the next one the main example. A changed word clears `ipa` / `pronFa` so they are made again; the card's box and schedule do not change.
- Tapping a box practises just that box. Each Leitner answer is also recorded in Vocabulary: «I knew it» counts as *good* for a card due there, «Again» makes it due there again.

### Verb conjugation (`#verbs`)
- The page opens with «قاعده‌های صرف فعل» (Swedish course): an intro paragraph (five basic forms, helper verbs for perfekt, pluskvamperfekt and futurum), then each verb group (1, 2a, 2b, 3, 4) as a folding section with its rule as a paragraph and one table: a pattern row with all eight forms (infinitive and imperative last, as in every verb table; each verb table scrolls in a box no taller than the screen, with its header row and first column fixed, so the horizontal scrollbar is always in reach), then one row per example verb (perfekt, pluskvamperfekt and futurum are built from the supine and infinitive). Content: `COURSES.sv.verbIntro` and `COURSES.sv.verbGroups` (`t` title, `fa`/`en` rule, `p` pattern, `ex` example verbs). Below it, «فعل‌های من» lists the learner's verbs in one table, one row per verb with all forms of the built tables, and a button builds the missing tables one by one. A verb's own page shows its group (with «قاعده و جدول این گروه»), all its forms in one table row, then the examples in a table (tense, example, translation).
- Every card is checked once in the background (40 entries per quick Claude call); verbs appear on this page automatically, so a verb added to the cards shows up here by itself.
- Opening a verb shows its group, a short note and eight forms, each with an example sentence and Persian translation: infinitive (att), imperative, present, preterite, supine, perfect (har), past perfect (hade) and future (ska / kommer att). The table is written by Claude the first time the verb is opened and stored; it can be rebuilt.

### Practice: day practice (`#drill`), all exercises (`#exercises`), reading (`#reading`) and writing (`#writing`)
The old `#practice` link opens the last practice page used (reading or writing).
- **Exercise kinds:** translate (Persian → course language), translate back (course language → Persian), fill the gap (the gap says which base word and form, or which meaning, is wanted, so only one answer fits) and rewrite (change one thing: pronoun, tense, negative or question, a noun that turns en into ett and so the article and adjective). The kinds are a list in the code (`EX_KINDS`), so new kinds can be added later.
- **Day practice** (tab «تمرین روز», in the place of the old targeted drill): exercises built from the selected course day's grammar lesson (the lesson text itself when it has been written, otherwise that day's part of the week's grammar), using words the learner is learning, plus four items on the top recurring errors. On the first visit of today a set of 24 is made by itself; after that, «ساخت سری تازه» makes as many more sets as wanted, and the learner picks which kinds to include. «یک سری دیگر مثل این», in the task box at the bottom of the page («تکلیف: تمرین روز»), makes a new set like the newest one (listed first) and scrolls to it once it has arrived (since 1.13.0). Past and future days can be opened with the day navigation, and their exercises made there.
- **All exercises** (tab «همه تمرین‌ها», before the Leitner box): every exercise of every day, grouped by day, newest first, with filters open / all / solved. Open means not tried yet or last answer wrong; open exercises keep their input so they can be tried again, and solved ones can be opened again with «دوباره تمرین کن». No new context is added here, but «۳ تمرین مثل این» on any exercise makes three new ones of the same kind and grammar point, kept with it (under the same day, shown under the exercise they came from). Exercises can be deleted.
- **Checking:** on Day practice each card is checked at once with «بررسی» (since 1.14.0); in All exercises «بررسی پاسخ‌ها» checks the typed answers of a set or a day. Exact matches are graded locally; other answers are graded by Claude, which accepts any fully correct alternative (for translate back, any translation with the same meaning). Every try is kept on the exercise (last 10), results feed back into each error type's practice accuracy, and a `practice` session is logged, which ticks the day's practice step. Typed answers are saved as drafts, so they survive a reload.
- Swedish words in exercises, hints, corrections, error examples and writing phrases show their meaning on hover and can be added to the cards.
- **Reading:** a 280-350 word levelled text that reuses words the learner is still learning, with a glossary (one tap to add to cards) and eight comprehension questions. Writing tasks ask for 150-220 words with eight useful phrases. A card review session takes up to 100 due cards. Since 1.8.0 the Vocabulary page («واژه‌ها») reviews only the cards added today (not hand-added ones), at most the Leitner limit of new cards per day (default 20); today's cards beyond it go straight into the Leitner box's queue, outside that limit: its numbers are cards left to review and today's words, and «مرور دوباره کارت‌های امروز» repeats today's cards without moving their schedule. Since 1.8.2 the page lists only today's words (tap one to open its card), with no list of all cards and no extra notes; a «جعبه لایتنر (n)» button opens the Leitner box when it has cards ready, since new hand-added cards and older cards that are due are practised there. Since 1.12.0 the «واژه‌ها» step of the daily plan opens the review itself: on today, today's review (the day's words are made first if needed); on another day, the review of that day's words. **Day words (since 1.14.0):** every course day gets its words by itself. Today's are made as soon as the plan is shown; another day's when its words page is opened (or its «واژه‌ها» step, which then opens that page). A day counts as having its words once Claude's words or the starter pack were made for it; phrases or reading words added that day don't count. Words made for another day carry that day in `day`, so they belong to it and not to today; a future day's words are due on that day and don't enter the Leitner box before it. The prompt lists the newest 150 card fronts so the new words are different. If making fails, the page shows «ساختن واژه‌های این روز». Cards from earlier days and hand-added cards are practised in the Leitner box; grading a card in either place still updates both schedules. The reading page belongs to the selected course day, like the grammar lesson and day practice: it has the same day heading and navigation, and lists only the texts of that day (newest first, with date, level, times read and last score), so a text can be opened and read again. A new text is made for the selected day, using that day's week topic. Since 1.16.0 the first text of a day is made by itself the first time the reading page is opened for a day that has none, and opens once it arrives, like the other practice pages; more texts come from «متن تازه» in the task box at the bottom of the page (the old «ساخت متن تازه» button at the top is gone). A failure shows its message on the page and is not retried in a loop. Answering its questions again logs a new reading session; for a text of an earlier day the session is dated on that day, so it ticks that day's reading task.
- **Listening to the text:** the text is read aloud sentence by sentence, with the current sentence highlighted. The player has only play/pause and four speeds; a small speaker beside each sentence replays just that sentence. After that, play continues the whole text from that sentence (with a «from the start» button). Audio is made only when you press play, in the same order as every speaker button in the app: audio already saved for that exact text, then the Swedish cloud voice through Speko when connected, otherwise the device's Swedish voice. The order is set in Settings («ترتیب صدای تلفظ»): «cloud voice first» is the order above; «device voice first» plays the device's voice for the course language whenever it has one and falls back to saved audio and Speko only when it does not (card audio is then not fetched ahead either). Pressing play waits for the Speko connector to finish loading and asks for it once more if the page did not get it, so an early tap does not fall back to the device. When the cloud voice still cannot be used, the note under the player says why (connector not given to this view, not connected, expired…) with a «دوباره امتحان کن» button, and the device-voice instructions come second, as a temporary fallback. Nothing is generated in advance and new reading audio is never stored; cloud audio is kept in memory only for the current visit.
- **Writing:** a writing task for the week's grammar (or a free topic), then correction, a fully corrected version, and error analysis that is saved like any other session.

### Conversation (`#talk`)
No tabs: the page is one list of conversation kinds. Picking one shows two ways to play it, **in writing with Claude** or **by voice in ChatGPT**.
- **Free conversation** (first in the list): about the week's topic with no set situation. In ChatGPT it uses today's session start message and the standing instruction (both with copy buttons), and a box to paste the end-of-session report; it is saved as kind `chatgpt`. With Claude it is a text chat saved as kind `roleplay`.
- **Ready role-plays:** twelve per course (Swedish: café, new colleague at fika, pharmacy, directions, phone call to a municipal office, job interview, rental flat viewing, booking at a vårdcentral, neighbour, lunch restaurant, returning an item, bank account; English: café, new classmate, doctor, directions, clothes shop, interview, restaurant, hotel, lost luggage, sports club, cinema, phone shop).
- **Role-plays Claude creates:** the learner types a place or topic, or leaves it empty and Claude invents a situation that fits the week and differs from the existing ones. Each gets a title, the partner's role, the situation with a small twist, two or three goals and useful phrases. They are kept on the course document (`roleplays`, at most 30) and can be deleted.
- **In ChatGPT:** the app builds a self-contained starting message (level, scenario, goals, words learned so far, recurring errors, rules, and the report format to give on «گزارش»). The learner plays by voice, pastes the report back, and Claude analyses it like any other report (kind `roleplay`).
- **With Claude:** Claude plays the other person in simple language, never corrects mid-conversation, and the whole transcript is analysed at the end.
In every case the learner unticks anything wrong in the analysis before saving.

### Settings (`#setup`)
- Courses: the Swedish and English courses, each with its own data. A course not started yet can be started here (level, target, length, start date); switching courses changes `profile.activeCourse` and deletes nothing.
- Interface language: Persian (right-to-left) or English (left-to-right). It is also the learner's own language: meanings, translations and Claude's explanations are written in it. Cards and lessons made earlier stay as they were.
- Course settings: current level (which sets the difficulty of everything Claude generates), target level, course length, start date and **workload** (حجم تکلیف‌ها), a rate from 0.5× to 3× (default 1×) that scales how much each task contains: lesson length, day practice count, reading and writing length, new words, shadowing sentences and cards per review. Counts and lengths given in this README are the 1× amounts; each is kept within a sensible range at other rates. It applies to tasks made after the change; saved lessons and texts stay as they are.
- Pronunciation voice order (ترتیب صدای تلفظ) is in the course settings and is saved as soon as it is chosen (in `profile.tts.source`), so a re-render cannot undo it before testing. The «امتحان» button says whether the cloud or the device voice actually played.
- Reading speed (سرعت خواندن) is also in the course settings, saved as soon as it is chosen (in `profile.tts.rate`, 0.6 to 1.3, default 1). It multiplies the speed of every voice: speaker buttons and reading texts aloud; the reader's own speed menu starts from it. The old card checkboxes «پخش خودکار» and «آهسته» were removed in 1.2.0; the `auto` and `slow` fields may remain in old profiles but are ignored. An «امتحان» button plays a sample sentence with the unsaved choice.
- Backup: save to file, restore from file, start over (see Backup format).
- About the app (درباره برنامه): the app version (`APP_VERSION`, major.minor.patch) and the date it was released.
- The progress page (error list, score grid, session history) is removed for now; the data is still stored and exported. Old `#progress` and `#home` links open Settings and the plan.

## Daily workflow

```
ChatGPT voice conversation (50 min)
        │  say «گزارش» at the end
        ▼
Paste report → Claude analysis → review → save
        │
        ├─► error types updated (count, examples, last seen)
        ├─► new words become cards
        └─► session logged (minutes, topic, level estimate)
        ▼
Next day: day practice includes the top errors → accuracy updates status
```

The rest of the four-hour day (grammar study, listening, reading, writing, pronunciation, review) is logged either through the app's own activities or with the quick time log.

## How progress is tracked

### Error categories

Errors are grouped by category rather than stored one by one, so the app can count recurrence. Swedish uses 13 categories:

| Key | Category |
|---|---|
| `v2` | Word order, verb-second |
| `neg` | Placement of *inte* and sentence adverbs |
| `verb` | Verb form and tense |
| `def` | Definite and indefinite forms |
| `gender` | *en* / *ett* |
| `adj` | Adjective agreement |
| `plural` | Noun plurals |
| `pron` | Pronouns and possessives |
| `prep` | Prepositions |
| `vocab` | Word choice and interference |
| `spell` | Spelling, å ä ö |
| `pronun` | Pronunciation (only when visible in a transcript) |
| `other` | Anything else |

English has its own set (tense, articles, word order, subject-verb agreement, and so on), ready for version 2.

### Error status rules

Each category is in one of three states:

| Status | Rule |
|---|---|
| **Resolved** | Not seen in the last 3 analysed sessions (ChatGPT report, role-play or writing). |
| **Improving** | At least 4 of the last practice answers recorded, and 80% or more of the last 6 correct. |
| **Active** | Everything else. |

A new occurrence resets the "sessions since seen" counter and adds a failed entry to the recent history, so a category that comes back drops out of *resolved* immediately.

The focus list on the home page ranks active categories by `count × e^(−days since last seen / 10)`, so frequent and recent errors come first.

### Spaced repetition

Cards use a simplified SM-2 schedule:

| Grade | Effect |
|---|---|
| Again (only from the Leitner box) | Back in 10 minutes, ease −0.20 (minimum 1.3), lapse counted |
| Hard | Interval × 1.2, ease −0.15 |
| Good | 1 day, then 3 days, then interval × ease |
| I knew it | 3 days, then interval × ease × 1.3, ease +0.15 |

A card counts as *established* when its interval reaches 21 days.

When no card is due, the learner can still start an extra review of the 20 cards coming up soonest. In an extra review the grades leave the card's schedule as it was, so reviewing early never pushes a card further out; the Leitner box is still updated. The page also says when the next card becomes due.


### Weekly scores

At the end of each week, after the weekly test, the learner scores each skill from 1 to 5 in half steps. 3 means "at the target for this week".

## Architecture (v1)

The whole app is one file, `index.html`, with no build step and no external libraries. It relies on these claude.ai artifact runtime capabilities:

| Capability | Used for |
|---|---|
| `db` | Persistent document store. All learner data lives under the viewer's private subtree `data/users/<id>/`, which nobody else (not even the artifact owner) can read. |
| `user` | The viewer's opaque id, used to address that private subtree. |
| `sample` | Calls to Claude on the viewer's own account: analysis, exercise generation, grading, reading texts, card generation, role-play. |
| `downloads` | Saving the JSON export as a file. |
| `mcp` | The Speko connector's `audio.synthesize`, for the cloud Swedish voice (Azure `sv-SE-SofieNeural`). English uses the device's own English voice. |

Rendering is plain DOM code. Each tab is a render function; live database subscriptions re-render the quiet views (Today, Grammar lesson, Shadowing, Weekly scores, Vocabulary, Leitner box, Settings) when data changes, and Conversation while no chat, creation or unsaved analysis is on screen; views with work in progress (writing, a role-play chat, an analysis to save) keep their state until the learner acts. Day practice and all exercises re-render too, but wait while an answer field has focus, and typed answers are kept in memory. Open sections and focused inputs are preserved across re-renders.

Course content (the 8-week plan, error categories, role-play scenarios, starter deck, everyday phrases, links, tips, verb forms, the ChatGPT instruction) is defined in the `COURSES` and `GPT_PROMPTS` objects at the top of the script. Adding a language means adding an entry there.

### Interface language

Every Persian text in the code goes through `tx("…")`. In the Persian interface it is returned unchanged, so the Persian interface is exactly what it was. In the English interface it is looked up in `UI_EN` (Persian text → English, near the end of the script); `{0}`, `{1}` are filled from the arguments. A text with no entry falls back to Persian and is listed in `tx.missing`. Course content in `COURSES` is translated where it is shown (`cName()`, `catLabel()`, `tPlan()`, `LK()`).

The interface language sets the page direction (`dir` on `.wrap`, the tab bar and the word popup), number and date formats, and `NL()`, the learner's own language in every prompt. In a non-Persian interface, prompts ask Claude to wrap course-language text inside explanations in ⟦…⟧, so it stays pointable for word lookup (`markedText`). Lessons are written with English or Persian section labels and both are read back.

**When you add or change a Persian text, add its English entry to `UI_EN` in the same change.** `tests/ui-en.test.mjs` opens every view in the English interface and fails on any Persian text or missing entry.

## Data model

All paths are relative to the viewer's private collection `data/users/<id>`.

| Path | Type | Fields |
|---|---|---|
| `profile` | document | `activeCourse`, `nativeLang`, `uiLang`, `tts` (`voice`, `source`: `cloud` or `device`, `rate`: reading speed, default 1), `planView` (`rope` or `calendar`, how the plan shows the days, default `rope`), `created` |
| `course-<lang>` | document | `lang`, `level`, `targetLevel`, `weeks`, `startDate`, `volume` (workload rate, optional, default 1), `created`, `updated`, `leitner` (`boxes[]` with `n`, `u` = `m`/`h`/`d`; `newPerDay`) |
| `course-<lang>/errors/<category>` | collection | `cat`, `count`, `firstSeen`, `lastSeen`, `sinceSeen`, `examples[≤8]` (`mine`, `correct`, `note`, `date`, `src`), `recent[≤10]` (booleans), `pTotal`, `pCorrect` |
| `course-<lang>/cards/<id>` | collection | `front`, `back`, `example`, `due`, `interval`, `ease`, `reps`, `lapses`, `created`, `day` (optional: course day a day-word was made for; otherwise the day of `created`), `last`, `source`, `ipa`, `pronFa`, `exampleFa`, `examples[]` (`sv`, `fa`, `created`); Leitner: `lbox` (1..n, n+1 = learned), `ldue`, `llearned`, `lstart`, `llast` |
| `course-<lang>` → `roleplays[]` | field | role-plays Claude created: `id`, `custom: true`, `title` (interface language), `role`, `desc` (English), `goals[]`, `phrases[]`, `request`, `created`. Optional; older documents have none. |
| `course-<lang>/sessions/<id>` | collection | `kind` (`chatgpt`, `roleplay`, `writing`, `practice`, `reading`, `cards`, `leitner`, `log`), `date`, `minutes`, `step` (task id, only on a `log` from a hand-ticked task), `topic`, `summary`, `level`, `errorCount`, `words`, `score`, `strengths[]`, `focus[]` |
| `course-<lang>/readings/<id>` | collection | `date`, `day` (course day key `YYYY-MM-DD`; texts saved before this field use the day of `date`), `title`, `text`, `text_fa`, `glossary[]` (`sv`, `fa`), `questions[]` (`q`, `options[]`, `correct`, `explain_fa`), `level`, `week`, `reads`, `lastScore`, `lastRead` |
| `course-<lang>/scores/w<n>` | collection | `week`, `listening`, `reading`, `writing`, `speaking`, `grammar`, `vocab`, `updated` |
| `course-<lang>/days/<YYYY-MM-DD>` | collection | `date`, `done` (step id → timestamp), `skip` (optional, step id → timestamp: task moved back to «to do» although the app would tick it), `updated` |
| `course-<lang>/lessons/w<week>-d<part>` | collection | grammar lesson: `week`, `part`, `level`, `text`, `created` |
| `course-<lang>/lessons/p<week>-d<day>` | collection | shadowing text: `kind` (`pron`), `week`, `part`, `level`, `title`, `focus_fa`, `sentences[]` (`sv`, `fa`, `tip_fa`), `said[]` (indices of sentences marked «تکرار کردم»), `created` |
| `course-<lang>/verbs/<cardId>` | collection | `verb` (bool), `card`, `inf`, `fa`, `created`; once opened `table` (`group`, `note_fa`, `forms[]` with `key`, `form`, `example`, `example_fa`), `updated` |
| `course-<lang>/exercises/<id>` | collection | one exercise: `day` (YYYY-MM-DD of the course day), `set` (batch id), `origin` (`auto`, `day`, `similar`, `legacy`), `parent` (exercise it was made from) or `parentSet`, `topic`, `kind` (`translate`, `translate_back`, `fill`, `rewrite`), `cat`, `focus_fa`, `instruction_fa`, `prompt`, `answer`, `alt[]`, `gap_fa`, `hint_fa`, `attempts[]` (`given`, `ok`, `correct`, `feedback_fa`, `at`; last 10), `status` (`new`, `wrong`, `done`), `draft`, `created`, `tried` |
| `course-<lang>/drills/current` | collection | the old single drill; on first load its items are copied into `exercises` (ids `lg-<t0>-<i>`, `origin: legacy`, `transform` read as `rewrite`) and it is set to `{items: [], migrated: true}` |

Timestamps are milliseconds since the epoch. The model maps directly to relational tables for version 2: `learners`, `courses`, `error_categories`, `error_examples`, `cards`, `sessions`, `weekly_scores`.

## AI prompts

All prompts are in the script, in functions named `*Prompt`. Each one tells Claude the learner's level and native language, the course week and topic where relevant, and the exact JSON shape to return.

| Prompt | Model tier | Output |
|---|---|---|
| `analysisPrompt` | default | topic, Persian summary, level estimate, strengths, focus points, categorised errors, new words (plus a corrected text for writing) |
| `dayExercisePrompt` | default | 24 exercises on the day's lesson, from easy to harder, with the learner's words, three items on the day's everyday phrases and four items on recurring errors, in the chosen kinds |
| `similarPrompt` | default | new exercises with the same kind, grammar point and difficulty as the given ones |
| `gradePrompt` | quick | correct/incorrect, Persian feedback and a corrected answer per item |
| `readingPrompt` | default | levelled text, glossary of 10-15 words, 8 multiple-choice questions |
| `cardGenPrompt` | quick | 20 words with Persian meanings and examples |
| `writingTaskPrompt` | default | task, target length, useful phrases |
| `roleplayRules` | quick | standing instructions for the role-play partner |
| `rpScenarioPrompt` | default | a new role-play scenario from the learner's place or topic, or Claude's own idea |

The analysis prompt only looks at the learner's own sentences and is told not to invent errors. Every analysis is shown for review before it is saved.

### ChatGPT standing instruction

The app includes this instruction for a ChatGPT project used for voice conversation, per course and per interface language (`GPT_PROMPTS` in Persian, `GPT_PROMPTS_EN` in English). In short: speak only simple Swedish (or English in the English course), even when the learner switches to Persian or English (then say the meant sentence in simple Swedish and ask the learner to repeat it), ask one question per turn, never correct mid-conversation, and when the learner says «گزارش», return a report with the date, topic, duration, the learner's sentences exactly as heard, an error table, unknown words, strengths and focus points, and a CEFR estimate.

Each day the app also builds a **session start message** to send first in a new ChatGPT chat: the course week and day, today's topic, this week's grammar, today's lesson topic and example sentences, the words reviewed so far (the partner should stay within them and add at most three new ones), the learner's top recurring errors, and a 15-minute plan (warm-up, questions that force today's grammar, a short role-play). It is shown in the conversation step and on the Conversation page.

## Using the app

1. Open the artifact in claude.ai (browser or the Claude mobile app). The first visit shows the step-by-step setup wizard (course, level, schedule, display and voice, review).
2. **Vocabulary:** add the starter deck, then review daily.
3. **Conversation:** copy the standing instruction into a ChatGPT project. After each conversation, paste the report and save the analysis.
4. **Practice:** do the day practice; open exercises wait in «همه تمرین‌ها» for another try; add reading and writing during the week.
5. **Weekly test day:** open the weekly scores from the score task and enter them.
6. Export a JSON backup now and then from the Settings tab.

The first AI action asks for permission to let the page use Claude. AI calls count against the viewer's own Claude usage.

## Backup format

**Save to file** (ذخیره تنظیمات در فایل, in Settings) writes the whole store of the learner, every course and every collection, as one file. **Restore from file** (بازیابی تنظیمات از فایل) asks for confirmation, empties the store and writes the file back, so the store ends up exactly as it was when the file was made. **Start over** (شروع دوباره) asks for a typed confirmation and empties the store; the app then shows the setup page. Restore is also offered on the setup page.

```json
{
  "format": "language-notebook-backup",
  "version": 2,
  "exportedAt": "2026-11-05T09:00:00.000Z",
  "counts": { "profile": 1, "course-sv": 1, "course-sv/cards": 312 },
  "docs": {
    "profile": { "activeCourse": "sv", "nativeLang": "fa", "tts": { "source": "cloud", "rate": 1 } },
    "course-sv": { "lang": "sv", "level": "A1", "targetLevel": "A2", "weeks": 8, "startDate": "2026-11-03", "leitner": { "boxes": [ { "n": 1, "u": "d" } ], "newPerDay": 20 } },
    "course-sv/cards/<id>": { "front": "snäll", "back": "مهربان", "lbox": 3, "examples": [ { "sv": "...", "fa": "..." } ] },
    "course-sv/days/2026-11-04": { "date": "2026-11-04", "done": { "grammar": 1793833850000 } },
    "course-sv/audio/<key>": { "text": "snäll", "mime": "audio/mpeg", "b64": "..." }
  }
}
```

Keys are paths relative to `data/users/<id>`. Collections covered: `errors`, `cards`, `sessions`, `readings`, `scores`, `days`, `lessons`, `verbs`, `drills`, `exercises`, `lookups`, `audio` (the list is `Backup.SUBS` in `index.html`; a new collection must be added there). Restore accepts only these paths, so a file can never write elsewhere. Collections over 1000 documents are read in pages on their timestamp field. The order is: delete everything, write course data, write the course documents, write the profile last, so the app leaves the setup page only when everything is back. Busy-store errors are retried with backoff. Files from the first export format (`version: 1`) can still be restored.

## Setup page

An empty store (first visit, or after **Start over**) shows a setup page instead of the tabs. Since 1.23.0 it is a step-by-step wizard (`setupView()`, steps in `SETUP_STEPS`), one question group per step with «بعدی» and «قبلی», a progress bar and the title «قدم n از ۵: …»: 1. **دوره**: course name (the language to learn, Swedish or English; the native/interface language too while English is on), plus restore from a backup file; 2. **سطح**: current and target level; 3. **زمان‌بندی**: course length in weeks (1-52), start date and task volume (`volume`); 4. **نمایش و صدا**: plan view (rope or calendar), voice order and reading speed; 5. **مرور و شروع**: a summary with «تغییر» for each group and «شروع یادگیری». Each step is checked before moving on (`setupCheck()`), and nothing is saved until the last step: `setupSave()` writes `course-<lang>` first (`lang`, `level`, `targetLevel`, `weeks`, `startDate`, `volume`) and `profile` last (`activeCourse`, `nativeLang`, `uiLang`, `planView`, `tts`). A write the store refuses (`invalid_argument`, for example an account from outside the owner's organization, which may only view) shows its own note instead of the general «ذخیره نشد». Everything can be changed later in Settings. When the course is longer than the built-in plan, the extra weeks have no new plan and are used for review.

## Limitations

- **claude.ai accounts are for adults (18+).** Version 1 therefore serves the adult learner only; the teenage learner joins in version 2.
- **Pronunciation is not really assessed.** Voice transcripts normalise speech, so most pronunciation errors never reach the analysis. Recording yourself and comparing with native audio is still needed.
- **Conversation is text-only inside the app.** Voice conversation stays in ChatGPT until version 2.
- **AI grading is not an exam.** For an external check of the level, use an official assessment such as the SFI national tests or Swedex.
- **The database has limits** (about 25,000 documents per artifact). One learner's course is far below that.

## Roadmap

### Version 2: standalone app
- ASP.NET Core Minimal API, PostgreSQL (EF Core), PWA front end installable on phones, hosted in the cloud.
- Learner profiles with their own language (Swedish, English), and a read-only parent or teacher view.
- Sign-in independent of claude.ai (for example Google).
- Model-agnostic AI layer (`Microsoft.Extensions.AI`), with Claude as the default and a different model per task where it saves money.
- In-app voice conversation (speech-to-text, LLM, text-to-speech), with transcripts analysed automatically.
- Content filtering suited to teenage learners.
- Import of the version 1 JSON export.

### Later
- An MCP server so Claude and ChatGPT can read and update progress directly.
- Pronunciation assessment, if a service with good Swedish support fits the budget.
- A product version for Persian speakers learning Swedish or English.

## Development

There is nothing to build. Edit `index.html` and republish it to the same artifact URL to keep the data. The page only works inside claude.ai, because it depends on the artifact runtime (`window.claude.use(...)`); opened elsewhere it shows a sign-in message.

Code map: `index.html` is split into `#region KEY — description` / `#endregion KEY` sections, and `docs/CODEMAP.md` maps them (line ranges, top-level names, where each kind of change goes). After any change to `index.html`, run `node scripts/codemap.mjs` and commit the updated map with it; `node scripts/codemap.mjs --check` fails on broken markers or a stale map, and the `codemap` GitHub workflow runs it on every push.

Tests: `npm install` once, then `npm test`. `tests/backup.test.mjs` runs the backup module (between `BACKUP-BEGIN` and `BACKUP-END` in `index.html`) against an in-memory store (`tests/fake-db.mjs`); `tests/app.test.mjs` loads the whole page in jsdom and goes through setup, save to file, restore, cancel, a wrong file, start over, restore from the setup page, an English course and switching courses. `tests/ui-en.test.mjs` opens every view in the English interface (both courses) with the store from `tests/fixture.mjs` and fails on Persian text or a missing translation. `tests/exercises.test.mjs` covers the move of the old drill into exercises, today's set made by itself, checking and keeping answers, and making similar exercises. Run them before publishing a change that touches data.

Conventions:
- UI text is Persian and right-to-left by default, or English and left-to-right; every UI text goes through `tx()`. Target-language text carries `lang` of the course (`TL()`) and is set left-to-right in a serif face.
- Colours are theme tokens with light and dark values.
- Database writes are awaited one at a time and never happen during rendering.
