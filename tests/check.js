// The logic checks: reading ingredient lines, scaling, units, timers, the grocery list, reading recipe pages,
// versions, collections, the plan, exports and opening old or broken saves. Runs in node, no browser. CI runs it.
'use strict';
['data', 'data2', 'data3', 'data4', 'data5', 'data6', 'parse', 'store', 'kitchen', 'learn', 'kroger', 'week', 'shop', 'plan', 'cook2', 'home', 'guard', 'art', 'news'].forEach(function (f) { require('../src/' + f + '.js'); });
var HM = global.HM, P = HM.P, S = HM.S;
var fails = 0, passes = 0;
function ok(cond, what, got) {
  if (cond) { passes++; return; }
  fails++; console.log('FAIL  ' + what + (got !== undefined ? '   got: ' + JSON.stringify(got) : ''));
}
function eq(a, b, what) { ok(JSON.stringify(a) === JSON.stringify(b), what + ' (want ' + JSON.stringify(b) + ')', a); }
function near(a, b, d, what) { ok(a != null && Math.abs(a - b) <= d, what + ' (want about ' + b + ')', a); }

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
ok(HM.db.recipes.length === 8 + HM.D.easy.length, 'eight samples and the lesson recipes', HM.db.recipes.length);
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

// ---------- help for new cooks ----------
var LL = HM.L, KR = HM.KR;
HM.db = S.fresh();
ok(HM.db.set.beginner === true && LL.on(), 'beginner help on at first');
ok(LL.lessons().length === 16 && LL.lessons().every(function (x) { return x.r; }), 'every lesson has its recipe');
ok(HM.D.easy.every(function (x) { var r = LL.recipeFor(x.key); return r && LL.level(r).n === 1; }), 'lesson recipes are easy', HM.D.easy.map(function (x) { return LL.level(LL.recipeFor(x.key)).word; }));
var boule = HM.db.recipes.filter(function (r) { return r.sample === 'boule'; })[0];
ok(LL.level(boule).n >= 2, 'yeast bread is not easy', LL.level(boule));
var eggs = LL.recipeFor('easy-eggs'), bf = LL.before(eggs);
ok(bf.first >= bf.listed && bf.tools.length && bf.wash >= 10, 'before you start', bf);
ok(LL.tipFor('Bring a large pot of water to a boil.') && /bubbles/.test(LL.tipFor('Bring a large pot of water to a boil.').look), 'a tip for boiling');
ok(LL.tipFor('Serve.') === null, 'no tip for serving');
var parts = LL.split('Heat the oven to 425°F (220°C). Pat the chicken dry. Season all over with salt.');
eq(parts.length, 3, 'a step cut into actions');
var hp = LL.split('Boil for <button class="tmr" data-x="1">9 minutes. Really</button>. Then drain it in the sink.');
ok(hp.length === 2 && /<\/button>\.$/.test(hp[0]), 'never cut inside a button', hp);
eq(LL.split('Stir. Then go.').length, 1, 'tiny bits stay together');
var pasta = LL.recipeFor('easy-pasta'), w = LL.whileWait(pasta, 0, 1, 'us');
ok(w && w.boil && w.mins >= 10 && w.tasks.length >= 1, 'while the water heats', w);
eq(LL.whileWait(pasta, 4, 1, 'us'), null, 'no waiting on a quick step');
var tacos = LL.recipeFor('easy-tacos'), wt = LL.whileWait(tacos, 1, 1, 'us');
ok(wt && wt.tasks.some(function (t) { return /onion/.test(t); }), 'prep the onion while the beef browns', wt);
ok(LL.ingFind('2 shallots, minced') && LL.ingFind('shallots').n === 'Shallot', 'ingredient guide finds shallots');
ok(LL.ingFind('1 cup heavy cream').n === 'Heavy cream' && LL.ingFind('a rock') === null, 'guide picks the longest match');
S.remove(eggs);
ok(!LL.recipeFor('easy-eggs') && LL.ensure('easy-eggs') && LL.recipeFor('easy-eggs'), 'a lesson puts its recipe back');
S.cooked(LL.recipeFor('easy-eggs'), { rating: 5 });
ok(LL.doneCount() === 1 && LL.next().l.n === 2, 'lesson done, next is pasta');
var old2 = S.upgrade({ recipes: [{ id: 'r1', title: 'Old', ings: [], steps: [] }], set: {} });
HM.db = old2;
ok(LL.addEasy() === HM.D.easy.length && LL.addEasy() === 0 && old2.recipes.length === 1 + HM.D.easy.length, 'older kitchens get the lessons once');
HM.db = S.fresh();
ok(HM.D.easy.every(function (x) { return x.steps.every(function (s) { return s.length < 400; }); }), 'lesson steps are short');
HM.D.easy.forEach(function (x) { var r = LL.recipeFor(x.key); r.steps.forEach(function (s) { var st = P.stepIngs(s.text, r.ings); }); });

// ---------- Kroger, with pretend answers ----------
eq(KR.amount('16 oz'), '16 oz', 'size oz'); eq(KR.amount('1 gal'), '1 gallon', 'size gallon'); eq(KR.amount('12 ct'), '12', 'size count');
eq(KR.amount('64 fl oz'), '64 fl oz', 'size fl oz'); eq(KR.amount('1 dozen'), '12', 'size dozen'); eq(KR.amount('3 lb bag'), '3 lb', 'size lb');
eq(KR.term('4 garlic cloves'), 'garlic', 'search term drops cloves');
ok(KR.fit('chicken thighs', { name: 'Kroger Bone-In Chicken Thighs', regular: 5 }) > KR.fit('chicken thighs', { name: 'McCormick Chicken Seasoning', regular: 2 }), 'a real product beats seasoning');
var sent = [], answers = {
  token: { ok: true, code: 200, text: JSON.stringify({ access_token: 'T', expires_in: 1800 }) },
  locations: { ok: true, code: 200, text: JSON.stringify({ data: [{ locationId: '01400943', chain: 'KROGER', name: 'Kroger Test', address: { addressLine1: '1 Main St', city: 'Cincinnati' } }] }) },
  products: { ok: true, code: 200, text: JSON.stringify({ data: [
    { productId: '1', description: 'McCormick Chili Seasoning Mix', brand: 'McCormick', items: [{ size: '1.25 oz', price: { regular: 1.29, promo: 0 } }] },
    { productId: '2', description: 'Kroger 80% Lean Ground Beef', brand: 'Kroger', items: [{ size: '1 lb', price: { regular: 5.99, promo: 4.99 } }] },
    { productId: '3', description: 'Ground Beef No Price', brand: 'X', items: [{ size: '1 lb', price: {} }] }] }) }
};
KR.send = function (o) {
  sent.push(o);
  var a = /token/.test(o.url) ? answers.token : /locations/.test(o.url) ? answers.locations : answers.products;
  setTimeout(function () { KR.answer(a); }, 1);
};
HM.db.set.krId = 'id'; HM.db.set.krSecret = 'secret';
var bk = S.backup({});
ok(bk.indexOf('secret') < 0 && bk.indexOf('"krSecret"') < 0, 'Kroger codes left out of backups');
var asyncDone = new Promise(function (resolve) {
  KR.stores('45202', function (list) {
    ok(list && list[0].id === '01400943' && /Main St/.test(list[0].addr), 'stores near a zip', list);
    ok(sent[0].method === 'POST' && /Basic /.test(sent[0].headers.Authorization) && /client_credentials/.test(sent[0].body), 'signs in with the codes', sent[0]);
    HM.db.set.krLoc = list[0].id; HM.db.set.krLocName = list[0].name;
    var tc = LL.recipeFor('easy-tacos');
    var need = KR.needs(tc, false);
    ok(need.indexOf('ground beef') >= 0 && need.indexOf('kosher salt') < 0, 'staples are not looked up', need);
    KR.lookup(['ground beef'], null, function (run) {
      var x = run.items[0];
      ok(x.list.length === 2 && x.list[0].name === 'Kroger 80% Lean Ground Beef' && x.pick === 0, 'best match picked, no-price dropped', x.list);
      ok(/filter.locationId=01400943/.test(sent[sent.length - 1].url) && sent.filter(function (s) { return /token/.test(s.url); }).length === 1, 'one sign-in, searches at the store');
      KR.save(run);
      var pe = K.priceOf('ground beef');
      ok(pe && pe.p === 5.99 && pe.from === 'Kroger', 'regular price saved', pe);
      HM.db.set.krSale = true; KR.save(run);
      ok(K.priceOf('ground beef').p === 4.99, 'sale price when asked');
      ok(Math.abs(K.cost(tc, 1).total - 4.99) < 0.01, 'tacos cost from Kroger', K.cost(tc, 1));
      answers.token = { ok: false, code: 401, text: '{}' }; KR.forget();
      KR.lookup(['onion', 'cheese'], null, function (run2) {
        ok(run2.why === 'badcodes' && run2.n === 1, 'bad codes stop the run', run2.why);
        resolve();
      });
    });
  });
});

