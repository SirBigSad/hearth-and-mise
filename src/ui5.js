// Hearth & Mise: the screens for fewer mistakes. The "watch out for" card on a recipe, "read it all first" before
// Cook Mode, last time's notes, scaling and baking notes, warnings in steps, Cook Mode's check before moving on,
// timers for each step, the oops button and notebook, baking problems, seasoning and why things work. Each returns HTML.
(function (HM) {
  'use strict';
  var U = HM.UI, G = HM.G, W = HM.W, K = HM.K, P = HM.P, S = HM.S, D = HM.D, A = HM.Art, esc = P.esc, ic = A.icon;
  var V = function () { return HM.V; };
  var db = function () { return HM.db; };
  var srow = function (act, icon, title, sub, extra) { return '<button class="srow link-row" data-act="' + act + '"' + (extra || '') + '>' + ic(icon) + '<span><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + ic('next') + '</button>'; };
  var minsText = function (m) { return m >= 60 * 12 ? 'the day before' : m >= 60 ? Math.round(m / 60) + ' hour' + (m >= 120 ? 's' : '') + ' ahead' : m + ' minutes ahead'; };

  // ---------- the "watch out for" card on a recipe ----------
  U.guardItems = function (r, sc) {
    var out = [];
    G.checkup(r).forEach(function (c) { out.push({ icon: c.kind === 'warn' ? 'info' : 'note', warn: c.kind === 'warn', text: c.text }); });
    G.enough(r, sc.f).forEach(function (e) { out.push({ icon: 'jar', warn: true, text: 'You need ' + e.need + '; your pantry says ' + e.have + '.' }); });
    G.ahead(r).forEach(function (a) { out.push({ icon: 'clock', text: '<b>Take the ' + esc(a.what) + ' out ' + minsText(a.mins) + '.</b> ' + esc(a.how), html: true, ahead: a }); });
    G.surprises(r).forEach(function (s) { out.push({ icon: 'clock', text: s }); });
    var pn = G.panNote(r);
    if (pn && G.isBaking(r) && pn.kind !== 'metal') out.push({ icon: 'grid', text: 'Your pan (' + pn.pan.toLowerCase() + '): ' + (pn.to ? 'bake at ' + pn.to + ' instead of ' + pn.temp.t + '°' + pn.temp.u + '. ' : '') + pn.advice });
    var al = G.altitude(r);
    if (al && al.bake) out.push({ icon: 'therm', text: '<b>At ' + al.alt.toLocaleString() + ' ft.</b> ' + esc(al.bake.leaven + ' ' + al.bake.sugar + ' ' + al.bake.liquid + ' ' + al.bake.oven), html: true });
    else if (al && al.boils) out.push({ icon: 'therm', text: 'At ' + al.alt.toLocaleString() + ' ft water boils at ' + al.boil + '°F (' + al.boilC + '°C), so pasta, rice and boiled things take a little longer.' });
    return out;
  };
  U.guardCard = function (r, sc) {
    if (!G.on()) return '';
    var items = U.guardItems(r, sc), dish = G.dish(r), open = (V().gopen || {})[r.id];
    if (!items.length && !dish) return '';
    var warn = items.filter(function (x) { return x.warn; }).length, n = items.length + (dish ? dish.tips.length : 0);
    var row = function (x) { return '<div class="gitem' + (x.warn ? ' warn' : '') + '">' + ic(x.icon) + '<p>' + (x.html ? x.text : esc(x.text)) +
      (x.ahead && x.ahead.mins <= 120 ? ' <button class="link" data-act="aheadt" data-sec="' + x.ahead.mins * 60 + '" data-label="' + esc(x.ahead.what.charAt(0).toUpperCase() + x.ahead.what.slice(1)) + ' ready" data-tid="ahead-' + r.id + '-' + esc(x.ahead.what) + '">Remind me</button>' : '') + '</p></div>'; };
    var html = '<div class="card guard' + (warn ? ' hasw' : '') + (open ? ' open' : '') + '"><button class="g-h" data-act="gopen" data-id="' + r.id + '">' + ic(warn ? 'info' : 'eye') +
      '<span><b>' + (warn ? 'Check before you start' : 'Watch out for') + '</b><small>' + (warn ? warn + ' thing' + (warn > 1 ? 's' : '') + ' to check · ' : '') + n + ' tip' + (n > 1 ? 's' : '') + ' for this recipe</small></span>' + ic(open ? 'up' : 'down') + '</button>';
    if (!open) {
      var first = items.filter(function (x) { return x.warn; })[0];
      return html + (first ? row(first) : '') + '</div>';
    }
    html += items.map(row).join('');
    if (dish) html += '<div class="g-dish"><small>Common mistakes: ' + esc(dish.name.toLowerCase()) + '</small><ul>' + dish.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
    return html + '<button class="link g-read" data-act="readfirst" data-id="' + r.id + '">' + ic('book') + 'Read it all first</button></div>';
  };

  // ---------- read it all first ----------
  U.readFirst = function (r) {
    var sc = U.scaleOf(r), items = U.guardItems(r, sc), dish = G.dish(r), wait = r.steps.map(function (s, n) { return { n: n, w: G.watchFor(s.text), o: G.orderFor(s.text) }; });
    var html = '<div class="sh-h"><h2>Read it all first</h2></div><div class="sh-b readf"><p class="hint">Most mistakes happen because something in step 5 was a surprise. One read-through, about a minute.</p>';
    if (items.length) html += '<div class="lbl"><span>Before you start</span></div>' + items.map(function (x) {
      return '<div class="gitem' + (x.warn ? ' warn' : '') + '">' + ic(x.icon) + '<p>' + (x.html ? x.text : esc(x.text)) + (x.ahead && x.ahead.mins <= 120 ? ' <button class="link" data-act="aheadt" data-sec="' + x.ahead.mins * 60 + '" data-label="' + esc(x.ahead.what.charAt(0).toUpperCase() + x.ahead.what.slice(1)) + ' ready" data-tid="ahead-' + r.id + '-' + esc(x.ahead.what) + '">Remind me</button>' : '') + '</p></div>';
    }).join('');
    var gc = U.gearChips(r);
    if (gc) html += '<div class="lbl"><span>Get these out (tap one to see it)</span></div>' + gc;
    html += '<div class="lbl"><span>The steps</span></div><ol class="rf-steps">' + r.steps.map(function (s, n) {
      var w = wait[n], oo = G.oopsFor(r, s.id);
      return '<li><p>' + esc(P.stripTags(s.text)) + '</p>' + (w.w ? '<small class="rf-w">' + ic('bell') + 'Stay at the stove here. ' + esc(w.w) + '</small>' : '') + (oo ? '<small class="rf-w oops">' + ic('note') + 'Last time: ' + esc(G.oopsOf(oo.what).w.toLowerCase()) + (oo.text ? ', "' + esc(oo.text) + '"' : '') + '</small>' : '') + '</li>';
    }).join('') + '</ol>';
    if (dish) html += '<div class="lbl"><span>Where ' + esc(dish.name.toLowerCase()) + ' usually goes wrong</span></div><ul class="rf-tips">' + dish.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    return html + '</div><div class="sh-f"><button class="btn" data-act="closesheet">Not now</button><button class="btn primary" data-act="cookgo" data-id="' + r.id + '">Start cooking' + ic('next') + '</button></div>';
  };

  // ---------- last time ----------
  U.secondCard = function (r, dark) {
    var x = G.on() ? G.second(r) : null;
    if (!x) return U.tasteCard(r, dark);
    var lines = [];
    if (x.taste) lines.push('<p><b>It was ' + esc(x.taste.words.join(' and ')) + '.</b> ' + esc(x.taste.next.join(' ')) + '</p>');
    if (x.text) lines.push('<p class="q">"' + esc(x.text.length > 220 ? x.text.slice(0, 217) + '…' : x.text) + '"</p>');
    x.oops.slice(0, 3).forEach(function (o) {
      var n = r.steps.map(function (s) { return s.id; }).indexOf(o.step);
      lines.push('<p>' + ic('note') + 'Step ' + (n + 1) + ': ' + esc(G.oopsOf(o.what).w.toLowerCase()) + (o.text ? ', "' + esc(o.text) + '"' : '') + '</p>');
    });
    if (x.changes.length) lines.push('<p class="faint">Changed since: ' + esc(x.changes.slice(0, 3).join('; ')) + '</p>');
    if (!lines.length) return '';
    return '<div class="tlast second' + (dark ? ' dark' : '') + '">' + ic('history') + '<div><b>Last time, ' + esc(U.ago(x.at)) + (x.rating ? ' · ' + x.rating + '★' : '') + '</b>' + lines.join('') + '</div></div>';
  };

  // ---------- scaling, baking, ingredient rows ----------
  U.scaleWarn = function (r, sc) {
    if (!G.on()) return '';
    var notes = G.scaleNotes(r, sc.f);
    if (!notes.length) return '';
    return '<div class="card swarn">' + ic('scale') + '<div><b>' + (sc.f > 1 ? 'Making more' : 'Making less') + ' (' + U.multText(sc.f) + ')</b><ul>' + notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div></div>';
  };
  U.bakeBanner = function (r, sc) {
    if (!G.on() || !G.isBaking(r)) return '';
    var grams = G.grams(r) && sc.sys === 'us';
    return '<div class="bakeb">' + ic('scale') + '<div><b>Baking: measure exactly.</b><p>' + (grams ? 'Flour and other dry things show in grams, the most accurate way; cups are in brackets. ' : '') +
      'Spoon flour into the cup and level it; scooping packs in too much. Check off each line as you measure it.</p>' +
      '<button class="link" data-act="fixtab" data-v="bake">' + ic('info') + 'Baking problems and fixes</button></div></div>';
  };
  U.ingTag = function (r, i) {
    if (!G.on() || !i.item) return '';
    if (/baking soda|bicarbonate/i.test(i.item)) return '<span class="ltag">soda, not powder</span>';
    if (/baking powder/i.test(i.item)) return '<span class="ltag">powder, not soda</span>';
    if (/\bkosher salt\b/i.test(i.item)) return '<span class="ltag">half if using table salt</span>';
    if (/\bdivided\b/i.test(i.note || '')) return '<span class="ltag">used twice</span>';
    return '';
  };

  // ---------- inside a step ----------
  U.stepGuard = function (r, s, dark) {
    if (!G.on()) return '';
    var o = G.orderFor(s.text), w = G.watchFor(s.text), out = '';
    if (w) out += '<div class="sguard watch' + (dark ? ' dark' : '') + '">' + ic('bell') + '<span><b>Don\'t walk away.</b> ' + esc(w) + (dark ? ' If you leave the app, a timer calls you back in a minute.' : '') + '</span></div>';
    if (o) out += '<div class="sguard' + (dark ? ' dark' : '') + '">' + ic('info') + '<span>' + esc(o) + '</span></div>';
    return out + U.oopsNote(r, s.id, dark);
  };
  U.oopsNote = function (r, stepId, dark) {
    var o = G.oopsFor(r, stepId);
    if (!o) return '';
    var x = G.oopsOf(o.what);
    return '<div class="sguard oops' + (dark ? ' dark' : '') + '">' + ic('note') + '<span><b>' + esc(x.tip) + '</b>' + (o.text ? '<small>"' + esc(o.text) + '"</small>' : '') +
      '<button class="link" data-act="oopsfix" data-rid="' + r.id + '" data-id="' + o.id + '">' + ic('check') + 'It went fine this time</button></span></div>';
  };
  // Cook Mode: big buttons for the step's timers.
  U.stepTimers = function (r, n) {
    var ts = P.timers(r.steps[n].text).slice(0, 3);
    if (!ts.length) return '';
    var running = db().timers.filter(function (t) { return !t.gone; });
    return '<div class="stimers">' + ts.map(function (t, k) {
      var key = r.id + '-' + n + '-' + k, on = running.filter(function (x) { return x.key === key; })[0];
      if (on) return '<button class="stimer on" data-act="timers">' + ic(on.rang ? 'bell' : 'timer') + '<span class="mono" data-tl="' + on.id + '">' + (on.rang ? 'Done' : P.fmtDur(HM.COOK.left(on) / 1000)) + '</span><small>' + esc(t.text) + '</small></button>';
      return '<button class="stimer" data-act="timer" data-sec="' + t.sec + '" data-label="' + esc(HM.COOK.shortName(r.title) + ', step ' + (n + 1)) + '" data-tid="' + key + '">' + ic('timer') + '<span>Start ' + esc(t.text) + '</span></button>';
    }).join('') + '</div>';
  };

  // ---------- Cook Mode: a check before moving on ----------
  // What to ask before leaving a step: { q, need: [ing index] (baking lines not yet checked off) } or null.
  U.gate = function (r, c) {
    if (!G.on() || c.done) return null;
    var s = r.steps[c.step], q = G.askFor(s.text), need = [];
    if (G.isBaking(r)) {
      var ch = V().checks[r.id] || {};
      need = P.stepIngs(s.text, r.ings).filter(function (k) { return !ch[r.ings[k].id]; });
    }
    if (!q && !need.length) return null;
    return { q: q, need: need };
  };
  U.gateCard = function (r, c) {
    var g = U.gate(r, c), sc = U.scaleOf(r);
    if (!g) return '';
    return '<div class="scrim" data-act="gateno"></div><div class="gate">' + ic('check') + '<h3>Before you go on</h3>' +
      (g.need.length ? '<p>Have you measured these? Tap each one as it goes in.</p><div class="ck-chips">' + g.need.map(function (k) {
        var ing = r.ings[k], sh = G.show(r, ing, sc.f, sc.sys);
        return '<button class="ckchip" data-act="check" data-rid="' + r.id + '" data-id="' + ing.id + '">' + esc((sh.qty ? sh.qty + ' ' : '') + sh.item) + '</button>';
      }).join('') + '</div>' : '') +
      (g.q ? '<p class="gq">' + esc(g.q) + '</p>' : '') +
      '<div class="row-btns"><button class="btn dark big" data-act="gateno">Not yet</button><button class="btn primary big" data-act="gateyes">Yes, go on</button></div></div>';
  };

  // ---------- oops ----------
  U.oopsSheet = function (r, stepId) {
    var n = r.steps.map(function (s) { return s.id; }).indexOf(stepId), pick = V().oopsPick || '';
    return '<div class="sh-h"><h2>Oops on step ' + (n + 1) + '</h2></div><div class="sh-b"><p class="hint">Note what went wrong. Next time, this step reminds you before it happens again. For a fix right now, see Help.</p>' +
      '<div class="chips wrap">' + D.oops.map(function (o) { return '<button class="chip' + (pick === o.id ? ' on' : '') + '" data-act="oopspick" data-v="' + o.id + '">' + esc(o.w) + '</button>'; }).join('') + '</div>' +
      '<textarea class="field" data-f="oopstext" rows="2" placeholder="What happened? (optional)">' + esc(V().oopsText || '') + '</textarea></div>' +
      '<div class="sh-f"><button class="btn" data-act="fixes">Help, fix it</button><button class="btn primary" data-act="oopssave" data-id="' + r.id + '" data-v="' + stepId + '"' + (pick ? '' : ' disabled') + '>Save for next time</button></div>';
  };
  U.oopsP = function () {
    var all = G.oopsAll(), open = all.filter(function (x) { return !x.o.fixed; });
    var html = U.bar('Mistake notebook') + '<div class="scroll" data-key="oopsp"><p class="hint pad-x">Every "oops" you note in Cook Mode. The step reminds you the next time you cook it, until you say it went fine.</p>';
    if (!all.length) return html + U.empty('note', 'No mistakes noted yet', 'In Cook Mode, tap Oops when something goes wrong on a step.') + '</div>';
    var row = function (x) {
      var w = G.oopsOf(x.o.what);
      return '<button class="srow link-row oopsrow' + (x.o.fixed ? ' fixed' : '') + '" data-act="open" data-id="' + x.r.id + '">' + ic(x.o.fixed ? 'check' : 'note') + '<span><b>' + esc(x.r.title) + ', step ' + (x.n + 1) + ': ' + esc(w.w.toLowerCase()) + '</b><small>' + (x.o.text ? '"' + esc(x.o.text) + '" · ' : '') + esc(U.ago(x.o.at)) + (x.o.fixed ? ' · went fine since' : '') + '</small></span>' + ic('next') + '</button>';
    };
    var counts = {};
    all.forEach(function (x) { counts[x.o.what] = (counts[x.o.what] || 0) + 1; });
    var top = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })[0];
    if (all.length >= 3 && counts[top] >= 2) html += '<div class="card pad-card"><p><b>Your most common: ' + esc(G.oopsOf(top).w.toLowerCase()) + '</b> (' + counts[top] + ' times).</p><p class="faint">' + esc(G.oopsOf(top).tip.replace(/^Last time [^.]*\. /, '')) + '</p></div>';
    if (open.length) html += U.lbl('Still to watch') + '<div class="card">' + open.map(row).join('') + '</div>';
    var done = all.filter(function (x) { return x.o.fixed; });
    if (done.length) html += U.lbl('Went fine since') + '<div class="card">' + done.map(row).join('') + '</div>';
    return html + '<div class="pad"></div></div>';
  };

  // ---------- something went wrong: cooking and baking ----------
  U.fixesList = function (list, pre) {
    var open = V().fixo;
    list = list || D.fixes; pre = pre || '';
    return list.map(function (f) {
      var id = pre + f.id;
      return '<div class="fix' + (open === id ? ' open' : '') + '"><button class="fixq" data-act="fixo" data-v="' + esc(id) + '"><span>' + esc(f.q) + '</span>' + ic(open === id ? 'up' : 'down') + '</button>' +
        (open === id ? '<ul class="fixa">' + f.a.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
    }).join('');
  };
  var fixTabs = function () {
    var t = V().fixtab || 'cook';
    return U.seg([['cook', 'Cooking'], ['bake', 'Baking']], t, 'fixtab') + '<div class="card fixes">' + (t === 'bake' ? U.fixesList(D.bakeFixes, 'b:') : U.fixesList(D.fixes)) + '</div>';
  };
  U.fixesSheet = function () { return '<div class="sh-h"><h2>What went wrong?</h2></div><div class="sh-b"><p class="hint">Do not panic: most things can be saved. Tap what is happening.</p>' + fixTabs() + '</div>'; };
  U.fixesP = function () { return U.bar('Something went wrong') + '<div class="scroll" data-key="fixesp"><p class="hint pad-x">Most things can be saved. In Cook Mode, the Help button brings this up.</p><div class="pad-x2">' + fixTabs() + '</div><div class="pad"></div></div>'; };

  // ---------- reading pages ----------
  U.seasonP = function () { return U.textPage('Seasoning', 'season', 'How much salt, which herbs, and how to fix the taste at the end.', D.season); };
  U.scienceP = function () { return U.textPage('Why it works', 'science', 'Knowing why a step is there makes it much harder to skip it by mistake.', D.science); };
  U.bakeP = function () {
    var s = db().set, alt = +s.alt || 0, band = null;
    D.altitude.forEach(function (b) { if (alt >= b.from) band = b; });
    return U.bar('Baking right') + '<div class="scroll" data-key="bakep"><p class="hint pad-x">Baking is less forgiving than cooking: amounts, pans and the oven all matter.</p>' +
      U.lbl('Your pan') + '<div class="card pad-card">' + U.seg(D.panKinds.map(function (p) { return [p[0], p[1].split(' ')[0]]; }), s.pan || 'metal', 'panset') + '<p class="faint gp">' + esc((D.panKinds.filter(function (p) { return p[0] === (s.pan || 'metal'); })[0] || D.panKinds[0])[2]) + '</p></div>' +
      U.lbl('High altitude') + '<div class="card pad-card"><label class="srow alt"><span><b>Your height above sea level</b><small>In feet. Leave at 0 below 2,500 ft.</small></span><input class="field sm mono" type="number" inputmode="numeric" data-in="alt" value="' + (alt || '') + '" placeholder="0"></label>' +
      '<div id="altres">' + U.altRes() + '</div></div>' +
      U.lbl('Baking soda and baking powder') + '<div class="card guide">' + D.science.filter(function (x) { return /soda/.test(x.t); })[0].p.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>' +
      U.lbl('Problems and fixes') + '<div class="card fixes">' + U.fixesList(D.bakeFixes, 'b:') + '</div><div class="pad"></div></div>';
  };
  U.altRes = function () {
    var alt = +db().set.alt || 0, band = null;
    D.altitude.forEach(function (b) { if (alt >= b.from) band = b; });
    if (alt < 2500) return '<p class="faint">No changes needed.</p>';
    var boil = Math.round(212 - alt / 500);
    return '<ul class="tick">' + (band ? [band.leaven, band.sugar, band.liquid, band.oven] : ['Small changes only: check bakes a few minutes early.']).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') +
      '<li>Water boils at about ' + boil + '°F (' + Math.round((boil - 32) * 5 / 9) + '°C): boiling and simmering take longer.</li></ul><p class="faint">Baking recipes show these in their "Check before you start" card.</p>';
  };

  // ---------- swaps, with what goes wrong in baking ----------
  U.swapHTML = function (item) {
    var sw = K.swapsFor(item);
    if (!sw) return '';
    return '<div class="lbl"><span>Out of it? Swaps</span></div><div class="swaps">' + sw.map(function (x) {
      var risk = G.on() ? G.swapRisk(item, x) : '';
      return '<div class="swap">' + ic('swap') + '<span><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small>' + (risk ? '<small class="srisk">In baking: ' + esc(risk) + '</small>' : '') + '</span></div>';
    }).join('') + '</div>';
  };
  U.swapList = function () {
    return U.bar('Swaps') + '<div class="scroll" data-key="swaps"><p class="hint pad-x">When you\'re out of something. In a recipe, press and hold an ingredient to see its swaps. Swaps marked "in baking" can change how a bake turns out.</p>' +
      D.swaps.map(function (x) {
        return '<div class="card swapc"><h3>' + esc(x.k[0].charAt(0).toUpperCase() + x.k[0].slice(1)) + '</h3>' + x.s.map(function (s) {
          var risk = G.swapRisk(x.k[0], s);
          return '<p><b>' + esc(s[0]) + '.</b> ' + esc(s[1]) + (risk ? '<small class="srisk">In baking: ' + esc(risk) + '</small>' : '') + '</p>';
        }).join('') + '</div>';
      }).join('') + '<div class="pad"></div></div>';
  };

  // ---------- settings and guides ----------
  U.guardSettings = function () {
    var s = db().set, row = function (title, sub, ctl) { return '<div class="srow"><span><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + ctl + '</div>'; };
    var n = G.oopsAll().filter(function (x) { return !x.o.fixed; }).length;
    return U.lbl('Fewer mistakes') + '<div class="card">' +
      row('Mistake checks', 'A check-up of each recipe, what to take out ahead, "read it all first", warnings in steps, and a check before each next step in Cook Mode.', U.toggle(s.guards !== false, 'set', ' data-k="guards"')) +
      row('Start step timers by themselves', 'In Cook Mode, a step\'s timer starts as you reach it.', U.toggle(!!s.autoTimer, 'set', ' data-k="autoTimer"')) +
      row('Baking in grams', 'Flour and sugar in baking recipes show in grams, with cups in brackets.', U.toggle(s.bakeGrams !== false, 'set', ' data-k="bakeGrams"')) +
      srow('bakep', 'scale', 'Baking right', 'Your pan, high altitude (' + (s.alt ? (+s.alt).toLocaleString() + ' ft' : 'off') + '), baking problems.') +
      srow('oopsp', 'note', 'Mistake notebook', n ? n + ' to watch next time' : 'What went wrong, kept for next time.') + '</div>';
  };
  U.guardGuides = function () {
    return srow('gearp', 'pot', 'Kitchen equipment', 'Every pan, tool and machine, drawn, and what to use instead.') + srow('season', 'leaf', 'Seasoning', 'How much salt, herbs, what goes with what.') + srow('science', 'spark', 'Why it works', 'Salt, acid, browning, gluten, soda and powder.') +
      srow('bakep', 'scale', 'Baking right', 'Pans, high altitude, baking problems and fixes.') + srow('oopsp', 'note', 'Mistake notebook', 'Your notes on what went wrong.');
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
// Kitchen equipment: the card for a tool named in a step, and the page of every tool.
(function (HM) {
  'use strict';
  var U = HM.UI, K = HM.K, P = HM.P, D = HM.D, A = HM.Art, esc = P.esc, ic = A.icon;
  var V = function () { return HM.V; };
  U.gearPic = function (k, sm) { var g = D.gear[k]; return '<svg class="tpic' + (sm ? ' sm' : '') + '" viewBox="0 0 108 80" aria-hidden="true">' + (g ? g.pic : '') + '</svg>'; };
  U.gearSheet = function (k) {
    var g = D.gear[k];
    if (!g) return '';
    var row = function (t, v) { return v ? '<div class="bfl"><small>' + t + '</small><p>' + esc(v) + '</p></div>' : ''; };
    return '<div class="sh-h"><h2>' + esc(g.name) + '</h2></div><div class="sh-b"><div class="tech-top">' + U.gearPic(k) + '<p class="big-p">' + esc(g.what) + '</p></div>' +
      row('What it\'s for', g.use) + row('Tip', g.tip) + row('Don\'t have one?', g.alt) + '</div>';
  };
  // Tools named in a recipe's steps, as small chips.
  U.gearChips = function (r) {
    var ks = K.gearFind(r.steps.map(function (s) { return s.text; }).join(' \n '));
    if (!ks.length) return '';
    return '<div class="chips wrap tight gearchips">' + ks.map(function (k) { return '<button class="chip sm" data-act="gear" data-v="' + k + '">' + U.gearPic(k, true).replace('tpic sm', 'tpic xs') + esc(D.gear[k].name.replace(/ \(.*\)$/, '')) + '</button>'; }).join('') + '</div>';
  };
  U.gearP = function () {
    var q = (V().gearq || '').toLowerCase();
    return U.bar('Kitchen equipment') + '<div class="scroll" data-key="gearp"><p class="hint pad-x">What each pan, tool and machine is, what it\'s for, and what to use if you don\'t have one. In a recipe, tap an underlined tool in a step.</p>' +
      '<label class="search pad-x2">' + ic('search') + '<input data-in="gearq" type="search" placeholder="Find a tool" value="' + esc(V().gearq || '') + '" autocomplete="off"></label><div id="gearres">' + U.gearList(q) + '</div><div class="pad"></div></div>';
  };
  U.gearList = function (q) {
    var html = '';
    D.gearGroups.forEach(function (grp) {
      var ks = Object.keys(D.gear).filter(function (k) {
        var g = D.gear[k];
        return g.g === grp[0] && (!q || g.name.toLowerCase().indexOf(q) >= 0 || g.w.some(function (w) { return w.replace('~', '').toLowerCase().indexOf(q) >= 0; }));
      });
      if (!ks.length) return;
      html += U.lbl(grp[1]) + '<div class="card">' + ks.map(function (k) { var g = D.gear[k]; return '<button class="srow link-row" data-act="gear" data-v="' + k + '">' + U.gearPic(k, true) + '<span><b>' + esc(g.name) + '</b><small>' + esc(g.use) + '</small></span>' + ic('next') + '</button>'; }).join('') + '</div>';
    });
    return html || '<p class="hint pad-x">Not in the guide yet.</p>';
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
