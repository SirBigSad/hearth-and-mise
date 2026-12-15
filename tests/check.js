// The logic checks: reading ingredient lines, scaling, units, timers, the grocery list, reading recipe pages,
// versions, collections, the plan, exports and opening old or broken saves. Runs in node, no browser. CI runs it.
'use strict';
['data', 'parse', 'store', 'art', 'news'].forEach(function (f) { require('../src/' + f + '.js'); });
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

// ---------- what's new ----------
ok(HM.NEWS && HM.NEWS.id && HM.NEWS.items.length, 'what\'s new card');

console.log(passes + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
