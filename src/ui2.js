// Hearth & Mise: the screens for the kitchen tools. Getting ready, the meal timeline, cooking words, swaps,
// pans and ovens, done temperatures, leftovers, prices, shops, your numbers, duplicates, big timers,
// nutrition and baker's percentages. Each returns HTML; app.js draws them and wires the taps.
(function (HM) {
  'use strict';
  var U = HM.UI, K = HM.K, P = HM.P, S = HM.S, D = HM.D, A = HM.Art, esc = P.esc, ic = A.icon;
  var V = function () { return HM.V; };
  var db = function () { return HM.db; };
  var clock = function (t) { return new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
  var both = function (f) { return f + '°F · ' + P.fToC(f) + '°C'; };
  var bothExact = function (f) { return f + '°F · ' + Math.round((f - 32) * 5 / 9) + '°C'; };
  var srow = function (act, icon, title, sub, extra) { return '<button class="srow link-row" data-act="' + act + '"' + (extra || '') + '>' + ic(icon) + '<span><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + ic('next') + '</button>'; };

  // ---------- little drawings for the cooking words ----------
  var PIC = {
    pan: '<ellipse cx="54" cy="52" rx="34" ry="10"/><path d="M20 52v4c0 6 15 10 34 10s34-4 34-10v-4M88 54h26"/><path d="M44 36c3-6-3-8 0-14M56 34c3-6-3-8 0-14M68 36c3-6-3-8 0-14"/>',
    pot: '<path d="M26 34h56v26c0 6-6 10-12 10H38c-6 0-12-4-12-10z"/><path d="M20 34h68M30 34v-4h48v4M14 40h12M82 40h12"/><circle cx="44" cy="48" r="2"/><circle cx="60" cy="52" r="2.5"/><circle cx="52" cy="44" r="1.5"/>',
    oven: '<rect x="22" y="14" width="64" height="56" rx="6"/><path d="M22 28h64"/><rect x="32" y="36" width="44" height="26" rx="3"/><circle cx="34" cy="21" r="2.5"/><circle cx="46" cy="21" r="2.5"/><path d="M40 52c4-6 8 0 12-6s8 0 12-6"/>',
    bowl: '<path d="M18 40h72c0 18-16 30-36 30S18 58 18 40z"/><path d="M60 40L84 10M80 8l8 6"/><path d="M34 34c6-4 12-4 18 0s12 4 18 0"/>',
    dough: '<path d="M20 62c0-16 14-28 34-28s34 12 34 28z"/><path d="M14 62h80"/><path d="M42 44c6 4 18 4 24 0"/><path d="M78 24c4-4 10-2 10 4"/>',
    board: '<rect x="14" y="40" width="80" height="26" rx="5"/><circle cx="86" cy="53" r="3"/><circle cx="34" cy="50" r="6"/><circle cx="50" cy="54" r="4"/><path d="M60 26l18 10"/>',
    knife: '<path d="M14 54l56-20c6-2 12 0 14 4L30 58z"/><path d="M84 38l16-6"/><rect x="36" y="62" width="44" height="8" rx="3"/><path d="M44 62v8M54 62v8M64 62v8"/>'
  };
  U.pic = function (k) { return '<svg class="tpic" viewBox="0 0 108 80" aria-hidden="true">' + (PIC[k] || PIC.pan) + '</svg>'; };

  // ---------- cooking words ----------
  U.techSheet = function (k) {
    var t = D.techs[k];
    if (!t) return '';
    return '<div class="sh-h"><h2>' + esc(t.name) + '</h2></div><div class="sh-b"><div class="tech-top">' + U.pic(t.pic) + '<p class="big-p">' + esc(t.what) + '</p></div>' +
      '<div class="lbl"><span>How</span></div><ol class="howto">' + t.how.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ol>' +
      '<div class="card done-card">' + ic('check') + '<span><b>You know it\'s done when</b>' + esc(t.done) + '</span></div></div>';
  };
  U.techList = function () {
    var keys = Object.keys(D.techs).sort(function (a, b) { return D.techs[a].name.localeCompare(D.techs[b].name); });
    return U.bar('Cooking words') + '<div class="scroll" data-key="techs"><p class="hint pad-x">Short guides for words in recipes. In a recipe, tap an underlined word to see its guide.</p><div class="card">' +
      keys.map(function (k) { var t = D.techs[k]; return '<button class="srow link-row" data-act="tech" data-v="' + k + '">' + U.pic(t.pic).replace('class="tpic"', 'class="tpic sm"') + '<span><b>' + esc(t.name) + '</b><small>' + esc(t.what) + '</small></span>' + ic('next') + '</button>'; }).join('') + '</div><div class="pad"></div></div>';
  };

  // ---------- swaps ----------
  U.swapHTML = function (item) {
    var sw = K.swapsFor(item);
    if (!sw) return '';
    return '<div class="lbl"><span>Out of it? Swaps</span></div><div class="swaps">' + sw.map(function (x) { return '<div class="swap">' + ic('swap') + '<span><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small></span></div>'; }).join('') + '</div>';
  };
  U.swapList = function () {
    return U.bar('Swaps') + '<div class="scroll" data-key="swaps"><p class="hint pad-x">When you\'re out of something. In a recipe, press and hold an ingredient to see its swaps.</p>' +
      D.swaps.map(function (x) { return '<div class="card swapc"><h3>' + esc(x.k[0].charAt(0).toUpperCase() + x.k[0].slice(1)) + '</h3>' + x.s.map(function (s) { return '<p><b>' + esc(s[0]) + '.</b> ' + esc(s[1]) + '</p>'; }).join('') + '</div>'; }).join('') + '<div class="pad"></div></div>';
  };

  // ---------- kitchen tools ----------
  U.tools = function () {
    return U.bar('Kitchen tools') + '<div class="scroll" data-key="tools">' + U.learnCard(false) + '<div class="card">' +
      srow('fixesp', 'info', 'Something went wrong', 'Too salty, burnt, sticking, too thin, and how to fix it.') +
      srow('pans', 'grid', 'Pans and ovens', 'A different pan size, °F and °C, gas marks, air fryer and fan ovens.') +
      srow('donep', 'therm', 'Done temperatures', 'Meat, fish, bread and sugar, in °F and °C.') +
      srow('techs', 'book', 'Cooking words', 'What sear, fold, deglaze and the rest mean, and how to do them.') +
      srow('swaps', 'swap', 'Swaps', 'What to use when you\'re out of something.') +
      srow('bigt', 'timer', 'Big timers', 'Every running timer, big enough to read across the kitchen.') +
      srow('timeline', 'clock', 'Meal timeline', 'Cook two or three dishes and have them ready together.') + '</div>' +
      U.lbl('Guides') + '<div class="card">' + srow('cuts', 'grid', 'Knife cuts', 'Chop, dice, mince, slice, and holding the knife safely.') + srow('measure', 'scale', 'Measuring', 'Teaspoon or tablespoon, cups, flour, a pinch.') +
      srow('heat', 'flame', 'Heat', 'Low to high, and how to tell a pan is hot.') + srow('ingguide', 'leaf', 'Ingredients', 'What it is and where it is in the store.') +
      srow('looksp', 'eye', 'What done looks like', 'Steak, chicken, eggs, pasta, onions and more, drawn.') + srow('safety', 'therm', 'Food safety', 'Raw meat, cooked temperatures, leftovers.') + srow('kit', 'pot', 'Starter kitchen', 'The tools and pantry basics worth having.') + U.guardGuides() + '</div><div class="pad"></div></div>';
  };

  // ---------- pans and ovens ----------
  U.pans = function () {
    var v = V().pans || (V().pans = { from: 'r9', to: 's8', f: 350, m: 30 }), sw = K.panSwap(v.from, v.to), r = v.rid && S.get(v.rid);
    var sel = function (k, cur) { return '<select class="field" data-in="' + k + '">' + D.pans.map(function (p) { return '<option value="' + p.id + '"' + (p.id === cur ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>'; };
    var html = U.bar('Pans and ovens') + '<div class="scroll" data-key="pans">' + U.lbl('A different pan') +
      '<div class="card pad-card"><label class="fl">The recipe uses' + sel('panfrom', v.from) + '</label><label class="fl">You have' + sel('panto', v.to) + '</label>';
    if (sw) {
      var same = Math.abs(sw.f - 1) < 0.06;
      html += '<div class="panres"><div><small>To fill it the same depth</small><b class="mono">' + (same ? 'Make it as written' : 'Make ' + U.multText(sw.scale).replace('×', '') + '× the recipe') + '</b></div>' +
        (r && !same ? '<button class="btn primary" data-act="panuse">' + ic('scale') + 'Use ' + U.multText(sw.scale) + ' on ' + esc(r.title.split(' ').slice(0, 3).join(' ')) + '</button>' : '') +
        '<p class="hint">Or keep the recipe as it is: ' + esc(sw.same) + '</p></div>';
    }
    html += '</div>' + U.lbl('Oven') + '<div class="card pad-card"><div class="fl2"><label class="fl">Oven °F<input class="field num" data-in="ovenf" type="number" inputmode="numeric" value="' + esc(v.f) + '"></label>' +
      '<label class="fl">Minutes<input class="field num" data-in="ovenm" type="number" inputmode="numeric" value="' + esc(v.m) + '"></label></div><div id="ovenres">' + U.ovenRes() + '</div></div>' +
      U.lbl('Gas marks') + '<div class="card"><table class="tbl"><tr><th>°F</th><th>°C</th><th>Gas</th></tr>' + D.gas.map(function (g) { return '<tr><td class="mono">' + g[0] + '</td><td class="mono">' + g[1] + '</td><td class="mono">' + g[2] + '</td></tr>'; }).join('') + '</table></div>' +
      '<p class="hint pad-x">These are starting points. Ovens differ; trust how the food looks.</p><div class="pad"></div></div>';
    return html;
  };
  U.ovenRes = function () {
    var v = V().pans || {}, f = +v.f || 0, m = +v.m || 0;
    if (f < 150 || f > 600) return '<p class="hint">Type an oven temperature in °F.</p>';
    var gas = D.gas.reduce(function (a, g) { return Math.abs(g[0] - f) < Math.abs(a[0] - f) ? g : a; }, D.gas[0]);
    var air = K.airFryer(f, m), fan = K.convection(f, m);
    return '<div class="ovres"><div><small>In Celsius</small><b class="mono">' + P.fToC(f) + '°C</b><small>Gas mark about ' + gas[2] + '</small></div>' +
      '<div><small>Fan / convection</small><b class="mono">' + fan.f + '°F · ' + fan.c + '°C</b><small>' + (m ? 'about ' + fan.mins + ' min' : 'check early') + '</small></div>' +
      '<div><small>Air fryer</small><b class="mono">' + air.f + '°F · ' + air.c + '°C</b><small>' + (m ? 'about ' + air.mins + ' min, shake halfway' : 'shake halfway') + '</small></div></div>';
  };

  // ---------- done temperatures ----------
  U.doneP = function () {
    return U.bar('Done temperatures') + '<div class="scroll" data-key="donep"><p class="hint pad-x">Use an instant-read thermometer in the thickest part. In a recipe, steps that cook something through show its number.</p>' +
      '<div class="card">' + D.done.map(function (d) { return '<div class="srow"><span><b>' + esc(d.name) + '</b><small>' + esc(d.note) + '</small></span><b class="mono temp">' + both(d.f) + '</b></div>'; }).join('') + '</div>' +
      U.lbl('Sugar') + '<div class="card">' + D.sugar.map(function (s) { return '<div class="srow"><span><b>' + esc(s[0]) + '</b></span><b class="mono temp">' + s[1] + '–' + s[2] + '°F<br>' + Math.round((s[1] - 32) * 5 / 9) + '–' + Math.round((s[2] - 32) * 5 / 9) + '°C</b></div>'; }).join('') + '</div>' +
      U.lbl('Oil for frying') + '<div class="card">' + D.fry.map(function (s) { return '<div class="srow"><span><b>' + esc(s[0]) + '</b></span><b class="mono temp">' + s[1] + '–' + s[2] + '°F<br>' + Math.round((s[1] - 32) * 5 / 9) + '–' + Math.round((s[2] - 32) * 5 / 9) + '°C</b></div>'; }).join('') + '</div><div class="pad"></div></div>';
  };
  U.doneChip = function (d) { return '<button class="donechip" data-act="donep">' + ic('therm') + 'Done at ' + esc(bothExact(d.f)) + '</button>'; };

  // ---------- getting ready ----------
  U.mise = function (r) {
    if (!r) return U.bar('Get ready') + U.empty('book', 'This recipe is gone', '');
    var sc = U.scaleOf(r), m = K.mise(r, sc.f, sc.sys), ch = (V().mchk || (V().mchk = {}))[r.id] || {};
    var sec = function (title, list, icon) {
      if (!list.length) return '';
      return U.lbl(title) + '<div class="card">' + list.map(function (x) {
        return '<div class="ing' + (ch[x.id] ? ' done' : '') + '" data-act="mchk" data-rid="' + r.id + '" data-id="' + esc(x.id) + '"><span class="box">' + ic('check') + '</span><span class="ing-t"><span class="it">' + esc(x.text) + '</span><s class="strike"></s></span></div>';
      }).join('') + '</div>';
    };
    var total = m.heat.length + m.cut.length + m.ready.length + m.measure.length + m.tools.length, done = Object.keys(ch).filter(function (k) { return ch[k]; }).length;
    return U.bar('Get ready') + '<div class="scroll" data-key="mise:' + r.id + '"><p class="hint pad-x">Everything to do before you start cooking <b>' + esc(r.title) + '</b>, at ' + U.multText(sc.f) + '. Tick things off as you go.</p>' +
      sec('First', m.heat) + sec('Get out', m.tools) + sec('Cut and chop', m.cut) + sec('Get ready', m.ready) + sec('Measure out', m.measure) +
      '<p class="hint pad-x">' + done + ' of ' + total + ' done.</p><div class="pad tall"></div></div>' +
      '<div class="dock"><button class="btn primary wide big" data-act="cook" data-id="' + r.id + '">Start Cook Mode' + ic('next') + '</button></div>';
  };

  // ---------- the meal timeline ----------
  U.timeline = function () {
    var v = V().tl || {}, ids = v.ids || [], at = v.at || '';
    var html = U.bar('Meal timeline') + '<div class="scroll" data-key="timeline"><p class="hint pad-x">Pick the dishes and when you want to eat. The timeline works back from there, using each recipe\'s times and the timers in its steps.</p>' +
      '<div class="card pad-card"><label class="fl">Ready at<input class="field" type="time" data-in="tlat" value="' + esc(at) + '"></label><div class="lbl"><span>Dishes</span></div><div class="tldish">' +
      ids.map(function (id, c) { var r = S.get(id); return r ? '<span class="chip on d' + (c % 4) + '"><i class="dot"></i><span class="ct">' + esc(r.title) + '</span><button class="x" data-act="tldel" data-id="' + id + '" aria-label="Remove">' + ic('close') + '</button></span>' : ''; }).join('') +
      '<button class="chip" data-act="tlpick">' + ic('plus') + 'Add a dish</button></div></div>';
    if (!ids.length) return html + U.empty('clock', 'No dishes yet', 'Add two or three recipes you are making together. Today\'s plan is added for you when there is one.') + '</div>';
    var when = U.tlTime(at), tl = K.timeline(ids, when), now = Date.now();
    html += '<div class="tlhead"><div><small>Start cooking at</small><b class="mono">' + esc(clock(tl.first)) + '</b></div><div><small>Everything ready</small><b class="mono">' + esc(clock(when)) + '</b></div></div>' + (U.bigMeal ? U.bigMeal(ids, tl) : '') + (U.comboBtn ? U.comboBtn(ids) : '');
    if (tl.first < now) html += '<p class="hint warn pad-x">' + ic('info') + 'That start time has passed. Move "Ready at" later, or start now and eat a bit later.</p>';
    html += '<div class="tl">';
    var last = '';
    tl.items.forEach(function (x) {
      var r = S.get(x.rid), t = clock(x.at);
      html += '<div class="tli d' + (x.c % 4) + (x.at < now ? ' past' : '') + '"><span class="tlt mono">' + (t !== last ? esc(t) : '') + '</span><i class="dot"></i><div class="tlb"><small>' + esc(r.title) + ' · step ' + (x.n + 1) + '</small><p>' + esc(x.text) + '</p>' +
        '<small class="mono faint">' + (x.hands ? x.hands + ' min hands-on' : '') + (x.wait ? (x.hands ? ' · ' : '') + x.wait + ' min waiting' : '') + '</small></div>' +
        '<button class="round sm" data-act="cook" data-id="' + r.id + '" data-step="' + x.n + '" aria-label="Cook this step">' + ic('pot') + '</button></div>';
      last = t;
    });
    html += '<div class="tli end"><span class="tlt mono">' + esc(clock(when)) + '</span><i class="dot"></i><div class="tlb"><p><b>Everything is ready.</b></p></div></div></div>';
    html += '<div class="pad-x"><button class="btn primary wide" data-act="tlalarm">' + ic('bell') + 'Remind me when to start each dish</button><p class="hint">Sets a timer for the moment each dish should start. Times are estimates from the recipes.</p></div>';
    return html + '<div class="pad"></div></div>';
  };
  U.tlTime = function (hhmm) {
    var d = new Date(), m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})/);
    if (m) d.setHours(+m[1], +m[2], 0, 0); else { d.setMinutes(d.getMinutes() + 90); d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15, 0, 0); }
    return d.getTime();
  };
  U.tlPick = function () {
    var ids = (V().tl || {}).ids || [], q = (V().tlq || '').toLowerCase();
    var list = (q ? S.search(q) : db().recipes).filter(function (r) { return ids.indexOf(r.id) < 0; }).slice(0, 40);
    return '<div class="sh-h"><h2>Add a dish</h2></div><div class="sh-b"><label class="search in-sheet">' + ic('search') + '<input data-in="tlq" placeholder="Find a recipe" value="' + esc(V().tlq || '') + '" autocomplete="off"></label><div class="picklist" id="tlpicks">' + U.tlPickList(list) + '</div></div>';
  };
  U.tlPickList = function (list) {
    return list.length ? list.map(function (r) { return '<button class="pick" data-act="tladd" data-id="' + r.id + '"><span class="thumb sm">' + U.cover(r) + '</span><span><b>' + esc(r.title) + '</b><small class="mono">about ' + esc(P.fmtMins(K.recipeMins(r))) + '</small></span></button>'; }).join('') : '<p class="hint">No recipes match.</p>';
  };

  // ---------- big timers ----------
  U.bigTimers = function () {
    var ts = db().timers.filter(function (t) { return !t.gone; }), C = HM.COOK;
    var tiles = ts.map(function (t) {
      var l = C.left(t);
      return '<div class="btile' + (t.rang ? ' rang' : t.left != null ? ' paused' : '') + '"><b class="bl">' + esc(t.label) + '</b><span class="bd mono" data-tl="' + t.id + '">' + (t.rang ? 'Done' : P.fmtDur(l / 1000)) + '</span>' +
        '<div class="tbar"><i data-tp="' + t.id + '" style="width:' + (t.rang ? 100 : 100 - l / t.total * 100).toFixed(1) + '%"></i></div><div class="ba">' +
        (t.rang ? '' : '<button class="round dark" data-act="tpause" data-id="' + t.id + '" aria-label="Pause">' + ic(t.left != null ? 'play' : 'pause') + '</button>') +
        '<button class="round dark" data-act="tplus" data-id="' + t.id + '" aria-label="One more minute"><b class="mono">+1</b></button><button class="round dark" data-act="tstop" data-id="' + t.id + '" aria-label="Stop">' + ic('close') + '</button></div></div>';
    }).join('');
    return '<div class="cook cast bigt"><header class="ck-top"><button class="round dark" data-act="back" aria-label="Back">' + ic('back') + '</button><span class="ck-pos">Timers</span><span></span></header>' +
      '<div class="bgrid n' + Math.min(ts.length, 4) + '">' + (tiles || '<p class="ck-empty">No timers running.<br>Start one below, or tap a time in any step.</p>') + '</div>' +
      '<div class="bquick">' + [1, 3, 5, 10, 15, 30, 60].map(function (m) { return '<button class="chip dark" data-act="tquick" data-v="' + m + '">' + (m < 60 ? m + ' min' : '1 hour') + '</button>'; }).join('') + '</div></div>';
  };

  // ---------- leftovers ----------
  U.leftRow = function (l) {
    var d = K.daysLeft(l), cls = l.where === 'freezer' ? 'cold' : d < 0 ? 'bad' : d <= 1 ? 'warn' : '';
    var word = l.where === 'freezer' ? 'Freezer' : d < 0 ? 'Past its time' : d === 0 ? 'Eat today' : d === 1 ? '1 day left' : d + ' days left';
    var r = l.rid && S.get(l.rid);
    return '<div class="lrow left"><div class="thumb">' + (r ? U.cover(r) : '<span class="blank">' + ic('jar') + '</span>') + '</div><div class="lr-b"><b>' + esc(l.name) + '</b><small>' + (l.serves ? l.serves + ' serving' + (l.serves > 1 ? 's' : '') + ' · ' : '') + 'made ' + esc(U.dateWord(l.made).toLowerCase()) + '</small>' +
      '<span class="lbtns"><button class="chip sm" data-act="leftdone" data-id="' + l.id + '" data-v="eaten">Eaten</button>' + (l.where === 'fridge' ? '<button class="chip sm" data-act="leftdone" data-id="' + l.id + '" data-v="freezer">Froze it</button>' : '') + '<button class="chip sm" data-act="leftdone" data-id="' + l.id + '" data-v="tossed">Tossed</button></span></div>' +
      '<span class="days ' + cls + '">' + esc(word) + '</span></div>';
  };
  U.leftP = function () {
    var now = K.leftNow(), fr = now.filter(function (l) { return l.where === 'fridge'; }), fz = now.filter(function (l) { return l.where === 'freezer'; });
    var html = U.bar('Leftovers', '<button class="round ghost" data-act="leftadd" aria-label="Add leftovers">' + ic('plus') + '</button>') + '<div class="scroll" data-key="left">';
    if (!now.length) return html + U.empty('jar', 'Nothing in the fridge', 'When you finish cooking, say how much is left and it shows here with how long it keeps.', '<button class="btn" data-act="leftadd">' + ic('plus') + 'Add leftovers</button>') + '</div>';
    if (fr.length) html += U.lbl('Fridge') + '<div class="list">' + fr.map(U.leftRow).join('') + '</div>';
    if (fz.length) html += U.lbl('Freezer') + '<div class="list">' + fz.map(U.leftRow).join('') + '</div>';
    if (U.makeovers) html += U.makeovers(now);
    return html + '<p class="hint pad-x">Keeping times are general guides for cooked food in a fridge at 40°F (4°C) or colder. When in doubt, throw it out.</p><div class="pad"></div></div>';
  };
  U.leftSheet = function () {
    var e = V().ledit || {}, r = e.rid && S.get(e.rid);
    var days = e.where === 'freezer' ? D.keepFreezer : K.keepDays((e.name || (r ? r.title : '')) + ' ' + (r ? r.tags.join(' ') : ''));
    return '<div class="sh-h"><h2>Leftovers</h2></div><div class="sh-b"><input class="field" data-f="lname" placeholder="What is it? e.g. Chili" value="' + esc(e.name || (r ? r.title : '')) + '">' +
      '<div class="sc-row"><span class="sc-l">Servings</span><div class="stepper"><button data-act="lserves" data-d="-1">' + ic('minus') + '</button><b class="mono">' + (e.serves || 1) + '</b><button data-act="lserves" data-d="1">' + ic('plus') + '</button></div></div>' +
      U.seg([['fridge', 'Fridge'], ['freezer', 'Freezer']], e.where || 'fridge', 'lwhere') + '<p class="hint">Keeps about ' + (e.where === 'freezer' ? '3 months' : days + ' days') + '.</p></div>' +
      '<div class="sh-f"><button class="btn primary wide" data-act="lsave">Put it away</button></div>';
  };
  U.leftCard = function () {
    var soon = K.leftSoon();
    if (!soon.length) return '';
    return '<button class="card soon" data-act="leftp">' + ic('jar') + '<span><b>Eat soon:</b> ' + esc(soon.slice(0, 3).map(function (l) { return l.name; }).join(', ')) + '<small>' + (K.daysLeft(soon[0]) < 0 ? 'Some are past their time' : 'In the fridge, ' + (K.daysLeft(soon[0]) === 0 ? 'eat today' : 'one day left')) + '</small></span>' + ic('next') + '</button>';
  };

  // ---------- prices and cost ----------
  U.costLine = function (r, sc) {
    if (!Object.keys(db().prices).length) return '';
    var c = K.cost(r, sc.f);
    if (!c.n) return '<button class="costline" data-act="cost" data-id="' + r.id + '">' + ic('cart') + '<span>Add prices to see what it costs</span></button>';
    return '<button class="costline" data-act="cost" data-id="' + r.id + '">' + ic('cart') + '<span>About <b class="mono">' + esc(K.money(c.per)) + '</b> a serving · <b class="mono">' + esc(K.money(c.total)) + '</b> in all' + (c.n < c.of ? ' <small>(' + c.n + ' of ' + c.of + ' priced)</small>' : '') + '</span>' + ic('next') + '</button>';
  };
  U.costSheet = function (r) {
    var sc = U.scaleOf(r), c = K.cost(r, sc.f);
    return '<div class="sh-h"><h2>What it costs</h2><span class="mono faint">' + U.multText(sc.f) + '</span></div><div class="sh-b"><div class="costtop"><div><small>A serving</small><b class="mono">' + esc(K.money(c.per)) + '</b></div><div><small>In all</small><b class="mono">' + esc(K.money(c.total)) + '</b></div></div>' +
      '<div class="card">' + r.ings.filter(function (i) { return i.group == null && i.item && i.q != null; }).map(function (i) {
        var v = K.lineCost(i, sc.f), pe = K.priceOf(i.item);
        return '<button class="srow" data-act="price" data-v="' + esc(i.item) + '"><span><b>' + esc(P.lineText(i, sc.f, sc.sys)) + '</b><small>' + (pe ? esc(K.money(pe.p) + ' for ' + pe.text) : S.isStaple(P.key(i.item)) ? 'A staple: not counted' : 'No price yet: tap to add') + '</small></span><b class="mono">' + (v != null ? esc(K.money(v)) : '—') + '</b></button>';
      }).join('') + '</div><p class="hint">Prices are yours, typed once and used in every recipe. Staples without a price are not counted.</p>' +
      '<button class="btn wide" data-act="krrecipe" data-id="' + r.id + '">' + ic('cart') + (HM.KR.hasStore() ? 'Get prices from ' + esc(db().set.krLocName.split(',')[0]) : 'Get prices from Kroger') + '</button></div>';
  };
  U.priceSheet = function (name) {
    var pe = K.priceOf(name) || {};
    return '<div class="sh-h"><h2>' + esc(name) + '</h2></div><div class="sh-b"><p class="hint">What you pay, and for how much. For example 3.99 for 1 lb, or 0.50 for 1.</p>' +
      '<div class="fl2"><label class="fl">Price (' + esc(K.cur()) + ')<input class="field num" data-f="pp" type="number" inputmode="decimal" step="0.01" value="' + esc(pe.p != null ? pe.p : '') + '"></label>' +
      '<label class="fl">For<input class="field" data-f="pa" value="' + esc(pe.text || '1') + '" placeholder="1 lb"></label></div>' +
      (pe && HM.KR.doubt(name) ? '<div class="krdoubt">' + ic('info') + '<p>This might be the wrong product. <b>' + esc(pe.what) + '</b> doesn\'t look like ' + esc(HM.KR.term(name)) + '.</p><button class="btn wide" data-act="krredo" data-v="' + esc(name) + '">' + ic('search') + 'Find the right one</button></div>' : '') +
      (HM.KR.link(pe) ? '<button class="btn wide krsee" data-act="openurl" data-url="' + esc(HM.KR.link(pe)) + '">' + ic('cart') + '<span>See it at Kroger<small>' + esc(pe.what || '') + '</small></span><i>↗</i></button>' : '') + (U.watchRow ? U.watchRow(name) : '') + U.priceHist(name) + '</div>' +
      '<div class="sh-f">' + (pe.p != null ? '<button class="btn" data-act="pricedel" data-v="' + esc(name) + '">Remove</button>' : '') + '<button class="btn primary wide" data-act="pricesave" data-v="' + esc(name) + '">Save</button></div>';
  };
  U.prices = function () {
    var list = K.priceList(), q = (V().prq || '').toLowerCase();
    if (q) list = list.filter(function (x) { return x.key.indexOf(q) >= 0; });
    var priced = list.filter(function (x) { return K.priceOf(x.name); }), rest = list.filter(function (x) { return !K.priceOf(x.name); });
    var row = function (x) { var pe = K.priceOf(x.name); return '<button class="srow" data-act="price" data-v="' + esc(x.name) + '" data-kr="' + esc(x.name) + '"><span><b>' + esc(x.key) + '</b><small>In ' + x.n + ' recipe' + (x.n > 1 ? 's' : '') + '</small></span>' + (pe ? '<b class="mono">' + U.trendTag(x.name) + esc(K.money(pe.p)) + ' / ' + esc(pe.text) + (HM.KR.doubt(x.name) ? '<small class="from warnc">Wrong product?</small>' : pe.from ? '<small class="from">' + esc(pe.from) + (pe.sale ? ', sale' : '') + '</small>' : '') + '</b>' : '<b class="faint">Add</b>') + '</button>'; };
    var doubts = HM.KR.doubts();
    return U.bar('Prices') + '<div class="scroll" data-key="prices"><p class="hint pad-x">Type what you pay once. Recipes then show about what a serving costs, and the meal plan shows the week. You can also add a price from any grocery item. Swipe a food right for its Kroger page.</p>' +
      '<div class="card pad-card"><div class="srow"><span><b>Currency</b></span>' + U.seg([['$', '$'], ['€', '€'], ['£', '£']], K.cur(), 'cur') + '</div>' +
      srow('budget', 'cart', 'Weekly food budget', HM.W.budget() ? esc(K.money(HM.W.budget())) + ' a week for planned meals' : 'Off. Set one to keep the week\'s plan under it.') + '</div>' +
      '<div class="pad-x"><button class="btn wide" data-act="' + (HM.KR.hasStore() ? 'krall' : 'kroger') + '">' + ic('cart') + (HM.KR.hasStore() ? 'Fill in prices from Kroger' : 'Get real prices from Kroger') + '</button></div>' +
      (doubts.length && HM.KR.hasStore() ? '<div class="pad-x"><div class="krdoubt">' + ic('info') + '<p>' + doubts.length + ' Kroger price' + (doubts.length === 1 ? ' looks' : 's look') + ' like the wrong product, like <b>' + esc(K.priceOf(doubts[0].name).what) + '</b> for ' + esc(doubts[0].key) + '.</p><button class="btn wide" data-act="krredo">' + ic('search') + 'Look ' + (doubts.length === 1 ? 'it' : 'them') + ' up again</button></div></div>' : '') +
      '<label class="search pad-x2">' + ic('search') + '<input data-in="prq" type="search" placeholder="Find an ingredient" value="' + esc(V().prq || '') + '" autocomplete="off"></label>' +
      (priced.length ? U.lbl('Priced') + '<div class="card">' + priced.map(row).join('') + '</div>' : '') +
      (rest.length ? U.lbl('Not priced yet') + '<div class="card">' + rest.slice(0, 80).map(row).join('') + '</div>' : '') + '<div class="pad"></div></div>';
  };
  U.weekCost = function (start) {
    if (!Object.keys(db().prices).length) return '';
    var total = 0, n = 0;
    for (var k = 0; k < 7; k++) S.planDay(S.addDays(start, k)).forEach(function (e) {
      var r = e.rid && !e.left && S.get(e.rid);
      if (!r) return;
      var c = K.cost(r, S.cookFor(e) / (r.serves || 1));
      if (c.n) { total += c.total; n++; }
    });
    return n ? '<p class="hint">This week\'s planned meals cost about <b class="mono">' + esc(K.money(total)) + '</b>, from your prices.</p>' : '';
  };

  // ---------- shops ----------
  U.storeChips = function () {
    var st = db().set.stores;
    if (st.length < 2) return '';
    return '<div class="chips shopchips">' + st.map(function (s) { return '<button class="chip' + (s.id === db().set.store ? ' on' : '') + '" data-act="store" data-id="' + s.id + '">' + ic('cart') + esc(s.name) + '</button>'; }).join('') + '</div>';
  };

  // ---------- not made in a while ----------
  U.rotateRow = function () {
    var list = K.rotate(8);
    if (!list.length) return '';
    return U.lbl("Haven't had in a while") + '<div class="hrow">' + list.map(function (r) {
      return '<button class="hcard" data-act="rotplan" data-id="' + r.id + '"><div class="pic">' + U.cover(r) + '</div><b>' + esc(r.title) + '</b><small>' + esc(K.sinceText(r.lastCooked)) + ' ago</small></button>';
    }).join('') + '</div>';
  };

  // ---------- your numbers ----------
  U.stats = function () {
    var s = K.stats(), mo = V().smo || 0, base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + mo);
    var y = base.getFullYear(), m = base.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, len = new Date(y, m + 1, 0).getDate(), cells = '';
    for (var k = 0; k < first; k++) cells += '<i></i>';
    for (var d = 1; d <= len; d++) { var key = y + '-' + ('0' + (m + 1)).slice(-2) + '-' + ('0' + d).slice(-2), n = s.days[key] || 0; cells += '<i class="' + (n ? 'on n' + Math.min(n, 3) : '') + (key === S.day() ? ' today' : '') + '"><span>' + d + '</span></i>'; }
    var big = function (n, t) { return '<div><b class="mono">' + n + '</b><small>' + t + '</small></div>'; };
    var html = U.bar('Your numbers') + '<div class="scroll" data-key="stats"><div class="statgrid">' + big(s.cooks, 'times cooked') + big(s.month, 'this month') + big(s.streak, 'week' + (s.streak === 1 ? '' : 's') + ' in a row') +
      big(s.distinct + '<small>/' + s.recipes + '</small>', 'recipes tried') + big(s.avg ? s.avg.toFixed(1) : '—', 'average stars') + big(s.newThisYear, 'new this year') + '</div>' +
      U.lbl('Cooking days') + '<div class="card pad-card"><div class="calnav"><button class="round ghost sm" data-act="smo" data-d="-1" aria-label="Earlier">' + ic('back') + '</button><b>' + esc(base.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })) + '</b><button class="round ghost sm" data-act="smo" data-d="1"' + (mo >= 0 ? ' disabled' : '') + ' aria-label="Later">' + ic('next') + '</button></div>' +
      '<div class="cal"><b>M</b><b>T</b><b>W</b><b>T</b><b>F</b><b>S</b><b>S</b>' + cells + '</div></div>';
    if (s.most.length) html += U.lbl('Most cooked') + '<div class="list">' + s.most.map(function (r) { return '<button class="lrow" data-act="open" data-id="' + r.id + '"><div class="thumb">' + U.cover(r) + '</div><div class="lr-b"><b>' + esc(r.title) + '</b><small>Last ' + esc(U.ago(r.lastCooked)) + '</small></div><span class="frac mono">' + r.cooked + '×</span></button>'; }).join('') + '</div>';
    if (s.best.length) html += U.lbl('Best rated') + '<div class="list">' + s.best.map(function (r) { return '<button class="lrow" data-act="open" data-id="' + r.id + '"><div class="thumb">' + U.cover(r) + '</div><div class="lr-b"><b>' + esc(r.title) + '</b>' + U.stars(S.rating(r)) + '</div></button>'; }).join('') + '</div>';
    if (s.cuisines.length) { var mx = s.cuisines[0][1]; html += U.lbl('Cuisines you cook') + '<div class="card pad-card">' + s.cuisines.slice(0, 6).map(function (c) { return '<div class="barrow"><span>' + esc(c[0]) + '</span><i style="width:' + Math.max(6, c[1] / mx * 100).toFixed(0) + '%"></i><b class="mono">' + c[1] + '</b></div>'; }).join('') + '</div>'; }
    if (s.eaten || s.tossed) html += U.lbl('Leftovers') + '<div class="card pad-card"><p>' + s.eaten + ' eaten, ' + s.tossed + ' thrown away.' + (s.eaten + s.tossed ? ' That\'s ' + Math.round(s.eaten / (s.eaten + s.tossed) * 100) + '% eaten.' : '') + '</p></div>';
    if (!s.cooks) html += '<p class="hint pad-x">Finish a recipe in Cook Mode, or log a cook on a recipe page, and your numbers grow here.</p>';
    return html + '<div class="pad"></div></div>';
  };

  // ---------- duplicates ----------
  U.dupes = function () {
    var list = K.dupes();
    var html = U.bar('Find duplicates') + '<div class="scroll" data-key="dupes"><p class="hint pad-x">Recipes that look like the same dish. Merging keeps one: the other\'s cooks, ratings, notes, collections and plan go with it.</p>';
    if (!list.length) return html + U.empty('check', 'No duplicates', 'Every recipe looks different from the others.') + '</div>';
    list.forEach(function (x) {
      var side = function (r) { return '<button class="dside" data-act="open" data-id="' + r.id + '"><div class="pic">' + U.cover(r) + '</div><b>' + esc(r.title) + '</b><small>' + r.ings.filter(function (i) { return i.group == null; }).length + ' ingredients · ' + (r.cooked ? 'cooked ' + r.cooked + '×' : 'not cooked') + ' · ' + esc(U.ago(r.created)) + '</small></button>'; };
      html += '<div class="card dupe"><small class="why">' + esc(x.why) + '</small><div class="dpair">' + side(x.a) + side(x.b) + '</div><div class="row-btns">' +
        '<button class="btn sm" data-act="dupkeep" data-keep="' + x.a.id + '" data-drop="' + x.b.id + '">Keep the left</button><button class="btn sm" data-act="dupkeep" data-keep="' + x.b.id + '" data-drop="' + x.a.id + '">Keep the right</button>' +
        '<button class="btn sm ghost" data-act="dupno" data-a="' + x.a.id + '" data-b="' + x.b.id + '">Not the same</button></div></div>';
    });
    return html + '<div class="pad"></div></div>';
  };

  // ---------- nutrition ----------
  U.nutCard = function (r) {
    var open = (V().nut || {})[r.id], n = K.nutrition(r);
    if (!n.n) return '';
    var head = '<button class="nuthead" data-act="nut" data-id="' + r.id + '">' + ic('leaf') + '<span>Nutrition <small>per serving, estimated</small></span><b class="mono">' + Math.round(n.kcal) + ' kcal</b>' + ic(open ? 'up' : 'down') + '</button>';
    if (!open) return '<div class="card nut">' + head + '</div>';
    var cell = function (v, u, t) { return '<div><b class="mono">' + v + '<small>' + u + '</small></b><small>' + t + '</small></div>'; };
    return '<div class="card nut open">' + head + '<div class="nutgrid">' + cell(Math.round(n.protein), 'g', 'Protein') + cell(Math.round(n.carbs), 'g', 'Carbs') + cell(Math.round(n.fat), 'g', 'Fat') +
      cell(Math.round(n.fibre), 'g', 'Fibre') + cell(Math.round(n.sodium), 'mg', 'Sodium') + cell(r.serves, '', 'Servings') + '</div>' +
      '<p class="hint">A rough guide from a built-in food table, for ' + n.n + ' of ' + n.of + ' ingredients' + (n.missed.length ? '. Not counted: ' + esc(n.missed.slice(0, 5).join(', ')) + (n.missed.length > 5 ? '…' : '') : '') + '. Oil for frying is counted as partly soaked up.</p></div>';
  };

  // ---------- baker's percentages ----------
  U.bakerSheet = function (r) {
    var sc = U.scaleOf(r), b = K.baker(r, sc.f);
    if (!b) return '<div class="sh-h"><h2>Baker\'s percentages</h2></div><div class="sh-b"><p>This recipe has no flour we can weigh.</p></div>';
    return '<div class="sh-h"><h2>Baker\'s percentages</h2><span class="mono faint">' + U.multText(sc.f) + '</span></div><div class="sh-b"><p class="hint">Every ingredient as a share of the flour, which is 100%. Bakers use this to compare and scale doughs.</p>' +
      '<div class="costtop"><div><small>Flour</small><b class="mono">' + Math.round(b.flour) + ' g</b></div><div><small>Hydration</small><b class="mono">' + Math.round(b.hydration) + '%</b></div></div>' +
      '<table class="tbl"><tr><th>Ingredient</th><th>g</th><th>%</th></tr>' + b.rows.map(function (x) {
        return '<tr><td>' + esc(x.ing.item) + '</td><td class="mono">' + (x.g == null ? '—' : x.g < 10 ? (Math.round(x.g * 10) / 10) : Math.round(x.g)) + '</td><td class="mono">' + (x.pct == null ? '—' : x.pct < 10 ? x.pct.toFixed(1) : Math.round(x.pct)) + '</td></tr>';
      }).join('') + '</table>' +
      '<div class="lbl"><span>Scale by the flour you have</span></div><div class="addrow in"><input class="field num" data-f="bflour" type="number" inputmode="numeric" placeholder="Grams of flour, e.g. 750"><button class="btn primary" data-act="bakerscale" data-id="' + r.id + '">Scale</button></div></div>';
  };

  // ---------- family recipes ----------
  U.familyBlock = function (r) {
    var f = r.family;
    if (!f) return '';
    var card = f.card || r.scan;
    return '<div class="family"><div class="fam-b"><small>' + ic('heart') + 'Family recipe</small><b>' + (f.from ? 'From ' + esc(f.from) + '’s kitchen' : 'A family recipe') + '</b>' + (f.story ? '<p>' + esc(f.story) + '</p>' : '') + '</div>' +
      (card ? '<button class="fam-card" data-act="seecard" data-id="' + r.id + '"><img alt="The original card" src="' + esc(HM.APP.photoSrc(card)) + '"></button>' : '') + '</div>';
  };

  // ---------- recipes like this ----------
  U.similar = function (r) {
    var list = K.similar(r, 4);
    if (!list.length) return '';
    return U.lbl('More like this') + '<div class="hrow">' + list.map(function (x) { return '<button class="hcard" data-act="open" data-id="' + x.id + '"><div class="pic">' + U.cover(x) + '</div><b>' + esc(x.title) + '</b><small class="mono">' + esc(U.timeText(x)) + '</small></button>'; }).join('') + '</div>';
  };

  // ---------- the recipe's tool chips ----------
  U.rtools = function (r) {
    var b = K.baker(r, 1);
    return '<div class="chips rtools"><button class="chip" data-act="mise" data-id="' + r.id + '">' + ic('list') + 'Get ready</button>' +
      (b ? '<button class="chip" data-act="baker" data-id="' + r.id + '">' + ic('scale') + 'Baker\'s %</button>' : '') +
      '<button class="chip" data-act="pansr" data-id="' + r.id + '">' + ic('grid') + 'Other pan</button>' +
      '<button class="chip" data-act="makeit" data-id="' + r.id + '">' + ic('wand') + 'Make it…</button>' +
      '<button class="chip" data-act="timelinr" data-id="' + r.id + '">' + ic('clock') + 'Timeline</button></div>';
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
