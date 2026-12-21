// Hearth & Mise: planning ahead. Reminders the phone shows with the app closed (thaw tonight, start dinner), the prep day,
// oven and stovetop clashes in a big meal, sides that go with a main, and the people you cook for. No screens here.
(function (HM) {
  'use strict';
  var PL = HM.PL = {}, P = HM.P, S = HM.S, D = HM.D, K = HM.K;
  var db = function () { return HM.db; };
  var MIN = 60000, DAY = 86400000;
  var at = function (day, hhmm) { var d = S.dateOf(day), m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})/); if (m) d.setHours(+m[1], +m[2], 0, 0); return d.getTime(); };
  var dayName = function (day) { return S.dateOf(day).toLocaleDateString('en-US', { weekday: 'long' }); };
  var hm = function (t) { var d = new Date(t), h = d.getHours(), m = d.getMinutes(); return (h % 12 || 12) + ':' + ('0' + m).slice(-2) + (h < 12 ? ' am' : ' pm'); };

  // ---------- what usually comes frozen ----------
  var FROZEN = ['chicken', 'beef', 'pork', 'turkey', 'lamb', 'veal', 'duck', 'salmon', 'cod', 'tilapia', 'halibut', 'tuna steak', 'fish', 'shrimp', 'prawn', 'scallop',
    'sausage', 'ground', 'steak', 'brisket', 'roast', 'ribs', 'ham', 'meatball', 'chop', 'tenderloin', 'thigh', 'breast', 'drumstick', 'wing', 'fillet'];
  var NOT_FROZEN = ['stock', 'broth', 'bouillon', 'powder', 'seasoning', 'sauce', 'bacon bits', 'fish sauce', 'ground cumin', 'ground cinnamon', 'ground ginger', 'ground pepper', 'ground black pepper',
    'ground coriander', 'ground nutmeg', 'ground cloves', 'ground turmeric', 'ground cardamom', 'ground allspice', 'ground mustard', 'roasted red pepper', 'roast garlic', 'deli'];
  PL.thawFoods = function (r) {
    var out = [];
    r.ings.forEach(function (i) {
      if (i.group != null || !i.item) return;
      var k = ' ' + P.key(i.item) + ' ';
      if (NOT_FROZEN.some(function (w) { return k.indexOf(w) >= 0; })) return;
      if (FROZEN.some(function (w) { return k.indexOf(' ' + w) >= 0; })) out.push(P.key(i.item));
    });
    return out;
  };
  // A big roast or a whole bird needs more than a night: a day per 5 lb in the fridge.
  PL.thawDays = function (r) {
    var big = 1;
    r.ings.forEach(function (i) {
      if (i.group != null || !i.item) return;
      var w = (i.u === 'lb' || i.u === 'pound') ? i.q : (i.u === 'kg' ? i.q * 2.2 : 0), k = P.key(i.item);
      if (/whole|turkey|roast|brisket|ham|shoulder|leg/.test(k) && w >= 4) big = Math.max(big, Math.ceil(w / 5));
    });
    return big;
  };

  // ---------- reminders for the phone ----------
  // [{ id, at, title, text }] for the next days, from the plan: thaw the night before (at 8 pm), start dinner on time.
  PL.reminders = function (now, days) {
    var s = db().set, out = [], today = S.day(now), end = S.addDays(today, days || 8);
    db().plan.forEach(function (e) {
      var r = e.rid && !e.left && S.get(e.rid);
      if (!r || e.day < today || e.day >= end) return;
      if (s.thaw !== false) {
        var foods = PL.thawFoods(r);
        if (foods.length) {
          var n = PL.thawDays(r), when = at(S.addDays(e.day, -n), s.thawAt || '20:00');
          if (when > now) out.push({ id: 'thaw-' + e.id, at: when, title: 'Thaw for ' + (n > 1 ? dayName(e.day) : 'tomorrow'), text: 'If the ' + foods.slice(0, 2).join(' and ') + ' for ' + r.title + ' is frozen, move it to the fridge now.' + (n > 1 ? ' It needs ' + n + ' days.' : '') });
        }
      }
      if (s.dinnerAt && e.slot === 'Dinner') {
        var eat = at(e.day, s.dinnerAt), mins = S.total(r) || 45, start = eat - (mins + 10) * MIN;
        if (start > now) out.push({ id: 'dinner-' + e.id, at: start, title: 'Tonight: ' + r.title, text: 'Start by ' + hm(start + 10 * MIN) + ' to eat at ' + hm(eat) + '. It takes about ' + P.fmtMins(mins) + '.' });
      }
    });
    return out.sort(function (a, b) { return a.at - b.at; }).slice(0, 40);
  };

  // ---------- the prep day ----------
  var CUTS = [['minced', 'Mince'], ['finely chopped', 'Chop finely'], ['chopped', 'Chop'], ['diced', 'Dice'], ['sliced', 'Slice'], ['thinly sliced', 'Slice thinly'], ['grated', 'Grate'],
    ['shredded', 'Shred'], ['julienned', 'Cut into thin strips'], ['cubed', 'Cube'], ['crushed', 'Crush'], ['zested', 'Zest'], ['peeled', 'Peel'], ['trimmed', 'Trim'], ['halved', 'Halve'], ['quartered', 'Quarter']];
  // How long cut or cooked food keeps in a sealed container in the fridge, in days.
  var KEEPS = [['onion', 4], ['shallot', 3], ['garlic', 2], ['ginger', 3], ['carrot', 5], ['celery', 5], ['bell pepper', 4], ['pepper', 4], ['broccoli', 4], ['cauliflower', 4], ['cabbage', 4],
    ['kale', 4], ['zucchini', 3], ['mushroom', 3], ['potato', 1], ['sweet potato', 2], ['tomato', 2], ['cucumber', 2], ['herb', 2], ['parsley', 3], ['cilantro', 2], ['basil', 1], ['lettuce', 3],
    ['cheese', 7], ['parmesan', 14], ['cheddar', 7], ['lemon', 3], ['lime', 3], ['rice', 4], ['quinoa', 4], ['bean', 4], ['lentil', 4], ['pasta', 3], ['chicken', 2], ['beef', 2], ['pork', 2], ['fish', 1], ['shrimp', 1]];
  PL.keeps = function (food) {
    var k = P.key(food), best = 3, bl = 0;
    KEEPS.forEach(function (x) { if (k.indexOf(x[0]) >= 0 && x[0].length > bl) { best = x[1]; bl = x[0].length; } });
    return best;
  };
  var HOW = { potato: 'Keep cut potatoes under cold water in the fridge so they do not brown.', basil: 'Basil goes black once cut; tear it on the day instead.', avocado: 'Cut avocado browns; leave it for the day.',
    apple: 'Toss cut apple with a little lemon juice.', garlic: 'Cover minced garlic with a little oil.', rice: 'Cool cooked rice fast (spread it out) and keep it covered.' };
  // For the days from start (default: the next 7): what to cut, cook and marinate ahead, food by food. { tasks, recipes }.
  PL.prep = function (start, days) {
    start = start || S.day();
    var end = S.addDays(start, days || 7), byFood = {}, cooks = [], marinades = [], rs = [];
    db().plan.filter(function (e) { return e.rid && !e.left && e.day >= start && e.day < end; }).sort(function (a, b) { return a.day < b.day ? -1 : 1; }).forEach(function (e) {
      var r = S.get(e.rid); if (!r) return;
      var f = (S.cookFor(e) || r.serves || 1) / (r.serves || 1), when = dayName(e.day).slice(0, 3);
      rs.push({ r: r, day: e.day });
      r.ings.forEach(function (i) {
        if (i.group != null || !i.item) return;
        var text = (i.raw + ' ' + (i.note || '')).toLowerCase(), cut = null;
        CUTS.forEach(function (c) { if (text.indexOf(c[0]) >= 0 && (!cut || c[0].length > cut[0].length)) cut = c; });
        var k = P.key(i.item);
        if (/^cooked (rice|quinoa|beans?|lentils?|pasta|farro|barley|chicken)/.test(k) || /\bcooked\b/.test(text) && /rice|quinoa|lentil|bean|farro/.test(k)) {
          cooks.push({ food: k.replace(/^cooked /, ''), what: P.lineText(i, f, db().set.units), r: r, day: e.day, when: when });
          return;
        }
        if (!cut) return;
        var x = byFood[k] || (byFood[k] = { food: k, cuts: [], uses: [], keeps: PL.keeps(k), first: e.day });
        if (x.cuts.indexOf(cut[1]) < 0) x.cuts.push(cut[1]);
        x.uses.push({ what: P.lineText(i, f, db().set.units), r: r, day: e.day, when: when });
      });
      r.steps.forEach(function (st) { if (/\bmarinat/i.test(st.text)) marinades.push({ r: r, day: e.day, when: when, text: st.text }); });
    });
    var tasks = Object.keys(byFood).map(function (k) {
      var x = byFood[k], late = x.uses.filter(function (u) { return Math.round((S.dateOf(u.day) - S.dateOf(start)) / DAY) >= x.keeps; });
      var how = null;
      Object.keys(HOW).forEach(function (h) { if (k.indexOf(h) >= 0) how = HOW[h]; });
      var name = (HM.KR ? HM.KR.term(k) : k) || k, cuts = x.cuts.map(function (c, n) { return n ? c.toLowerCase() : c; });
      return { kind: 'cut', id: 'cut-' + k, food: k, title: (cuts.length > 2 ? cuts.slice(0, -1).join(', ') + ' or ' + cuts[cuts.length - 1] : cuts.join(' or ')) + ' the ' + name, uses: x.uses, keeps: x.keeps, late: late.map(function (u) { return u.when + ' ' + u.r.title; }), tip: how };
    }).sort(function (a, b) { return b.uses.length - a.uses.length || a.food.localeCompare(b.food); });
    cooks.forEach(function (c) { tasks.push({ kind: 'cook', id: 'cook-' + c.food + '-' + c.r.id, food: c.food, title: 'Cook the ' + c.food, uses: [{ what: c.what, r: c.r, day: c.day, when: c.when }], keeps: PL.keeps(c.food), late: [], tip: HOW[c.food] || 'Let it cool, then cover and chill.' }); });
    marinades.forEach(function (m) { tasks.push({ kind: 'marinate', id: 'mar-' + m.r.id, food: '', title: 'Marinate for ' + m.r.title, uses: [{ what: m.text, r: m.r, day: m.day, when: m.when }], keeps: 1, late: [], tip: 'A marinade made today is ready for tomorrow; for later in the week, freeze the meat in it and thaw the night before.' }); });
    return { tasks: tasks, recipes: rs, start: start, end: end };
  };

  // ---------- a big meal: oven and stovetop ----------
  var STOVE = /\b(skillet|frying pan|saucepan|sauté pan|saute pan|stockpot|pot|wok|dutch oven on|boil|simmer|sauté|saute|sear|fry|stir-fry|reduce|bring to a boil)\b/i;
  var OVEN = /\b(oven|bake|roast|broil)\b/i;
  var tempOf = function (text) { var m = String(text).match(/(\d{3})\s*°?\s*(F|C)\b/i) || String(text).match(/(\d{3})\s*degrees/i); if (!m) return null; var t = +m[1], c = (m[2] || (t > 260 ? 'F' : 'C')).toUpperCase() === 'C'; return c ? Math.round(t * 9 / 5 + 32) : t; };
  // From a timeline (K.timeline): where two dishes want the oven at different heat at once, or more burners than you have.
  PL.clashes = function (tl, burners) {
    burners = burners || 4;
    var oven = [], stove = [], out = [];
    var byRecipe = {};
    tl.items.forEach(function (x) {
      var r = S.get(x.rid); if (!r) return;
      var end = x.at + x.mins * MIN, t = tempOf(x.text);
      if (t) byRecipe[x.rid] = t;
      if (OVEN.test(x.text) && !/oven mitt|ovenproof|oven-safe|oven safe/i.test(x.text)) oven.push({ rid: x.rid, a: x.at, b: end, t: t });
      else if (STOVE.test(x.text)) stove.push({ rid: x.rid, a: x.at, b: end });
    });
    // Each dish's oven heat is the recipe's own (the preheat), not a done temperature like 165°F in a step.
    oven.forEach(function (o) { var r = S.get(o.rid), ot = HM.G && r ? HM.G.ovenTemp(r) : null; o.t = ot ? (ot.u === 'C' ? Math.round(ot.t * 9 / 5 + 32) : ot.t) : (o.t && o.t >= 250 ? o.t : null); });
    // Oven steps of one dish run on until its last oven step ends (it stays in).
    var spans = {};
    oven.forEach(function (o) { var s = spans[o.rid] || (spans[o.rid] = { rid: o.rid, a: o.a, b: o.b, t: o.t }); s.a = Math.min(s.a, o.a); s.b = Math.max(s.b, o.b); if (o.t) s.t = o.t; });
    var list = Object.keys(spans).map(function (k) { return spans[k]; });
    for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
      var a = list[i], b = list[j];
      if (a.a < b.b && b.a < a.b && a.t && b.t && Math.abs(a.t - b.t) > 25) {
        var when = Math.max(a.a, b.a);
        out.push({ kind: 'oven', at: when, text: 'At ' + hm(when) + ', ' + S.get(a.rid).title + ' wants the oven at ' + a.t + '°F and ' + S.get(b.rid).title + ' at ' + b.t + '°F.', fix: 'Make one ahead and warm it while the other rests, or use a middle heat and watch both.' });
      }
    }
    // Burners: at each start, how many stove steps run at once.
    stove.forEach(function (s) {
      var on = stove.filter(function (o) { return o.a <= s.a && o.b > s.a; }), rids = {};
      on.forEach(function (o) { rids[o.rid] = 1; });
      if (Object.keys(rids).length > burners && !out.some(function (c) { return c.kind === 'stove' && Math.abs(c.at - s.a) < 15 * MIN; })) out.push({ kind: 'stove', at: s.a, text: 'At ' + hm(s.a) + ', ' + Object.keys(rids).length + ' dishes want the stovetop and you have ' + burners + ' burners.', fix: 'Start one earlier and keep it warm, or make it ahead.' });
    });
    return out.sort(function (a, b) { return a.at - b.at; });
  };
  // Dishes that can be made a day ahead, which frees the oven and the stove on the day.
  PL.ahead = function (r) {
    var t = ' ' + [r.title, r.course || '', r.tags.join(' ')].join(' ').toLowerCase() + ' ';
    if (/ (dessert|pie|cake|cheesecake|cookies?|brownies?|tart|pudding|trifle) /.test(t)) return 'Desserts like this keep well: make it the day before.';
    if (/ (soup|stew|chili|braise|ragu|ragù|curry|sauce|gravy|dressing|dip|hummus) /.test(t)) return 'Often better the next day: make it ahead and warm it up.';
    if (/ (salad|slaw|coleslaw) /.test(t) && !/ green salad /.test(t)) return 'Make it ahead and dress it just before serving.';
    if (/ (casserole|bake|gratin|lasagna|stuffing|dressing) /.test(t)) return 'Put it together the day before and bake it on the day.';
    if (/ (rolls?|bread|biscuits?|cornbread) /.test(t)) return 'Bake it the day before and warm it in foil for 10 minutes.';
    return '';
  };

  // ---------- sides that go with a main ----------
  var SIDE_WORDS = /\b(side|salad|slaw|roasted|mashed|rice|pilaf|potatoes?|greens|beans|vegetables?|veggies|bread|rolls?|biscuits?|cornbread|fries|couscous|quinoa|polenta|asparagus|broccoli|carrots?|green beans|corn|kale|spinach|brussels)\b/i;
  PL.isSide = function (r) {
    if (r.course === 'Side' || r.course === 'Salad') return true;
    if (r.course && r.course !== 'Lunch' && r.course !== 'Dinner' && r.course !== 'Soup') return false;
    if (r.tags.some(function (t) { return /^(side|sides|salad)$/i.test(t); })) return true;
    var heavy = HM.W ? /^(chicken|beef|pork|turkey|lamb|salmon|cod|tuna|fish|shrimp|sausage|pancetta|guanciale|tofu)$/.test(HM.W.protein(r)) : false;
    return !heavy && SIDE_WORDS.test(r.title) && (S.total(r) || 30) <= 60;
  };
  // Up to n of your recipes that go with a main: same kind of food first, then what is quick, cooked often and liked.
  PL.sides = function (r, n) {
    var cu = (r.cuisine || '').toLowerCase(), mineOven = HM.G && HM.G.isOven(r);
    return db().recipes.filter(function (x) { return x.id !== r.id && PL.isSide(x); }).map(function (x) {
      var s = 0, why = '';
      if (cu && (x.cuisine || '').toLowerCase() === cu) { s += 3; why = x.cuisine; }
      if (mineOven && HM.G && HM.G.isOven(x)) s += 0.5;
      if (!mineOven && HM.G && HM.G.isOven(x)) s += 0.3;
      s += Math.min(x.cooked || 0, 5) * 0.3 + (x.fav ? 1 : 0) + (x.rating || 0) * 0.2;
      if ((S.total(x) || 30) <= 30) { s += 0.5; why = why || 'Quick'; }
      return { r: x, s: s, why: why };
    }).sort(function (a, b) { return b.s - a.s || a.r.title.localeCompare(b.r.title); }).slice(0, n || 3);
  };

  // ---------- the people you cook for ----------
  // db.people: [{ id, name, allergy: ['dairy', ...] (ids from D.allergens), avoid: ['mushroom', 'cilantro'] }].
  PL.warn = function (r, who) {
    var out = [], al = P.allergens(r.ings).map(function (a) { return a.id; });
    (db().people || []).forEach(function (p) {
      if (who && who.indexOf(p.id) < 0) return;
      (p.allergy || []).forEach(function (a) {
        if (al.indexOf(a) >= 0) { var A = D.allergens.filter(function (x) { return x.id === a; })[0]; out.push({ p: p, kind: 'allergy', what: A ? A.name.toLowerCase() : a }); }
      });
      (p.avoid || []).forEach(function (w) {
        var k = P.key(w);
        if (!k) return;
        var hit = r.ings.filter(function (i) { return i.group == null && i.item && (' ' + P.key(i.item) + ' ').indexOf(' ' + k) >= 0; })[0];
        if (hit) out.push({ p: p, kind: 'avoid', what: P.key(hit.item) });
      });
    });
    return out;
  };
  PL.warnText = function (w) {
    return w.kind === 'allergy' ? 'Has ' + w.what + ': ' + w.p.name + ' is allergic' : 'Has ' + w.what + ': ' + w.p.name + ' doesn\'t like it';
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
