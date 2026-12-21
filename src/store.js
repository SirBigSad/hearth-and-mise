// Hearth & Mise: the kitchen's data and everything that changes it. Recipes and their versions, notes and the
// cook journal, collections and smart rules, search, the pantry, the grocery list, the meal plan, and exports.
// No screen code here; app.js saves HM.db after every change through HM.S.changed().
(function (HM) {
  'use strict';
  var D = HM.D, P = HM.P, S = HM.S = {};
  S.VERSION = 1;

  var seq = 0;
  S.uid = function (p) { seq = (seq + 1) % 1296; return (p || 'x') + Date.now().toString(36) + seq.toString(36); };
  S.now = function () { return Date.now(); };
  S.day = function (t) { var d = t ? new Date(t) : new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  S.dateOf = function (day) { var p = day.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  S.addDays = function (day, n) { var d = S.dateOf(day); d.setDate(d.getDate() + n); return S.day(d.getTime()); };

  // ---------- the database ----------
  S.blank = function () {
    return {
      v: S.VERSION, recipes: [], cols: [], plan: [], groc: [], pantry: [], timers: [], left: [], prices: {}, kit: {}, krLinks: {}, spend: [], people: [], prepDone: {}, sales: null, made: S.now(),
      set: { theme: 'light', units: 'us', buzz: true, awake: true, wave: false, voice: false, dim: true, name: '', aisles: D.aisles.slice(), seen: '',
        stores: [{ id: 's1', name: 'My shop', aisles: D.aisles.slice() }], store: 's1', cur: '$', speak: false, techs: true, notDup: [],
        beginner: true, easyIn: false, krId: '', krSecret: '', krZip: '', krLoc: '', krLocName: '', krSale: false, krAlerts: true, krRefresh: '', gsort: 'shop', chkPantry: true, watch: [], thaw: true, thawAt: '20:00', dinnerAt: '', burners: 4, budget: 0, yearSeen: '',
        easyKeys: [], guards: true, autoTimer: false, bakeGrams: true, alt: 0, pan: 'metal', autoBak: true, lastBak: '', bakWhere: '', bakErr: '' }
    };
  };
  // A new kitchen: the sample recipes, three smart collections and the usual pantry staples.
  S.fresh = function () {
    var db = S.blank();
    HM.db = db;
    var all = D.samples.concat(D.easy || []);
    all.forEach(function (x, n) {
      var r = S.sampleRecipe(x);
      r.created -= (all.length - n) * 1000; r.fav = n < 2;
      db.recipes.push(r);
    });
    db.set.easyIn = true;
    db.set.easyKeys = (D.easy || []).map(function (x) { return x.key; });
    db.cols.push({ id: S.uid('c'), name: 'Quick, 30 minutes or less', icon: 'clock', rule: [{ f: 'time', op: '<=', v: 30 }], ids: [], made: S.now() });
    db.cols.push({ id: S.uid('c'), name: 'Vegetarian', icon: 'leaf', rule: [{ f: 'diet', v: 'Vegetarian' }], ids: [], made: S.now() });
    db.cols.push({ id: S.uid('c'), name: 'Not cooked yet', icon: 'spark', rule: [{ f: 'cooked', v: 'never' }], ids: [], made: S.now() });
    db.cols.push({ id: S.uid('c'), name: 'Weekend projects', icon: 'book', rule: null, ids: db.recipes.filter(function (r) { return r.tags.indexOf('Weekend') >= 0; }).map(function (r) { return r.id; }), made: S.now() });
    D.staples.forEach(function (s) { db.pantry.push({ id: S.uid('p'), name: s, key: P.key(s), always: true, have: true, exp: '' }); });
    return db;
  };
  // A sample recipe from the data files.
  S.sampleRecipe = function (x) {
    var r = S.make({ title: x.title, summary: x.summary, prep: x.prep, cook: x.cook, serves: x.serves, yieldUnit: x.yieldUnit || '',
      course: x.course, cuisine: x.cuisine, tags: x.tags, ings: x.ings, steps: x.steps }, { type: 'sample', site: 'Hearth & Mise' }, 'The sample recipe');
    if (x.art) r.art = x.art;
    r.sample = x.key;
    if (x.rating) r.rating = x.rating;
    return r;
  };
  // Whatever was saved, made whole: fields added in later builds get their defaults, broken bits are dropped.
  S.upgrade = function (db) {
    if (!db || typeof db !== 'object' || !Array.isArray(db.recipes)) return null;
    var b = S.blank(), hadStores = db.set && Array.isArray(db.set.stores) && db.set.stores.length;
    if (!db.set || typeof db.set !== 'object') db.set = {};
    Object.keys(b).forEach(function (k) { if (db[k] == null) db[k] = b[k]; });
    Object.keys(b.set).forEach(function (k) { if (db.set[k] == null) db.set[k] = b.set[k]; });
    // Aisles: keep your order, add any new ones at the end.
    D.aisles.forEach(function (a) { if (db.set.aisles.indexOf(a) < 0) db.set.aisles.push(a); });
    // Shops came later: the one shop you had keeps your aisle order.
    if (!hadStores) db.set.stores = [{ id: 's1', name: 'My shop', aisles: db.set.aisles.slice() }], db.set.store = 's1';
    db.set.stores.forEach(function (st) { D.aisles.forEach(function (a) { if (st.aisles.indexOf(a) < 0) st.aisles.push(a); }); });
    if (!db.set.stores.some(function (st) { return st.id === db.set.store; })) db.set.store = db.set.stores[0].id;
    if (!Array.isArray(db.left)) db.left = [];
    if (!db.prices || typeof db.prices !== 'object' || Array.isArray(db.prices)) db.prices = {};
    if (!Array.isArray(db.set.notDup)) db.set.notDup = [];
    if (!db.kit || typeof db.kit !== 'object') db.kit = {};
    if (!db.krLinks || typeof db.krLinks !== 'object' || Array.isArray(db.krLinks)) db.krLinks = {};
    if (!Array.isArray(db.spend)) db.spend = [];
    if (!Array.isArray(db.people)) db.people = [];
    if (!db.prepDone || typeof db.prepDone !== 'object') db.prepDone = {};
    if (db.set.thaw == null) db.set.thaw = true;
    if (!db.set.thawAt) db.set.thawAt = '20:00';
    if (db.set.dinnerAt == null) db.set.dinnerAt = '';
    if (!db.set.burners) db.set.burners = 4;
    if (!Array.isArray(db.set.watch)) db.set.watch = [];
    if (db.set.chkPantry == null) db.set.chkPantry = true;
    if (!db.set.gsort) db.set.gsort = 'shop';
    if (!Array.isArray(db.set.easyKeys)) db.set.easyKeys = [];
    db.recipes = db.recipes.filter(function (r) { return r && r.id && Array.isArray(r.ings) && Array.isArray(r.steps); });
    db.recipes.forEach(function (r) {
      ['tags', 'journal', 'vers'].forEach(function (k) { if (!Array.isArray(r[k])) r[k] = []; });
      if (!r.notes || typeof r.notes !== 'object') r.notes = {};
      if (r.oops != null && !Array.isArray(r.oops)) delete r.oops;
      if (!r.src) r.src = { type: 'typed' };
      if (!r.vers.length) r.vers.push({ n: 1, at: r.created || S.now(), why: 'First saved', snap: S.snap(r) });
    });
    db.v = S.VERSION;
    return db;
  };
  S.get = function (id) { var a = HM.db.recipes; for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return (HM.tmp && HM.tmp[id]) || null; };
  S.col = function (id) { var a = HM.db.cols; for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; };
  S.changed = function () { if (HM.APP && HM.APP.dirty) HM.APP.dirty(); };

  // ---------- recipes ----------
  // A snapshot is the recipe as plain lines: what versions keep and what the editor shows.
  S.snap = function (r) {
    return {
      title: r.title, summary: r.summary || '', prep: r.prep || 0, cook: r.cook || 0, serves: r.serves || 4, yieldUnit: r.yieldUnit || '',
      course: r.course || '', cuisine: r.cuisine || '', tags: (r.tags || []).slice(),
      ings: r.ings.map(function (i) { return i.group != null ? i.group + ':' : i.raw; }),
      steps: r.steps.map(function (s) { return s.sec != null && s.text == null ? '## ' + s.sec : s.text; }).concat(),
      sections: r.steps.map(function (s) { return s.sec || ''; })
    };
  };
  // Ingredient and step lines into the stored shape. Lines that didn't change keep their ids, so notes stay put.
  S.buildIngs = function (lines, old) {
    var pool = (old || []).slice();
    return (lines || []).map(function (l) {
      l = P.clean(l);
      if (!l) return null;
      var keep = null;
      for (var i = 0; i < pool.length; i++) if ((pool[i].group != null ? pool[i].group + ':' : pool[i].raw) === l) { keep = pool.splice(i, 1)[0]; break; }
      if (P.isGroup(l)) return { id: keep ? keep.id : S.uid('g'), group: P.groupName(l) };
      var p = P.line(l);
      p.id = keep ? keep.id : S.uid('i');
      return p;
    }).filter(Boolean);
  };
  // Steps: plain lines, or { text, sec } from imports. A line "## Name" or "Name:" (short, no full stop) starts a section.
  S.buildSteps = function (lines, old) {
    var pool = (old || []).slice(), sec = '', out = [];
    (lines || []).forEach(function (l) {
      var text = typeof l === 'string' ? l : l.text, s2 = typeof l === 'string' ? null : l.sec;
      text = P.clean(text);
      if (!text) return;
      if (/^#+\s*/.test(text) || (/:$/.test(text) && text.length < 50 && text.split(' ').length < 7)) { sec = text.replace(/^#+\s*/, '').replace(/:$/, ''); return; }
      if (s2 != null) sec = s2;
      var keep = null;
      for (var i = 0; i < pool.length; i++) if (pool[i].text === text) { keep = pool.splice(i, 1)[0]; break; }
      out.push({ id: keep ? keep.id : S.uid('s'), text: text, sec: sec });
    });
    return out;
  };
  // A new recipe from fields and lines. src says where it came from; why is version 1's label.
  S.make = function (f, src, why) {
    var r = {
      id: S.uid('r'), title: P.clean(f.title) || 'Untitled recipe', summary: P.clean(f.summary), src: src || { type: 'typed' },
      prep: +f.prep || 0, cook: +f.cook || 0, serves: +f.serves || 4, yieldUnit: f.yieldUnit || '', course: f.course || '',
      cuisine: f.cuisine || '', tags: (f.tags || []).slice(), photo: f.photo || '', img: f.image || '', art: f.art || '',
      fav: false, rating: 0, created: S.now(), updated: S.now(), ings: S.buildIngs(f.ings), steps: S.buildSteps(f.steps),
      notes: {}, journal: [], vers: [], cooked: 0, forkOf: f.forkOf || '', family: f.family || null
    };
    if (src && src.scan) r.scan = src.scan;
    r.vers.push({ n: 1, at: r.created, why: why || 'First saved', snap: S.snap(r) });
    return r;
  };
  S.add = function (r) { HM.db.recipes.unshift(r); S.changed(); return r; };
  // Save an edit as a new version. Nothing changed: no new version.
  S.edit = function (r, f, why) {
    var before = JSON.stringify(S.snap(r));
    r.title = P.clean(f.title) || r.title;
    r.summary = P.clean(f.summary);
    ['prep', 'cook', 'serves'].forEach(function (k) { if (f[k] != null && f[k] !== '') r[k] = +f[k] || 0; });
    if (!r.serves) r.serves = 1;
    r.yieldUnit = f.yieldUnit || '';
    r.course = f.course || ''; r.cuisine = f.cuisine || ''; r.tags = (f.tags || []).slice();
    if (f.ings) r.ings = S.buildIngs(f.ings, r.ings);
    if (f.steps) r.steps = S.buildSteps(f.steps, r.steps);
    if (f.photo !== undefined) r.photo = f.photo;
    if (f.family !== undefined) r.family = f.family;
    var after = S.snap(r);
    if (JSON.stringify(after) === before) return false;
    r.updated = S.now();
    r.vers.push({ n: r.vers.length + 1, at: r.updated, why: why || S.whatChanged(JSON.parse(before), after), snap: after });
    // Notes on lines that are gone are kept on the version they belonged to, but no longer shown.
    S.changed();
    return true;
  };
  // A few words on what an edit changed, when you don't write your own.
  S.whatChanged = function (a, b) {
    var out = [];
    if (a.title !== b.title) out.push('renamed');
    var di = P.diff(a.ings, b.ings), ds = P.diff(a.steps, b.steps);
    var ia = di.filter(function (x) { return x.t === '+'; }).length, ir = di.filter(function (x) { return x.t === '-'; }).length;
    var sa = ds.filter(function (x) { return x.t === '+'; }).length, sr = ds.filter(function (x) { return x.t === '-'; }).length;
    if (ia && ir) out.push(Math.max(ia, ir) + ' ingredient' + (Math.max(ia, ir) > 1 ? 's' : '') + ' changed');
    else if (ia) out.push(ia + ' ingredient' + (ia > 1 ? 's' : '') + ' added');
    else if (ir) out.push(ir + ' ingredient' + (ir > 1 ? 's' : '') + ' removed');
    if (sa || sr) out.push((sa && sr ? 'steps changed' : sa ? sa + ' step' + (sa > 1 ? 's' : '') + ' added' : sr + ' step' + (sr > 1 ? 's' : '') + ' removed'));
    if (a.serves !== b.serves) out.push('serves ' + b.serves);
    if (a.prep !== b.prep || a.cook !== b.cook) out.push('times');
    if (a.summary !== b.summary) out.push('description');
    if (String(a.tags) !== String(b.tags) || a.course !== b.course || a.cuisine !== b.cuisine) out.push('tags');
    if (!out.length) return 'Small changes';
    var s = out.join(', ');
    return s.charAt(0).toUpperCase() + s.slice(1);
  };
  // Go back to an older version: it becomes a new version on top, so nothing is ever lost.
  S.revert = function (r, n) {
    var v = r.vers.filter(function (x) { return x.n === n; })[0];
    if (!v) return false;
    var s = v.snap;
    return S.edit(r, { title: s.title, summary: s.summary, prep: s.prep, cook: s.cook, serves: s.serves, yieldUnit: s.yieldUnit,
      course: s.course, cuisine: s.cuisine, tags: s.tags, ings: s.ings, steps: S.snapSteps(s) }, 'Went back to version ' + n);
  };
  // A version's steps with their sections, as lines the editor and S.buildSteps understand.
  S.snapSteps = function (s) {
    var out = [], sec = '';
    (s.steps || []).forEach(function (t, i) {
      var se = s.sections ? s.sections[i] || '' : '';
      if (se !== sec) { if (se) out.push('## ' + se); sec = se; }
      out.push(t);
    });
    return out;
  };
  // A variation: a full copy you can change freely, remembering where it came from.
  S.fork = function (r) {
    var s = S.snap(r);
    var c = S.make({ title: r.title + ' (my version)', summary: s.summary, prep: s.prep, cook: s.cook, serves: s.serves, yieldUnit: s.yieldUnit,
      course: s.course, cuisine: s.cuisine, tags: s.tags, ings: s.ings, steps: S.snapSteps(s), photo: r.photo, image: r.img, art: r.art, forkOf: r.id },
      { type: 'fork', site: r.src && r.src.site, url: r.src && r.src.url, author: r.src && r.src.author }, 'Made from "' + r.title + '"');
    var at = HM.db.recipes.indexOf(r);
    HM.db.recipes.splice(at < 0 ? 0 : at, 0, c);
    S.changed();
    return c;
  };
  S.remove = function (r) {
    HM.db.recipes = HM.db.recipes.filter(function (x) { return x !== r; });
    HM.db.cols.forEach(function (c) { c.ids = c.ids.filter(function (id) { return id !== r.id; }); });
    HM.db.plan = HM.db.plan.filter(function (e) { return e.rid !== r.id; });
    S.changed();
  };
  S.total = function (r) { return (r.prep || 0) + (r.cook || 0); };
  S.allergens = function (r) { return P.allergens(r.ings); };
  S.diet = function (r) { return P.diet(r.ings); };
  // Equipment and techniques: your tags plus what the steps mention.
  S.spotted = function (r) {
    var t = r.steps.map(function (s) { return s.text; }).join(' ').toLowerCase(), out = [];
    D.spot.forEach(function (x) { if (x[1].some(function (w) { return t.indexOf(w) >= 0; }) && r.tags.indexOf(x[0]) < 0) out.push(x[0]); });
    return out;
  };
  S.allTags = function (r) {
    return [r.course, r.cuisine].concat(r.tags, S.spotted(r), S.diet(r)).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
  };

  // ---------- notes and the cook journal ----------
  S.note = function (r, id, text) {
    text = String(text || '').trim();
    if (text) r.notes[id] = text; else delete r.notes[id];
    r.updated = S.now();
    S.changed();
  };
  S.cooked = function (r, entry) {
    var e = { id: S.uid('j'), at: entry.at || S.now(), rating: entry.rating || 0, text: String(entry.text || '').trim(), photo: entry.photo || '', serves: entry.serves || r.serves, ver: r.vers.length };
    if (entry.taste && entry.taste.length) e.taste = entry.taste.slice();
    r.journal.unshift(e);
    r.cooked = (r.cooked || 0) + 1;
    r.lastCooked = e.at;
    if (e.rating) r.rating = e.rating;
    S.changed();
    return e;
  };
  S.rating = function (r) {
    var rs = r.journal.filter(function (j) { return j.rating; }).map(function (j) { return j.rating; });
    if (!rs.length) return r.rating || 0;
    return Math.round(rs.reduce(function (a, b) { return a + b; }, 0) / rs.length * 10) / 10;
  };

  // ---------- search ----------
  S.haystack = function (r) {
    return {
      title: r.title.toLowerCase(), tags: S.allTags(r).join(' ').toLowerCase(),
      ings: r.ings.map(function (i) { return (i.item || i.raw || i.group || ''); }).join(' | ').toLowerCase(),
      rest: [r.summary, r.steps.map(function (s) { return s.text; }).join(' '), Object.keys(r.notes).map(function (k) { return r.notes[k]; }).join(' '), r.src && r.src.site || '', r.src && r.src.author || ''].join(' ').toLowerCase()
    };
  };
  // Plain words find recipes by any of their words; "with eggs, pecorino" (or any list with commas) finds the
  // recipes that use the most of those foods; feeling words ("warming", "fresh") also look for what they mean.
  S.search = function (q, list) {
    list = list || HM.db.recipes;
    list.forEach(function (r) { delete r._hit; });
    q = String(q || '').toLowerCase().trim();
    if (!q) return list.slice();
    var moody = q.split(/[\s,]+/).some(function (w) { return D.moods[w]; });
    var ingMode = /^(with|using|have|got)\s+/.test(q) || !moody && (q.indexOf(',') >= 0 || q.split(/ and /).length > 2);
    if (ingMode) {
      var want = q.replace(/^(with|using|have|got)\s+/, '').split(/,|\band\b|&/).map(function (s) { return P.key(s.trim()); }).filter(Boolean);
      var scored = list.map(function (r) {
        var keys = r.ings.filter(function (i) { return !i.group; }).map(function (i) { return P.key(i.item); }).join(' | ');
        var hit = want.filter(function (w) { return keys.indexOf(w) >= 0 || keys.indexOf(P.singular(w)) >= 0; }).length;
        return { r: r, s: hit };
      }).filter(function (x) { return x.s > 0; });
      scored.sort(function (a, b) { return b.s - a.s || a.r.title.localeCompare(b.r.title); });
      return scored.map(function (x) { x.r._hit = x.s + ' of ' + want.length; return x.r; });
    }
    var words = q.replace(/,/g, ' ').split(/\s+/).filter(function (w) { return w.length > 1 && ['a', 'an', 'the', 'and', 'with', 'for', 'of', 'dish', 'dishes', 'recipe', 'recipes', 'something', 'food'].indexOf(w) < 0; });
    if (!words.length) return list.slice();
    var res = list.map(function (r) {
      var h = S.haystack(r), score = 0, ok = true;
      words.forEach(function (w) {
        var s = 0, ws = P.singular(w);
        if (h.title.indexOf(ws) >= 0) s += 6;
        if (h.tags.indexOf(ws) >= 0) s += 4;
        if (h.ings.indexOf(ws) >= 0) s += 3;
        if (h.rest.indexOf(ws) >= 0) s += 1;
        var mood = D.moods[w];
        if (mood) mood.forEach(function (m) { if (h.title.indexOf(m) >= 0 || h.ings.indexOf(m) >= 0 || h.tags.indexOf(m) >= 0) s += 2; else if (h.rest.indexOf(m) >= 0) s += 1; });
        if (w === 'quick' || w === 'fast' || w === 'easy') { if (S.total(r) <= 30) s += 4; }
        if (!s) ok = false;
        score += s;
      });
      return { r: r, s: ok ? score : 0 };
    }).filter(function (x) { return x.s > 0; });
    res.sort(function (a, b) { return b.s - a.s; });
    return res.map(function (x) { return x.r; });
  };

  // ---------- collections and smart rules ----------
  // A rule is a list of conditions that must all hold: { f: field, op, v }.
  S.fields = {
    time: { name: 'Total time', ops: ['<=', '>='], unit: 'min' },
    prep: { name: 'Prep time', ops: ['<=', '>='], unit: 'min' },
    course: { name: 'Course', list: function () { return D.courses; } },
    cuisine: { name: 'Cuisine', list: function () { return S.values('cuisine'); } },
    tag: { name: 'Has tag', list: function () { return S.values('tags'); } },
    diet: { name: 'Diet', list: function () { return ['Vegetarian', 'Vegan', 'Gluten-free', 'Dairy-free', 'Nut-free', 'Low-FODMAP']; } },
    free: { name: 'Free of', list: function () { return D.allergens.map(function (a) { return a.name; }); } },
    rating: { name: 'Rating', ops: ['>='], unit: 'stars' },
    fav: { name: 'Favorite', list: function () { return ['yes']; } },
    cooked: { name: 'Cooked', list: function () { return ['never', 'in the last month', 'not in 3 months']; } },
    has: { name: 'Uses', text: true },
    serves: { name: 'Serves', ops: ['>=', '<='], unit: '' }
  };
  S.values = function (k) {
    var out = [];
    HM.db.recipes.forEach(function (r) { (k === 'tags' ? S.allTags(r) : [r[k]]).forEach(function (v) { if (v && out.indexOf(v) < 0) out.push(v); }); });
    return out.sort();
  };
  S.test = function (r, c) {
    var v = c.v, num = function (x) { return c.op === '>=' ? x >= +v : x <= +v; };
    switch (c.f) {
      case 'time': return num(S.total(r));
      case 'prep': return num(r.prep || 0);
      case 'serves': return num(r.serves || 0);
      case 'rating': return S.rating(r) >= +v;
      case 'course': return String(r.course).toLowerCase() === String(v).toLowerCase();
      case 'cuisine': return String(r.cuisine).toLowerCase() === String(v).toLowerCase();
      case 'tag': return S.allTags(r).map(function (t) { return t.toLowerCase(); }).indexOf(String(v).toLowerCase()) >= 0;
      case 'diet': return S.diet(r).indexOf(v) >= 0;
      case 'free': return !S.allergens(r).some(function (a) { return a.name === v; });
      case 'fav': return !!r.fav;
      case 'cooked':
        if (v === 'never') return !r.cooked;
        if (v === 'in the last month') return r.lastCooked && S.now() - r.lastCooked < 31 * 864e5;
        return !r.lastCooked || S.now() - r.lastCooked > 92 * 864e5;
      case 'has': return S.haystack(r).ings.indexOf(String(v).toLowerCase()) >= 0;
    }
    return true;
  };
  S.ruleText = function (c) {
    var F = S.fields[c.f];
    if (!F) return '';
    if (F.ops) return F.name + ' ' + (c.op === '>=' ? 'at least' : 'at most') + ' ' + c.v + (F.unit ? ' ' + F.unit : '');
    if (c.f === 'fav') return 'Favorites';
    if (c.f === 'cooked') return 'Cooked ' + c.v;
    return F.name + ' ' + c.v;
  };
  S.inCol = function (col) {
    if (col.rule) return HM.db.recipes.filter(function (r) { return col.rule.every(function (c) { return S.test(r, c); }); });
    return col.ids.map(S.get).filter(Boolean);
  };
  S.toggleIn = function (col, rid) {
    var i = col.ids.indexOf(rid);
    if (i >= 0) col.ids.splice(i, 1); else col.ids.unshift(rid);
    S.changed();
    return i < 0;
  };

  // ---------- pantry ----------
  S.pantryHas = function (key) {
    key = P.key(key);
    return HM.db.pantry.some(function (p) { return (p.always || p.have) && (p.key === key || key.length > 3 && (key.slice(-p.key.length - 1) === ' ' + p.key && p.key.split(' ').length > 1)); });
  };
  S.isStaple = function (key) {
    if (/ and | or |&/.test(key)) return key.split(/ and | or |&|,/).every(function (k) { return k.trim() && S.isStaple(k.trim()); });
    key = P.key(key);
    return HM.db.pantry.some(function (p) { return p.always && (p.key === key || (key.indexOf(p.key) >= 0 && /salt|pepper|oil|water/.test(p.key) && key.split(' ').length <= p.key.split(' ').length + 1)); });
  };
  S.pantryAdd = function (name, always) {
    var k = P.key(name);
    if (!k || HM.db.pantry.some(function (p) { return p.key === k; })) return null;
    var p = { id: S.uid('p'), name: P.clean(name), key: k, always: !!always, have: true, exp: '' };
    HM.db.pantry.push(p);
    S.changed();
    return p;
  };
  // Checking something off the grocery list puts it in the pantry (bought today); unchecking the same day takes it back.
  S.bought = function (it, on) {
    if (HM.db.set.chkPantry === false || !it) return null;
    var k = it.key || P.key(it.name), p = HM.db.pantry.filter(function (x) { return x.key === k; })[0], today = S.day();
    if (on) {
      if (p) { if (!p.have) { p.have = true; p.byList = true; } p.got = today; }
      else { p = { id: S.uid('p'), name: P.clean(it.name), key: k, always: false, have: true, exp: '', got: today, byList: true }; HM.db.pantry.push(p); }
    } else if (p && p.byList && p.got === today && !p.always) {
      HM.db.pantry.splice(HM.db.pantry.indexOf(p), 1);
      p = null;
    }
    S.changed();
    return p;
  };
  // ---------- what you spend ----------
  // db.spend: [{ id, day, total, n, from: 'receipt' | 'trip' | 'typed', note }].
  S.spendAdd = function (total, o) {
    o = o || {};
    total = Math.round((+total || 0) * 100) / 100;
    if (!(total > 0)) return null;
    var e = { id: S.uid('sp'), day: o.day || S.day(), total: total, n: o.n || 0, from: o.from || 'typed', note: o.note || '' };
    HM.db.spend.push(e);
    HM.db.spend.sort(function (a, b) { return a.day < b.day ? -1 : a.day > b.day ? 1 : 0; });
    S.changed();
    return e;
  };
  S.spendIn = function (from, to) { return HM.db.spend.filter(function (e) { return e.day >= from && e.day < to; }).reduce(function (t, e) { return t + e.total; }, 0); };
  // How much of a recipe you could make from what's in the pantry: { have, need, missing: [names] }.
  S.canMake = function (r) {
    var need = 0, have = 0, missing = [];
    r.ings.forEach(function (i) {
      if (i.group != null || i.opt) return;
      var k = P.key(i.item);
      if (!k || S.isStaple(k)) return;
      need++;
      var got = HM.db.pantry.some(function (p) { return p.have && (p.key === k || k.indexOf(p.key) >= 0 && p.key.length > 3 || p.key.indexOf(k) >= 0 && k.length > 3); });
      if (got) have++; else missing.push(i.item);
    });
    return { have: have, need: need, missing: missing };
  };
  S.soon = function () {
    var today = S.day(), week = S.addDays(today, 4);
    return HM.db.pantry.filter(function (p) { return p.have && p.exp && p.exp <= week; }).sort(function (a, b) { return a.exp < b.exp ? -1 : 1; });
  };

  // ---------- the grocery list ----------
  // Add a recipe's ingredients at a scale. Staples are skipped; the same food merges with what's already there.
  // Returns { added, merged, skipped: [names] }.
  S.toGrocery = function (r, factor, onlyIds) {
    var out = { added: 0, merged: 0, skipped: [] };
    r.ings.forEach(function (i) {
      if (i.group != null || i.opt) return;
      if (onlyIds && onlyIds.indexOf(i.id) < 0) return;
      var name = i.item || i.raw;
      if (!name) return;
      var k = P.key(name);
      if (S.isStaple(k)) { out.skipped.push(name); return; }
      var it = HM.db.groc.filter(function (g) { return g.key === k; })[0];
      if (it) {
        it.amts = P.addAmount(it.amts || {}, i, factor);
        if (it.from.indexOf(r.id) < 0) it.from.push(r.id);
        it.chk = false;
        out.merged++;
      } else {
        HM.db.groc.push({ id: S.uid('g'), name: P.clean(name.replace(/\s*\([^)]*\)\s*/g, ' ')), key: k, amts: P.addAmount({}, i, factor), aisle: P.aisle(name), from: [r.id], chk: false, at: S.now() });
        out.added++;
      }
    });
    S.changed();
    return out;
  };
  S.grocAdd = function (text) {
    var l = P.line(text), name = l.item || text, k = P.key(name);
    if (!k) return null;
    var it = HM.db.groc.filter(function (g) { return g.key === k; })[0];
    if (it) { if (l.q != null) it.amts = P.addAmount(it.amts || {}, l, 1); it.chk = false; S.changed(); return it; }
    it = { id: S.uid('g'), name: P.clean(name), key: k, amts: l.q != null ? P.addAmount({}, l, 1) : {}, aisle: P.aisle(name), from: [], chk: false, at: S.now(), manual: true };
    HM.db.groc.push(it);
    S.changed();
    return it;
  };
  S.grocText = function (it) { return P.amountText(it.amts, it.name, HM.db.set.units); };
  // The list grouped by aisle in your shop's order: [{ aisle, items }].
  S.grocAisles = function (filter) {
    var order = HM.db.set.aisles, by = {};
    HM.db.groc.forEach(function (g) {
      if (filter && (g.name + ' ' + g.aisle).toLowerCase().indexOf(filter.toLowerCase()) < 0) return;
      (by[g.aisle] = by[g.aisle] || []).push(g);
    });
    return order.filter(function (a) { return by[a]; }).map(function (a) {
      return { aisle: a, items: by[a].sort(function (x, y) { return (x.chk - y.chk) || x.name.localeCompare(y.name); }) };
    });
  };
  // The list as text to share: Markdown checkboxes, by aisle.
  S.grocShare = function () {
    var lines = ['Grocery list'];
    S.grocAisles().forEach(function (g) {
      var left = g.items.filter(function (i) { return !i.chk; });
      if (!left.length) return;
      lines.push('', g.aisle.toUpperCase());
      left.forEach(function (i) { var a = S.grocText(i); lines.push('- [ ] ' + (a ? a + ' ' : '') + i.name); });
    });
    return lines.join('\n');
  };

  // ---------- the meal plan ----------
  S.weekStart = function (day) { var d = S.dateOf(day || S.day()), w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return S.day(d.getTime()); };
  S.planAdd = function (day, slot, rid, serves, label, leftoverOf) {
    var e = { id: S.uid('m'), day: day, slot: slot, rid: rid || '', label: label || '', serves: +serves || 0, left: leftoverOf || '' };
    HM.db.plan.push(e);
    S.changed();
    return e;
  };
  S.planEntry = function (id) { return HM.db.plan.filter(function (e) { return e.id === id; })[0] || null; };
  S.planDay = function (day) {
    return HM.db.plan.filter(function (e) { return e.day === day; }).sort(function (a, b) { return D.slots.indexOf(a.slot) - D.slots.indexOf(b.slot); });
  };
  // How many to cook for an entry: its own servings plus any leftovers planned from it.
  S.cookFor = function (e) {
    var r = S.get(e.rid), base = e.serves || (r ? r.serves : 0);
    HM.db.plan.forEach(function (o) { if (o.left === e.id) base += o.serves || 0; });
    return base;
  };
  S.planGrocery = function (start, days) {
    var out = { added: 0, merged: 0, skipped: [], meals: 0 };
    HM.db.plan.forEach(function (e) {
      if (e.day < start || e.day >= S.addDays(start, days || 7) || e.left || !e.rid) return;
      var r = S.get(e.rid);
      if (!r) return;
      var x = S.toGrocery(r, S.cookFor(e) / (r.serves || 1));
      out.added += x.added; out.merged += x.merged; out.meals++;
      x.skipped.forEach(function (s) { if (out.skipped.indexOf(s) < 0) out.skipped.push(s); });
    });
    return out;
  };

  // ---------- exports ----------
  // The whole kitchen, as our own JSON (opens again with S.importJSON). Photos are added by the caller.
  S.backup = function (photos) {
    // The Kroger codes stay on this phone: never in a backup.
    return JSON.stringify({ app: 'Hearth & Mise', format: 1, saved: new Date().toISOString(), db: HM.db, photos: photos || {} }, function (k, v) { return k === 'krSecret' || k === 'krId' || k === 'krRefresh' ? undefined : v; });
  };
  // A Schema.org Recipe for one recipe (what recipe websites use, so other apps can read it).
  S.schema = function (r, image) {
    var o = {
      '@context': 'https://schema.org', '@type': 'Recipe', name: r.title, description: r.summary || undefined,
      recipeYield: r.serves + ' ' + (r.yieldUnit || 'servings'), prepTime: r.prep ? 'PT' + r.prep + 'M' : undefined,
      cookTime: r.cook ? 'PT' + r.cook + 'M' : undefined, totalTime: S.total(r) ? 'PT' + S.total(r) + 'M' : undefined,
      recipeCategory: r.course || undefined, recipeCuisine: r.cuisine || undefined, keywords: r.tags.join(', ') || undefined,
      recipeIngredient: r.ings.filter(function (i) { return i.group == null; }).map(function (i) { return i.raw; }),
      recipeInstructions: [], url: r.src && r.src.url || undefined,
      author: r.src && r.src.author ? { '@type': 'Person', name: r.src.author } : undefined,
      image: image || (r.img || undefined), dateCreated: new Date(r.created).toISOString()
    };
    var sec = null;
    r.steps.forEach(function (s) {
      var st = { '@type': 'HowToStep', text: s.text };
      if (s.sec) {
        if (!sec || sec.name !== s.sec) { sec = { '@type': 'HowToSection', name: s.sec, itemListElement: [] }; o.recipeInstructions.push(sec); }
        sec.itemListElement.push(st);
      } else { sec = null; o.recipeInstructions.push(st); }
    });
    if (S.rating(r)) o.aggregateRating = { '@type': 'AggregateRating', ratingValue: S.rating(r), ratingCount: Math.max(1, r.journal.filter(function (j) { return j.rating; }).length) };
    return JSON.parse(JSON.stringify(o));
  };
  // One recipe as Markdown.
  S.markdown = function (r, photoFile) {
    var L = ['# ' + r.title, ''];
    if (photoFile) L.push('![' + r.title + '](' + photoFile + ')', '');
    if (r.summary) L.push(r.summary, '');
    var meta = [];
    if (r.prep) meta.push('Prep: ' + P.fmtMins(r.prep));
    if (r.cook) meta.push('Cook: ' + P.fmtMins(r.cook));
    meta.push((r.yieldUnit ? 'Makes: ' + r.serves + ' ' + r.yieldUnit : 'Serves: ' + r.serves));
    L.push(meta.join(' · '), '');
    var tags = S.allTags(r);
    if (tags.length) L.push('Tags: ' + tags.join(', '), '');
    L.push('## Ingredients', '');
    r.ings.forEach(function (i) {
      if (i.group != null) L.push('', '### ' + i.group, '');
      else L.push('- ' + i.raw + (r.notes[i.id] ? '  \n  _Note: ' + r.notes[i.id] + '_' : ''));
    });
    L.push('', '## Steps', '');
    var sec = '', n = 0;
    r.steps.forEach(function (s) {
      if (s.sec && s.sec !== sec) { sec = s.sec; L.push('', '### ' + sec, ''); }
      n++;
      L.push(n + '. ' + s.text + (r.notes[s.id] ? '  \n   _Note: ' + r.notes[s.id] + '_' : ''));
    });
    if (r.journal.length) {
      L.push('', '## Cook journal', '');
      r.journal.forEach(function (j) { L.push('- ' + S.day(j.at) + (j.rating ? ' · ' + j.rating + '/5' : '') + (j.text ? ' · ' + j.text : '')); });
    }
    if (r.src && (r.src.url || r.src.author)) L.push('', '---', 'Source: ' + [r.src.author, r.src.site, r.src.url].filter(Boolean).join(' · '));
    return L.join('\n') + '\n';
  };
  S.slug = function (s) { return String(s || 'recipe').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'recipe'; };
  // A Paprika recipe (one entry of a .paprikarecipes file).
  S.paprika = function (r, photoB64) {
    return {
      uid: r.id.toUpperCase(), name: r.title, description: r.summary, servings: r.serves + (r.yieldUnit ? ' ' + r.yieldUnit : ''),
      prep_time: P.fmtMins(r.prep), cook_time: P.fmtMins(r.cook), total_time: P.fmtMins(S.total(r)), source: r.src && (r.src.author || r.src.site) || '',
      source_url: r.src && r.src.url || '', categories: [r.course].concat(r.tags).filter(Boolean), rating: Math.round(S.rating(r)),
      ingredients: r.ings.map(function (i) { return i.group != null ? i.group + ':' : i.raw; }).join('\n'),
      directions: r.steps.map(function (s) { return s.text; }).join('\n\n'),
      notes: Object.keys(r.notes).map(function (k) { return r.notes[k]; }).join('\n'), nutritional_info: '', difficulty: '',
      created: new Date(r.created).toISOString().replace('T', ' ').slice(0, 19), photo_data: photoB64 || null, photo: photoB64 ? 'photo.jpg' : null,
      image_url: r.img || null, hash: ''
    };
  };
  // Bring recipes in from a file: our own backup, a Schema.org recipe (or a list of them).
  // Returns { recipes: n, how } and adds them; recipes already here (same id) are skipped.
  S.importJSON = function (text) {
    var data;
    try { data = JSON.parse(text); } catch (e) { return { recipes: 0, how: 'not a recipe file' }; }
    var n = 0;
    if (data && data.db && Array.isArray(data.db.recipes)) {
      var have = {};
      HM.db.recipes.forEach(function (r) { have[r.id] = 1; });
      var up = S.upgrade(data.db);
      if (!up) return { recipes: 0, how: 'not a recipe file' };
      up.recipes.forEach(function (r) { if (!have[r.id]) { HM.db.recipes.push(r); n++; } });
      up.cols.forEach(function (c) { if (!S.col(c.id)) HM.db.cols.push(c); });
      S.changed();
      return { recipes: n, how: 'backup', photos: data.photos || {} };
    }
    var list = Array.isArray(data) ? data : [data];
    list.forEach(function (o) {
      var rec = P.findRecipe(o);
      if (!rec) return;
      var x = P.fromSchema(rec, rec.url);
      S.add(S.make({ title: x.title, summary: x.summary, prep: x.prep, cook: x.cook, serves: x.serves || 4, yieldUnit: x.yieldUnit,
        course: x.course, cuisine: x.cuisine, tags: x.keywords, ings: x.ings, steps: x.steps, image: x.image },
        { type: 'file', url: x.url, site: x.site, author: x.author }, 'Opened from a file'));
      n++;
    });
    return { recipes: n, how: 'recipe file' };
  };

  // ---------- zip files (for Markdown folders and Paprika) ----------
  var CRC = null;
  S.crc32 = function (b) {
    if (!CRC) { CRC = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < b.length; i++) crc = CRC[(crc ^ b[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  };
  S.utf8 = function (s) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s);
    return new Uint8Array(Buffer.from(s, 'utf8'));
  };
  // files: [{ name, data: Uint8Array | string }]. Stored without compression: simple, and every phone opens it.
  S.zip = function (files) {
    var parts = [], central = [], off = 0;
    var u16 = function (v) { return [v & 255, (v >> 8) & 255]; }, u32 = function (v) { return [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255]; };
    files.forEach(function (f) {
      var data = typeof f.data === 'string' ? S.utf8(f.data) : f.data, name = S.utf8(f.name), crc = S.crc32(data);
      var head = [].concat([0x50, 0x4b, 3, 4], u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0));
      parts.push(new Uint8Array(head), name, data);
      central.push(new Uint8Array([].concat([0x50, 0x4b, 1, 2], u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off))), name);
      off += head.length + name.length + data.length;
    });
    var csize = central.reduce(function (a, b) { return a + b.length; }, 0);
    var end = new Uint8Array([].concat([0x50, 0x4b, 5, 6], u16(0), u16(0), u16(files.length), u16(files.length), u32(csize), u32(off), u16(0)));
    var all = parts.concat(central, [end]), len = all.reduce(function (a, b) { return a + b.length; }, 0), out = new Uint8Array(len), p = 0;
    all.forEach(function (b) { out.set(b, p); p += b.length; });
    return out;
  };
  S.gzip = function (bytes) {
    if (typeof CompressionStream !== 'undefined') {
      var cs = new CompressionStream('gzip'), w = cs.writable.getWriter();
      w.write(bytes); w.close();
      return new Response(cs.readable).arrayBuffer().then(function (b) { return new Uint8Array(b); });
    }
    return Promise.resolve(new Uint8Array(require('zlib').gzipSync(Buffer.from(bytes))));
  };
  S.b64 = function (bytes) {
    if (typeof btoa === 'undefined') return Buffer.from(bytes).toString('base64');
    var s = '', CH = 0x8000;
    for (var i = 0; i < bytes.length; i += CH) s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return btoa(s);
  };
  S.unb64 = function (s) {
    if (typeof atob === 'undefined') return new Uint8Array(Buffer.from(s, 'base64'));
    var b = atob(s), out = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
    return out;
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
