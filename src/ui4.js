// Hearth & Mise: the screens for deciding, spending and remembering. How it tasted, what done looks like,
// dinner roulette, filling the week, the budget, the grocery total, Kroger sales and cheaper picks, price history,
// the cooking diary, the year in review, and recipe cards as pictures. Each returns HTML, except U.drawCard.
(function (HM) {
  'use strict';
  var U = HM.UI, W = HM.W, K = HM.K, KR = HM.KR, P = HM.P, S = HM.S, D = HM.D, A = HM.Art, esc = P.esc, ic = A.icon;
  var V = function () { return HM.V; };
  var db = function () { return HM.db; };
  var srow = function (act, icon, title, sub, extra) { return '<button class="srow link-row" data-act="' + act + '"' + (extra || '') + '>' + ic(icon) + '<span><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + ic('next') + '</button>'; };
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var WD = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
  var when = function (day) { var w = U.dateWord(day); return /^(Today|Yesterday|Tomorrow)\b/.test(w) ? w.charAt(0).toLowerCase() + w.slice(1) : w; };
  var shortDay = function (day) { return S.dateOf(day).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); };

  // ---------- how it tasted ----------
  // On Cook Mode's end card: what it tasted like, and how to fix the plate in front of you.
  U.tasteChips = function (c) {
    var on = c.taste || [];
    var html = '<div class="taste"><p class="tq">How does it taste?</p><div class="chips wrap tight">' + D.taste.map(function (t) {
      return '<button class="chip dark' + (on.indexOf(t.id) >= 0 ? ' on' : '') + '" data-act="cktaste" data-v="' + t.id + '">' + esc(t.w) + '</button>';
    }).join('') + '</div>';
    var fix = on.map(W.tasteOf).filter(function (t) { return t && t.now; });
    if (fix.length) html += '<div class="tfix">' + fix.map(function (t) { return '<p><b>' + esc(t.w) + ':</b> ' + esc(t.now) + '</p>'; }).join('') + '<small>Saved for next time, too.</small></div>';
    return html + '</div>';
  };
  // On the recipe page and Cook Mode's first step: what you said last time.
  U.tasteCard = function (r, dark) {
    var t = W.tasteNote(r);
    if (!t) return '';
    return '<div class="tlast' + (dark ? ' dark' : '') + '">' + ic('note') + '<div><b>Last time it was ' + esc(t.words.join(' and ')) + '.</b>' + t.next.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div></div>';
  };

  // ---------- what done looks like ----------
  var crust = '#5E3420';
  var PICS = {
    steak: function (c, band) {
      var i = 4 + band * 22;
      return '<rect x="6" y="14" width="88" height="44" rx="16" fill="' + crust + '"/><rect x="9" y="17" width="82" height="38" rx="13" fill="#A48270"/>' +
        '<rect x="' + (9 + i) + '" y="' + (17 + i * 0.45) + '" width="' + Math.max(4, 82 - i * 2) + '" height="' + Math.max(4, 38 - i * 0.9) + '" rx="' + Math.max(2, 13 - i * 0.4) + '" fill="' + c + '"/>';
    },
    chicken: function (c, done) {
      return '<path d="M10 40c0-16 18-26 42-26s38 10 38 24-16 22-40 22S10 54 10 40z" fill="#D9A66B"/><path d="M15 40c0-13 16-21 37-21s33 8 33 19-14 18-35 18-35-4-35-16z" fill="' + (done ? c : '#F1D9CB') + '"/>' +
        (done ? '<path d="M30 34c10-4 26-4 36 2M28 44c12 3 26 3 38-2" stroke="#E2CDB4" stroke-width="2" fill="none"/>' : '<ellipse cx="52" cy="38" rx="20" ry="9" fill="' + c + '"/><path d="M40 34c4-2 10-2 14 0" stroke="#fff" stroke-width="2" opacity=".7" fill="none"/>');
    },
    egg: function (c, runny) {
      return '<ellipse cx="50" cy="36" rx="30" ry="24" fill="#FFFDF6" stroke="#E6DCC8" stroke-width="2"/>' +
        (runny >= 1 ? '<circle cx="50" cy="36" r="12" fill="' + c + '"/><path d="M44 46c0 6 4 12 6 12s5-5 5-12z" fill="' + c + '"/><circle cx="46" cy="32" r="3" fill="#fff" opacity=".6"/>'
          : runny > 0 ? '<circle cx="50" cy="36" r="12" fill="#F6C65A"/><circle cx="50" cy="36" r="7" fill="' + c + '"/><circle cx="47" cy="33" r="2" fill="#fff" opacity=".5"/>'
            : '<circle cx="50" cy="36" r="12" fill="' + c + '"/>');
    },
    fried: function (c, runny) {
      return '<path d="M20 40c-6-14 8-26 24-24 10-8 30-4 34 8 12 4 12 22 0 26-6 10-26 12-36 6-14 4-26-4-22-16z" fill="#FFFDF6" stroke="#E6DCC8" stroke-width="2"/>' +
        '<circle cx="48" cy="36" r="11" fill="' + c + '"/>' + (runny >= 1 ? '<circle cx="45" cy="33" r="3" fill="#fff" opacity=".7"/>' : '<circle cx="48" cy="36" r="11" fill="#fff" opacity="' + (runny > 0 ? 0.35 : 0.2) + '"/>');
    },
    scram: function (c, stage) {
      var base = '<ellipse cx="50" cy="38" rx="42" ry="24" fill="#3A3633"/><ellipse cx="50" cy="38" rx="36" ry="19" fill="#55504B"/>';
      if (!stage) return base + '<ellipse cx="50" cy="38" rx="28" ry="13" fill="' + c + '" opacity=".85"/><circle cx="40" cy="36" r="4" fill="#F9E7A4"/><circle cx="58" cy="40" r="3" fill="#F9E7A4"/>';
      var curds = '';
      [[36, 34], [46, 30], [58, 33], [66, 40], [52, 42], [40, 44], [30, 40], [60, 47]].forEach(function (p, k) { curds += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (stage === 1 ? 8 - (k % 3) : 6 - (k % 2)) + '" fill="' + c + '"/>'; });
      if (stage === 2) curds += '<circle cx="44" cy="32" r="2" fill="#9A6A2A"/><circle cx="60" cy="44" r="2.4" fill="#9A6A2A"/><circle cx="34" cy="42" r="1.6" fill="#9A6A2A"/>';
      else curds += '<path d="M40 30c3-2 6-2 8 0M56 38c3-2 6-2 8 0" stroke="#fff" stroke-width="1.6" opacity=".7" fill="none"/>';
      return base + curds;
    },
    pasta: function (c, core) {
      return '<circle cx="50" cy="36" r="24" fill="' + c + '" stroke="#D8C38D" stroke-width="2"/>' + (core ? '<circle cx="50" cy="36" r="' + (core * 36) + '" fill="#FFFBEA" stroke="#E7DBB6" stroke-width="1"/>' : '<circle cx="50" cy="36" r="17" fill="#F6EACB" opacity=".6"/>');
    },
    rice: function (c, done) {
      var top = '<path d="M14 26h72v28c0 6-6 10-12 10H26c-6 0-12-4-12-10z" fill="#8A8580"/><ellipse cx="50" cy="26" rx="36" ry="9" fill="' + c + '" stroke="#CFC6B2" stroke-width="2"/>';
      if (done) return top + '<circle cx="38" cy="25" r="2" fill="#B9AF99"/><circle cx="52" cy="23" r="2" fill="#B9AF99"/><circle cx="62" cy="28" r="2" fill="#B9AF99"/><circle cx="46" cy="29" r="1.6" fill="#B9AF99"/>';
      return top + '<ellipse cx="50" cy="26" rx="26" ry="5" fill="#C9DCE6" opacity=".8"/><circle cx="40" cy="25" r="2" fill="#fff"/><circle cx="56" cy="27" r="1.6" fill="#fff"/>';
    },
    onion: function (c, stage) {
      var out = '<ellipse cx="50" cy="44" rx="42" ry="20" fill="#3A3633"/>';
      for (var k = 0; k < 9; k++) out += '<path d="M' + (22 + k * 6) + ' ' + (36 + (k % 3) * 4) + 'q' + (8 + stage * 2) + ' -' + (6 - stage) + ' ' + (16 - stage * 2) + ' 0" stroke="' + c + '" stroke-width="' + (5 - stage) + '" fill="none" stroke-linecap="round"/>';
      return out;
    },
    garlic: function (c) {
      var out = '<ellipse cx="50" cy="44" rx="42" ry="20" fill="#3A3633"/>';
      [[34, 40], [46, 36], [58, 42], [66, 36], [42, 48], [54, 50]].forEach(function (p) { out += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="5" ry="3.4" fill="' + c + '"/>'; });
      return out;
    },
    pancake: function (c, done) {
      var out = '<ellipse cx="50" cy="40" rx="38" ry="22" fill="#3A3633"/><ellipse cx="50" cy="38" rx="30" ry="17" fill="' + c + '"/>';
      if (!done) [[38, 34], [52, 32], [60, 40], [44, 42], [56, 46]].forEach(function (p) { out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.2" fill="#B98E4E"/>'; });
      else out += '<ellipse cx="50" cy="36" rx="20" ry="9" fill="#DDA563" opacity=".6"/>';
      return out;
    },
    pick: function (c, clean) {
      return '<path d="M20 56l30-34 30 34z" fill="' + c + '"/><path d="M20 56h60v6H20z" fill="#8B5E34"/><path d="M50 8l4 46" stroke="#D8B47A" stroke-width="3"/>' +
        (clean ? '' : '<path d="M51.5 26l1.6 18" stroke="#7A5430" stroke-width="4.4" stroke-linecap="round"/>');
    },
    loaf: function (c) {
      return '<path d="M12 50c0-20 16-32 38-32s38 12 38 32c0 6-4 8-8 8H20c-4 0-8-2-8-8z" fill="' + c + '"/><path d="M30 30l10 10M46 24l10 12M62 28l8 10" stroke="#E7C28E" stroke-width="3" stroke-linecap="round"/>';
    },
    fish: function (c, done) {
      return '<path d="M10 40c10-16 40-20 64-14 8 2 14 6 16 14-2 8-8 12-16 14-24 6-54 2-64-14z" fill="' + c + '"/>' +
        (done ? '<path d="M30 30c4 6 4 14 0 20M44 28c4 7 4 17 0 24M58 28c4 7 4 17 0 24M72 30c3 6 3 14 0 20" stroke="#FFF3EA" stroke-width="2" fill="none"/>' : '<path d="M28 34c12-4 30-4 44 0" stroke="#fff" stroke-width="3" opacity=".55" fill="none"/>');
    },
    shrimp: function (c, shape) {
      var d = shape === 2 ? 'M14 40h70' : shape === 1 ? 'M70 22c-24-6-46 6-46 22s20 20 34 12' : 'M60 20c-18-4-30 6-30 18s12 20 24 16 16-14 12-22-10-10-18-6';
      return '<path d="' + d + '" stroke="' + c + '" stroke-width="13" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="#fff" stroke-width="2" stroke-dasharray="3 7" fill="none" opacity=".6"/>';
    }
  };
  // Creaming, whipping, sugar and dough.
  PICS.cream = function (c, fluffy) {
    var out = '<path d="M10 30h80l-8 30c-1 4-4 6-8 6H26c-4 0-7-2-8-6z" fill="#8E8A85"/><ellipse cx="50" cy="30" rx="40" ry="10" fill="#6F6A65"/>';
    if (fluffy) return out + '<path d="M18 30c4-10 12-14 20-10 4-8 16-8 20 0 8-4 18 0 22 10z" fill="' + c + '"/><path d="M30 24c4-3 8-3 12 0M54 22c4-3 8-3 12 0" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>';
    return out + '<ellipse cx="50" cy="30" rx="34" ry="7" fill="' + c + '"/>' + [[34, 29], [44, 31], [56, 28], [64, 31], [40, 27], [58, 32]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.6" fill="#C9A23A"/>'; }).join('');
  };
  PICS.peak = function (c, stage) {
    var out = '<path d="M47 4h6v26h-6z" fill="#9A938C"/><path d="M40 30h20l-3 12H43z" fill="#B5AEA6"/>';
    if (stage === 0) out += '<path d="M42 42c-4 8 0 14 8 14s12-6 8-12c-2 4-6 6-10 4s-4-6-6-6z" fill="' + c + '" stroke="#E6DCC8" stroke-width="1.6"/>';
    else if (stage === 1) out += '<path d="M42 42l4 22h8l4-22z" fill="' + c + '" stroke="#E6DCC8" stroke-width="1.6"/>';
    else out += '<path d="M40 42c-4 6-2 16 10 18 12-2 14-12 10-18z" fill="' + c + '" stroke="#E6DCC8" stroke-width="1.6"/>' + [[44, 48], [52, 46], [56, 54], [46, 55], [50, 51]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.2" fill="#E9DDB8"/>'; }).join('');
    return out;
  };
  PICS.caramel = function (c, stage) {
    var out = '<ellipse cx="50" cy="42" rx="40" ry="22" fill="#3A3633"/><ellipse cx="50" cy="40" rx="33" ry="17" fill="' + c + '"/>';
    if (stage === 0) out += '<circle cx="40" cy="38" r="3" fill="#fff" opacity=".6"/><circle cx="56" cy="42" r="2.4" fill="#fff" opacity=".6"/><circle cx="48" cy="34" r="2" fill="#fff" opacity=".6"/>';
    if (stage === 3) out += '<path d="M40 18c-4-6 4-8 0-14M56 18c-4-6 4-8 0-14" stroke="#9A938C" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    else out += '<ellipse cx="44" cy="35" rx="10" ry="3" fill="#fff" opacity=".25"/>';
    return out;
  };
  PICS.rise = function (c, stage) {
    var out = '<path d="M14 34h72l-6 28c-1 4-4 6-8 6H28c-4 0-7-2-8-6z" fill="#B9A792"/>';
    if (stage === 0) return out + '<ellipse cx="50" cy="36" rx="22" ry="9" fill="' + c + '"/>';
    if (stage === 1) return out + '<path d="M16 36c0-18 16-28 34-28s34 10 34 28z" fill="' + c + '"/><circle cx="58" cy="22" r="4" fill="#CDB98E"/>';
    return out + '<path d="M16 36c2-8 10-12 18-10 4-8 24-8 30 0 8-2 18 2 20 10z" fill="' + c + '"/><path d="M30 30c6 3 14 3 20 0M54 30c5 2 10 2 14 0" stroke="#CDB98E" stroke-width="2" fill="none"/>';
  };
  U.lookPic = function (pic) { return '<svg class="lpic" viewBox="0 0 100 72" aria-hidden="true">' + (PICS[pic[0]] ? PICS[pic[0]](pic[1], pic[2]) : '') + '</svg>'; };
  U.lookHTML = function (l) {
    return '<p class="hint">' + esc(l.why) + '</p><div class="looks">' + l.items.map(function (x) {
      return '<div class="look">' + U.lookPic(x.pic) + '<div><b>' + esc(x.name) + '</b>' + (x.temp ? '<small class="mono">' + esc(x.temp) + '</small>' : '') + '<p>' + esc(x.look) + '</p></div></div>';
    }).join('') + '</div>';
  };
  // A small button under a step that is about something with a "done" look.
  U.looksBtn = function (text, dark) {
    var l = W.lookFor(text);
    return l ? '<button class="lookbtn' + (dark ? ' dark' : '') + '" data-act="looks" data-v="' + l.id + '">' + ic('eye') + 'What done ' + esc(l.title.toLowerCase()) + ' looks like</button>' : '';
  };
  U.looksSheet = function (id) {
    var l = W.look(id);
    return l ? '<div class="sh-h"><h2>' + esc(l.title) + ': when is it done?</h2></div><div class="sh-b">' + U.lookHTML(l) + '</div>' : '';
  };
  U.looksP = function () {
    var cur = V().lookOpen;
    return U.bar('What done looks like') + '<div class="scroll" data-key="looksp"><p class="hint pad-x">Drawings of what to look for, so you know when to stop. A thermometer is the surest way with meat.</p>' +
      D.looks.map(function (l) {
        var open = cur === l.id;
        return '<div class="card guide' + (open ? ' open' : '') + '"><button class="g-top" data-act="lookopen" data-v="' + l.id + '">' + U.lookPic(l.items[l.items.length > 2 ? 1 : l.items.length - 1].pic) + '<span><b>' + esc(l.title) + '</b><small>' + esc(l.items.map(function (x) { return x.name; }).join(' · ')) + '</small></span>' + ic(open ? 'up' : 'down') + '</button>' +
          (open ? '<div class="g-body">' + U.lookHTML(l) + '</div>' : '') + '</div>';
      }).join('') + '<div class="pad"></div></div>';
  };

  // ---------- dinner roulette ----------
  U.roulette = function () {
    var v = V(), ro = v.roul || {}, o = ro.o || {}, r = ro.id && S.get(ro.id);
    var opt = function (k, t) { return '<button class="chip' + (o[k] ? ' on' : '') + '" data-act="roulo" data-v="' + k + '">' + t + '</button>'; };
    var html = U.bar('What\'s for dinner?') + '<div class="scroll" data-key="roul"><div class="chips wrap pad-x">' + opt('quick', '30 minutes or less') + (HM.L.on() ? opt('easy', 'Easy') : '') + opt('have', 'Use what I have') +
      (Object.keys(db().prices).length ? opt('cheap', 'Cheap') : '') + '</div>';
    if (!r) return html + U.empty('pot', ro.none ? 'Nothing fits' : 'Can\'t decide?', ro.none ? 'No dinner recipes match these choices. Try fewer, or one you haven\'t cooked in the last few days.' : 'Spin, and it picks a dinner from your recipes: favorites more often, nothing you had in the last few days.', '<button class="btn primary" data-act="spin">' + ic('spark') + 'Spin</button>') + '</div>';
    var reel = '';
    if (ro.anim && ro.reel && ro.reel.length) {
      reel = '<div class="reel"><div class="reel-in" style="--n:' + ro.reel.length + '">' + ro.reel.map(function (id) { var x = S.get(id); return '<div class="reel-c">' + (x ? U.cover(x) : '') + '</div>'; }).join('') + '<div class="reel-c">' + U.cover(r) + '</div></div></div>';
    }
    var c = W.costOf(r), lv = HM.L.on() ? HM.L.level(r) : null;
    html += '<div class="roul">' + (reel || '<div class="roul-pic">' + U.cover(r) + '</div>') +
      '<h2 class="roul-t' + (ro.anim ? ' late' : '') + '">' + esc(r.title) + '</h2><p class="roul-m mono' + (ro.anim ? ' late' : '') + '">' + esc(U.timeText(r)) + ' · serves ' + r.serves + (lv ? ' · ' + lv.word : '') + (c ? ' · about ' + esc(K.money(c.per)) + ' a serving' : '') + '</p>' +
      (ro.why && ro.why.length ? '<div class="chips wrap tight center' + (ro.anim ? ' late' : '') + '">' + ro.why.map(function (w) { return '<span class="tag sage">' + esc(w) + '</span>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="pad-x roul-btns"><button class="btn primary wide big" data-act="cook" data-id="' + r.id + '">Cook it now' + ic('next') + '</button>' +
      '<div class="row-btns"><button class="btn" data-act="spin">' + ic('spark') + 'Spin again</button><button class="btn" data-act="rouplan">' + ic('cal') + 'Tonight\'s dinner</button></div>' +
      '<button class="link more" data-act="open" data-id="' + r.id + '">See the recipe</button></div><div class="pad"></div></div>';
    return html;
  };
  // A slim card on the Library in the afternoon and evening, when nothing is planned for dinner.
  U.dinnerCard = function () {
    var h = new Date().getHours();
    if (h < 14 || h > 21 || V().q) return '';
    if (S.planDay(S.day()).some(function (e) { return e.slot === 'Dinner'; })) return '';
    return '<button class="card spin-card" data-act="roulette">' + ic('spark') + '<span><b>What\'s for dinner?</b><small>Nothing planned yet. Let it pick.</small></span>' + ic('next') + '</button>';
  };

  // ---------- the plan: budget and filling the week ----------
  U.budgetBar = function (start) {
    var b = W.budget(), sp = W.weekSpend(start);
    if (!b) return Object.keys(db().prices).length ? '<button class="link budget-set" data-act="budget">' + ic('cart') + 'Set a weekly food budget</button>' : '';
    var pct = Math.min(100, sp.total / b * 100), over = sp.total > b;
    return '<button class="card budget' + (over ? ' over' : '') + '" data-act="budget"><div class="bud-h"><span>Budget</span><b class="mono">' + esc(K.money(sp.total)) + ' <small>of ' + esc(K.money(b)) + '</small></b></div>' +
      '<div class="bud-bar"><i style="width:' + pct.toFixed(0) + '%"></i></div><small>' + (over ? esc(K.money(sp.total - b)) + ' over this week' : esc(K.money(b - sp.total)) + ' left this week') + (sp.part ? '. Some meals have no prices yet.' : '') + '</small></button>';
  };
  U.planTools = function (start) {
    var open = W.openDays(start).length;
    return '<div class="pad-x row-btns plan-btns"><button class="btn" data-act="planfill"' + (open ? '' : ' disabled') + '>' + ic('wand') + (open ? 'Fill the week' : 'Week is full') + '</button><button class="btn" data-act="roulette">' + ic('spark') + 'Pick for me</button></div>';
  };
  U.fillSheet = function () {
    var f = V().fill;
    if (!f) return '';
    var b = W.budget();
    var html = '<div class="sh-h"><h2>Dinners for the week</h2></div><div class="sh-b">';
    if (!f.picks.length) return html + '<p class="hint">No dinner recipes left to pick from. Add some recipes, or clear a day.</p></div>';
    html += '<p class="hint">Tap a day to pick another for it.</p><div class="picklist fill">' + f.picks.map(function (x) {
      var r = S.get(x.rid), c = W.costOf(r);
      return '<button class="pick fillp" data-act="fillre" data-v="' + x.day + '"><span class="thumb sm">' + U.cover(r) + '</span><span><small>' + esc(shortDay(x.day)) + '</small><b>' + esc(r.title) + '</b><small>' + esc([U.timeText(r)].concat(c ? [K.money(c.total)] : []).concat(x.why).join(' · ')) + '</small></span>' + ic('swap') + '</button>';
    }).join('') + '</div>';
    if (f.shared.length) html += '<p class="hint sage">' + ic('leaf') + 'Fresh food used twice: ' + esc(f.shared.slice(0, 4).map(function (x) { return x[0]; }).join(', ')) + '.</p>';
    if (f.total) html += '<p class="hint">About <b class="mono">' + esc(K.money(f.total)) + '</b> for these' + (f.part ? ' (some not priced)' : '') + (b ? '; with what is already planned, ' + esc(K.money(f.total + f.planned)) + ' of your ' + esc(K.money(b)) + '.' : '.') + '</p>';
    return html + '</div><div class="sh-f"><button class="btn" data-act="fillall">' + ic('swap') + 'Shuffle</button><button class="btn primary wide" data-act="fillok">Add ' + f.picks.length + ' dinner' + (f.picks.length > 1 ? 's' : '') + '</button></div>';
  };
  U.budgetSheet = function () {
    var b = W.budget();
    return '<div class="sh-h"><h2>Weekly food budget</h2></div><div class="sh-b"><p class="hint">What you want to spend on the week\'s planned meals. "Fill the week" keeps under it, and the plan and grocery list show how you are doing. Costs come from your prices.</p>' +
      '<label class="fl">' + esc(K.cur()) + ' a week<input class="field num" data-f="budget" type="number" inputmode="decimal" step="5" value="' + (b || '') + '" placeholder="e.g. 80"></label></div>' +
      '<div class="sh-f">' + (b ? '<button class="btn" data-act="budgetoff">Turn off</button>' : '') + '<button class="btn primary wide" data-act="budgetsave">Save</button></div>';
  };

  // ---------- the grocery list's total ----------
  U.grocTop = function () {
    if (!db().groc.length) return '';
    var t = W.grocTotal(), b = W.budget(), kr = KR.hasStore();
    if (!t.n && !kr) return Object.keys(db().prices).length ? '' : '';
    var html = '<div class="card gtotal">';
    if (t.n) html += '<div class="gt-h"><span><small>Still to buy</small><b class="mono">' + esc(K.money(t.left)) + '</b></span><span><small>Whole list</small><b class="mono">' + esc(K.money(t.total)) + '</b></span>' +
      (b ? '<span><small>Budget</small><b class="mono' + (t.total > b ? ' over' : '') + '">' + esc(K.money(b)) + '</b></span>' : '') + '</div><small class="faint">' + t.n + ' of ' + t.of + ' items priced, in whole packages' + (t.n < t.of ? '. Tap an item to add a price.' : '.') + '</small>';
    else html += '<small class="faint">Add prices to see what this list will cost.</small>';
    if (kr) html += '<button class="link" data-act="krcheap">' + ic('cart') + 'Find cheaper at ' + esc(db().set.krLocName.split(',')[0]) + '</button>';
    if (kr && db().groc.some(function (g) { return !g.chk; })) html += '<button class="btn primary wide krcartbtn" data-act="krcart">' + ic('cart') + 'Add to Kroger cart</button>';
    html += '<div class="gtlinks"><button class="link" data-act="receipt">' + ic('camera') + 'Scan a receipt</button><button class="link" data-act="spendp">' + ic('spark') + 'Spending' + (db().spend.length ? ': ' + esc(K.money(HM.SH.weekSpent())) + ' this week' : '') + '</button></div>';
    return html + '</div>';
  };

  // ---------- Add to Kroger cart ----------
  // What is still to buy, each with its Kroger product (from its price or its page) and how many.
  U.cartRows = function () {
    return db().groc.filter(function (g) { return !g.chk; }).map(function (g) { return { it: g, pick: KR.cartPick(g.name) }; });
  };
  U.cartQty = function (id) {
    var c = V().krcart, g = db().groc.filter(function (x) { return x.id === id; })[0];
    if (c && c.q[id]) return c.q[id];
    var w = g && W.grocCost(g);
    return w ? w.packs : 1;
  };
  U.krCart = function () {
    var c = V().krcart || {}, s = db().set, html = U.bar('Add to Kroger cart') + '<div class="scroll" data-key="krcart">';
    if (!KR.hasStore()) return html + U.empty('cart', 'Set up Kroger first', 'Add your two Kroger codes and pick your store in Settings, Kroger prices.', '<button class="btn primary" data-act="kroger">' + ic('cart') + 'Set up Kroger</button>') + '</div>';
    var rows = U.cartRows(), ready = rows.filter(function (x) { return x.pick && !c.off[x.it.id]; }), none = rows.filter(function (x) { return !x.pick; });
    if (c.added) {
      return html + '<div class="card pad-card krcdone">' + ic('check') + '<h3>In your Kroger cart</h3><p class="hint">' + c.added.length + ' item' + (c.added.length === 1 ? ' is' : 's are') + ' waiting in your cart at ' + esc(s.krLocName.split(',')[0]) + '. Pick pickup or delivery and pay in the Kroger app or on kroger.com.</p>' +
        '<button class="btn primary wide" data-act="openurl" data-url="https://www.kroger.com/cart">' + ic('cart') + 'Open my Kroger cart ↗</button><button class="btn wide" data-act="krcchk">' + ic('check') + 'Check them off my list</button></div></div>';
    }
    var why = c.why === 'phone' ? 'Signing in to Kroger works in the app on your phone.' : c.why === 'denied' ? 'Kroger sign-in was cancelled.' : c.why ? KR.why(c.why) : '';
    if (!KR.signedIn()) {
      html += '<div class="card pad-card krsign"><h3>' + ic('user') + 'Sign in to your Kroger account</h3><p class="hint">Once. The cart is yours, so Kroger asks you to sign in. Hearth &amp; Mise only adds things to it; it never orders or pays.</p>' +
        '<details class="krsetup"><summary>First time? One step at developer.kroger.com</summary><ol><li>Open your app there (the one your two codes came from) and edit it.</li><li>Make sure <b>Cart</b> is one of its APIs.</li><li>Add this Redirect URI, exactly:<br><code>' + esc(KR.REDIRECT) + '</code></li><li>Save, then come back here.</li></ol></details>' +
        (why ? '<p class="hint warn">' + ic('info') + esc(why) + '</p>' : '') +
        '<button class="btn primary wide" data-act="krsignin"' + (c.busy ? ' disabled' : '') + '>' + ic('user') + esc(c.busy || 'Sign in to Kroger') + '</button></div>';
    } else if (why) html += '<p class="hint warn pad-x">' + ic('info') + esc(why) + '</p>';
    html += '<p class="hint pad-x">What is still on your list. Each goes in as the product its Kroger price or page came from. Tap a row to leave it out.</p>';
    if (none.length) html += '<div class="pad-x"><button class="btn wide" data-act="krcfind"' + (c.find ? ' disabled' : '') + '>' + ic('search') + (c.find ? 'Finding ' + c.find.n + ' of ' + c.find.items.length + '…' : 'Find products for ' + none.length + ' more') + '</button></div>';
    html += '<div class="card krcart">' + rows.map(function (x) {
      var id = x.it.id, off = c.off[id] || !x.pick, q = U.cartQty(id);
      return '<div class="krci' + (off ? ' off' : '') + '"><button class="krcl" data-act="krcoff" data-id="' + id + '"' + (x.pick ? '' : ' disabled') + '><span class="box">' + ic('check') + '</span><span><b>' + esc(x.it.name) + '</b><small>' + (x.pick ? esc(x.pick.what || 'Kroger product') : 'No Kroger product yet') + '</small></span></button>' +
        (x.pick ? '<span class="krq"><button data-act="krcq" data-id="' + id + '" data-d="-1" aria-label="Fewer">' + ic('minus') + '</button><b class="mono">' + q + '</b><button data-act="krcq" data-id="' + id + '" data-d="1" aria-label="More">' + ic('plus') + '</button></span>' : '') + '</div>';
    }).join('') + '</div>' +
      (KR.signedIn() ? '<p class="hint pad-x faint">Signed in to Kroger. <button class="link" data-act="krsignout">Sign out</button></p>' : '') + '<div class="pad tall"></div></div>' +
      '<div class="dock"><button class="btn primary wide big" data-act="krcgo"' + (ready.length && KR.signedIn() && !c.busy ? '' : ' disabled') + '>' + ic('cart') + (c.busy && KR.signedIn() ? esc(c.busy) : 'Add ' + ready.length + ' item' + (ready.length === 1 ? '' : 's') + ' to cart') + '</button></div>';
    return html;
  };
  U.grocPrice = function (it) {
    var c = W.grocCost(it);
    if (!c) return '';
    var url = KR.link(K.priceOf(it.name)), inner = esc(K.money(c.cost)) + (c.packs > 1 ? '<small>' + c.packs + '×</small>' : '');
    // From Kroger: tap the price to see the product on kroger.com or in the Kroger app.
    return url ? '<button class="gp mono krl' + (c.sale ? ' sale' : '') + '" data-act="openurl" data-url="' + esc(url) + '" aria-label="See it at Kroger">' + inner + '<i>↗</i></button>' : '<b class="gp mono' + (c.sale ? ' sale' : '') + '">' + inner + '</b>';
  };

  // ---------- Kroger sales ----------
  U.saleCard = function () {
    var s = db().sales;
    if (!s || !s.items.length || s.seen === s.at || !KR.hasStore() || db().set.krAlerts === false) return '';
    return '<button class="card salecard" data-act="sales">' + ic('cart') + '<span><b>On sale at ' + esc((s.store || 'Kroger').split(',')[0]) + '</b><small>' + esc(s.items.slice(0, 3).map(function (x) { return x.name + ' ' + x.off + '% off'; }).join(', ')) + (s.items.length > 3 ? ' and ' + (s.items.length - 3) + ' more' : '') + '</small></span>' + ic('next') + '</button>';
  };
  U.sales = function () {
    var s = db().sales, set = db().set, v = V();
    var html = U.bar('Sales') + '<div class="scroll" data-key="sales">';
    if (!KR.hasStore()) return html + U.empty('cart', 'Set up Kroger first', 'Add your free Kroger codes and pick your store, and the app checks the food you cook for sales.', '<button class="btn primary" data-act="kroger">Kroger prices</button>') + '</div>';
    html += '<p class="hint pad-x">When you open the app, once a day, it checks ' + (s ? s.n : 12) + ' foods you cook most, have planned or have on your list at ' + esc(set.krLocName.split(',')[0]) + '. ' + (s ? 'Last checked ' + esc(when(s.at)) + '.' : '') + '</p>' +
      '<div class="card"><div class="srow"><span><b>Check sales when I open the app</b><small>Uses about 13 lookups a day of the 10,000 Kroger allows.</small></span>' + U.toggle(set.krAlerts !== false, 'set', ' data-k="krAlerts"') + '</div></div>' +
      '<div class="pad-x"><button class="btn wide" data-act="salecheck"' + (v.saleBusy ? ' disabled' : '') + '>' + ic('history') + (v.saleBusy ? 'Checking…' : 'Check now') + '</button></div>';
    if (v.saleWhy) html += '<p class="hint pad-x">' + esc(KR.why(v.saleWhy)) + '</p>';
    if (!s) return html + '<div class="pad"></div></div>';
    if (!s.items.length) return html + U.empty('check', 'Nothing on sale right now', 'None of the foods it checked are on sale at your store today. It looks again tomorrow.') + '</div>';
    html += U.lbl('On sale now') + s.items.map(function (x) {
      var rs = KR.saleRecipes(x.key).slice(0, 3);
      var url = KR.link(x);
      return '<div class="card sale"><div class="sale-h"><span><b>' + esc(x.name) + '</b>' + (url ? '<button class="krname" data-act="openurl" data-url="' + esc(url) + '">' + esc(x.what) + (x.size ? ' · ' + esc(x.size) : '') + ' <i>↗</i></button>' : '<small>' + esc(x.what) + (x.size ? ' · ' + esc(x.size) : '') + '</small>') + '</span><span class="sale-p"><b class="mono">' + esc(K.money(x.promo)) + '</b><s class="mono">' + esc(K.money(x.regular)) + '</s><em>' + x.off + '% off</em></span></div>' +
        (rs.length ? '<div class="chips wrap tight">' + rs.map(function (r) { return '<button class="tag" data-act="open" data-id="' + r.id + '">' + esc(r.title) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="row-btns"><button class="btn sm" data-act="saleadd" data-v="' + esc(x.name) + '">' + ic('cart') + 'Add to list</button><button class="btn sm" data-act="saleprice" data-v="' + esc(x.key) + '">Use sale price</button>' + (url ? '<button class="btn sm" data-act="openurl" data-url="' + esc(url) + '">' + ic('cart') + 'See at Kroger</button>' : '') + '</div></div>';
    }).join('');
    return html + '<div class="pad"></div></div>';
  };

  // A product's name that opens it at Kroger.
  var krName = function (p) { var url = KR.link(p); return url ? '<button class="krname big" data-act="openurl" data-url="' + esc(url) + '">' + esc(p.name) + ' <i>↗</i></button>' : esc(p.name); };
  // ---------- cheaper at Kroger ----------
  U.krCheap = function () {
    var run = V().krcheap;
    var html = U.bar('Cheaper at Kroger') + '<div class="scroll" data-key="krcheap">';
    if (!run) return html + '</div>';
    if (run.why) return html + U.empty('info', 'Could not look', KR.why(run.why), '<button class="btn" data-act="kroger">Kroger prices</button>') + '</div>';
    var found = run.items.filter(function (x) { return x.alt; });
    html += '<p class="hint pad-x">' + (run.done ? 'Checked ' + run.items.length + ' items on your list.' : 'Checking ' + run.n + ' of ' + run.items.length + '…') + ' A cheaper one is shown when it is at least 10% less for the same amount, and its name fits as well.</p>';
    if (run.done && !found.length) html += U.empty('check', 'You\'re already on the cheap ones', 'Nothing on the list has a cheaper match at your store today.');
    html += found.map(function (x) {
      return '<div class="card cheap"><b class="ch-n">' + esc(x.name) + '</b>' +
        '<div class="ch-r"><small>Usual pick</small><span>' + krName(x.base) + '<small>' + esc(x.base.size) + '</small></span><b class="mono">' + esc(K.money(KR.priceOf(x.base))) + '<small>' + esc(KR.unitText(x.base)) + '</small></b></div>' +
        '<div class="ch-r alt"><small>Cheaper</small><span>' + krName(x.alt) + '<small>' + esc(x.alt.size) + '</small></span><b class="mono">' + esc(K.money(KR.priceOf(x.alt))) + '<small>' + esc(KR.unitText(x.alt)) + '</small></b></div>' +
        '<div class="row-btns"><em class="save">Saves about ' + x.save + '%</em><button class="btn sm' + (x.used ? ' on' : '') + '" data-act="cheapuse" data-v="' + esc(x.key) + '">' + (x.used ? ic('check') + 'Using this price' : 'Use this price') + '</button></div></div>';
    }).join('');
    return html + '<div class="pad"></div></div>';
  };

  // ---------- price history ----------
  U.trendTag = function (name) {
    var t = K.priceTrend(name);
    if (!t || Math.abs(t.pct) < 3) return '';
    return '<em class="trend ' + (t.pct > 0 ? 'up' : 'down') + '">' + (t.pct > 0 ? '↑' : '↓') + Math.abs(t.pct) + '%</em>';
  };
  U.priceHist = function (name) {
    var pe = K.priceOf(name);
    if (!pe || !pe.hist || !pe.hist.length) return '';
    var t = K.priceTrend(name), rows = pe.hist.slice().reverse().slice(0, 8);
    return '<div class="lbl"><span>Price history</span></div>' + (t && Math.abs(t.pct) >= 1 ? '<p class="hint">' + (t.pct > 0 ? 'Up ' : 'Down ') + Math.abs(t.pct) + '% since ' + esc(when(t.at)) + ', for the same amount.</p>' : '') +
      '<div class="phist"><div class="ph-r now"><span>' + esc(U.dateWord(pe.at)) + '</span><b class="mono">' + esc(K.money(pe.p)) + ' / ' + esc(pe.text) + '</b>' + (pe.from ? '<small>' + esc(pe.from) + (pe.sale ? ', sale' : '') + '</small>' : '') + '</div>' +
      rows.map(function (h) { return '<div class="ph-r"><span>' + esc(U.dateWord(h.at)) + '</span><b class="mono">' + esc(K.money(h.p)) + ' / ' + esc(h.text) + '</b>' + (h.from ? '<small>' + esc(h.from) + (h.sale ? ', sale' : '') + '</small>' : '') + '</div>'; }).join('') + '</div>';
  };

  // ---------- the cooking diary ----------
  U.diary = function () {
    var v = V(), mode = v.dmode || 'time', months = W.diaryMonths(mode === 'pics');
    var html = U.bar('Cooking diary') + '<div class="scroll" data-key="diary"><div class="pad-x">' + U.seg([['time', 'Timeline'], ['pics', 'Photos']], mode, 'dmode') + '</div>';
    if (!months.length) return html + U.empty(mode === 'pics' ? 'camera' : 'note', mode === 'pics' ? 'No photos yet' : 'Nothing cooked yet', mode === 'pics' ? 'Add a photo on the "Nicely done" card when you finish cooking, or on any cook in the journal.' : 'Every time you finish Cook Mode or log a cook, it goes here with your notes, stars and photo.') + '</div>';
    months.forEach(function (m) {
      var p = m.month.split('-');
      html += '<div class="lbl"><span>' + MON[+p[1] - 1] + ' ' + p[0] + '</span><small>' + m.items.length + ' cook' + (m.items.length > 1 ? 's' : '') + '</small></div>';
      if (mode === 'pics') { html += '<div class="dgrid">' + m.items.map(function (x) { return '<button class="dpic" data-act="jedit" data-rid="' + x.r.id + '" data-id="' + x.j.id + '"><img alt="" src="' + esc(HM.APP.photoSrc(x.j.photo)) + '"><small>' + esc(x.r.title) + '</small></button>'; }).join('') + '</div>'; return; }
      html += '<div class="dline">' + m.items.map(function (x) {
        var d = new Date(x.j.at), taste = (x.j.taste || []).map(W.tasteOf).filter(Boolean);
        return '<div class="dent"><span class="dd"><b class="mono">' + d.getDate() + '</b><small>' + d.toLocaleDateString(undefined, { weekday: 'short' }) + '</small></span><div class="dcard" data-act="jedit" data-rid="' + x.r.id + '" data-id="' + x.j.id + '">' +
          (x.j.photo ? '<img class="dphoto" alt="" src="' + esc(HM.APP.photoSrc(x.j.photo)) + '">' : '') + '<div class="db"><button class="jr" data-act="open" data-id="' + x.r.id + '">' + esc(x.r.title) + '</button>' + (x.j.rating ? U.stars(x.j.rating) : '') +
          (x.j.text ? '<p>' + esc(x.j.text) + '</p>' : '') + (taste.length ? '<small class="faint">Tasted: ' + esc(taste.map(function (t) { return t.w.toLowerCase(); }).join(', ')) + '</small>' : '') + '</div></div></div>';
      }).join('') + '</div>';
    });
    return html + '<div class="pad"></div></div>';
  };

  // ---------- the year in review ----------
  U.yearCard = function () {
    var y = W.yearDue();
    return y ? '<div class="card yearcard"><button class="yc-b" data-act="year" data-v="' + y + '">' + ic('spark') + '<span><b>Your ' + y + ' in the kitchen</b><small>What you cooked, learned and loved this year.</small></span>' + ic('next') + '</button><button class="x" data-act="yearhide" data-v="' + y + '" aria-label="Close">' + ic('close') + '</button></div>' : '';
  };
  U.yearP = function (y) {
    var s = W.year(y), ys = W.years();
    var big = function (n, t, cls) { return '<div class="ybig' + (cls ? ' ' + cls : '') + '"><b>' + n + '</b><span>' + t + '</span></div>'; };
    var html = U.bar(s.y + ' in the kitchen', '<button class="round ghost" data-act="yearshare" data-v="' + s.y + '" aria-label="Share">' + ic('share') + '</button>') + '<div class="scroll year" data-key="year">';
    if (ys.length > 1) html += '<div class="chips pad-x">' + ys.map(function (x) { return '<button class="chip' + (x === s.y ? ' on' : '') + '" data-act="year" data-v="' + x + '">' + x + '</button>'; }).join('') + '</div>';
    if (!s.cooks) return html + U.empty('spark', 'Nothing cooked in ' + s.y + ' yet', 'Finish a recipe in Cook Mode or log a cook, and your year fills in here.') + '</div>';
    html += '<div class="yhero">' + big(s.cooks, 'meals cooked', 'gold') + '<p>' + s.distinct + ' different recipes' + (s.newOnes.length ? ', ' + s.newOnes.length + ' of them new to you' : '') + '. About ' + s.hours + ' hour' + (s.hours === 1 ? '' : 's') + ' in the kitchen.</p></div>';
    if (s.most.length) html += U.lbl('Your most cooked') + '<div class="list">' + s.most.map(function (x, n) { return '<button class="lrow" data-act="open" data-id="' + x.r.id + '"><span class="yrank mono">' + (n + 1) + '</span><div class="thumb">' + U.cover(x.r) + '</div><div class="lr-b"><b>' + esc(x.r.title) + '</b></div><span class="frac mono">' + x.n + '×</span></button>'; }).join('') + '</div>';
    var mx = Math.max.apply(null, s.months) || 1;
    html += U.lbl('Month by month') + '<div class="card pad-card"><div class="ymonths">' + s.months.map(function (n, k) { return '<div class="ym' + (k === s.busyMonth ? ' top' : '') + '"><i style="height:' + Math.max(4, n / mx * 100).toFixed(0) + '%"></i><small>' + MON[k].charAt(0) + '</small></div>'; }).join('') + '</div>' +
      '<p class="small">Busiest month: <b>' + MON[s.busyMonth] + '</b>. You cook most on <b>' + WD[s.busyDay] + '</b>.' + (s.streak > 1 ? ' Best run: <b>' + s.streak + ' weeks</b> in a row.' : '') + '</p></div>';
    var stats = '';
    if (s.avg) stats += big(s.avg.toFixed(1), 'average stars');
    if (s.priced) stats += big(esc(K.money(s.spent)), 'spent on what you cooked');
    if (s.eaten + s.tossed) stats += big(Math.round(s.eaten / (s.eaten + s.tossed) * 100) + '%', 'of leftovers eaten');
    if (s.lessons.length) stats += big(s.lessons.length, 'lesson' + (s.lessons.length > 1 ? 's' : '') + ' done');
    if (stats) html += '<div class="ygrid">' + stats + '</div>';
    if (s.priced) html += '<p class="hint pad-x">Spending is from today\'s prices for ' + s.priced + ' of the ' + s.cooks + ' cooks.</p>';
    if (s.best.length) html += U.lbl('Best rated') + '<div class="list">' + s.best.map(function (x) { return '<button class="lrow" data-act="open" data-id="' + x.r.id + '"><div class="thumb">' + U.cover(x.r) + '</div><div class="lr-b"><b>' + esc(x.r.title) + '</b>' + U.stars(Math.round(x.stars.reduce(function (a, b) { return a + b; }, 0) / x.stars.length)) + '</div></button>'; }).join('') + '</div>';
    if (s.skills.length) html += U.lbl(s.newSkills.length ? 'Skills, new ones lit up' : 'Skills you used') + '<div class="chips wrap pad-x">' + s.skills.slice(0, 14).map(function (t) { return '<button class="tag' + (s.newSkills.indexOf(t) >= 0 ? ' sage' : '') + '" data-act="tech" data-v="' + t + '">' + esc(D.techs[t] ? D.techs[t].name : t) + '</button>'; }).join('') + '</div>';
    if (s.cuisines.length) html += U.lbl('Around the world') + '<div class="chips wrap pad-x">' + s.cuisines.slice(0, 8).map(function (c) { return '<span class="tag">' + esc(c[0]) + ' <b class="mono">' + c[1] + '</b></span>'; }).join('') + '</div>';
    if (s.newOnes.length) html += U.lbl('New to you') + '<div class="hrow">' + s.newOnes.slice(0, 12).map(function (r) { return '<button class="hcard" data-act="open" data-id="' + r.id + '"><div class="pic">' + U.cover(r) + '</div><b>' + esc(r.title) + '</b></button>'; }).join('') + '</div>';
    if (s.photos.length) html += U.lbl('Your photos') + '<div class="dgrid pad-x">' + s.photos.slice(-12).reverse().map(function (x) { return '<button class="dpic" data-act="open" data-id="' + x.r.id + '"><img alt="" src="' + esc(HM.APP.photoSrc(x.j.photo)) + '"></button>'; }).join('') + '</div>';
    return html + '<div class="pad-x"><button class="btn wide" data-act="yearshare" data-v="' + s.y + '">' + ic('share') + 'Share my year</button></div><div class="pad"></div></div>';
  };

  // ---------- recipe cards as pictures ----------
  U.cardSheet = function (r) {
    var c = V().card || {};
    return '<div class="sh-h"><h2>Share as a picture</h2></div><div class="sh-b"><div class="center">' + U.seg([['linen', 'Linen'], ['cast', 'Cast iron'], ['index', 'Index card']], c.style || 'linen', 'cardstyle') + '</div>' +
      '<div class="cardprev">' + (c.url ? '<img alt="The recipe card" src="' + c.url + '">' : '<p class="hint">Drawing the card…</p>') + '</div>' +
      '<p class="hint">A picture of the whole recipe, to text to family or keep in your photos.</p></div>' +
      '<div class="sh-f"><button class="btn" data-act="cardsave"' + (c.url ? '' : ' disabled') + '>' + ic('download') + 'Save</button><button class="btn primary wide" data-act="cardshare"' + (c.url ? '' : ' disabled') + '>' + ic('share') + 'Share picture</button></div>';
  };
  var LOOK = {
    linen: { bg: '#FAF7F2', card: '#FFFFFF', ink: '#1F1A17', ink2: '#6E655F', acc: '#C85A32', line: '#EAE2D6' },
    cast: { bg: '#141210', card: '#1E1B18', ink: '#F5EFE6', ink2: '#B9AEA3', acc: '#E0734B', line: '#2E2925' },
    index: { bg: '#E9E3D6', card: '#FFFEF8', ink: '#24303F', ink2: '#5B6677', acc: '#C0392B', line: '#B9D2EA' }
  };
  function wrap(ctx, text, max) {
    var words = String(text).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > max && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur);
    return lines;
  }
  function loadImg(src, done) {
    if (!src) return done(null);
    var img = new Image();
    img.onload = function () { done(img); };
    img.onerror = function () { done(null); };
    img.src = src;
  }
  // Draw a recipe as a picture. done(dataURL or ''). Browser only.
  U.drawCard = function (r, style, done) {
    if (typeof document === 'undefined') return done('');
    var L = LOOK[style] || LOOK.linen, Wd = 1080, pad = 72, inner = Wd - pad * 2 - 48;
    var serif = '"Fraunces", Georgia, serif', sans = '"Jakarta", "Plus Jakarta Sans", system-ui, sans-serif', mono = '"JBMono", "JetBrains Mono", monospace';
    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : { then: function (f) { f(); } };
    ready.then(function () {
      var cover = r.photo ? HM.APP.photoSrc(r.photo) : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(A.cover(r, true).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="640" '));
      loadImg(cover, function (img) {
        var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), sc = U.scaleOf(r);
        // Measure first, then draw at that height.
        ctx.font = '700 64px ' + serif;
        var tLines = wrap(ctx, r.title, inner);
        var ings = r.ings.map(function (i) { return i.group != null ? { g: i.group } : { t: P.lineText(i, sc.f, sc.sys) }; });
        ctx.font = '400 30px ' + sans;
        var two = ings.length > 12, colW = two ? (inner - 32) / 2 : inner;
        var ingLines = ings.map(function (x) { return x.g ? { g: x.g, lines: [x.g] } : { lines: wrap(ctx, x.t, colW - 30) }; });
        var stepLines = r.steps.map(function (s) { return wrap(ctx, P.stripTags(P.stepHTML(s.text, r.ings, sc.f, sc.sys, null)).replace(/\s+([.,;:!?)])/g, '$1'), inner - 60); });
        var ingH = function (list) { return list.reduce(function (a, x) { return a + x.lines.length * 40 + 10; }, 0); };
        var half = Math.ceil(ingLines.length / 2), ingBlock = two ? Math.max(ingH(ingLines.slice(0, half)), ingH(ingLines.slice(half))) : ingH(ingLines);
        var stepBlock = stepLines.reduce(function (a, l) { return a + l.length * 42 + 22; }, 0);
        var picH = img ? 620 : 0, H = pad + picH + 60 + tLines.length * 76 + 70 + 70 + ingBlock + 70 + stepBlock + 140;
        cv.width = Wd; cv.height = Math.min(H, 16000);
        ctx.fillStyle = L.bg; ctx.fillRect(0, 0, Wd, cv.height);
        var x0 = pad - 24, cw = Wd - (pad - 24) * 2;
        ctx.fillStyle = L.card; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x0, pad - 24, cw, cv.height - pad * 2 + 24, 36); else ctx.rect(x0, pad - 24, cw, cv.height - pad * 2 + 24); ctx.fill();
        var y = pad - 24;
        if (img) {
          ctx.save(); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x0, y, cw, picH, [36, 36, 0, 0]); else ctx.rect(x0, y, cw, picH); ctx.clip();
          var k = Math.max(cw / img.width, picH / img.height), iw = img.width * k, ih = img.height * k;
          ctx.drawImage(img, x0 + (cw - iw) / 2, y + (picH - ih) / 2, iw, ih); ctx.restore();
          y += picH;
        }
        var x = pad + 24;
        if (style === 'index') { ctx.strokeStyle = L.line; ctx.lineWidth = 2; for (var ly = y + 150; ly < cv.height - pad; ly += 42) { ctx.beginPath(); ctx.moveTo(x0, ly); ctx.lineTo(x0 + cw, ly); ctx.stroke(); } ctx.strokeStyle = '#E8A0A0'; ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x - 14, cv.height - pad); ctx.stroke(); }
        y += 60;
        ctx.fillStyle = L.ink; ctx.font = (style === 'index' ? 'italic ' : '') + '700 64px ' + serif; ctx.textBaseline = 'top';
        tLines.forEach(function (l) { ctx.fillText(l, x, y); y += 76; });
        var lv = HM.L ? HM.L.level(r) : null, meta = [U.timeText(r), (r.yieldUnit ? P.fmtNum(sc.serves) + ' ' + r.yieldUnit : 'Serves ' + P.fmtNum(sc.serves))].concat(lv ? [lv.word] : []).filter(Boolean).join('  ·  ');
        ctx.fillStyle = L.ink2; ctx.font = '500 30px ' + mono; ctx.fillText(meta, x, y + 6); y += 70;
        var label = function (t) { ctx.fillStyle = L.acc; ctx.font = '800 26px ' + sans; ctx.fillText(t.toUpperCase().split('').join(String.fromCharCode(8202)), x, y); y += 56; };
        label('Ingredients');
        var drawIngs = function (list, cx, cy) {
          list.forEach(function (it) {
            if (it.g) { ctx.fillStyle = L.ink2; ctx.font = '700 28px ' + sans; ctx.fillText(it.g, cx, cy); cy += 50; return; }
            ctx.fillStyle = L.acc; ctx.beginPath(); ctx.arc(cx + 8, cy + 18, 6, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = L.ink; ctx.font = '400 30px ' + sans;
            it.lines.forEach(function (l) { ctx.fillText(l, cx + 30, cy); cy += 40; });
            cy += 10;
          });
          return cy;
        };
        if (two) { drawIngs(ingLines.slice(0, half), x, y); drawIngs(ingLines.slice(half), x + colW + 32, y); y += ingBlock; } else y = drawIngs(ingLines, x, y);
        y += 30;
        label('Steps');
        stepLines.forEach(function (lines, n) {
          ctx.fillStyle = L.acc; ctx.font = '700 30px ' + mono; ctx.fillText(String(n + 1), x, y);
          ctx.fillStyle = L.ink; ctx.font = '400 30px ' + sans;
          lines.forEach(function (l) { ctx.fillText(l, x + 60, y); y += 42; });
          y += 22;
        });
        var who = db().set.name ? 'From ' + db().set.name + '’s kitchen' : 'From my kitchen';
        ctx.fillStyle = L.ink2; ctx.font = 'italic 400 28px ' + serif; ctx.fillText(who, x, cv.height - pad - 70);
        ctx.font = '700 24px ' + sans; ctx.textAlign = 'right'; ctx.fillText('Hearth & Mise', Wd - pad - 24, cv.height - pad - 66); ctx.textAlign = 'left';
        var url = '';
        try { url = cv.toDataURL('image/png'); } catch (e) { url = ''; }
        done(url);
      });
    });
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