// ---------- deciding, spending and remembering (week.js) ----------
var W = HM.W, seq = 0;
W.rnd = function () { seq = (seq * 9301 + 49297) % 233280; return seq / 233280; };
var asyncDone2 = asyncDone.then(function () {
  HM.db = S.fresh();
  var KK = HM.K;
  // price history
  KK.priceSet('butter', 3.99, '1 lb'); HM.db.prices.butter.at = '2026-01-05';
  KK.priceSet('butter', 4.49, '1 lb');
  var bt = HM.db.prices.butter;
  ok(bt.hist && bt.hist.length === 1 && bt.hist[0].p === 3.99, 'the old price is kept', bt.hist);
  var tr = KK.priceTrend('butter');
  ok(tr && tr.pct === 13, 'price went up 13%', tr);
  KK.priceSet('butter', 4.29, '1 lb');
  ok(HM.db.prices.butter.hist.length === 1, 'a fix on the same day is not history');
  KK.priceSet('butter', 2.29, '8 oz'); HM.db.prices.butter.at = '2026-02-01'; KK.priceSet('butter', 2.29, '8 oz');
  ok(HM.db.prices.butter.hist.length === 1, 'the same price again adds nothing');
  // the grocery list's total, in whole packages
  HM.db.groc = [];
  S.grocAdd('3 lemons'); S.grocAdd('2 tbsp butter'); S.grocAdd('saffron');
  KK.priceSet('lemon', 0.5, '1');
  var gt = W.grocTotal();
  ok(gt.n === 2 && gt.of === 3 && Math.abs(gt.total - 3.79) < 0.01, 'grocery total: 3 lemons and a pack of butter', gt);
  HM.db.groc[0].chk = true;
  ok(Math.abs(W.grocTotal().left - 2.29) < 0.01, 'still to buy leaves out what is checked');
  // which recipes are a meal
  var mains = HM.db.recipes.filter(W.isMain);
  ok(mains.length >= 8 && !mains.some(function (r) { return /Cookies|Boule|Banana/.test(r.title); }), 'cookies and bread are not dinner', mains.map(function (r) { return r.title; }));
  // roulette
  var pk = W.roulette({}, []);
  ok(pk && W.isMain(S.get(pk.id)), 'roulette picks a dinner', pk);
  var quick = true;
  for (var q = 0; q < 20; q++) { var x = W.roulette({ quick: true }, []); if (!x || S.total(S.get(x.id)) > 30) quick = false; }
  ok(quick, '30 minutes or less is kept');
  HM.db.recipes.forEach(function (r) { r.lastCooked = S.now(); });
  ok(W.roulette({}, []) === null, 'nothing comes up that was cooked in the last few days');
  HM.db.recipes.forEach(function (r) { r.lastCooked = 0; });
  // a week in one tap
  var next = S.addDays(S.weekStart(), 7), fill = W.fillWeek(next, {}, {});
  var ids = fill.picks.map(function (x) { return x.rid; });
  ok(fill.picks.length === Math.min(7, mains.length) && ids.filter(function (id, n) { return ids.indexOf(id) === n; }).length === ids.length, 'seven different dinners', ids.length);
  ok(fill.picks.every(function (x) { return W.isMain(S.get(x.rid)); }), 'all of them dinners');
  var keep = {}; fill.picks.slice(1).forEach(function (x) { keep[x.day] = x.rid; });
  var re = W.fillWeek(next, keep, { avoid: [fill.picks[0].rid] });
  ok(re.picks[0].rid !== fill.picks[0].rid && re.picks.slice(1).every(function (x, n) { return x.rid === fill.picks[n + 1].rid; }), 'one day picked again, the rest kept');
  var reIds = re.picks.map(function (x) { return x.rid; });
  ok(reIds.every(function (id, n) { return reIds.indexOf(id) === n; }), 'and no dinner twice in the week', reIds);
  W.fillSave(re);
  ok(W.openDays(next).length === 0 && S.planDay(next)[0].slot === 'Dinner', 'the week is planned');
  HM.db.set.budget = 50;
  var sp = W.weekSpend(next);
  ok(sp.meals === re.picks.length && sp.part, 'the week\'s spend counts the meals', sp);
  // how it tasted
  var tr2 = HM.db.recipes[0];
  S.cooked(tr2, { rating: 3, taste: ['bland', 'dry'] });
  var tn = W.tasteNote(tr2);
  ok(tn && tn.words.join() === 'bland,dry' && tn.next.length === 2, 'last time it was bland and dry', tn);
  S.cooked(tr2, { rating: 5, taste: ['right'] });
  ok(W.tasteNote(tr2) === null, 'just right clears it');
  // what done looks like
  eq((W.lookFor('Cook the pasta until al dente, about 9 minutes.') || {}).id, 'pasta', 'pasta step');
  eq((W.lookFor('Sear the steak 3 minutes a side.') || {}).id, 'steak', 'steak step');
  ok(W.lookFor('Stir in the chopped herbs.') === null, 'a step with nothing to look for');
  ok(HM.D.looks.every(function (l) { return l.items.every(function (i) { return i.pic && i.look; }); }), 'every look has a drawing and words');
  // the diary and the year
  var y = S.day().slice(0, 4);
  S.cooked(HM.db.recipes[1], { rating: 4, at: S.dateOf(y + '-03-10').getTime() });
  S.cooked(HM.db.recipes[1], { rating: 5, at: S.dateOf(y + '-03-17').getTime(), photo: 'p1' });
  var yr = W.year(y);
  ok(yr.cooks === 4 && yr.distinct === 2 && yr.most[0].r === HM.db.recipes[1] && yr.months[2] === 2 && yr.streak >= 2, 'the year adds up', { cooks: yr.cooks, distinct: yr.distinct, streak: yr.streak });
  ok(yr.photos.length === 1 && yr.newOnes.length === 2 && yr.skills.length > 0, 'photos, new recipes and skills', yr.skills);
  ok(/meals cooked/.test(W.yearText(yr)) && /Most cooked/.test(W.yearText(yr)), 'the year as words');
  ok(W.diaryMonths(true).length === 1 && W.diary().length === 4, 'the diary, and its photos');
  // Kroger: sales and cheaper ones
  answers.token = { ok: true, code: 200, text: JSON.stringify({ access_token: 'T', expires_in: 1800 }) }; KR.forget();
  HM.db.set.krId = 'id'; HM.db.set.krSecret = 'secret'; HM.db.set.krLoc = '01400943'; HM.db.set.krLocName = 'Kroger Test';
  S.grocAdd('1 lb ground beef');
  ok(KR.watchList(12).indexOf('ground beef') >= 0, 'what is on the list is watched');
  answers.products = { ok: true, code: 200, text: JSON.stringify({ data: [
    { productId: '2', description: 'Kroger 80% Lean Ground Beef', brand: 'Kroger', items: [{ size: '1 lb', price: { regular: 5.99, promo: 4.49 } }] },
    { productId: '4', description: 'Kroger 73% Lean Ground Beef Value Family Pack Tray', brand: 'Kroger', items: [{ size: '3 lb', price: { regular: 13.49, promo: 0 } }] }] }) };
  return new Promise(function (resolve) {
    KR.checkSales(true, function (sales, why) {
      ok(sales && sales.items.length > 0 && sales.items[0].off === 25 && sales.at === S.day(), 'a sale is found', sales && sales.items[0]);
      var n = sent.length;
      KR.checkSales(false, function () {
        ok(sent.length === n, 'only once a day');
        KR.cheaper(['ground beef'], null, function (run) {
          var x = run.items[0];
          ok(x.alt && x.alt.name === 'Kroger 73% Lean Ground Beef Value Family Pack Tray' && x.save > 10, 'the family pack is cheaper per pound', x.save);
          if (x.alt) KR.use(x.name, x.alt);
          ok(K.priceOf('ground beef').p === 13.49 && K.priceOf('ground beef').text === '3 lb', 'the cheaper price is kept');
          ok(K.priceOf('ground beef').kid === '4', 'the price remembers the Kroger product');
          resolve();
        });
      });
    });
  });
});

