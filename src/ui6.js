// Hearth & Mise: shopping screens. Shopping trip mode, reading a receipt, what you spend, and watching a price.
(function (HM) {
  'use strict';
  var U = HM.UI, SH = HM.SH, K = HM.K, KR = HM.KR, P = HM.P, S = HM.S, W = HM.W, A = HM.Art, esc = P.esc, ic = A.icon;
  var V = function () { return HM.V; };
  var db = function () { return HM.db; };
  var money = function (v) { return esc(K.money(v)); };

  // ---------- shopping trip ----------
  U.trip = function () {
    var t = SH.trip(), b = W.budget(), kr = KR.hasStore() && db().set.gsort === 'kr', groups = kr ? U.krGroups('') : S.grocAisles('');
    var html = U.bar('Shopping') + '<div class="scroll trip" data-key="trip">' +
      '<div class="card triptop"><div><small>In the cart</small><b class="mono">' + money(t.got) + '</b><i>' + t.gotN + ' thing' + (t.gotN === 1 ? '' : 's') + '</i></div>' +
      '<div><small>Still to get</small><b class="mono">' + money(t.left) + '</b><i>' + t.leftN + ' left</i></div>' +
      (b ? '<div><small>This week</small><b class="mono' + (SH.weekSpent() + t.got > b ? ' over' : '') + '">' + money(SH.weekSpent() + t.got) + '</b><i>of ' + money(b) + '</i></div>' : '') + '</div>' +
      (t.priced < db().groc.length ? '<p class="hint pad-x">Totals count the ' + t.priced + ' of ' + db().groc.length + ' things with a price.</p>' : '');
    if (!t.leftN) html += '<div class="tripdone">' + ic('check') + '<b>Everything is in the cart</b></div>';
    groups.forEach(function (g) {
      var left = g.items.filter(function (it) { return !it.chk; }), got = g.items.filter(function (it) { return it.chk; });
      if (!left.length && !got.length) return;
      html += '<section class="aisle"><div class="lbl"><span>' + esc(g.aisle) + '</span></div>';
      left.concat(got).forEach(function (it) {
        var amt = S.grocText(it), c = W.grocCost(it);
        html += '<div class="gi tripi' + (it.chk ? ' done' : '') + '" data-act="gchk" data-id="' + it.id + '"><span class="box">' + ic('check') + '</span><span class="gi-t">' +
          (amt ? '<b class="mono q">' + esc(amt) + '</b> ' : '') + '<span>' + esc(it.name) + '</span><s class="strike"></s></span>' + (c ? '<b class="mono tp">' + money(c.cost) + '</b>' : '') + '</div>';
      });
      html += '</section>';
    });
    return html + '<div class="pad tall"></div></div><div class="dock"><button class="btn primary wide big" data-act="tripend">' + ic('check') + 'Done shopping</button></div>';
  };
  U.tripEnd = function () {
    var t = SH.trip();
    return '<div class="sh-h"><h2>Done shopping</h2></div><div class="sh-b"><p class="hint">' + t.gotN + ' thing' + (t.gotN === 1 ? ' is' : 's are') + ' in your pantry now. What did you pay? It goes in your spending. Leave it empty to skip.</p>' +
      '<label class="fl">Paid (' + esc(K.cur()) + ')<input class="field num" data-f="paid" type="number" inputmode="decimal" step="0.01" value="' + (t.got ? t.got.toFixed(2) : '') + '" placeholder="e.g. 54.20"></label>' +
      '<label class="trow"><span>Take what you got off the list</span>' + U.toggle(V().tripClear !== false, 'tripclr') + '</label>' +
      '<button class="btn wide" data-act="receipt">' + ic('camera') + 'Scan the receipt instead</button></div>' +
      '<div class="sh-f"><button class="btn primary wide" data-act="tripsave">Save</button></div>';
  };

  // ---------- reading a receipt ----------
  U.receipt = function () {
    var r = V().rcpt, o = V().rcptOpt || {};
    var html = U.bar('Your receipt') + '<div class="scroll" data-key="receipt">';
    if (!r) {
      return html + '<p class="hint pad-x">Take a photo of your receipt, flat and in good light. The phone reads its words; nothing leaves your phone.</p>' +
        '<div class="pad-x"><button class="btn primary wide" data-act="rcam">' + ic('camera') + 'Take a photo of the receipt</button></div>' +
        U.lbl('Or paste its words') + '<div class="pad-x"><textarea class="field" data-f="rtext" rows="8" placeholder="KRO LG WHITE EGGS  2.99 B&#10;BANANAS  1.12 F&#10;BALANCE DUE  4.11"></textarea><button class="btn wide" data-act="rread">' + ic('text') + 'Read these words</button></div><div class="pad"></div></div>';
    }
    var on = r.items.filter(function (x) { return x.on && x.food; }).length, total = o.total != null ? o.total : r.total;
    html += '<p class="hint pad-x">Found ' + r.items.length + ' line' + (r.items.length === 1 ? '' : 's') + ' with a price' + (on ? ', ' + on + ' matched to your foods' : '') + '. Tap a line to pick the food it is, or leave it out.</p>' +
      '<div class="card rcpt">' + (r.items.length ? r.items.map(function (x, i) {
        return '<button class="rline' + (x.on && x.food ? '' : ' off') + '" data-act="rpick" data-i="' + i + '"><span class="box">' + ic('check') + '</span><span><b>' + esc(x.food || 'Not matched') + '</b><small class="mono">' + esc(x.line) + '</small></span><b class="mono">' + money(x.price) + '</b></button>';
      }).join('') : '<p class="hint">No prices found. Try a sharper photo, or paste the words.</p>') + '</div>' +
      U.lbl('Save') + '<div class="card pad-card">' +
      '<label class="trow"><span>Update my prices</span>' + U.toggle(o.prices !== false, 'ropt', ' data-k="prices"') + '</label>' +
      '<label class="trow"><span>Put them in the pantry</span>' + U.toggle(o.pantry !== false, 'ropt', ' data-k="pantry"') + '</label>' +
      '<label class="trow"><span>Check them off the grocery list</span>' + U.toggle(o.check !== false, 'ropt', ' data-k="check"') + '</label>' +
      '<label class="trow"><span>Add to my spending</span>' + U.toggle(o.spend !== false, 'ropt', ' data-k="spend"') + '</label>' +
      (o.spend !== false ? '<label class="fl">Total paid (' + esc(K.cur()) + ')<input class="field num" data-in="rtotal" type="number" inputmode="decimal" step="0.01" value="' + (total ? (+total).toFixed(2) : '') + '"></label>' : '') + '</div>' +
      '<div class="pad tall"></div></div><div class="dock"><button class="btn primary wide big" data-act="rsave">' + ic('check') + 'Save</button></div>';
    return html;
  };
  U.rpickSheet = function (i) {
    var r = V().rcpt, x = r && r.items[i];
    if (!x) return '';
    var foods = SH.foods(), w = SH.words(x.line);
    foods.sort(function (a, b) { return SH.score(w, b) - SH.score(w, a) || a.localeCompare(b); });
    return '<div class="sh-h"><h2>Which food?</h2></div><div class="sh-b"><p class="hint mono">' + esc(x.line) + ' · ' + money(x.price) + '</p>' +
      '<button class="srow" data-act="rset" data-i="' + i + '" data-v=""><span><b>Leave it out</b><small>Not food, or not one of yours</small></span></button>' +
      foods.slice(0, 40).map(function (f) { return '<button class="srow' + (f === x.food ? ' on' : '') + '" data-act="rset" data-i="' + i + '" data-v="' + esc(f) + '"><span><b>' + esc(f) + '</b></span>' + (f === x.food ? ic('check') : '') + '</button>'; }).join('') + '</div>';
  };

  // ---------- what you spend ----------
  SH.weekSpent = function () { var a = S.weekStart(); return S.spendIn(a, S.addDays(a, 7)); };
  U.spendP = function () {
    var b = W.budget(), weeks = SH.weeks(8), top = Math.max(b || 0, 1), list = db().spend.slice().reverse();
    weeks.forEach(function (w) { if (w.total > top) top = w.total; });
    var html = U.bar('Spending') + '<div class="scroll" data-key="spend"><p class="hint pad-x">What you paid for food: from receipts, from Done shopping, or typed in. It stays on your phone.</p>' +
      '<div class="card costtop spendtop"><div><small>This week</small><b class="mono' + (b && SH.weekSpent() > b ? ' over' : '') + '">' + money(SH.weekSpent()) + '</b>' + (b ? '<i>of ' + money(b) + '</i>' : '') + '</div><div><small>This month</small><b class="mono">' + money(SH.month()) + '</b></div></div>' +
      U.lbl('The last 8 weeks') + '<div class="card spendbars">' + weeks.map(function (w) {
        var d = S.dateOf(w.start);
        return '<div class="sb"><i style="height:' + Math.round(w.total / top * 100) + '%"' + (b && w.total > b ? ' class="over"' : '') + '></i><small>' + (d.getMonth() + 1) + '/' + d.getDate() + '</small></div>';
      }).join('') + (b ? '<span class="sbline" style="bottom:calc(' + Math.round(b / top * 100) + '% * .8 + 22px)"></span>' : '') + '</div>' +
      '<div class="pad-x"><button class="btn wide" data-act="spendadd">' + ic('plus') + 'Add what I paid</button><button class="btn wide" data-act="receipt">' + ic('camera') + 'Scan a receipt</button></div>' +
      (list.length ? U.lbl('Every shop') + '<div class="card">' + list.slice(0, 60).map(function (e) {
        return '<div class="srow"><span><b class="mono">' + money(e.total) + '</b><small>' + esc(e.day === S.day() ? 'Today' : S.dateOf(e.day).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })) + ' · ' + esc({ receipt: 'Receipt', trip: 'Done shopping', typed: 'Typed in' }[e.from] || '') + (e.n ? ', ' + e.n + ' thing' + (e.n === 1 ? '' : 's') : '') + (e.note ? ' · ' + esc(e.note) : '') + '</small></span><button class="round ghost" data-act="spenddel" data-id="' + e.id + '" aria-label="Remove">' + ic('trash') + '</button></div>';
      }).join('') + '</div>' : U.empty('cart', 'Nothing yet', 'When you finish shopping or scan a receipt, what you paid shows here.')) + '<div class="pad"></div></div>';
    return html;
  };
  U.spendSheet = function () {
    return '<div class="sh-h"><h2>Add what I paid</h2></div><div class="sh-b">' +
      '<label class="fl">Paid (' + esc(K.cur()) + ')<input class="field num" data-f="spamt" type="number" inputmode="decimal" step="0.01" placeholder="e.g. 54.20"></label>' +
      '<label class="fl">Day<input class="field" data-f="spday" type="date" value="' + S.day() + '"></label>' +
      '<label class="fl">Note<input class="field" data-f="spnote" placeholder="e.g. Kroger, farmers market"></label></div>' +
      '<div class="sh-f"><button class="btn primary wide" data-act="spendsave">Save</button></div>';
  };

  // ---------- watching a price ----------
  U.watchRow = function (name) {
    if (!KR.hasStore()) return '';
    var on = SH.watching(name), pick = KR.cartPick(name);
    return '<label class="trow watchrow"><span>' + ic('bell') + '<span><b>Tell me when it\'s on sale</b><small>' + (pick ? 'Checked once a day at ' + esc(db().set.krLocName.split(',')[0]) + ', even with the app closed.' : 'Needs a Kroger product first: get its price from Kroger.') + '</small></span></span>' +
      U.toggle(on, 'watch', ' data-v="' + esc(name) + '"') + '</label>';
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
