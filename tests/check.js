// The logic checks: reading ingredient lines, scaling, units, timers, the grocery list, reading recipe pages,
// versions, collections, the plan, exports and opening old or broken saves. Runs in node, no browser. CI runs it.
'use strict';
['data', 'data2', 'parse', 'store', 'kitchen', 'art', 'news'].forEach(function (f) { require('../src/' + f + '.js'); });
var HM = global.HM, P = HM.P, S = HM.S;
var fails = 0, passes = 0;
function ok(cond, what, got) {
  if (cond) { passes++; return; }
  fails++; console.log('FAIL  ' + what + (got !== undefined ? '   got: ' + JSON.stringify(got) : ''));
}
function eq(a, b, what) { ok(JSON.stringify(a) === JSON.stringify(b), what + ' (want ' + JSON.stringify(b) + ')', a); }

// ---------- reading one ingredient line ----------
var g = P.line('2 large cloves garlic, finely minced');
eq([g.q, g.u, g.sz, P.key(g.item), g.note], [2, 'clove', 'large', 'garlic', 'finely minced'], 'garlic line');
var h = P.line('1 1/2 cups all-purpose flour');
eq([h.q, h.u], [1.5, 'cup'], 'mixed number');
var r = P.line('2-3 tbsp olive oil');
eq([r.q, r.q2, r.u], [2, 3, 'tbsp'], 'range');
var u = P.line('½ tsp salt');
eq([u.q, u.u], [0.5, 'tsp'], 'fraction glyph');
ok(P.line('Salt and pepper, to taste').q == null, 'no amount stays empty');
ok(P.isGroup('For the sauce:'), 'group heading');
eq(P.fmtNum(0.25), '¼', 'quarter glyph');
eq(P.fmtNum(1.5), '1½', 'one and a half');

// ---------- scaling and units ----------
var oil = P.line('2 tbsp olive oil');
ok(/¼ cup/.test(P.lineText(oil, 2, 'us')), 'doubling 2 tbsp is ¼ cup', P.lineText(oil, 2, 'us'));
ok(/ml/.test(P.lineText(P.line('1 cup milk'), 1, 'metric')), 'cup of milk in ml', P.lineText(P.line('1 cup milk'), 1, 'metric'));
ok(/g/.test(P.lineText(P.line('1 cup all-purpose flour'), 1, 'metric')), 'flour by weight', P.lineText(P.line('1 cup all-purpose flour'), 1, 'metric'));
ok(/tsp/.test(P.lineText(P.line('1 tsp salt'), 1, 'metric')), 'small amounts stay in spoons');
eq(P.fToC(425), 220, '425F');
eq(P.cToF(180), 355, '180C');

// ---------- timers in steps ----------
var t = P.timers('Simmer for 8-10 minutes, then rest 1 hour 30 minutes.');
eq(t.map(function (x) { return x.sec; }), [600, 5400], 'timers (ranges use the high end)');
var th = P.timers('Bake for half an hour.');
eq(th.length && th[0].sec, 1800, 'half an hour');
ok(/data-act="timer"/.test(P.stepHTML('Cook for 5 minutes.', [], 1, 'us', 't1')), 'step has a timer button');
ok(/220/.test(P.stepHTML('Heat the oven to 425°F.', [], 1, 'metric', 't')), 'step shows Celsius too');

// ---------- the grocery list ----------
var amts = [];
P.addAmount(amts, P.line('2 tbsp olive oil'), 1);
P.addAmount(amts, P.line('1/4 cup olive oil'), 1);
eq(P.amountText(amts, 'olive oil', 'us'), '6 tbsp', '2 tbsp + ¼ cup');
eq(P.aisle('chicken stock'), 'Pantry', 'stock aisle');
eq(P.aisle('fresh parsley'), 'Produce', 'parsley aisle');
eq(P.aisle('bone-in chicken thighs'), 'Meat & Fish', 'chicken aisle');
eq(P.aisle('frozen peas'), 'Frozen', 'frozen aisle');
ok(JSON.stringify(P.allergens([P.line('1 cup milk'), P.line('2 eggs')])).indexOf('Dairy') >= 0, 'milk is dairy');
ok(JSON.stringify(P.allergens([P.line('1 cup coconut milk')])).indexOf('Dairy') < 0, 'coconut milk is not dairy');