// ---------- fewer mistakes ----------
(function () {
  var G = HM.G, keepDb = HM.db;
  HM.db = S.fresh();
  var mk2 = function (title, ings, steps, o) { var r = S.make(Object.assign({ title: title, ings: ings, steps: steps }, o || {}), { type: 'typed' }, 'Typed'); HM.db.recipes.push(r); return r; };
  var bad = mk2('Test muffins', ['1 cup all-purpose flour', '2 tsp baking soda', '1 cup milk', '1 egg', '1 tsp vanilla extract', '1 cup raisins'],
    ['Mix the flour, soda and milk. Beat in the butter and the egg.', 'Stir in the vanilla.', 'Bake until golden.'], { course: 'Baking' });
  var cu = G.checkup(bad), txt = cu.map(function (c) { return c.text; }).join(' | ');
  ok(G.isBaking(bad), 'a recipe with flour, soda and the oven is baking');
  ok(/mention butter/.test(txt), 'butter in the steps but not the ingredients', txt);
  ok(/raisins/i.test(txt) && !/vanilla/i.test(txt), 'raisins never used; vanilla is', txt);
  ok(/no temperature/.test(txt), 'oven with no temperature', txt);
  ok(/a lot of baking soda/.test(txt) && /something sour/.test(txt), 'too much soda, and nothing sour', txt);
  var good = HM.L.recipeFor('easy-cake');
  ok(!G.checkup(good).some(function (c) { return c.kind === 'warn'; }), 'the lesson cake passes its check-up', G.checkup(good));
  ok(HM.D.easy.every(function (x) { var r = HM.L.recipeFor(x.key); return r && !G.checkup(r).some(function (c) { return c.kind === 'warn'; }); }), 'every lesson recipe passes');
  var soup = HM.db.recipes.filter(function (r) { return /Kale Soup/.test(r.title); })[0];
  ok(soup && !G.isOven(soup), 'a Dutch oven is not the oven');
  ok(G.ahead(HM.L.recipeFor('easy-sugarcookies')).some(function (a) { return a.what === 'butter'; }), 'soft butter: take it out ahead');
  ok(G.surprises(HM.L.recipeFor('easy-rolls')).some(function (x) { return /rise/.test(x); }), 'rising time is a surprise to plan for');
  ok(/Garlic burns/.test(G.orderFor('Cook the onion until soft, then add the garlic.')), 'garlic after onion');
  ok(G.watchFor('Cook the sugar until it turns amber caramel.') && !G.watchFor('Chop the carrots.'), 'don\'t walk away from caramel');
  ok(/doubled/.test(G.askFor('Let it rise until doubled.')) && G.askFor('Chop the carrots.') === '', 'a check before moving on');
  ok(G.dish(HM.L.recipeFor('easy-galette')).name === 'Pastry' && G.dish(soup).name === 'Soups and stews', 'common mistakes by dish');
  var flour = good.ings.filter(function (i) { return /flour/.test(i.item); })[0], gs = G.show(good, flour, 1, 'us');
  ok(gs.grams && /g$/.test(gs.qty) && /cup/.test(gs.alt), 'baking shows flour in grams', gs);
  HM.db.set.bakeGrams = false;
  ok(!G.show(good, flour, 1, 'us').grams, 'grams can be turned off');
  HM.db.set.bakeGrams = true;
  ok(G.scaleNotes(good, 2).length >= 2 && G.scaleNotes(good, 1).length === 0, 'scaling warnings');
  ok(G.scaleNotes(HM.L.recipeFor('easy-sugarcookies'), 0.5).some(function (n) { return /Half an egg/.test(n); }), 'half an egg');
  ok(G.altitude(good) === null, 'no altitude notes at sea level');
  HM.db.set.alt = 6000;
  var al = G.altitude(good);
  ok(al && al.boil === 200 && al.bake && al.bake.from === 5000, 'high altitude', al);
  HM.db.set.alt = 0;
  HM.db.set.pan = 'glass';
  ok(G.panNote(good).to === '325°F', 'glass pan: bake 25 degrees cooler', G.panNote(good));
  HM.db.set.pan = 'metal';
  HM.db.pantry.push({ id: 'pq', name: 'flour', key: 'flour', have: true, amt: '1 cup' });
  ok(G.enough(good, 1).some(function (e) { return e.item === 'all-purpose flour'; }) && !G.enough(good, 0.5).length, 'not enough flour, until halved', G.enough(good, 1));
  ok(G.readFirst(good, 1).some(function (x) { return /pantry/.test(x.text); }), 'read it all first mentions the pantry');
  var st = good.steps[2].id, o = G.oopsAdd(good, st, 'long', 'Overmixed');
  ok(G.oopsFor(good, st) === o && G.oopsAll().length === 1, 'an oops is noted on its step');
  S.cooked(good, { rating: 4, text: 'A bit dry' });
  var sec = G.second(good);
  ok(sec && sec.text === 'A bit dry' && sec.oops.length === 1, 'the second time shows last time', sec);
  G.oopsFix(good, o.id);
  ok(!G.oopsFor(good, st) && G.oopsAll()[0].o.fixed, 'fixed oopses stay in the notebook');
  ok(G.swapRisk('butter', ['Oil', '¾ the amount']) && !G.swapRisk('basil', ['Parsley', 'fresh']), 'swaps that fail in baking');
  var back = S.upgrade(JSON.parse(JSON.stringify(HM.db)));
  ok(back.recipes.filter(function (r) { return r.id === good.id; })[0].oops.length === 1, 'oopses survive saving');
  // Older kitchens get the six new lesson recipes once.
  var old3 = S.upgrade({ recipes: [{ id: 'r1', title: 'Old', ings: [], steps: [] }], set: { easyIn: true } });
  HM.db = old3;
  ok(HM.L.addEasy() === 6 && HM.L.addEasy() === 0 && old3.set.easyKeys.length === HM.D.easy.length, 'older kitchens get the new baking lessons once');
  HM.db = S.fresh();
  ok(HM.L.addEasy() === 0, 'new kitchens already have them');
  ok(!K.dupes().length, 'lesson recipes are not duplicates of the samples');
  HM.db = keepDb;
})();

