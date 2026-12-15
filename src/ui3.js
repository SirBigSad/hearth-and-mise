// Hearth & Mise: the screens for new cooks and for Kroger prices. Learn to cook and its lessons, knife cuts,
// measuring, heat, the ingredient guide, food safety, the starter kitchen, "something went wrong", the
// before-you-start card, step tips, and the Kroger setup and price picker. Each returns HTML.
(function (HM) {
  'use strict';
  var U = HM.UI, L = HM.L, K = HM.K, KR = HM.KR, P = HM.P, S = HM.S, D = HM.D, A = HM.Art, esc = P.esc, ic = A.icon;
  var V = function () { return HM.V; };
  var db = function () { return HM.db; };
  var srow = function (act, icon, title, sub, extra) { return '<button class="srow link-row" data-act="' + act + '"' + (extra || '') + '>' + ic(icon) + '<span><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + ic('next') + '</button>'; };

  // ---------- drawings for the knife cuts ----------
  var CUT = {
    claw: '<path d="M10 60l60-26c5-2 10 0 12 4L22 66z"/><path d="M82 38l18-7"/><path d="M48 30c0-8 6-12 12-10M60 26c0-8 6-12 12-10M72 26c1-7 7-10 12-7"/><path d="M44 34c-4-4-2-10 4-10"/>',
    board: '<rect x="14" y="22" width="80" height="34" rx="5"/><path d="M10 64c8-4 16 4 24 0s16 4 24 0 16 4 24 0 12 2 16 0"/><circle cx="84" cy="39" r="3"/>',
    chop: '<path d="M20 30l14-4 4 12-12 6z"/><path d="M50 22l12 2 2 14-14 0z"/><path d="M74 30l14 6-6 12-12-6z"/><path d="M28 54l12-2 4 12-14 2z"/><path d="M60 50l14 2-2 12-12-2z"/>',
    dice: '<rect x="22" y="22" width="14" height="14" rx="2"/><rect x="42" y="22" width="14" height="14" rx="2"/><rect x="62" y="22" width="14" height="14" rx="2"/><rect x="32" y="42" width="14" height="14" rx="2"/><rect x="52" y="42" width="14" height="14" rx="2"/><rect x="72" y="42" width="14" height="14" rx="2"/>',
    mince: '<circle cx="30" cy="34" r="2"/><circle cx="40" cy="30" r="1.6"/><circle cx="48" cy="38" r="2"/><circle cx="58" cy="32" r="1.6"/><circle cx="66" cy="40" r="2"/><circle cx="76" cy="34" r="1.6"/><circle cx="36" cy="46" r="1.6"/><circle cx="46" cy="50" r="2"/><circle cx="56" cy="46" r="1.6"/><circle cx="64" cy="52" r="2"/><circle cx="74" cy="48" r="1.6"/><circle cx="84" cy="44" r="2"/>',
    slice: '<ellipse cx="22" cy="40" rx="5" ry="16"/><ellipse cx="38" cy="40" rx="5" ry="16"/><ellipse cx="54" cy="40" rx="5" ry="16"/><ellipse cx="70" cy="40" rx="5" ry="16"/><path d="M80 24h16c4 0 6 8 6 16s-2 16-6 16H80"/>',
    sticks: '<path d="M18 24l70 10M16 34l72 8M18 44l70 6M20 54l68 4M22 62l64 2"/>',
    onion: '<path d="M54 14c-22 0-36 16-36 34 0 10 8 18 18 18h36c10 0 18-8 18-18 0-18-14-34-36-34z"/><path d="M54 14v52M40 20c-6 12-8 30-4 46M68 20c6 12 8 30 4 46M30 30h48M24 44h60"/>',
    garlic: '<path d="M40 60c-14 0-20-12-14-24 4-8 12-14 14-24 2 10 10 16 14 24 6 12 0 24-14 24z"/><path d="M62 30h40v10H62z"/><path d="M58 32l-4 3 4 3"/>',
    herbs: '<path d="M24 60c4-20 20-36 40-40-4 20-20 36-40 40z"/><path d="M24 60L64 20"/><path d="M76 24v40M86 24v40M96 24v40"/>'
  };
  U.cutPic = function (id) { return '<svg class="tpic" viewBox="0 0 108 80" aria-hidden="true">' + (CUT[id] || CUT.chop) + '</svg>'; };

  // ---------- small parts used on other pages ----------
  U.levelChip = function (r) {
    var l = L.level(r);
    return '<span class="lvl l' + l.n + '" title="' + esc(l.why.join(', ')) + '"><i></i><i></i><i></i>' + l.word + '</span>';
  };
  U.beforeCard = function (r) {
    var b = L.before(r), open = (V().bopen || {})[r.id];
    var head = '<button class="nuthead" data-act="bopen" data-id="' + r.id + '">' + ic('list') + '<span>Before you start<small>' + esc(b.level.word) + ' · about ' + esc(P.fmtMins(b.first)) + ' for a first go</small></span>' + ic(open ? 'up' : 'down') + '</button>';
    if (!open) return '<div class="card nut before">' + head + '</div>';
    return '<div class="card nut before open">' + head + '<div class="bf">' +
      '<div class="bfl"><small>How hard</small><p>' + U.levelChip(r) + (b.level.why.length && b.level.n > 1 ? ' <span class="faint">' + esc(b.level.why.join(', ')) + '</span>' : '') + '</p></div>' +
      '<div class="bfl"><small>Time</small><p>The recipe says ' + esc(P.fmtMins(b.listed) || 'nothing') + '. The first time, allow about <b>' + esc(P.fmtMins(b.first)) + '</b>, plus about ' + b.wash + ' minutes to wash up.</p></div>' +
      (b.tools.length ? '<div class="bfl"><small>You\'ll need</small><ul class="tick">' + b.tools.map(function (t) { var g = K.gearFind(t)[0]; return '<li>' + (g ? '<button class="link" data-act="gear" data-v="' + g + '">' + esc(t) + '</button>' : esc(t)) + '</li>'; }).join('') + '</ul></div>' : '') +
      (b.skills.length ? '<div class="bfl"><small>Skills it uses (tap one to learn it)</small><div class="chips wrap tight">' + b.skills.map(function (s) { return '<button class="chip sm" data-act="tech" data-v="' + s.k + '">' + esc(s.name) + '</button>'; }).join('') + '</div></div>' : '') +
      '<div class="row-btns"><button class="btn sm" data-act="mise" data-id="' + r.id + '">' + ic('list') + 'Get ready checklist</button><button class="btn sm ghost" data-act="safety">' + ic('info') + 'Food safety</button></div></div></div>';
  };
  U.stepTip = function (text, dark) {
    var t = L.tipFor(text);
    if (!t) return '';
    return '<div class="stip' + (dark ? ' dark' : '') + '">' + ic('spark') + '<span>' + esc(t.look) + (t.wrong ? '<small>' + esc(t.wrong) + '</small>' : '') + '</span></div>';
  };
  U.waitHTML = function (w) {
    if (!w) return '';
    return '<div class="wait">' + ic('clock') + '<span><b>' + (w.boil ? 'While the water heats' : 'While it cooks') + ' (about ' + w.mins + ' min)</b>' +
      w.tasks.map(function (t) { return esc(t.charAt(0).toUpperCase() + t.slice(1)); }).join(' · ') + '</span></div>';
  };
  U.learnCard = function (closable) {
    var nx = L.next(), done = L.doneCount(), n = D.lessons.length;
    if (!nx && closable) return '';
    return '<div class="card learncard"><button class="lc-b" data-act="' + (nx ? 'lesson' : 'learn') + '"' + (nx ? ' data-n="' + nx.l.n + '"' : '') + '><span class="lc-ring" style="--p:' + Math.round(done / n * 100) + '"><b class="mono">' + done + '/' + n + '</b></span>' +
      '<span><small>Learn to cook</small><b>' + (nx ? 'Lesson ' + nx.l.n + ': ' + esc(nx.l.title) : 'All ' + n + ' lessons done') + '</b><small>' + (nx ? esc(nx.l.learn.slice(0, 2).join(', ')) : 'The guides are still here whenever you need them.') + '</small></span>' + ic('next') + '</button>' +
      (closable ? '<button class="round ghost sm lc-x" data-act="learnhide" aria-label="Hide">' + ic('close') + '</button>' : '') + '</div>';
  };

  // ---------- learn to cook ----------
  U.learn = function () {
    var ls = L.lessons(), done = L.doneCount();
    var html = U.bar('Learn to cook') + '<div class="scroll" data-key="learn"><p class="hint pad-x">' + (ls.length === 10 ? 'Ten' : ls.length) + ' short lessons, each a real recipe you can eat. Cook one in Cook Mode and finish it, and the lesson is done. Go in order, or pick any.</p>' +
      '<div class="lprog"><i style="width:' + (done / ls.length * 100).toFixed(0) + '%"></i></div><p class="hint pad-x mono">' + done + ' of ' + ls.length + ' done</p>' + U.lbl('Lessons') + '<div class="list">';
    ls.forEach(function (x) {
      html += '<button class="lrow lesson' + (x.done ? ' done' : '') + '" data-act="lesson" data-n="' + x.l.n + '"><span class="ln mono">' + (x.done ? ic('check') : x.l.n) + '</span><div class="lr-b"><b>' + esc(x.l.title) + '</b><small>' + esc(x.l.learn.join(' · ')) + '</small></div>' + ic('next') + '</button>';
    });
    html += '</div>' + U.lbl('Guides') + '<div class="card">' +
      srow('fixesp', 'info', 'Something went wrong', 'Too salty, burnt, sticking, too thin and more, with fixes.') +
      srow('cuts', 'grid', 'Knife cuts', 'Holding the knife safely, chop, dice, mince, slice, onions.') +
      srow('measure', 'scale', 'Measuring', 'Teaspoon or tablespoon, cups, flour, a pinch.') +
      srow('heat', 'flame', 'Heat', 'Low to high, and how to tell a pan is hot.') +
      srow('ingguide', 'leaf', 'Ingredients', 'What it is, where it is in the store, how to pick one.') +
      srow('safety', 'therm', 'Food safety', 'Raw meat, cooked temperatures, thawing, leftovers.') +
      srow('kit', 'pot', 'Starter kitchen', 'The tools and pantry basics worth having first.') +
      srow('techs', 'book', 'Cooking words', 'Sear, simmer, fold and the rest.') + U.guardGuides() + '</div><div class="pad"></div></div>';
    return html;
  };
  U.lesson = function (n) {
    var l = D.lessons.filter(function (x) { return x.n === +n; })[0];
    if (!l) return U.bar('Lesson') + U.empty('book', 'No such lesson', '');
    var r = L.recipeFor(l.key), x = D.easy.filter(function (e) { return e.key === l.key; })[0], done = !!(r && r.cooked);
    var gname = { heat: ['heat', 'flame', 'Heat'], cuts: ['cuts', 'grid', 'Knife cuts'], measure: ['measure', 'scale', 'Measuring'], safety: ['safety', 'therm', 'Food safety'] };
    var html = U.bar('Lesson ' + l.n) + '<div class="scroll" data-key="lesson:' + l.n + '"><div class="lhead"><span class="ln big mono">' + (done ? ic('check') : l.n) + '</span><div><h2>' + esc(l.title) + '</h2><p>' + esc(l.why) + '</p></div></div>' +
      U.lbl('You\'ll learn') + '<div class="card pad-card"><ul class="tick">' + l.learn.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' +
      U.lbl('The recipe') + '<button class="lrow mx" data-act="lessongo" data-n="' + l.n + '"><div class="thumb">' + (r ? U.cover(r) : '<span class="blank">' + ic('book') + '</span>') + '</div><div class="lr-b"><b>' + esc(x ? x.title : l.title) + '</b><small class="mono">' + esc(P.fmtMins((x.prep || 0) + (x.cook || 0))) + ' · serves ' + x.serves + '</small></div>' + ic('next') + '</button>' +
      (l.guides.length ? U.lbl('Read first (optional)') + '<div class="card">' + l.guides.map(function (g) { var q = gname[g]; return q ? srow(q[0], q[1], q[2], '') : ''; }).join('') + '</div>' : '') +
      '<p class="hint pad-x">' + (done ? 'Done. Cook it again any time; it gets easier each time.' : 'Read the whole recipe once before you start. Cook Mode shows one small action at a time, with tips, and the Help button is there if something goes wrong.') + '</p><div class="pad tall"></div></div>' +
      '<div class="dock"><button class="btn primary wide big" data-act="lessoncook" data-n="' + l.n + '">' + (done ? 'Cook it again' : 'Start the lesson') + ic('next') + '</button></div>';
    return html;
  };

  // ---------- the guides ----------
  U.cutsP = function () {
    return U.bar('Knife cuts') + '<div class="scroll" data-key="cuts"><p class="hint pad-x">A sharp knife is safer than a dull one: it does not slip. Go slowly; speed comes later.</p>' +
      D.cuts.map(function (c) { return '<div class="card guide"><div class="g-top">' + U.cutPic(c.id).replace('class="tpic"', 'class="tpic sm"') + '<div><h3>' + esc(c.name) + '</h3><p>' + esc(c.what) + '</p></div></div><ol class="howto">' + c.how.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ol></div>'; }).join('') +
      '<div class="pad"></div></div>';
  };
  var textPage = U.textPage = function (title, key, intro, secs) {
    return U.bar(title) + '<div class="scroll" data-key="' + key + '">' + (intro ? '<p class="hint pad-x">' + intro + '</p>' : '') +
      secs.map(function (s) { return '<div class="card guide"><h3>' + esc(s.t) + '</h3>' + s.p.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>'; }).join('') + '<div class="pad"></div></div>';
  };
  U.measureP = function () { return textPage('Measuring', 'measure', '', D.measure); };
  U.safetyP = function () { return textPage('Food safety', 'safety', 'The few rules that matter most.', D.safety); };
  U.heatP = function () {
    return U.bar('Heat') + '<div class="scroll" data-key="heat"><p class="hint pad-x">Recipes say low, medium or high. Here is what each means on a stove.</p><div class="card">' +
      D.heat.map(function (h, n) { return '<div class="srow heatrow"><span class="flames">' + [0, 1, 2, 3, 4].map(function (k) { return '<i class="' + (k <= n ? 'on' : '') + '"></i>'; }).join('') + '</span><span><b>' + esc(h.t) + '</b><small>' + esc(h.d) + '</small></span></div>'; }).join('') + '</div>' +
      U.lbl('Good to know') + '<div class="card guide">' + D.heatTips.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div><div class="pad"></div></div>';
  };
  U.ingInfoHTML = function (x) {
    var row = function (t, v) { return v ? '<div class="bfl"><small>' + t + '</small><p>' + esc(v) + '</p></div>' : ''; };
    return '<p class="big-p">' + esc(x.what) + '</p>' + row('What it looks like', x.look) + row('Where in the store', x.where) + row('Picking a good one', x.pick) + row('Keeping it', x.keep);
  };
  U.ingSheet = function (item) {
    var x = L.ingFind(item), sw = K.swapsFor(item);
    if (!x) return '<div class="sh-h"><h2>' + esc(item) + '</h2></div><div class="sh-b"><p class="hint">Nothing in the guide for this one yet.</p>' + U.swapHTML(item) + '</div>';
    return '<div class="sh-h"><h2>' + esc(x.n) + '</h2></div><div class="sh-b">' + U.ingInfoHTML(x) + (sw ? U.swapHTML(item) : '') + '</div>';
  };
  U.ingGuide = function () {
    var q = (V().ingq || '').toLowerCase();
    return U.bar('Ingredients') + '<div class="scroll" data-key="ingguide"><p class="hint pad-x">What things are, where to find them and how to keep them. In a recipe, tap the little ? next to an ingredient.</p>' +
      '<label class="search pad-x2">' + ic('search') + '<input data-in="ingq" type="search" placeholder="Find an ingredient" value="' + esc(V().ingq || '') + '" autocomplete="off"></label><div class="card" id="ingres">' + U.ingList(q) + '</div><div class="pad"></div></div>';
  };
  U.ingList = function (q) {
    var list = D.ingInfo.slice().sort(function (a, b) { return a.n.localeCompare(b.n); }).filter(function (x) { return !q || x.n.toLowerCase().indexOf(q) >= 0 || x.k.some(function (k) { return k.indexOf(q) >= 0; }); });
    return list.length ? list.map(function (x) { return '<button class="srow link-row" data-act="ingi" data-v="' + esc(x.k[0]) + '"><span><b>' + esc(x.n) + '</b><small>' + esc(x.what) + '</small></span>' + ic('next') + '</button>'; }).join('') : '<p class="hint">Not in the guide yet.</p>';
  };
  U.kitP = function () {
    var have = db().kit || {};
    var sec = function (title, list, kind) {
      var n = list.filter(function (x) { return have[kind + ':' + x[0]]; }).length;
      return U.lbl(title + ' · ' + n + ' of ' + list.length) + '<div class="card">' + list.map(function (x) {
        var id = kind + ':' + x[0];
        return '<div class="ing' + (have[id] ? ' done' : '') + '" data-act="kitchk" data-id="' + id + '"><span class="box">' + ic('check') + '</span><span class="ing-t"><span class="it">' + esc(x[1]) + '</span><small class="kwhy">' + esc(x[2]) + '</small></span></div>';
      }).join('') + '</div>';
    };
    var miss = D.kit.pantry.filter(function (x) { return !have['pantry:' + x[0]]; }).length;
    return U.bar('Starter kitchen') + '<div class="scroll" data-key="kit"><p class="hint pad-x">You do not need much. Tick what you already have.</p>' + sec('Tools', D.kit.tools, 'tools') + sec('Pantry', D.kit.pantry, 'pantry') +
      (miss ? '<div class="pad-x"><button class="btn wide" data-act="kitgroc">' + ic('cart') + 'Add the ' + miss + ' pantry things you don\'t have to the grocery list</button></div>' : '') + '<div class="pad"></div></div>';
  };
  U.fixesList = function () {
    var open = V().fixo;
    return D.fixes.map(function (f) {
      return '<div class="fix' + (open === f.id ? ' open' : '') + '"><button class="fixq" data-act="fixo" data-v="' + f.id + '"><span>' + esc(f.q) + '</span>' + ic(open === f.id ? 'up' : 'down') + '</button>' +
        (open === f.id ? '<ul class="fixa">' + f.a.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
    }).join('');
  };
  U.fixesSheet = function () { return '<div class="sh-h"><h2>What went wrong?</h2></div><div class="sh-b"><p class="hint">Do not panic: most things can be saved. Tap what is happening.</p><div class="card fixes">' + U.fixesList() + '</div></div>'; };
  U.fixesP = function () { return U.bar('Something went wrong') + '<div class="scroll" data-key="fixesp"><p class="hint pad-x">Most things can be saved. In Cook Mode, the Help button brings this up.</p><div class="card fixes">' + U.fixesList() + '</div><div class="pad"></div></div>'; };

  // ---------- Kroger ----------
  U.kroger = function () {
    var s = db().set, v = V().kr || {}, ready = KR.ready();
    var html = U.bar('Kroger prices') + '<div class="scroll" data-key="kroger"><p class="hint pad-x">Get real shelf prices from your Kroger store, or Ralphs, Fred Meyer, King Soopers, Smith\'s, Fry\'s, QFC, Harris Teeter and the other Kroger shops. Free; it only looks up prices.</p>';
    html += U.lbl('1. Your codes from Kroger') + '<div class="card pad-card">' +
      (ready ? '' : '<ol class="howto steps-in">' +
        '<li>Open <button class="link" data-act="openurl" data-url="https://developer.kroger.com">developer.kroger.com</button> and create a free account.</li>' +
        '<li>Choose <b>Create an App</b>. Any name works, like "Hearth". For Redirect URI type <span class="mono">https://hearth.mise</span>.</li>' +
        '<li>Under scopes, tick <b>Product</b> (public access). Save.</li>' +
        '<li>Copy the <b>Client ID</b> and <b>Client Secret</b> it shows into the boxes below.</li></ol>') +
      '<label class="fl">Client ID<input class="field mono" data-in="krid" value="' + esc(s.krId) + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="hearth-…"></label>' +
      '<label class="fl">Client Secret<input class="field mono" data-in="krsecret" type="password" value="' + esc(s.krSecret) + '" autocomplete="off" autocapitalize="off" spellcheck="false"></label>' +
      '<p class="hint">These stay on this phone and are left out of backups.' + (ready ? ' <button class="link danger" data-act="krforget">Remove them</button>' : '') + '</p></div>';
    html += U.lbl('2. Your store') + '<div class="card pad-card">' + (s.krLoc ? '<div class="srow"><span><small>Prices from</small><b>' + esc(s.krLocName) + '</b></span></div>' : '') +
      '<div class="addrow in"><input class="field" data-in="krzip" inputmode="numeric" maxlength="5" placeholder="Zip code" value="' + esc(s.krZip) + '"><button class="btn primary" data-act="krfind"' + (ready ? '' : ' disabled') + '>' + (v.busy ? 'Looking…' : 'Find stores') + '</button></div>' +
      (v.why ? '<p class="hint warn">' + ic('info') + esc(KR.why(v.why)) + '</p>' : '') +
      (v.stores ? (v.stores.length ? '<div class="picklist">' + v.stores.map(function (st) { return '<button class="pick' + (st.id === s.krLoc ? ' on' : '') + '" data-act="krstore" data-id="' + esc(st.id) + '" data-name="' + esc(st.name + (st.addr ? ', ' + st.addr : '')) + '"><span class="thumb sm blank">' + ic('cart') + '</span><span><b>' + esc(st.name) + '</b><small>' + esc(st.addr) + '</small></span></button>'; }).join('') + '</div>' : '<p class="hint">No Kroger stores near that zip code.</p>') : '') + '</div>';
    html += U.lbl('3. Prices') + '<div class="card">' +
      '<div class="srow"><span><b>Use sale prices</b><small>When something is on sale, save the sale price instead of the regular one.</small></span>' + U.toggle(s.krSale, 'set', ' data-k="krSale"') + '</div>' +
      '<button class="srow link-row" data-act="krall"' + (KR.hasStore() ? '' : ' disabled') + '>' + ic('cart') + '<span><b>Fill in prices</b><small>Looks up the ingredients in your recipes that have no price yet, and lets you check each one.</small></span>' + ic('next') + '</button></div>' +
      '<p class="hint pad-x">On any recipe, <b>What it costs</b> also has a Kroger button for just that recipe. Prices change; look them up again now and then.</p><div class="pad"></div></div>';
    return html;
  };
  U.krRun = function () {
    var run = V().krrun;
    if (!run) return U.bar('Kroger prices') + U.empty('cart', 'Nothing to look up', '');
    var r = run.rid && S.get(run.rid), total = run.items.length, picked = run.items.filter(function (x) { return x.pick >= 0; }).length;
    var html = U.bar(r ? 'Prices for ' + r.title.split(' ').slice(0, 3).join(' ') : 'Kroger prices') + '<div class="scroll" data-key="krrun">';
    if (!total) return html + U.empty('check', 'Everything has a price', 'Every ingredient here already has a price. You can change any of them in Prices.') + '</div>';
    html += '<p class="hint pad-x">' + (run.done ? 'Check each one: the best match is picked for you. Tap another to change it, or tap the picked one to skip it.' : 'Looking up ' + run.n + ' of ' + total + ' at ' + esc(db().set.krLocName) + '…') + '</p>' +
      (run.done ? '' : '<div class="lprog"><i style="width:' + (run.n / total * 100).toFixed(0) + '%"></i></div>') + (run.why ? '<p class="hint warn pad-x">' + ic('info') + esc(KR.why(run.why)) + '</p>' : '');
    run.items.forEach(function (x, i) {
      if (!x.list && !x.why) return;
      html += U.lbl(esc(x.name)) + '<div class="card krc">' + (x.why ? '<p class="hint">' + esc(KR.why(x.why)) + '</p>' : !x.list.length ? '<p class="hint">Nothing found for this at your store.</p>' :
        x.list.map(function (p, j) {
          var sale = p.promo && p.promo < p.regular;
          return '<button class="krp' + (x.pick === j ? ' on' : '') + '" data-act="krsel" data-i="' + i + '" data-p="' + j + '"><span class="box">' + ic('check') + '</span><span class="krn"><b>' + esc(p.name) + '</b><small>' + esc(p.size || '') + (p.weight ? ' (sold by weight)' : '') + '</small></span>' +
            '<span class="krpr mono">' + (sale ? '<s>' + esc(K.money(p.regular)) + '</s><b class="sale">' + esc(K.money(p.promo)) + '</b>' : '<b>' + esc(K.money(p.regular || p.promo)) + '</b>') + '</span></button>';
        }).join('')) + '</div>';
    });
    html += '<div class="pad tall"></div></div><div class="dock"><button class="btn primary wide big" data-act="krsave"' + (run.done && picked ? '' : ' disabled') + '>' + (run.done ? 'Save ' + picked + ' price' + (picked === 1 ? '' : 's') : 'Looking up…') + '</button></div>';
    return html;
  };
  // Every food's own page on kroger.com: found once, kept, opened by a swipe to the right.
  U.krLinks = function () {
    var run = V().krlinks, names = KR.linkNames(true), going = run && !run.done && !run.stopped;
    var html = U.bar('Kroger pages') + '<div class="scroll" data-key="krlinks">';
    html += '<p class="hint pad-x">Each food gets its own product page' + (KR.hasStore() ? ' at ' + esc(db().set.krLocName) : '') + '. Then swipe a food to the right on a recipe, the grocery list or Prices, and its page opens on kroger.com, or in the Kroger app if you have it. A food with no page yet opens a Kroger search for it.</p>';
    if (!KR.hasStore()) html += '<div class="card pad-card"><p class="hint">' + ic('info') + 'Finding pages needs your Kroger codes and store. Swiping still works without them: it searches kroger.com for the food.</p><button class="btn primary wide" data-act="kroger">' + ic('cart') + 'Set up Kroger</button></div>';
    else {
      var missing = KR.linkNames(false).length;
      if (going) html += '<p class="hint pad-x">Finding ' + run.n + ' of ' + run.items.length + '…</p><div class="lprog"><i style="width:' + (run.n / Math.max(1, run.items.length) * 100).toFixed(0) + '%"></i></div><div class="pad-x"><button class="btn wide" data-act="krlinkstop">' + ic('close') + 'Stop</button></div>';
      else html += (run && run.why ? '<p class="hint warn pad-x">' + ic('info') + esc(KR.why(run.why)) + '</p>' : '') + '<div class="pad-x krlbtns">' +
        (missing ? '<button class="btn primary wide" data-act="krlinkgo">' + ic('cart') + 'Find ' + missing + ' page' + (missing === 1 ? '' : 's') + '</button>' : '<p class="hint">' + ic('check') + 'Every food has a page.</p>') +
        (names.length > missing ? '<button class="btn wide" data-act="krlinkgo" data-v="all">' + ic('refresh') + 'Look them all up again</button>' : '') + '</div>';
    }
    var found = [], rest = [];
    names.forEach(function (n) { var pg = KR.pageOf(n); (pg ? found : rest).push({ name: n, pg: pg }); });
    var row = function (x) {
      var url = x.pg ? x.pg.url : KR.searchLink(x.name);
      return '<button class="srow" data-act="openurl" data-url="' + esc(url) + '" data-kr="' + esc(x.name) + '"><span><b>' + esc(P.key(x.name)) + '</b><small>' + (x.pg ? esc(x.pg.what || 'Product page') : 'No page yet: opens a search') + '</small></span><b class="krgo">↗</b></button>';
    };
    if (!names.length) html += U.empty('cart', 'No foods yet', 'Add recipes or things to buy, and their foods show up here.');
    if (found.length) html += U.lbl('With a page (' + found.length + ')') + '<div class="card">' + found.map(row).join('') + '</div>';
    if (rest.length) html += U.lbl('No page yet (' + rest.length + ')') + '<div class="card">' + rest.slice(0, 150).map(row).join('') + '</div>';
    return html + '<div class="pad"></div></div>';
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
