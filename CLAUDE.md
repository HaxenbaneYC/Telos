# Telos

A personal training and nutrition app, one user. Not a product, not a startup. Keep it that way.

Notes about the owner (who he is, how he wants to be talked to, body goals, health items) are kept
privately, not in this public repo. Style that matters here: direct, short, no fluff; explain a change
in one line; he is not a developer; pushback over agreement.

---

## The plan this app runs on

**From 6 Dec 2026 the plan is his coach's (Y2Fitness).** He sent two PDFs (workout and nutrition, 6 Dec); the app
follows them as written. The nutrition plan is dated 6–19 Dec; until the next one arrives the same plan carries on
(`PLAN_FROM`, `PLAN_TO` in `js-data.js`). The own plan (22 Nov – 5 Dec, Re-entry, 2,350 kcal) stays in `PHASES` for
the history only.

**Training** is the coach's split on a seven-day **rotation**: Upper (heavy), Lower (heavy), Rest, Push, Pull, Legs
(volume), Rest. His words were "upper lower rest, push pull rest"; Legs is the coach's fifth day, so it is in.
`SESSIONS` holds each exercise as [name, working sets, reps, rest, RIR, warm-up sets, main lift]; Train shows sets ×
reps, the RIR, the warm-ups and the rest. The rotation starts on Upper on 6 Dec and follows what was **done**, not
the calendar (`rotState()`): a skipped day keeps the same session owed; doing a different one leaves the owed one
owed. There is one Rest chip; it logs whichever rest is due (`restFrom()`). Day arrows on Train (`TDAY`) step back to
6 Dec so a forgotten session, bike tick or activity can be logged on its day. `S.sess[date]` = index 0–6 (before 6 Dec
the indices meant the old plan and are not read). **Cardio** (coach, 8 Dec): at least 4 times a week, treadmill incline 10, speed 4, 30 min.
A tick on Train (`S.ticks[day+"-d"].cardio`) with "N of 4 this week" (Mon–Sun). The daily 3 km bike tick stays, it is his. `tests/rotation.js`, `tests/train-past.js`.

**Meals are the coach's, fixed and dated (`PLANS` in `js-data.js`)**, weighed raw, the same every day. A day eats the
latest plan that has started (`planVer(d)`, `mealsOn(d)`, `itemsOn(d, id)`), so old days keep their meals.
- **6–7 Dec, first sheet, five meals:** Breakfast 4 eggs, 80 g sourdough, 20 g nuts, 250 ml semi-skimmed milk; Meals 2
  and 3 160 g protein, 100 g rice, 50 g veg; Snack 30 g whey; Meal 5 160 g protein, 80 g rice, 10 g nuts, 50 g veg.
  2,540 kcal · P 202.
- **From 8 Dec, second sheet (TEAM22, 7 Dec), four meals:** Meal 1 4 eggs, 100 g brown toast, 20 g almonds, 200 ml
  skimmed milk for coffee. Meal 2 200 g protein + 80 g rice / 80 g pasta / 300 g potato. Meal 3 the shake: 200 g
  banana, 30 g whey, 200 ml skimmed milk, 20 g almonds. Meal 4 as Meal 2 plus 125 g veg. Target = the meals as written,
  **2,295 kcal · P 188** (`PLANPH`). The sheet's header says 2,435 / P 192, carried over from the first sheet; the meals
  do not add up to it. He was told; if the coach confirms the header, change it here.