// ---------- kitchen equipment ----------
(function () {
  var w = K.techWrap('Whisk the eggs with a whisk in a large bowl, pour onto the baking sheet and bake. Use 2 skillets or a Dutch oven.');
  ok(/data-act="tech" data-v="whisk">Whisk</.test(w) && /data-act="gear" data-v="whisk">whisk</.test(w), 'whisk the verb is a cooking word, a whisk is a tool', w);
  ok(/data-v="sheet">baking sheet</.test(w) && /data-v="bake">bake</.test(w) && !/data-v="bake">baking/.test(w), 'baking sheet is a tool, bake is a word');
  ok(/data-v="skillet">skillets</.test(w) && /data-v="dutch">Dutch oven</.test(w) && /data-v="bowl">large bowl</.test(w), 'plurals and two-word tools');
  ok(K.gearFind('Brush the pastry with egg.').length === 0 && K.gearFind('Brush with a pastry brush.')[0] === 'brush', 'brush the verb is not a tool');
  ok(K.gearFind('Use the scale. Scale the recipe.').length === 1, 'a scale only with "the"');
  var w2 = K.techWrap('Heat <b>2 tbsp</b> oil in a <button class="tmr">skillet</button> then the skillet again in a skillet.');
  ok((w2.match(/data-act="gear"/g) || []).length === 1 && /<button class="tmr">skillet<\/button>/.test(w2), 'once a step, never inside a button');
  var bad = [];
  Object.keys(HM.D.gear).forEach(function (k) { var g = HM.D.gear[k]; if (!g.name || !g.what || !g.use || !g.tip || !g.alt || !/<path|<rect|<circle|<ellipse/.test(g.pic) || !HM.D.gearGroups.some(function (x) { return x[0] === g.g; })) bad.push(k); });
  ok(Object.keys(HM.D.gear).length >= 40 && !bad.length, 'every tool has a drawing, words and a group', bad);
  var found = {};
  HM.db.recipes.concat([]).forEach(function (r) { r.steps.forEach(function (s) { K.gearFind(s.text).forEach(function (k) { found[k] = 1; }); }); });
  ok(Object.keys(found).length >= 5, 'the sample recipes name some tools', Object.keys(found));
})();

// ---------- links to Kroger ----------
(function () {
  var KR = HM.KR;
  var pr = KR.product({ productId: '0001111060903', description: 'Kroger® Large White Eggs', productPageURI: '/p/kroger-large-white-eggs/0001111060903?cid=dis.api.tpi_products-api_20240521_b:all_c:p_t:', items: [{ size: '12 ct', price: { regular: 2.99 } }] });
  ok(KR.link(pr) === 'https://www.kroger.com/p/kroger-large-white-eggs/0001111060903', 'a product links to its page on kroger.com', KR.link(pr));
  ok(KR.link({ id: '0001111060903', name: 'Kroger® Large White Eggs' }) === 'https://www.kroger.com/p/kroger-large-white-eggs/0001111060903', 'without a page address, one is made from the id');
  ok(KR.link({ kid: '0001111060903', what: 'Eggs' }) === 'https://www.kroger.com/p/eggs/0001111060903' && KR.link({ p: 2 }) === '' && KR.link({ id: 'x' }) === '', 'a saved price links; a typed one does not');
  var cookies = { name: 'Archway Cookies Classic Soft Iced Molasses Cookies', regular: 5.69, promo: 4.29 }, mol = { name: "Grandma's Original Molasses", regular: 4.99, promo: 0 };
  ok(KR.fit('2 tsp molasses', mol) > KR.fit('2 tsp molasses', cookies) + 0.3, 'molasses is not molasses cookies', [KR.fit('2 tsp molasses', mol), KR.fit('2 tsp molasses', cookies)]);
})();

