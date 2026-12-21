// Hearth & Mise: cooking helpers (HM.C2). Cook two recipes at once, scale to what you have, make a recipe
// dairy-free, gluten-free, cheaper or lighter, and new meals from leftovers. No AI: rules and tables.
(function (HM) {
  'use strict';
  var C2 = HM.C2 = {}, P = HM.P, S = HM.S;
  var K = function () { return HM.K; };
  HM.tmp = HM.tmp || {};

  // ---------- cook two at once ----------
  // One recipe made of several, its steps in the order the timeline gives, each step labelled with its dish.
  // Each dish keeps the servings you set on it; the combo itself is never saved.
  C2.shortName = function (t) { t = String(t || ''); return t.length > 22 ? t.split(/\s+/).slice(0, 3).join(' ') : t; };
  C2.combo = function (ids, at, scales) {
    var rs = ids.map(S.get).filter(Boolean);
    if (rs.length < 2) return null;
    var tl = K().timeline(rs.map(function (r) { return r.id; }), at || Date.now() + 36e5), parts = {}, ings = [], f = {};
    rs.forEach(function (r) {
      var sc = scales && scales[r.id], k = sc ? sc.serves / (r.serves || 1) : 1;
      f[r.id] = k;
      parts[r.id] = r.ings.map(function (i) {
        var c = {}; Object.keys(i).forEach(function (x) { c[x] = i[x]; });
        if (c.q != null) c.q = c.q * k;
        if (c.q2 != null) c.q2 = c.q2 * k;
        return c;
      });
      ings.push({ id: 'cg-' + r.id, group: r.title });
      parts[r.id].forEach(function (i) { if (i.group == null) ings.push(i); });
    });
    var steps = tl.items.map(function (x) {
      var r = S.get(x.rid), s = r.steps[x.n];
      return { id: 'c-' + r.id + '-' + s.id, text: s.text, sec: r.title, from: r.id, n: x.n, at: x.at };
    });
    var id = 'combo-' + rs.map(function (r) { return r.id; }).join('-');
    var notes = {};
    steps.forEach(function (s) { var r = S.get(s.from), sid = r.steps[s.n].id; if (r.notes[sid]) notes[s.id] = r.notes[sid]; });
    var c = { id: id, combo: rs.map(function (r) { return r.id; }), parts: parts, f: f, title: rs.map(function (r) { return C2.shortName(r.title); }).join(' + '),
      summary: '', src: { type: 'combo' }, prep: 0, cook: 0, serves: 1, yieldUnit: '', course: '', cuisine: '', tags: [], photo: rs[0].photo || '', img: rs[0].img || '', art: rs[0].art || '',
      ings: ings, steps: steps, notes: notes, journal: [], vers: [{ n: 1, at: 0, why: '' }], cooked: 0, total: Math.round((tl.at - tl.first) / 60000) };
    HM.tmp[id] = c;
    return c;
  };
  // The ingredients one step can use: in a combo, only its own dish's.
  C2.ingsFor = function (r, s) { return r.combo && s && s.from && r.parts[s.from] ? r.parts[s.from] : r.ings; };

  // ---------- scale to what you have ----------
  // "I have 1.5 lb of chicken": how many times the recipe that makes. Null when it can't tell.
  C2.factorFor = function (ing, text) {
    if (!ing || ing.q == null || !ing.q) return null;
    var t = P.clean(text);
    if (!t) return null;
    var have = P.line(/[a-z]/i.test(t.replace(/^[\d\s.,\/½¼¾⅓⅔⅛-]+/, '')) ? t : t + ' ' + (ing.u || '') + ' x');
    if (have.q == null || have.q <= 0) return null;
    if (!have.u && ing.u) have.u = ing.u;
    var a = P.amount(have, 1), b = P.amount(ing, 1);
    if (!a || !b) return null;
    var bv = b.v2 != null ? (b.v + b.v2) / 2 : b.v;
    if (a.k === b.k && (a.k !== 'c' || (a.u || '') === (b.u || '') || !a.u)) return bv ? a.v / bv : null;
    have.item = ing.item;
    var ga = K().grams(have, 1), gb = K().grams(ing, 1);
    return ga && gb ? ga / gb : null;
  };
  // Servings that leaves, rounded to something you'd say.
  C2.servesFor = function (r, f) {
    var s = (r.serves || 1) * f;
    return s >= 3 ? Math.round(s * 2) / 2 : Math.round(s * 4) / 4;
  };

  // ---------- make it… ----------
  // Each rule: words to find in an ingredient, words that mean it's something else, what it becomes, a shorter
  // word for the steps, a note, and for lighter, how much less to use.
  var DAIRY_NOT = ['coconut', 'almond milk', 'oat milk', 'soy milk', 'peanut butter', 'almond butter', 'nut butter', 'cocoa butter', 'cream of tartar', 'butternut', 'butter bean', 'dairy-free', 'vegan'];
  C2.GOALS = {
    dairy: { name: 'No dairy', word: 'dairy-free', al: 'dairy', rules: [
      { k: ['buttermilk'], to: 'oat milk with 1 tbsp lemon juice per cup', st: 'soured oat milk', n: 'Stir in the lemon juice and wait 5 minutes; it thickens like buttermilk.' },
      { k: ['heavy cream', 'whipping cream', 'double cream', 'heavy whipping cream', 'half-and-half', 'half and half', 'light cream'], to: 'full-fat coconut milk', st: 'coconut milk', n: 'Shake the can first. It tastes a little of coconut; it will not whip.' },
      { k: ['cream cheese'], to: 'dairy-free cream cheese', n: 'Sold next to the regular kind.' },
      { k: ['sour cream', 'crème fraîche', 'creme fraiche'], to: 'dairy-free sour cream', n: 'Or plain coconut yogurt.' },
      { k: ['greek yogurt', 'yogurt', 'yoghurt'], to: 'plain coconut yogurt', st: 'coconut yogurt', n: 'Unsweetened, so it stays savory.' },
      { k: ['parmigiano-reggiano', 'parmigiano reggiano', 'parmesan', 'pecorino romano', 'pecorino'], to: 'nutritional yeast', n: 'Use about half as much; it gives the cheesy, salty taste. Add a pinch more salt.' },
      { k: ['mozzarella', 'cheddar', 'monterey jack', 'pepper jack', 'swiss cheese', 'gruyère', 'gruyere', 'provolone', 'colby', 'feta', 'ricotta', 'shredded cheese', 'cheese'], to: 'dairy-free cheese', n: 'Melts less than real cheese. Cover the pan for a minute to help it.' },
      { k: ['evaporated milk'], to: 'coconut milk', n: 'The same amount.' },
      { k: ['sweetened condensed milk', 'condensed milk'], to: 'sweetened condensed coconut milk', n: 'Sold in cans near the regular kind.' },
      { k: ['whole milk', 'skim milk', '2% milk', 'milk'], to: 'unsweetened oat milk', st: 'oat milk', n: 'The same amount. Soy milk works too and is best for baking.' },
      { k: ['ghee', 'unsalted butter', 'salted butter', 'butter'], to: 'dairy-free butter', st: 'dairy-free butter', n: 'Use stick-style vegan butter for baking. For frying, olive oil is fine.' }
    ] },
    gluten: { name: 'No gluten', word: 'gluten-free', al: 'gluten', rules: [
      { k: ['all-purpose flour', 'all purpose flour', 'plain flour', 'self-rising flour', 'bread flour', 'cake flour', 'wheat flour', 'flour'], not: ['almond flour', 'rice flour', 'coconut flour', 'corn flour', 'cornflour', 'chickpea flour', 'oat flour', 'gluten-free', 'tapioca flour'], to: 'gluten-free 1-to-1 baking flour', st: 'gluten-free flour', n: 'Pick one that says "1 to 1" and has xanthan gum in it. Let the batter or dough rest 15 minutes before baking. Bread flour swaps poorly.' },
      { k: ['panko', 'breadcrumbs', 'bread crumbs'], to: 'gluten-free breadcrumbs', n: 'Or crushed cornflakes or rice crackers.' },
      { k: ['soy sauce'], not: ['gluten-free'], to: 'tamari', n: 'Tamari is soy sauce made without wheat. Check the label says gluten-free.' },
      { k: ['spaghetti', 'penne', 'rigatoni', 'linguine', 'fettuccine', 'macaroni', 'fusilli', 'farfalle', 'orzo', 'lasagna noodles', 'lasagne', 'pasta'], not: ['gluten-free', 'pasta sauce'], to: 'gluten-free pasta', n: 'Cook it 1 to 2 minutes less than the box says, and rinse only if you are not saucing it right away.' },
      { k: ['egg noodles', 'udon', 'ramen noodles', 'noodles'], not: ['rice noodle', 'glass noodle'], to: 'rice noodles', n: 'Soak or boil as the packet says; they cook fast.' },
      { k: ['couscous', 'bulgur', 'farro', 'barley'], to: 'quinoa', n: 'Rinse it, then cook 1 cup with 2 cups water for 15 minutes.' },
      { k: ['flour tortillas', 'flour tortilla', 'tortillas'], not: ['corn tortilla'], to: 'corn tortillas', n: 'Warm them first or they crack.' },
      { k: ['hamburger buns', 'burger buns', 'buns', 'baguette', 'sandwich bread', 'white bread', 'bread'], not: ['breadcrumb', 'bread crumb', 'gluten-free'], to: 'gluten-free bread', n: 'Toast it; it is better warm.' },
      { k: ['beer'], not: ['gluten-free'], to: 'gluten-free beer', n: 'Or the same amount of broth.' },
      { k: ['crackers'], not: ['gluten-free', 'rice cracker'], to: 'rice crackers', n: '' },
      { k: ['worcestershire sauce'], to: 'gluten-free worcestershire sauce', n: 'Most US brands are already gluten-free; check the label.' }
    ] },
    cheap: { name: 'Cheaper', word: 'cheaper', rules: [
      { k: ['pine nuts'], to: 'sunflower seeds', n: 'Toast them the same way. A fraction of the price.' },
      { k: ['parmigiano-reggiano', 'parmigiano reggiano'], to: 'parmesan', n: 'Domestic parmesan is half the price.' },
      { k: ['saffron'], to: 'a pinch of turmeric', n: 'Gives the color, not quite the taste.' },
      { k: ['prosciutto', 'pancetta'], to: 'bacon', n: 'Smokier. Use a little less.' },
      { k: ['beef tenderloin', 'filet mignon', 'ribeye', 'rib-eye', 'sirloin steak', 'strip steak'], to: 'chuck steak', n: 'Cheaper but tougher: slice thin against the grain, or cook it low and slow.' },
      { k: ['boneless skinless chicken breasts', 'boneless chicken breasts', 'chicken breasts', 'chicken breast'], to: 'boneless chicken thighs', st: 'chicken thighs', n: 'Cheaper and harder to dry out. Cook to 175°F.' },
      { k: ['shallots', 'shallot'], to: 'yellow onion', st: 'onion', n: 'About ¼ onion for each shallot.' },
      { k: ['vanilla bean', 'vanilla beans', 'vanilla bean paste'], to: 'vanilla extract', n: '1 tablespoon of extract for each bean.' },
      { k: ['mascarpone'], to: 'cream cheese', n: 'Beat it with a splash of cream to soften it.' },
      { k: ['gruyère', 'gruyere', 'fontina', 'manchego', 'goat cheese'], to: 'swiss cheese', n: 'A milder taste, melts well.' },
      { k: ['dry white wine', 'white wine', 'red wine', 'dry red wine'], not: ['vinegar'], to: 'broth with 1 tsp vinegar per cup', st: 'broth', n: 'Use the vinegar that matches: white wine vinegar or red.' },
      { k: ['fresh basil', 'fresh oregano', 'fresh thyme', 'fresh rosemary', 'fresh dill', 'fresh tarragon', 'fresh sage', 'thyme sprigs', 'rosemary sprigs', 'sprigs thyme', 'sprigs rosemary', 'sprigs fresh thyme', 'sprigs fresh rosemary'], herb: true, n: 'Dried herbs are stronger: a third as much. Add them early, not at the end.' },
      { k: ['maple syrup'], not: ['pancake'], to: 'honey', n: 'A bit sweeter; use a little less. Not for vegan cooking.' },
      { k: ['cashews', 'pecans', 'walnuts', 'macadamia nuts', 'hazelnuts', 'pistachios', 'almonds'], to: 'peanuts', n: 'Only if nobody has a peanut allergy.' },
      { k: ['fresh salmon', 'salmon fillets', 'salmon fillet', 'salmon'], not: ['smoked salmon', 'canned salmon'], to: 'frozen salmon fillets', st: 'salmon', n: 'Frozen is often cheaper and just as good. Thaw overnight in the fridge.' },
      { k: ['jumbo shrimp', 'fresh shrimp'], to: 'frozen shrimp', n: 'Thaw in cold water for 10 minutes.' }
    ] },
    light: { name: 'Lighter', word: 'lighter', rules: [
      { k: ['heavy cream', 'whipping cream', 'double cream', 'heavy whipping cream'], to: 'half-and-half', n: 'Don\'t let it boil hard or it can split. Will not whip.' },
      { k: ['sour cream'], to: 'plain Greek yogurt', st: 'Greek yogurt', n: 'Stir it in off the heat so it doesn\'t curdle.' },
      { k: ['mayonnaise', 'mayo'], to: 'half mayonnaise, half plain Greek yogurt', st: 'mayo and yogurt', n: 'Mix them first.' },
      { k: ['cream cheese'], not: ['light'], to: 'light cream cheese', n: 'Also sold as Neufchâtel.' },
      { k: ['whole milk'], to: '2% milk', n: '' },
      { k: ['ground beef'], not: ['lean'], to: '93% lean ground beef', st: 'ground beef', n: 'Or ground turkey. Add a splash of water or broth if it looks dry.' },
      { k: ['bacon'], not: ['turkey bacon'], to: 'turkey bacon', n: 'Crisps less; cook it in a little oil.' },
      { k: ['italian sausage', 'pork sausage', 'sausage'], not: ['chicken sausage', 'turkey sausage'], to: 'chicken sausage', n: 'It is already cooked in many packs; check the label.' },
      { k: ['cheddar', 'mozzarella', 'monterey jack', 'colby'], not: ['reduced-fat', 'part-skim'], to: 'reduced-fat', keep: true, n: 'Sharp cheddar gives more taste for less.' },
      { k: ['granulated sugar', 'brown sugar', 'white sugar', 'sugar'], not: ['powdered sugar', 'icing sugar', 'confectioners', 'sugar snap'], cut: 0.75, n: 'A quarter less sugar is fine in most cakes, muffins and sauces. Cookies spread less.' },
      { k: ['vegetable oil', 'canola oil', 'olive oil', 'oil'], not: ['sesame oil', 'for frying', 'for deep', 'spray'], cut: 0.5, cook: true, n: 'Half the oil for frying or roasting: use a nonstick pan, or toss the food well so it is coated.' },
      { k: ['butter'], not: ['peanut butter', 'almond butter', 'nut butter', 'butternut', 'buttermilk', 'cocoa butter'], cut: 0.5, cook: true, n: 'Half the butter in a savory dish. Not in baking, where butter holds it together.' }
    ] }
  };
  C2.goals = ['dairy', 'gluten', 'cheap', 'light'];
  function low(s) { return ' ' + String(s || '').toLowerCase() + ' '; }
  function find(rule, text, extra) {
    var s = low(text);
    if ((rule.not || []).concat(extra || []).some(function (n) { return s.indexOf(n) >= 0; })) return null;
    var best = null;
    rule.k.forEach(function (k) {
      var re = new RegExp('(^|[^a-z])' + P.reEsc(k) + '(?![a-z])', 'i'), m = String(text).match(re);
      if (m && (!best || k.length > best.k.length)) best = { k: k, at: m.index + m[1].length };
    });
    return best;
  }
  // The amount at the start of a line, made smaller: "1 1/2 cups sugar" at ¾ is "1⅛ cups sugar".
  function cutLine(line, ing, by) {
    if (!ing || ing.q == null) return null;
    var m = String(line).match(/^\s*((?:\d+\s+)?\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?|\d*\s*[½¼¾⅓⅔⅛⅜⅝⅞])(\s*(?:-|to)\s*((?:\d+\s+)?\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?|\d*\s*[½¼¾⅓⅔⅛⅜⅝⅞]))?/);
    if (!m) return null;
    var a = P.fmtNum(ing.q * by) + (ing.q2 != null ? '–' + P.fmtNum(ing.q2 * by) : '');
    return a + line.slice(m[0].length);
  }
  // Fresh herbs as dried: 1 tbsp fresh is 1 tsp dried, a sprig about ¼ tsp.
  function herbLine(ing, k) {
    var herb = k.replace(/fresh|sprigs?/g, '').trim(), q = ing.q == null ? 1 : ing.q, u = ing.u || '', tsp;
    if (u === 'tbsp') tsp = q; else if (u === 'tsp') tsp = q / 3; else if (u === 'cup') tsp = q * 16;
    else if (/sprig/.test(u + ' ' + ing.raw)) tsp = q / 4; else if (u === 'bunch') tsp = q * 3; else tsp = 1;
    tsp = Math.max(0.25, Math.round(tsp * 4) / 4);
    return (tsp >= 3 && tsp % 3 === 0 ? P.fmtNum(tsp / 3) + ' tbsp' : P.fmtNum(tsp) + ' tsp') + ' dried ' + herb;
  }
  // What would change, line by line. Nothing is saved.
  C2.makeIt = function (r, goal) {
    var G = C2.GOALS[goal];
    if (!G || !r) return null;
    var bake = HM.G && HM.G.isBaking ? HM.G.isBaking(r) : false, snap = S.snap(r), changes = [], lines = snap.ings.slice(), used = [], left = [];
    lines.forEach(function (line, n) {
      if (P.isGroup(line)) return;
      var ing = P.line(line), hit = null, rule = null;
      for (var i = 0; i < G.rules.length && !hit; i++) {
        var ru = G.rules[i];
        if (ru.cook && bake) continue;
        var ex = G.al === 'dairy' ? DAIRY_NOT : null, h = find(ru, ing.item || line, ex);
        if (h) { hit = find(ru, line, ex); rule = ru; }
      }
      if (!hit || !rule) return;
      var out;
      if (rule.herb) out = herbLine(ing, hit.k);
      else if (rule.cut) out = cutLine(line, ing, rule.cut);
      else if (rule.keep) out = line.slice(0, hit.at) + rule.to + ' ' + line.slice(hit.at);
      else out = line.slice(0, hit.at) + rule.to + line.slice(hit.at + hit.k.length);
      if (!out || out === line) return;
      lines[n] = out;
      changes.push({ n: n, from: line, to: out, note: rule.n || '', k: hit.k, keys: rule.k, not: rule.not, st: rule.cut || rule.herb ? null : rule.keep ? rule.to + ' ' + hit.k : (rule.st || rule.to) });
      if (used.indexOf(rule) < 0) used.push(rule);
    });
    // The steps say the new food too.
    var steps = S.snapSteps(snap).map(function (t) {
      changes.forEach(function (c) {
        if (!c.st) return;
        var re = new RegExp('(^|[^a-z])(' + c.keys.slice().sort(function (x, y) { return y.length - x.length; }).map(P.reEsc).join('|') + ')(?![a-z])', 'gi');
        t = t.replace(re, function (all, pre, w, at, str) {
          var near = str.slice(Math.max(0, at - 20), at + all.length + 20).toLowerCase();
          if ((c.not || []).concat(DAIRY_NOT).some(function (x) { return x.indexOf(w.toLowerCase()) >= 0 && x !== w.toLowerCase() && near.indexOf(x) >= 0; })) return all;
          return pre + (/^[A-Z]/.test(w) ? c.st.charAt(0).toUpperCase() + c.st.slice(1) : c.st);
        });
      });
      return t;
    });
    // What still has the thing you wanted out.
    if (G.al) {
      var A = HM.D.allergens.filter(function (a) { return a.id === G.al; })[0];
      var skip = G.rules.map(function (x) { return x.to.toLowerCase(); }).concat(DAIRY_NOT, A.not || [], ['gluten-free', 'dairy-free']);
      lines.forEach(function (line) {
        if (P.isGroup(line)) return;
        var s = low(line);
        skip.forEach(function (x) { s = s.split(x).join(' '); });
        if (A.w.some(function (w) { return new RegExp('(^|[^a-z])' + P.reEsc(w)).test(s); })) left.push(line);
      });
    }
    return { goal: goal, name: G.name, title: r.title + ' (' + G.word + ')', changes: changes, ings: lines, steps: steps, left: left, bake: bake };
  };
  // An editor draft of the changed copy, ready to check and save.
  C2.draft = function (r, goal) {
    var m = C2.makeIt(r, goal);
    if (!m || !m.changes.length) return null;
    var d = HM.EDIT.draftOf(r);
    d.id = '';
    d.title = m.title;
    d.ings = m.ings.join('\n');
    d.steps = m.steps.join('\n\n');
    d.src = { type: 'fork', site: r.src && r.src.site, url: r.src && r.src.url, author: r.src && r.src.author };
    d.forkOf = r.id;
    d.why = 'Made ' + C2.GOALS[goal].word + ' from "' + r.title + '"';
    d.notes = 'Changes: ' + m.changes.map(function (c) { return c.to + (c.note ? ' (' + c.note + ')' : ''); }).join(' · ');
    return d;
  };

  // ---------- leftover makeovers ----------
  // What a leftover can become. f: words in the leftover's name; s: words to find in your own recipes.
  C2.MAKEOVERS = [
    { f: ['chicken', 'turkey', 'rotisserie'], ideas: [
      ['Quesadillas', 'Shred it, pile it on a tortilla with cheese, fold, and crisp in a dry pan, 2 to 3 minutes a side.', ['quesadilla', 'taco', 'tortilla']],
      ['Fried rice', 'Chop it small. Fry day-old rice in hot oil, push it aside, scramble an egg, then add the meat, frozen peas and soy sauce.', ['fried rice']],
      ['Soup', 'Simmer broth with carrot, celery and onion 15 minutes, add the meat and noodles or rice for the last 8.', ['soup', 'noodle']],
      ['Chicken salad', 'Chop it, mix with mayo or yogurt, celery, a squeeze of lemon, salt and pepper. Eat cold, in a sandwich or wrap.', ['salad', 'sandwich']]
    ] },
    { f: ['rice'], not: ['rice noodle', 'rice cake'], ideas: [
      ['Fried rice', 'Cold rice fries best. Hot oil, the rice spread out, then egg, any vegetables, soy sauce.', ['fried rice']],
      ['Rice pudding', 'Simmer 1 cup cooked rice with 1½ cups milk, 2 tbsp sugar and cinnamon, stirring, about 15 minutes.', ['pudding']],
      ['Stuffed peppers', 'Mix rice with cooked meat or beans, salsa and cheese, fill halved peppers, bake 30 minutes at 375°F.', ['pepper', 'stuffed']]
    ] },
    { f: ['pasta', 'spaghetti', 'penne', 'noodle', 'mac and cheese', 'macaroni', 'lasagna'], ideas: [
      ['Pasta frittata', 'Beat 6 eggs with cheese, stir in the pasta, cook in an oiled pan on low until set, then a few minutes under the broiler.', ['frittata', 'egg']],
      ['Baked pasta', 'Into a dish with more sauce and a layer of cheese; bake 20 minutes at 375°F until it bubbles.', ['bake', 'baked']]
    ] },
    { f: ['chili', 'taco meat', 'ground beef', 'sloppy'], ideas: [
      ['Loaded baked potatoes', 'Microwave potatoes until soft, split them, spoon the hot chili over, add cheese and sour cream.', ['potato']],
      ['Nachos', 'Chips on a sheet pan, chili and cheese on top, 8 minutes at 400°F.', ['nacho']],
      ['Chili mac', 'Stir into cooked macaroni with a handful of cheese.', ['macaroni', 'pasta']]
    ] },
    { f: ['salmon', 'fish', 'tuna', 'cod'], ideas: [
      ['Fish cakes', 'Flake it, mix with mashed potato or breadcrumbs, an egg, lemon and herbs, shape and fry 3 minutes a side.', ['cake', 'patty', 'patties']],
      ['Rice bowl', 'Cold or warmed over rice with cucumber, avocado, soy sauce and a little mayo.', ['bowl', 'rice']]
    ] },
    { f: ['steak', 'roast beef', 'pot roast', 'brisket', 'pork', 'ham'], ideas: [
      ['Hash', 'Dice it with potatoes and onion, fry until crisp, an egg on top.', ['hash', 'potato']],
      ['Sandwiches or wraps', 'Slice thin, warm in a pan with a splash of broth so it doesn\'t dry out.', ['sandwich', 'wrap']],
      ['Tacos', 'Chop and crisp it in a pan with cumin and chili powder.', ['taco']]
    ] },
    { f: ['roasted vegetables', 'roast vegetables', 'roasted veg', 'veggies', 'vegetables', 'broccoli', 'squash', 'carrots'], ideas: [
      ['Blended soup', 'Simmer with broth to cover for 10 minutes, then blend until smooth. Salt and a squeeze of lemon.', ['soup']],
      ['Frittata', 'Chop, spread in an oiled pan, pour beaten eggs over, cook on low until set.', ['frittata', 'egg']],
      ['Pasta toss', 'Warm them in olive oil with garlic, toss with hot pasta and parmesan.', ['pasta']]
    ] },
    { f: ['mashed potato', 'mash', 'potatoes'], ideas: [
      ['Potato cakes', 'Mix with an egg and a little flour, shape patties, fry in butter until golden.', ['potato', 'cake']],
      ['Shepherd\'s pie topping', 'Spread over browned meat and vegetables, bake 20 minutes at 400°F.', ['pie']]
    ] },
    { f: ['bread', 'baguette', 'rolls', 'buns'], not: ['cornbread'], ideas: [
      ['Croutons', 'Cube, toss with oil and salt, bake 12 minutes at 375°F.', ['salad', 'soup']],
      ['French toast', 'Dip in egg beaten with milk and cinnamon, fry in butter.', ['french toast']],
      ['Bread pudding', 'Soak cubes in milk, eggs and sugar for 20 minutes, bake 40 minutes at 350°F.', ['pudding']]
    ] },
    { f: ['curry', 'stew', 'soup'], ideas: [
      ['Over something new', 'Thicken it on the stove and serve over rice, baked potatoes or toast.', ['rice', 'potato']],
      ['Pot pie', 'Into a dish, a sheet of puff pastry or biscuit dough on top, bake 25 minutes at 400°F.', ['pie', 'biscuit']]
    ] },
    { f: ['beans', 'lentils'], ideas: [
      ['Bean dip or spread', 'Mash with garlic, lemon or lime, cumin and olive oil.', ['dip']],
      ['Burrito bowls', 'Warm over rice with salsa, cheese and whatever else is in the fridge.', ['bowl', 'burrito']]
    ] }
  ];
  C2.makeovers = function (name) {
    var s = low(name), out = [];
    C2.MAKEOVERS.forEach(function (m) {
      if (m.not && m.not.some(function (n) { return s.indexOf(n) >= 0; })) return;
      if (!m.f.some(function (w) { return new RegExp('(^|[^a-z])' + P.reEsc(w)).test(s); })) return;
      m.ideas.forEach(function (x) { if (!out.some(function (o) { return o.t === x[0]; })) out.push({ t: x[0], how: x[1], s: x[2] }); });
    });
    return out;
  };
  // Your own recipes a makeover could use: their titles have one of its words, and they aren't the leftover itself.
  C2.yours = function (idea, skip, food) {
    var fw = String(food || '').toLowerCase().split(/[^a-z]+/).filter(function (w) { return w.length > 3; });
    return HM.db.recipes.filter(function (r) {
      if (r.id === skip) return false;
      var t = low(r.title + ' ' + r.tags.join(' '));
      return idea.s.some(function (w) { return t.indexOf(w) >= 0; });
    }).map(function (r) {
      var t = low(r.title + ' ' + r.ings.map(function (i) { return i.item || ''; }).join(' '));
      return { r: r, n: fw.filter(function (w) { return t.indexOf(w) >= 0; }).length };
    }).sort(function (a, b) { return b.n - a.n; }).slice(0, 3).map(function (x) { return x.r; });
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
