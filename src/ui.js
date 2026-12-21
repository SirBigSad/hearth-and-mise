// Hearth & Mise: the screens. Each returns HTML; app.js draws the one on top and wires taps through data-act.
// Tabs: Library, Plan, Cook, Grocery, Saved. Pushed pages: recipe, history, collection, settings, pantry, help.
// The editor, importing and scanning live in edit.js; Cook Mode and timers in cook.js.
(function (HM) {
  'use strict';
  var U = HM.UI = HM.UI || {}, P = HM.P, S = HM.S, D = HM.D, A = HM.Art, esc = P.esc, ic = A.icon;
  var V = function () { return HM.V; };
  var db = function () { return HM.db; };

  // ---------- shared pieces ----------
  U.cover = function (r, wide) {
    var art = A.cover(r, wide);
    if (r.photo) return '<img class="art" alt="" src="' + esc(HM.APP.photoSrc(r.photo)) + '">';
    if (r.img) return art + '<img class="art over" alt="" src="' + esc(r.img) + '" onerror="this.remove()">';
    return art;
  };
  U.stars = function (n, act, big) {
    var s = '<span class="stars' + (big ? ' big' : '') + '">';
    for (var k = 1; k <= 5; k++) {
      var on = n >= k - 0.25;
      s += act ? '<button class="st' + (on ? ' on' : '') + '" data-act="' + act + '" data-n="' + k + '" aria-label="' + k + ' stars">' + ic(on ? 'starOn' : 'star') + '</button>' : '<span class="st' + (on ? ' on' : '') + '">' + ic(on ? 'starOn' : 'star') + '</span>';
    }
    return s + '</span>';
  };
  // A pushed page's top bar.
  U.bar = function (title, right, opts) {
    opts = opts || {};
    return '<header class="bar' + (opts.flat ? ' flat' : '') + '"><button class="round" data-act="back" aria-label="Back">' + ic(opts.close ? 'close' : 'back') + '</button>' +
      '<h1 class="bar-t">' + esc(title || '') + '</h1><div class="bar-r">' + (right || '') + '</div></header>';
  };
  U.lbl = function (t, right) { return '<div class="lbl"><span>' + esc(t) + '</span>' + (right || '') + '</div>'; };
  U.empty = function (icon, title, text, btn) {
    return '<div class="empty">' + ic(icon, 'big') + '<h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' + (btn || '') + '</div>';
  };
  U.toggle = function (on, act, extra) {
    return '<button class="tog' + (on ? ' on' : '') + '" data-act="' + act + '"' + (extra || '') + ' role="switch" aria-checked="' + !!on + '"><i></i></button>';
  };
  U.seg = function (opts, cur, act) {
    return '<div class="seg">' + opts.map(function (o) { return '<button class="' + (o[0] === cur ? 'on' : '') + '" data-act="' + act + '" data-v="' + esc(o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
  };
  U.ago = function (t) {
    var d = Math.round((S.now() - t) / 864e5);
    if (d <= 0) return 'today';
    if (d === 1) return 'yesterday';
    if (d < 14) return d + ' days ago';
    if (d < 60) return Math.round(d / 7) + ' weeks ago';
    var dt = new Date(t);
    return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: dt.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
  };
  U.dateWord = function (day) {
    var d = S.dateOf(day), t = S.day();
    if (day === t) return 'Today';
    if (day === S.addDays(t, 1)) return 'Tomorrow';
    if (day === S.addDays(t, -1)) return 'Yesterday';
    return d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  };
  U.timeText = function (r) { return P.fmtMins(S.total(r)) || '—'; };

  // ---------- the tab bar ----------
  U.tabs = function () {
    var t = V().tab, n = db().groc.filter(function (g) { return !g.chk; }).length;
    var tabs = [['lib', 'book', 'Library'], ['plan', 'cal', 'Plan'], ['cook', 'pot', 'Cook'], ['groc', 'cart', 'Grocery'], ['saved', 'bookmark', 'Saved']];
    return '<nav class="tabs">' + tabs.map(function (x) {
      var badge = x[0] === 'groc' && n ? '<b class="badge">' + n + '</b>' : x[0] === 'cook' && db().timers.some(function (tm) { return !tm.gone; }) ? '<b class="badge dot"></b>' : '';
      return '<button class="tab' + (t === x[0] ? ' on' : '') + '" data-act="tab" data-v="' + x[0] + '">' + ic(x[1]) + badge + '<span>' + x[2] + '</span></button>';
    }).join('') + '</nav>';
  };

  // ---------- Library ----------
  U.greet = function () {
    var h = new Date().getHours(), who = db().set.name || 'Cook';
    return (h < 5 ? 'Good night, ' : h < 12 ? 'Good morning, ' : h < 18 ? 'Good afternoon, ' : 'Good evening, ') + who;
  };
  U.chipList = function () {
    var base = ['All', 'Favorites', 'Weeknight', 'Quick', 'Baking', 'Vegetarian'];
    S.values('tags').forEach(function (t) { if (base.length < 12 && base.indexOf(t) < 0 && ['Weekend', 'Dinner', 'Soup', 'Breakfast', 'Dessert', 'Italian', 'Make-ahead'].indexOf(t) >= 0) base.push(t); });
    if (HM.K.useUp().length) base.splice(1, 0, 'Use it up');
    if (db().recipes.some(function (r) { return r.family; })) base.push('Family');
    if (HM.L.on()) base.splice(1, 0, 'Easy first');
    var c = V().chip;
    if (c && base.indexOf(c) < 0) base.push(c);
    return base;
  };
  U.libList = function () {
    var v = V(), list = db().recipes.slice(), c = v.chip, f = v.filt || {};
    if (v.q) list = S.search(v.q, list);
    if (c === 'Favorites') list = list.filter(function (r) { return r.fav; });
    else if (c === 'Quick') list = list.filter(function (r) { return S.total(r) && S.total(r) <= 30; });
    else if (c === 'Family') list = list.filter(function (r) { return r.family; });
    else if (c === 'Easy first') { var lv = {}; list.forEach(function (r) { lv[r.id] = HM.L.level(r).score; }); list.sort(function (a, b) { return lv[a.id] - lv[b.id]; }); }
    else if (c === 'Use it up') { var uu = HM.K.useUp().map(function (x) { return x.r; }); list = uu.filter(function (r) { return list.indexOf(r) >= 0; }); }
    else if (c && c !== 'All') list = list.filter(function (r) { return S.allTags(r).indexOf(c) >= 0; });
    Object.keys(f).forEach(function (k) {
      var vals = f[k];
      if (!vals || !vals.length) return;
      list = list.filter(function (r) {
        if (k === 'free') return vals.every(function (a) { return !S.allergens(r).some(function (x) { return x.name === a; }); });
        if (k === 'time') return S.total(r) <= +vals[0];
        if (k === 'diet') return vals.every(function (d) { return S.diet(r).indexOf(d) >= 0; });
        var tags = S.allTags(r);
        return vals.some(function (x) { return tags.indexOf(x) >= 0; });
      });
    });
    if (!v.q && v.sort === 'new') list.sort(function (a, b) { return b.created - a.created; });
    else if (!v.q && v.sort === 'az') list.sort(function (a, b) { return a.title.localeCompare(b.title); });
    else if (!v.q && v.sort === 'cooked') list.sort(function (a, b) { return (b.lastCooked || 0) - (a.lastCooked || 0); });
    return list;
  };
  U.card = function (r, extra) {
    return '<article class="rcard" data-act="open" data-id="' + r.id + '"><div class="pic">' + U.cover(r) + '</div>' +
      '<div class="rc-b"><h3>' + esc(r.title) + '</h3><div class="rc-m"><span>' + ic('clock') + '<span class="mono">' + esc(U.timeText(r)) + '</span></span>' +
      (extra ? '<span class="hit">' + esc(extra) + '</span>' : '') +
      '<button class="bm' + (r.fav ? ' on' : '') + '" data-act="fav" data-id="' + r.id + '" aria-label="Favorite">' + ic(r.fav ? 'bookmarkOn' : 'bookmark') + '</button></div></div></article>';
  };
  U.libResults = function () {
    var v = V();
    if (!v.q) db().recipes.forEach(function (r) { delete r._hit; });
    var list = U.libList();
    if (!db().recipes.length) return U.empty('book', 'Your cookbook is empty', 'Add a recipe you love: type it, paste it, import it from a link or scan a card.', '<button class="btn primary" data-act="addsheet">' + ic('plus') + 'Add a recipe</button>');
    if (!list.length) return U.empty('search', 'Nothing matches', v.q ? 'Try fewer words, or a list of ingredients like "with eggs, pecorino".' : 'No recipes with these filters yet.', '<button class="btn" data-act="clearfilt">Show everything</button>');
    var ingMode = list.some(function (r) { return r._hit; });
    return (ingMode ? '<p class="hint">Most of your ingredients first.</p>' : '') + '<div class="grid">' + list.map(function (r) { return U.card(r, r._hit ? r._hit : ''); }).join('') + '</div>';
  };
  U.lib = function () {
    var v = V(), chips = U.chipList(), nf = Object.keys(v.filt || {}).reduce(function (a, k) { return a + (v.filt[k] || []).length; }, 0);
    var news = HM.NEWS && db().set.seen !== HM.NEWS.id && db().recipes.length ? '<div class="card news"><div class="news-h">' + ic('spark') + '<b>New in this build</b><button class="x" data-act="newsok" aria-label="Close">' + ic('close') + '</button></div><ul>' + HM.NEWS.items.slice(0, 4).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '';
    var soon = S.soon(), soonCard = '';
    if (soon.length && !v.q) {
      soonCard = '<button class="card soon" data-act="make">' + ic('jar') + '<span><b>Use soon:</b> ' + esc(soon.slice(0, 3).map(function (p) { return p.name; }).join(', ')) + '<small>See what you can make</small></span>' + ic('next') + '</button>';
    }
    return '<div class="scroll" data-key="lib"><header class="lib-top"><div><div class="brand">' + A.logo() + '<span>Hearth &amp; Mise</span></div><p class="sub">' + esc(U.greet()) + '</p></div>' +
      '<button class="avatar" data-act="settings" aria-label="Settings">' + ic('user') + '</button></header>' +
      '<div class="searchrow"><label class="search">' + ic('search') + '<input data-in="q" type="search" placeholder="Search recipes, ingredients…" value="' + esc(v.q) + '" enterkeyhint="search" autocomplete="off"></label>' +
      '<button class="sq' + (nf ? ' on' : '') + '" data-act="filters" aria-label="Filters">' + ic('filter') + (nf ? '<b class="badge">' + nf + '</b>' : '') + '</button></div>' +
      '<div class="chips">' + chips.map(function (c) { return '<button class="chip' + (v.chip === c ? ' on' : '') + '" data-act="chip" data-v="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>' +
      news + U.yearCard() + U.saleCard() + U.dinnerCard() + (HM.L.on() && !db().set.learnHide ? U.learnCard(true) : '') + U.leftCard() + soonCard + '<div id="results">' + U.libResults() + '</div><div class="pad"></div></div>' +
      '<button class="fab" data-act="addsheet" aria-label="Add a recipe">' + ic('plus') + '</button>';
  };
  U.filterSheet = function () {
    var f = V().filt || {}, row = function (k, title, vals) {
      if (!vals.length) return '';
      return '<div class="fgroup"><div class="lbl"><span>' + esc(title) + '</span></div><div class="chips wrap">' + vals.map(function (x) {
        var val = Array.isArray(x) ? x[0] : x, name = Array.isArray(x) ? x[1] : x, on = (f[k] || []).indexOf(String(val)) >= 0;
        return '<button class="chip' + (on ? ' on' : '') + '" data-act="filt" data-k="' + k + '" data-v="' + esc(val) + '">' + esc(name) + '</button>';
      }).join('') + '</div></div>';
    };
    var used = function (list) { var all = S.values('tags'); return list.filter(function (x) { return all.indexOf(x) >= 0; }); };
    return '<div class="sh-h"><h2>Filter</h2><button class="link" data-act="clearfilt">Clear</button></div><div class="sh-b">' +
      row('time', 'Ready in', [['20', '20 min'], ['30', '30 min'], ['45', '45 min'], ['60', '1 hour']]) +
      row('course', 'Course', used(D.courses)) +
      row('cuisine', 'Cuisine', S.values('cuisine')) +
      row('diet', 'Diet', ['Vegetarian', 'Vegan', 'Gluten-free', 'Dairy-free', 'Nut-free', 'Low-FODMAP']) +
      row('free', 'Free of', D.allergens.map(function (a) { return a.name; })) +
      row('tech', 'Technique', used(D.tagGroups.Technique)) +
      row('equip', 'Equipment', used(D.tagGroups.Equipment)) +
      row('season', 'Season', used(D.tagGroups.Season)) +
      '<div class="fgroup"><div class="lbl"><span>Sort</span></div>' + U.seg([['', 'Your order'], ['new', 'Newest'], ['az', 'A to Z'], ['cooked', 'Last cooked']], V().sort || '', 'sort') + '</div>' +
      '</div><div class="sh-f"><button class="btn primary wide" data-act="closesheet">Show ' + U.libList().length + ' recipes</button></div>';
  };
  // What can I make: recipes ordered by how much of them the pantry already covers.
  U.make = function () {
    var list = db().recipes.map(function (r) { return { r: r, c: S.canMake(r) }; }).filter(function (x) { return x.c.need; });
    list.sort(function (a, b) { return (b.c.have / b.c.need) - (a.c.have / a.c.need) || a.c.need - b.c.need; });
    var soon = S.soon().map(function (p) { return p.key; });
    var haveN = db().pantry.filter(function (p) { return p.have && !p.always; }).length;
    return U.bar('What can I make?') + '<div class="scroll" data-key="make"><p class="hint pad-x">From the ' + haveN + ' thing' + (haveN === 1 ? '' : 's') + ' marked "have it" in your pantry, plus your staples.' + (soon.length ? ' Anything that uses food going off soon is marked.' : '') + '</p>' +
      (haveN ? '' : '<div class="pad-x"><button class="btn wide" data-act="pantry">' + ic('jar') + 'Fill in your pantry</button></div>') +
      '<div class="list">' + list.map(function (x) {
        var uses = x.r.ings.some(function (i) { return i.item && soon.some(function (k) { return P.key(i.item).indexOf(k) >= 0; }); });
        return '<button class="lrow" data-act="open" data-id="' + x.r.id + '"><div class="thumb">' + U.cover(x.r) + '</div><div class="lr-b"><b>' + esc(x.r.title) + '</b>' +
          '<small>' + (x.c.missing.length ? 'Missing: ' + esc(x.c.missing.slice(0, 4).join(', ')) + (x.c.missing.length > 4 ? '…' : '') : 'You have everything') + '</small></div>' +
          '<span class="frac mono' + (x.c.have === x.c.need ? ' ok' : '') + '">' + x.c.have + '/' + x.c.need + '</span>' + (uses ? '<i class="soon-dot" title="Uses food going off soon"></i>' : '') + '</button>';
      }).join('') + '</div><div class="pad"></div></div>';
  };

  // ---------- the recipe page ----------
  U.scaleOf = function (r) {
    var v = V(), s = v.scale[r.id] || (v.scale[r.id] = { serves: r.serves || 1, sys: db().set.units });
    return { serves: s.serves, sys: s.sys, f: s.serves / (r.serves || 1) };
  };
  U.multText = function (f) { return '×' + (Math.round(f * 100) / 100); };
  U.ingRow = function (r, i, sc, checks) {
    var on = checks[i.id], sh = HM.G.show(r, i, sc.f, sc.sys), note = r.notes[i.id];
    return '<div class="ing' + (on ? ' done' : '') + '" data-act="check" data-rid="' + r.id + '" data-id="' + i.id + '" data-hold="note"' + (i.item ? ' data-kr="' + esc(i.item) + '"' : '') + '>' +
      '<span class="box">' + ic('check') + '</span><span class="ing-t">' + (sh.qty ? '<b class="mono q">' + esc(sh.qty) + '</b>' + (sh.grams ? '<small class="mono alt"> (' + esc(sh.alt) + ')</small>' : '') + ' ' : '') +
      '<span class="it">' + esc(sh.item || i.raw) + '</span>' + (sh.note ? '<span class="nt">, ' + esc(sh.note) + '</span>' : '') + (i.opt ? '<span class="opt">optional</span>' : '') + U.ingTag(r, i) + '<s class="strike"></s></span>' +
      (HM.L.on() && i.item && HM.L.ingFind(i.item) ? '<button class="iinfo" data-act="ingi" data-v="' + esc(i.item) + '" aria-label="What is this?">?</button>' : '') +
      (note ? '<p class="mynote">' + ic('note') + esc(note) + '</p>' : '') + '</div>';
  };
  U.recipe = function (r) {
    if (!r) return U.bar('Not found') + U.empty('book', 'This recipe is gone', 'It may have been deleted.');
    var sc = U.scaleOf(r), checks = V().checks[r.id] || {}, rating = S.rating(r), al = S.allergens(r), diet = S.diet(r).filter(function (d) { return ['Vegetarian', 'Vegan', 'Gluten-free', 'Dairy-free'].indexOf(d) >= 0; });
    var tags = [r.course, r.cuisine].concat(r.tags).filter(function (x, i, a) { return x && a.indexOf(x) === i; }).concat(S.spotted(r));
    var src = r.src || {}, srcLine = '';
    if (src.type === 'link' || src.url) srcLine = 'From ' + '<button class="link" data-act="openurl" data-url="' + esc(src.url || '') + '">' + esc(src.site || 'the web') + '</button>' + (src.author ? ' · by ' + esc(src.author) : '');
    else if (src.type === 'scan') srcLine = 'Scanned from a page' + (r.scan ? ' · <button class="link" data-act="seescan" data-id="' + r.id + '">see the original</button>' : '');
    else if (src.type === 'fork') { var o = S.get(r.forkOf); srcLine = 'Your version of ' + (o ? '<button class="link" data-act="open" data-id="' + o.id + '">' + esc(o.title) + '</button>' : 'a recipe'); }
    else if (src.type === 'sample') srcLine = 'A sample recipe';
    var mults = [0.5, 1, 2, 3];
    var html = '<div class="scroll recipe" data-key="r:' + r.id + '"><div class="hero">' + U.cover(r, true) +
      '<button class="round float l" data-act="back" aria-label="Back">' + ic('back') + '</button>' +
      '<div class="float r"><button class="round" data-act="fav" data-id="' + r.id + '" aria-label="Favorite">' + ic(r.fav ? 'bookmarkOn' : 'bookmark') + '</button>' +
      '<button class="round" data-act="rmenu" data-id="' + r.id + '" aria-label="More">' + ic('more') + '</button></div></div>' +
      '<div class="rbody"><h1 class="rtitle">' + esc(r.title) + '</h1>' +
      '<div class="rmeta">' + (rating ? U.stars(rating) + '<span class="mono">' + rating + '</span>' : '') + (r.cooked ? '<span>(' + r.cooked + ' cook' + (r.cooked > 1 ? 's' : '') + ')</span>' : '') +
      (rating || r.cooked ? '<span class="dot">•</span>' : '') + '<span class="mono">' + esc(U.timeText(r)) + '</span>' + (HM.L.on() ? U.levelChip(r) : '') + '</div>' +
      (srcLine ? '<p class="src">' + srcLine + '</p>' : '') +
      (r.summary ? '<p class="summary">' + esc(r.summary) + '</p>' : '') + U.familyBlock(r) +
      (tags.length || diet.length ? '<div class="chips wrap tight">' + tags.map(function (t) { return '<button class="tag" data-act="tagf" data-v="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + diet.map(function (t) { return '<span class="tag sage">' + ic('leaf') + esc(t) + '</span>'; }).join('') + '</div>' : '') +
      (al.length ? '<p class="allergy">' + ic('info') + 'Contains ' + esc(al.map(function (a) { return a.name.toLowerCase(); }).join(', ')) + '</p>' : '') +
      U.nutCard(r) + (HM.L.on() ? U.beforeCard(r) : '') + U.peopleCard(r) + U.guardCard(r, sc) + '<div class="times"><div><small>Prep</small><b class="mono">' + esc(P.fmtMins(r.prep) || '—') + '</b></div><div><small>Cook</small><b class="mono">' + esc(P.fmtMins(r.cook) || '—') + '</b></div><div><small>Total</small><b class="mono">' + esc(U.timeText(r)) + '</b></div></div>' +
      '<div class="card scaler"><div class="sc-row"><span class="sc-l">' + (r.yieldUnit ? esc(r.yieldUnit.charAt(0).toUpperCase() + r.yieldUnit.slice(1)) : 'Servings') + '</span>' +
      '<div class="stepper"><button data-act="serves" data-d="-1" aria-label="Fewer">' + ic('minus') + '</button><b class="mono">' + P.fmtNum(sc.serves) + '</b><button data-act="serves" data-d="1" aria-label="More">' + ic('plus') + '</button></div>' +
      U.seg([['us', 'US'], ['metric', 'Metric']], sc.sys, 'sys') + '</div>' +
      '<div class="scrub" data-scrub="' + r.id + '"><div class="sc-track"><i style="width:' + Math.min(100, Math.max(0, (Math.log(sc.f / 0.25) / Math.log(40)) * 100)).toFixed(1) + '%"></i></div>' +
      '<div class="sc-dets">' + mults.map(function (m) { return '<button class="det' + (Math.abs(sc.f - m) < 0.01 ? ' on' : '') + '" data-act="mult" data-v="' + m + '" style="left:' + (Math.log(m / 0.25) / Math.log(40) * 100).toFixed(1) + '%">' + (m === 0.5 ? '½' : m) + '×</button>'; }).join('') + '</div>' +
      '<span class="sc-v mono">' + U.multText(sc.f) + '</span></div>' + U.haveLink(r) + '</div>' + U.scaleWarn(r, sc) + U.costLine(r, sc) + U.rtools(r) + U.secondCard(r) + U.sidesCard(r) + U.bakeBanner(r, sc) +
      '<div class="rcols"><div class="rc-a">' + U.lbl('Ingredients', '<button class="link" data-act="togroc" data-id="' + r.id + '">' + ic('cart') + 'Add to list</button>');
    var groupOpen = false;
    r.ings.forEach(function (i) {
      if (i.group != null) { html += '<div class="grp">' + esc(i.group) + '</div>'; groupOpen = true; return; }
      html += U.ingRow(r, i, sc, checks);
    });
    html += '<p class="hint">Tap to check off. Press and hold any line to add your own note' + (r.ings.some(function (i) { return i.item && HM.K.swapsFor(i.item); }) ? ' or see swaps' : '') + '. Swipe one right for its Kroger page.</p></div><div class="rc-b">' + U.lbl('Steps');
    var sec = '';
    r.steps.forEach(function (s, n) {
      if (s.sec && s.sec !== sec) { sec = s.sec; html += '<div class="grp">' + esc(sec) + '</div>'; }
      var note = r.notes[s.id];
      var sh = P.stepHTML(s.text, r.ings, sc.f, sc.sys, { id: r.id + '-' + n, label: r.title + ', step ' + (n + 1) }), dn = HM.K.doneFor(r, s.text);
      if (db().set.techs !== false) sh = HM.K.techWrap(sh);
      html += '<div class="step" data-hold="note" data-rid="' + r.id + '" data-id="' + s.id + '"><span class="sn mono">' + (n + 1) + '</span><div class="st-b"><p>' + sh + '</p>' + (dn ? U.doneChip(dn) : '') + (HM.L.on() ? U.stepTip(s.text) + U.looksBtn(s.text) : '') + U.stepGuard(r, s) +
        (note ? '<p class="mynote">' + ic('note') + esc(note) + '</p>' : '') + '</div></div>';
    });
    html += '</div></div>' + U.lbl('Cook journal', '<button class="link" data-act="logcook" data-id="' + r.id + '">' + ic('plus') + 'Log a cook</button>');
    if (!r.journal.length) html += '<p class="hint">Each time you cook this, note how it went. Ratings here set the stars.</p>';
    r.journal.slice(0, V().allJ === r.id ? 99 : 3).forEach(function (j) { html += U.jEntry(r, j); });
    if (r.journal.length > 3 && V().allJ !== r.id) html += '<button class="link more" data-act="allj" data-id="' + r.id + '">See all ' + r.journal.length + '</button>';
    html += U.similar(r);
    var last = r.vers[r.vers.length - 1];
    html += '<button class="verline" data-act="history" data-id="' + r.id + '">' + ic('history') + '<span>Version ' + last.n + ' · ' + esc(last.why) + ' · ' + U.ago(last.at) + '</span>' + ic('next') + '</button>';
    html += '<div class="pad tall"></div></div></div><div class="dock"><button class="btn primary wide big" data-act="cook" data-id="' + r.id + '">Start Cook Mode' + ic('next') + '</button></div>';
    return html;
  };
  U.jEntry = function (r, j) {
    return '<div class="jent" data-act="jedit" data-rid="' + r.id + '" data-id="' + j.id + '">' + (j.photo ? '<img class="jphoto" alt="" src="' + esc(HM.APP.photoSrc(j.photo)) + '">' : '') +
      '<div class="jb"><div class="jh"><b>' + esc(U.ago(j.at)) + '</b>' + (j.rating ? U.stars(j.rating) : '') + '</div>' +
      (j.text ? '<p>' + esc(j.text) + '</p>' : '<p class="faint">No notes.</p>') + (j.taste && j.taste.length ? '<small class="faint">Tasted: ' + esc(j.taste.map(HM.W.tasteOf).filter(Boolean).map(function (t) { return t.w.toLowerCase(); }).join(', ')) + '</small>' : '') + '</div></div>';
  };
  U.rmenu = function (r) {
    var item = function (act, icon, text, cls) { return '<button class="mrow' + (cls ? ' ' + cls : '') + '" data-act="' + act + '" data-id="' + r.id + '">' + ic(icon) + '<span>' + text + '</span></button>'; };
    return '<div class="sh-h"><h2>' + esc(r.title) + '</h2></div><div class="sh-b menu">' +
      item('edit', 'edit', 'Edit recipe') + item('saveto', 'folder', 'Save to a collection') + item('planit', 'cal', 'Add to meal plan') +
      item('togroc', 'cart', 'Add ingredients to grocery list') + item('logcook', 'note', 'Log a cook') + item('history', 'history', 'Version history') +
      item('fork', 'fork', 'Make my own version') + item('mise', 'list', 'Get ready (mise en place)') + item('cost', 'cart', 'What it costs') +
      (HM.K.baker(r, 1) ? item('baker', 'scale', 'Baker\'s percentages') : '') + item('pansr', 'grid', 'Use a different pan') +
      item('print', 'print', 'Print or save as PDF') + item('cardr', 'image', 'Share as a picture') + item('sharer', 'share', 'Share as text') +
      item('delr', 'trash', 'Delete recipe', 'danger') + '</div>';
  };
  U.noteSheet = function (r, id) {
    var ing = r.ings.filter(function (i) { return i.id === id; })[0], st = r.steps.filter(function (s) { return s.id === id; })[0];
    var what = ing ? P.lineText(ing) : st ? 'Step ' + (r.steps.indexOf(st) + 1) + ': ' + st.text : '';
    return '<div class="sh-h"><h2>Your note</h2></div><div class="sh-b"><p class="quote">' + esc(what) + '</p>' +
      '<textarea class="field" data-f="note" rows="4" placeholder="e.g. Reduced sugar to 140g, sweetness was ideal">' + esc(r.notes[id] || '') + '</textarea>' +
      '<p class="hint">Only on your phone. Kept with this line through later edits.</p>' + (ing ? U.swapHTML(ing.item) : '') +
      (ing && HM.L.ingFind(ing.item) ? '<div class="lbl"><span>What it is</span></div>' + U.ingInfoHTML(HM.L.ingFind(ing.item)) : '') + '</div><div class="sh-f">' +
      (r.notes[id] ? '<button class="btn" data-act="notedel" data-rid="' + r.id + '" data-id="' + id + '">Remove</button>' : '') +
      '<button class="btn primary" data-act="notesave" data-rid="' + r.id + '" data-id="' + id + '">Save note</button></div>';
  };

  // ---------- version history ----------
  U.history = function (r) {
    var v = V(), open = v.hopen || r.vers[r.vers.length - 1].n, cmp = v.hcmp || 'prev';
    var html = U.bar('Version history') + '<div class="scroll" data-key="h:' + r.id + '"><p class="hint pad-x">Every edit is kept. Going back to an old version adds it as a new one, so nothing is lost.</p><div class="vlist">';
    r.vers.slice().reverse().forEach(function (ver) {
      var isOpen = ver.n === open, cur = ver.n === r.vers.length;
      html += '<div class="ver' + (isOpen ? ' open' : '') + '"><button class="vh" data-act="hopen" data-v="' + ver.n + '"><span class="vn mono">v' + ver.n + '</span><span class="vt"><b>' + esc(ver.why) + '</b><small>' + esc(new Date(ver.at).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })) + (cur ? ' · current' : '') + '</small></span>' + ic(isOpen ? 'up' : 'down') + '</button>';
      if (isOpen) {
        var base = cmp === 'orig' ? r.vers[0] : r.vers.filter(function (x) { return x.n === ver.n - 1; })[0];
        html += '<div class="vbody">' + (ver.n > 1 ? U.seg([['prev', 'Changes from v' + (ver.n - 1)], ['orig', 'From the original']], cmp, 'hcmp') : '') +
          (base && base !== ver ? U.diffHTML(base.snap, ver.snap) : U.snapHTML(ver.snap)) +
          '<div class="row-btns">' + (!cur ? '<button class="btn" data-act="revert" data-id="' + r.id + '" data-v="' + ver.n + '">' + ic('history') + 'Go back to this</button>' : '') +
          '<button class="btn" data-act="forkv" data-id="' + r.id + '" data-v="' + ver.n + '">' + ic('fork') + 'Copy as new recipe</button></div></div>';
      }
      html += '</div>';
    });
    return html + '</div><div class="pad"></div></div>';
  };
  U.snapHTML = function (s) {
    return '<div class="diff"><div class="dh">Ingredients</div>' + s.ings.map(function (l) { return '<div class="dl">' + esc(l) + '</div>'; }).join('') +
      '<div class="dh">Steps</div>' + s.steps.map(function (l) { return '<div class="dl">' + esc(l) + '</div>'; }).join('') + '</div>';
  };
  U.diffHTML = function (a, b) {
    var out = '<div class="diff">', fields = [];
    if (a.title !== b.title) fields.push(['Title', a.title, b.title]);
    if (a.serves !== b.serves) fields.push(['Serves', a.serves, b.serves]);
    if (a.prep !== b.prep) fields.push(['Prep', P.fmtMins(a.prep), P.fmtMins(b.prep)]);
    if (a.cook !== b.cook) fields.push(['Cook', P.fmtMins(a.cook), P.fmtMins(b.cook)]);
    if (a.summary !== b.summary) fields.push(['Description', a.summary, b.summary]);
    if (String(a.tags) !== String(b.tags)) fields.push(['Tags', a.tags.join(', '), b.tags.join(', ')]);
    fields.forEach(function (f) { out += '<div class="dh">' + f[0] + '</div><div class="dl del">' + esc(f[1] || '—') + '</div><div class="dl add">' + esc(f[2] || '—') + '</div>'; });
    var block = function (title, d) {
      var changed = d.some(function (x) { return x.t !== '='; });
      out += '<div class="dh">' + title + (changed ? '' : ' <small>unchanged</small>') + '</div>';
      if (changed) d.forEach(function (x) { out += '<div class="dl' + (x.t === '+' ? ' add' : x.t === '-' ? ' del' : '') + '">' + (x.t === '+' ? '+ ' : x.t === '-' ? '− ' : '') + esc(x.s) + '</div>'; });
    };
    block('Ingredients', P.diff(a.ings, b.ings));
    block('Steps', P.diff(a.steps, b.steps));
    return out + '</div>';
  };

  // ---------- grocery ----------
  U.groc = function () {
    var v = V(), kr = HM.KR.hasStore() && db().set.gsort === 'kr', groups = kr ? U.krGroups(v.gq) : S.grocAisles(v.gq), all = db().groc, checked = all.filter(function (g) { return g.chk; }).length;
    var html = '<div class="scroll" data-key="groc"><header class="page-top"><h1>Grocery List</h1><div class="bar-r">' +
      '<button class="round ghost" data-act="sharegroc" aria-label="Share the list">' + ic('share') + '</button><button class="round ghost" data-act="pantry" aria-label="Pantry">' + ic('jar') + '</button></div></header>' +
      '<div class="searchrow"><label class="search">' + ic('search') + '<input data-in="gq" type="search" placeholder="Search" value="' + esc(v.gq || '') + '" autocomplete="off"></label>' +
      '<button class="link" data-act="clearchk"' + (checked ? '' : ' disabled') + '>Clear checked</button></div>' +
      U.storeChips() + '<form class="addrow" data-act="grocadd"><input data-f="gadd" placeholder="Add an item, e.g. 2 lemons" autocomplete="off" enterkeyhint="done"><button class="round acc" type="submit" aria-label="Add">' + ic('plus') + '</button></form>' + U.grocTop();
    if (v.skipped && v.skipped.length) html += '<p class="hint skip">' + ic('jar') + 'Left off what you always have: ' + esc(v.skipped.slice(0, 6).join(', ')) + '. <button class="link" data-act="pantry">Pantry</button></p>';
    if (!all.length) return html + U.empty('cart', 'Nothing to buy yet', 'Add ingredients from a recipe page, or a whole week from Plan. Things you always have are left off.', '<button class="btn" data-act="tab" data-v="plan">' + ic('cal') + 'Open the meal plan</button>') + '</div>';
    if (HM.KR.hasStore()) {
      var noAisle = kr ? all.filter(function (g) { return !g.chk && !HM.KR.aisleOf(g.name); }).length : 0, find = v.gaisle;
      html += '<div class="gsort">' + U.seg([['shop', 'My aisles'], ['kr', 'Kroger aisles']], kr ? 'kr' : 'shop', 'gsort') +
        (noAisle ? '<button class="link" data-act="gfindaisle"' + (find ? ' disabled' : '') + '>' + ic('search') + (find ? 'Finding ' + find.n + ' of ' + find.items.length + '…' : 'Find aisles for ' + noAisle) + '</button>' : '') + '</div>';
    }
    if (all.some(function (g) { return !g.chk; })) html += '<button class="btn wide tripbtn" data-act="trip">' + ic('cart') + 'Start shopping</button>';
    groups.forEach(function (g) {
      html += '<section class="aisle"><div class="lbl"><span>' + esc(g.aisle) + '</span></div>';
      g.items.forEach(function (it) {
        var amt = S.grocText(it), name = it.name;
        var countOnly = Object.keys(it.amts || {}).length === 1 && Object.keys(it.amts)[0] === 'c:' && it.amts['c:'] > 1;
        if (countOnly) name = P.pluralPhrase(name);
        var from = it.from.map(S.get).filter(Boolean).map(function (r) { return r.title; });
        html += '<div class="gi' + (it.chk ? ' done' : '') + '" data-act="gchk" data-id="' + it.id + '" data-hold="gedit" data-kr="' + esc(it.name) + '"><span class="box">' + ic('check') + '</span><span class="gi-t">' +
          (amt ? '<b class="mono q">' + esc(amt) + '</b> ' : '') + '<span>' + esc(name) + '</span><s class="strike"></s>' +
          (from.length ? '<small>' + esc(from.slice(0, 2).join(', ') + (from.length > 2 ? ' +' + (from.length - 2) : '')) + '</small>' : '') + '</span>' + U.grocPrice(it) + '</div>';
      });
      html += '</section>';
    });
    return html + '<p class="hint">Press and hold an item to change it or move it to another aisle. Swipe one right for its Kroger page.</p><div class="pad"></div></div>';
  };
  // The list in the order of your Kroger store's aisles: [{ aisle, items }], unknown places last.
  U.krGroups = function (filter) {
    var by = {}, rank = {}, KR = HM.KR;
    db().groc.forEach(function (g) {
      if (filter && (g.name + ' ' + g.aisle).toLowerCase().indexOf(filter.toLowerCase()) < 0) return;
      var a = KR.aisleOf(g.name), t = a ? KR.aisleText(a) : 'Not sure where yet';
      (by[t] = by[t] || []).push(g);
      rank[t] = a ? KR.aisleRank(a) : 99999;
    });
    return Object.keys(by).sort(function (x, y) { return rank[x] - rank[y] || x.localeCompare(y); }).map(function (t) {
      return { aisle: t, items: by[t].sort(function (x, y) { return (x.chk - y.chk) || x.name.localeCompare(y.name); }) };
    });
  };
  U.gEdit = function (it) {
    return '<div class="sh-h"><h2>' + esc(it.name) + '</h2></div><div class="sh-b"><label class="fl">Name<input class="field" data-f="gname" value="' + esc(it.name) + '"></label>' +
      '<label class="fl">Amount<input class="field" data-f="gamt" value="' + esc(S.grocText(it)) + '" placeholder="e.g. 2 cups"></label>' +
      '<div class="lbl"><span>Aisle</span></div><div class="chips wrap">' + db().set.aisles.map(function (a) { return '<button class="chip' + (a === it.aisle ? ' on' : '') + '" data-act="gaisle" data-id="' + it.id + '" data-v="' + esc(a) + '">' + esc(a) + '</button>'; }).join('') + '</div>' +
      '<div class="lbl"><span>Price <small>(optional, used for recipe costs)</small></span></div><div class="fl2"><label class="fl">' + esc(HM.K.cur()) + '<input class="field num" data-f="gpp" type="number" inputmode="decimal" step="0.01" value="' + esc((HM.K.priceOf(it.name) || {}).p != null ? HM.K.priceOf(it.name).p : '') + '"></label>' +
      '<label class="fl">For<input class="field" data-f="gpa" value="' + esc((HM.K.priceOf(it.name) || {}).text || '1') + '" placeholder="1 lb"></label></div>' +
      '<button class="mrow" data-act="gstaple" data-id="' + it.id + '">' + ic('jar') + '<span>I always have this: leave it off lists</span></button></div>' +
      '<div class="sh-f"><button class="btn danger" data-act="gdel" data-id="' + it.id + '">' + ic('trash') + 'Remove</button><button class="btn primary" data-act="gsave" data-id="' + it.id + '">Save</button></div>';
  };

  // ---------- the meal plan ----------
  U.plan = function () {
    var v = V(), start = v.week || S.weekStart(), end = S.addDays(start, 6), today = S.day();
    var fmt = function (d) { return S.dateOf(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
    var html = '<div class="scroll" data-key="plan"><header class="page-top"><h1>Meal Plan</h1></header>' +
      '<div class="weeknav"><button class="round ghost" data-act="week" data-d="-7" aria-label="Last week">' + ic('back') + '</button><span><b>' + fmt(start) + ' – ' + fmt(end) + '</b>' +
      (start !== S.weekStart() ? '<button class="link" data-act="week" data-d="0">This week</button>' : '<small>This week</small>') + '</span>' +
      '<button class="round ghost" data-act="week" data-d="7" aria-label="Next week">' + ic('next') + '</button></div>' + U.budgetBar(start) + U.planTools(start) + U.rotateRow();
    var meals = 0;
    for (var k = 0; k < 7; k++) {
      var day = S.addDays(start, k), ents = S.planDay(day), d = S.dateOf(day);
      meals += ents.filter(function (e) { return e.rid && !e.left; }).length;
      html += '<section class="pday' + (day === today ? ' today' : '') + (day < today ? ' past' : '') + '"><div class="pd-h"><span class="pd-d"><b>' + d.toLocaleDateString(undefined, { weekday: 'short' }) + '</b><span class="mono">' + d.getDate() + '</span></span>' +
        '<div class="pd-l">' + (ents.length ? ents.map(function (e) {
          var r = S.get(e.rid), src = e.left ? S.planEntry(e.left) : null, sr = src ? S.get(src.rid) : null;
          var label = r ? r.title : e.label || 'Something';
          return '<button class="pent" data-act="pent" data-id="' + e.id + '">' + (r ? '<span class="thumb sm">' + U.cover(r) + '</span>' : '<span class="thumb sm blank">' + ic('pot') + '</span>') +
            '<span class="pe-b"><small>' + esc(e.slot) + (e.left ? ' · leftovers' : '') + '</small><b>' + esc(label) + '</b>' + (r && !e.left ? U.planWarn(r) : '') +
            (src ? '<small class="sage">From ' + esc(U.dateWord(src.day).replace(/,.*/, '')) + '’s ' + esc(sr ? sr.title : src.label) + '</small>' : r ? '<small class="mono">' + (e.serves || r.serves) + ' servings' + (S.cookFor(e) !== (e.serves || r.serves) ? ' · cook ' + S.cookFor(e) + ' (leftovers)' : '') + '</small>' : '') + '</span></button>';
        }).join('') : '') + '<button class="padd" data-act="planadd" data-v="' + day + '">' + ic('plus') + (ents.length ? '' : 'Plan a meal') + '</button></div></div></section>';
    }
    html += '<div class="pad-x"><button class="btn primary wide" data-act="weekgroc"' + (meals ? '' : ' disabled') + '>' + ic('cart') + 'Add this week to the grocery list</button>' +
      '<p class="hint">Scaled to the servings you planned, with leftovers counted on the day you cook. Staples are left off.</p>' + (HM.W.budget() ? '' : U.weekCost(start)) + '</div><div class="pad"></div></div>';
    return html;
  };
  // Adding to the plan: pick the slot, then a recipe (or leftovers, or a note), and servings.
  U.planSheet = function () {
    var v = V(), p = v.padd || {}, q = (p.q || '').toLowerCase();
    var slots = '<div class="chips wrap">' + D.slots.map(function (s) { return '<button class="chip' + (p.slot === s ? ' on' : '') + '" data-act="pslot" data-v="' + s + '">' + s + '</button>'; }).join('') + '</div>';
    var list = (q ? S.search(q) : db().recipes).slice(0, 40);
    var earlier = db().plan.filter(function (e) { return e.rid && !e.left && e.day <= p.day && e.day >= S.addDays(p.day, -7) && e.id !== p.id; }).sort(function (a, b) { return a.day < b.day ? 1 : -1; });
    var html = '<div class="sh-h"><h2>' + esc(U.dateWord(p.day || S.day())) + '</h2></div><div class="sh-b">' + slots + U.seg([['r', 'A recipe'], ['l', 'Leftovers'], ['n', 'Just a note']], p.kind || 'r', 'pkind');
    if ((p.kind || 'r') === 'r') {
      html += '<label class="search in-sheet">' + ic('search') + '<input data-in="pq" placeholder="Find a recipe" value="' + esc(p.q || '') + '" autocomplete="off"></label><div class="picklist" id="picklist">' + U.pickList(list, p.rid) + '</div>';
      var r = S.get(p.rid);
      if (r) html += '<div class="sc-row"><span class="sc-l">Servings</span><div class="stepper"><button data-act="pserves" data-d="-1">' + ic('minus') + '</button><b class="mono">' + (p.serves || r.serves) + '</b><button data-act="pserves" data-d="1">' + ic('plus') + '</button></div></div>';
    } else if (p.kind === 'l') {
      html += earlier.length ? '<div class="picklist">' + earlier.map(function (e) {
        var r = S.get(e.rid);
        return '<button class="pick' + (p.left === e.id ? ' on' : '') + '" data-act="pleft" data-id="' + e.id + '"><span class="thumb sm">' + U.cover(r) + '</span><span><b>' + esc(r.title) + '</b><small>' + esc(U.dateWord(e.day)) + ' · ' + esc(e.slot) + '</small></span></button>';
      }).join('') + '</div><div class="sc-row"><span class="sc-l">Leftover servings</span><div class="stepper"><button data-act="pserves" data-d="-1">' + ic('minus') + '</button><b class="mono">' + (p.serves || 2) + '</b><button data-act="pserves" data-d="1">' + ic('plus') + '</button></div></div><p class="hint">The cook day makes this much more.</p>'
        : '<p class="hint">Nothing cooked in the week before this day to make leftovers from.</p>';
    } else {
      html += '<input class="field" data-f="plabel" placeholder="e.g. Dinner out, pizza night" value="' + esc(p.label || '') + '">';
    }
    return html + '</div><div class="sh-f">' + (p.id ? '<button class="btn danger" data-act="pdel" data-id="' + p.id + '">' + ic('trash') + '</button>' : '') +
      '<button class="btn primary wide" data-act="psave">' + (p.id ? 'Save' : 'Add to ' + esc(p.slot || 'the plan')) + '</button></div>';
  };
  U.pickList = function (list, cur) {
    if (!list.length) return '<p class="hint">No recipes match.</p>';
    return list.map(function (r) { return '<button class="pick' + (cur === r.id ? ' on' : '') + '" data-act="prec" data-id="' + r.id + '"><span class="thumb sm">' + U.cover(r) + '</span><span><b>' + esc(r.title) + '</b><small class="mono">' + esc(U.timeText(r)) + ' · serves ' + r.serves + '</small></span></button>'; }).join('');
  };

  // ---------- the Cook tab ----------
  U.cookTab = function () {
    var v = V(), html = '<div class="scroll" data-key="cooktab"><header class="page-top"><h1>Cook</h1></header>';
    var last = v.lastCook && S.get(v.lastCook.id);
    if (last) html += '<button class="card resume" data-act="cook" data-id="' + last.id + '" data-step="' + v.lastCook.step + '"><div class="thumb">' + U.cover(last) + '</div><span><small>Pick up where you left off</small><b>' + esc(last.title) + '</b><small class="mono">Step ' + (v.lastCook.step + 1) + ' of ' + last.steps.length + '</small></span>' + ic('next') + '</button>';
    var tile = function (act, icon, t, sub) { return '<button class="ktile" data-act="' + act + '">' + ic(icon) + '<b>' + t + '</b><small>' + sub + '</small></button>'; };
    var nl = HM.K.leftNow().length;
    html += U.learnCard(false);
    html += '<div class="ktiles">' + tile('timeline', 'clock', 'Meal timeline', 'Dishes ready together') + tile('bigt', 'timer', 'Big timers', 'Read across the room') +
      tile('leftp', 'jar', 'Leftovers', nl ? nl + ' put away' : 'What\'s in the fridge') + tile('stats', 'spark', 'Your numbers', 'Cooks, streaks, favourites') +
      tile('prep', 'list', 'Prep day', 'The week\'s chopping at once') + tile('roulette', 'spark', 'Dinner roulette', 'Let it pick tonight') + tile('diary', 'image', 'Cooking diary', 'Your cooks and photos') + '</div>' +
      '<button class="srow link-row card" data-act="tools">' + ic('grid') + '<span><b>Kitchen tools</b><small>Pans and ovens, done temperatures, cooking words, swaps</small></span>' + ic('next') + '</button>';
    var tms = db().timers.filter(function (t) { return !t.gone; });
    if (tms.length) html += U.lbl('Timers', '<button class="link" data-act="bigt">' + ic('timer') + 'Big view</button>') + '<div class="card">' + tms.map(HM.COOK.timerRow).join('') + '</div>';
    var lefts = HM.K.leftNow().filter(function (l) { return l.where === 'fridge'; });
    if (lefts.length) html += U.lbl('In the fridge', '<button class="link" data-act="leftp">See all</button>') + '<div class="list">' + lefts.slice(0, 3).map(U.leftRow).join('') + '</div>';
    var today = S.planDay(S.day()).filter(function (e) { return e.rid; });
    if (today.length) html += U.lbl("Today's plan") + '<div class="list">' + today.map(function (e) { var r = S.get(e.rid); return r ? '<button class="lrow" data-act="open" data-id="' + r.id + '"><div class="thumb">' + U.cover(r) + '</div><div class="lr-b"><small>' + esc(e.slot) + '</small><b>' + esc(r.title) + '</b></div>' + ic('next') + '</button>' : ''; }).join('') + '</div>';
    var js = [];
    db().recipes.forEach(function (r) { r.journal.forEach(function (j) { js.push({ r: r, j: j }); }); });
    js.sort(function (a, b) { return b.j.at - a.j.at; });
    html += U.lbl('Cook journal', js.length ? '<button class="link" data-act="diary">' + ic('image') + 'Diary</button>' : '');
    if (!js.length) html += '<p class="hint pad-x">Finish a recipe in Cook Mode, or tap "Log a cook" on a recipe page, and your notes and ratings collect here.</p>';
    js.slice(0, 5).forEach(function (x) { html += '<div class="jwrap"><button class="jr" data-act="open" data-id="' + x.r.id + '">' + esc(x.r.title) + '</button>' + U.jEntry(x.r, x.j) + '</div>'; });
    if (js.length > 5) html += '<button class="link more" data-act="diary">See all ' + js.length + ' in the diary</button>';
    if (js.length) html += '<button class="srow link-row card" data-act="year" data-v="' + S.day().slice(0, 4) + '">' + ic('spark') + '<span><b>Your year in the kitchen</b><small>What you cooked, learned and loved in ' + S.day().slice(0, 4) + '</small></span>' + ic('next') + '</button>';
    var fresh = db().recipes.filter(function (r) { return !r.cooked; });
    if (fresh.length) {
      var d = new Date().getDate();
      html += U.lbl('Not cooked yet') + '<div class="grid">' + fresh.slice(d % fresh.length).concat(fresh.slice(0, d % fresh.length)).slice(0, 4).map(function (r) { return U.card(r); }).join('') + '</div>';
    }
    return html + '<div class="pad"></div></div>';
  };

  // ---------- saved: favorites and collections ----------
  U.saved = function () {
    var favs = db().recipes.filter(function (r) { return r.fav; });
    var tile = function (act, id, icon, name, n, smart, covers) {
      return '<button class="ctile" data-act="' + act + '" data-id="' + id + '"><div class="cmos">' + (covers.length ? covers.slice(0, 4).map(function (r) { return '<div>' + U.cover(r) + '</div>'; }).join('') : '<div class="blank">' + ic(icon) + '</div>') + '</div>' +
        '<span class="ct-b"><b>' + esc(name) + '</b><small>' + (smart ? ic('wand') + 'Smart · ' : '') + n + ' recipe' + (n === 1 ? '' : 's') + '</small></span></button>';
    };
    var html = '<div class="scroll" data-key="saved"><header class="page-top"><h1>Saved</h1></header><div class="cgrid">' + tile('col', 'fav', 'bookmark', 'Favorites', favs.length, false, favs);
    db().cols.forEach(function (c) { var list = S.inCol(c); html += tile('col', c.id, c.icon || 'folder', c.name, list.length, !!c.rule, list); });
    html += '</div><div class="pad-x row-btns"><button class="btn" data-act="newcol">' + ic('folder') + 'New collection</button><button class="btn" data-act="newsmart">' + ic('wand') + 'New smart collection</button></div>' +
      '<p class="hint pad-x">Smart collections fill themselves from rules, like "30 minutes or less and vegetarian".</p><div class="pad"></div></div>';
    return html;
  };
  U.colPage = function (id) {
    var isFav = id === 'fav', c = isFav ? { id: 'fav', name: 'Favorites', rule: null } : S.col(id);
    if (!c) return U.bar('Collection') + U.empty('folder', 'This collection is gone', '');
    var list = isFav ? db().recipes.filter(function (r) { return r.fav; }) : S.inCol(c);
    var right = (isFav ? '' : '<button class="round ghost" data-act="coledit" data-id="' + c.id + '" aria-label="Edit">' + ic('edit') + '</button>') +
      '<button class="round ghost" data-act="printcol" data-id="' + c.id + '" aria-label="Print as a cookbook">' + ic('print') + '</button>';
    var html = U.bar(c.name, right) + '<div class="scroll" data-key="c:' + c.id + '">';
    if (c.rule) html += '<div class="chips wrap pad-x">' + c.rule.map(function (x) { return '<span class="tag sage">' + ic('wand') + esc(S.ruleText(x)) + '</span>'; }).join('') + '</div>';
    if (!list.length) html += U.empty(isFav ? 'bookmark' : 'folder', 'Nothing here yet', isFav ? 'Tap the bookmark on any recipe to keep it here.' : c.rule ? 'No recipes match these rules yet.' : 'Open a recipe, tap ⋯ and choose "Save to a collection".');
    else html += '<div class="grid">' + list.map(function (r) { return U.card(r); }).join('') + '</div>';
    return html + '<div class="pad"></div></div>';
  };
  // Making or changing a collection. Smart ones get a rule builder.
  U.colSheet = function () {
    var e = V().cedit || {}, rules = e.rule || [];
    var html = '<div class="sh-h"><h2>' + (e.id ? 'Edit collection' : e.rule ? 'New smart collection' : 'New collection') + '</h2></div><div class="sh-b">' +
      '<input class="field" data-f="cname" placeholder="Name, e.g. Holiday feasts" value="' + esc(e.name || '') + '">';
    if (e.rule) {
      html += '<div class="lbl"><span>Recipes where all of these are true</span></div>';
      rules.forEach(function (x, n) { html += '<div class="rule"><span>' + esc(S.ruleText(x)) + '</span><button class="x" data-act="rdel" data-n="' + n + '" aria-label="Remove">' + ic('close') + '</button></div>'; });
      var nr = e.nr || {}, F = S.fields[nr.f];
      html += '<div class="rulebox"><div class="chips wrap">' + Object.keys(S.fields).map(function (k) { return '<button class="chip' + (nr.f === k ? ' on' : '') + '" data-act="rf" data-v="' + k + '">' + esc(S.fields[k].name) + '</button>'; }).join('') + '</div>';
      if (F) {
        if (F.ops) html += '<div class="sc-row">' + (F.ops.length > 1 ? U.seg(F.ops.map(function (o) { return [o, o === '<=' ? 'At most' : 'At least']; }), nr.op || F.ops[0], 'rop') : '<span>At least</span>') + '<input class="field num" data-f="rv" type="number" inputmode="numeric" value="' + esc(nr.v || '') + '" placeholder="' + (F.unit === 'stars' ? '4' : '30') + '"><span>' + esc(F.unit) + '</span></div>';
        else if (F.text) html += '<input class="field" data-f="rv" placeholder="An ingredient, e.g. chicken" value="' + esc(nr.v || '') + '">';
        else html += '<div class="chips wrap">' + F.list().map(function (x) { return '<button class="chip' + (nr.v === x ? ' on' : '') + '" data-act="rv" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>';
        html += '<button class="btn wide" data-act="radd">' + ic('plus') + 'Add this rule</button>';
      }
      html += '</div><p class="hint">' + (rules.length ? S.inCol({ rule: rules, ids: [] }).length + ' recipes match now.' : 'Pick a rule above.') + '</p>';
    }
    return html + '</div><div class="sh-f">' + (e.id ? '<button class="btn danger" data-act="coldel" data-id="' + e.id + '">' + ic('trash') + '</button>' : '') + '<button class="btn primary wide" data-act="colsave">Save</button></div>';
  };
  U.saveToSheet = function (r) {
    var manual = db().cols.filter(function (c) { return !c.rule; });
    return '<div class="sh-h"><h2>Save to…</h2></div><div class="sh-b menu">' + manual.map(function (c) {
      var on = c.ids.indexOf(r.id) >= 0;
      return '<button class="mrow" data-act="saveto1" data-id="' + c.id + '" data-rid="' + r.id + '">' + ic(c.icon || 'folder') + '<span>' + esc(c.name) + '</span><span class="box' + (on ? ' on' : '') + '">' + ic('check') + '</span></button>';
    }).join('') + '<button class="mrow" data-act="newcol" data-rid="' + r.id + '">' + ic('plus') + '<span>New collection</span></button></div>';
  };

  // ---------- pantry ----------
  U.pantry = function () {
    var ps = db().pantry.slice().sort(function (a, b) { return (b.always - a.always) || a.name.localeCompare(b.name); });
    var row = function (p) {
      var soon = p.exp && p.exp <= S.addDays(S.day(), 4);
      return '<div class="prow"><span class="pn"><b>' + esc(p.name) + '</b>' + (p.always ? '' : '<input class="pamt" data-in="pamt" data-id="' + p.id + '" value="' + esc(p.amt || '') + '" placeholder="How much? e.g. 2 cups" autocomplete="off">') + (p.got && !p.always ? '<small>Bought ' + esc(p.got === S.day() ? 'today' : S.dateOf(p.got).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })) + '</small>' : '') + (p.exp ? '<small class="' + (soon ? 'warn' : '') + '">Use by ' + esc(S.dateOf(p.exp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })) + '</small>' : '') + '</span>' +
        (p.always ? '' : '<label class="datein" aria-label="Use by">' + ic('cal') + '<input type="date" data-in="pexp" data-id="' + p.id + '" value="' + esc(p.exp || '') + '"></label>') +
        '<button class="chip sm' + (p.have || p.always ? ' on' : '') + '" data-act="phave" data-id="' + p.id + '">' + (p.always ? 'Always' : p.have ? 'Have it' : 'Out') + '</button>' +
        '<button class="x" data-act="pdel2" data-id="' + p.id + '" aria-label="Remove">' + ic('close') + '</button></div>';
    };
    var al = ps.filter(function (p) { return p.always; }), rest = ps.filter(function (p) { return !p.always; });
    return U.bar('Pantry', '<button class="round ghost" data-act="make" aria-label="What can I make?">' + ic('spark') + '</button>') + '<div class="scroll" data-key="pantry">' +
      '<form class="addrow" data-act="padd2"><input data-f="padd" placeholder="Add something you have" autocomplete="off"><button class="round acc" type="submit" aria-label="Add">' + ic('plus') + '</button></form>' +
      U.lbl('Always stocked') + '<p class="hint pad-x">Never added to grocery lists.</p><div class="card">' + al.map(row).join('') + '</div>' +
      '<form class="addrow" data-act="padd3"><input data-f="padd3" placeholder="Add a staple, e.g. soy sauce" autocomplete="off"><button class="round" type="submit" aria-label="Add">' + ic('plus') + '</button></form>' +
      U.lbl('In the cupboard') + '<p class="hint pad-x">Used by "What can I make?". Set a use-by date to see what to cook first.</p>' +
      (rest.length ? '<div class="card">' + rest.map(row).join('') + '</div>' : '<p class="hint pad-x">Nothing yet. Add what you have above.</p>') +
      '<div class="pad-x"><button class="btn wide" data-act="make">' + ic('spark') + 'What can I make?</button></div><div class="pad"></div></div>';
  };

  // ---------- settings ----------
  U.settings = function () {
    var s = db().set, row = function (title, sub, ctl) { return '<div class="srow"><span><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + ctl + '</div>'; };
    var link = function (act, icon, title, sub, extra) { return '<button class="srow link-row" data-act="' + act + '"' + (extra || '') + '>' + ic(icon) + '<span><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + ic('next') + '</button>'; };
    var n = db().recipes.length, samples = db().recipes.filter(function (r) { return r.sample; }).length;
    return U.bar('Settings') + '<div class="scroll" data-key="settings">' +
      U.lbl('You') + '<div class="card"><label class="srow"><span><b>Your name</b><small>For the greeting on the Library.</small></span><input class="field sm" data-in="name" value="' + esc(s.name) + '" placeholder="Cook"></label></div>' +
      U.lbl('Look') + '<div class="card">' + row('Theme', 'Cook Mode is always dark.', U.seg([['light', 'Linen'], ['dark', 'Cast iron'], ['auto', 'Phone']], s.theme, 'theme')) +
      row('Units', 'How amounts show at first. Each recipe can switch.', U.seg([['us', 'US'], ['metric', 'Metric']], s.units, 'units')) +
      row('Buzz', 'A small tap you feel on checks and steps.', U.toggle(s.buzz, 'set', ' data-k="buzz"')) + '</div>' +
      U.lbl('New to cooking') + '<div class="card">' + row('Beginner help', 'How hard each recipe is, a before-you-start card, tips on every step, a ? on ingredients, and Cook Mode one small action at a time.', U.toggle(s.beginner !== false, 'set', ' data-k="beginner"')) +
      link('learn', 'book', 'Learn to cook', HM.L.doneCount() + ' of ' + D.lessons.length + ' lessons done, and the guides.') + '</div>' +
      U.guardSettings() + U.planSettings() + U.lbl('Cook Mode') + '<div class="card">' + row('Keep the screen on', 'While Cook Mode is open.', U.toggle(s.awake, 'set', ' data-k="awake"')) +
      row('Wave for the next step', 'Wave a hand over the top of the phone. Uses the sensor that dims the screen in calls.', U.toggle(s.wave, 'set', ' data-k="wave"')) +
      row('Voice commands', 'Say "next", "back", "start timer" or "how much butter". Uses the phone\'s own speech recognition.', U.toggle(s.voice, 'set', ' data-k="voice"')) +
      row('Dim during long waits', 'Darkens the screen after 3 minutes untouched while a timer runs. Tap to wake.', U.toggle(s.dim, 'set', ' data-k="dim"')) +
      row('Read steps aloud', 'Each step is read out as you reach it, in the phone\'s own voice.', U.toggle(s.speak, 'set', ' data-k="speak"')) +
      row('Help with cooking words and tools', 'Words like sear and fold, and tools like a whisk or a Dutch oven, are underlined in steps; tap one for a short guide or a picture.', U.toggle(s.techs !== false, 'set', ' data-k="techs"')) + '</div>' +
      U.lbl('Grocery') + '<div class="card">' + link('aisles', 'list', 'Shops and aisle order', 'One or more shops, each in the order you walk it.') + link('pantry', 'jar', 'Pantry', 'Staples to leave off lists, and what you have.') +
      row('Checked off goes in the pantry', 'What you check off the grocery list is marked as in your pantry, with the day you bought it.', U.toggle(s.chkPantry !== false, 'set', ' data-k="chkPantry"')) +
      link('spendp', 'cart', 'Spending', 'What you paid for food, week by week.') + link('receipt', 'camera', 'Scan a receipt', 'Prices, pantry and spending from one photo.') +
      link('prices', 'cart', 'Prices', 'What you pay, for recipe and week costs.') + link('budget', 'cart', 'Weekly food budget', HM.W.budget() ? esc(HM.K.money(HM.W.budget())) + ' a week' : 'Off') +
      link('kroger', 'cart', 'Kroger prices', HM.KR.hasStore() ? 'From ' + esc(s.krLocName) : 'Look up real prices at your Kroger store.') + (HM.KR.hasStore() ? link('sales', 'bell', 'Kroger sales', s.krAlerts === false ? 'Off' : 'Checked once a day on what you cook.') : '') +
      link('krlinks', 'link', 'Get all Kroger pages', HM.KR.hasStore() ? (HM.KR.linkCount() ? HM.KR.linkCount() + ' found. Swipe a food right to open its page.' : 'Find the product page for every food you cook and buy.') : 'Swipe a food right to search Kroger for it. Set up Kroger to find exact pages.') + '</div>' +
      U.lbl('Kitchen') + '<div class="card">' + link('tools', 'grid', 'Kitchen tools', 'Pans and ovens, done temperatures, cooking words, swaps.') + link('leftp', 'jar', 'Leftovers', 'What is in the fridge and freezer.') + link('stats', 'spark', 'Your numbers', 'Cooks, streaks and favourites.') + link('diary', 'image', 'Cooking diary', 'Every cook with its notes and photos.') + link('year', 'spark', 'Year in review', 'Your year in the kitchen.', ' data-v="' + S.day().slice(0, 4) + '"') + '</div>' +
      U.lbl('Your recipes') + '<div class="card">' +
      link('exp_json', 'download', 'Save a backup', 'Everything, photos included, in one file. Opens again here.') + (U.bakSettings ? U.bakSettings() : '') +
      link('exp_md', 'text', 'Export as Markdown', 'A zip with a folder per recipe and its photo.') +
      link('exp_schema', 'file', 'Export as recipe data', 'Schema.org JSON, the format recipe websites use.') +
      link('exp_paprika', 'file', 'Export for Paprika', 'A .paprikarecipes file.') +
      link('imp_file', 'upload', 'Open a backup or recipe file', 'Adds what is in it; nothing here is replaced.') +
      link('printall', 'print', 'Print a cookbook', 'All ' + n + ' recipes as a book, or save it as a PDF.') +
      link('dupes', 'copy', 'Find duplicates', 'Recipes that look like the same dish, to merge.') + '</div>' +
      U.lbl('Sample recipes') + '<div class="card">' + (samples ? link('nosamples', 'trash', 'Remove the ' + samples + ' sample recipes', 'Your own recipes stay.') : link('samples', 'plus', 'Add the sample recipes back', '')) + '</div>' +
      U.lbl('About') + '<div class="card">' + link('help', 'info', 'How it works', 'A short guide to every part.') + link('whatsnew', 'spark', 'What\'s new', HM.NEWS ? HM.NEWS.title : '') +
      '<div class="srow"><span><b>Hearth &amp; Mise</b><small>Build ' + esc(HM.APP.build || 'dev') + '. Everything stays on this phone. No account, no ads, no tracking.</small></span></div></div><div class="pad"></div></div>';
  };
  U.aisles = function () {
    var a = db().set.aisles, st = HM.K.store(), stores = db().set.stores;
    return U.bar('Shops and aisles') + '<div class="scroll" data-key="aisles"><div class="chips wrap pad-x">' + stores.map(function (x) { return '<button class="chip' + (x.id === st.id ? ' on' : '') + '" data-act="store" data-id="' + x.id + '">' + esc(x.name) + '</button>'; }).join('') +
      '<button class="chip" data-act="storeadd">' + ic('plus') + 'Add a shop</button></div>' +
      '<div class="card pad-card"><label class="fl">This shop\'s name<input class="field" data-in="storename" value="' + esc(st.name) + '"></label>' + (stores.length > 1 ? '<button class="link danger" data-act="storedel" data-id="' + st.id + '">Remove this shop</button>' : '') + '</div>' +
      '<p class="hint pad-x">The grocery list follows this order, top to bottom. Each shop keeps its own order; pick the shop at the top of the grocery list.</p><div class="card">' + a.map(function (x, n) {
      return '<div class="srow"><span><b>' + esc(x) + '</b></span><span class="ud"><button class="round ghost sm" data-act="aisle" data-n="' + n + '" data-d="-1"' + (n ? '' : ' disabled') + ' aria-label="Up">' + ic('up') + '</button><button class="round ghost sm" data-act="aisle" data-n="' + n + '" data-d="1"' + (n < a.length - 1 ? '' : ' disabled') + ' aria-label="Down">' + ic('down') + '</button></span></div>';
    }).join('') + '</div><div class="pad-x"><button class="btn wide" data-act="aislereset">Back to the usual order</button></div><div class="pad"></div></div>';
  };

  // ---------- help ----------
  U.help = function () {
    var sec = function (icon, t, body) { return '<div class="card help"><h3>' + ic(icon) + t + '</h3>' + body.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>'; };
    return U.bar('How it works') + '<div class="scroll" data-key="help">' +
      sec('book', 'Library', ['All your recipes. Search finds titles, ingredients, tags and notes. Type a list like <b>with eggs, pecorino, guanciale</b> to see what uses the most of them, or a feeling like <b>warming winter broth</b>.', 'The filter button narrows by time, course, cuisine, diet, allergens, technique, equipment and season.', 'The + button adds a recipe: type or paste it, import it from a link, or scan a card or cookbook page with the camera.']) +
      sec('scale', 'A recipe', ['Change servings with − and +, or tap ½×, 1×, 2×, 3×. Every amount changes, including the ones inside the steps.', 'US and Metric switch the amounts. Flour, sugar, butter and other dry things turn into grams using how much a cup of each weighs.', 'Tap an ingredient to check it off. Press and hold any ingredient or step to write your own note on it.', 'Tap a time in a step, like <b>8–10 minutes</b>, to start a timer.', '"Contains" lists common allergens found in the ingredients. Check labels too: it only reads the words.']) +
      sec('flame', 'Cook Mode', ['One step at a time in big type on a dark screen, with the amounts for that step above it. The screen stays on.', 'Swipe or tap Next. Timers keep running if you leave; you get a notification when one ends.', 'In Settings you can turn on waving a hand over the phone for the next step, and voice commands. Both are untested on a real phone so far.', 'At the end, rate it and write how it went. That goes in the cook journal.']) +
      sec('cal', 'Plan', ['Put recipes on days and meals. Leftovers can point at the meal they come from; that day then cooks more.', '"Add this week to the grocery list" adds everything at the planned servings.']) +
      sec('cart', 'Grocery list', ['Sorted by aisle in your shop\'s order (Settings, Aisle order). The same food from different recipes is added up: 2 tbsp + ¼ cup olive oil is 6 tbsp.', 'Staples in your pantry are left off. Press and hold an item to change it or move it.', 'The share button sends the list as text to Keep, messages or anywhere.']) +
      sec('history', 'Versions', ['Every edit is a new version. Version history shows what changed and lets you go back, or copy any version as a recipe of its own. "Make my own version" does the same from the menu.']) +
      sec('grid', 'Kitchen tools', ['<b>Get ready</b> on a recipe lists what to chop, measure and get out before you start.', '<b>Meal timeline</b> (Cook tab) takes two or three recipes and a time to eat, and tells you when to start each step so everything is ready together. It can set a reminder for each dish.', 'Words like <b>sear</b> or <b>fold</b> are underlined in steps: tap one for a short guide. Tools like a <b>whisk</b>, <b>Dutch oven</b> or <b>baking sheet</b> are underlined in green: tap one to see a drawing of it, what it is for, and what to use if you don\'t have one. <b>Kitchen equipment</b> (Kitchen tools, Guides) lists them all. Steps that cook meat through show the done temperature.', 'Press and hold an ingredient to see <b>swaps</b> for when you are out of it.', '<b>Pans and ovens</b> works out how much to make for a different pan, and converts °F, °C, gas marks, air fryer and fan oven settings.', '<b>Baker\'s %</b> shows a bread or cake by weight against the flour, and scales it to the flour you have.']) +
      sec('jar', 'Leftovers and food going off', ['When you finish cooking, say how many servings are left. They show on the Cook tab with how long they keep, and on the Library when they need eating.', 'Give pantry items a use-by date and the <b>Use it up</b> chip on the Library shows recipes that use them.']) +
      sec('cart', 'Costs and shops', ['Add prices in Settings, Prices, or from any grocery item. Recipes then show about what a serving costs, and the plan shows the week.', 'Shops and aisles lets you keep more than one shop, each in its own aisle order. Pick the shop at the top of the grocery list.']) +
      sec('spark', 'Your numbers and more', ['<b>Your numbers</b> shows how often you cook, your streak, most cooked and best rated, and a calendar of cooking days.', '<b>Nutrition</b> on a recipe is a rough estimate per serving from a built-in food table. It says which ingredients it could not count.', 'Plan shows favourites you <b>haven\'t had in a while</b>. Recipes show <b>more like this</b>, and tags are tappable.', 'Mark a recipe as a <b>family recipe</b> when editing it, with who it came from, its story and a photo of the card.', 'Settings, <b>Find duplicates</b> spots recipes that look like the same dish and merges them, keeping their cooks and notes.', '<b>Read steps aloud</b> (Settings, or Read in Cook Mode) reads each step in the phone\'s own voice. <b>Big timers</b> shows every timer large.']) +
      sec('book', 'New to cooking', ['<b>Beginner help</b> (on at first; Settings) shows how hard each recipe is, a <b>Before you start</b> card with tools, skills and an honest time, a tip under every step, and a <b>?</b> next to ingredients that says what it is and where to find it.', 'In Cook Mode it shows one small action at a time, what to do while something cooks, and a <b>Help</b> button in the row of tools for when something goes wrong.', '<b>Learn to cook</b> (Cook tab) is sixteen lessons, each a real recipe, from eggs to bread rolls, with six on baking: measuring, creaming, pastry, bread dough, a cake and cookies. Finish one in Cook Mode and it is ticked off. The guides cover knife cuts, measuring, heat, ingredients, food safety and a starter kitchen.']) +
      sec('cal', 'Planning ahead', ['Settings, Planning: <b>Thaw reminders</b> tell you the evening before a planned meal with meat or fish to move it to the fridge (a big roast gets more days). <b>Dinner time</b> tells you when to start each planned dinner so it is ready on time. Both come as notifications, even with the app closed.', '<b>Prep day</b> (Cook tab) lists everything the next 7 days need cut, cooked or marinated, food by food, with how long each keeps, and warns you when something won\'t keep until its day.', 'The <b>Meal timeline</b> with two or more dishes is a big meal planner: how many are eating, oven and stovetop clashes (set your burners in Settings), what can be made ahead, and all of it to the grocery list.', 'Main dishes show <b>Goes well with</b>: sides from your own recipes. The clock button cooks them together on the timeline.', '<b>People you cook for</b> (Settings): allergies and dislikes are flagged on recipes and on the meal plan. A reminder only; read labels.', 'When a recipe gives only prep and total time, the cook time is worked out (total minus prep). In the editor, type a Total and it does the same.']) +
      sec('home', 'Off the app', ['<b>Home screen widget</b>: long-press your home screen, Widgets, Hearth & Mise. It shows tonight\'s dinner and when to start, how many things are on the grocery list, a running timer counting down, and leftovers to eat soon. Tap it for the Plan, the count for the list, the timer for your timers. It updates each time you leave the app.', '<b>Weekly backup</b> (Settings, Your recipes): once a week, when you open the app, a backup of everything, photos included, goes into Download/Hearth & Mise on the phone. The newest 4 are kept. Nothing goes online. To bring one back: Open a backup or recipe file.']) +
      sec('pot', 'Cooking smarter', ['<b>Cook two at once</b>: on the Meal timeline with two or more dishes, <b>Cook both together</b> opens one Cook Mode with every step in the order to do them, each marked with its dish. When you finish, each recipe gets the cook in its journal.', '<b>Scale to what I have</b> (under the servings): pick a food you have a set amount of, like 1.5 lb of chicken or 3 eggs, and the whole recipe is sized to it. Grams work against cups and pounds.', '<b>Make it…</b> on a recipe: dairy-free, gluten-free, cheaper or lighter. It shows every swap with a tip, changes the steps too, and makes a copy for you to check and save. The original stays as it is. It says what it could not swap.', 'Leftovers shows <b>Make something new</b>: ideas like fried rice or quesadillas from what is in the fridge, with your own recipes that could use it.', 'Turn the phone sideways (or use a tablet): recipes show ingredients beside the steps, and Cook Mode keeps the ingredient list beside the step.']) +
      sec('cart', 'Shopping', ['<b>Start shopping</b> on the grocery list: big rows, the screen stays on, and a running total of what is in the cart and still to get. <b>Done shopping</b> saves what you paid and clears what you got.', 'With Kroger set up, <b>Kroger aisles</b> sorts the list in the order of your store\'s aisles. <b>Find aisles</b> looks up the ones it does not know yet.', 'What you check off goes in your pantry with the day you bought it (Settings, Grocery, to turn it off).', '<b>Scan a receipt</b>: a photo of it updates your prices to what you paid, puts the food in the pantry, checks it off the list and adds the shop to <b>Spending</b>. Tap a line to fix what food it is.', 'On any price, <b>Tell me when it\'s on sale</b>: the phone checks your Kroger store once a day, even with the app closed, and tells you.']) +
      sec('cart', 'Kroger prices', ['Settings, Kroger prices: paste the two codes from a free account at developer.kroger.com, find your store by zip code, then <b>Fill in prices</b>. Each ingredient gets the best match picked for you; check them and save.', 'On a recipe, <b>What it costs</b> has a Kroger button for just that recipe. It only looks up prices; it never orders anything.', 'Prices from Kroger link to the product: tap a price on the grocery list (it has a little ↗), a product name on Sales or Find cheaper, or <b>See it at Kroger</b> on a price, and the product opens on kroger.com, or in the Kroger app if you have it.', 'Swipe a food to the right on a recipe, the grocery list or Prices to open its Kroger page. Settings, <b>Get all Kroger pages</b> finds the exact product for every food you cook and buy; a food with no page yet opens a Kroger search instead.', 'Searches use the food itself, not how it is cut or how ripe: "zest of 1 orange" looks for oranges. If a saved price came from the wrong product, Prices marks it <b>Wrong product?</b>; tap <b>Look them up again</b> to pick the right one.', 'On the grocery list, <b>Add to Kroger cart</b> puts what is still to buy into your own Kroger cart. The first time, sign in to your Kroger account; the page shows the one setting to add at developer.kroger.com first (the Cart API and a redirect address). It only fills the cart: you pay and pick pickup or delivery in the Kroger app.']) +
      sec('spark', 'Deciding what to cook', ['<b>Dinner roulette</b> (Cook tab, the Plan, or the Library in the afternoon) picks a dinner from your recipes: favorites and good ratings more often, nothing you had in the last few days, quick ones on weeknights. Choose 30 minutes or less, Easy, Use what I have or Cheap, and spin again as often as you like.', '<b>Fill the week</b> on the Plan picks dinners for every open day from today: no repeats, not the same meat or cuisine two days running, and fresh food like spinach or parmesan used in two meals so it doesn\'t go off. Tap a day to swap just that one.']) +
      sec('cart', 'Budget and the shop', ['Set a <b>weekly food budget</b> on the Plan or in Prices. The Plan shows how much of it the week\'s meals use, and Fill the week keeps under it.', 'The <b>grocery list</b> shows what it will cost, in whole packages (you can\'t buy 2 tablespoons of butter), with the price next to each item.', 'Each price keeps its <b>history</b>: the Prices page marks what went up or down, and tapping a price shows the old ones.']) +
      sec('bell', 'Kroger sales and cheaper picks', ['With Kroger set up, the app checks about 12 foods you cook most, have planned or have on your list for sales, once a day when you open it. A card on the Library says what is on sale; tap it to see the recipes that use it, add it to your list, or use the sale price.', '<b>Find cheaper</b> on the grocery list looks for something at your store that costs at least 10% less for the same amount and fits as well, like the store brand or a bigger pack.']) +
      sec('note', 'Taste and what done looks like', ['At the end of Cook Mode, say how it tasted: bland, too salty, dry and so on. You get a fix for the plate in front of you, and next time the recipe and Cook Mode remind you what to do differently.', '<b>What done looks like</b> (Kitchen tools, Guides) has drawings for steak, chicken, eggs, pasta, rice, onions, garlic, pancakes, cakes, fish and shrimp. With beginner help on, steps about them show a button to see it.']) +
      sec('image', 'Your diary, your year, cards to share', ['The <b>Cooking diary</b> (Cook tab) is every cook with its stars, notes, how it tasted and photo, by month, or just the photos.', '<b>Year in review</b> shows what you cooked most, your best month, skills you picked up, lessons done and what it cost. In December a card on the Library offers it.', '<b>Share as a picture</b> in a recipe\'s menu makes a picture of the whole recipe in Linen, Cast iron or Index card style, to text or save to your photos.']) +
      sec('info', 'Fewer mistakes', ['A recipe\'s <b>Check before you start</b> card does a check-up: a food the steps use that isn\'t in the ingredients, one that is never used, an oven with no temperature, odd amounts of baking soda. It also lists what to take out of the fridge ahead (with a <b>Remind me</b> timer), waits like chilling or rising, whether your pantry has enough, your pan and your altitude, and the common mistakes for that kind of dish.', '<b>Read it all first</b> comes up the first time you start Cook Mode on a recipe each time you open the app: everything to know before you start, and every step in one list.', 'Steps warn when the <b>order matters</b> (garlic after onions, eggs off the heat) and when you <b>must not walk away</b>. In Cook Mode, leaving the app on such a step starts a one-minute timer to call you back.', 'Before the next step, Cook Mode asks a quick question (is the oil shimmering? has it doubled?) and, in baking, whether each ingredient for the step is measured. Each step\'s timer has a big button, and Settings can start them by themselves.', 'Making more or less shows what changes besides the amounts. Baking recipes show flour and sugar in grams, and say <b>soda, not powder</b> beside baking soda.', 'Tap <b>Oops</b> in Cook Mode to note what went wrong on a step. Next time, that step reminds you. The <b>Mistake notebook</b> (Settings) keeps them all. The recipe page shows what you said <b>last time</b>.', 'Pantry items can have an amount, like <b>2 cups</b>; recipes then warn when you don\'t have enough.', 'Guides: <b>Seasoning</b>, <b>Why it works</b>, and <b>Baking right</b> (your pan, high altitude, baking problems). Help in Cook Mode has Cooking and Baking problems. Swaps say when they go wrong in baking.']) +
      sec('download', 'Your data', ['Everything stays on this phone. Settings has a backup file, Markdown, Schema.org recipe data and a Paprika file. Print turns any recipe, collection or the whole book into a PDF or paper.']) +
      '<div class="pad"></div></div>';
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