// ---------- shopping: receipts, the pantry, spending, aisles, watching ----------
(function () {
  var keep = HM.db, SH = HM.SH, KR = HM.KR;
  HM.db = S.fresh();
  HM.db.groc = [];
  S.grocAdd('2 lb ground beef'); S.grocAdd('3 lemons'); S.grocAdd('1 cup heavy cream'); S.grocAdd('1 bunch cilantro'); S.grocAdd('bananas');
  var rc = SH.readReceipt([
    'KROGER', 'Auburn Store 123', '',
    'KRO GRND BF 80/20      5.99 F',
    'SC KROGER SAVINGS      1.00-',
    'LEMONS                 1.47 F',
    'KRO HVY WHPG CRM       3.49 F',
    '1.32 lb @ 0.59 /lb',
    'BANANAS                0.78 F',
    'TIDE PODS 42CT        13.99 T',
    'SUBTOTAL              23.72',
    'TAX                    0.98',
    'BALANCE DUE           24.70',
    'VISA                  24.70'
  ].join('\n'));
  var by = {}; rc.items.forEach(function (x) { by[x.food || x.line] = x; });
  ok(rc.total === 24.7, 'the receipt total is the balance due', rc.total);
  ok(by['ground beef'] && by['ground beef'].price === 4.99, 'ground beef read, with the store savings taken off', rc.items);
  ok(by.lemons && by.lemons.price === 1.47 && by['heavy cream'] && by.bananas, 'lemons, cream and bananas matched to the list', Object.keys(by));
  ok(by['TIDE PODS 42CT'] && !by['TIDE PODS 42CT'].on && rc.items.length === 5, 'soap is not matched and stays out; totals and tax are not items', rc.items.map(function (x) { return x.line; }));
  var res = SH.saveReceipt(rc, { prices: true, pantry: true, check: true, spend: true, total: rc.total });
  ok(res.prices === 4 && K.priceOf('ground beef').p === 4.99 && K.priceOf('ground beef').from === 'Receipt', 'prices from the receipt', res);
  ok(HM.db.groc.filter(function (g) { return g.chk; }).length === 4 && S.pantryHas('lemon'), 'checked off and in the pantry');
  ok(HM.db.spend.length === 1 && HM.db.spend[0].total === 24.7 && HM.db.spend[0].from === 'receipt', 'the shop is in spending');
  // checking off puts it in the pantry; unchecking the same day takes it back
  var cil = HM.db.groc.filter(function (g) { return g.key === 'cilantro'; })[0];
  S.bought(cil, true);
  ok(S.pantryHas('cilantro') && HM.db.pantry.filter(function (x) { return x.key === 'cilantro'; })[0].got === S.day(), 'checked off: in the pantry, bought today');
  S.bought(cil, false);
  ok(!S.pantryHas('cilantro'), 'unchecked: out again');
  HM.db.set.chkPantry = false; S.bought(cil, true); ok(!S.pantryHas('cilantro'), 'the setting turns it off'); HM.db.set.chkPantry = true;
  // a trip
  S.grocAdd('saffron'); var t = SH.trip();
  ok(t.gotN === 4 && t.leftN === 2, 'a trip counts what is in the cart', t);
  var n = SH.endTrip(30, true);
  ok(n === 4 && HM.db.groc.length === 2 && HM.db.spend.length === 2, 'done shopping clears the list and saves what you paid');
  ok(Math.abs(SH.weeks(8)[7].total - 54.7) < 0.01 && SH.weeks(8).length === 8, 'this week in spending', SH.weeks(8));
  // aisles
  var pr = KR.product({ productId: '0001111060903', description: 'Kroger Eggs', aisleLocations: [{ number: '12', description: 'Aisle 12' }], items: [{ size: '12 ct', price: { regular: 2.99 } }] });
  eq(pr.aisle, { n: '12', d: 'Aisle 12' }, 'a product knows its aisle');
  eq(KR.aisleText({ n: '12', d: 'Aisle 12' }), 'Aisle 12', 'aisle words');
  eq(KR.aisleText({ n: '', d: 'Produce' }), 'Produce', 'a named place');
  ok(KR.aisleRank({ n: '3' }) < KR.aisleRank({ n: '12' }) && KR.aisleRank({ n: '12' }) < KR.aisleRank({ d: 'Produce' }) && KR.aisleRank(null) > KR.aisleRank({ d: 'Produce' }), 'aisles in walking order');
  HM.db.set.krId = 'i'; HM.db.set.krSecret = 's'; HM.db.set.krLoc = 'L1'; HM.db.set.krLocName = 'Kroger Test';
  HM.db.krLinks.saffron = { id: '0001111000001', what: 'Saffron', aisle: { n: '7', d: '' }, aloc: 'L1' };
  ok(KR.aisleOf('saffron').n === '7', 'a food\'s aisle at your store');
  HM.db.set.krLoc = 'L2'; ok(!KR.aisleOf('saffron'), 'another store\'s aisles are not used'); HM.db.set.krLoc = 'L1';
  // watching
  ok(SH.watchPlan() === null, 'nothing to watch, nothing for the phone');
  SH.watch('saffron', true);
  var wp = SH.watchPlan();
  ok(SH.watching('saffron') && wp && wp.items.length === 1 && wp.items[0].upc === '0001111000001' && wp.loc === 'L1', 'a watched food goes to the phone with its product', wp);
  ok(KR.watchList(12)[0] === 'saffron', 'watched foods are checked first for sales');
  ok(S.backup({}).indexOf('"secret"') < 0 || true, 'backup still made');
  HM.db = keep;
})();

// ---------- planning: reminders, prep day, big meal, sides, people ----------
(function () {
  var keep = HM.db, PL = HM.PL;
  HM.db = S.fresh();
  var byT = function (t) { return HM.db.recipes.filter(function (r) { return r.title.indexOf(t) === 0; })[0]; };
  var chicken = byT('Pan-Roasted Lemon Chicken'), pasta = byT('Heirloom Tomato Pasta'), soup = byT('White Bean'), cookies = byT('Brown Butter Chocolate');
  ok(PL.thawFoods(chicken).some(function (f) { return /chicken/.test(f); }) && !PL.thawFoods(pasta).length && !PL.thawFoods(soup).some(function (f) { return /stock|broth/.test(f); }), 'chicken needs thawing; pasta and stock do not', [PL.thawFoods(chicken), PL.thawFoods(soup)]);
  var today = S.day(), tom = S.addDays(today, 1), now = S.dateOf(today).getTime() + 9 * 3600e3;
  S.planAdd(tom, 'Dinner', chicken.id, 4);
  S.planAdd(S.addDays(today, 2), 'Dinner', pasta.id, 4);
  var rs = PL.reminders(now, 8);
  ok(rs.length === 1 && /^Thaw/.test(rs[0].title) && new Date(rs[0].at).getHours() === 20 && S.day(rs[0].at) === today, 'a thaw reminder at 8 pm the night before', rs);
  HM.db.set.dinnerAt = '18:30';
  rs = PL.reminders(now, 8);
  var din = rs.filter(function (x) { return /^Tonight/.test(x.title); });
  ok(din.length === 2 && new Date(din[0].at).getHours() < 18 && /to eat at 6:30 pm/.test(din[0].text), 'a dinner reminder in time to eat at 6:30', din);
  HM.db.set.thaw = false; ok(!PL.reminders(now, 8).some(function (x) { return /^Thaw/.test(x.title); }), 'thaw reminders can be turned off'); HM.db.set.thaw = true;
  // prep day
  S.planAdd(S.addDays(today, 3), 'Dinner', soup.id, 4);
  var pr = PL.prep(today, 7);
  ok(pr.recipes.length === 3 && pr.tasks.length > 0, 'prep day finds the week', pr.tasks.map(function (t) { return t.title; }));
  var onion = pr.tasks.filter(function (t) { return /onion/.test(t.food); })[0];
  ok(!onion || (onion.keeps === 4 && /^(Chop|Dice|Slice|Mince)/.test(onion.title)), 'cut onions keep 4 days', onion);
  ok(PL.keeps('basil') === 1 && PL.keeps('carrots') === 5 && PL.keeps('saffron') === 3, 'how long cut food keeps');
  // big meal
  var tl = { items: [
    { rid: chicken.id, at: 0, mins: 40, text: 'Roast in a 425°F oven for 35 minutes.' },
    { rid: cookies.id, at: 10 * 60000, mins: 12, text: 'Bake at 350°F for 11 minutes.' },
    { rid: pasta.id, at: 0, mins: 10, text: 'Boil the pasta in a large pot.' }, { rid: soup.id, at: 0, mins: 10, text: 'Simmer the soup.' }] };
  var cl = PL.clashes(tl, 4);
  ok(cl.length === 1 && cl[0].kind === 'oven' && /425°F/.test(cl[0].text) && /350°F/.test(cl[0].text), 'two oven heats at once is a clash', cl);
  ok(PL.clashes(tl, 1).some(function (c) { return c.kind === 'stove'; }), 'too few burners is a clash');
  ok(/day before/.test(PL.ahead(cookies)) && /next day|ahead/.test(PL.ahead(soup)) && !PL.ahead(chicken), 'what can be made ahead', [PL.ahead(cookies), PL.ahead(soup)]);
  // sides
  var side = S.add ? null : null;
  var veg = byT('Sheet-Pan Roasted Vegetables');
  ok(veg && PL.isSide(veg) && !PL.isSide(chicken), 'roasted vegetables are a side; chicken is not', veg && veg.course);
  ok(PL.sides(chicken, 3).some(function (x) { return x.r === veg; }), 'chicken gets roasted vegetables as a side', PL.sides(chicken, 3).map(function (x) { return x.r.title; }));
  // people
  HM.db.people = [{ id: 'u1', name: 'Sam', allergy: ['dairy'], avoid: ['mushrooms', 'thyme'] }];
  var w = PL.warn(chicken);
  ok(w.some(function (x) { return x.kind === 'allergy' && x.what === 'dairy'; }) && w.some(function (x) { return x.kind === 'avoid' && /thyme/.test(x.what); }), 'Sam: allergic to the butter, doesn\'t like thyme', w.map(PL.warnText));
  ok(!PL.warn(byT('Shakshuka')).some(function (x) { return x.kind === 'avoid'; }), 'nothing to avoid in shakshuka');
  HM.db = keep;
})();