// ---------- a recipe from text ----------
var txt = P.text('Weeknight Dal\nServes 4\nPrep 10 min\nCook 30 minutes\n\nIngredients\n1 cup red lentils\n1 onion, chopped\n2 cloves garlic\n\nMethod\n1. Fry the onion and garlic for 5 minutes.\n2. Add the lentils and 3 cups water; simmer 20 minutes.');
eq(txt.title, 'Weeknight Dal', 'text title');
eq([txt.ings.length, txt.steps.length, txt.serves], [3, 2, 4], 'text counts');

// ---------- a recipe from a web page ----------
var ld = '<html><head><title>x</title><script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': [
  { '@type': 'WebPage', name: 'page' },
  { '@type': 'Recipe', name: 'Lemon Bars &amp; More', recipeYield: '12 bars', prepTime: 'PT20M', cookTime: 'PT1H5M',
    recipeIngredient: ['1 cup butter', '2 cups flour', '4 eggs'], author: { name: 'A Cook' },
    recipeInstructions: [{ '@type': 'HowToSection', name: 'Crust', itemListElement: [{ '@type': 'HowToStep', text: 'Press into the pan.' }] },
      { '@type': 'HowToStep', text: 'Bake for 20 minutes.' }], image: ['/img/bars.jpg'] }] }) + '</script></head><body></body></html>';
var w0 = P.fromHTML(ld, 'https://example.com/bars'), w = w0 && w0.recipe;
ok(w0 && w0.how === 'recipe data', 'read from recipe data', w0 && w0.how);
ok(w && w.title === 'Lemon Bars & More', 'JSON-LD title', w && w.title);
ok(w && w.ings.length === 3, 'JSON-LD ingredients', w && w.ings);
ok(w && w.prep === 20 && w.cook === 65, 'JSON-LD times', w && [w.prep, w.cook]);
ok(w && w.steps.join('\n').indexOf('Bake for 20 minutes') >= 0, 'JSON-LD steps', w && w.steps);
ok(w && /^https:\/\/example.com\/img\/bars.jpg/.test(w.image), 'image made absolute', w && w.image);
var md = '<div itemscope itemtype="http://schema.org/Recipe"><h1 itemprop="name">Plain Rice</h1>' +
  '<li itemprop="recipeIngredient">1 cup rice</li><li itemprop="recipeIngredient">2 cups water</li>' +
  '<div itemprop="recipeInstructions">Boil for 15 minutes.</div></div>';
var m0 = P.fromHTML(md, 'https://example.org/rice'), m = m0 && m0.recipe;
ok(m && m.title === 'Plain Rice' && m.ings.length === 2, 'microdata recipe', m);

// ---------- the kitchen: samples, search, versions ----------
HM.db = S.fresh();
ok(HM.db.recipes.length === 8, 'eight samples', HM.db.recipes.length);
var chick = HM.db.recipes.filter(function (x) { return x.sample === 'chicken' || /Lemon Chicken/.test(x.title); })[0];
ok(!!chick, 'lemon chicken is there');
var found = S.search('with eggs, pecorino, guanciale');
ok(found.length && /Carbonara/.test(found[0].title), 'ingredient search finds carbonara', found.map(function (x) { return x.title; }));
var warm = S.search('warming winter broth');
ok(warm.length && /Soup/.test(warm[0].title), 'feeling search finds soup', warm.map(function (x) { return x.title; }));
eq(S.search('zzzzqqq').length, 0, 'nonsense finds nothing');

var lines = chick.ings.map(function (i) { return i.raw || P.lineText(i, 1, 'us'); });
var before = chick.vers.length;
ok(S.edit(chick, { title: chick.title, summary: chick.summary, prep: chick.prep, cook: chick.cook, serves: chick.serves, tags: chick.tags,
  course: chick.course, cuisine: chick.cuisine, ings: lines.concat(['1 tsp smoked paprika']) }) === true, 'edit makes a version');
