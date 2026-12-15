// Hearth & Mise: prices from a Kroger store (Kroger, Ralphs, Fred Meyer, King Soopers, Smith's, Fry's, QFC, Harris
// Teeter and the rest), through Kroger's free public developer service. The owner signs up at developer.kroger.com
// and pastes the two codes into Settings. Requests go one at a time through the phone (Native.api), or the
// browser's fetch for testing. Nothing here buys or sends anything but searches.
(function (HM) {
  'use strict';
  var KR = HM.KR = {}, P = HM.P, S = HM.S, K = HM.K;
  var db = function () { return HM.db; };
  var BASE = 'https://api.kroger.com/v1/';
  var token = null, tokenUntil = 0;

  KR.ready = function () { var s = db().set; return !!(s.krId && s.krSecret); };
  KR.hasStore = function () { return KR.ready() && !!db().set.krLoc; };
  KR.forget = function () { token = null; tokenUntil = 0; };

  // ---------- one request at a time ----------
  var queue = [], busy = null;
  // How a request leaves: set by app.js (the phone or fetch); tests put their own here.
  KR.send = null;
  KR.req = function (o, done) {
    queue.push({ o: o, done: done });
    pump();
  };
  function pump() {
    if (busy || !queue.length) return;
    busy = queue.shift();
    var mine = busy;
    var t = setTimeout(function () { if (busy === mine) KR.answer({ ok: false, code: 0, why: 'timeout' }); }, 30000);
    mine.t = t;
    if (!KR.send) return KR.answer({ ok: false, why: 'offline' });
    KR.send(mine.o);
  }
  // The answer for the request in flight: { ok, code, text }.
  KR.answer = function (res) {
    var b = busy;
    if (!b) return;
    clearTimeout(b.t);
    busy = null;
    var data = null;
    try { data = res && res.text ? JSON.parse(res.text) : null; } catch (e) { }
    try { b.done(res && res.ok && res.code < 300, data, res || {}); } catch (e) { if (typeof console !== 'undefined') console.error(e); }
    pump();
  };

  function b64(s) { return typeof btoa === 'function' ? btoa(s) : Buffer.from(s).toString('base64'); }
  function enc(s) { return encodeURIComponent(s); }

  // ---------- sign in (the app's own codes, not your Kroger account) ----------
  KR.auth = function (done) {
    if (token && Date.now() < tokenUntil) return done(true);
    var s = db().set;
    if (!KR.ready()) return done(false, 'codes');
    KR.req({ method: 'POST', url: BASE + 'connect/oauth2/token', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Authorization': 'Basic ' + b64(s.krId.trim() + ':' + s.krSecret.trim()) },
      body: 'grant_type=client_credentials&scope=product.compact' }, function (ok, data, res) {
      if (!ok || !data || !data.access_token) return done(false, res.code === 400 || res.code === 401 ? 'badcodes' : res.why === 'offline' ? 'offline' : 'down');
      token = data.access_token;
      tokenUntil = Date.now() + Math.max(60, (data.expires_in || 1800) - 60) * 1000;
      done(true);
    });
  };
  function get(path, done) {
    KR.auth(function (ok, why) {
      if (!ok) return done(false, null, why);
      KR.req({ method: 'GET', url: BASE + path, headers: { 'Accept': 'application/json', 'Authorization': 'Bearer ' + token } }, function (ok2, data, res) {
        if (res.code === 401) KR.forget();
        done(ok2, data, ok2 ? '' : res.code === 401 ? 'badcodes' : res.why === 'offline' ? 'offline' : 'down');
      });
    });
  }
  KR.why = function (why) {
    return { codes: 'Add your two Kroger codes first.', badcodes: 'Kroger did not accept those codes. Check the Client ID and Client Secret.', offline: 'The phone is offline.', down: 'Kroger did not answer. Try again in a minute.', timeout: 'Kroger took too long to answer.' }[why] || 'Something went wrong talking to Kroger.';
  };

  // ---------- stores near a zip code ----------
  KR.stores = function (zip, done) {
    get('locations?filter.zipCode.near=' + enc(String(zip).trim()) + '&filter.limit=12', function (ok, data, why) {
      if (!ok) return done(null, why);
      done(((data && data.data) || []).map(function (l) {
        var a = l.address || {};
        return { id: l.locationId, name: l.name || l.chain || 'Kroger', chain: l.chain || '', addr: [a.addressLine1, a.city].filter(Boolean).join(', ') };
      }));
    });
  };

  // ---------- products ----------
  // What to search for: the ingredient without the counting words.
  KR.term = function (item) {
    var l = P.line(String(item || '')), base = l.q != null && l.item ? l.item : item;
    return P.key(base).split(' ').filter(function (w) { return ['clove', 'cloves', 'sprig', 'sprigs', 'leaf', 'leaves', 'bunch', 'head', 'stalk', 'stalks', 'piece', 'pieces', 'fillet', 'fillets', 'large', 'small', 'medium'].indexOf(w) < 0; }).join(' ') || P.key(base);
  };
  // A product from Kroger's answer, made plain: its name, size, regular and sale price.
  KR.product = function (p) {
    var it = (p.items || [])[0] || {}, pr = it.price || {}, size = String(it.size || '').trim();
    var weight = /weight/i.test(it.soldBy || '');
    return { id: p.productId, name: p.description || '', brand: p.brand || '', size: weight ? '1 lb' : size, regular: +pr.regular || 0, promo: +pr.promo || 0, weight: weight };
  };
  // "16 oz", "1 gal", "12 ct", "0.5 gal", "1 dozen", "1 each" as an amount the price book understands.
  KR.amount = function (size) {
    var s = String(size || '').toLowerCase().replace(/,/g, '');
    var m = s.match(/(\d+(?:\.\d+)?)\s*(fl\.? ?oz|oz|lbs?|ct|count|pk|pack|gal|qt|pt|l|ml|g|kg|each|ea|dozen|doz|bunch)\b/);
    if (!m) return /each|ea\b/.test(s) ? '1' : '';
    var v = +m[1], u = m[2];
    if (/^(ct|count|pk|pack|each|ea)$/.test(u)) return String(v);
    if (/^doz/.test(u)) return String(v * 12);
    if (/^fl/.test(u)) return v + ' fl oz';
    if (/^lb/.test(u)) return v + ' lb';
    if (u === 'gal') return v + ' gallon';
    if (u === 'qt') return v + ' quart';
    if (u === 'pt') return v + ' pint';
    if (u === 'bunch') return v + ' bunch';
    return v + ' ' + u;
  };
  // How well a product's name fits the ingredient, 0 to about 1.
  var AWAY = ['seasoning', 'sauce', 'dressing', 'flavored', 'flavoured', 'snack', 'chips', 'mix', 'candy', 'drink', 'soda', 'bar', 'bars', 'cereal', 'baby', 'pet', 'dog', 'cat', 'spray', 'soap', 'cleaner', 'frozen meal', 'kit'];
  KR.fit = function (item, p) {
    var want = KR.term(item).split(' ').filter(Boolean), name = ' ' + String(p.name || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ') + ' ';
    if (!want.length) return 0;
    var hit = 0;
    want.forEach(function (w) {
      var stem = w.length > 4 ? w.slice(0, w.length - 1) : w;
      if (name.indexOf(' ' + w) >= 0 || name.indexOf(' ' + stem) >= 0) hit++;
    });
    var score = hit / want.length;
    var words = name.trim().split(/\s+/).length;
    score -= Math.max(0, words - want.length - 2) * 0.03;
    AWAY.forEach(function (a) { if (name.indexOf(' ' + a + ' ') >= 0 && want.join(' ').indexOf(a) < 0) score -= 0.35; });
    if (!p.regular && !p.promo) score -= 0.5;
    if (/^kroger|simple truth|private selection/i.test(p.brand || '')) score += 0.04;
    return score;
  };
  KR.search = function (item, done) {
    var s = db().set;
    get('products?filter.term=' + enc(KR.term(item)) + '&filter.locationId=' + enc(s.krLoc) + '&filter.limit=12', function (ok, data, why) {
      if (!ok) return done(null, why);
      var list = ((data && data.data) || []).map(KR.product).filter(function (p) { return p.regular || p.promo; });
      list.forEach(function (p) { p.fit = KR.fit(item, p); });
      list.sort(function (a, b) { return b.fit - a.fit || a.regular - b.regular; });
      done(list.slice(0, 6));
    });
  };
  KR.priceOf = function (p) { return db().set.krSale && p.promo && p.promo < p.regular ? p.promo : (p.regular || p.promo); };

  // ---------- looking up many at once ----------
  // names: ingredients to look up. Calls step() after each, done() at the end. Returns a run you can stop.
  KR.lookup = function (names, step, done) {
    var run = { items: names.map(function (n) { return { name: n, key: P.key(n), list: null, pick: -1, why: '' }; }), n: 0, stopped: false, why: '' };
    var k = 0;
    (function next() {
      if (run.stopped) return;
      if (k >= run.items.length) { run.done = true; return done && done(run); }
      var x = run.items[k++];
      KR.search(x.name, function (list, why) {
        run.n++;
        if (!list) {
          x.why = why || 'down';
          if (why === 'badcodes' || why === 'codes' || why === 'offline') { run.why = why; run.done = true; step && step(run); return done && done(run); }
        } else {
          x.list = list;
          x.pick = list.length && list[0].fit >= 0.5 ? 0 : -1;
        }
        step && step(run);
        next();
      });
    })();
    return run;
  };
  // Save what was picked: each becomes that ingredient's price, marked as from Kroger.
  KR.save = function (run) {
    var n = 0;
    run.items.forEach(function (x) {
      if (x.pick < 0 || !x.list || !x.list[x.pick]) return;
      var p = x.list[x.pick], amt = KR.amount(p.size) || '1';
      var e = K.priceSet(x.name, KR.priceOf(p).toFixed(2), amt);
      if (e) { e.from = 'Kroger'; e.what = p.name; e.sale = !!(db().set.krSale && p.promo && p.promo < p.regular); n++; }
    });
    S.changed();
    return n;
  };
  // Ingredients of a recipe that need a price (staples skipped).
  KR.needs = function (r, all) {
    var seen = {}, out = [];
    r.ings.forEach(function (i) {
      if (i.group != null || !i.item || i.q == null) return;
      var k = P.key(i.item);
      if (!k || seen[k] || S.isStaple(k)) return;
      seen[k] = 1;
      if (all || !K.priceOf(i.item)) out.push(i.item);
    });
    return out;
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