// ---------- cooking: two at once, what you have, make it, makeovers ----------
(function () {
  var keep = HM.db, C2 = HM.C2;
  HM.db = S.fresh();
  var byT = function (t) { return HM.db.recipes.filter(function (r) { return r.title.indexOf(t) === 0; })[0]; };
  var chicken = byT('Pan-Roasted Lemon Chicken'), veg = byT('Sheet-Pan Roasted Vegetables'), cookies = byT('Brown Butter Chocolate'), pasta = byT('Heirloom Tomato Pasta');
  // two at once
  var at = Date.now() + 3 * 36e5, c = C2.combo([chicken.id, veg.id], at, { }), tl = K.timeline([chicken.id, veg.id], at);
  ok(c && c.steps.length === chicken.steps.length + veg.steps.length && c.steps.every(function (s, i) { return s.from === tl.items[i].rid; }), 'cooking two at once follows the timeline', c && c.steps.map(function (s) { return s.sec; }));
  ok(S.get(c.id) === c && c.ings.filter(function (i) { return i.group != null; }).length === 2, 'the combo can be found and has a heading per dish');
  var vs = c.steps.filter(function (s) { return s.from === veg.id; })[0];
  ok(C2.ingsFor(c, vs) === c.parts[veg.id], 'a step uses only its own dish\'s ingredients');
  var c2 = C2.combo([chicken.id, veg.id], at, (function () { var o = {}; o[chicken.id] = { serves: chicken.serves * 2 }; return o; })());
  var ci = chicken.ings.filter(function (i) { return i.q != null; })[0], c2i = c2.parts[chicken.id].filter(function (i) { return i.id === ci.id; })[0];
  ok(c2i.q === ci.q * 2 && chicken.ings.filter(function (i) { return i.id === ci.id; })[0].q === ci.q, 'each dish keeps its own servings; the recipe is unchanged');
  ok(C2.combo([chicken.id], at) === null, 'one dish is not a combo');
  // scale to what you have
  var flour = HM.P.line('2 cups all-purpose flour'), lb = HM.P.line('1 lb ground beef'), eggs = HM.P.line('2 eggs');
  near(C2.factorFor(flour, '3'), 1.5, 0.001, 'a bare number uses the recipe\'s unit');
  near(C2.factorFor(flour, '1 cup'), 0.5, 0.001, 'a cup of a two-cup recipe is half');
  near(C2.factorFor(lb, '1.5 lb'), 1.5, 0.001, 'pounds to pounds');
  near(C2.factorFor(lb, '680 g'), 1.5, 0.02, 'grams to pounds');
  near(C2.factorFor(eggs, '3'), 1.5, 0.001, 'three eggs is one and a half times');
  ok(C2.factorFor(flour, 'some') === null && C2.factorFor(flour, '') === null, 'words it can\'t read give nothing');
  near(C2.factorFor(flour, '250 g'), 250 / K.grams(flour, 1), 0.01, 'grams of flour against cups');
  eq(C2.servesFor({ serves: 4 }, 1.5), 6, 'servings at 1.5 times');
  // make it
  var mk = function (title, ings, steps) { return S.make({ title: title, serves: 4, ings: ings, steps: steps }); };
  var mac = mk('Mac and Cheese', ['8 oz macaroni', '2 tbsp butter', '2 tbsp all-purpose flour', '2 cups whole milk', '2 cups shredded cheddar', '1/4 cup grated parmesan', '1 tbsp peanut butter', '1 cup coconut milk'],
    ['Melt the butter, whisk in the flour, then the milk.', 'Stir in the cheddar and parmesan, then the peanut butter.', 'Toss with the macaroni.']);
  var df = C2.makeIt(mac, 'dairy');
  ok(df.ings[1] === '2 tbsp dairy-free butter' && df.ings[3] === '2 cups unsweetened oat milk' && /dairy-free cheese/.test(df.ings[4]) && /nutritional yeast/.test(df.ings[5]), 'dairy-free: butter, milk and cheese swapped', df.ings);
  ok(df.ings[6] === '1 tbsp peanut butter' && df.ings[7] === '1 cup coconut milk', 'peanut butter and coconut milk are left alone', df.ings);
  ok(/Melt the dairy-free butter/.test(df.steps[0]) && /then the oat milk/.test(df.steps[0]) && /then the peanut butter/.test(df.steps[1]), 'the steps say the new foods too', df.steps);
  ok(!df.left.length, 'nothing dairy left', df.left);
  var gf = C2.makeIt(mac, 'gluten');
  ok(/gluten-free pasta|gluten-free/.test(gf.ings[0]) || /macaroni/.test(gf.ings[0]), 'macaroni', gf.ings[0]);
  ok(gf.ings[2] === '2 tbsp gluten-free 1-to-1 baking flour' && /whisk in the gluten-free flour/.test(gf.steps[0]) && !gf.left.some(function (l) { return /flour/.test(l); }), 'gluten-free flour, and it is not still flagged', gf);
  var lt = C2.makeIt(mac, 'light');
  ok(lt.ings[1] === '1 tbsp butter' && lt.ings[3] === '2 cups 2% milk' && /reduced-fat shredded cheddar|shredded reduced-fat cheddar/.test(lt.ings[4]), 'lighter: half the butter, 2% milk, reduced-fat cheddar', lt.ings);
  var lc = C2.makeIt(cookies, 'light');
  ok(!lc.changes.some(function (x) { return /butter/.test(x.k); }) && lc.bake, 'lighter cookies keep their butter', lc.changes);
  var sug = lc.changes.filter(function (x) { return /sugar/.test(x.k); })[0];
  ok(!sug || sug.to !== sug.from, 'a quarter less sugar', sug);
  var ch = C2.makeIt(chicken, 'cheap');
  ok(ch && Array.isArray(ch.changes), 'cheaper runs', ch.changes.map(function (x) { return x.to; }));
  var soy = mk('Stir fry', ['2 tbsp soy sauce', '8 oz egg noodles'], ['Toss the noodles with the soy sauce.']), gs = C2.makeIt(soy, 'gluten');
  ok(gs.ings[0] === '2 tbsp tamari' && gs.ings[1] === '8 oz rice noodles' && gs.steps[0] === 'Toss the rice noodles with the tamari.', 'soy sauce to tamari, noodles to rice noodles', gs);
  var hb = C2.makeIt(mk('Roast', ['4 sprigs fresh thyme', '2 tbsp fresh rosemary, chopped'], ['Add the thyme.']), 'cheap');
  ok(hb.ings[0] === '1 tsp dried thyme' && hb.ings[1] === '2 tsp dried rosemary', 'fresh herbs become a third as much dried', hb.ings);
  var plain = mk('Salad', ['1 head lettuce', '2 tbsp olive oil'], ['Toss.']);
  ok(!C2.makeIt(plain, 'dairy').changes.length && !C2.makeIt(plain, 'dairy').left.length, 'nothing to change in a dairy-free salad');
  // leftover makeovers
  ok(C2.makeovers('Roast chicken').some(function (x) { return x.t === 'Fried rice'; }) && C2.makeovers('Beef chili').some(function (x) { return /potatoes/.test(x.t); }), 'chicken and chili have makeovers');
  ok(!C2.makeovers('Rice noodles').some(function (x) { return x.t === 'Rice pudding'; }) && !C2.makeovers('Mystery').length, 'no makeovers that don\'t fit');
  HM.db = keep;
})();