**His swaps** (coach's rules): any protein at the same raw weight (`PRO`), any unsalted nuts at the same weight
(`NUTS`), breakfast bread: 100 g brown toast (~4 slices) = 80 g sourdough = 60 g oats, about 41 g carbs; carbs in Meals
2 and 4 as the sheet lists. A swap is picked on the meal card (`S.swap[date][key]`, keys bread, nut, m2p..m5p,
m2c..m5c; `normalizeState` whitelists them) and holds from that day on (`swapOn()`), across plans. Milk is a food
(`msk`, `mss`) shown in ml (`ML`). From 6 Dec there is no coach trim and no carry-over: an overshoot just shows.
Food tab: how to cook it, the coach's rules (incl. no cheat meals until he schedules one), the swaps, supplements and
water, then a 7-day shopping list from the plan. Checklist adds 4 L water and supplements (omega 3, multivitamin,
creatine), the coach's.
Raw values fixed Dec 2026: chicken breast was carrying cooked numbers (165 kcal); now USDA raw (120, 22.5 P).

Food rule (the coach's): grilled, boiled or baked, never fried; no oil or butter, cooking spray; hot sauce,
low-calorie sauces and stevia fine; 2 diet colas a day at most; little salt; tuna 3 times a week at most.

---

## The app

The shipped file is still one self-contained `coach.html`: markup, styles, script
and the food table in a single file, no framework, no dependencies except the
Google Fonts link. Open it in a browser and it runs.

It is now **built from `src/`** so it stays editable:

```
python3 build.py             # coach.html          (live: no sample data, key telos_v3)
python3 build.py --preview   # coach-preview.html  (sample data, key telos_mock2)
```

Edit `src/*`, never the generated HTML. `build.py` concatenates `head.html`
(CSS, markup, state), `js-data.js` (meal engine, recipes, plan data),
`js-today.js`, `js-search.js`, `js-tabs.js`, `js-init.js`, and embeds
`data/foods.tsv` in a `<script type="text/plain" id="foodsDB">` block. Vanilla
ES5 `var` JS throughout. `PREVIEW` at the top of the script switches the
storage key and the seeding.

Published as a private Claude artifact (the live build, titled "Telos Redesign").
To redeploy, publish the built file to the same artifact URL.

**Logging starts today only.** The live build has no sample data: food and
training are empty until he logs them.

### The phone app

`python3 build.py` also writes `docs/index.html` and `docs/sw.js`: the same app as a complete page with a
manifest, icons (`tools/make-icons.py`) and an offline service worker. Serve `docs/` over https (GitHub
Pages from main /docs, or any static host) and "Add to Home Screen" gives a full-screen app that opens
without signal. Data stays in that phone's browser storage; the install is a separate copy from the Claude
artifact, so logs do not carry over. Describe and Label need Claude, so they are hidden in the installed
app. A new build changes the service worker's version; the app picks it up on the next online open.
Icon and manifest URLs carry `?v=<hash of the icons>` (build.py) and the service worker never serves them, so
"Add to Home Screen" always gets the current logo; iOS only takes the icon from Safari, with signal.
Live at **https://haxenbaneyc.github.io/Telos/** (capital T: the path is case-sensitive; GitHub Pages, main /docs,
repo is public). A push to main redeploys it in about a minute. Pages publishes only `docs/`.

### Launch safety (installed app)

A cold start must paint at once. Google Fonts load from a script, never a render-blocking `<link>`: a stalled
request used to leave the screen black. The service worker serves the saved page first and fetches the new one (no HTTP cache). The page
checks for a new version on open and on every return to the app; when the new service worker takes over it reloads
at once (or, with a sheet open, when the app is next left), so an update shows on one open. If the app has not started after 6 s, a plain screen shows the error
and a "Reload the app" button that clears the saved app files; the log (localStorage) is never touched.
On iOS the installed app has its own storage: deleting the home-screen icon deletes the log.

### Data

Everything lives in `localStorage` under `telos_v3` (the 22 Nov restart; v2 holds the first attempt and is left
alone, v1 held test entries and is erased on first open; bump the number to start everyone fresh). Weekly photos are
resized to <=440 px JPEG on the client. Every read and write is wrapped in try/catch; the app must render with storage empty.

**Cloud backup (phone app only, his call, Nov 2026).** He lost logs to the restart and to deleting and re-adding the
icon, and asked for automatic sync, private on GitHub. `src/js-sync.js`: the whole log goes to `telos.json` in his
private repo **HaxenbaneYC/telos-data** through the GitHub contents API, with a fine-grained token for that repo only
(Contents: read and write), kept on the phone under `telos_sync` (never in the log). `save()` stamps `telos_sync_at`
(always later than the last copy taken) and pushes 4 s later; each push is a commit, so git history holds every
version. Every sync reads first and **newer wins**; a phone with nothing logged, or one being set up again, takes the
copy online. Re-read on open, on return to the app and on `online`; a waiting push goes out when the app is left.
Status is a "Cloud backup" row on Today (Off / Backed up hh:mm / Not backed up). Off inside Claude and in the preview.
`navigator.storage.persist()` is asked for. A domain would not help: storage is per web address, a new one starts empty.
`tests/sync.js` mocks GitHub. Nothing else is uploaded.

**Claude reads his logs from the backup.** Before advising him on food, training, weight or progress, read the
latest `telos.json` from **HaxenbaneYC/telos-data** (attach it to the session, clone it, `.state` holds the log in the
same shape as `S`; `.at` is when it was saved). Say how fresh it is: if the backup is days old while he says he has
been logging, the backup on his phone has stopped (Cloud backup row on Today). Never copy anything from it into this
public repo.

Besides the backup, the only things that leave the device are a lookup he triggers himself. Inside the Claude artifact that is
Describe and Label through the `sample` capability (consent per call). In the installed phone app there is no
Claude to ask, so Describe and Label call api.anthropic.com directly with his own API key, kept in this phone's
storage under `telos_apikey` (never in the log, never in the repo). Photos are shrunk to 1600 px, sent once and
never stored. Without a key the two tabs show a "Turn on lookups" card; the free web lookup below needs no key.

### Structure

Four tabs, in this order: **Today, Train, Food, Trend.** Today and Train come
first on purpose; Trend is last.

- **Today** - summary card with the one-sentence finding, 13-week strip, the
  next meal as an open card (everything else is a row), a folded "Eaten" group,
  off-plan food, a three-item checklist (protein, steps, trained; no supplements list, he asked
  for it gone), and a mini sticky calorie/macro bar that
  slides in on scroll. Meals open in a bottom sheet. Every change has an undo toast.
- **Train** - the session from the rotation for the day picked with the arrows (today by default), a
  7-day "Next 7 days" list from today, the daily 3 km bike tick, notes on RIR, warm-ups and rest.
- **Food** - how to cook it, the coach's rules, the swaps, supplements and water, then a shopping list for the
  next seven days (`renderShop()`: every meal with that day's swaps, weights before cooking, rounded up; ticks are
  for the trip and not saved).
- **Other activity** (bottom of the Train tab's top block) - a run, bike, scooter or walk with km and/or minutes,
  for the day picked on Train (`S.acts[date]`, list of `{t, km, min}`). Counted in distance only, never in calories; the daily 3 km tick stays separate.
- **Trend** - weight (chart fitted to the data), measurements and taper gap,
  photos, weekly analysis, phases. The weigh-in is a morning log here, not on Today; its arrows
  pick the day, so a missed weight or sleep can be filled in back to the start (`tests/morning-past.js`).

### Other days

The Today screen can show any day since the start: arrows step a day, the date opens a "Days" list
(calories against target for each day, a 7-day average). `DAY` is the day being viewed; every meal,
off-plan and checklist control works on it, so a past day can be reviewed, filled in, corrected or
cleared ("Clear this day's food", with undo). The plan, target and carry-over are computed for that
day's phase. No coach trimming on past days; an overshoot yesterday still lowers today's target.
Training and the trend view stay on today (weight and sleep have their own day arrows on Trend). `tests/day-history.js` covers it.

### Meals, partial meals, skipped meals

Each plan in `PLANS` holds its slots [id, time, name] and what is in each (see the plan above).
`mealOn(d, id)` builds a meal for a day with that day's swaps; `planOn(d)` caches the day (`FREE`, cleared on a swap).
`PIECE` counts eggs and toast slices.

Items in a meal are toggles. Tap what you did not eat: the meal's numbers drop.
Untick **every** item and the card offers "Skip <meal>", which marks it skipped
(`S.skipped`, with undo). On an already-eaten meal, unticking items in the sheet
edits what counts, and unticking the last one returns the meal to not eaten.
"Undo eaten" restores the whole meal. Eaten meals are frozen in snapshots
(`S.snap[date][mealId]`) so later coaching never rewrites history.

### Off-plan food

Add from the sheet by four routes: **Search** (7,831 USDA foods, offline, per
100 g, with portions and ml via density), **Describe** (type what and how much;
Claude estimates), **Label** (photo of the nutrition panel; Claude reads it),
**Numbers** (type kcal and macros). Off-plan rows can be removed with undo.

Restaurant and brand items are not in the USDA table, so there is a **free web lookup**: when search finds
nothing useful, "Look it up on the web" opens a web search in a new tab, he copies the line with the numbers, and
the Numbers tab has a paste box (and a "Paste from clipboard" button) whose parser (`parseNutrition`) fills
calories, protein, fat and carbs, reading "25 g protein, 22 g fat" and "Protein 25 g  Fat 22 g" alike and
skipping saturated fat and sugars. Entries from it are marked "web". The **paid lookup** (phone app, own key)
calls Sonnet 5.5 with the web search tool (a few cents per lookup) for Describe, and reads a label photo for
Label; a paused turn is continued, and an account with web search off falls back to an estimate and says so.
Tests: `tests/paste-numbers.js`, `tests/api-lookup.js` (mock API). The
USDA table is built by `data/build-foods.py` from his nutrition database.

### Before the coach (22 Nov – 5 Dec)

The own plan solved portions against phase targets, trimmed the rest of the day when off-plan food pushed it over
and carried a remainder to tomorrow. That engine (`MENU` dinners cooked for two, `reconcile`, the trim) was removed
when the coach's fixed plan arrived; it is in git history. Eaten meals from those days live on in their snapshots.

### Stored data is untrusted

`normalizeState()` runs on load and coerces every key into the shape the code reads, dropping anything
that does not fit (wrong types, odd keys, bad photos). Add a key to `S` and you add it there. Other tabs
that save are picked up through the `storage` event; past midnight the page reloads so "today" is today.

### Recipes

None: the coach's meals need no method beyond his rules (Food tab). The old dinners and library are in git history.

---

## Design

Redesigned as a **phone-first personal app** (Oct 2026). He approved the glass
look "if implemented right". The skills installed for design (impeccable,
design-taste-frontend, ui-ux-pro-max) were explicitly allowed to override the
earlier look; the identity below stayed.

### Identity that stays

| Token  | Hex       | Use                                      |
|--------|-----------|------------------------------------------|
| Basalt | `#0A0C0B` | Page ground                              |
| Teal   | `#2A9D8A` | Primary accent, active state, good       |
| Bronze | `#B08455` | Secondary accent, times, caution         |
| Chalk  | `#D8D2C4` | The mark on teal                         |
| Red    | `#FF5C45` | **Over target. Nothing else, ever.**     |

Red is used only for a macro or calorie figure going past its number. It is
not used on Trend or Food at all (teal good, bronze caution, ink stop).
Dark-first with a light theme; tokens declared for `:root`, the dark media
query guarded by `:root:not([data-theme="light"])`, and `[data-theme="dark"]`.

### Type

IBM Plex Sans for labels and prose (sentence case). IBM Plex Mono for figures
only. Keep text large; he asked for bigger text already.

### Glass and motion

Glass on the chrome (header, nav) and the summary card over a soft wash. Solid
under data: sheets and cards stay opaque so numbers are legible. Motion is
feedback (number tweens, FLIP row moves, sheet slide) and respects
`prefers-reduced-motion`.

### Phone rules

Targets of 44 px and up, no horizontal scroll from 320 to 430 px, "Ate it"
visible on the first screen down to 360x740, keyboard-aware sheets
(visualViewport). Real-device keyboard behaviour is still unverified.

---

## The logo

The **tau**, the Greek first letter of *telos*: a bar whose right end turns down where the path arrives,
the end a thing is aimed at. Replaced the tapered-stem mark (now in `brand/previous/`) in Oct 2026. Full kit
in `brand/`: lockups (horizontal, stacked), symbol, wordmark, one-colour versions, a small-size cut,
favicon set and a one-page guide (`brand/TELOS-LOGO-GUIDE.md`). `tools/build-logo-kit.py` regenerates the SVGs from numbers.

Small-size cut (used for the app icon, header mark and favicon), 256 grid:

```
M34 50H146A76 76 0 0 1 222 126V170H178V126A32 32 0 0 0 146 94H34ZM68 88H112V218H68Z
```

Icon and header: basalt `#0A0C0B` tau on a teal `#2A9D8A` tile (5.9:1; chalk on teal is only 2.2:1, so not
that). On dark grounds the symbol is teal with a chalk wordmark; on light, deep teal `#0F6B5E` with basalt.
The inline SVG in `src/head.html` (header mark and data-URI favicon) and `tools/make-icons.py` (PWA icons) hold
the same shape; change all three together. Wordmark in the app header stays live text, IBM Plex Mono, 0.26em, uppercase.

---

## Working rules

- The deliverable is one self-contained HTML file. Edit `src/`, run `build.py`.
  No npm, no framework.
- Vanilla JS, `var`, no transpiling.
- Test before claiming it works. `tests/` has coach-plan, sync, train-past, activity, rotation, morning-past, day-history, paste-numbers, api-lookup, storage-fuzz, injection and mobile-scan
  (Playwright). Render it in a real browser at 320, 360, 390 and 430 px and look at it. Past
  failures all shipped because nobody opened the page.
- Keep it simple. His words: KISS. Don't add features he didn't ask for.

---

## Not done yet

- **The coach's next nutrition plan** after 19 Dec: add a dated entry to `PLANS`, update `PLAN_TO`.
- **The website**: the next phase, not started.
- **Notifications** to remind him to log: deferred.
- Real-device check of the on-screen keyboard in the sheets.
