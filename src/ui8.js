// Hearth & Mise: cooking screens. Cook two at once, scale to what you have, make it…, leftover makeovers.
(function (HM) {
  'use strict';
  var U = HM.UI, S = HM.S, P = HM.P, esc = P.esc, ic = HM.Art.icon;
  var V = function () { return HM.V; }, db = function () { return HM.db; };

  // ---------- cook two at once ----------
  U.comboBtn = function (ids) {
    if (!ids || ids.length < 2) return '';
    return '<div class="pad-x combo"><button class="btn primary wide" data-act="cookboth">' + ic('pot') + 'Cook ' + (ids.length === 2 ? 'both' : 'all ' + ids.length) + ' together</button>' +
      '<p class="hint">One Cook Mode with every step in this order, each marked with its dish. Each dish keeps the servings you set on it.</p></div>';
  };

  // ---------- scale to what you have ----------
  U.haveLink = function (r) {
    return r.ings.some(function (i) { return i.q != null && i.item; }) ? '<button class="link havel" data-act="have" data-id="' + r.id + '">' + ic('scale') + 'Scale to what I have</button>' : '';
  };
  U.haveSheet = function () {
    var h = V().have || {}, r = S.get(h.rid);
    if (!r) return '';
    var list = r.ings.filter(function (i) { return i.q != null && i.item && i.group == null; }), ing = list.filter(function (i) { return i.id === h.ing; })[0];
    var html = '<div class="sh-h"><h2>Scale to what I have</h2></div><div class="sh-b"><p class="hint">Pick the food you have a set amount of, and say how much. The whole recipe is sized to it.</p><div class="chips wrap havechips">' +
      list.map(function (i) { return '<button class="chip' + (ing && ing.id === i.id ? ' on' : '') + '" data-act="haveing" data-v="' + i.id + '">' + esc(i.item) + '</button>'; }).join('') + '</div>';
    if (ing) {
      html += '<p class="small">The recipe uses <b class="mono">' + esc(P.fmtNum(ing.q) + (ing.q2 != null ? '–' + P.fmtNum(ing.q2) : '') + ' ' + (ing.u || '')) + '</b> ' + esc(ing.item) + '.</p>' +
        '<label class="fl">I have<input class="field" data-in="havet" data-f="havet" placeholder="e.g. ' + esc(ing.u ? '1.5 ' + ing.u : '3') + (ing.u && /cup|tbsp|tsp/.test(ing.u) ? ' or 200 g' : ing.u === 'lb' || ing.u === 'oz' ? ' or 700 g' : '') + '" value="' + esc(h.text || '') + '" autocomplete="off"></label>' +
        '<p class="haveout" id="haveout">' + U.haveOut(r, ing, h.text) + '</p>';
    }
    return html + '</div><div class="sh-f"><button class="btn primary wide" data-act="haveuse"' + (ing && HM.C2.factorFor(ing, h.text) ? '' : ' disabled') + '>Size the recipe to it</button></div>';
  };
  U.haveOut = function (r, ing, text) {
    if (!P.clean(text)) return 'Type a number, with its unit if it is different, like 2 cups, 450 g or 1 lb.';
    var f = HM.C2.factorFor(ing, text);
    if (!f) return 'Can\'t tell how that compares. Try the same unit the recipe uses.';
    return 'That is <b class="mono">' + U.multText(f) + '</b> the recipe: about <b class="mono">' + P.fmtNum(HM.C2.servesFor(r, f)) + '</b> ' + esc(r.yieldUnit || 'servings') + '.' + (f > 4 || f < 0.25 ? ' That is a big change; pan sizes and times will differ.' : '');
  };

  // ---------- make it… ----------
  U.makeSheet = function () {
    var m = V().make || {}, r = S.get(m.rid), C2 = HM.C2;
    if (!r) return '';
    var goal = m.goal || 'dairy', x = C2.makeIt(r, goal);
    var html = '<div class="sh-h"><h2>Make it…</h2></div><div class="sh-b"><div class="makeseg">' + U.seg(C2.goals.map(function (g) { return [g, C2.GOALS[g].name]; }), goal, 'makeg') + '</div>';
    if (!x.changes.length) html += '<p class="hint makenone">' + ic('check') + (C2.GOALS[goal].al && !x.left.length ? 'Already ' + C2.GOALS[goal].word + ' as far as the app can tell. Check labels: stock cubes and sauces can hide it.' : 'Nothing to change for this one.') + '</p>';
    else html += '<div class="makes">' + x.changes.map(function (c) {
      return '<div class="mk"><s class="mono">' + esc(c.from) + '</s><b>' + esc(c.to) + '</b>' + (c.note ? '<small>' + esc(c.note) + '</small>' : '') + '</div>';
    }).join('') + '</div>';
    if (x.left.length) html += '<p class="hint warn">' + ic('info') + 'Still has: ' + esc(x.left.join('; ')) + '. Change these yourself in the editor.</p>';
    if (goal === 'light' && x.bake) html += '<p class="hint">In baking, butter and oil stay as they are: they hold it together.</p>';
    if (x.changes.length) html += '<p class="hint">Makes a copy called "' + esc(x.title) + '" and opens it in the editor, steps changed too. Look it over, then save. The original stays as it is.</p>';
    return html + '</div><div class="sh-f"><button class="btn primary wide" data-act="makego"' + (x.changes.length ? '' : ' disabled') + '>' + ic('fork') + 'Make my copy</button></div>';
  };

  // ---------- leftover makeovers ----------
  U.makeovers = function (now) {
    var C2 = HM.C2, rows = now.filter(function (l) { return l.where === 'fridge'; }).map(function (l) { return { l: l, ideas: C2.makeovers(l.name) }; }).filter(function (x) { return x.ideas.length; }).slice(0, 4);
    if (!rows.length) return '';
    return U.lbl('Make something new') + rows.map(function (x) {
      return '<div class="card mkover"><b>The ' + esc(x.l.name.toLowerCase()) + ' could become</b><div class="chips wrap">' + x.ideas.slice(0, 4).map(function (d, k) {
        return '<button class="chip" data-act="mkover" data-id="' + x.l.id + '" data-v="' + k + '">' + ic('wand') + esc(d.t) + '</button>';
      }).join('') + '</div></div>';
    }).join('');
  };
  U.mkoverSheet = function (s) {
    var l = db().left.filter(function (x) { return x.id === s.id; })[0], d = l && HM.C2.makeovers(l.name)[s.v];
    if (!d) return '';
    var mine = HM.C2.yours(d, l.rid, l.name);
    return '<div class="sh-h"><h2>' + esc(d.t) + '</h2></div><div class="sh-b"><p class="small">From your ' + esc(l.name.toLowerCase()) + ':</p><p class="mkhow">' + esc(d.how) + '</p>' +
      '<p class="hint">Heat leftovers until steaming hot all the way through (165°F), and only once.</p>' +
      (mine.length ? U.lbl('From your recipes') + '<div class="picklist">' + mine.map(function (r) { return '<button class="pick" data-act="open" data-id="' + r.id + '"><span class="thumb sm">' + U.cover(r) + '</span><span><b>' + esc(r.title) + '</b><small>Use the leftovers in place of the fresh</small></span></button>'; }).join('') + '</div>' : '') +
      '</div><div class="sh-f"><button class="btn primary wide" data-act="leftdone" data-id="' + l.id + '" data-v="eaten">' + ic('check') + 'Used it up</button></div>';
  };

  // ---------- kitchen counter (sideways or tablet) ----------
  // Cook Mode's ingredients beside the step. Hidden on a phone held upright (style.css).
  U.ckSide = function (r, sc) {
    var checks = V().checks[r.id] || {};
    return '<aside class="ck-side"><h3>Ingredients</h3>' + r.ings.map(function (i) { return i.group != null ? '<div class="grp">' + esc(i.group) + '</div>' : U.ingRow(r, i, sc, checks); }).join('') + '</aside>';
  };

  // ---------- weekly backup (Settings) ----------
  U.bakSettings = function () {
    var s = db().set;
    return '<div class="srow"><span><b>Weekly backup to the phone</b><small>' + esc(HM.HOME.status()) + '</small></span>' + U.toggle(s.autoBak !== false, 'set', ' data-k="autoBak"') + '</div>' +
      (s.autoBak !== false ? '<button class="srow link-row" data-act="bakenow">' + ic('download') + '<span><b>Back up now</b><small>Into Download/Hearth &amp; Mise, where Files can see it.</small></span>' + ic('next') + '</button>' : '');
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