eq(chick.vers.length, before + 1, 'version count');
ok(S.edit(chick, { title: chick.title, summary: chick.summary, prep: chick.prep, cook: chick.cook, serves: chick.serves, tags: chick.tags,
  course: chick.course, cuisine: chick.cuisine }) === false, 'saving with no change makes no version');
S.revert(chick, 1);
ok(!chick.ings.some(function (i) { return /paprika/.test(i.item); }), 'going back removes the paprika');
eq(chick.vers.length, before + 2, 'going back is a new version');
var mine = S.fork(chick);
ok(mine.forkOf === chick.id && /my version/.test(mine.title), 'my own version');
var dif = P.diff(['a', 'b', 'c'], ['a', 'c', 'd']);
ok(dif.some(function (d) { return d.t === '-' || d.op === '-' || d.del; }), 'diff shows a removal', dif);

// ---------- notes, journal, collections ----------
S.note(chick, chick.ings[0].id, 'Use thighs, not breasts');
ok(chick.notes[chick.ings[0].id], 'note kept on its line');
S.cooked(chick, { stars: 4, text: 'Good', day: S.day() });
ok(chick.journal.length === 1, 'journal entry');
var quick = HM.db.cols.filter(function (c) { return /Quick/.test(c.name); })[0];
ok(quick && S.inCol(quick).every(function (x) { return S.total(x) <= 30; }), 'quick collection is all quick');
var veg = HM.db.cols.filter(function (c) { return /Vegetarian/.test(c.name); })[0];
ok(veg && S.inCol(veg).every(function (x) { return S.diet(x).indexOf('Vegetarian') >= 0; }), 'vegetarian collection');
ok(S.inCol(veg).indexOf(chick) < 0, 'chicken is not vegetarian');

// ---------- grocery and plan ----------
HM.db.groc = [];
S.toGrocery(chick, 1);
ok(HM.db.groc.length > 3, 'groceries added', HM.db.groc.length);
ok(!HM.db.groc.some(function (it) { return /^salt$|kosher salt/.test(it.name); }), 'staples left off');
S.grocAdd('2 lemons');
ok(S.grocAisles().length > 1, 'list split by aisle');
var day = S.weekStart();
var e = S.planAdd(day, 'Dinner', chick.id, 6);
ok(e && S.planDay(day).length === 1, 'meal planned');

// ---------- exports and opening them again ----------
var back = S.backup({});
var keep = HM.db;
HM.db = S.fresh(); HM.db.recipes = [];
var got = S.importJSON(back);
ok(got.how === 'backup' && got.recipes === keep.recipes.length, 'backup opens again', got);
var sch = JSON.stringify(S.schema(chick));
HM.db.recipes = [];
var got2 = S.importJSON(sch);
ok(got2.recipes === 1 && HM.db.recipes[0].ings.filter(function (i) { return i.group == null; }).length === chick.ings.filter(function (i) { return i.group == null; }).length, 'schema export opens again', got2);
ok(S.markdown(chick).indexOf('# ' + chick.title) === 0, 'markdown export');
var zip = S.zip([{ name: 'a.txt', data: 'hello' }]);
ok(zip && zip.length > 20 && zip[0] === 0x50 && zip[1] === 0x4b, 'zip starts with PK');

// ---------- old and broken saves ----------
eq(S.upgrade(null), null, 'nothing is not a save');
eq(S.upgrade({ hello: 1 }), null, 'junk is not a save');
var old = S.upgrade({ recipes: [{ id: 'r1', title: 'Old', ings: [], steps: [] }, { title: 'broken' }], set: {} });
ok(old && old.recipes.length === 1 && old.recipes[0].vers.length === 1 && old.set.aisles.length === HM.D.aisles.length, 'old save upgraded', old);

