# Hearth & Mise

A recipe box and cooking app for Android, for the owner's own use. Free, no accounts, no AI, nothing paid. Everything
lives on the phone; the only time it goes online is to fetch a recipe page from a link and its photo. Owner: SirBigSad.
Built from their design spec ("Hearth & Mise — Recipe Management & Cooking App Design Specification") and mockups.
The earlier Kotlin version of this repo was deleted at the owner's request and the app was started over in the
Small Town style (plain JavaScript in a WebView).

## How the owner works

- They use a phone, not a computer. Explain things in plain words. No jargon without a one-line explanation.
- Pushing to `main` is the release. GitHub Actions builds the APK and posts it under Releases as `HearthAndMise.apk`
  ("Hearth & Mise build N"). They install from there. A branch builds too (Artifacts on the run) but posts nothing.
- After a push, confirm the Actions run finished and say so. Say plainly what was and was not tested. Only opening the
  app and importing a link have been tried on their phone. Scanning, voice, wave, reading aloud, timer
  notifications, timeline reminders, printing, sharing in, sharing a recipe picture, and Kroger prices and sales are
  untested on a real phone.
- They like depth. When asked for ideas, give a list they can pick from, then build everything they pick.

## Layout

Plain JavaScript (ES5 style) in an Android WebView. No npm, no build step. Every file attaches to one global, `HM`:

```js
(function (HM) { ... })(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
```

Script order (`src/index.html`): data, data2, data3, data4, data5, data6, parse, store, kitchen, learn, kroger, week, shop, plan, cook2, home, guard, art, ui, ui2, ui3, ui4, ui5, ui6, ui7, ui8, cook, edit, news, app.
`tests/check.js` loads data, data2, data3, data4, data5, data6, parse, store, kitchen, learn, kroger, week, guard, art and news in node.

