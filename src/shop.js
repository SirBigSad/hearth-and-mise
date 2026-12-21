// Hearth & Mise: shopping. Reading a receipt into prices, the pantry and spending; a shopping trip's running total;
// prices you watch for a sale. No screens here (those are in ui6.js), so the checks can run it in node.
(function (HM) {
  'use strict';
  var SH = HM.SH = {}, P = HM.P, S = HM.S, K = HM.K;
  var db = function () { return HM.db; };

  // ---------- reading a receipt ----------
  // Shop receipts shorten words to fit. These turn the common ones back into food words.
  var ABBR = {
    lg: 'large', lrg: 'large', sm: 'small', med: 'medium', grnd: 'ground', gr: 'ground', chkn: 'chicken', chk: 'chicken', chick: 'chicken', bf: 'beef', bnls: 'boneless', bnl: 'boneless',
    sknls: 'skinless', brst: 'breast', brsts: 'breast', thgh: 'thigh', thghs: 'thigh', thi: 'thigh', drmstk: 'drumstick', org: 'organic', wht: 'white', brwn: 'brown', brn: 'brown', sug: 'sugar', sgr: 'sugar',
    flr: 'flour', ap: 'all-purpose', btr: 'butter', bttr: 'butter', unslt: 'unsalted', uns: 'unsalted', slt: 'salted', chs: 'cheese', chse: 'cheese', shrd: 'shredded', shred: 'shredded', chdr: 'cheddar', ched: 'cheddar',
    mlk: 'milk', yel: 'yellow', ylw: 'yellow', grn: 'green', pepr: 'pepper', ppr: 'pepper', pep: 'pepper', tom: 'tomato', toms: 'tomato', tomat: 'tomato', pot: 'potato', pots: 'potato', potat: 'potato', ban: 'banana', bana: 'banana',
    lmn: 'lemon', lem: 'lemon', lim: 'lime', grlc: 'garlic', garl: 'garlic', olv: 'olive', veg: 'vegetable', vegtbl: 'vegetable', crm: 'cream', hvy: 'heavy', yog: 'yogurt', ygrt: 'yogurt', brd: 'bread',
    tort: 'tortilla', torts: 'tortilla', stk: 'stock', brth: 'broth', spag: 'spaghetti', parm: 'parmesan', mozz: 'mozzarella', moz: 'mozzarella', molas: 'molasses', van: 'vanilla', vnla: 'vanilla', ext: 'extract', extr: 'extract',
    cinn: 'cinnamon', cin: 'cinnamon', brcli: 'broccoli', broc: 'broccoli', brocc: 'broccoli', crts: 'carrot', carr: 'carrot', crt: 'carrot', celry: 'celery', cel: 'celery', spnch: 'spinach', spin: 'spinach',
    lett: 'lettuce', ltc: 'lettuce', avoc: 'avocado', avo: 'avocado', appl: 'apple', aple: 'apple', straw: 'strawberry', strwb: 'strawberry', blueb: 'blueberry', blub: 'blueberry', hny: 'honey', pnt: 'peanut',
    onin: 'onion', onn: 'onion', mush: 'mushroom', mshrm: 'mushroom', cuc: 'cucumber', cuke: 'cucumber', zucc: 'zucchini', cilan: 'cilantro', cil: 'cilantro', pars: 'parsley', bsl: 'basil', thym: 'thyme', rsmry: 'rosemary',
    sausg: 'sausage', saus: 'sausage', bcn: 'bacon', hm: 'ham', trky: 'turkey', tky: 'turkey', prk: 'pork', chp: 'chop', chps: 'chop', slmn: 'salmon', shrmp: 'shrimp', tuna: 'tuna',
    ckd: 'cooked', frz: 'frozen', frzn: 'frozen', cn: 'canned', crshd: 'crushed', dcd: 'diced', sce: 'sauce', sauc: 'sauce', ktchp: 'ketchup', mstrd: 'mustard', mayo: 'mayonnaise', vngr: 'vinegar', vin: 'vinegar',
    pwdr: 'powder', pwd: 'powder', bkg: 'baking', bak: 'baking', sda: 'soda', yst: 'yeast', choc: 'chocolate', choco: 'chocolate', chips: 'chips', crnstch: 'cornstarch', oats: 'oats', rce: 'rice', ndl: 'noodle', ndls: 'noodle',
    pnko: 'panko', bread: 'bread', crmbs: 'crumbs', egg: 'egg', eggs: 'egg', dz: 'dozen', doz: 'dozen'
  };
  // Words on a receipt line that are store names or brands, not the food.
  var BRAND = ['kro', 'krog', 'kroger', 'kr', 'ps', 'private', 'sel', 'selection', 'st', 'simple', 'truth', 'hm', 'heritage', 'farm', 'cb', 'comforts', 'ss', 'smart', 'way', 'gv', 'great', 'value', 'ks', 'kirkland', 'mkt', 'market'];
  var NOT_FOOD = /\b(sub\s*total|subtotal|total|tax|balance|change|cash|visa|master ?card|mc|amex|debit|credit|tend|tender|savings|you saved|saved|points|fuel|coupon|card|acct|account|ref|auth|approval|items? sold|thank|store|cashier|register|trans|receipt|ebt|snap|bottle dep)\b/i;
  SH.words = function (text) {
    return String(text || '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean).map(function (w) { return ABBR[w] || w; })
      .filter(function (w) { return BRAND.indexOf(w) < 0 && w.length > 1; });
  };
  var stem = function (w) { w = P.singular(w); return w.length > 5 ? w.slice(0, 5) : w; };
  // How well a receipt line's words name a food (0 to 1): every word of the food has to be there.
  SH.score = function (lineWords, food) {
    var want = P.key(food).split(' ').filter(function (w) { return w.length > 1; });
    if (!want.length) return 0;
    var have = lineWords.map(stem), hit = 0;
    want.forEach(function (w) { if (have.indexOf(stem(w)) >= 0) hit++; });
    return hit / want.length;
  };
  // The foods a receipt can name: the grocery list, your prices and your pantry.
  SH.foods = function () {
    var seen = {}, out = [];
    var add = function (name) { var k = P.key(name); if (!k || seen[k]) return; seen[k] = 1; out.push(name); };
    db().groc.forEach(function (g) { add(g.name); });
    K.priceList().forEach(function (x) { add(x.name); });
    Object.keys(db().prices).forEach(function (k) { add(k); });
    db().pantry.forEach(function (p) { if (!p.always) add(p.name); });
    return out;
  };
  SH.match = function (line, foods) {
    var w = SH.words(line), best = '', bs = 0, bl = 0;
    (foods || SH.foods()).forEach(function (f) {
      var sc = SH.score(w, f), len = P.key(f).split(' ').length;
      if (sc >= 1 && (len > bl || (len === bl && sc > bs))) { best = f; bs = sc; bl = len; }
    });
    return best;
  };
  // A receipt's words (from the phone's text reader) as { items: [{ line, words, price, food }], total }.
  SH.readReceipt = function (text, foods) {
    foods = foods || SH.foods();
    var items = [], total = 0, lines = String(text || '').split(/\r?\n/);
    lines.forEach(function (raw) {
      var line = raw.replace(/\s+/g, ' ').trim();
      if (!line) return;
      var m = line.match(/^(.*?)\s*(-)?\$?\s?(\d{1,4}[.,]\d{2})\s*(-)?\s*[A-Z*]{0,2}\s*$/);
      if (!m) return;
      var label = m[1].trim(), price = +m[3].replace(',', '.'), neg = !!(m[2] || m[4]);
      if (/\b(balance|total)\b/i.test(label) && !/sub\s*total|subtotal|saved|savings/i.test(label)) { total = price; return; }
      if (neg || /^(sc|kc|cpn|mfr|disc)\b/i.test(label)) { if (items.length) items[items.length - 1].price = Math.max(0, Math.round((items[items.length - 1].price - price) * 100) / 100); return; }
      if (NOT_FOOD.test(label) || /@/.test(label)) return;
      label = label.replace(/^\d{3,}\s*/, '').replace(/\s+\d{4,}$/, '').trim();
      if (!/[a-z]{2}/i.test(label) || price <= 0) return;
      var food = SH.match(label, foods);
      items.push({ line: label, words: SH.words(label).join(' '), price: price, food: food, on: !!food });
    });
    if (!total) total = Math.round(items.reduce(function (t, x) { return t + x.price; }, 0) * 100) / 100;
    return { items: items, total: total, sum: Math.round(items.reduce(function (t, x) { return t + x.price; }, 0) * 100) / 100 };
  };
  // Save what was read: prices, the pantry, checks on the list, and the shop in spending. o: { prices, pantry, check, spend, total }.
  SH.saveReceipt = function (r, o) {
    var out = { prices: 0, pantry: 0, checked: 0, spent: 0 };
    r.items.forEach(function (x) {
      if (!x.on || !x.food) return;
      if (o.prices) {
        var old = K.priceOf(x.food), amt = old && old.text ? old.text : '1';
        var e = K.priceSet(x.food, x.price.toFixed(2), amt);
        if (e) { e.from = 'Receipt'; e.sale = false; out.prices++; }
      }
      var key = P.key(x.food), g = db().groc.filter(function (it) { return it.key === key; })[0];
      if (o.check && g && !g.chk) { g.chk = true; out.checked++; }
      if (o.pantry && S.bought(g || { name: x.food, key: key }, true)) out.pantry++;
    });
    if (o.spend && +o.total > 0) { S.spendAdd(o.total, { from: 'receipt', n: r.items.length }); out.spent = +o.total; }
    S.changed();
    return out;
  };

  // ---------- a shopping trip ----------
  // In the cart (checked) and still to get, from your prices.
  SH.trip = function () {
    var t = { got: 0, gotN: 0, left: 0, leftN: 0, priced: 0 };
    db().groc.forEach(function (g) {
      var c = HM.W.grocCost(g);
      if (g.chk) { t.gotN++; if (c) t.got += c.cost; } else { t.leftN++; if (c) t.left += c.cost; }
      if (c) t.priced++;
    });
    return t;
  };
  // Done shopping: what was checked goes to the pantry (already, as it was checked), the shop to spending, the checked off the list.
  SH.endTrip = function (paid, clear) {
    var n = db().groc.filter(function (g) { return g.chk; }).length;
    if (+paid > 0) S.spendAdd(paid, { from: 'trip', n: n });
    if (clear) db().groc = db().groc.filter(function (g) { return !g.chk; });
    S.changed();
    return n;
  };

  // ---------- spending ----------
  // The last n weeks, oldest first: [{ start, total }].
  SH.weeks = function (n) {
    var out = [], start = S.weekStart();
    for (var k = n - 1; k >= 0; k--) { var a = S.addDays(start, -7 * k); out.push({ start: a, total: S.spendIn(a, S.addDays(a, 7)) }); }
    return out;
  };
  SH.month = function () { var d = S.day(), a = d.slice(0, 8) + '01', m = +d.slice(5, 7), y = +d.slice(0, 4), b = (m === 12 ? (y + 1) + '-01' : y + '-' + ('0' + (m + 1)).slice(-2)) + '-01'; return S.spendIn(a, b); };

  // ---------- prices you watch ----------
  SH.watching = function (name) { return db().set.watch.indexOf(P.key(name)) >= 0; };
  SH.watch = function (name, on) {
    var k = P.key(name), w = db().set.watch, i = w.indexOf(k);
    if (on && i < 0) w.push(k);
    if (!on && i >= 0) w.splice(i, 1);
    S.changed();
    return on;
  };
  // What the phone checks once a day while the app is closed: your codes, store and each watched food's product.
  SH.watchPlan = function () {
    var s = db().set, KR = HM.KR;
    if (!KR || !KR.hasStore() || !s.watch.length) return null;
    var names = {};
    db().groc.forEach(function (g) { names[g.key] = g.name; });
    K.priceList().forEach(function (x) { names[x.key] = x.name; });
    var items = s.watch.map(function (k) { var n = names[k] || k, p = KR.cartPick(n); return p ? { name: n, upc: p.upc, what: p.what } : null; }).filter(Boolean);
    return items.length ? { id: s.krId, secret: s.krSecret, loc: s.krLoc, store: s.krLocName, items: items } : null;
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