// ---------- the kitchen tools ----------
var K = HM.K;
HM.db = S.fresh();
function mk(title, ings, steps, more) { var f = { title: title, ings: ings, steps: steps, serves: 4 }; for (var k in more || {}) f[k] = more[k]; return S.add(S.make(f)); }
var bread = mk('Plain Bread', ['500 g bread flour', '350 g water', '10 g salt', '7 g instant yeast'], ['Mix and knead for 10 minutes.', 'Bake at 450°F for 35 minutes.'], { prep: 20, cook: 35 });
var bk = K.baker(bread, 1);
ok(bk && Math.round(bk.flour) === 500 && Math.round(bk.hydration) === 70, 'baker: 500 g flour, 70% water', bk && [bk.flour, bk.hydration]);
ok(bk && Math.round(bk.rows[2].pct) === 2, 'baker: salt is 2%', bk && bk.rows[2].pct);
eq(K.baker(S.make({ title: 'Salad', ings: ['1 head lettuce'], steps: ['Toss.'] })), null, 'no flour, no baker\'s numbers');
ok(Math.round(K.grams(P.line('2 tbsp butter'), 1)) > 20, 'grams of butter from spoons', K.grams(P.line('2 tbsp butter'), 1));
var stew = mk('Beef Stew', ['2 lb beef chuck, cut into 2-inch pieces', '2 carrots, peeled and sliced', '1 onion, diced', '2 tbsp butter, softened', '1 bay leaf'],
  ['Preheat the oven to 325°F.', 'Sear the beef in batches.', 'Simmer for 2 hours until tender.'], { prep: 30, cook: 150 });
