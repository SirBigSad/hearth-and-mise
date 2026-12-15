// Hearth & Mise: the kitchen tools. Weights, nutrition, costs, baker's percentages, getting ready (mise en place),
// the meal timeline, cooking words, swaps, pans and ovens, done temperatures, leftovers, shops, favourites you
// haven't made in a while, your numbers, recipes like this one and duplicates. No screen code; runs in node too.
(function (HM) {
  'use strict';
  var K = HM.K = {}, D = HM.D, P = HM.P, S = HM.S;
  var db = function () { return HM.db; };
  var DAY = 864e5;

  // ---------- weights ----------
  // Grams in an ingredient line, or null when we can't tell.
  K.grams = function (ing, factor) {
    var a = P.amount(ing, factor || 1);
    if (!a) return null;
    var v = a.v2 != null ? (a.v + a.v2) / 2 : a.v, item = ing.item || '';
    if (a.k === 'w') return v;
    if (a.k === 'v') {
      var d = P.density(item) || (P.isLiquid(item) || /\b(stock|broth|water|milk|juice|wine|vinegar|sauce|cream|oil)\b/.test(item.toLowerCase()) ? 236.6 : 130);
      return v / 48 * d;
    }
    var u = a.u || '', each;
    if (!u) {
      each = P.lookup(D.each, item);
      if (each == null && D.each[P.key(item)] != null) each = D.each[P.key(item)];
      return each == null ? null : v * each;
    }
    if (u === 'bunch') { var b = P.lookup(D.bunch, item); return v * (b != null ? b : D.eachUnit.bunch); }
    if (u === 'clove') return v * 5;
    var e2 = P.lookup(D.each, item);
    if (u === 'piece' || u === 'fillet') return v * (e2 != null ? e2 : D.eachUnit[u]);
    return D.eachUnit[u] != null ? v * D.eachUnit[u] : null;
  };

  // ---------- nutrition ----------
  K.foodOf = function (item) { return P.lookup(D.food, item) || P.lookup(D.food, P.key(item)); };
  K.eaten = function (ing) {
    var s = ((ing.note || '') + ' ' + (ing.item || '')).toLowerCase(), f = 1;
    D.notEaten.forEach(function (x) { if (s.indexOf(x[0]) >= 0) f = Math.min(f, x[1]); });
    return f;
  };
  // A rough estimate per serving: what it adds up to, and which lines were left out.
  K.nutrition = function (r) {
    var t = [0, 0, 0, 0, 0, 0], n = 0, of = 0, missed = [];
    r.ings.forEach(function (i) {
      if (i.group != null || !i.item) return;
      var eat = K.eaten(i);
      if (eat === 0) return;
      if (i.q == null && /taste|garnish|serving|optional/i.test((i.note || '') + ' ' + i.raw)) return;
      of++;
      var food = K.foodOf(i.item), g = K.grams(i, 1);
      if (!food || g == null) { missed.push(i.item); return; }
      n++;
      for (var k = 0; k < 6; k++) t[k] += food[k] * g / 100 * eat;
    });
    var per = Math.max(1, r.serves || 1);
    return { kcal: t[0] / per, protein: t[1] / per, fat: t[2] / per, carbs: t[3] / per, fibre: t[4] / per, sodium: t[5] / per, n: n, of: of, missed: missed };
  };

  // ---------- baker's percentages ----------
  var WATER = [['buttermilk', 0.9], ['milk', 0.87], ['water', 1], ['egg white', 0.88], ['egg yolk', 0.5], ['egg', 0.75], ['yogurt', 0.85], ['cream', 0.6], ['beer', 0.92], ['juice', 0.9], ['honey', 0.17]];
  K.isFlour = function (item) { return /\bflour\b/i.test(item || '') && !/\b(corn ?flour|for dusting)\b/i.test(item || ''); };
  K.baker = function (r, factor) {
    var f = factor || 1, flour = 0, water = 0, rows = [];
    r.ings.forEach(function (i) {
      if (i.group != null || !i.item) return;
      var g = K.grams(i, f);
      if (g == null) { rows.push({ ing: i, g: null }); return; }
      if (K.isFlour(i.item) && !/dusting/i.test(i.note || '')) flour += g;
      var lw = (i.item || '').toLowerCase();
      for (var k = 0; k < WATER.length; k++) if (lw.indexOf(WATER[k][0]) >= 0) { water += g * WATER[k][1]; break; }
      rows.push({ ing: i, g: g });
    });
    if (!flour) return null;
    rows.forEach(function (x) { x.pct = x.g == null ? null : x.g / flour * 100; });
    return { flour: flour, rows: rows, hydration: water / flour * 100 };
  };

  // ---------- getting ready (mise en place) ----------
  var CUTS = [['thinly sliced', 'Thinly slice'], ['finely chopped', 'Finely chop'], ['roughly chopped', 'Roughly chop'], ['coarsely chopped', 'Roughly chop'], ['finely minced', 'Mince'],
    ['minced', 'Mince'], ['chopped', 'Chop'], ['diced', 'Dice'], ['sliced', 'Slice'], ['grated', 'Grate'], ['shredded', 'Shred'], ['crushed', 'Crush'], ['cubed', 'Cube'],
    ['halved', 'Halve'], ['quartered', 'Quarter'], ['julienned', 'Cut into matchsticks:'], ['zested', 'Zest'], ['juiced', 'Juice'], ['torn', 'Tear'], ['trimmed', 'Trim'], ['peeled', 'Peel'],
    ['cut into', 'Cut'], ['stems removed', 'Strip the stems from'], ['seeded', 'Seed'], ['cored', 'Core']];
  var READY = [['softened', 'Leave out to soften:'], ['room temperature', 'Bring to room temperature:'], ['melted', 'Melt'], ['beaten', 'Beat'], ['lightly beaten', 'Beat'],
    ['drained and rinsed', 'Drain and rinse'], ['drained', 'Drain'], ['rinsed', 'Rinse'], ['sifted', 'Sift'], ['toasted', 'Toast'], ['at room temp', 'Bring to room temperature:'], ['cold', 'Keep cold:']];
  K.mise = function (r, factor, sys) {
    var out = { heat: [], cut: [], ready: [], measure: [], tools: [] };
    r.ings.forEach(function (i) {
      if (i.group != null || !i.item) return;
      var sh = P.show(i, factor, sys), what = (sh.qty ? sh.qty + ' ' : '') + (sh.item || i.item), note = (i.note || '').toLowerCase(), all = note + ' ' + (i.raw || '').toLowerCase();
      var cut = null, ready = null;
      CUTS.forEach(function (c) { if (!cut && all.indexOf(c[0]) >= 0) cut = c; });
      READY.forEach(function (c) { if (!ready && all.indexOf(c[0]) >= 0) ready = c; });
      if (cut) {
        var rest = '';
        if (c0(cut[0]) && note.indexOf(cut[0]) >= 0) rest = note.slice(note.indexOf(cut[0]) + cut[0].length).replace(/^[\s,]+/, '');
        var bare = what.replace(new RegExp('\\b' + cut[0] + '\\s+', 'i'), '');
        out.cut.push({ id: i.id, text: cut[1] + ' ' + bare + (rest && cut[0] === 'cut into' ? ' into ' + rest : '') });
      }
      if (ready) out.ready.push({ id: i.id, text: ready[1] + ' ' + what });
      if (!cut && !ready && i.q != null) out.measure.push({ id: i.id, text: what });
    });
    // The oven, and a big pot of water, come first.
    var steps = r.steps.map(function (s) { return s.text; }).join(' ');
    var m = steps.match(/(?:heat|preheat)\s+(?:the\s+)?oven\s+to\s+(\d{2,3})\s*°?\s*([FC])/i);
    if (m) {
      var v = +m[1], u = m[2].toUpperCase();
      var txt = sys === 'metric' ? (u === 'F' ? P.fToC(v) + '°C' : v + '°C') : (u === 'C' ? P.cToF(v) + '°F' : v + '°F');
      out.heat.push({ id: 'oven', text: 'Heat the oven to ' + txt });
    }
    if (/pot of (?:well-)?salted water|large pot of water|boiling salted water/i.test(steps)) out.heat.push({ id: 'water', text: 'Put a big pot of salted water on to boil' });
    S.spotted(r).concat(r.tags).forEach(function (t) { if (D.tagGroups.Equipment.indexOf(t) >= 0 && out.tools.every(function (x) { return x.text !== t; })) out.tools.push({ id: 'tool-' + t, text: t }); });
    if (/thermometer|reads \d|internal temp/i.test(steps)) out.tools.push({ id: 'tool-therm', text: 'Thermometer' });
    return out;
    function c0(w) { return w === 'cut into'; }
  };

  // ---------- step times and the meal timeline ----------
  // How long each step takes, in minutes: the timers written in it, plus a share of the hands-on time.
  K.stepTimes = function (r) {
    var tm = r.steps.map(function (s) { return P.timers(s.text).reduce(function (a, t) { return a + t.sec / 60; }, 0); });
    var T = tm.reduce(function (a, b) { return a + b; }, 0), total = S.total(r), n = Math.max(1, r.steps.length);
    var base = total ? Math.max(2, (total - T) / n) : 5;
    if (total && total < T) base = 2;
    return tm.map(function (w) { return { hands: Math.round(base), wait: Math.round(w), all: Math.round(base + w) }; });
  };
  K.recipeMins = function (r) { return K.stepTimes(r).reduce(function (a, s) { return a + s.all; }, 0); };
  // Everything you'll do, in clock order, so every dish is ready at `at` (a time in ms).
  K.timeline = function (ids, at) {
    var items = [], starts = {};
    ids.map(S.get).filter(Boolean).forEach(function (r, c) {
      var st = K.stepTimes(r), mins = st.reduce(function (a, s) { return a + s.all; }, 0), t = at - mins * 60000;
      starts[r.id] = t;
      st.forEach(function (s, n) {
        items.push({ at: t, rid: r.id, c: c, n: n, text: r.steps[n].text, hands: s.hands, wait: s.wait, mins: s.all });
        t += s.all * 60000;
      });
    });
    items.sort(function (a, b) { return a.at - b.at || a.c - b.c; });
    var first = items.length ? items[0].at : at;
    return { items: items, starts: starts, first: first, at: at };
  };

  // ---------- cooking words ----------
  var techRe = null, techOf = {};
  function techs() {
    if (techRe) return techRe;
    var words = [];
    Object.keys(D.techs).forEach(function (k) { D.techs[k].w.forEach(function (w) { techOf[w.toLowerCase()] = k; words.push(w); }); });
    words.sort(function (a, b) { return b.length - a.length; });
    techRe = new RegExp('(^|[^a-zà-ÿ])(' + words.map(P.reEsc).join('|') + ')(?![a-zà-ÿ])', 'gi');
    return techRe;
  }
  K.techFind = function (text) {
    var re = techs(), m, out = [];
    re.lastIndex = 0;
    while ((m = re.exec(String(text || '')))) { var k = techOf[m[2].toLowerCase()]; if (k && out.indexOf(k) < 0) out.push(k); }
    return out;
  };
  // Kitchen equipment in a step: "a whisk", "the Dutch oven". Words starting with ~ need "a", "the", "your" or "with" before them.
  var gearRe = null, gearOf = {}, gearArt = {};
  function gears() {
    if (gearRe) return gearRe;
    var words = [];
    Object.keys(D.gear || {}).forEach(function (k) {
      D.gear[k].w.forEach(function (w) { var art = w.charAt(0) === '~'; w = art ? w.slice(1) : w; gearOf[w.toLowerCase()] = k; if (art) gearArt[w.toLowerCase()] = 1; words.push(w); });
    });
    words.sort(function (a, b) { return b.length - a.length; });
    gearRe = new RegExp('(^|[^a-zà-ÿ])((?:(?:a|an|the|your|with|using)\\s+)?)(' + words.map(P.reEsc).join('|') + ')((?:e?s)?)(?![a-zà-ÿ])', 'gi');
    return gearRe;
  }
  // The tool a word in a step names, or null ('the whisk' yes, 'whisk the eggs' no).
  function gearHit(art, word) {
    var w = word.toLowerCase(), k = gearOf[w];
    if (!k || (gearArt[w] && !art)) return null;
    return k;
  }
  K.gearFind = function (text) {
    var re = gears(), m, out = [];
    re.lastIndex = 0;
    while ((m = re.exec(String(text || '')))) { var k = gearHit(m[2], m[3]); if (k && out.indexOf(k) < 0) out.push(k); }
    return out;
  };
  // Wrap words in a step's HTML in buttons, once each, never inside a tag, a button or an amount.
  function wrapText(html, fn) {
    var depth = 0;
    return String(html).split(/(<[^>]*>)/).map(function (part) {
      if (part.charAt(0) === '<') {
        if (/^<(button|b)\b/i.test(part)) depth++;
        else if (/^<\/(button|b)>/i.test(part)) depth = Math.max(0, depth - 1);
        return part;
      }
      return depth ? part : fn(part);
    }).join('');
  }
  K.gearWrap = function (html) {
    var re = gears(), seen = {};
    return wrapText(html, function (part) {
      re.lastIndex = 0;
      return part.replace(re, function (all, pre, art, word, pl) {
        var k = gearHit(art, word);
        if (!k || seen[k]) return all;
        seen[k] = 1;
        return pre + art + '<button class="gear" data-act="gear" data-v="' + k + '">' + word + pl + '</button>';
      });
    });
  };
  // Make the cooking words (and kitchen tools, first, so "baking sheet" isn't "bake") in a step's HTML tappable.
  K.techWrap = function (html) {
    var re = techs(), seen = {};
    return wrapText(D.gear ? K.gearWrap(html) : html, function (part) {
      re.lastIndex = 0;
      return part.replace(re, function (all, pre, word) {
        var k = techOf[word.toLowerCase()];
        if (!k || seen[k]) return all;
        seen[k] = 1;
        return pre + '<button class="tech" data-act="tech" data-v="' + k + '">' + word + '</button>';
      });
    });
  };

  // ---------- swaps ----------
  K.swapsFor = function (item) {
    var s = ' ' + String(item || '').toLowerCase() + ' ', best = null, bl = 0;
    D.swaps.forEach(function (x) {
      if (x.not && x.not.some(function (n) { return s.indexOf(n) >= 0; })) return;
      x.k.forEach(function (k) {
        var i = s.indexOf(k);
        if (i < 0 || /[a-z]/.test(s.charAt(i - 1))) return;
        if (k.length > bl) { best = x; bl = k.length; }
      });
    });
    return best ? best.s : null;
  };

  // ---------- pans and ovens ----------
  K.pan = function (id) { return D.pans.filter(function (p) { return p.id === id; })[0] || null; };
  // Going from one pan to another: how much to make, and what happens to the time.
  K.panSwap = function (fromId, toId) {
    var a = K.pan(fromId), b = K.pan(toId);
    if (!a || !b) return null;
    var f = b.a / a.a, out = { f: f, a: a, b: b };
    out.scale = Math.round(f * 4) / 4;
    // Keeping the same batch: thinner or deeper than meant.
    var depth = a.a / b.a;
    out.same = depth > 1.15 ? 'The batter or filling will be about ' + Math.round((depth - 1) * 100) + '% deeper. Bake at 25°F (15°C) lower and check 10–15 minutes later than the recipe says; cover the top loosely if it browns early.'
      : depth < 0.87 ? 'It will be about ' + Math.round((1 - depth) * 100) + '% thinner. Start checking 5–10 minutes early.'
      : 'About the same depth. Bake as written.';
    return out;
  };
  K.airFryer = function (f, mins) { return { f: f - 25, c: P.fToC(f - 25), mins: Math.max(1, Math.round(mins * 0.8)) }; };
  K.convection = function (f, mins) { return { f: f - 25, c: P.fToC(f - 25), mins: Math.max(1, Math.round(mins * 0.85)) }; };

  // ---------- done temperatures ----------
  K.doneFor = function (r, text) {
    var t = String(text || '').toLowerCase();
    if (!D.doneWords.some(function (w) { return t.indexOf(w) >= 0; })) return null;
    var hit = null;
    D.done.forEach(function (d) { if (!hit && d.w.some(function (w) { return t.indexOf(w) >= 0; })) hit = d; });
    if (!hit) {
      var used = P.stepIngs(text, r.ings).map(function (i) { return (r.ings[i].item || '').toLowerCase(); }).join(' ') + ' ' + r.title.toLowerCase();
      D.done.forEach(function (d) { if (!hit && d.w.some(function (w) { return used.indexOf(w) >= 0; })) hit = d; });
    }
    if (!hit) return null;
    if (t.indexOf(String(hit.f)) >= 0) return null;
    return hit;
  };

  // ---------- leftovers ----------
  K.keepDays = function (name) {
    var s = String(name || '').toLowerCase();
    for (var k = 0; k < D.keep.length; k++) if (D.keep[k][0].some(function (w) { return s.indexOf(w) >= 0; })) return D.keep[k][1];
    return D.keepDefault;
  };
  K.leftAdd = function (o) {
    var r = o.rid ? S.get(o.rid) : null, name = P.clean(o.name) || (r ? r.title : 'Leftovers');
    var made = o.made || S.day(), where = o.where || 'fridge';
    var days = where === 'freezer' ? D.keepFreezer : (o.days || K.keepDays(name + ' ' + (r ? r.tags.join(' ') + ' ' + (r.course || '') : '')));
    var l = { id: S.uid('l'), name: name, rid: o.rid || '', serves: o.serves || 0, made: made, until: S.addDays(made, days), where: where, done: '' };
    db().left.unshift(l);
    S.changed();
    return l;
  };
  K.daysLeft = function (l) { return Math.round((S.dateOf(l.until) - S.dateOf(S.day())) / DAY); };
  K.leftNow = function () { return db().left.filter(function (l) { return !l.done; }).sort(function (a, b) { return a.until < b.until ? -1 : a.until > b.until ? 1 : 0; }); };
  K.leftSoon = function () { return K.leftNow().filter(function (l) { return l.where === 'fridge' && K.daysLeft(l) <= 1; }); };
  K.leftDone = function (l, how) {
    if (how === 'freezer') { l.where = 'freezer'; l.until = S.addDays(S.day(), D.keepFreezer); }
    else { l.done = how; l.doneAt = S.day(); }
    S.changed();
  };

  // ---------- use it up ----------
  // Recipes that use pantry food going off soon, most first.
  K.useUp = function () {
    var soon = S.soon().map(function (p) { return p.key; });
    if (!soon.length) return [];
    return db().recipes.map(function (r) {
      var n = 0;
      r.ings.forEach(function (i) { if (i.item && soon.some(function (k) { var key = P.key(i.item); return key === k || key.indexOf(k) >= 0 && k.length > 3; })) n++; });
      return { r: r, n: n };
    }).filter(function (x) { return x.n; }).sort(function (a, b) { return b.n - a.n; });
  };

  // ---------- prices ----------
  K.cur = function () { return db().set.cur || '$'; };
  K.money = function (v) { return K.cur() + (v >= 100 ? Math.round(v) : v.toFixed(2)); };
  // "3.99" for "1 lb" of chicken thighs.
  K.priceSet = function (name, price, amtText) {
    var p = +String(price).replace(/[^\d.]/g, '');
    var key = P.key(name);
    if (!key) return null;
    if (!p) { delete db().prices[key]; S.changed(); return null; }
    var amt = P.clean(amtText) || '1', ing = P.line(amt + ' ' + name);
    if (ing.q == null) ing = P.line('1 ' + name);
    var a = P.amount(ing, 1);
    var e = { p: p, text: amt, k: a ? (a.k === 'c' ? 'c:' + (a.u || '') : a.k) : 'c:', per: a ? a.v : 1, g: K.grams(ing, 1), at: S.day() };
    // Price history: the one before goes on the list, unless it was the same price or set the same day.
    var old = db().prices[key], hist = old && Array.isArray(old.hist) ? old.hist.slice() : [];
    if (old && old.p) {
      if (old.at === e.at) { /* a fix on the same day replaces it */ }
      else if (!(old.p === e.p && old.text === e.text)) hist.push({ p: old.p, text: old.text, k: old.k, per: old.per, at: old.at, from: old.from || '', sale: !!old.sale });
      else e.at = old.at;
    }
    if (hist.length) e.hist = hist.slice(-24);
    db().prices[key] = e;
    S.changed();
    return e;
  };
  K.priceOf = function (item) {
    var pr = db().prices, key = P.key(item);
    if (pr[key]) return pr[key];
    var best = null, bl = 0;
    Object.keys(pr).forEach(function (k) { if (k.length > bl && (' ' + key + ' ').indexOf(' ' + k + ' ') >= 0) { best = pr[k]; bl = k.length; } });
    return best;
  };
  // Has it gone up or down? Compares what one unit costs now with the last price kept for the same kind of amount.
  // Returns { pct (+ is dearer), was, at } or null.
  K.priceTrend = function (item) {
    var pe = K.priceOf(item);
    if (!pe || !pe.hist || !pe.hist.length || !pe.per) return null;
    for (var k = pe.hist.length - 1; k >= 0; k--) {
      var h = pe.hist[k];
      if (h.k !== pe.k || !h.per || !h.p) continue;
      var now = pe.p / pe.per, then = h.p / h.per, pct = Math.round((now - then) / then * 100);
      return { pct: pct, was: h, at: h.at };
    }
    return null;
  };
  K.lineCost = function (ing, factor) {
    var pe = K.priceOf(ing.item);
    if (!pe) return null;
    var a = P.amount(ing, factor || 1);
    if (!a) return null;
    var v = a.v2 != null ? (a.v + a.v2) / 2 : a.v, k = a.k === 'c' ? 'c:' + (a.u || '') : a.k;
    if (k === pe.k && pe.per) return v / pe.per * pe.p;
    var g = K.grams(ing, factor || 1);
    if (g != null && pe.g) return g / pe.g * pe.p;
    return null;
  };
  K.cost = function (r, factor) {
    var f = factor || 1, total = 0, n = 0, of = 0, missing = [];
    r.ings.forEach(function (i) {
      if (i.group != null || !i.item || i.q == null) return;
      if (S.isStaple(P.key(i.item)) && !K.priceOf(i.item)) return;
      of++;
      var c = K.lineCost(i, f);
      if (c == null) missing.push(i.item); else { total += c; n++; }
    });
    var serves = (r.serves || 1) * f;
    return { total: total, per: total / serves, n: n, of: of, missing: missing };
  };
  // Everything in your recipes you could put a price on, most used first.
  K.priceList = function () {
    var by = {};
    db().recipes.forEach(function (r) {
      r.ings.forEach(function (i) {
        if (i.group != null || !i.item || i.q == null) return;
        var k = P.key(i.item);
        if (!k) return;
        var x = by[k] || (by[k] = { key: k, name: i.item, n: 0 });
        x.n++;
      });
    });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.n - a.n || a.key.localeCompare(b.key); });
  };

  // ---------- shops ----------
  K.store = function () { var s = db().set; return s.stores.filter(function (x) { return x.id === s.store; })[0] || s.stores[0]; };
  K.useStore = function (id) {
    var s = db().set, cur = K.store(), next = s.stores.filter(function (x) { return x.id === id; })[0];
    if (!next || next === cur) return;
    cur.aisles = s.aisles.slice();
    s.store = next.id; s.aisles = next.aisles.slice();
    S.changed();
  };
  K.addStore = function (name) {
    var s = db().set, st = { id: S.uid('s'), name: P.clean(name) || 'New shop', aisles: D.aisles.slice() };
    s.stores.push(st);
    K.useStore(st.id);
    return st;
  };
  K.delStore = function (id) {
    var s = db().set;
    if (s.stores.length < 2) return false;
    s.stores = s.stores.filter(function (x) { return x.id !== id; });
    if (s.store === id) { s.store = s.stores[0].id; s.aisles = s.stores[0].aisles.slice(); }
    S.changed();
    return true;
  };

  // ---------- not made in a while ----------
  K.rotate = function (limit) {
    var now = S.now();
    return db().recipes.filter(function (r) { return (r.fav || S.rating(r) >= 4 || r.cooked >= 2) && r.lastCooked && now - r.lastCooked > 30 * DAY; })
      .sort(function (a, b) { return a.lastCooked - b.lastCooked; }).slice(0, limit || 8);
  };
  K.sinceText = function (t) {
    var d = Math.round((S.now() - t) / DAY);
    return d < 60 ? Math.round(d / 7) + ' weeks' : Math.round(d / 30) + ' months';
  };

  // ---------- your numbers ----------
  K.stats = function () {
    var rs = db().recipes, cooks = [];
    rs.forEach(function (r) { r.journal.forEach(function (j) { cooks.push({ r: r, at: j.at, rating: j.rating }); }); });
    cooks.sort(function (a, b) { return a.at - b.at; });
    var days = {};
    cooks.forEach(function (c) { var d = S.day(c.at); days[d] = (days[d] || 0) + 1; });
    // Weeks in a row with at least one cook, counting back from this week (or last, if this week has none yet).
    var wk = S.weekStart(), streak = 0, hasWeek = function (start) { for (var k = 0; k < 7; k++) if (days[S.addDays(start, k)]) return true; return false; };
    if (!hasWeek(wk)) wk = S.addDays(wk, -7);
    while (hasWeek(wk) && streak < 520) { streak++; wk = S.addDays(wk, -7); }
    var month = S.day().slice(0, 7), year = S.day().slice(0, 4);
    var most = rs.filter(function (r) { return r.cooked; }).sort(function (a, b) { return b.cooked - a.cooked || (b.lastCooked || 0) - (a.lastCooked || 0); }).slice(0, 5);
    var best = rs.filter(function (r) { return S.rating(r); }).sort(function (a, b) { return S.rating(b) - S.rating(a) || b.cooked - a.cooked; }).slice(0, 5);
    var cuis = {};
    rs.forEach(function (r) { if (r.cuisine && r.cooked) cuis[r.cuisine] = (cuis[r.cuisine] || 0) + r.cooked; });
    var rated = cooks.filter(function (c) { return c.rating; });
    var left = db().left;
    return {
      recipes: rs.length, cooks: cooks.length, month: cooks.filter(function (c) { return S.day(c.at).slice(0, 7) === month; }).length,
      year: cooks.filter(function (c) { return S.day(c.at).slice(0, 4) === year; }).length, streak: streak, days: days,
      distinct: rs.filter(function (r) { return r.cooked; }).length, newThisYear: rs.filter(function (r) { return !r.sample && S.day(r.created).slice(0, 4) === year; }).length,
      avg: rated.length ? rated.reduce(function (a, c) { return a + c.rating; }, 0) / rated.length : 0, most: most, best: best,
      cuisines: Object.keys(cuis).sort(function (a, b) { return cuis[b] - cuis[a]; }).map(function (k) { return [k, cuis[k]]; }),
      eaten: left.filter(function (l) { return l.done === 'eaten'; }).length, tossed: left.filter(function (l) { return l.done === 'tossed'; }).length,
      first: cooks.length ? cooks[0].at : 0
    };
  };

  // ---------- recipes like this one ----------
  K.keysOf = function (r) {
    var out = {};
    r.ings.forEach(function (i) { if (i.group == null && i.item) { var k = P.key(i.item); if (k && !S.isStaple(k)) out[k.split(' ').pop()] = 1; } });
    return Object.keys(out);
  };
  function overlap(a, b) {
    if (!a.length || !b.length) return 0;
    var n = 0;
    a.forEach(function (x) { if (b.indexOf(x) >= 0) n++; });
    return n / (a.length + b.length - n);
  }
  K.similar = function (r, n) {
    var mine = K.keysOf(r), tags = S.allTags(r);
    return db().recipes.filter(function (x) { return x !== r && x.id !== r.forkOf && x.forkOf !== r.id; }).map(function (x) {
      return { r: x, s: overlap(mine, K.keysOf(x)) + 0.35 * overlap(tags, S.allTags(x)) };
    }).filter(function (x) { return x.s > 0.12; }).sort(function (a, b) { return b.s - a.s; }).slice(0, n || 4).map(function (x) { return x.r; });
  };

  // ---------- duplicates ----------
  function words(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 2 && ['the', 'and', 'with', 'my', 'version', 'best', 'easy', 'recipe'].indexOf(w) < 0; }); }
  K.pairKey = function (a, b) { return a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id; };
  K.dupes = function () {
    var rs = db().recipes, out = [], skip = db().set.notDup || [];
    for (var i = 0; i < rs.length; i++) for (var j = i + 1; j < rs.length; j++) {
      var a = rs[i], b = rs[j];
      if (skip.indexOf(K.pairKey(a, b)) >= 0) continue;
      // Two of the app's own recipes are different on purpose (a lesson's cookies and the sample cookies).
      if (a.sample && b.sample && a.sample !== b.sample) continue;
      var t = overlap(words(a.title), words(b.title)), g = overlap(K.keysOf(a), K.keysOf(b)), big = Math.min(K.keysOf(a).length, K.keysOf(b).length) >= 3;
      var same = a.title.toLowerCase().trim() === b.title.toLowerCase().trim() || (t >= 0.6 && (g >= 0.5 || !big)) || (big && g >= 0.8);
      if (same) out.push({ a: a, b: b, why: a.title.toLowerCase().trim() === b.title.toLowerCase().trim() ? 'Same name' : g >= 0.8 ? 'Almost the same ingredients' : 'Similar names and ingredients' });
    }
    return out;
  };
  // Fold `drop` into `keep`: its cooks, notes, ratings, favourite, collections and plan go across, then it is removed.
  K.merge = function (keep, drop) {
    keep.journal = keep.journal.concat(drop.journal).sort(function (a, b) { return b.at - a.at; });
    keep.cooked = (keep.cooked || 0) + (drop.cooked || 0);
    keep.lastCooked = Math.max(keep.lastCooked || 0, drop.lastCooked || 0) || undefined;
    if (!keep.rating && drop.rating) keep.rating = drop.rating;
    keep.fav = keep.fav || drop.fav;
    if (!keep.photo && drop.photo) keep.photo = drop.photo;
    if (!keep.family && drop.family) keep.family = drop.family;
    var dn = drop.notes || {}, lost = [];
    Object.keys(dn).forEach(function (id) {
      var line = drop.ings.filter(function (i) { return i.id === id; })[0] || drop.steps.filter(function (s) { return s.id === id; })[0];
      if (dn[id]) lost.push((line ? (line.raw || line.text || '').slice(0, 40) + ': ' : '') + dn[id]);
    });
    if (lost.length) keep.journal.unshift({ id: S.uid('j'), at: S.now(), rating: 0, text: 'Notes from "' + drop.title + '": ' + lost.join(' · '), photo: '', serves: keep.serves, ver: keep.vers.length });
    db().cols.forEach(function (c) { if (c.ids && c.ids.indexOf(drop.id) >= 0) { c.ids = c.ids.filter(function (x) { return x !== drop.id; }); if (c.ids.indexOf(keep.id) < 0) c.ids.push(keep.id); } });
    db().plan.forEach(function (e) { if (e.rid === drop.id) e.rid = keep.id; });
    db().left.forEach(function (l) { if (l.rid === drop.id) l.rid = keep.id; });
    db().recipes.forEach(function (r) { if (r.forkOf === drop.id) r.forkOf = keep.id; });
    S.remove(drop);
    S.changed();
  };

  // ---------- reading a step aloud ----------
  K.speakText = function (r, n, factor, sys) { return K.sayText(P.stepHTML(r.steps[n].text, r.ings, factor, sys, null)); };
  K.sayText = function (html) {
    return P.stripTags(html).replace(/°F/g, ' degrees Fahrenheit').replace(/°C/g, ' degrees Celsius').replace(/(\d)\s*[–-]\s*(\d)/g, '$1 to $2')
      .replace(/\btbsp\b/g, 'tablespoons').replace(/\btsp\b/g, 'teaspoons').replace(/\boz\b/g, 'ounces').replace(/\blb\b/g, 'pounds').replace(/(\d)\s?g\b/g, '$1 grams').replace(/(\d)\s?ml\b/g, '$1 milliliters');
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
