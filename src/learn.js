// Hearth & Mise: help for new cooks. How hard a recipe is, what to know before starting, a tip for each step,
// splitting a step into single actions, what to do while waiting, the ingredient guide and the lessons.
// No screen code; runs in node too.
(function (HM) {
  'use strict';
  var L = HM.L = {}, D = HM.D, P = HM.P, S = HM.S, K = HM.K;
  var db = function () { return HM.db; };

  L.on = function () { return db().set.beginner !== false; };

  // ---------- how hard is it ----------
  var HARD = ['temper', 'fold', 'emulsify', 'caramelize', 'deglaze', 'knead', 'proof', 'braise', 'flambe', 'confit', 'julienne', 'blind bake', 'deep fry', 'reduce'];
  var MEDIUM = ['sear', 'roast', 'saute', 'stirfry', 'whisk', 'cream', 'brownbutter', 'bloom', 'blanch', 'poach', 'mince'];
  L.level = function (r) {
    var steps = r.steps.length, ings = r.ings.filter(function (i) { return i.group == null && i.item; }).length, total = S.total(r) || 0;
    var text = r.steps.map(function (s) { return s.text; }).join(' '), techs = K.techFind(text), why = [];
    var score = 0;
    score += Math.max(0, steps - 5) * 0.6;
    score += Math.max(0, ings - 8) * 0.35;
    if (total > 90) { score += 2; why.push('long cook'); } else if (total > 50) score += 1;
    techs.forEach(function (k) {
      if (HARD.indexOf(k) >= 0) { score += 2; why.push((D.techs[k] && D.techs[k].name.toLowerCase()) || k); }
      else if (MEDIUM.indexOf(k) >= 0) score += 0.5;
    });
    if (/\byeast\b/i.test(r.ings.map(function (i) { return i.item || ''; }).join(' '))) { score += 2; why.push('yeast dough'); }
    if (/deep[- ]fry|candy thermometer|soft ball|hard crack/i.test(text)) { score += 2; why.push('hot oil or sugar'); }
    if (r.tags.indexOf('Easy') >= 0) score = Math.min(score, 1.5);
    var n = score < 2.5 ? 1 : score < 5.5 ? 2 : 3;
    return { n: n, word: ['', 'Easy', 'Medium', 'Harder'][n], why: why.slice(0, 2), score: score };
  };

  // ---------- before you start ----------
  // Tools, skills, and an honest time for a first go.
  L.before = function (r) {
    var m = K.mise(r, 1, 'us'), text = r.steps.map(function (s) { return s.text; }).join(' ').toLowerCase(), tools = [];
    var add = function (t) { if (tools.indexOf(t) < 0) tools.push(t); };
    m.tools.forEach(function (t) { add(t.text); });
    if (m.cut.length) add('Knife and cutting board');
    if (/\boven\b|\bbake\b|\broast\b/.test(text)) add(/sheet|baking sheet|tray/.test(text) ? 'Baking sheet' : 'Oven-safe dish or pan');
    if (/skillet|frying pan|\bpan\b/.test(text) && !/sheet pan|loaf pan|cake pan|baking pan/.test(text)) add('Frying pan');
    if (/\bpot\b|saucepan/.test(text)) add('Pot with a lid');
    if (/\bbowl\b/.test(text)) add('Mixing bowl');
    if (/whisk/.test(text)) add('Whisk or fork');
    if (/colander|drain/.test(text)) add('Colander');
    if (/blend/.test(text)) add('Blender');
    if (/loaf pan|9 x 5/.test(text)) add('Loaf pan');
    if (/thermometer|reads \d|165°f/.test(text)) add('Thermometer');
    if (r.ings.some(function (i) { return i.q != null && /tsp|tbsp|cup/.test(i.u || ''); })) add('Measuring cups and spoons');
    var skills = K.techFind(text).map(function (k) { return { k: k, name: D.techs[k].name }; });
    var listed = S.total(r) || K.recipeMins(r);
    var prepSlow = Math.round((r.prep || Math.max(5, m.cut.length * 3)) * 1.5);
    var first = Math.max(listed, prepSlow + (r.cook || Math.max(0, listed - (r.prep || 0))));
    return { tools: tools.slice(0, 9), skills: skills.slice(0, 6), listed: listed, first: Math.round(first / 5) * 5, wash: 10 + Math.min(15, tools.length * 2), level: L.level(r) };
  };

  // ---------- a tip for a step ----------
  L.tipFor = function (text) {
    var t = String(text || '').toLowerCase();
    for (var k = 0; k < D.stepTips.length; k++) if (D.stepTips[k].w.some(function (w) { return t.indexOf(w) >= 0; })) return D.stepTips[k];
    return null;
  };

  // ---------- one action at a time ----------
  // Where a step can be cut into sentences, never inside a tag, never inside a button.
  function cuts(s) {
    var out = [], tag = false, depth = 0, i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      if (c === '<') {
        tag = true;
        if (/^<button\b/i.test(s.slice(i, i + 8))) depth++;
        else if (/^<\/button>/i.test(s.slice(i, i + 9))) depth = Math.max(0, depth - 1);
        continue;
      }
      if (c === '>') { tag = false; continue; }
      if (tag || depth) continue;
      if ((c === '.' || c === '!' || c === '?' || c === ';') && s.charAt(i + 1) === ' ') {
        var j = i + 1;
        while (s.charAt(j) === ' ') j++;
        var rest = s.slice(j);
        if (/^(<[^>]+>)*[A-Z]/.test(rest) && !/\b(approx|e\.g|i\.e|no|oz|lb|tsp|tbsp)\.$/i.test(s.slice(Math.max(0, i - 6), i + 1))) out.push([i + 1, j]);
      }
    }
    return out;
  }
  L.split = function (s) {
    s = String(s || '');
    var cs = cuts(s), parts = [], at = 0;
    cs.forEach(function (c) { parts.push(s.slice(at, c[0]).trim()); at = c[1]; });
    parts.push(s.slice(at).trim());
    // Very short bits stay with the one before.
    var out = [];
    parts.forEach(function (p) { if (out.length && P.stripTags(p).length < 18) out[out.length - 1] += ' ' + p; else if (p) out.push(p); });
    return out.length ? out : [s];
  };

  // ---------- while you wait ----------
  L.whileWait = function (r, n, f, sys) {
    var s = r.steps[n];
    if (!s) return null;
    var wait = P.timers(s.text).reduce(function (a, t) { return a + t.sec; }, 0) / 60, text = s.text.toLowerCase();
    var boil = /bring (it |the water |them )?to (a|the) boil|pot of (salted )?water|bring to a simmer/.test(text);
    if (boil && wait < 8) wait = 10;
    if (wait < 4) return null;
    // Prep for the steps still to come, that this step doesn't need.
    var later = {};
    r.steps.slice(n + 1).forEach(function (x) { P.stepIngs(x.text, r.ings).forEach(function (i) { later[r.ings[i].id] = 1; }); });
    P.stepIngs(s.text, r.ings).forEach(function (i) { delete later[r.ings[i].id]; });
    var m = K.mise(r, f || 1, sys || 'us'), tasks = [];
    m.cut.concat(m.ready).forEach(function (x) { if (later[x.id] && tasks.length < 3) tasks.push(x.text.charAt(0).toLowerCase() + x.text.slice(1)); });
    if (!tasks.length) m.measure.forEach(function (x) { if (later[x.id] && tasks.length < 2) tasks.push('measure out ' + x.text); });
    if (!tasks.length && n < r.steps.length - 1) tasks.push('read the next step');
    tasks.push('wash up what you have used');
    return { mins: Math.round(wait), boil: boil, tasks: tasks };
  };

  // ---------- the ingredient guide ----------
  L.ingFind = function (item) {
    var t = ' ' + String(item || '').toLowerCase() + ' ', best = null, bl = 0;
    D.ingInfo.forEach(function (x) {
      x.k.forEach(function (k) {
        var i = t.indexOf(k);
        if (i < 0 || /[a-z]/.test(t.charAt(i - 1))) return;
        if (k.length > bl) { best = x; bl = k.length; }
      });
    });
    return best;
  };

  // ---------- lessons ----------
  L.recipeFor = function (key) { return db().recipes.filter(function (r) { return r.sample === key; })[0] || null; };
  L.lessons = function () {
    return D.lessons.map(function (l) { var r = L.recipeFor(l.key); return { l: l, r: r, done: !!(r && r.cooked) }; });
  };
  L.next = function () { var ls = L.lessons(); for (var k = 0; k < ls.length; k++) if (!ls[k].done) return ls[k]; return null; };
  L.doneCount = function () { return L.lessons().filter(function (x) { return x.done; }).length; };
  // The lesson's recipe, put back in the library if it was removed.
  L.ensure = function (key) {
    var r = L.recipeFor(key);
    if (r) return r;
    var x = D.easy.filter(function (e) { return e.key === key; })[0];
    if (!x) return null;
    r = S.sampleRecipe(x);
    db().recipes.push(r);
    S.changed();
    return r;
  };
  // Older kitchens get the easy recipes once, and each later batch of lesson recipes once too.
  L.addEasy = function () {
    var d = db(), seen = Array.isArray(d.set.easyKeys) ? d.set.easyKeys : [];
    // Kitchens from before the list: the first batch was already offered.
    if (d.set.easyIn && !seen.length) seen = D.easy.filter(function (x) { return !x.v2; }).map(function (x) { return x.key; });
    var n = 0;
    D.easy.forEach(function (x) {
      if (seen.indexOf(x.key) >= 0) return;
      seen.push(x.key);
      if (!L.recipeFor(x.key)) { d.recipes.push(S.sampleRecipe(x)); n++; }
    });
    var changed = !d.set.easyIn || seen.length !== (d.set.easyKeys || []).length;
    d.set.easyIn = true;
    d.set.easyKeys = seen;
    if (changed) S.changed();
    return n;
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
