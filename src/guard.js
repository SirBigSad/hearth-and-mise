// Hearth & Mise: guarding against mistakes. A check-up of each recipe (ingredients never used, foods the steps
// need that aren't listed, no oven temperature, odd amounts of baking soda), what to read before starting, what to
// take out ahead, whether the pantry has enough, baking in grams, scaling and high-altitude notes, warnings for a
// step (order, don't walk away, a check before moving on), common mistakes for the kind of dish, the "oops"
// notebook, the second-time card and swaps that fail in baking. No screen code; runs in node too.
(function (HM) {
  'use strict';
  var G = HM.G = {}, D = HM.D, P = HM.P, S = HM.S, K = HM.K;
  var db = function () { return HM.db; };
  var stepsText = function (r) { return r.steps.map(function (s) { return s.text; }).join(' \n '); };
  var ingText = function (i) { return [i.item, i.note, i.raw].filter(Boolean).join(' '); };

  G.on = function () { return db().set.guards !== false; };

  // ---------- what kind of recipe ----------
  var ovenText = function (r) { return stepsText(r).replace(/\b(dutch|french) oven\b|\boven[- ]?(proof|safe)\b|\bbaking (soda|powder|sheet|paper|dish|pan)\b/gi, ' '); };
  G.isOven = function (r) { return /\b(oven|bake|baked|roast|roasted|broil)\b/i.test(ovenText(r)); };
  G.isBaking = function (r) {
    if (r.course === 'Baking' || r.tags.some(function (t) { return /^(baking|bake|bread|cake|cookies|dessert)$/i.test(t); })) return G.isOven(r) || r.course === 'Baking';
    var items = r.ings.map(function (i) { return (i.item || '').toLowerCase(); }).join(' | ');
    return /\bflour\b/.test(items) && /baking (soda|powder)|yeast/.test(items) && G.isOven(r);
  };
  G.dish = function (r) {
    var t = ' ' + [r.title, r.course || '', r.tags.join(' ')].join(' ').toLowerCase() + ' ';
    for (var k = 0; k < D.dishTips.length; k++) {
      if (D.dishTips[k].k.some(function (w) { return new RegExp('[^a-z]' + P.reEsc(w) + '(e?s)?[^a-z]').test(t); })) return D.dishTips[k];
    }
    return null;
  };

  // ---------- one step ----------
  var first = function (list, text) { for (var k = 0; k < list.length; k++) if (list[k].re.test(text)) return list[k]; return null; };
  G.orderFor = function (text) { var x = first(D.orderTips, P.stripTags(text)); return x ? x.say : ''; };
  G.watchFor = function (text) { var x = first(D.watch, P.stripTags(text)); return x ? x.say : ''; };
  G.askFor = function (text) { var x = first(D.checks, P.stripTags(text)); return x ? x.q : ''; };

  // ---------- take it out ahead ----------
  G.ahead = function (r) {
    var out = [], seen = {}, bake = G.isBaking(r), meat = /\b(sear|roast|grill)\b/i.test(stepsText(r));
    r.ings.forEach(function (i) {
      if (i.group != null || !i.item) return;
      var t = ingText(i);
      D.ahead.forEach(function (a) {
        if (seen[a.what] || !a.re.test(t)) return;
        if (a.bakeOnly && !bake) return;
        if (a.meatOnly && !meat) return;
        if (a.soft && /\b(melted|beaten|cold|brushing|wash)\b/i.test(t)) return;
        seen[a.what] = 1;
        out.push({ what: a.what, mins: a.mins, how: a.how, soft: !!a.soft });
      });
    });
    return out;
  };
  // Things in the steps that take time, or catch people out.
  G.surprises = function (r) {
    var t = stepsText(r), it = r.ings.map(ingText).join(' | '), out = [];
    D.surprise.forEach(function (s) {
      if ((s.ing ? s.re.test(it) || s.re.test(t) : s.re.test(t)) && out.indexOf(s.say) < 0) out.push(s.say);
    });
    return out;
  };

  // ---------- baking soda and powder ----------
  function tsp(r, re, f) {
    var v = 0, any = false;
    r.ings.forEach(function (i) { if (i.group == null && i.item && re.test(i.item)) { var a = P.amount(i, f || 1); any = true; if (a && a.k === 'v') v += a.v; } });
    return any ? v : null;
  }
  G.leaven = function (r, f) {
    var out = [], soda = tsp(r, /baking soda|bicarbonate/i, f), powder = tsp(r, /baking powder/i, f), flourG = 0;
    r.ings.forEach(function (i) { if (i.group == null && K.isFlour(i.item)) flourG += K.grams(i, f || 1) || 0; });
    var cups = flourG / 125;
    if (soda != null && powder != null) out.push({ kind: 'info', text: 'This uses both baking soda and baking powder. They are not the same; read each label as you measure.' });
    if (soda && cups >= 0.5 && soda / cups > 0.8) out.push({ kind: 'warn', text: 'That is a lot of baking soda for the flour (usually about ¼ tsp per cup). Check the recipe didn\'t mean baking powder.' });
    if (powder && cups >= 0.5 && powder / cups > 2.6) out.push({ kind: 'warn', text: 'That is a lot of baking powder for the flour (usually 1 to 1½ tsp per cup). Check the amount.' });
    if (soda != null && !powder) {
      var all = r.ings.map(function (i) { return (i.item || '').toLowerCase(); }).join(' | ');
      if (!D.acidic.some(function (a) { return all.indexOf(a) >= 0; })) out.push({ kind: 'info', text: 'Baking soda needs something sour to work (buttermilk, yogurt, brown sugar, cocoa, lemon). This recipe has none listed: check it isn\'t meant to be baking powder.' });
    }
    return out;
  };

  // ---------- the recipe check-up ----------
  var NEEDS = [
    ['butter', /butter/], ['eggs', /\beggs?\b|yolk|white/, /\beggs?\b(?! ?plant)/], ['milk', /\bmilk\b/], ['flour', /flour/], ['sugar', /sugar|honey|syrup/],
    ['garlic', /garlic/], ['onion', /onion|shallot|scallion|leek/], ['lemon', /lemon/], ['lime', /lime/], ['cheese', /cheese|parmesan|pecorino|cheddar|mozzarella|feta|gruy|ricotta|parmigiano/],
    ['vinegar', /vinegar/], ['stock', /stock|broth|bouillon/], ['wine', /wine/], ['honey', /honey/], ['yogurt', /yogh?urt/],
    ['vanilla', /vanilla/], ['baking soda', /baking soda|bicarbonate/], ['baking powder', /baking powder/], ['yeast', /yeast/],
    ['soy sauce', /soy|tamari/], ['cinnamon', /cinnamon/], ['ginger', /ginger/], ['chocolate', /chocolate|cocoa/], ['cornstarch', /cornstarch|corn ?flour|starch/],
    ['tomato', /tomato/], ['parsley', /parsley/], ['basil', /basil/], ['cilantro', /cilantro|coriander/], ['thyme', /thyme/], ['rosemary', /rosemary/]
  ];
  G.checkup = function (r) {
    var out = [], st = stepsText(r).toLowerCase(), it = r.ings.map(function (i) { return ingText(i).toLowerCase(); }).join(' | ');
    // Foods the steps need that aren't listed.
    var missing = [];
    NEEDS.forEach(function (n) {
      var re = n[2] || new RegExp('\\b' + P.reEsc(n[0]) + '(e?s)?\\b');
      if (re.test(st) && !n[1].test(it)) missing.push(n[0]);
    });
    if (missing.length && r.ings.length) out.push({ kind: 'warn', text: 'The steps mention ' + listText(missing) + ', but ' + (missing.length > 1 ? 'they are' : 'it is') + ' not in the ingredients. Check how much you need before you start.' });
    // Ingredients the steps never use.
    if (r.steps.length >= 2) {
      var used = {};
      r.steps.forEach(function (s) { P.stepIngs(s.text, r.ings).forEach(function (n) { used[n] = 1; }); });
      var unused = [];
      r.ings.forEach(function (i, n) {
        if (i.group != null || !i.item || i.opt || used[n]) return;
        var k = P.key(i.item);
        if (!k || /\b(salt|pepper|water|oil|spray|garnish|serving)\b/.test(k + ' ' + (i.note || ''))) return;
        var words = k.split(' ').filter(function (w) { return w.length > 3 && !/^(extract|fresh|large|small|medium|ground|unsalted|salted|whole|chopped|dried|plain|packed|light|dark|powder|leaves|sauce|juice)$/.test(w); });
        if (!words.length) words = [k.split(' ').pop()];
        if (words.some(function (w) { return new RegExp('\\b' + P.reEsc(w.replace(/(es|s)$/, ''))).test(st); })) return;
        unused.push(i.item);
      });
      if (unused.length && unused.length <= 4) out.push({ kind: 'warn', text: cap(listText(unused)) + ': in the ingredients, but not named in the steps. Read through to see where ' + (unused.length > 1 ? 'they go' : 'it goes') + '.' });
    }
    // The oven with no temperature.
    if (G.isOven(r) && /\b(oven|bake|roast)\b/i.test(ovenText(r)) && !/\d\s*°|\d+ ?degrees|gas mark|\b\d{3}\s*(f|c)\b/i.test(st)) out.push({ kind: 'warn', text: 'The oven is used, but no temperature is given. Check the original recipe before you start.' });
    // Amounts missing.
    var noAmt = r.ings.filter(function (i) { return i.group == null && i.item && i.q == null && !i.opt && !/taste|garnish|serving|greasing|dusting|frying/i.test(ingText(i)); }).map(function (i) { return i.item; });
    if (noAmt.length && noAmt.length <= 4) out.push({ kind: 'info', text: 'No amount is given for ' + listText(noAmt) + '. Use your judgement and taste.' });
    // "Divided".
    var div = r.ings.filter(function (i) { return /\bdivided\b/i.test(ingText(i)); }).map(function (i) { return i.item; });
    if (div.length) out.push({ kind: 'info', text: cap(listText(div)) + ': "divided" means it goes in at more than one step. Don\'t add it all at once.' });
    return out.concat(G.leaven(r, 1));
  };
  function listText(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  G.listText = listText;
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  // ---------- scaling ----------
  G.scaleNotes = function (r, f) {
    if (Math.abs(f - 1) < 0.01) return [];
    var out = [], st = stepsText(r), items = r.ings.map(function (i) { return (i.item || '').toLowerCase(); }).join(' | ');
    if (f > 1.2) {
      out.push('Salt and strong spices: add about three quarters of the new amount, then taste and add the rest if it needs it.');
      if (/\b(sear|brown|fry)\b/i.test(st)) out.push('Brown the meat in batches. A crowded pan steams instead of browning.');
      if (G.isOven(r)) out.push('Cooking time does not double. A bigger pan or more pans may need a little longer; check early and go by how it looks.');
      if (/yeast/.test(items)) out.push('Yeast: use a little less than the doubled amount; rising takes about the same time.');
      if (G.isBaking(r)) out.push('For cakes, bake in two pans rather than one deeper one.');
      if (/\b(simmer|boil|reduce)\b/i.test(st)) out.push('A fuller pot takes longer to come to a boil and to reduce.');
    } else if (f < 0.9) {
      out.push('Use a smaller pan, or the food spreads thin and burns.');
      if (G.isOven(r) || /\b(simmer|boil|reduce)\b/i.test(st)) out.push('Smaller amounts cook faster. Check a few minutes early.');
      var egg = r.ings.filter(function (i) { return /\beggs?\b/.test(i.item || '') && i.q != null && Math.abs(i.q * f - Math.round(i.q * f)) > 0.1; })[0];
      if (egg) out.push('Half an egg: beat one egg in a cup and use half, about 2 tablespoons.');
    }
    return out;
  };

  // ---------- high altitude ----------
  G.altitude = function (r) {
    var alt = +db().set.alt || 0;
    if (alt < 2500) return null;
    var boil = Math.round(212 - alt / 500), band = null;
    D.altitude.forEach(function (b) { if (alt >= b.from) band = b; });
    var st = stepsText(r);
    return { alt: alt, boil: boil, boilC: Math.round((boil - 32) * 5 / 9), bake: G.isBaking(r) ? band : null, boils: /\b(boil|simmer|poach|blanch)\b/i.test(st) };
  };

  // ---------- grams for baking ----------
  G.grams = function (r) { return db().set.bakeGrams !== false && G.isBaking(r); };
  // An ingredient's amount as shown: in baking, dry things measured by the cup show grams first.
  G.show = function (r, i, f, sys) {
    var sh = P.show(i, f, sys);
    if (sys !== 'us' || !G.grams(r) || i.q == null || !D.units[i.u] || D.units[i.u].t !== 'v' || D.units[i.u].f < 12) return sh;
    if (!P.density(i.item) || P.isLiquid(i.item)) return sh;
    var m = P.show(i, f, 'metric');
    if (!/\d\s*k?g$/.test(m.qty)) return sh;
    return { qty: m.qty, alt: sh.qty, item: sh.item, note: sh.note, grams: true };
  };

  // ---------- the pan and the oven ----------
  // The oven temperature the steps ask for, and what to do with the pan you use: { temp, unit, pan, advice, to }.
  G.ovenTemp = function (r) {
    var m = ovenText(r).match(/(\d{3})\s*°?\s*(F|C)\b/i) || ovenText(r).match(/(\d{3})\s*degrees\s*(F|C)?/i);
    return m ? { t: +m[1], u: (m[2] || (+m[1] > 260 ? 'F' : 'C')).toUpperCase() } : null;
  };
  G.panNote = function (r) {
    if (!G.isOven(r)) return null;
    var kind = db().set.pan || 'metal', p = D.panKinds.filter(function (x) { return x[0] === kind; })[0] || D.panKinds[0], t = G.ovenTemp(r);
    var out = { pan: p[1], kind: p[0], advice: p[2], temp: t, to: null };
    if (t && (kind === 'dark' || kind === 'glass') && G.isBaking(r)) out.to = t.u === 'F' ? (t.t - 25) + '°F' : (t.t - 15) + '°C';
    return out;
  };

  // ---------- the pantry: do I have enough ----------
  G.enough = function (r, f) {
    var out = [];
    r.ings.forEach(function (i) {
      if (i.group != null || !i.item || i.q == null) return;
      var k = P.key(i.item);
      var p = db().pantry.filter(function (x) { return x.amt && x.have !== false && (x.key === k || k.indexOf(x.key) >= 0 && x.key.length > 3 || x.key.indexOf(k) >= 0 && k.length > 3); })[0];
      if (!p) return;
      var have = P.line(p.amt + (/[a-z]/i.test(p.amt) ? ' ' : ' ') + p.name);
      if (have.q == null) have = P.line(p.amt);
      var need = P.amount(i, f || 1), got = P.amount(have, 1);
      if (!need || !got) return;
      var nk = need.k === 'c' ? 'c:' + (need.u || '') : need.k, gk = got.k === 'c' ? 'c:' + (got.u || '') : got.k;
      var nv = need.v2 != null ? need.v2 : need.v, gv = got.v;
      if (nk !== gk) {
        var ng = K.grams(i, f || 1), gg = K.grams(have, 1);
        if (ng == null || gg == null) return;
        nv = ng; gv = gg;
      }
      if (gv < nv * 0.98) out.push({ item: i.item, need: P.lineText(i, f || 1, db().set.units), have: p.amt });
    });
    return out;
  };

  // ---------- read it all first ----------
  // Everything worth knowing before Cook Mode starts: [{ icon, text, kind }].
  G.readFirst = function (r, f) {
    var out = [];
    G.surprises(r).forEach(function (s) { out.push({ icon: 'clock', text: s }); });
    G.ahead(r).forEach(function (a) { out.push({ icon: 'timer', text: 'Take the ' + a.what + ' out ahead: ' + a.how, mins: a.mins, what: a.what }); });
    G.enough(r, f || 1).forEach(function (e) { out.push({ icon: 'jar', kind: 'warn', text: 'You need ' + e.need + '; your pantry says ' + e.have + '.' }); });
    G.checkup(r).filter(function (c) { return c.kind === 'warn'; }).forEach(function (c) { out.push({ icon: 'info', kind: 'warn', text: c.text }); });
    var al = G.altitude(r);
    if (al && (al.bake || al.boils)) out.push({ icon: 'therm', text: 'At ' + al.alt.toLocaleString() + ' ft: ' + (al.bake ? al.bake.oven : 'water boils at ' + al.boil + '°F, so boiling takes a little longer.') });
    return out;
  };

  // ---------- the oops notebook ----------
  G.oopsOf = function (id) { return D.oops.filter(function (o) { return o.id === id; })[0] || D.oops[D.oops.length - 1]; };
  G.oopsAdd = function (r, stepId, id, text) {
    if (!Array.isArray(r.oops)) r.oops = [];
    var e = { id: S.uid('o'), step: stepId, what: id, text: String(text || '').trim(), at: S.now() };
    r.oops.unshift(e);
    S.changed();
    return e;
  };
  G.oopsFor = function (r, stepId) { return (r.oops || []).filter(function (o) { return o.step === stepId && !o.fixed; })[0] || null; };
  G.oopsFix = function (r, id) { (r.oops || []).forEach(function (o) { if (o.id === id) o.fixed = S.now(); }); S.changed(); };
  G.oopsAll = function () {
    var out = [];
    db().recipes.forEach(function (r) { (r.oops || []).forEach(function (o) { out.push({ r: r, o: o, n: r.steps.map(function (s) { return s.id; }).indexOf(o.step) }); }); });
    return out.sort(function (a, b) { return (!!a.o.fixed - !!b.o.fixed) || b.o.at - a.o.at; });
  };

  // ---------- the second time ----------
  G.second = function (r) {
    if (!r.journal.length) return null;
    var j = r.journal[0], ver = j.ver || 0;
    var changes = r.vers.filter(function (v) { return v.n > ver; }).map(function (v) { return v.why; });
    var oops = (r.oops || []).filter(function (o) { return !o.fixed; });
    return { at: j.at, rating: j.rating, text: j.text, serves: j.serves, taste: HM.W ? HM.W.tasteNote(r) : null, changes: changes, oops: oops, n: r.journal.length };
  };

  // ---------- swaps in baking ----------
  G.swapRisk = function (item, s) {
    var t = s[0] + ' ' + s[1];
    for (var k = 0; k < D.swapRisk.length; k++) {
      var x = D.swapRisk[k];
      if (x.when.test(t) && (!x.item || x.item.test(item || ''))) return x.why;
    }
    return '';
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
