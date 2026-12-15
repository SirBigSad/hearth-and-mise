// Hearth & Mise: deciding what to cook and keeping track of it. Dinner roulette, filling a week, the weekly budget,
// the grocery list's total, how it tasted last time, what "done" looks like, the cooking diary and the year in review.
// No screen code. Picks use HM.W.rnd (Math.random), which tests replace.
(function (HM) {
  'use strict';
  var W = HM.W = {}, S = HM.S, P = HM.P, K = HM.K, D = HM.D;
  var db = function () { return HM.db; };
  var DAY = 86400000;
  W.rnd = Math.random;

  // ---------- which recipes are a meal ----------
  var NOT_MAIN = ['Baking', 'Breakfast', 'Side', 'Dessert', 'Snack', 'Drink', 'Drinks', 'Sauce', 'Condiment', 'Bread'];
  W.isMain = function (r) {
    if (r.course && NOT_MAIN.indexOf(r.course) >= 0) return false;
    return !r.tags.some(function (t) { return ['Dessert', 'Baking', 'Breakfast', 'Drink', 'Sauce'].indexOf(t) >= 0; });
  };
  var PROTEINS = ['chicken', 'beef', 'pork', 'turkey', 'lamb', 'salmon', 'cod', 'tuna', 'fish', 'shrimp', 'tofu', 'sausage', 'bacon', 'pancetta', 'guanciale', 'lentil', 'bean', 'chickpea', 'egg'];
  W.protein = function (r) {
    var text = r.ings.filter(function (i) { return i.group == null && i.item; }).map(function (i) { return P.key(i.item); }).join(' | ');
    for (var k = 0; k < PROTEINS.length; k++) if (new RegExp('\\b' + PROTEINS[k]).test(text)) return PROTEINS[k];
    return '';
  };
  // Fresh things that go off: worth buying once and using twice.
  W.fresh = function (r) {
    var out = {};
    r.ings.forEach(function (i) {
      if (i.group != null || !i.item) return;
      var k = P.key(i.item), a = P.aisle(i.item);
      if (!k || S.isStaple(k)) return;
      if (a === 'Produce' || a === 'Dairy & Eggs' || a === 'Bakery') out[k.split(' ').slice(-2).join(' ')] = 1;
    });
    return Object.keys(out);
  };

  // ---------- money ----------
  W.budget = function () { return +db().set.budget || 0; };
  // What a recipe costs for this many servings, from your prices. null when nothing in it has a price.
  W.costOf = function (r, serves) {
    var c = K.cost(r, (serves || r.serves || 1) / (r.serves || 1));
    return c.n ? { total: c.total, per: c.per, part: c.n < c.of } : null;
  };
  // The planned meals of a week: { total, n (priced meals), meals, part (some not priced) }.
  W.weekSpend = function (start) {
    var out = { total: 0, n: 0, meals: 0, part: false };
    for (var k = 0; k < 7; k++) S.planDay(S.addDays(start, k)).forEach(function (e) {
      var r = e.rid && !e.left && S.get(e.rid);
      if (!r) return;
      out.meals++;
      var c = W.costOf(r, S.cookFor(e));
      if (c) { out.total += c.total; out.n++; if (c.part) out.part = true; } else out.part = true;
    });
    return out;
  };
  // An item on the grocery list as an ingredient line, for each kind of amount it holds.
  function grocIngs(it) {
    var out = [];
    Object.keys(it.amts || {}).forEach(function (k) {
      var v = it.amts[k];
      if (k === 'x') return;
      if (k === 'v') out.push({ q: v, u: 'tsp', item: it.name });
      else if (k === 'w') out.push({ q: v, u: 'g', item: it.name });
      else { var parts = k.slice(2).split(' '), u = parts.pop(); out.push({ q: v, u: u, item: it.name, sz: parts.join(' ') }); }
    });
    return out;
  }
  // What an item will cost at the shop, in whole packages: { cost, packs } or null without a price.
  W.grocCost = function (it) {
    var pe = K.priceOf(it.name);
    if (!pe) return null;
    var ings = grocIngs(it), need = 0, any = false;
    ings.forEach(function (ing) { var c = K.lineCost(ing, 1); if (c != null) { need += c / pe.p; any = true; } });
    var packs = any ? Math.max(1, Math.ceil(need - 0.05)) : Math.max(1, (it.amts && it.amts.x) || 1);
    if (!ings.length && it.amts && it.amts['c:'] == null && !it.amts.x) packs = 1;
    return { cost: packs * pe.p, packs: packs, sale: !!pe.sale };
  };
  // The list's total: { total, n (priced), of (items), left (still to buy), leftN }.
  W.grocTotal = function () {
    var out = { total: 0, n: 0, of: 0, left: 0, leftN: 0 };
    db().groc.forEach(function (g) {
      out.of++;
      var c = W.grocCost(g);
      if (!c) return;
      out.n++; out.total += c.cost;
      if (!g.chk) { out.left += c.cost; out.leftN++; }
    });
    return out;
  };

  // ---------- picking ----------
  function lastCooked(r) {
    var t = r.lastCooked || 0;
    db().plan.forEach(function (e) { if (e.rid === r.id && e.day <= S.day()) { var d = S.dateOf(e.day).getTime(); if (d > t) t = d; } });
    return t;
  }
  // How much a recipe suits tonight, before luck. Returns { s, why: [] }; s 0 means never.
  W.score = function (r, o, weekday) {
    o = o || {};
    var why = [], s = 1, mins = S.total(r), ago = (S.now() - lastCooked(r)) / DAY;
    if (!W.isMain(r)) return { s: 0, why: why };
    if (o.quick && !(mins && mins <= 30)) return { s: 0, why: why };
    if (o.easy && HM.L && HM.L.level(r).n > 1) return { s: 0, why: why };
    if (o.have) { var cm = S.canMake(r); if (cm.need && cm.need - cm.have > 1) return { s: 0, why: why }; if (cm.need) why.push(cm.have === cm.need ? 'You have everything' : 'You need just ' + cm.missing[0]); }
    if (lastCooked(r) && ago < 4) return { s: 0, why: why };
    if (lastCooked(r) && ago < 10) s *= 0.3;
    if (r.fav) { s += 1.5; why.push('A favorite'); }
    var rt = S.rating(r);
    if (rt >= 4) { s += 1; if (!r.fav) why.push(rt + ' stars'); }
    if (!r.cooked) { s += 0.4; why.push('Not tried yet'); }
    else if (lastCooked(r) && ago > 30) { s += 0.8; why.push('Not had in ' + K.sinceText(lastCooked(r))); }
    if (weekday && mins && mins <= 35) { s += 0.5; why.push('Quick enough for a weeknight'); }
    if (weekday && mins > 90) s *= 0.4;
    if (o.cheap) {
      var c = W.costOf(r);
      if (c) { s += Math.max(0, 3 - c.per) * 0.6; if (c.per < 3) why.push('About ' + K.money(c.per) + ' a serving'); }
      else s *= 0.6;
    }
    return { s: s, why: why };
  };
  // One pick, weighted by score. avoid: ids not to pick. Returns { r, why } or null.
  W.pick = function (cands, avoid) {
    var list = cands.filter(function (x) { return x.s > 0 && (!avoid || avoid.indexOf(x.r.id) < 0); });
    if (!list.length) list = cands.filter(function (x) { return x.s > 0; });
    if (!list.length) return null;
    var sum = list.reduce(function (a, x) { return a + x.s; }, 0), roll = W.rnd() * sum;
    for (var k = 0; k < list.length; k++) { roll -= list[k].s; if (roll <= 0) return list[k]; }
    return list[list.length - 1];
  };
  // Dinner roulette: o = { quick, easy, have, cheap }, avoid = what it already showed.
  W.roulette = function (o, avoid) {
    var wd = new Date().getDay(), weekday = wd > 0 && wd < 6;
    var cands = db().recipes.map(function (r) { var x = W.score(r, o, weekday); return { r: r, s: x.s, why: x.why }; });
    var p = W.pick(cands, avoid);
    return p ? { id: p.r.id, why: p.why.slice(0, 3) } : null;
  };
  // How many recipes could come up with these choices.
  W.rouletteCount = function (o) { return db().recipes.filter(function (r) { return W.score(r, o, false).s > 0; }).length; };

  // ---------- a week in one tap ----------
  // Days of the week from today (or the week's start) with no dinner yet.
  W.openDays = function (start) {
    var out = [], today = S.day();
    for (var k = 0; k < 7; k++) {
      var d = S.addDays(start, k);
      if (d < today) continue;
      if (!S.planDay(d).some(function (e) { return e.slot === 'Dinner'; })) out.push(d);
    }
    return out;
  };
  // Choose dinners for the open days: variety, fresh food used twice, quick on weeknights, under the budget.
  // keep: { day: rid } already chosen. Returns { picks: [{ day, rid, why }], total, part, shared: [[food, n]] }.
  W.fillWeek = function (start, keep, o) {
    o = o || {};
    var days = W.openDays(start), picks = [], used = {}, budget = W.budget();
    var planned = W.weekSpend(start), left = budget ? budget - planned.total : 0;
    for (var k = 0; k < 7; k++) S.planDay(S.addDays(start, k)).forEach(function (e) { if (e.rid) used[e.rid] = 1; });
    if (keep) Object.keys(keep).forEach(function (d) { if (days.indexOf(d) >= 0 && keep[d]) used[keep[d]] = 1; });
    var freshCount = {}, prev = null;
    var cands = db().recipes.filter(W.isMain);
    days.forEach(function (day, n) {
      var wd = S.dateOf(day).getDay(), weekday = wd > 0 && wd < 6, mealsLeft = days.length - n;
      var chosen = keep && keep[day] && S.get(keep[day]);
      var scored = chosen ? [{ r: chosen, s: 1, why: [] }] : cands.map(function (r) {
        if (used[r.id] || (o.avoid && o.avoid.indexOf(r.id) >= 0)) return { r: r, s: 0, why: [] };
        var x = W.score(r, o, weekday), s = x.s, why = x.why.slice();
        if (!s) return { r: r, s: 0, why: why };
        var shared = W.fresh(r).filter(function (f) { return freshCount[f]; });
        if (shared.length) { s += shared.length * 0.7; why.unshift('Uses up the ' + shared.slice(0, 2).join(' and ')); }
        if (prev) {
          if (prev.cuisine && r.cuisine === prev.cuisine) s *= 0.6;
          var pp = W.protein(prev);
          if (pp && W.protein(r) === pp) s *= 0.5;
        }
        if (budget) {
          var c = W.costOf(r), cap = Math.max(0, left) / mealsLeft;
          if (c && c.total > cap * 1.25) s *= 0.15;
          else if (c && c.total < cap * 0.8) s += 0.3;
        }
        return { r: r, s: s, why: why };
      });
      // Luck among the best five, so a favourite cannot fill the whole week.
      var top = scored.filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 5);
      var p = W.pick(top);
      if (!p) return;
      used[p.r.id] = 1;
      W.fresh(p.r).forEach(function (f) { freshCount[f] = (freshCount[f] || 0) + 1; });
      var c = W.costOf(p.r);
      if (c) left -= c.total;
      picks.push({ day: day, rid: p.r.id, why: p.why.slice(0, 2) });
      prev = p.r;
    });
    var total = 0, part = false;
    picks.forEach(function (x) { var c = W.costOf(S.get(x.rid)); if (c) { total += c.total; if (c.part) part = true; } else part = true; });
    var shared = Object.keys(freshCount).filter(function (f) { return freshCount[f] > 1; }).map(function (f) { return [f, freshCount[f]]; });
    return { picks: picks, total: total, part: part, shared: shared, planned: planned.total };
  };
  W.fillSave = function (fill) {
    fill.picks.forEach(function (x) { var r = S.get(x.rid); if (r) S.planAdd(x.day, 'Dinner', r.id, r.serves); });
    return fill.picks.length;
  };

  // ---------- how it tasted ----------
  W.tasteOf = function (id) { return D.taste.filter(function (t) { return t.id === id; })[0] || null; };
  // The last time you said how it tasted, if it needs something this time: { ids, words, next: [], at }.
  W.tasteNote = function (r) {
    for (var k = 0; k < r.journal.length; k++) {
      var j = r.journal[k];
      if (!j.taste || !j.taste.length) continue;
      var bad = j.taste.filter(function (id) { return id !== 'right' && W.tasteOf(id); });
      if (!bad.length) return null;
      return { ids: bad, words: bad.map(function (id) { return W.tasteOf(id).w.toLowerCase(); }), next: bad.map(function (id) { return W.tasteOf(id).next; }), at: j.at };
    }
    return null;
  };

  // ---------- what done looks like ----------
  W.look = function (id) { return D.looks.filter(function (l) { return l.id === id; })[0] || null; };
  var lookRe = null;
  // The look a step is about, from its words: the first group whose words it uses, or null.
  W.lookFor = function (text) {
    var t = ' ' + String(text || '').toLowerCase().replace(/<[^>]*>/g, ' ') + ' ';
    if (!lookRe) lookRe = D.looks.map(function (l) { return new RegExp('[^a-z](' + l.k.map(P.reEsc).join('|') + ')[^a-z]'); });
    if (!/\b(until|done|cook|boil|bake|fry|roast|grill|sear|brown|soft|golden|simmer|scramble|minutes?)\b/.test(t)) return null;
    for (var k = 0; k < D.looks.length; k++) if (lookRe[k].test(t)) return D.looks[k];
    return null;
  };

  // ---------- the cooking diary ----------
  // Every cook, newest first: [{ r, j }]. photos: only those with a photo.
  W.diary = function (photos) {
    var out = [];
    db().recipes.forEach(function (r) { r.journal.forEach(function (j) { if (!photos || j.photo) out.push({ r: r, j: j }); }); });
    return out.sort(function (a, b) { return b.j.at - a.j.at; });
  };
  // Grouped by month: [{ month: 'YYYY-MM', items }].
  W.diaryMonths = function (photos) {
    var by = [], cur = null;
    W.diary(photos).forEach(function (x) {
      var m = S.day(x.j.at).slice(0, 7);
      if (!cur || cur.month !== m) { cur = { month: m, items: [] }; by.push(cur); }
      cur.items.push(x);
    });
    return by;
  };

  // ---------- the year in review ----------
  W.years = function () {
    var ys = {};
    W.diary().forEach(function (x) { ys[S.day(x.j.at).slice(0, 4)] = 1; });
    return Object.keys(ys).sort().reverse();
  };
  W.year = function (y) {
    y = String(y || S.day().slice(0, 4));
    var all = W.diary().reverse(), first = {}, cooks = [];
    all.forEach(function (x) { if (!first[x.r.id]) first[x.r.id] = x.j.at; if (S.day(x.j.at).slice(0, 4) === y) cooks.push(x); });
    var by = {}, months = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], wdays = [0, 0, 0, 0, 0, 0, 0], cuis = {}, techs = {}, oldTechs = {}, spent = 0, priced = 0, mins = 0, photos = [], ratings = [];
    all.forEach(function (x) { if (S.day(x.j.at).slice(0, 4) < y) K.techFind(x.r.steps.map(function (s) { return s.text; }).join(' ')).forEach(function (t) { oldTechs[t] = 1; }); });
    cooks.forEach(function (x) {
      var d = new Date(x.j.at), id = x.r.id;
      (by[id] = by[id] || { r: x.r, n: 0, stars: [] }).n++;
      if (x.j.rating) { by[id].stars.push(x.j.rating); ratings.push(x.j.rating); }
      months[d.getMonth()]++; wdays[d.getDay()]++;
      if (x.r.cuisine) cuis[x.r.cuisine] = (cuis[x.r.cuisine] || 0) + 1;
      K.techFind(x.r.steps.map(function (s) { return s.text; }).join(' ')).forEach(function (t) { techs[t] = (techs[t] || 0) + 1; });
      var c = W.costOf(x.r, x.j.serves || x.r.serves);
      if (c) { spent += c.total; priced++; }
      mins += S.total(x.r) || 0;
      if (x.j.photo) photos.push(x);
    });
    var list = Object.keys(by).map(function (k) { return by[k]; });
    var avg = function (a) { return a.length ? a.reduce(function (s, v) { return s + v; }, 0) / a.length : 0; };
    var most = list.slice().sort(function (a, b) { return b.n - a.n || b.r.cooked - a.r.cooked; }).slice(0, 5);
    var best = list.filter(function (x) { return x.stars.length; }).sort(function (a, b) { return avg(b.stars) - avg(a.stars) || b.n - a.n; }).slice(0, 3);
    var newOnes = list.filter(function (x) { return S.day(first[x.r.id]).slice(0, 4) === y; }).map(function (x) { return x.r; });
    // The longest run of weeks in a row with a cook.
    var weeks = {}, run = 0, bestRun = 0;
    cooks.forEach(function (x) { weeks[S.weekStart(S.day(x.j.at))] = 1; });
    Object.keys(weeks).sort().forEach(function (w, n, arr) { run = n && S.addDays(arr[n - 1], 7) === w ? run + 1 : 1; if (run > bestRun) bestRun = run; });
    var lessons = (D.lessons || []).filter(function (l) { var r = HM.L && HM.L.recipeFor(l.key); return r && first[r.id] && S.day(first[r.id]).slice(0, 4) === y; });
    var left = db().left.filter(function (l) { return l.done && String(l.doneAt || l.made || '').slice(0, 4) === y; });
    var mi = months.indexOf(Math.max.apply(null, months)), wi = wdays.indexOf(Math.max.apply(null, wdays));
    return {
      y: y, cooks: cooks.length, distinct: list.length, newOnes: newOnes, most: most, best: best, months: months, wdays: wdays,
      busyMonth: cooks.length ? mi : -1, busyDay: cooks.length ? wi : -1, streak: bestRun, spent: spent, priced: priced, hours: Math.round(mins / 60),
      cuisines: Object.keys(cuis).sort(function (a, b) { return cuis[b] - cuis[a]; }).map(function (k) { return [k, cuis[k]]; }),
      skills: Object.keys(techs).sort(function (a, b) { return techs[b] - techs[a]; }), newSkills: Object.keys(techs).filter(function (t) { return !oldTechs[t]; }),
      lessons: lessons, photos: photos, avg: avg(ratings),
      eaten: left.filter(function (l) { return l.done === 'eaten'; }).length, tossed: left.filter(function (l) { return l.done === 'tossed'; }).length
    };
  };
  // The year as words, for sharing.
  W.yearText = function (s) {
    var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var lines = ['My ' + s.y + ' in the kitchen', '', s.cooks + ' meals cooked, ' + s.distinct + ' different recipes, ' + s.newOnes.length + ' new ones tried.'];
    if (s.most.length) lines.push('Most cooked: ' + s.most[0].r.title + ' (' + s.most[0].n + ' times).');
    if (s.best.length) lines.push('Best rated: ' + s.best[0].r.title + '.');
    if (s.busyMonth >= 0) lines.push('Busiest month: ' + MON[s.busyMonth] + '.');
    if (s.streak > 1) lines.push(s.streak + ' weeks in a row of cooking.');
    if (s.newSkills.length) lines.push('New skills: ' + s.newSkills.slice(0, 5).map(function (t) { return D.techs[t] ? D.techs[t].name.toLowerCase() : t; }).join(', ') + '.');
    if (s.priced) lines.push('Spent about ' + K.money(s.spent) + ' on what I cooked.');
    lines.push('', 'From Hearth & Mise');
    return lines.join('\n');
  };
  // Is it the season for the review? December, and January for last year.
  W.yearDue = function () {
    var d = S.day(), m = +d.slice(5, 7), y = +d.slice(0, 4), yr = m === 1 ? y - 1 : m === 12 ? y : 0;
    if (!yr || db().set.yearSeen === String(yr)) return '';
    return W.year(yr).cooks >= 3 ? String(yr) : '';
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