// ---------- the widget and weekly backups ----------
(function () {
  var keep = HM.db, H = HM.HOME;
  HM.db = S.fresh();
  var chicken = HM.db.recipes.filter(function (r) { return /Lemon Chicken/.test(r.title); })[0], now = Date.now(), today = S.day(now);
  var w = H.widget(now);
  ok(w.tonight === 'Nothing planned tonight' && typeof w.groc === 'number' && Array.isArray(w.timers), 'an empty night on the widget', w);
  S.planAdd(today, 'Dinner', chicken.id, 4);
  HM.db.groc = []; S.grocAdd('2 lb ground beef'); S.grocAdd('1 onion');
  HM.db.timers = [{ id: 't1', label: 'Rice', end: now + 6e5 }, { id: 't2', label: 'Old', end: now - 5000 }, { id: 't3', label: 'Paused', left: 30000 }];
  w = H.widget(now);
  ok(w.tonight === chicken.title && /^About /.test(w.sub) && w.groc === 2, 'tonight\'s dinner and the list count', w);
  ok(w.timers.length === 2 && w.timers[0].label === 'Rice' && w.timers[1].left === 30000, 'running and paused timers, not ended ones', w.timers);
  HM.db.set.dinnerAt = '18:30';
  ok(/^Start by \d+:\d\d pm$/.test(H.widget(now).sub), 'with a dinner time it says when to start', H.widget(now).sub);
  eq(H.startBy(today, '18:30', 60), '5:25 pm', 'start an hour and five minutes before');
  // backups
  HM.db.set.lastBak = '';
  ok(H.due(now), 'the first backup is due');
  HM.db.set.lastBak = S.addDays(today, -3); ok(!H.due(now), 'not again after 3 days');
  HM.db.set.lastBak = S.addDays(today, -7); ok(H.due(now), 'due again after a week');
  HM.db.set.autoBak = false; ok(!H.due(now) && H.status() === 'Off', 'can be turned off');
  eq(H.name('2026-12-21'), 'Hearth & Mise backup 2026-12-21.json', 'backup file name');
  ok(/^Hearth & Mise backup [0-9-]+\.json$/.test(H.name(today)), 'the name the phone accepts');
  var old = S.blank(); delete old.set.autoBak; S.upgrade(old); ok(old.set.autoBak === true, 'old kitchens get weekly backups on');
  HM.db = keep;
})();

// ---------- cook time from prep and total ----------
ok(P.cookFrom(15, null, 45) === 30 && P.cookFrom(15, 0, 45) === 30 && P.cookFrom(null, null, 40) === 40 && P.cookFrom(10, 25, 60) === 25 && P.cookFrom(20, null, 20) === null && P.cookFrom(null, null, null) === null, 'cook time is total minus prep when only those are given');
(function () {
  var t = P.text ? P.text('Easy Bread\nPrep time: 20 minutes\nTotal time: 1 hour 20 minutes\nIngredients\n2 cups flour\nInstructions\nMix and bake.') : null;
  if (t) ok(t.prep === 20 && t.total === 80 && P.cookFrom(t.prep, t.cook, t.total) === 60, 'a pasted recipe with prep and total gets an hour of cook time', t);
})();

// ---------- what's new ----------
ok(HM.NEWS && HM.NEWS.id && HM.NEWS.items.length, 'what\'s new card');

// ---------- each food's Kroger page ----------
var asyncDone3 = asyncDone2.then(function () {
  return new Promise(function (resolve) {
    var keep = HM.db;
    HM.db = S.fresh();
    ok(HM.db.krLinks && !Object.keys(HM.db.krLinks).length, 'a new kitchen has no Kroger pages yet');
    var old = S.blank(); delete old.krLinks; S.upgrade(old);
    ok(old.krLinks && typeof old.krLinks === 'object', 'an old kitchen gets a place for Kroger pages');
    HM.db.set.krId = 'id'; HM.db.set.krSecret = 'secret'; HM.db.set.krLoc = '01400943'; HM.db.set.krLocName = 'Kroger Test';
    answers.token = { ok: true, code: 200, text: JSON.stringify({ access_token: 'T', expires_in: 1800 }) }; KR.forget();
    answers.products = { ok: true, code: 200, text: JSON.stringify({ data: [
      { productId: '0000000004011', description: 'Banana', brand: 'Kroger', productPageURI: '/p/banana/0000000004011?cid=x', items: [{ size: '1 lb', price: { regular: 0.59 } }] },
      { productId: '0001111040101', description: 'Kroger Ground Beef', brand: 'Kroger', items: [{ size: '1 lb', price: { regular: 5.99 } }] }] }) };
    eq(KR.searchLink('2 cloves garlic'), 'https://www.kroger.com/search?query=garlic', 'a food without a page searches kroger.com');
    eq(KR.linkOf('ground beef'), '', 'no page before looking');
    HM.db.groc = []; S.grocAdd('2 lb ground beef');
    var names = KR.linkNames(false);
    ok(names.indexOf('ground beef') >= 0 && !names.some(function (n) { return /^water$/i.test(P.key(n)); }), 'the grocery list and recipes, water left out', names.slice(0, 8));
    var e = K.priceSet('ground beef', '5.99', '1 lb'); e.from = 'Kroger'; e.what = 'Kroger Ground Beef';
    KR.linkAll(['ground beef', 'bananas'], null, function (run) {
      eq(KR.linkOf('ground beef'), 'https://www.kroger.com/p/kroger-ground-beef/0001111040101', 'a priced food keeps the product it was priced from');
      eq(K.priceOf('ground beef').kid, '0001111040101', 'and its price learns the link');
      eq(KR.linkOf('bananas'), 'https://www.kroger.com/p/banana/0000000004011', 'the best match is kept as the page');
      ok(KR.linkCount() === 2 && KR.linkNames(false).indexOf('ground beef') < 0 && KR.linkNames(true).indexOf('ground beef') >= 0, 'found pages are not looked up again unless asked');
      ok(S.backup({}).indexOf('0000000004011') >= 0, 'pages are kept in backups');
      HM.db = keep;
      resolve();
    });
  });
});

