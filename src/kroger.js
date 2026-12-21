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
    return { codes: 'Add your two Kroger codes first.', badcodes: 'Kroger did not accept those codes. Check the Client ID and Client Secret.', offline: 'The phone is offline.', signin: 'Sign in to your Kroger account first.', cartoff: 'Kroger did not let these codes use the cart. In developer.kroger.com, add the Cart API to your app.', down: 'Kroger did not answer. Try again in a minute.', timeout: 'Kroger took too long to answer.' }[why] || 'Something went wrong talking to Kroger.';
  };

  // ---------- your own Kroger account, for the cart ----------
  // Adding to a cart needs you to sign in to Kroger once (in a window inside the app). Kroger sends the app back to
  // REDIRECT with a one-time code, which becomes a token kept on the phone (set.krRefresh, left out of backups).
  KR.REDIRECT = 'http://localhost/hearth-kroger';
  var userToken = null, userUntil = 0;
  KR.signedIn = function () { return !!db().set.krRefresh; };
  KR.signInUrl = function (state) {
    return BASE + 'connect/oauth2/authorize?scope=' + enc('cart.basic:write product.compact') + '&response_type=code&client_id=' + enc(db().set.krId.trim()) +
      '&redirect_uri=' + enc(KR.REDIRECT) + '&state=' + enc(state || '');
  };
  // The code from the address Kroger sent back: { code, state, error }.
  KR.codeFrom = function (url) {
    var q = {}, m = String(url || '').split('?')[1] || '';
    m.split('#')[0].split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) q[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); });
    return { code: q.code || '', state: q.state || '', error: q.error || '' };
  };
  function userTokenFrom(body, done) {
    var s = db().set;
    KR.req({ method: 'POST', url: BASE + 'connect/oauth2/token', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Authorization': 'Basic ' + b64(s.krId.trim() + ':' + s.krSecret.trim()) }, body: body }, function (ok, data, res) {
      if (!ok || !data || !data.access_token) {
        if (res.code === 400 || res.code === 401) { s.krRefresh = ''; userToken = null; S.changed(); return done(false, 'signin'); }
        return done(false, res.why === 'offline' ? 'offline' : 'down');
      }
      userToken = data.access_token;
      userUntil = Date.now() + Math.max(60, (data.expires_in || 1800) - 60) * 1000;
      if (data.refresh_token) s.krRefresh = data.refresh_token;
      S.changed();
      done(true);
    });
  }
  KR.gotCode = function (code, done) {
    if (!code) return done(false, 'signin');
    userTokenFrom('grant_type=authorization_code&code=' + enc(code) + '&redirect_uri=' + enc(KR.REDIRECT), done);
  };
  KR.userAuth = function (done) {
    if (userToken && Date.now() < userUntil) return done(true);
    if (!KR.ready()) return done(false, 'codes');
    if (!db().set.krRefresh) return done(false, 'signin');
    userTokenFrom('grant_type=refresh_token&refresh_token=' + enc(db().set.krRefresh), done);
  };
  KR.signOut = function () { db().set.krRefresh = ''; userToken = null; userUntil = 0; S.changed(); };
  // Put products in your Kroger cart: items [{ upc, quantity }]. done(ok, why).
  KR.cartAdd = function (items, done) {
    if (!items.length) return done(true);
    KR.userAuth(function (ok, why) {
      if (!ok) return done(false, why);
      KR.req({ method: 'PUT', url: BASE + 'cart/add', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': 'Bearer ' + userToken },
        body: JSON.stringify({ items: items.map(function (x) { return { upc: String(x.upc), quantity: Math.max(1, Math.round(x.quantity || 1)) }; }) }) }, function (ok2, data, res) {
        if (res.code === 401) { userToken = null; return done(false, 'signin'); }
        done(!!ok2 || res.code === 204, ok2 || res.code === 204 ? '' : res.why === 'offline' ? 'offline' : res.code === 403 ? 'cartoff' : 'down');
      });
    });
  };
  // The product for a grocery item: its Kroger price's product, or its Kroger page. { upc, what } or null.
  KR.cartPick = function (name) {
    var e = K.priceOf(name);
    if (e && e.from === 'Kroger' && e.kid && /^\d{6,14}$/.test(e.kid) && !KR.doubt(name)) return { upc: e.kid, what: e.what || '' };
    var x = links()[P.key(name)];
    if (x && x.id && /^\d{6,14}$/.test(String(x.id)) && !KR.doubtLink(name)) return { upc: String(x.id), what: x.what || '' };
    return null;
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
  // What to search for: the food itself, without amounts, counting words or how it is cut or how ripe.
  // "zest of 1 orange" is an orange, "very fresh bananas" are bananas, "ground cloves" stay cloves.
  var SOFT = ['very', 'fresh', 'freshly', 'ripe', 'overripe', 'over-ripe', 'extra', 'extra-large', 'jumbo', 'large', 'small', 'medium', 'big', 'good', 'quality', 'best', 'organic',
    'squeezed', 'chopped', 'minced', 'diced', 'sliced', 'grated', 'shredded', 'crumbled', 'peeled', 'packed', 'softened', 'melted', 'room', 'temperature', 'cold', 'warm', 'hot',
    'boneless', 'skinless', 'bone-in', 'skin-on', 'cooked', 'uncooked', 'raw', 'finely', 'roughly', 'thinly', 'coarsely', 'lightly', 'firmly', 'about', 'plus', 'more', 'optional', 'divided',
    'trimmed', 'halved', 'quartered', 'pitted', 'rinsed', 'drained', 'zested', 'juiced', 'cubed', 'mashed', 'beaten', 'sifted', 'toasted', 'store-bought', 'homemade', 'leftover', 'day-old', 'heaping', 'scant', 'level', 'a', 'an', 'the', 'of', 'and', 'or', 'to', 'for', 'serving', 'taste'];
  var COUNT = ['sprig', 'sprigs', 'bunch', 'bunches', 'head', 'heads', 'stalk', 'stalks', 'piece', 'pieces', 'fillet', 'fillets', 'can', 'cans', 'jar', 'jars', 'package', 'packages', 'pkg', 'bag', 'bags', 'box', 'boxes', 'handful', 'pinch', 'dash', 'slice', 'slices', 'wedge', 'wedges'];
  var SAME = /(ss|us|is|molasses|grits|series|species)$/;
  function single(w) { return SAME.test(w) || w.length < 4 ? w : P.singular(w); }
  function words(item) {
    var l = P.line(String(item || '')), base = l.q != null && l.item ? l.item : String(item || '');
    var t = base.toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/,.*$/, ' ');
    // "zest of 1 orange", "juice and zest of 2 limes", "1 orange, zested": the fruit itself.
    t = t.replace(/^\s*(the\s+)?(finely\s+grated\s+)?(zest|juice|rind|peel|wedges?|slices?|segments?)(\s+(and|&)\s+(zest|juice|rind|peel))?\s+(of|from)\s+/, '');
    var w = t.replace(/[^a-z' -]/g, ' ').split(/\s+/).filter(function (x) { return x && x !== '-' && SOFT.indexOf(x) < 0; });
    var has = function (x) { return w.indexOf(x) >= 0; };
    w = w.filter(function (x, i) {
      if (/^cloves?$/.test(x)) return !has('garlic');
      if (/^(leaf|leaves)$/.test(x)) return /^(bay|lime|kaffir|curry|banana|grape)$/.test(w[i - 1] || '');
      return COUNT.indexOf(x) < 0;
    });
    if (w.length) w[w.length - 1] = single(w[w.length - 1]);
    return w;
  }
  KR.term = function (item) {
    var w = words(item);
    return w.join(' ') || P.key(item);
  };
  // Simpler searches to try when the first finds nothing that fits: "orange zest" → "orange", "dark brown sugar" → "brown sugar".
  KR.terms = function (item) {
    var w = words(item), out = [];
    var add = function (x) { x = x.trim(); if (x && out.indexOf(x) < 0) out.push(x); };
    add(w.join(' ') || P.key(item));
    var core = w.filter(function (x) { return !/^(zest|rind|peel)$/.test(x); });
    if (core.length && core.length < w.length) add(core.join(' '));
    if (w.length > 2) add(w.slice(-2).join(' '));
    var last = w[w.length - 1];
    if (last === 'zest' || last === 'rind' || last === 'peel') add(w.slice(0, -1).join(' '));
    return out.slice(0, 3);
  };
  // A product from Kroger's answer, made plain: its name, size, regular and sale price.
  KR.product = function (p) {
    var it = (p.items || [])[0] || {}, pr = it.price || {}, size = String(it.size || '').trim();
    var weight = /weight/i.test(it.soldBy || '');
    var al = (p.aisleLocations || [])[0] || null, aisle = al && (al.number || al.description) ? { n: String(al.number || '').trim(), d: String(al.description || '').trim() } : null;
    return { id: p.productId, uri: String(p.productPageURI || ''), name: p.description || '', brand: p.brand || '', size: weight ? '1 lb' : size, regular: +pr.regular || 0, promo: +pr.promo || 0, weight: weight, aisle: aisle };
  };
  // The product's page on kroger.com (the Kroger app opens it, when it's installed): { id, uri, name } or a saved price { kid, kuri, what }.
  KR.link = function (x) {
    if (!x) return '';
    var id = x.kid || x.id, uri = x.kuri || x.uri, name = x.what || x.name || 'item';
    if (uri && /^\/p\//.test(uri)) return 'https://www.kroger.com' + uri.split('?')[0];
    if (!id || !/^\d{6,14}$/.test(String(id))) return '';
    var slug = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'item';
    return 'https://www.kroger.com/p/' + slug + '/' + id;
  };
  var mark = function (e, p) { e.from = 'Kroger'; e.what = p.name; e.kid = p.id || ''; e.kuri = p.uri || ''; if (p.aisle) { e.aisle = p.aisle; e.aloc = db().set.krLoc; } e.sale = !!(db().set.krSale && p.promo && p.promo < p.regular); };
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
  var AWAY = ['seasoning', 'sauce', 'dressing', 'flavored', 'flavoured', 'snack', 'chips', 'mix', 'candy', 'drink', 'soda', 'bar', 'bars', 'cereal', 'baby', 'pet', 'dog', 'cat', 'spray', 'soap', 'cleaner', 'frozen meal', 'kit', 'cookie', 'cookies', 'crackers', 'cracker', 'ice cream', 'pudding', 'frosting', 'cupcakes', 'muffins', 'donuts', 'popcorn', 'pretzels', 'gum', 'candies', 'gummies', 'lollipop', 'cake mix'];
  // A different form of the food: fine when the recipe asks for it ("orange juice"), not for "orange".
  var FORM = ['juice', 'juices', 'powder', 'powdered', 'extract', 'jam', 'jelly', 'preserves', 'marmalade', 'syrup', 'yogurt', 'chips', 'paste', 'puree', 'soup', 'bread', 'pie', 'cake', 'oil', 'vinegar', 'salad', 'flavor', 'scented', 'concentrate', 'smoothie', 'lemonade', 'tea', 'wine', 'liqueur'];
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
    var wanted = ' ' + want.join(' ') + ' ';
    var asked = function (a) { return wanted.indexOf(' ' + a.replace(/e?s$/, '')) >= 0; };
    AWAY.forEach(function (a) { if (name.indexOf(' ' + a + ' ') >= 0 && !asked(a)) score -= 0.6; });
    FORM.forEach(function (a) { if (name.indexOf(' ' + a + ' ') >= 0 && !asked(a)) score -= 0.3; });
    if (!p.regular && !p.promo) score -= 0.5;
    if (/^kroger|simple truth|private selection/i.test(p.brand || '')) score += 0.04;
    return score;
  };
  // Searches the food's own words first; when nothing fits, a simpler wording ("orange zest", then "orange").
  KR.search = function (item, done) {
    var s = db().set, terms = KR.terms(item), all = [], seen = {}, k = 0;
    (function next() {
      var term = terms[k++];
      get('products?filter.term=' + enc(term) + '&filter.locationId=' + enc(s.krLoc) + '&filter.limit=12', function (ok, data, why) {
        if (!ok) return all.length ? finish() : done(null, why);
        ((data && data.data) || []).map(KR.product).forEach(function (p) {
          if (!(p.regular || p.promo) || seen[p.id || p.name]) return;
          seen[p.id || p.name] = 1;
          p.fit = Math.max(KR.fit(item, p), k > 1 ? KR.fit(term, p) - 0.05 : -9);
          all.push(p);
        });
        if (all.some(function (p) { return p.fit >= 0.5; }) || k >= terms.length) return finish();
        next();
      });
    })();
    function finish() {
      all.sort(function (a, b) { return b.fit - a.fit || a.regular - b.regular; });
      done(all.slice(0, 6));
    }
  };
  // The foods with a doubtful Kroger price, one per saved price.
  KR.doubts = function () {
    var seen = [];
    return K.priceList().filter(function (x) { var e = KR.doubt(x.name) && K.priceOf(x.name); if (!e || seen.indexOf(e) >= 0) return false; seen.push(e); return true; });
  };
  // A saved Kroger price whose product does not look like the food (saved before matching got better).
  KR.doubt = function (name) {
    var e = K.priceOf(name);
    return !!(e && e.from === 'Kroger' && e.what && KR.fit(name, { name: e.what, regular: 1, brand: '' }) < 0.5);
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
      if (e) { mark(e, p); n++; }
    });
    S.changed();
    return n;
  };
  // ---------- each food's own Kroger page ----------
  // db.krLinks[key] = { id, uri, what, at }: the product page for a food, kept even when its price came from elsewhere.
  var links = function () { var d = db(); if (!d.krLinks || typeof d.krLinks !== 'object') d.krLinks = {}; return d.krLinks; };
  // { what, url } for a food's product page, or null.
  KR.pageOf = function (name) {
    var e = K.priceOf(name), u = e && e.from === 'Kroger' ? KR.link(e) : '';
    if (u) return { what: e.what || '', url: u };
    var x = links()[P.key(name)];
    u = x ? KR.link(x) : '';
    return u ? { what: x.what || '', url: u } : null;
  };
  KR.doubtLink = function (name) { var x = KR.pageOf(name); return !!(x && x.what && KR.fit(name, { name: x.what, regular: 1, brand: '' }) < 0.5); };
  KR.linkOf = function (name) { var x = KR.pageOf(name); return x ? x.url : ''; };
  // A search on kroger.com, for a food with no product page yet.
  KR.searchLink = function (name) { return 'https://www.kroger.com/search?query=' + enc(KR.term(name)); };
  // Every food worth a page: what your recipes use and what is on your list. Water and salt left out.
  KR.linkNames = function (all) {
    var seen = {}, out = [];
    var add = function (n) { var k = P.key(n); if (!k || seen[k] || /^(water|ice|ice water|hot water|cold water|warm water)$/.test(k)) return; seen[k] = 1; if (all || !KR.linkOf(n) || KR.doubtLink(n)) out.push(n); };
    db().groc.forEach(function (g) { if (g.name) add(g.name); });
    K.priceList().forEach(function (x) { add(x.name); });
    return out;
  };
  // Find a page for each; saves as it goes. A food already priced from Kroger keeps the product it was priced from.
  KR.linkAll = function (names, step, done) {
    return KR.lookup(names, function (run) {
      run.items.forEach(function (x) {
        if (x.kept || !x.list) return;
        x.kept = true;
        var e = K.priceOf(x.name), p = null;
        if (e && e.from === 'Kroger' && e.what) x.list.some(function (q) { if (q.name === e.what) { p = q; return true; } });
        p = p || (x.pick >= 0 ? x.list[x.pick] : null);
        if (!p || !p.id) return;
        x.page = { id: p.id, uri: p.uri || '', what: p.name, at: S.day() };
        if (p.aisle) { x.page.aisle = p.aisle; x.page.aloc = db().set.krLoc; }
        links()[x.key] = x.page;
        if (e && e.from === 'Kroger' && e.what === p.name) { e.kid = p.id; e.kuri = p.uri || ''; }
      });
      S.changed();
      step && step(run);
    }, done);
  };
  // Where a food sits at your store: { n: '12', d: 'Baking' } or null. Kept per store.
  KR.aisleOf = function (name) {
    var loc = db().set.krLoc, e = K.priceOf(name), x = links()[P.key(name)];
    if (e && e.aisle && e.aloc === loc && !KR.doubt(name)) return e.aisle;
    if (x && x.aisle && x.aloc === loc) return x.aisle;
    return null;
  };
  // A number to sort aisles by: aisle 3 before aisle 12; named places (Produce, Deli) after, then unknown.
  KR.aisleRank = function (a) {
    if (!a) return 9999;
    var m = String(a.n || a.d || '').match(/\d+/);
    return m ? +m[0] : 900 + (String(a.d || a.n).toLowerCase().charCodeAt(0) || 0);
  };
  KR.aisleText = function (a) {
    if (!a) return '';
    var n = String(a.n || ''), d = String(a.d || '');
    if (/^\d+$/.test(n)) return 'Aisle ' + n + (d && !/^aisle\s*\d+$/i.test(d) ? ' · ' + d.replace(/^aisle\s*\d+\s*[-:·]?\s*/i, '') : '');
    return d || n;
  };
  KR.linkCount = function () { return Object.keys(links()).length; };

  // ---------- what one unit costs ----------
  // A product's size as { k: 'w' grams | 'v' teaspoons | 'c:', v } so two products can be compared.
  KR.unit = function (p) {
    var amt = KR.amount(p.size) || '1', a = P.amount(P.line(amt + ' x'), 1);
    if (!a || !a.v) return null;
    return { k: a.k === 'c' ? 'c:' + (a.u || '') : a.k, v: a.v };
  };
  KR.unitPrice = function (p) { var u = KR.unit(p); return u ? { k: u.k, each: KR.priceOf(p) / u.v } : null; };
  // How a unit price reads: per oz, per fl oz, or each.
  KR.unitText = function (p) {
    var u = KR.unit(p), pr = KR.priceOf(p);
    if (!u) return '';
    if (u.k === 'w') return K.money(pr / (u.v / 28.349523)) + ' / oz';
    if (u.k === 'v') return K.money(pr / (u.v / 6)) + ' / fl oz';
    return u.v > 1 ? K.money(pr / u.v) + ' each' : '';
  };

  // ---------- sales on what you cook ----------
  // The foods worth watching: on your list, in this week's plan, and in what you cook most. Staples left out.
  KR.watchList = function (limit) {
    var score = {}, name = {};
    var add = function (item, n) { var k = P.key(item); if (!k || S.isStaple(k)) return; score[k] = (score[k] || 0) + n; if (!name[k]) name[k] = item; };
    db().groc.forEach(function (g) { if (!g.chk) add(g.name, 3); });
    (db().set.watch || []).forEach(function (k) { add(k, 50); });
    var start = S.weekStart();
    db().plan.forEach(function (e) {
      var r = e.rid && !e.left && e.day >= start && e.day < S.addDays(start, 14) && S.get(e.rid);
      if (r) r.ings.forEach(function (i) { if (i.group == null && i.item && i.q != null) add(i.item, 2); });
    });
    db().recipes.forEach(function (r) {
      var w = (r.cooked || 0) + (r.fav ? 1 : 0);
      if (!w) return;
      r.ings.forEach(function (i) { if (i.group == null && i.item && i.q != null) add(i.item, Math.min(w, 4) * 0.5); });
    });
    return Object.keys(score).sort(function (a, b) { return score[b] - score[a] || a.localeCompare(b); }).slice(0, limit || 12).map(function (k) { return name[k]; });
  };
  // Look the watch list up at your store, once a day at most, and keep what is on sale in db.sales.
  // done(sales or null, why). Quiet: it never shows anything by itself.
  KR.checkSales = function (force, done) {
    var s = db().set;
    if (!KR.hasStore()) return done && done(null, 'codes');
    if (!force && (s.krAlerts === false || (db().sales && db().sales.at === S.day() && db().sales.loc === s.krLoc))) return done && done(db().sales, 'today');
    var names = KR.watchList(12);
    if (!names.length) return done && done(null, 'nothing');
    KR.saleRun = KR.lookup(names, null, function (run) {
      KR.saleRun = null;
      if (run.why) return done && done(null, run.why);
      var items = [];
      run.items.forEach(function (x) {
        var p = x.pick >= 0 && x.list[x.pick];
        if (!p || !p.promo || !p.regular || p.promo >= p.regular) return;
        items.push({ name: x.name, key: x.key, what: p.name, id: p.id || '', uri: p.uri || '', size: p.size, regular: p.regular, promo: p.promo, off: Math.round((1 - p.promo / p.regular) * 100) });
      });
      items.sort(function (a, b) { return b.off - a.off; });
      var old = db().sales;
      db().sales = { at: S.day(), loc: s.krLoc, store: s.krLocName, n: run.items.length, items: items, seen: old && old.seen && old.at === S.day() ? old.seen : '' };
      S.changed();
      done && done(db().sales);
    });
  };
  // Recipes that use a food on sale.
  KR.saleRecipes = function (key) {
    return db().recipes.filter(function (r) { return r.ings.some(function (i) { var k = i.group == null && i.item && P.key(i.item); return k && (k === key || (' ' + k + ' ').indexOf(' ' + key + ' ') >= 0); }); });
  };

  // ---------- a cheaper one that works as well ----------
  // For each name: the best match, and a cheaper product per unit that fits nearly as well (10% or more cheaper).
  KR.cheaper = function (names, step, done) {
    var run = { items: names.map(function (n) { return { name: n, key: P.key(n), base: null, alt: null, why: '', list: null }; }), n: 0, stopped: false, why: '' }, k = 0;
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
          var base = list[0] && list[0].fit >= 0.5 ? list[0] : null, bu = base && KR.unitPrice(base);
          x.base = base;
          if (bu) {
            var best = null, bestEach = bu.each * 0.9;
            list.forEach(function (p) {
              if (p === base || p.fit < Math.max(0.5, base.fit - 0.2)) return;
              var u = KR.unitPrice(p);
              if (u && u.k === bu.k && u.each < bestEach) { best = p; bestEach = u.each; }
            });
            if (best) { x.alt = best; x.save = Math.round((1 - bestEach / bu.each) * 100); }
          }
        }
        step && step(run);
        next();
      });
    })();
    return run;
  };
  // Keep one product's price as the price for that food.
  KR.use = function (name, p) {
    var e = K.priceSet(name, KR.priceOf(p).toFixed(2), KR.amount(p.size) || '1');
    if (e) { mark(e, p); S.changed(); }
    return e;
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