var nu = K.nutrition(stew);
ok(nu.kcal > 200 && nu.protein > 20 && nu.n >= 3, 'nutrition adds up per serving', nu);
var mi = K.mise(stew, 1, 'us');
ok(mi.heat.length === 1 && /325°F/.test(mi.heat[0].text), 'mise: oven first', mi.heat);
ok(mi.cut.some(function (x) { return /^Dice/.test(x.text); }) && mi.cut.some(function (x) { return /into 2-inch pieces/.test(x.text); }), 'mise: cuts', mi.cut);
ok(mi.ready.some(function (x) { return /soften/.test(x.text); }), 'mise: butter out to soften', mi.ready);
ok(/metric|°C/.test(K.mise(stew, 1, 'metric').heat[0].text), 'mise: oven in °C');
var st = K.stepTimes(stew);
ok(st.length === 3 && st[2].wait === 120, 'step times read the timer', st);
var at = S.dateOf(S.day()).getTime() + 18 * 36e5, tl = K.timeline([stew.id, bread.id], at);
var lastEnd = function (rid) { var it = tl.items.filter(function (x) { return x.rid === rid; }).pop(); return it.at + it.mins * 60000; };
ok(lastEnd(stew.id) === at && lastEnd(bread.id) === at, 'timeline: both ready at the same time');
ok(tl.items.every(function (x, n) { return !n || tl.items[n - 1].at <= x.at; }) && tl.first === tl.starts[stew.id], 'timeline in clock order, stew starts first');
ok(K.techFind('Sear the beef, then deglaze the pan and simmer.').length >= 3, 'cooking words found', K.techFind('Sear the beef, then deglaze the pan and simmer.'));
var w = K.techWrap('Sear the <b>beef</b> and sear again.');
ok((w.match(/data-act="tech"/g) || []).length === 1 && w.indexOf('<b>beef</b>') > 0, 'cooking word wrapped once', w);
ok(K.techWrap('<button class="ing">sear</button>').indexOf('data-act="tech"') < 0, 'never inside a button');
ok(K.swapsFor('buttermilk') && K.swapsFor('buttermilk').length, 'swap for buttermilk');
eq(K.swapsFor('a rock'), null, 'no swap for a rock');
var ps = K.panSwap(HM.D.pans[0].id, HM.D.pans[1].id);
ok(ps && ps.f > 0 && ps.same, 'pan swap', ps);
ok(K.doneFor(stew, 'Roast the chicken until cooked through.') && K.doneFor(stew, 'Roast the chicken until cooked through.').f === 165, 'chicken done at 165°F');
eq(K.doneFor(stew, 'Stir in the peas.'), null, 'no done hint without a done word');
var lf = K.leftAdd({ rid: stew.id, serves: 2 });
ok(lf.name === 'Beef Stew' && K.daysLeft(lf) >= 3 && K.leftNow().length === 1, 'leftovers kept', lf);
K.leftDone(lf, 'freezer');
ok(lf.where === 'freezer' && K.daysLeft(lf) > 60, 'moved to the freezer');
K.leftDone(lf, 'eaten');
ok(!K.leftNow().length && K.stats().eaten === 1, 'eaten leftovers counted');
S.pantryAdd('carrots').exp = S.addDays(S.day(), 1);
ok(K.useUp().length && K.useUp()[0].r === stew, 'use it up finds the stew', K.useUp().map(function (x) { return x.r.title; }));
K.priceSet('beef chuck', '6', '1 lb');
var c = K.cost(stew, 1);
ok(Math.abs(c.total - 12) < 0.01 && Math.abs(c.per - 3) < 0.01, 'beef at $6 a pound: $12, $3 a serving', c);
ok(Math.abs(K.cost(stew, 2).total - 24) < 0.01, 'cost doubles with the recipe');
K.priceSet('bread flour', '2', '1 kg');
ok(Math.abs(K.cost(bread, 1).total - 1) < 0.01, 'flour by weight', K.cost(bread, 1));
K.priceSet('bread flour', '', '');
ok(!HM.db.prices['bread flour'], 'empty price removes it');
eq(K.money(3), '$3.00', 'money');
var s0 = K.store(), s2 = K.addStore('Corner shop');
HM.db.set.aisles.reverse();
K.useStore(s0.id);
ok(HM.db.set.store === s0.id && HM.db.set.aisles[0] === HM.D.aisles[0] && s2.aisles[0] === HM.D.aisles[HM.D.aisles.length - 1], 'each shop keeps its own aisle order');
ok(K.delStore(s2.id) && !K.delStore(s0.id), 'last shop cannot go');
S.cooked(stew, { rating: 5, text: '', at: S.now() - 60 * 864e5 });
ok(K.rotate().indexOf(stew) >= 0, 'loved and not made in two months');
var stt = K.stats();
ok(stt.cooks === 1 && stt.recipes === HM.db.recipes.length && stt.most[0] === stew, 'your numbers', stt);
var stew2 = mk('Beef stew', ['2 lb beef chuck', '2 carrots', '1 onion', '1 bay leaf'], ['Cook it all slowly.']);
ok(K.dupes().some(function (d) { return d.a === stew && d.b === stew2 || d.b === stew && d.a === stew2; }), 'duplicate found');
ok(K.similar(stew2).indexOf(stew) >= 0, 'more like this');
S.cooked(stew2, { rating: 3, text: 'fine' });
HM.db.plan.push({ id: 'x', day: S.day(), meal: 'Dinner', rid: stew2.id });
K.merge(stew, stew2);
ok(!S.get(stew2.id) && stew.cooked === 2 && HM.db.plan[HM.db.plan.length - 1].rid === stew.id, 'merged into one');
ok(!K.dupes().length, 'no duplicates left');
var sp = K.speakText(bread, 1, 1, 'us');
ok(/degrees Fahrenheit/.test(sp) && sp.indexOf('<') < 0, 'read aloud text', sp);
var fam = S.make({ title: 'Nana\'s pie', ings: ['1 pie crust'], steps: ['Bake.'], family: { from: 'Nana', story: 'Every Christmas' } });
ok(fam.family && fam.family.from === 'Nana', 'family card kept');
var up = S.upgrade(JSON.parse(JSON.stringify({ recipes: [], set: { aisles: ['Bakery', 'Produce'] } })));
ok(up.left && up.prices && up.set.stores.length === 1 && up.set.stores[0].aisles[0] === 'Bakery', 'old save gets leftovers, prices and a shop', up && up.set);

// ---------- what's new ----------
ok(HM.NEWS && HM.NEWS.id && HM.NEWS.items.length, 'what\'s new card');

console.log(passes + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
