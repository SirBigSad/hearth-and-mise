// Hearth & Mise: planning screens. Reminders in Settings, the prep day, the big meal card on the timeline, sides that go
// with a main, and the people you cook for.
(function (HM) {
  'use strict';
  var U = HM.UI, PL = HM.PL, K = HM.K, P = HM.P, S = HM.S, D = HM.D, W = HM.W, A = HM.Art, esc = P.esc, ic = A.icon;
  var V = function () { return HM.V; };
  var db = function () { return HM.db; };
  var row = function (title, sub, ctl) { return '<div class="srow"><span><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + ctl + '</div>'; };
  var link = function (act, icon, title, sub, extra) { return '<button class="srow link-row" data-act="' + act + '"' + (extra || '') + '>' + ic(icon) + '<span><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + ic('next') + '</button>'; };

  // ---------- Settings: reminders and people ----------
  U.planSettings = function () {
    var s = db().set, n = db().people.length;
    return U.lbl('Planning') + '<div class="card">' +
      row('Thaw reminders', 'The evening before a planned meal with meat or fish, a reminder to move it from the freezer to the fridge.', U.toggle(s.thaw !== false, 'set', ' data-k="thaw"')) +
      (s.thaw !== false ? row('Thaw reminder at', '', '<input class="field tm" type="time" data-in="thawat" value="' + esc(s.thawAt || '20:00') + '">') : '') +
      row('Dinner time', s.dinnerAt ? 'A reminder when to start each planned dinner, so it is ready by then.' : 'Off. Set a time to be told when to start each planned dinner.', '<input class="field tm" type="time" data-in="dinnerat" value="' + esc(s.dinnerAt || '') + '">' + (s.dinnerAt ? '<button class="link" data-act="dinneroff">Off</button>' : '')) +
      row('Burners on your stove', 'For the big meal check.', '<div class="krq"><button data-act="burners" data-d="-1" aria-label="Fewer">' + ic('minus') + '</button><b class="mono">' + (s.burners || 4) + '</b><button data-act="burners" data-d="1" aria-label="More">' + ic('plus') + '</button></div>') +
      link('people', 'user', 'People you cook for', n ? n + (n === 1 ? ' person' : ' people') + ': ' + esc(db().people.map(function (p) { return p.name; }).slice(0, 3).join(', ')) : 'Allergies and dislikes, flagged on recipes and the plan.') +
      link('prep', 'list', 'Prep day', 'Cut, cook and marinate the week\'s food in one go.') + '</div>';
  };

  // ---------- the prep day ----------
  U.prepP = function () {
    var pr = PL.prep(S.day(), 7), done = db().prepDone, wk = S.weekStart();
    var html = U.bar('Prep day') + '<div class="scroll" data-key="prep"><p class="hint pad-x">Everything the next 7 days of your plan needs cut, cooked or marinated, food by food, so you do it once. Each says how long it keeps in a sealed container in the fridge.</p>';
    if (!pr.recipes.length) return html + U.empty('cal', 'Nothing planned yet', 'Plan some meals for the coming days and their prep shows up here.', '<button class="btn" data-act="tab" data-v="plan">' + ic('cal') + 'Open the meal plan</button>') + '</div>';
    html += '<div class="chips wrap pad-x prepchips">' + pr.recipes.map(function (x) { return '<button class="chip" data-act="open" data-id="' + x.r.id + '">' + esc(S.dateOf(x.day).toLocaleDateString(undefined, { weekday: 'short' })) + ' · ' + esc(x.r.title) + '</button>'; }).join('') + '</div>';
    if (!pr.tasks.length) return html + U.empty('check', 'Nothing to do ahead', 'These recipes have no chopping, cooked grains or marinades to get ready. Enjoy the free time.') + '</div>';
    var left = pr.tasks.filter(function (t) { return !done[wk + ':' + t.id]; }).length;
    html += '<p class="hint pad-x"><b>' + left + '</b> of ' + pr.tasks.length + ' left.</p><div class="card prep">';
    pr.tasks.forEach(function (t) {
      var on = !!done[wk + ':' + t.id];
      html += '<button class="prepi' + (on ? ' done' : '') + '" data-act="prepchk" data-id="' + esc(t.id) + '"><span class="box">' + ic('check') + '</span><span class="prep-t"><b>' + esc(t.title) + '</b>' +
        t.uses.map(function (u) { return '<small>' + esc(u.what) + ' · ' + esc(u.when) + ' ' + esc(u.r.title) + '</small>'; }).join('') +
        '<small class="keeps">' + ic('clock') + 'Keeps ' + t.keeps + ' day' + (t.keeps === 1 ? '' : 's') + '</small>' +
        (t.late.length ? '<small class="warnc">Do this on the day for ' + esc(t.late.join(', ')) + ': it won\'t keep that long.</small>' : '') +
        (t.tip ? '<small class="tip">' + esc(t.tip) + '</small>' : '') + '</span></button>';
    });
    return html + '</div><div class="pad"></div></div>';
  };

  // ---------- the big meal (on the meal timeline) ----------
  U.bigMeal = function (ids, tl) {
    if (ids.length < 2) return '';
    var g = V().tl.guests || '', cl = PL.clashes(tl, db().set.burners || 4), ahead = ids.map(S.get).filter(Boolean).map(function (r) { return { r: r, t: PL.ahead(r) }; }).filter(function (x) { return x.t; });
    var html = '<div class="card pad-card bigmeal"><div class="srow"><span><b>How many are eating?</b><small>For the grocery list. The times stay the same.</small></span><input class="field num sm" data-in="tlguests" type="number" inputmode="numeric" min="1" max="60" value="' + esc(g) + '" placeholder="—"></div>';
    html += cl.length ? cl.map(function (c) { return '<div class="clash">' + ic(c.kind === 'oven' ? 'flame' : 'pot') + '<p><b>' + esc(c.text) + '</b><small>' + esc(c.fix) + '</small></p></div>'; }).join('')
      : '<p class="hint ok">' + ic('check') + 'No clashes: the oven and the ' + (db().set.burners || 4) + ' burners are enough.</p>';
    if (ahead.length) html += '<div class="lbl"><span>Make ahead</span></div>' + ahead.map(function (x) { return '<p class="hint"><b>' + esc(x.r.title) + '</b>: ' + esc(x.t) + '</p>'; }).join('');
    html += '<button class="btn wide" data-act="tlgroc">' + ic('cart') + 'Add all ' + ids.length + ' to the grocery list' + (+g ? ' for ' + (+g) : '') + '</button></div>';
    return html;
  };

  // ---------- sides that go with a main ----------
  U.sidesCard = function (r) {
    if (!W.isMain(r) || PL.isSide(r)) return '';
    var list = PL.sides(r, 3);
    if (!list.length) return '';
    return '<div class="sides"><div class="lbl"><span>Goes well with</span></div><div class="sidelist">' + list.map(function (x) {
      return '<div class="side"><button class="sidego" data-act="open" data-id="' + x.r.id + '"><span class="thumb sm">' + U.cover(x.r) + '</span><span><b>' + esc(x.r.title) + '</b><small>' + esc(x.why || U.timeText(x.r)) + '</small></span></button>' +
        '<button class="round sm" data-act="tlwith" data-id="' + r.id + '" data-v="' + x.r.id + '" aria-label="Cook together">' + ic('clock') + '</button></div>';
    }).join('') + '</div></div>';
  };

  // ---------- people you cook for ----------
  U.peopleCard = function (r) {
    var w = PL.warn(r);
    if (!w.length) return '';
    return '<div class="card pwarn">' + ic('user') + '<div>' + w.map(function (x) { return '<p class="' + (x.kind === 'allergy' ? 'al' : '') + '">' + esc(PL.warnText(x)) + '</p>'; }).join('') + '</div></div>';
  };
  U.planWarn = function (r) {
    var w = PL.warn(r);
    if (!w.length) return '';
    var names = w.map(function (x) { return x.p.name; }).filter(function (n, i, a) { return a.indexOf(n) === i; });
    return '<small class="pw' + (w.some(function (x) { return x.kind === 'allergy'; }) ? ' al' : '') + '">' + ic('info') + esc(names.join(', ')) + '</small>';
  };
  U.peopleP = function () {
    var ps = db().people;
    var html = U.bar('People you cook for') + '<div class="scroll" data-key="people"><p class="hint pad-x">Add the people you cook for, with their allergies and what they don\'t like. Recipes and the meal plan then tell you when something is in there. It is a reminder only: always read labels for allergies.</p>';
    html += ps.length ? '<div class="card">' + ps.map(function (p) {
      var bits = (p.allergy || []).map(function (a) { var x = D.allergens.filter(function (y) { return y.id === a; })[0]; return x ? x.name : a; });
      return '<button class="srow link-row" data-act="person" data-id="' + p.id + '">' + ic('user') + '<span><b>' + esc(p.name) + '</b><small>' + esc([bits.length ? 'Allergic: ' + bits.join(', ') : '', (p.avoid || []).length ? 'Doesn\'t like: ' + p.avoid.join(', ') : ''].filter(Boolean).join(' · ') || 'Nothing to avoid') + '</small></span>' + ic('next') + '</button>';
    }).join('') + '</div>' : U.empty('user', 'Nobody yet', 'Add someone with an allergy or foods they won\'t eat.');
    return html + '<div class="pad-x"><button class="btn primary wide" data-act="person">' + ic('plus') + 'Add someone</button></div><div class="pad"></div></div>';
  };
  U.personSheet = function (id) {
    var p = id ? db().people.filter(function (x) { return x.id === id; })[0] : null, d = V().pdraft || (V().pdraft = { name: p ? p.name : '', allergy: p ? (p.allergy || []).slice() : [], avoid: p ? (p.avoid || []).join(', ') : '' });
    return '<div class="sh-h"><h2>' + (p ? esc(p.name) : 'Someone you cook for') + '</h2></div><div class="sh-b">' +
      '<label class="fl">Name<input class="field" data-in="pname" value="' + esc(d.name) + '" placeholder="e.g. Sam" autocomplete="off"></label>' +
      '<div class="lbl"><span>Allergic to</span></div><div class="chips wrap">' + D.allergens.map(function (a) { return '<button class="chip' + (d.allergy.indexOf(a.id) >= 0 ? ' on' : '') + '" data-act="pall" data-v="' + a.id + '">' + esc(a.name) + '</button>'; }).join('') + '</div>' +
      '<label class="fl">Doesn\'t like<input class="field" data-in="pavoid" value="' + esc(d.avoid) + '" placeholder="e.g. mushrooms, cilantro, olives" autocomplete="off"></label><p class="hint">Separate them with commas.</p></div>' +
      '<div class="sh-f">' + (p ? '<button class="btn" data-act="pdel" data-id="' + p.id + '">Remove</button>' : '') + '<button class="btn primary wide" data-act="psave2" data-id="' + (p ? p.id : '') + '">Save</button></div>';
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