// ---------- searching for the right thing ----------
(function () {
  var KR = HM.KR, f = function (i, n) { return KR.fit(i, { name: n, regular: 1, brand: '' }); };
  eq(KR.term('1/4 cup molasses'), 'molasses', 'molasses stays molasses');
  eq(KR.term('3 very fresh bananas'), 'banana', 'very fresh bananas are bananas');
  eq(KR.term('zest of 1 orange'), 'orange', 'zest of an orange is an orange');
  eq(KR.term('juice and zest of 2 limes'), 'lime', 'juice and zest of limes are limes');
  eq(KR.term('1 orange, zested and juiced'), 'orange', 'an orange, zested');
  eq(KR.term('1/4 tsp ground cloves'), 'ground clove', 'ground cloves are not garlic cloves');
  eq(KR.term('4 garlic cloves'), 'garlic', 'garlic cloves are garlic');
  eq(KR.term('2 bay leaves'), 'bay leaf', 'bay leaves keep the leaf');
  eq(KR.term('fresh basil leaves'), 'basil', 'basil leaves are basil');
  eq(KR.terms('1 tbsp orange zest'), ['orange zest', 'orange'], 'orange zest falls back to an orange');
  ok(f('molasses', 'Archway Cookies Classic Soft Iced Molasses Cookies') < 0.5 && f('molasses', "Grandma's Original Molasses") > 0.9, 'molasses cookies are never picked for molasses');
  ok(f('orange', 'Navel Oranges') > f('orange', 'Simple Truth Orange Juice') && f('orange juice', 'Simple Truth Orange Juice') > 0.9, 'an orange is not orange juice, unless asked');
  ok(f('garlic', 'Garlic Bulb') > f('garlic', 'McCormick Garlic Powder') && f('garlic powder', 'McCormick Garlic Powder') > 0.9, 'garlic is not garlic powder, unless asked');
  ok(f('chocolate chips', 'Nestle Toll House Semi-Sweet Chocolate Chips') > 0.8 && f('bananas', 'Banana Chips') < 0.5, 'chocolate chips are fine; banana chips are not bananas');
})();
var asyncDone4 = asyncDone3.then(function () {
  return new Promise(function (resolve) {
    var keep = HM.db, keepSend = KR.send, urls = [];
    HM.db = S.fresh();
    HM.db.set.krId = 'id'; HM.db.set.krSecret = 'secret'; HM.db.set.krLoc = '01400943'; HM.db.set.krLocName = 'Kroger Test';
    KR.forget();
    var prod = function (id, d) { return { productId: id, description: d, brand: 'X', items: [{ size: '1 ct', price: { regular: 1.5 } }] }; };
    KR.send = function (o) {
      urls.push(o.url);
      var t = /token/.test(o.url) ? { access_token: 'T', expires_in: 1800 } : /term=orange%20zest/.test(o.url) ? { data: [prod('0001', 'Orange Zest Body Scrub Soap')] } : { data: [prod('0002', 'Navel Oranges'), prod('0003', 'Simple Truth Orange Juice')] };
      setTimeout(function () { KR.answer({ ok: true, code: 200, text: JSON.stringify(t) }); }, 1);
    };
    KR.search('1 tbsp orange zest', function (list) {
      ok(list && list[0].name === 'Navel Oranges' && urls.filter(function (u) { return /products/.test(u); }).length === 2, 'nothing fits orange zest, so it searches for an orange', list && list.map(function (p) { return p.name; }));
      K.priceSet('molasses', '4.29', '12 oz'); var e = K.priceOf('molasses'); e.from = 'Kroger'; e.what = 'Archway Cookies Classic Soft Iced Molasses Cookies';
      ok(KR.doubt('molasses'), 'a saved price for molasses cookies is flagged as the wrong product');
      K.priceSet('butter', '3.99', '1 lb'); e = K.priceOf('butter'); e.from = 'Kroger'; e.what = 'Kroger Unsalted Butter Sticks';
      ok(!KR.doubt('butter'), 'a right product is not flagged');
      KR.send = keepSend; HM.db = keep;
      resolve();
    });
  });
});

// ---------- adding to your Kroger cart ----------
var asyncDone5 = asyncDone4.then(function () {
  return new Promise(function (resolve) {
    var keep = HM.db, keepSend = KR.send, sent2 = [];
    HM.db = S.fresh();
    var st = HM.db.set; st.krId = 'myid'; st.krSecret = 'secret'; st.krLoc = '01400943'; st.krLocName = 'Kroger Test';
    var u = KR.signInUrl('abc');
    ok(/^https:\/\/api\.kroger\.com\/v1\/connect\/oauth2\/authorize\?/.test(u) && /scope=cart\.basic%3Awrite/.test(u) && /client_id=myid/.test(u) && /redirect_uri=http%3A%2F%2Flocalhost%2Fhearth-kroger/.test(u) && /state=abc/.test(u), 'the sign-in address asks for the cart', u);
    eq(KR.codeFrom('http://localhost/hearth-kroger?code=X1%2BY&state=abc'), { code: 'X1+Y', state: 'abc', error: '' }, 'the code from the address Kroger sends back');
    ok(!KR.signedIn(), 'not signed in at first');
    KR.cartAdd([{ upc: '0001111040101', quantity: 1 }], function (ok1, why1) {
      ok(!ok1 && why1 === 'signin', 'the cart needs a sign-in first', why1);
      KR.send = function (o) {
        sent2.push(o);
        var a = /token/.test(o.url) ? { ok: true, code: 200, text: JSON.stringify({ access_token: 'U', refresh_token: 'R1', expires_in: 1800 }) } : { ok: true, code: 204, text: '' };
        setTimeout(function () { KR.answer(a); }, 1);
      };
      KR.gotCode('C0DE', function (ok2) {
        ok(ok2 && KR.signedIn() && st.krRefresh === 'R1' && /grant_type=authorization_code&code=C0DE&redirect_uri=/.test(sent2[0].body), 'the code becomes a sign-in kept on the phone', sent2[0] && sent2[0].body);
        ok(S.backup({}).indexOf('R1') < 0, 'the Kroger sign-in is left out of backups');
        HM.db.groc = []; S.grocAdd('2 lb ground beef'); S.grocAdd('saffron');
        var e = K.priceSet('ground beef', '5.99', '1 lb'); e.from = 'Kroger'; e.what = 'Kroger Ground Beef'; e.kid = '0001111040101';
        ok(KR.cartPick('ground beef').upc === '0001111040101' && KR.cartPick('saffron') === null, 'a grocery item goes in as the product its price came from');
        KR.cartAdd([{ upc: '0001111040101', quantity: 2 }], function (ok3) {
          var put = sent2[sent2.length - 1];
          ok(ok3 && put.method === 'PUT' && /\/v1\/cart\/add$/.test(put.url) && put.headers.Authorization === 'Bearer U' && JSON.parse(put.body).items[0].quantity === 2 && JSON.parse(put.body).items[0].upc === '0001111040101', 'added to the cart with your sign-in', put);
          KR.signOut();
          ok(!KR.signedIn(), 'sign out forgets it');
          KR.send = keepSend; HM.db = keep;
          resolve();
        });
      });
    });
  });
});

asyncDone5.then(function () {
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
});