| File | What it holds |
| --- | --- |
| `src/data.js` | `HM.D`: units, counts, densities (cup to grams), aisles and the words that sort food into them, staples, allergens, diets, moods for search, tag groups, the 8 sample recipes |
| `src/parse.js` | `P.cookFrom(prep, cook, total)`: cook time when only prep and total are given (used by every import and the editor's Total box). |
| `src/parse.js` | `HM.P`: reading an ingredient line, amounts and fractions, scaling, US/metric, timers and temperatures in steps, adding amounts for the grocery list, allergens and diets, a recipe from pasted text, a recipe from a web page (JSON-LD, then microdata, then the page's words), the line diff for versions |
| `src/store.js` | `HM.S`: the saved data `HM.db` and everything that changes it: recipes and versions (edit, revert, fork), notes, the cook journal, collections and smart rules, search, pantry, grocery list, meal plan, exports (backup, schema.org JSON, Markdown, Paprika, zip, gzip), opening files, `S.upgrade` for old saves |
| `src/data2.js` | More of `HM.D` for the kitchen tools: cooking words (`techs`), swaps, pans, gas marks, done temperatures, sugar and frying stages, how long leftovers keep, grams per piece, a small food table for nutrition |
| `src/kitchen.js` | `HM.K`, no screen code: grams, nutrition, baker's percentages, getting ready (`mise`), step times and the meal timeline, cooking words and tools in steps (`techWrap`, which runs `gearWrap` first; `gearFind`), swaps, pans and ovens, done temperatures, leftovers, use it up, prices and cost (each price keeps its old ones in `hist`; `K.priceTrend`), shops, not made in a while, your numbers, more like this, duplicates and merging, text to read aloud |
| `src/data3.js` | Teaching content in `HM.D`: the first 10 easy recipes (`D.easy`; data5 adds six more), lessons, step tips, "Something went wrong" fixes, knife cuts, measuring, heat, food safety, the starter kit, the ingredient guide (`D.ingInfo`) |
| `src/data4.js` | `D.taste` (how it tasted: a fix now and one for next time) and `D.looks` (what done looks like: steak, chicken, eggs, pasta, rice, onions and more, each with a drawing recipe) |
| `src/data5.js` | Fewer mistakes, words only: common mistakes by kind of dish (`dishTips`, specific first), steps where order matters (`orderTips`), don't walk away (`watch`), a check before the next step (`checks`), what to take out ahead (`ahead`), waits that surprise (`surprise`), baking problems (`bakeFixes`), what counts as sour for soda (`acidic`), `altitude`, `panKinds`, the oops words (`oops`), swaps that fail in baking (`swapRisk`), `season`, `science`, four more looks (creaming, peaks, caramel, rising) and the six baking lesson recipes (`v2: true`) with lessons 11 to 16. Loads after data3 and data4: it adds to `D.looks`, `D.easy` and `D.lessons` |
| `src/data6.js` | Kitchen equipment (`D.gear`, about 45 tools in `D.gearGroups`): the words that name each in a step (a leading `~` means it only counts after a, the, your, with or using, so "whisk the eggs" is not the tool), a line drawing (SVG paths, 108 x 80), what it is, what it's for, a tip, and what to use instead |
| `src/learn.js` | `HM.L`, beginner help: `L.on()` (`set.beginner`), how hard a recipe is (`L.level`), Before you start, step tips, splitting a step into small parts (`L.split`), While you wait, lessons and their progress, adding each batch of easy recipes to older kitchens once (`L.addEasy`, keys kept in `set.easyKeys`) |
| `src/shop.js` | `HM.SH`: shopping. `readReceipt` (receipt words from the phone's text reader into lines, prices, store savings taken off, total; `ABBR` turns receipt shorthand back into food words; `match` needs every word of a food), `saveReceipt` (prices marked from 'Receipt', pantry, checks, spending), `trip`/`endTrip`, spending weeks and month (`db.spend`, added with `S.spendAdd`), `watch`/`watching`/`watchPlan` (set.watch keys; the plan goes to `Native.watch`, which `Reminders.java` checks once a day at 10:15 with the app closed) |
| `src/plan.js` | `HM.PL`: planning ahead. `reminders(now, days)` (thaw the night before at set.thawAt, more days for big roasts; start dinner at set.dinnerAt minus the recipe's time; sent with `Native.remind` on leaving), `prep(start, days)` (cuts, cooked grains and marinades food by food, `keeps` days, `late` when it won't keep), `clashes(timeline, burners)` (oven heat from `G.ovenTemp`, burners from stovetop steps), `ahead(r)`, `isSide`/`sides(r, n)`, `warn(r)` for `db.people` [{id, name, allergy: [allergen ids], avoid: [words]}] |
| `src/ui7.js` | Planning screens: `planSettings` (Settings), `prepP`, `bigMeal` (on the meal timeline with 2+ dishes), `sidesCard`, `peopleCard`/`planWarn`, `peopleP`, `personSheet` |
| `src/cook2.js` | `HM.C2`: cooking helpers. `combo(ids, at, scales)` builds a temporary recipe of several (steps in timeline order, `sec` = dish, `from` = recipe id, `parts[id]` = that dish's ingredients pre-scaled); it lives in `HM.tmp`, which `S.get` falls back to, and is never saved. `ingsFor(r, step)`; `C.finish` logs a combo on each recipe. `factorFor(ing, "1.5 lb")` / `servesFor` (scale to what you have; grams against cups through `K.grams`). `GOALS` / `makeIt(r, goal)` / `draft(r, goal)` (dairy, gluten, cheap, light: rule tables, steps rewritten, `left` = what still has it; the draft is a fork opened in the editor). `MAKEOVERS` / `makeovers(name)` / `yours(idea, rid, name)` for leftovers |
| `src/home.js` | `HM.HOME`: `widget(now)` (what the home screen widget shows: tonight from the plan, `startBy` with set.dinnerAt, grocery count, up to 2 timers with `end` or paused `left`, leftovers to eat soon; sent with `Native.widget` on leaving and from `C.sync`), `due(now)`/`name(day)`/`status()` for the weekly backup (`Native.autoBackup(name, json, keep)` 6 s after start when due, answers `autobak`; set.autoBak, lastBak, bakWhere, bakErr) |
| `src/ui8.js` | Cooking screens: `comboBtn` (meal timeline), `haveLink`/`haveSheet`/`haveOut`, `makeSheet`, `makeovers` (Leftovers page) / `mkoverSheet`, `ckSide` (Cook Mode's ingredients, shown only sideways at 700px+ wide; the recipe page's `.rcols` two columns use the same media query) |
| `src/ui6.js` | Shopping screens: `trip` (Start shopping, keeps the screen on), `tripEnd` sheet, `receipt` page and `rpickSheet`, `spendP` and `spendSheet`, `watchRow` on the price sheet |
| `src/kroger.js` | `HM.KR`: Kroger prices through Kroger's free developer API. One request at a time (`KR.req`/`KR.answer`), sign-in token, stores near a zip, product search, matching a product to an ingredient (`fit`), turning its size into an amount, saving prices through `K.priceSet`, the daily sale check on what you cook (`checkSales`, kept in `db.sales`, started 4 s after opening), cheaper picks per unit (`cheaper`), and `KR.link` (a product's page on kroger.com, from `productPageURI` or the 13-digit product id; prices keep it as `kid`/`kuri`, sale items as `id`/`uri`; opened with the `openurl` action). Each food's own page is kept in `db.krLinks[key]` (`{id, uri, what, at}`); `KR.pageOf`/`KR.linkOf` look there after a Kroger price, `KR.searchLink` is the fallback search, `KR.linkAll` fills them. `KR.term` builds the search words itself (it drops ripeness, cuts and counting words, turns "zest of 1 orange" into orange, keeps molasses and ground cloves; it does not use `P.key`, whose keys file the saved prices); `KR.terms` lists simpler searches that `KR.search` tries when nothing fits; `KR.fit` takes 0.6 off for AWAY words (cookies, candy) and 0.3 for other forms (juice, powder) unless the food asks for them; `KR.doubt`/`KR.doubts` find saved Kroger prices from a product that does not fit (the `krredo` action looks them up again). The cart: `KR.signInUrl`/`KR.codeFrom`/`KR.gotCode`/`KR.userAuth` sign in to the owner's own Kroger account (authorization code, redirect `KR.REDIRECT` = http://localhost/hearth-kroger, which must be added to the app at developer.kroger.com along with the Cart API); the refresh token is `set.krRefresh`, left out of backups. `Native.krSignIn(url, redirect)` shows Kroger's page in a Dialog WebView and answers through `krsign` with the address it was sent to. `KR.cartAdd` PUTs `cart/add`; `KR.cartPick` is a grocery item's product. Page `krcart` (ui4 `U.krCart`), opened from the grocery total card (Settings, Get all Kroger pages: the `krlinks` page). Rows with `data-kr="<food>"` (recipe ingredients, grocery items, Prices) slide right to open the page: `krDrag`/`krDone`/`A.krOpen` in app.js, 80 px to open |
| `src/week.js` | `HM.W`, no screen code: which recipes are dinner, dinner roulette, filling the week (variety, fresh food used twice, the budget), the weekly budget and spend, the grocery list's total in whole packages, how it tasted last time, which look a step is about, the cooking diary, the year in review. Luck comes from `W.rnd` (tests replace it) |
| `src/guard.js` | `HM.G`, no screen code: `G.on()` (`set.guards`), is it baking or the oven (a Dutch oven is not), the recipe check-up (foods in steps not listed, ingredients never used, no oven temperature, no amount, "divided", baking soda and powder), take out ahead, surprises, do I have enough (pantry `amt`), grams for baking (`G.show`, `set.bakeGrams`), scaling notes, high altitude (`set.alt`, feet), the pan (`set.pan`), read it all first, order, watch and check for a step, the oops notebook (`r.oops` = [{id, step, what, text, at, fixed}]), last time (`G.second`), swap risks |
| `src/art.js` | `HM.Art`: line icons (`icon(name)`), the drawn covers for recipes without a photo, the logo |
| `src/ui.js` | `HM.UI`: every screen and sheet as HTML strings: Library, recipe page, history, Grocery, Plan, Cook tab, Saved, collections, pantry, settings, aisles, How it works |
| `src/ui2.js` | More of `HM.UI`: the screens and sheets for the kitchen tools (Get ready, Meal timeline, Kitchen tools, Pans and ovens, Done temperatures, Cooking words, Swaps, Big timers, Leftovers, Prices, Your numbers, Find duplicates) and the recipe page's new parts (family card, nutrition, cost line, tool chips, more like this) |
| `src/ui3.js` | More of `HM.UI` for beginners and Kroger: Learn to cook, lessons, the guides, ingredient sheets, the starter kit, Something went wrong, level chips, Before you start, step tips, Kroger setup and the price picker |
| `src/ui4.js` | More of `HM.UI`: taste chips and the "last time" card, the done drawings and pages, roulette, the budget bar and Fill the week sheet, the grocery total, Kroger sales and cheaper picks, price history, the diary, the year, and `U.drawCard` (a recipe as a PNG on a canvas) |
| `src/ui5.js` | More of `HM.UI` for fewer mistakes: the "Check before you start" card (`V.gopen`), Read it all first (shown once per recipe per session from Start Cook Mode, `V.readSeen`), the last-time card, scaling and baking notes, ingredient tags (soda, not powder), step warnings and oops reminders, Cook Mode's step timers and "Before you go on" check (`U.gate`), the oops sheet and Mistake notebook, kitchen equipment (`gearSheet`, `gearChips`, the `gearp` page), Cooking/Baking problems (`V.fixtab`), Seasoning, Why it works, Baking right (pan, altitude), swaps with baking risks, the settings section. ui5 replaces ui2's `swapHTML`/`swapList` and ui3's `fixesList`/`fixesSheet`/`fixesP` |
| `src/cook.js` | `HM.COOK`: kitchen timers, Cook Mode (steps, drawer, done card, the check before the next step `c.ask`/`c.asked`), wave and voice commands, dimming, starting a step's timer by itself (`set.autoTimer`), and the one-minute "back to the stove" timer when you leave the app on a watch step (`C.away`/`C.back`) |
| `src/edit.js` | `HM.EDIT`: the add sheet, the edit page with live ingredient preview, import from a link, scanning, the journal sheet, printing (index card, page, cookbook) |
| `src/news.js` | `HM.NEWS`: "New in this build". Give it a new `id` and items in every release; in node it prints the release notes |
| `src/app.js` | `HM.APP`: view state `HM.V`, the Native bridge and its browser stand-ins, answers from the phone (`CB`), saving, navigation and Back, drawing, the `ACT` map of every tap, long presses (`HOLD`), typing (`IN`) |
| `src/style.css` | The design system (see below) |
| `android/` | Thin shell: `MainActivity.java` (the `Native` bridge), `Timers.java` (alarms, countdown and "time's up" notifications), `Reminders.java` (plan reminders, the daily sale check), `HomeWidget.java` (the home screen widget), `Shots.java` (where the camera app writes a photo), manifest, gradle, icon |
| `.github/workflows/build.yml` | Checks, builds and (on main) releases on every push |

## Rules that must hold

1. **Old saves must keep opening.** New fields go in `S.blank()` and `S.upgrade()`. Never rename a saved field.
2. **Nothing is lost.** Every edit that changes a recipe adds a version (`S.edit`); going back is a new version too.
   Notes are kept by line id, so `S.buildIngs`/`S.buildSteps` keep ids for lines that did not change.
3. **No AI, no accounts, no paid features.** Scanning uses the phone's own on-device text reader (ML Kit, bundled).
4. **Keys starting with `_` are never saved** (`A.save` drops them): use them for per-screen scratch like `_hit`.
5. **Keep "How it works" true** (`U.help` in ui.js) when a screen or feature changes.

## The Native bridge (MainActivity.Bridge)

`watch(json {id,secret,loc,store,items:[{name,upc}]})` (daily sale check in Reminders.java), `remind(json [{id,at,title,text}])` (notifications at set times, Reminders.java), `krSignIn(url, redirect)` → cb('krsign', {ok,url}), `widget(json)` (HomeWidget.java draws it; layout res/layout/widget.xml), `takeOpen()` (what a widget tap asked for: plan, groc, timers; cb('opened') when the app was already open), `autoBackup(name, json, keep)` → cb('autobak', {ok, where, why}) (MediaStore Download/Hearth & Mise on Android 10+, the app's own files/Backups before that),
`save(json)` → "ok"/"fail", `load()`, `take(name)` (the answer left for `HM.APP.cb(name)`), `takeShared()`,
`haptic(kind)` (tick, seg, confirm, reject, heavy, lift, alarm), `awake('on'|'off')`, `bars(hex, 'true'|'false')`,
`timers(json [{id,label,end}])`, `wave('on'|'off')` → cb('wave'), `listen('on'|'off')` → cb('heard', text) or
cb('listen','denied'), `fetch(url)` → cb('fetch', {ok, html, url, code, why}), `grab(imageUrl)` → cb('grab', {ok,id,url}),
`pickPhoto('camera'|'gallery', purpose)` → cb('photo', {ok,id,purpose}), `ocr(photoId)` → cb('ocr', {ok,text}),
`photoGet(id)`, `photoPut(id, b64)`, `saveFile(name, mime, b64)` → cb('saved', 'saved'|'cancel'|'fail'),
`openFile()` → cb('file', text), `share(text, subject)`, `print(title, html)`, `openUrl(url)`, `notifAllowed()`,
`askNotif()`, `speak(text)` and `hush()` (the phone's text-to-speech, started on first use),
`shareImage(b64, name)` (a PNG to the share menu, through `Shots` as content://…shots/card.png), `api(json {url, method, headers, body})` → cb('api', {ok, code, text} or {ok:false, why}). `api` only allows
`https://api.kroger.com/`. The Kroger Client ID and Secret live in `set.krId`/`set.krSecret` and are left out of
backups. Kroger has never been tried against the real service (the build machines cannot reach it); only fake
answers in the tests.

`fetch` first asks for the page directly. If the site refuses (401, 403, 429...) or the page has no recipe data, it
loads the page in a hidden 1x1 WebView (`readInBrowser`) like a phone browser would and sends back its HTML once
recipe data appears (or after 12 s), giving up after 25 s with why 'blocked'.

CI also runs `tests/launch.sh` on a virtual Android 14 phone (job `launch`): it installs the APK, opens it and fails
if it crashes; its logs and a screenshot go to the `launch-log` branch. A release needs both build and launch to pass.
The app also writes its own crash report on the phone and shows it, with Share, the next time it opens. Photos live in files/photos/<id>.jpg and the page loads them as `photo/<id>.jpg`. The page is served
from `https://hearth.mise`. Package `com.sirbigsad.hearth`.

The signing keystore `android/release.p12` is committed on purpose (the same one as the owner's other apps), so every
build installs over the last one. Do not replace it.

## Checks before every push

```
for f in src/*.js; do node --check "$f"; done
node tests/check.js     # the logic: parsing, scaling, units, timers, grocery, import, versions, collections, exports, old saves
node tests/shots.js     # Playwright: about 175 screens, and tests/shots/card-full.png (a recipe card) at 390x844, fails on any page error; pictures in tests/shots/
SHOTS_SIZE=360x640 SHOTS_PORT=8773 SHOTS_DIR=tests/shots-small node tests/shots.js
```

Look at the pictures after a screen change. For local pictures with the real fonts, put Fraunces.ttf,
Fraunces-Italic.ttf, PlusJakartaSans.ttf and JetBrainsMono.ttf in `src/fonts/` (ignored by git; CI bundles them).

## Style ("Linen & Espresso", with "Cast Iron" for dark and always in Cook Mode)

- Tokens at the top of `style.css`. Linen `#FAF7F2`, card white, line `#EAE2D6`, ink `#1F1A17`, ember `#C85A32`
  (things you tap), sage `#4A6B53` (good things), amber `#D97706` (timers). Cast iron `#141210` with ember `#E0734B`.
- Fonts: Fraunces for titles and step text in Cook Mode, Plus Jakarta Sans for everything else, JetBrains Mono for
  amounts and times. 17px reading text; Cook Mode controls at least 64px.
- Five tabs: Library, Plan, Cook, Grocery, Saved. Sheets slide up from the bottom. A running timer shows as a pill.
- Wording: plain, short, concrete. Say what will happen.

## Left out on purpose

Cloud sync, accounts, AI or video import, watch apps, voice assistants, QR codes on printed cards, anything paid.

`PHONE-CHECKLIST.md` is the owner's list of things to try on a real phone. Keep it in step when a phone-only feature is added.
