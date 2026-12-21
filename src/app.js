// Hearth & Mise: the app itself. View state, drawing, every tap (the ACT map), saving, and the bridge to the
// phone ("Native"), with stand-ins so it also runs in a desktop browser for tests.
(function (HM) {
  'use strict';
  var A = HM.APP = {}, S = HM.S, P = HM.P, U = HM.UI, E = HM.EDIT, C = HM.COOK, D = HM.D, ic = HM.Art.icon, esc = P.esc;
  A.build = '__BUILD__';
  var N = typeof window !== 'undefined' && window.Native ? window.Native : null;
  A.isNative = !!N;
  var K = HM.K, L = HM.L, KR = HM.KR, W = HM.W;
  var V = HM.V = { tab: 'lib', stack: [], sheet: null, q: '', chip: 'All', filt: {}, sort: '', scale: {}, checks: {}, cook: null, lastCook: null, gq: '', week: null, toast: null, skipped: null };
  var LS = 'hearth.db', LSP = 'hearth.photo.';

  // ---------- the phone ----------
  // Call a Native method if the phone has it. Returns its answer, or null in a browser.
  A.native = function (name) {
    var args = Array.prototype.slice.call(arguments, 1);
    try { if (N && typeof N[name] === 'function') return N[name].apply(N, args); } catch (e) { }
    return null;
  };
  // The phone calls this when something it was asked for is ready; the answer waits under the same name.
  var waiting = {};
  A.cb = function (name) {
    var raw = A.native('take', name), data = raw;
    // Files and spoken words stay plain text; the rest come as JSON.
    if (name !== 'file' && name !== 'heard') try { data = JSON.parse(raw); } catch (e) { }
    if (CB[name]) CB[name](data);
  };
  A.buzz = function (kind) {
    if (!HM.db || HM.db.set.buzz === false) return;
    if (N) A.native('haptic', kind || 'tick');
    else if (navigator.vibrate) try { navigator.vibrate(kind === 'alarm' ? [400, 200, 400, 200, 400] : kind === 'confirm' ? 18 : 8); } catch (e) { }
  };
  var wakeLock = null;
  A.awake = function (on) {
    on = on && HM.db.set.awake;
    if (N) return A.native('awake', on ? 'on' : 'off');
    try {
      if (on && navigator.wakeLock && !wakeLock) navigator.wakeLock.request('screen').then(function (l) { wakeLock = l; }).catch(function () { });
      if (!on && wakeLock) { wakeLock.release(); wakeLock = null; }
    } catch (e) { }
  };

  // Reading out loud: the phone's own voice, or the browser's.
  A.speak = function (text) {
    if (!text) return;
    if (N) return A.native('speak', String(text));
    try { if (window.speechSynthesis) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(String(text))); } } catch (e) { }
  };
  A.hush = function () {
    if (N) return A.native('hush');
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { }
  };

  // ---------- photos ----------
  var photoCache = {};
  A.photoSrc = function (id) {
    if (!id) return '';
    if (N) return 'photo/' + id + '.jpg';
    if (!photoCache[id]) try { photoCache[id] = localStorage.getItem(LSP + id) || ''; } catch (e) { }
    return photoCache[id] || '';
  };
  A.photoB64 = function (id) {
    if (N) return A.native('photoGet', id) || '';
    var s = A.photoSrc(id);
    return s ? s.replace(/^data:[^,]+,/, '') : '';
  };
  A.photoPut = function (id, b64) {
    if (N) return A.native('photoPut', id, b64);
    photoCache[id] = 'data:image/jpeg;base64,' + b64;
    try { localStorage.setItem(LSP + id, photoCache[id]); } catch (e) { }
  };
  // Ask for a photo. mode: camera or gallery. purpose decides where it goes when it arrives.
  A.pickPhoto = function (mode, purpose) {
    waiting.photo = purpose;
    if (N) return A.native('pickPhoto', mode, purpose);
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*';
    if (mode === 'camera') inp.setAttribute('capture', 'environment');
    inp.onchange = function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      var img = new Image(), url = URL.createObjectURL(f);
      img.onload = function () {
        var k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var id = S.uid('p');
        A.photoPut(id, c.toDataURL('image/jpeg', 0.85).replace(/^data:[^,]+,/, ''));
        CB.photo({ ok: true, id: id, purpose: purpose });
      };
      img.src = url;
    };
    inp.click();
  };

  // ---------- files ----------
  A.saveFile = function (name, mime, bytes) {
    var b64 = S.b64(bytes);
    if (N) return A.native('saveFile', name, mime, b64);
    var a = document.createElement('a');
    a.href = 'data:' + mime + ';base64,' + b64; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    A.toast('Saved ' + name, 'download');
  };
  A.openFile = function () {
    if (N) return A.native('openFile');
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.json,application/json,text/plain';
    inp.onchange = function () { var f = inp.files && inp.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { CB.file(String(rd.result)); }; rd.readAsText(f); };
    inp.click();
  };
  // A picture (a data: URL) to the phone's share menu, or a download in a browser.
  A.shareImage = function (url, name) {
    var b64 = String(url || '').replace(/^data:[^,]+,/, '');
    if (!b64) return;
    if (N) return A.native('shareImage', b64, name);
    try {
      var bytes = S.unb64(b64), file = typeof File === 'function' ? new File([bytes], name, { type: 'image/png' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file] }).catch(function () { });
    } catch (e) { }
    A.saveFile(name, 'image/png', S.unb64(b64));
  };
  A.share = function (text, subject) {
    if (N) return A.native('share', text, subject || 'Hearth & Mise');
    if (navigator.share) return navigator.share({ text: text, title: subject }).catch(function () { });
    try { navigator.clipboard.writeText(text); A.toast('Copied to the clipboard', 'copy'); } catch (e) { }
  };
  A.print = function (title, html) {
    if (N) return A.native('print', title, html);
    var f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;width:0;height:0;border:0';
    document.body.appendChild(f);
    f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
    setTimeout(function () { try { f.contentWindow.print(); } catch (e) { } setTimeout(function () { f.remove(); }, 1000); }, 400);
  };

  // ---------- answers from the phone ----------
  var CB = A.CB = {
    photo: function (d) {
      if (!d || !d.ok) { if (d && d.why === 'denied') A.toast('The camera needs permission', 'camera'); return; }
      var p = d.purpose || waiting.photo;
      if (p === 'draft' && V.draft) { E.grab(); V.draft.photo = d.id; V.draft.img = ''; }
      else if (p === 'journal' && V.jd) { grabJ(); V.jd.photo = d.id; }
      else if (p === 'cook' && V.cook) { V.cook.photo = d.id; }
      else if (p === 'famcard' && V.draft) { E.grab(); V.draft.famCard = d.id; V.draft.famOn = true; }
      else if (p === 'receipt') { V.ocrFor = 'receipt'; A.toast('Reading the receipt…', 'camera', 8000); if (N) A.native('ocr', d.id); else CB.ocr({ ok: false, why: 'browser' }); }
      else if (p === 'scan') { V.scanning = d.id; A.toast('Reading the page…', 'camera', 8000); if (N) A.native('ocr', d.id); else CB.ocr({ ok: false, why: 'browser' }); }
      A.render();
    },
    ocr: function (d) {
      V.toast = null;
      if (V.ocrFor === 'receipt') {
        V.ocrFor = null;
        if (!d || !d.ok) { A.toast(d && d.why === 'browser' ? 'Reading photos works on the phone; paste the words instead.' : 'Could not read that photo', 'info', 4000); return A.render(); }
        V.rcpt = HM.SH.readReceipt(d.text); V.rcptOpt = {};
        return A.render();
      }
      if (!d || !d.ok) { A.toast(d && d.why === 'browser' ? 'Scanning reads words on the phone; it is not available here.' : 'Could not read that photo', 'info', 4000); return A.render(); }
      E.scanned(d.text, V.scanning);
      A.render();
    },
    fetch: function (d) { E.fetched(d); },
    api: function (d) { KR.answer(d || { ok: false }); },
    // The Kroger sign-in window closed: the address Kroger sent it to, or nothing when it was closed.
    krsign: function (d) {
      var c = V.krcart;
      if (!d || !d.ok || !d.url) { if (c) c.busy = ''; A.toast('Kroger sign-in closed', 'info'); return A.render(); }
      var got = KR.codeFrom(d.url);
      if (!got.code || (c && c.state && got.state !== c.state)) { if (c) { c.busy = ''; c.why = got.error === 'access_denied' ? 'denied' : 'signin'; } return A.render(); }
      if (c) c.busy = 'Signing in…';
      A.render();
      KR.gotCode(got.code, function (ok, why) {
        if (c) { c.busy = ''; c.why = ok ? '' : why; }
        if (ok) { A.buzz('confirm'); A.toast('Signed in to Kroger', 'cart'); }
        A.render();
      });
    },
    grab: function (d) {
      if (!d || !d.ok) return;
      if (V.draft && V.draft.img === d.url) { V.draft.photo = d.id; A.render(); }
      else HM.db.recipes.forEach(function (r) { if (r.img === d.url && !r.photo) { r.photo = d.id; S.changed(); } });
    },
    autobak: function (d) {
      var s = HM.db.set;
      if (d && d.ok) { s.lastBak = S.day(); s.bakWhere = d.where || ''; s.bakErr = ''; if (V.bakAsk) A.toast('Backed up to ' + (d.where || 'the phone'), 'check'); }
      else { s.bakErr = (d && d.why) || 'the phone said no'; if (V.bakAsk) A.toast('Could not back up: ' + s.bakErr, 'info'); }
      V.bakAsk = false; S.changed(); A.save(); A.render();
    },
    opened: function () { A.takeOpen(); },
    saved: function (d) { A.toast(d === 'saved' ? 'Saved' : d === 'cancel' ? 'Not saved' : 'Could not save the file', d === 'saved' ? 'check' : 'info'); },
    file: function (text) {
      if (!text) return A.toast('Could not open that file', 'info');
      var res = S.importJSON(String(text));
      if (res.photos) Object.keys(res.photos).forEach(function (id) { A.photoPut(id, res.photos[id]); });
      A.toast(res.recipes ? 'Added ' + res.recipes + ' recipe' + (res.recipes > 1 ? 's' : '') : res.how === 'not a recipe file' ? 'That is not a recipe file' : 'Nothing new in that file', res.recipes ? 'check' : 'info');
      A.render();
    },
    shared: function () { A.takeShared(); },
    wave: function () { C.wave(); },
    heard: function (t) { C.heard(t); },
    listen: function (state) { if (state === 'denied') { HM.db.set.voice = false; S.changed(); A.toast('Voice needs the microphone permission', 'mic'); A.render(); } },
    timerDone: function () { C.tick(); }
  };
  // A link shared from the browser: straight to importing it.
  A.takeShared = function () {
    var s = A.native('takeShared');
    if (!s) return;
    var m = String(s).match(/https?:\/\/\S+/);
    if (!m) { V.draft = E.newDraft(); V.draft.pasteText = s; V.draft.paste = true; A.go({ s: 'edit' }); return; }
    V.imp = { url: m[0].replace(/[)\].,]+$/, ''), state: 'loading' };
    V.cook = null; V.sheet = null;
    A.go({ s: 'import' });
    A.native('fetch', V.imp.url);
  };

  // ---------- saving ----------
  var timer = null;
  A.dirty = function () { clearTimeout(timer); timer = setTimeout(A.save, 400); };
  A.save = function () {
    clearTimeout(timer);
    if (!HM.db) return;
    var json = JSON.stringify(HM.db, function (k, v) { return k.charAt(0) === '_' ? undefined : v; });
    if (N) { if (A.native('save', json) === 'fail') A.toast('The phone would not save. Is it full?', 'info'); }
    else try { localStorage.setItem(LS, json); } catch (e) { }
  };
  A.load = function () {
    var raw = N ? A.native('load') : (function () { try { return localStorage.getItem(LS); } catch (e) { return null; } })();
    var db = null;
    if (raw) try { db = S.upgrade(JSON.parse(raw)); } catch (e) { db = null; }
    if (!db) { db = S.fresh(); HM.db = db; A.save(); }
    HM.db = db;
    return db;
  };

  // ---------- navigation ----------
  A.top = function () { return V.stack[V.stack.length - 1] || null; };
  A.push = function (scr) { V.sheet = null; V.stack.push(scr); A.scrollTo0 = true; };
  A.go = function (scr) { A.push(scr); A.render(); };
  A.replace = function (scr) { V.stack.pop(); V.stack.push(scr); A.scrollTo0 = true; };
  A.back = function () {
    if (V.sheet) { closeSheet(); A.render(); return true; }
    if (V.cook && V.cook.drawer) { V.cook.drawer = false; A.render(); return true; }
    if (V.cook) { C.close(); A.render(); return true; }
    if (V.stack.length) {
      var t = V.stack.pop();
      if (t.s === 'edit') V.draft = null;
      if (t.s === 'history') { V.hopen = null; V.hcmp = null; }
      if (t.s === 'big' || t.s === 'trip') A.awake(false);
      if (t.s === 'receipt') { V.rcpt = null; V.rcptOpt = {}; }
      if (t.s === 'krrun' && V.krrun) { V.krrun.stopped = true; V.krrun = null; }
      if (t.s === 'krcheap' && V.krcheap) { V.krcheap.stopped = true; V.krcheap = null; }
      if (t.s === 'krcart' && V.krcart) { if (V.krcart.find) V.krcart.find.stopped = true; V.krcart = null; }
      A.render();
      return true;
    }
    if (V.tab !== 'lib') { V.tab = 'lib'; A.render(); return true; }
    return false;
  };
  HM.back = function () { return A.back(); };
  function closeSheet() { if (V.sheet && V.sheet.k === 'jd') V.jd = null; V.sheet = null; }
  A.sheet = function (k, extra) { V.sheet = Object.assign({ k: k }, extra || {}); A.render(); };

  // ---------- toast ----------
  var toastT = null;
  A.toast = function (text, icon, ms) {
    V.toast = { text: text, icon: icon || 'check', at: Date.now() };
    clearTimeout(toastT);
    toastT = setTimeout(function () { V.toast = null; var t = document.querySelector('.toast'); if (t) t.classList.add('out'); setTimeout(A.render, 200); }, ms || 2600);
    if (typeof document !== 'undefined') A.render();
  };

  // ---------- drawing ----------
  A.theme = function () {
    var t = HM.db.set.theme, dark = t === 'dark' || (t === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    if (V.cook || (A.top() && A.top().s === 'big')) dark = true;
    document.documentElement.classList.toggle('dark', dark);
    var bg = dark ? '#141210' : '#FAF7F2';
    if (A._bars !== bg) { A._bars = bg; A.native('bars', bg, dark ? 'false' : 'true'); }
  };
  A.screen = function () {
    if (V.cook) return C.page();
    var t = A.top();
    if (t) {
      var r = t.id ? S.get(t.id) : null;
      switch (t.s) {
        case 'recipe': return U.recipe(r);
        case 'edit': return E.page();
        case 'import': return E.importPage();
        case 'history': return r ? U.history(r) : U.recipe(null);
        case 'col': return U.colPage(t.id);
        case 'settings': return U.settings();
        case 'pantry': return U.pantry();
        case 'aisles': return U.aisles();
        case 'help': return U.help();
        case 'make': return U.make();
        case 'mise': return U.mise(r);
        case 'timeline': return U.timeline();
        case 'tools': return U.tools();
        case 'pans': return U.pans();
        case 'donep': return U.doneP();
        case 'techs': return U.techList();
        case 'swaps': return U.swapList();
        case 'leftp': return U.leftP();
        case 'prices': return U.prices();
        case 'stats': return U.stats();
        case 'dupes': return U.dupes();
        case 'big': return U.bigTimers();
        case 'learn': return U.learn();
        case 'lesson': return U.lesson(t.n);
        case 'cuts': return U.cutsP();
        case 'measure': return U.measureP();
        case 'heat': return U.heatP();
        case 'ingguide': return U.ingGuide();
        case 'safety': return U.safetyP();
        case 'kit': return U.kitP();
        case 'fixesp': return U.fixesP();
        case 'kroger': return U.kroger();
        case 'krrun': return U.krRun();
        case 'krlinks': return U.krLinks();
        case 'krcart': return U.krCart();
        case 'trip': return U.trip();
        case 'prep': return U.prepP();
        case 'people': return U.peopleP();
        case 'receipt': return U.receipt();
        case 'spendp': return U.spendP();
        case 'roulette': return U.roulette();
        case 'looksp': return U.looksP();
        case 'sales': return U.sales();
        case 'krcheap': return U.krCheap();
        case 'diary': return U.diary();
        case 'year': return U.yearP(t.y);
        case 'oopsp': return U.oopsP();
        case 'season': return U.seasonP();
        case 'science': return U.scienceP();
        case 'bakep': return U.bakeP();
        case 'gearp': return U.gearP();
      }
    }
    switch (V.tab) {
      case 'plan': return U.plan();
      case 'cook': return U.cookTab();
      case 'groc': return U.groc();
      case 'saved': return U.saved();
    }
    return U.lib();
  };
  A.sheetHTML = function () {
    var s = V.sheet;
    if (!s) return '';
    var r = s.id ? S.get(s.id) : null, inner = '';
    switch (s.k) {
      case 'add': inner = E.addSheet(); break;
      case 'filter': inner = U.filterSheet(); break;
      case 'rmenu': inner = r ? U.rmenu(r) : ''; break;
      case 'note': inner = S.get(s.rid) ? U.noteSheet(S.get(s.rid), s.id) : ''; break;
      case 'timers': inner = C.sheet(); break;
      case 'plan': inner = U.planSheet(); break;
      case 'col': inner = U.colSheet(); break;
      case 'saveto': inner = r ? U.saveToSheet(r) : ''; break;
      case 'gedit': var it = HM.db.groc.filter(function (g) { return g.id === s.id; })[0]; inner = it ? U.gEdit(it) : ''; break;
      case 'jd': inner = E.jSheet(); break;
      case 'print': inner = E.printSheet(); break;
      case 'scan': inner = '<div class="sh-h"><h2>Scan a recipe</h2></div><div class="sh-b menu"><button class="mrow big" data-act="scango" data-v="camera">' + ic('camera') + '<span><b>Take a photo</b><small>Lay the page flat in good light, and fill the frame.</small></span></button><button class="mrow big" data-act="scango" data-v="gallery">' + ic('image') + '<span><b>Pick a photo</b><small>A photo you already took of a card or page.</small></span></button><p class="hint">The words are read on your phone. Nothing is sent anywhere.</p></div>'; break;
      case 'seescan': inner = r ? E.seeScan(r) : ''; break;
      case 'confirm': inner = '<div class="sh-h"><h2>' + esc(s.title) + '</h2></div><div class="sh-b"><p>' + esc(s.text) + '</p></div><div class="sh-f"><button class="btn" data-act="closesheet">Cancel</button><button class="btn ' + (s.danger ? 'danger' : 'primary') + '" data-act="' + s.yes + '" data-id="' + esc(s.id || '') + '">' + esc(s.ok) + '</button></div>'; break;
      case 'tech': inner = U.techSheet(s.v); break;
      case 'ingi': inner = U.ingSheet(s.v); break;
      case 'fixes': inner = U.fixesSheet(); break;
      case 'readfirst': inner = r ? U.readFirst(r) : ''; break;
      case 'gear': inner = U.gearSheet(s.v); break;
      case 'oops': inner = r ? U.oopsSheet(r, s.v) : ''; break;
      case 'looks': inner = U.looksSheet(s.v); break;
      case 'fill': inner = U.fillSheet(); break;
      case 'budget': inner = U.budgetSheet(); break;
      case 'tripend': inner = U.tripEnd(); break;
      case 'person': inner = U.personSheet(s.id); break;
      case 'have': inner = U.haveSheet(); break;
      case 'makeit': inner = U.makeSheet(); break;
      case 'mkover': inner = U.mkoverSheet(s); break;
      case 'rpick': inner = U.rpickSheet(s.i); break;
      case 'spendadd': inner = U.spendSheet(); break;
      case 'cardsh': inner = r ? U.cardSheet(r) : ''; break;
      case 'tlpick': inner = U.tlPick(); break;
      case 'leftadd': inner = U.leftSheet(); break;
      case 'cost': inner = r ? U.costSheet(r) : ''; break;
      case 'price': inner = U.priceSheet(s.v); break;
      case 'baker': inner = r ? U.bakerSheet(r) : ''; break;
      case 'seecard': inner = r && r.family ? '<div class="sh-h"><h2>The original</h2></div><div class="sh-b"><img class="scanimg" alt="" src="' + esc(A.photoSrc(r.family.card || r.scan)) + '"></div>' : ''; break;
      case 'news': inner = '<div class="sh-h"><h2>' + esc(HM.NEWS.title) + '</h2></div><div class="sh-b"><ul class="newslist">' + HM.NEWS.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>'; break;
    }
    if (!inner) { V.sheet = null; return ''; }
    return '<div class="scrim" data-act="closesheet"></div><div class="sheet' + (V.cook ? ' cast' : '') + '" role="dialog"><div class="grab"></div>' + inner + '</div>';
  };
  A.dock = function () {
    if (V.cook || (A.top() && (A.top().s === 'edit' || A.top().s === 'big'))) return '';
    var ts = HM.db.timers.filter(function (t) { return !t.gone; });
    if (!ts.length) return '';
    return '<div class="tdock' + (V.stack.length ? ' high' : '') + '">' + ts.slice(0, 3).map(C.pill).join('') + '</div>';
  };
  A.render = function () {
    if (typeof document === 'undefined' || !HM.db) return;
    if (V.draft && document.querySelector('.editor')) E.grab();
    var root = document.getElementById('app'), sc = root.querySelector('.scroll'), key = sc && sc.getAttribute('data-key'), pos = sc ? sc.scrollTop : 0;
    var focus = document.activeElement, fkey = focus && (focus.getAttribute('data-in') || focus.getAttribute('data-f')), fsel = null;
    try { fsel = focus && focus.selectionStart != null ? [focus.selectionStart, focus.selectionEnd] : null; } catch (e) { }
    A.theme();
    var chrome = !V.cook && !V.stack.length;
    root.className = 'app' + (chrome ? ' has-tabs' : '') + (V.cook ? ' cooking' : '');
    root.innerHTML = '<main class="screen">' + A.screen() + '</main>' + (chrome ? U.tabs() : '') + A.dock() + A.sheetHTML() +
      (V.toast ? '<div class="toast' + (chrome ? ' up' : '') + '">' + ic(V.toast.icon) + '<span>' + esc(V.toast.text) + '</span></div>' : '');
    var nsc = root.querySelector('.scroll');
    if (nsc) {
      if (A.scrollTo0) nsc.scrollTop = 0;
      else if (nsc.getAttribute('data-key') === key) nsc.scrollTop = pos;
      else if (A.memo[nsc.getAttribute('data-key')]) nsc.scrollTop = A.memo[nsc.getAttribute('data-key')];
    }
    if (key) A.memo[key] = pos;
    A.scrollTo0 = false;
    if (fkey) {
      var el = root.querySelector('[data-in="' + fkey + '"],[data-f="' + fkey + '"]');
      if (el) { el.focus(); try { if (fsel) el.setSelectionRange(fsel[0], fsel[1]); } catch (e) { } }
    }
  };
  A.memo = {};

  // ---------- small helpers for the actions ----------
  function grabJ() {
    var j = V.jd; if (!j) return;
    var t = document.querySelector('[data-f="jtext"]'), d = document.querySelector('[data-f="jday"]');
    if (t) j.text = t.value;
    if (d) j.day = d.value;
  }
  function val(f) { var el = document.querySelector('[data-f="' + f + '"]'); return el ? el.value : ''; }
  function recipeOf(el) { return S.get(el.getAttribute('data-id')) || S.get(el.getAttribute('data-rid')) || (A.top() && S.get(A.top().id)); }
  function exportName(ext) { return 'hearth-and-mise-' + S.day() + '.' + ext; }
  function photosUsed() {
    var ids = {};
    HM.db.recipes.forEach(function (r) { if (r.photo) ids[r.photo] = 1; if (r.scan) ids[r.scan] = 1; r.journal.forEach(function (j) { if (j.photo) ids[j.photo] = 1; }); });
    return Object.keys(ids);
  }
  function addSamples() {
    var have = {};
    HM.db.recipes.forEach(function (r) { if (r.sample) have[r.sample] = 1; });
    var keep = HM.db, tmp = S.fresh();
    HM.db = keep;
    var added = tmp.recipes.filter(function (r) { return !have[r.sample]; });
    keep.recipes = keep.recipes.concat(added);
    S.changed();
    return added.length;
  }

  function reduced() { try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  // Dinner roulette: a pick, and a reel of other covers to spin past on the way.
  function spin() {
    var ro = V.roul || (V.roul = { o: {}, seen: [] });
    var res = W.roulette(ro.o, ro.seen);
    ro.none = !res;
    if (!res) { ro.id = null; return; }
    ro.id = res.id; ro.why = res.why; ro.seen.push(res.id);
    if (ro.seen.length > 8) ro.seen.shift();
    var others = HM.db.recipes.filter(function (r) { return W.isMain(r) && r.id !== res.id; });
    ro.reel = [];
    for (var k = 0; k < 7 && others.length; k++) ro.reel.push(others[Math.floor(W.rnd() * others.length)].id);
    ro.anim = !reduced() && ro.reel.length > 1;
    A.buzz('lift');
    clearTimeout(ro.t);
    if (ro.anim) ro.t = setTimeout(function () { if (V.roul) { V.roul.anim = false; A.buzz('confirm'); A.render(); } }, 1500);
  }
  function drawCard() {
    var c = V.card, r = c && S.get(c.id);
    if (!r) return;
    var style = c.style;
    U.drawCard(r, style, function (url) { if (V.card && V.card.id === r.id && V.card.style === style) { V.card.url = url; A.render(); } });
  }
  function fillStart() { return V.week || S.weekStart(); }

  function krStart(names, rid) {
    if (V.krrun && !V.krrun.done) V.krrun.stopped = true;
    var run = KR.lookup(names, function () { if (A.top() && A.top().s === 'krrun') A.render(); }, function () { if (A.top() && A.top().s === 'krrun') A.render(); });
    run.rid = rid;
    V.krrun = run;
    A.push({ s: 'krrun' });
  }

  // ---------- every tap ----------
  var ACT = A.ACT = {
    tab: function (el) { var v = el.getAttribute('data-v'); if (V.tab === v) A.scrollTo0 = true; V.tab = v; V.stack = []; V.draft = null; A.buzz('tick'); },
    back: function () { A.back(); return true; },
    open: function (el) { var id = el.getAttribute('data-id'); if (!S.get(id)) return; A.push({ s: 'recipe', id: id }); },
    fav: function (el) { var r = recipeOf(el); if (!r) return; r.fav = !r.fav; S.changed(); A.buzz('tick'); A.toast(r.fav ? 'Saved to Favorites' : 'Removed from Favorites', r.fav ? 'bookmarkOn' : 'bookmark'); return true; },
    chip: function (el) { V.chip = el.getAttribute('data-v'); A.buzz('tick'); },
    filters: function () { V.sheet = { k: 'filter' }; },
    filt: function (el) {
      var k = el.getAttribute('data-k'), v = el.getAttribute('data-v'), list = V.filt[k] || (V.filt[k] = []), i = list.indexOf(v);
      if (k === 'time') { V.filt.time = i >= 0 ? [] : [v]; } else if (i >= 0) list.splice(i, 1); else list.push(v);
      A.buzz('tick');
    },
    sort: function (el) { V.sort = el.getAttribute('data-v'); },
    clearfilt: function () { V.filt = {}; V.chip = 'All'; V.q = ''; V.sort = ''; },
    closesheet: function () { closeSheet(); },
    newsok: function () { HM.db.set.seen = HM.NEWS.id; S.changed(); },
    whatsnew: function () { V.sheet = { k: 'news' }; HM.db.set.seen = HM.NEWS.id; S.changed(); },
    settings: function () { A.push({ s: 'settings' }); },
    help: function () { A.push({ s: 'help' }); },
    pantry: function () { V.sheet = null; A.push({ s: 'pantry' }); },
    aisles: function () { A.push({ s: 'aisles' }); },
    make: function () { A.push({ s: 'make' }); },
    addsheet: function () { V.sheet = { k: 'add' }; },
    newr: function () { V.draft = E.newDraft(); A.push({ s: 'edit' }); },
    import: function () { V.imp = { url: '', state: '' }; A.push({ s: 'import' }); },
    scan: function () { V.sheet = { k: 'scan' }; },
    scango: function (el) { V.sheet = null; A.pickPhoto(el.getAttribute('data-v'), 'scan'); },
    seescan: function (el) { V.sheet = { k: 'seescan', id: el.getAttribute('data-id') }; },
    openurl: function (el) { var u = el.getAttribute('data-url'); if (!u) return true; if (N) A.native('openUrl', u); else window.open(u, '_blank'); return true; },

    // the recipe page
    serves: function (el) {
      var r = A.top() && S.get(A.top().id); if (!r) return;
      var sc = U.scaleOf(r), d = +el.getAttribute('data-d'), s = V.scale[r.id], cur = sc.serves;
      var next = d > 0 ? (cur < 1 ? cur * 2 : Math.floor(cur) + 1) : (cur > 1 ? Math.ceil(cur) - 1 : cur / 2);
      next = Math.max(r.serves * 0.25, Math.min(r.serves * 10, next));
      if (next === cur) { A.buzz('reject'); return true; }
      s.serves = next; A.buzz('tick');
    },
    mult: function (el) { var r = A.top() && S.get(A.top().id); if (!r) return; U.scaleOf(r); V.scale[r.id].serves = r.serves * +el.getAttribute('data-v'); A.buzz('seg'); },
    sys: function (el) { var r = A.top() && S.get(A.top().id); if (!r) return; U.scaleOf(r); V.scale[r.id].sys = el.getAttribute('data-v'); A.buzz('seg'); },
    check: function (el) {
      var rid = el.getAttribute('data-rid'), id = el.getAttribute('data-id'), ch = V.checks[rid] || (V.checks[rid] = {});
      ch[id] = !ch[id];
      A.buzz('tick');
      // Just the one line changes: no redraw, so the strike-through can draw itself.
      document.querySelectorAll('[data-act="check"][data-id="' + id + '"]').forEach(function (x) { x.classList.toggle('done', !!ch[id]); });
      return true;
    },
    rmenu: function (el) { V.sheet = { k: 'rmenu', id: el.getAttribute('data-id') }; },
    edit: function (el) { var r = recipeOf(el); if (!r) return; V.draft = E.draftOf(r); A.push({ s: 'edit' }); },
    history: function (el) { var r = recipeOf(el); if (!r) return; V.hopen = r.vers.length; V.hcmp = 'prev'; A.push({ s: 'history', id: r.id }); },
    hopen: function (el) { var n = +el.getAttribute('data-v'); V.hopen = V.hopen === n ? -1 : n; },
    hcmp: function (el) { V.hcmp = el.getAttribute('data-v'); },
    revert: function (el) {
      var r = S.get(el.getAttribute('data-id')), n = +el.getAttribute('data-v');
      if (r && S.revert(r, n)) { V.hopen = r.vers.length; A.toast('Back to version ' + n + ', saved as version ' + r.vers.length, 'history'); }
    },
    fork: function (el) { var r = recipeOf(el); if (!r) return; var c = S.fork(r); V.stack = V.stack.filter(function (x) { return x.s !== 'recipe' || x.id !== r.id; }); A.push({ s: 'recipe', id: c.id }); A.toast('Made your own version. The original is unchanged.', 'fork'); },
    forkv: function (el) {
      var r = S.get(el.getAttribute('data-id')), n = +el.getAttribute('data-v'), v = r && r.vers.filter(function (x) { return x.n === n; })[0];
      if (!v) return;
      var s = v.snap, c = S.make({ title: s.title + ' (v' + n + ')', summary: s.summary, prep: s.prep, cook: s.cook, serves: s.serves, yieldUnit: s.yieldUnit, course: s.course, cuisine: s.cuisine, tags: s.tags, ings: s.ings, steps: S.snapSteps(s), photo: r.photo, image: r.img, art: r.art, forkOf: r.id }, { type: 'fork', url: r.src.url, site: r.src.site }, 'Copied from version ' + n + ' of "' + r.title + '"');
      S.add(c); A.push({ s: 'recipe', id: c.id }); A.toast('Copied as a new recipe', 'copy');
    },
    delr: function (el) { var r = recipeOf(el); if (!r) return; V.sheet = { k: 'confirm', title: 'Delete this recipe?', text: '"' + r.title + '", its notes, journal and every version will be gone. A backup file from Settings keeps a copy.', ok: 'Delete', yes: 'delr2', id: r.id, danger: true }; },
    delr2: function (el) { var r = S.get(el.getAttribute('data-id')); if (!r) return; S.remove(r); V.sheet = null; V.stack = V.stack.filter(function (x) { return x.id !== r.id; }); A.toast('Deleted', 'trash'); },
    togroc: function (el) {
      var r = recipeOf(el); if (!r) return;
      var sc = U.scaleOf(r), res = S.toGrocery(r, sc.f);
      V.sheet = null; V.skipped = res.skipped;
      A.toast('Added ' + (res.added + res.merged) + ' to your grocery list' + (res.skipped.length ? ', left off ' + res.skipped.length + ' staple' + (res.skipped.length > 1 ? 's' : '') : ''), 'cart');
      A.buzz('confirm');
    },
    sharer: function (el) {
      var r = recipeOf(el); if (!r) return;
      var sc = U.scaleOf(r), t = r.title + '\n\n' + r.ings.map(function (i) { return i.group != null ? '\n' + i.group.toUpperCase() : '• ' + P.lineText(i, sc.f, sc.sys); }).join('\n') + '\n\n' + r.steps.map(function (s, n) { return (n + 1) + '. ' + s.text; }).join('\n') + (r.src && r.src.url ? '\n\n' + r.src.url : '');
      V.sheet = null; A.share(t, r.title); return true;
    },
    print: function (el) { V.pr = { id: (recipeOf(el) || {}).id }; V.sheet = { k: 'print' }; },
    doprint: function (el) {
      var r = S.get(V.pr && V.pr.id); if (!r) return;
      var sc = U.scaleOf(r); V.sheet = null;
      A.print(r.title, E.printDoc([r], el.getAttribute('data-v'), r.title, sc.f, sc.sys));
    },
    printall: function () { A.print('My Cookbook', E.printDoc(HM.db.recipes.slice().sort(function (a, b) { return a.title.localeCompare(b.title); }), 'book', (HM.db.set.name ? HM.db.set.name + '’s' : 'My') + ' Cookbook')); return true; },
    printcol: function (el) {
      var id = el.getAttribute('data-id'), c = id === 'fav' ? { name: 'Favorites' } : S.col(id), list = id === 'fav' ? HM.db.recipes.filter(function (r) { return r.fav; }) : S.inCol(c);
      if (!list.length) { A.toast('Nothing to print in here yet', 'info'); return; }
      A.print(c.name, E.printDoc(list, 'book', c.name)); return true;
    },
    note: function (el) { V.sheet = { k: 'note', rid: el.getAttribute('data-rid'), id: el.getAttribute('data-id') }; A.buzz('lift'); },
    notesave: function (el) { var r = S.get(el.getAttribute('data-rid')); if (!r) return; S.note(r, el.getAttribute('data-id'), val('note')); V.sheet = null; A.toast('Note saved', 'note'); },
    notedel: function (el) { var r = S.get(el.getAttribute('data-rid')); if (!r) return; S.note(r, el.getAttribute('data-id'), ''); V.sheet = null; },
    allj: function (el) { V.allJ = el.getAttribute('data-id'); },
    logcook: function (el) { var r = recipeOf(el); if (!r) return; V.jd = { rid: r.id, rating: 0, text: '', photo: '', day: S.day() }; V.sheet = { k: 'jd' }; },
    jedit: function (el) {
      var r = S.get(el.getAttribute('data-rid')), j = r && r.journal.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0];
      if (!j) return;
      V.jd = { rid: r.id, id: j.id, rating: j.rating, text: j.text, photo: j.photo, day: S.day(j.at) }; V.sheet = { k: 'jd' };
    },
    jstar: function (el) { grabJ(); var n = +el.getAttribute('data-n'); V.jd.rating = V.jd.rating === n ? 0 : n; A.buzz('tick'); },
    jphoto: function (el) { grabJ(); A.pickPhoto(el.getAttribute('data-v'), 'journal'); return true; },
    jsave: function () {
      grabJ(); var j = V.jd, r = j && S.get(j.rid); if (!r) return;
      var at = j.day ? S.dateOf(j.day).getTime() + 12 * 3600e3 : S.now();
      if (j.id) {
        var e = r.journal.filter(function (x) { return x.id === j.id; })[0];
        if (e) { e.rating = j.rating; e.text = j.text; e.photo = j.photo; e.at = at; r.journal.sort(function (a, b) { return b.at - a.at; }); if (j.rating) r.rating = j.rating; S.changed(); }
      } else S.cooked(r, { rating: j.rating, text: j.text, photo: j.photo, at: at });
      V.jd = null; V.sheet = null; A.toast('Saved to your cook journal', 'note');
    },
    jdel: function () {
      var j = V.jd, r = j && S.get(j.rid); if (!r) return;
      r.journal = r.journal.filter(function (x) { return x.id !== j.id; }); r.cooked = Math.max(0, (r.cooked || 1) - 1); S.changed();
      V.jd = null; V.sheet = null;
    },
    saveto: function (el) { V.sheet = { k: 'saveto', id: recipeOf(el).id }; },
    saveto1: function (el) { var c = S.col(el.getAttribute('data-id')); if (!c) return; var on = S.toggleIn(c, el.getAttribute('data-rid')); A.buzz('tick'); A.toast(on ? 'Saved to ' + c.name : 'Removed from ' + c.name, 'folder'); },
    planit: function (el) { var r = recipeOf(el); V.padd = { day: S.day(), slot: 'Dinner', kind: 'r', rid: r.id, serves: r.serves }; V.sheet = { k: 'plan' }; },

    // timers
    timer: function (el) {
      var sec = +el.getAttribute('data-sec'), label = el.getAttribute('data-label') || 'Timer', key = el.getAttribute('data-tid');
      var rid = V.cook ? V.cook.id : (A.top() && A.top().id) || '';
      C.start(sec, label, rid, key);
      A.buzz('confirm');
      A.toast('Timer: ' + P.fmtDur(sec), 'timer');
      if (N && A.native('notifAllowed') === 'false' && !HM.db.set.askedNotif) { HM.db.set.askedNotif = true; S.changed(); A.native('askNotif'); }
    },
    timers: function () { V.sheet = { k: 'timers' }; },
    tpause: function (el) { var t = C.get(el.getAttribute('data-id')); if (t) C.pause(t); },
    tplus: function (el) { var t = C.get(el.getAttribute('data-id')); if (t) C.add(t, 60); A.buzz('tick'); },
    tstop: function (el) { var t = C.get(el.getAttribute('data-id')); if (t) C.stop(t); A.buzz('tick'); },
    // ---------- new cooks ----------
    learn: function () { A.push({ s: 'learn' }); },
    lesson: function (el) { A.push({ s: 'lesson', n: +el.getAttribute('data-n') }); },
    lessongo: function (el) { var l = D.lessons[+el.getAttribute('data-n') - 1], r = l && L.ensure(l.key); if (r) A.push({ s: 'recipe', id: r.id }); },
    lessoncook: function (el) { var l = D.lessons[+el.getAttribute('data-n') - 1], r = l && L.ensure(l.key); if (!r) return; U.scaleOf(r); C.open(r, 0); A.buzz('heavy'); },
    learnhide: function () { HM.db.set.learnHide = true; S.changed(); A.toast('Learn to cook is still on the Cook tab', 'book'); },
    cuts: function () { A.push({ s: 'cuts' }); },
    measure: function () { A.push({ s: 'measure' }); },
    heat: function () { A.push({ s: 'heat' }); },
    ingguide: function () { V.ingq = ''; A.push({ s: 'ingguide' }); },
    safety: function () { V.sheet = null; A.push({ s: 'safety' }); },
    kit: function () { A.push({ s: 'kit' }); },
    kitchk: function (el) { var id = el.getAttribute('data-id'), k = HM.db.kit; if (k[id]) delete k[id]; else k[id] = 1; S.changed(); A.buzz('tick'); },
    kitgroc: function () {
      var n = 0;
      D.kit.pantry.forEach(function (x) { if (!HM.db.kit['pantry:' + x[0]] && S.grocAdd(x[1])) n++; });
      A.toast('Added ' + n + ' to the grocery list', 'cart');
    },
    fixes: function () { var cr = V.cook && S.get(V.cook.id); V.fixo = null; V.fixtab = cr && HM.G.isBaking(cr) ? 'bake' : (V.fixtab || 'cook'); V.sheet = { k: 'fixes' }; A.buzz('lift'); },
    fixesp: function () { V.fixo = null; A.push({ s: 'fixesp' }); },
    fixo: function (el) { var v = el.getAttribute('data-v'); V.fixo = V.fixo === v ? null : v; A.buzz('tick'); },
    ingi: function (el) { V.sheet = { k: 'ingi', v: el.getAttribute('data-v') }; A.buzz('lift'); },
    bopen: function (el) { var id = el.getAttribute('data-id'), b = V.bopen || (V.bopen = {}); b[id] = !b[id]; },

    // ---------- Kroger ----------
    kroger: function () { V.sheet = null; V.kr = {}; A.push({ s: 'kroger' }); },
    krforget: function () { var st = HM.db.set; st.krId = ''; st.krSecret = ''; st.krLoc = ''; st.krLocName = ''; KR.signOut(); KR.forget(); S.changed(); V.kr = {}; },
    krfind: function () {
      var zip = HM.db.set.krZip;
      if (!/^\d{5}$/.test(zip || '')) { A.toast('Type a 5-digit zip code', 'info'); return true; }
      V.kr = { busy: true };
      KR.stores(zip, function (list, why) { V.kr = { stores: list || null, why: list ? '' : why }; A.render(); });
    },
    krstore: function (el) { var st = HM.db.set; st.krLoc = el.getAttribute('data-id'); st.krLocName = el.getAttribute('data-name'); S.changed(); A.buzz('confirm'); A.toast('Prices will come from ' + st.krLocName.split(',')[0], 'cart'); },
    krrecipe: function (el) {
      var r = recipeOf(el); if (!r) return;
      if (!KR.hasStore()) return ACT.kroger();
      V.sheet = null;
      krStart(KR.needs(r, false).length ? KR.needs(r, false) : KR.needs(r, true), r.id);
    },
    krall: function () {
      if (!KR.hasStore()) return ACT.kroger();
      var names = K.priceList().filter(function (x) { return (!K.priceOf(x.name) && !S.isStaple(x.key)) || KR.doubt(x.name); }).slice(0, 30).map(function (x) { return x.name; });
      krStart(names, '');
    },
    // ---------- planning ----------
    prep: function () { A.push({ s: 'prep' }); },
    prepchk: function (el) { var k = S.weekStart() + ':' + el.getAttribute('data-id'), d = HM.db.prepDone; if (d[k]) delete d[k]; else d[k] = S.day(); S.changed(); A.buzz('tick'); },
    people: function () { A.push({ s: 'people' }); },
    person: function (el) { V.pdraft = null; V.sheet = { k: 'person', id: el.getAttribute('data-id') || '' }; },
    pall: function (el) { var d = V.pdraft, a = el.getAttribute('data-v'), i = d.allergy.indexOf(a); if (i >= 0) d.allergy.splice(i, 1); else d.allergy.push(a); A.buzz('tick'); },
    psave2: function (el) {
      var d = V.pdraft, id = el.getAttribute('data-id'); if (!d) return;
      var name = P.clean(d.name); if (!name) { A.toast('Add a name', 'info'); return; }
      var p = id ? HM.db.people.filter(function (x) { return x.id === id; })[0] : null;
      if (!p) { p = { id: S.uid('u') }; HM.db.people.push(p); }
      p.name = name; p.allergy = d.allergy.slice(); p.avoid = d.avoid.split(/[,;]/).map(function (x) { return P.clean(x); }).filter(Boolean);
      S.changed(); V.pdraft = null; V.sheet = null; A.buzz('confirm');
    },
    pdel: function (el) { var id = el.getAttribute('data-id'); HM.db.people = HM.db.people.filter(function (x) { return x.id !== id; }); S.changed(); V.pdraft = null; V.sheet = null; },
    burners: function (el) { var s = HM.db.set; s.burners = Math.max(1, Math.min(8, (s.burners || 4) + +el.getAttribute('data-d'))); S.changed(); A.buzz('tick'); },
    dinneroff: function () { HM.db.set.dinnerAt = ''; S.changed(); A.remindSync(); },
    tlwith: function (el) { V.tl = { ids: [el.getAttribute('data-id'), el.getAttribute('data-v')], at: '' }; A.push({ s: 'timeline' }); },
    tlgroc: function () {
      var g = +(V.tl && V.tl.guests) || 0, n = 0;
      (V.tl ? V.tl.ids : []).map(S.get).filter(Boolean).forEach(function (r) { S.toGrocery(r, g ? g / (r.serves || 1) : 1); n++; });
      A.buzz('confirm'); A.toast('Added ' + n + ' dish' + (n === 1 ? '' : 'es') + ' to the grocery list', 'cart');
    },
    // ---------- shopping ----------
    gsort: function (el) { HM.db.set.gsort = el.getAttribute('data-v') === 'kr' ? 'kr' : 'shop'; S.changed(); A.buzz('seg'); },
    gfindaisle: function () {
      if (!KR.hasStore() || V.gaisle) return;
      var names = HM.db.groc.filter(function (g) { return !g.chk && !KR.aisleOf(g.name); }).map(function (g) { return g.name; });
      if (!names.length) return;
      V.gaisle = KR.linkAll(names, function () { A.render(); }, function (run) { V.gaisle = null; if (run.why) A.toast(KR.why(run.why), 'info'); A.render(); });
    },
    trip: function () { A.push({ s: 'trip' }); A.awake(true); A.buzz('confirm'); },
    tripend: function () { V.sheet = { k: 'tripend' }; },
    tripclr: function () { V.tripClear = V.tripClear === false; },
    tripsave: function () {
      var paid = +val('paid') || 0, n = HM.SH.endTrip(paid, V.tripClear !== false);
      V.sheet = null; if (A.top() && A.top().s === 'trip') { V.stack.pop(); A.awake(false); }
      A.buzz('confirm'); A.toast(paid ? 'Saved ' + K.money(paid) + ' for ' + n + ' thing' + (n === 1 ? '' : 's') : 'Shopping done', 'check');
    },
    receipt: function () {
      V.sheet = null; V.rcpt = null; V.rcptOpt = {};
      if (A.top() && A.top().s === 'trip') { HM.SH.endTrip(0, false); }
      A.push({ s: 'receipt' });
    },
    rcam: function () {
      if (!N) { A.toast('Photos are read on the phone. Paste the words below to try it here.', 'info', 4000); return; }
      waiting.photo = 'receipt'; A.native('pickPhoto', 'camera', 'receipt');
    },
    rread: function () { var t = val('rtext'); if (!t.trim()) return; V.rcpt = HM.SH.readReceipt(t); V.rcptOpt = {}; },
    rpick: function (el) { V.sheet = { k: 'rpick', i: +el.getAttribute('data-i') }; },
    rset: function (el) { var x = V.rcpt && V.rcpt.items[+el.getAttribute('data-i')]; if (x) { x.food = el.getAttribute('data-v'); x.on = !!x.food; } V.sheet = null; A.buzz('tick'); },
    ropt: function (el) { var o = V.rcptOpt || (V.rcptOpt = {}), k = el.getAttribute('data-k'); o[k] = o[k] === false; A.buzz('tick'); },
    rsave: function () {
      var r = V.rcpt, o = V.rcptOpt || {}; if (!r) return;
      var total = o.total != null ? +o.total : r.total;
      var res = HM.SH.saveReceipt(r, { prices: o.prices !== false, pantry: o.pantry !== false, check: o.check !== false, spend: o.spend !== false, total: total });
      V.rcpt = null; V.rcptOpt = {}; V.stack.pop();
      A.buzz('confirm');
      A.toast([res.prices ? res.prices + ' price' + (res.prices === 1 ? '' : 's') : '', res.pantry ? res.pantry + ' in the pantry' : '', res.spent ? K.money(res.spent) + ' spent' : ''].filter(Boolean).join(', ') || 'Nothing to save', 'check', 4000);
    },
    spendp: function () { A.push({ s: 'spendp' }); },
    spendadd: function () { V.sheet = { k: 'spendadd' }; },
    spendsave: function () {
      var e = S.spendAdd(val('spamt'), { day: val('spday') || S.day(), note: P.clean(val('spnote')), from: 'typed' });
      if (!e) { A.toast('Type what you paid', 'info'); return; }
      V.sheet = null; A.buzz('confirm');
    },
    spenddel: function (el) { var id = el.getAttribute('data-id'); HM.db.spend = HM.db.spend.filter(function (e) { return e.id !== id; }); S.changed(); A.buzz('tick'); },
    watch: function (el) {
      var n = el.getAttribute('data-v'), on = HM.SH.watch(n, !HM.SH.watching(n));
      A.buzz('tick'); A.watchSync();
      if (on) A.toast(KR.cartPick(n) ? 'You\'ll hear when ' + KR.term(n) + ' is on sale' : 'Get its price from Kroger first, so there is a product to watch', 'bell', 3500);
    },
    // Add to Kroger cart, from the grocery list.
    krcart: function () {
      V.krcart = { q: {}, off: {}, busy: '', why: '', added: null, state: '' };
      A.push({ s: 'krcart' });
    },
    krcq: function (el) { var c = V.krcart, id = el.getAttribute('data-id'), d = +el.getAttribute('data-d'); if (!c) return; c.q[id] = Math.max(1, Math.min(24, U.cartQty(id) + d)); A.buzz('tick'); },
    krcoff: function (el) { var c = V.krcart, id = el.getAttribute('data-id'); if (!c) return; c.off[id] = !c.off[id]; A.buzz('tick'); },
    krsignin: function () {
      var c = V.krcart || (V.krcart = { q: {}, off: {}, busy: '', why: '', added: null, state: '' });
      if (!KR.ready()) return ACT.kroger();
      c.state = 'hm' + Date.now().toString(36);
      c.why = '';
      if (!N || typeof N.krSignIn !== 'function') { c.why = 'phone'; return; }
      c.busy = 'Waiting for Kroger sign-in…';
      A.native('krSignIn', KR.signInUrl(c.state), KR.REDIRECT);
    },
    krsignout: function () { KR.signOut(); A.toast('Signed out of Kroger', 'cart'); },
    krcfind: function () {
      var c = V.krcart; if (!c) return;
      var names = U.cartRows().filter(function (x) { return !x.pick; }).map(function (x) { return x.it.name; });
      if (!names.length) return;
      var redraw = function () { if (A.top() && A.top().s === 'krcart') A.render(); };
      c.find = KR.linkAll(names, redraw, function (run) { c.find = null; c.why = run.why || ''; redraw(); });
    },
    krcgo: function () {
      var c = V.krcart; if (!c || c.busy) return true;
      var rows = U.cartRows().filter(function (x) { return x.pick && !c.off[x.it.id]; });
      if (!rows.length) return;
      c.busy = 'Adding to your cart…'; c.why = '';
      KR.cartAdd(rows.map(function (x) { return { upc: x.pick.upc, quantity: U.cartQty(x.it.id) }; }), function (ok, why) {
        c.busy = '';
        if (ok) { c.added = rows.map(function (x) { return x.it.id; }); A.buzz('confirm'); A.toast('Added ' + rows.length + ' item' + (rows.length === 1 ? '' : 's') + ' to your Kroger cart', 'cart'); }
        else c.why = why;
        if (A.top() && A.top().s === 'krcart') A.render();
      });
    },
    krcchk: function () {
      var c = V.krcart; if (!c || !c.added) return;
      HM.db.groc.forEach(function (g) { if (c.added.indexOf(g.id) >= 0) g.chk = true; });
      S.changed(); A.buzz('confirm'); V.krcart = null; V.stack.pop();
      A.toast('Checked off what went in the cart', 'check');
    },
    // Every food's page on kroger.com (Settings, Grocery).
    krlinks: function () {
      A.push({ s: 'krlinks' });
      if (KR.hasStore() && !(V.krlinks && !V.krlinks.done && !V.krlinks.stopped) && KR.linkNames(false).length) ACT.krlinkgo({ getAttribute: function () { return ''; } });
    },
    krlinkgo: function (el) {
      if (!KR.hasStore()) return ACT.kroger();
      if (V.krlinks && !V.krlinks.done) V.krlinks.stopped = true;
      var names = KR.linkNames(el.getAttribute('data-v') === 'all');
      if (!names.length) return;
      var redraw = function () { if (A.top() && A.top().s === 'krlinks') A.render(); };
      V.krlinks = KR.linkAll(names, redraw, function (run) {
        var n = run.items.filter(function (x) { return x.page; }).length;
        if (!run.why) A.toast('Found ' + n + ' Kroger page' + (n === 1 ? '' : 's'), 'cart');
        redraw();
      });
    },
    krlinkstop: function () { if (V.krlinks) { V.krlinks.stopped = true; V.krlinks.done = true; } A.buzz('tick'); },
    // Look again at Kroger prices that look like the wrong product (one, or all of them).
    krredo: function (el) {
      if (!KR.hasStore()) return ACT.kroger();
      var one = el.getAttribute('data-v');
      var names = one ? [one] : KR.doubts().map(function (x) { return x.name; });
      if (!names.length) return;
      V.sheet = null;
      krStart(names, '');
    },
    krsel: function (el) { var run = V.krrun, x = run && run.items[+el.getAttribute('data-i')], j = +el.getAttribute('data-p'); if (!x) return; x.pick = x.pick === j ? -1 : j; A.buzz('tick'); },
    krsave: function () {
      var run = V.krrun; if (!run || !run.done) return;
      var n = KR.save(run);
      V.krrun = null; V.stack.pop();
      A.toast('Saved ' + n + ' price' + (n === 1 ? '' : 's') + ' from Kroger', 'cart');
    },

    // taste, and what done looks like
    cktaste: function (el) {
      var t = document.querySelector('[data-f="cknote"]'); if (t) V.cook.note = t.value;
      var v = el.getAttribute('data-v'), list = V.cook.taste || (V.cook.taste = []), i = list.indexOf(v);
      if (i >= 0) list.splice(i, 1); else if (v === 'right') V.cook.taste = ['right']; else { if (list.indexOf('right') >= 0) list.splice(list.indexOf('right'), 1); list.push(v); }
      A.buzz('tick');
    },
    looks: function (el) { V.sheet = { k: 'looks', v: el.getAttribute('data-v') }; A.buzz('lift'); },
    looksp: function () { V.lookOpen = null; A.push({ s: 'looksp' }); },
    lookopen: function (el) { var v = el.getAttribute('data-v'); V.lookOpen = V.lookOpen === v ? null : v; A.buzz('tick'); },
    // dinner roulette
    roulette: function () { V.sheet = null; V.roul = { o: (V.roul && V.roul.o) || {}, seen: [] }; spin(); A.push({ s: 'roulette' }); },
    spin: function () { spin(); },
    roulo: function (el) { var k = el.getAttribute('data-v'), ro = V.roul; ro.o[k] = !ro.o[k]; ro.seen = []; spin(); },
    rouplan: function () {
      var r = V.roul && S.get(V.roul.id); if (!r) return;
      S.planAdd(S.day(), 'Dinner', r.id, r.serves); A.buzz('confirm');
      A.toast(r.title + ' is tonight\'s dinner', 'cal');
    },
    // the week in one tap, and the budget
    planfill: function () { V.fill = W.fillWeek(fillStart(), {}, {}); V.sheet = { k: 'fill' }; A.buzz('lift'); },
    fillall: function () { var cur = (V.fill && V.fill.picks || []).map(function (x) { return x.rid; }); V.fill = W.fillWeek(fillStart(), {}, { avoid: cur.length > 3 ? cur.slice(0, 2) : [] }); A.buzz('tick'); },
    fillre: function (el) {
      var day = el.getAttribute('data-v'), keep = {}, old = '';
      (V.fill.picks || []).forEach(function (x) { if (x.day !== day) keep[x.day] = x.rid; else old = x.rid; });
      var next = W.fillWeek(fillStart(), keep, { avoid: [old] });
      if (!next.picks.some(function (x) { return x.day === day; })) { A.toast('Nothing else to pick for that day', 'info'); return; }
      V.fill = next; A.buzz('tick');
    },
    fillok: function () {
      var n = W.fillSave(V.fill); V.fill = null; V.sheet = null; A.buzz('confirm');
      A.toast('Planned ' + n + ' dinner' + (n === 1 ? '' : 's'), 'cal');
    },
    budget: function () { V.sheet = { k: 'budget' }; },
    budgetsave: function () { var b = +val('budget'); if (!(b > 0)) { A.toast('Type an amount', 'info'); return true; } HM.db.set.budget = Math.round(b * 100) / 100; S.changed(); V.sheet = null; A.toast('Budget set to ' + K.money(HM.db.set.budget) + ' a week', 'cart'); },
    budgetoff: function () { HM.db.set.budget = 0; S.changed(); V.sheet = null; A.toast('Budget off', 'cart'); },
    // Kroger: sales and cheaper picks
    sales: function () { var s = HM.db.sales; if (s) { s.seen = s.at; S.changed(); } V.saleWhy = ''; A.push({ s: 'sales' }); },
    salecheck: function () {
      V.saleBusy = true; V.saleWhy = '';
      KR.checkSales(true, function (s, why) { V.saleBusy = false; V.saleWhy = s ? '' : why; if (s) s.seen = s.at; A.render(); });
    },
    saleadd: function (el) { var it = S.grocAdd(el.getAttribute('data-v')); A.buzz('confirm'); A.toast(it ? 'Added ' + it.name + ' to your list' : 'Could not add that', 'cart'); return !it; },
    saleprice: function (el) {
      var s = HM.db.sales, x = s && s.items.filter(function (i) { return i.key === el.getAttribute('data-v'); })[0]; if (!x) return;
      var e = K.priceSet(x.name, x.promo.toFixed(2), KR.amount(x.size) || '1');
      if (e) { e.from = 'Kroger'; e.what = x.what; e.sale = true; S.changed(); }
      A.toast('Sale price saved for ' + x.name, 'cart');
    },
    krcheap: function () {
      if (!KR.hasStore()) return ACT.kroger();
      var names = HM.db.groc.filter(function (g) { return !g.chk && !S.isStaple(g.key); }).slice(0, 15).map(function (g) { return g.name; });
      if (!names.length) { A.toast('Nothing left to buy on the list', 'info'); return true; }
      if (V.krcheap) V.krcheap.stopped = true;
      V.krcheap = KR.cheaper(names, function () { if (A.top() && A.top().s === 'krcheap') A.render(); }, function () { if (A.top() && A.top().s === 'krcheap') A.render(); });
      A.push({ s: 'krcheap' });
    },
    cheapuse: function (el) {
      var run = V.krcheap, x = run && run.items.filter(function (i) { return i.key === el.getAttribute('data-v'); })[0]; if (!x || !x.alt) return;
      KR.use(x.name, x.alt); x.used = true; A.buzz('confirm'); A.toast('Price saved: ' + K.money(KR.priceOf(x.alt)) + ' for ' + (KR.amount(x.alt.size) || '1'), 'cart');
    },
    // the diary and the year
    diary: function () { A.push({ s: 'diary' }); },
    dmode: function (el) { V.dmode = el.getAttribute('data-v'); A.buzz('seg'); },
    year: function (el) {
      var y = el.getAttribute('data-v') || S.day().slice(0, 4);
      if (W.yearDue() === y) { HM.db.set.yearSeen = y; S.changed(); }
      if (A.top() && A.top().s === 'year') A.replace({ s: 'year', y: y }); else A.push({ s: 'year', y: y });
    },
    yearhide: function (el) { HM.db.set.yearSeen = el.getAttribute('data-v'); S.changed(); },
    yearshare: function (el) { A.share(W.yearText(W.year(el.getAttribute('data-v'))), 'My year in the kitchen'); return true; },
    // recipe cards as pictures
    cardr: function (el) { var r = recipeOf(el); if (!r) return; U.scaleOf(r); V.card = { id: r.id, style: (V.card && V.card.style) || 'linen', url: '' }; V.sheet = { k: 'cardsh', id: r.id }; drawCard(); },
    cardstyle: function (el) { if (!V.card) return; V.card.style = el.getAttribute('data-v'); V.card.url = ''; A.buzz('seg'); drawCard(); },
    cardshare: function () { var c = V.card, r = c && S.get(c.id); if (!r || !c.url) return true; A.shareImage(c.url, S.slug(r.title) + '.png'); return true; },
    cardsave: function () { var c = V.card, r = c && S.get(c.id); if (!r || !c.url) return true; A.saveFile(S.slug(r.title) + '.png', 'image/png', S.unb64(c.url.replace(/^data:[^,]+,/, ''))); return true; },

    tquick: function (el) { var m = +el.getAttribute('data-v'); C.start(m * 60, m < 60 ? m + ' minute timer' : '1 hour timer', ''); A.buzz('confirm'); },

    // Cook Mode
    cook: function (el) {
      var r = recipeOf(el); if (!r || !r.steps.length) { A.toast('This recipe has no steps yet', 'info'); return; }
      U.scaleOf(r);
      // The first time this session: read it all first.
      var rs = V.readSeen || (V.readSeen = {});
      if (HM.G.on() && !rs[r.id] && !el.getAttribute('data-step')) { rs[r.id] = 1; V.sheet = { k: 'readfirst', id: r.id }; A.buzz('lift'); return; }
      C.open(r, +el.getAttribute('data-step') || 0); V.sheet = null; A.buzz('heavy');
    },
    cookgo: function (el) { var r = recipeOf(el); if (!r) return; (V.readSeen || (V.readSeen = {}))[r.id] = 1; U.scaleOf(r); C.open(r, 0); V.sheet = null; A.buzz('heavy'); },
    readfirst: function (el) { var r = recipeOf(el); if (r) { V.sheet = { k: 'readfirst', id: r.id }; A.buzz('lift'); } },
    gopen: function (el) { var g = V.gopen || (V.gopen = {}), id = el.getAttribute('data-id'); g[id] = !g[id]; A.buzz('tick'); },
    aheadt: function (el) { ACT.timer(el); },
    gateyes: function () { var c = V.cook; if (!c) return; (c.asked || (c.asked = {}))[c.step] = true; c.ask = false; C.go(1); return true; },
    gateno: function () { var c = V.cook; if (!c) return; c.ask = false; A.buzz('tick'); A.toast('Take your time. Tap Next when it is ready.', 'clock', 2500); },
    oops: function (el) { var r = recipeOf(el) || (V.cook && S.get(V.cook.id)); if (!r || !V.cook) return; V.oopsPick = ''; V.oopsText = ''; V.sheet = { k: 'oops', id: r.id, v: r.steps[V.cook.step].id }; A.buzz('lift'); },
    oopspick: function (el) { var t = document.querySelector('[data-f="oopstext"]'); if (t) V.oopsText = t.value; V.oopsPick = el.getAttribute('data-v'); A.buzz('tick'); },
    oopssave: function (el) {
      var r = recipeOf(el); if (!r || !V.oopsPick) return;
      HM.G.oopsAdd(r, el.getAttribute('data-v'), V.oopsPick, val('oopstext'));
      V.sheet = null; V.oopsPick = ''; V.oopsText = '';
      A.buzz('confirm'); A.toast('Noted. This step will remind you next time.', 'note', 3000);
    },
    oopsfix: function (el) { var r = recipeOf(el); if (!r) return; HM.G.oopsFix(r, el.getAttribute('data-id')); A.buzz('confirm'); A.toast('Good. Kept in the mistake notebook.', 'check', 2500); },
    oopsp: function () { A.push({ s: 'oopsp' }); },
    gear: function (el) { var k = el.getAttribute('data-v'); if (!HM.D.gear[k]) return; V.sheet = { k: 'gear', v: k }; A.buzz('lift'); },
    gearp: function () { V.sheet = null; A.push({ s: 'gearp' }); },
    season: function () { A.push({ s: 'season' }); },
    science: function () { A.push({ s: 'science' }); },
    bakep: function () { V.fixo = null; A.push({ s: 'bakep' }); },
    fixtab: function (el) {
      var t = el.getAttribute('data-v');
      V.fixtab = t; V.fixo = null; A.buzz('seg');
      // From a recipe's baking note: open the problems straight on the Baking tab.
      if (!V.sheet && !(A.top() && A.top().s === 'fixesp')) A.push({ s: 'fixesp' });
    },
    panset: function (el) { HM.db.set.pan = el.getAttribute('data-v'); S.changed(); A.buzz('seg'); },
    ckgo: function (el) { C.go(+el.getAttribute('data-d')); return true; },
    ckdrawer: function () { V.cook.drawer = !V.cook.drawer; },
    ckwave: function () { HM.db.set.wave = !HM.db.set.wave; S.changed(); C.sensors(true); A.toast(HM.db.set.wave ? 'Wave a hand over the top of the phone for the next step' : 'Waving off', 'wave', 3500); },
    ckvoice: function () { HM.db.set.voice = !HM.db.set.voice; S.changed(); C.sensors(true); A.toast(HM.db.set.voice ? (N ? 'Listening. Say "next", "back", "start timer"' : 'Voice works in the Android app') : 'Voice off', 'mic', 3500); },
    ckstar: function (el) { var n = +el.getAttribute('data-n'); var t = document.querySelector('[data-f="cknote"]'); if (t) V.cook.note = t.value; V.cook.rating = V.cook.rating === n ? 0 : n; A.buzz('tick'); },
    ckphoto: function () { var t = document.querySelector('[data-f="cknote"]'); if (t) V.cook.note = t.value; A.pickPhoto('camera', 'cook'); return true; },
    ckfinish: function () { C.finish(); },
    ckleft: function (el) { var t = document.querySelector('[data-f="cknote"]'); if (t) V.cook.note = t.value; V.cook.left = Math.max(0, (V.cook.left || 0) + +el.getAttribute('data-d')); A.buzz('tick'); },
    ckspeak: function () { HM.db.set.speak = !HM.db.set.speak; S.changed(); if (HM.db.set.speak) C.say(true); else A.hush(); A.toast(HM.db.set.speak ? 'Each step will be read out' : 'Reading off', 'speak', 2500); },
    undim: function () { V.cook.dim = false; V.cook.touched = Date.now(); },

    // the kitchen tools
    tech: function (el) { V.sheet = { k: 'tech', v: el.getAttribute('data-v') }; A.buzz('lift'); },
    tagf: function (el) { V.tab = 'lib'; V.stack = []; V.q = ''; V.filt = {}; V.chip = el.getAttribute('data-v'); A.scrollTo0 = true; A.buzz('tick'); },
    mise: function (el) { var r = recipeOf(el); if (!r) return; V.sheet = null; A.push({ s: 'mise', id: r.id }); },
    mchk: function (el) {
      var rid = el.getAttribute('data-rid'), id = el.getAttribute('data-id'), m = V.mchk || (V.mchk = {}), ch = m[rid] || (m[rid] = {});
      ch[id] = !ch[id]; A.buzz('tick'); el.classList.toggle('done', !!ch[id]);
      setTimeout(A.render, 300); return true;
    },
    baker: function (el) { var r = recipeOf(el); if (!r) return; U.scaleOf(r); V.sheet = { k: 'baker', id: r.id }; },
    bakerscale: function (el) {
      var r = S.get(el.getAttribute('data-id')), g = +val('bflour'), b = r && K.baker(r, 1);
      if (!b || !(g > 0)) { A.toast('Type the grams of flour you have', 'info'); return true; }
      var f = Math.max(0.25, Math.min(10, g / b.flour));
      U.scaleOf(r); V.scale[r.id].serves = r.serves * f; V.sheet = null; A.toast('Scaled to ' + U.multText(f) + ' for ' + Math.round(g) + ' g of flour', 'scale');
    },
    pans: function () { V.pans = Object.assign(V.pans || { from: 'r9', to: 's8', f: 350, m: 30 }, { rid: '' }); A.push({ s: 'pans' }); },
    pansr: function (el) {
      var r = recipeOf(el); if (!r) return;
      var m = r.steps.map(function (x) { return x.text; }).join(' ').match(/(\d{3})\s*°\s*F/), c = r.steps.map(function (x) { return x.text; }).join(' ').match(/(\d{3})\s*°\s*C/);
      V.pans = Object.assign(V.pans || { from: 'r9', to: 's8' }, { rid: r.id, f: m ? +m[1] : c ? P.cToF(+c[1]) : (V.pans && V.pans.f) || 350, m: r.cook || 30 });
      V.sheet = null; A.push({ s: 'pans' });
    },
    panuse: function () {
      var r = S.get(V.pans.rid), sw = K.panSwap(V.pans.from, V.pans.to); if (!r || !sw) return;
      U.scaleOf(r); V.scale[r.id].serves = r.serves * Math.max(0.25, Math.min(10, sw.scale));
      V.stack.pop(); A.toast('Scaled to ' + U.multText(sw.scale) + ' for the ' + sw.b.name, 'scale');
    },
    tools: function () { A.push({ s: 'tools' }); },
    donep: function () { V.sheet = null; A.push({ s: 'donep' }); },
    techs: function () { A.push({ s: 'techs' }); },
    swaps: function () { A.push({ s: 'swaps' }); },
    stats: function () { V.smo = 0; A.push({ s: 'stats' }); },
    smo: function (el) { V.smo = Math.min(0, (V.smo || 0) + +el.getAttribute('data-d')); },
    dupes: function () { A.push({ s: 'dupes' }); },
    dupkeep: function (el) {
      var keep = S.get(el.getAttribute('data-keep')), drop = S.get(el.getAttribute('data-drop')); if (!keep || !drop) return;
      K.merge(keep, drop); A.toast('Merged into "' + keep.title + '"', 'check'); A.buzz('confirm');
    },
    dupno: function (el) { var a = S.get(el.getAttribute('data-a')), b = S.get(el.getAttribute('data-b')); if (!a || !b) return; HM.db.set.notDup.push(K.pairKey(a, b)); S.changed(); },
    nut: function (el) { var id = el.getAttribute('data-id'), n = V.nut || (V.nut = {}); n[id] = !n[id]; },
    seecard: function (el) { V.sheet = { k: 'seecard', id: el.getAttribute('data-id') }; },
    // the meal timeline
    timeline: function () {
      if (!V.tl) V.tl = { ids: S.planDay(S.day()).filter(function (e) { return e.rid && S.get(e.rid); }).map(function (e) { return e.rid; }).filter(function (x, i, a) { return a.indexOf(x) === i; }), at: '' };
      A.push({ s: 'timeline' });
    },
    timelinr: function (el) { var r = recipeOf(el); if (!r) return; V.tl = V.tl || { ids: [], at: '' }; if (V.tl.ids.indexOf(r.id) < 0) V.tl.ids.push(r.id); V.sheet = null; A.push({ s: 'timeline' }); },
    tlpick: function () { V.tlq = ''; V.sheet = { k: 'tlpick' }; },
    cookboth: function () {
      var t = V.tl; if (!t || t.ids.length < 2) return;
      var c = HM.C2.combo(t.ids, U.tlTime(t.at), V.scale); if (!c) return;
      V.scale[c.id] = { serves: 1, sys: HM.db.set.units }; V.checks[c.id] = {}; C.open(c, 0); V.sheet = null; A.buzz('heavy');
    },
    have: function (el) { var r = recipeOf(el); if (!r) return; V.have = { rid: r.id, ing: '', text: '' }; var b = r.ings.filter(function (i) { return i.q != null && i.item && i.group == null; }); if (b.length) V.have.ing = b[0].id; V.sheet = { k: 'have' }; A.buzz('lift'); },
    haveing: function (el) { V.have.ing = el.getAttribute('data-v'); V.have.text = ''; A.buzz('tick'); },
    haveuse: function () {
      var h = V.have, r = h && S.get(h.rid), ing = r && r.ings.filter(function (i) { return i.id === h.ing; })[0], f = ing && HM.C2.factorFor(ing, h.text); if (!f) return;
      U.scaleOf(r); V.scale[r.id].serves = HM.C2.servesFor(r, f); V.sheet = null; A.buzz('confirm'); A.toast('Sized to your ' + ing.item + ': ' + U.multText(V.scale[r.id].serves / (r.serves || 1)), 'scale');
    },
    makeit: function (el) { var r = recipeOf(el); if (!r) return; V.make = { rid: r.id, goal: (V.make && V.make.goal) || 'dairy' }; V.sheet = { k: 'makeit' }; A.buzz('lift'); },
    makeg: function (el) { V.make.goal = el.getAttribute('data-v'); A.buzz('seg'); },
    makego: function () { var r = V.make && S.get(V.make.rid), d = r && HM.C2.draft(r, V.make.goal); if (!d) return; V.draft = d; V.sheet = null; A.push({ s: 'edit' }); A.toast('Look it over, then save your copy', 'fork'); },
    mkover: function (el) { V.sheet = { k: 'mkover', id: el.getAttribute('data-id'), v: +el.getAttribute('data-v') }; A.buzz('lift'); },
    tladd: function (el) { V.tl.ids.push(el.getAttribute('data-id')); V.sheet = null; A.buzz('tick'); },
    tldel: function (el) { var id = el.getAttribute('data-id'); V.tl.ids = V.tl.ids.filter(function (x) { return x !== id; }); },
    tlalarm: function () {
      var tl = K.timeline(V.tl.ids, U.tlTime(V.tl.at)), now = Date.now(), n = 0;
      Object.keys(tl.starts).forEach(function (rid) {
        var t = tl.starts[rid], r = S.get(rid);
        if (t - now > 30000) { C.start(Math.round((t - now) / 1000), 'Start: ' + r.title, rid, 'tl-' + rid); n++; }
      });
      A.toast(n ? n + ' reminder' + (n > 1 ? 's' : '') + ' set' : 'Those start times have already passed', n ? 'bell' : 'info');
      if (N && n && A.native('notifAllowed') === 'false' && !HM.db.set.askedNotif) { HM.db.set.askedNotif = true; S.changed(); A.native('askNotif'); }
    },
    bigt: function () { V.sheet = null; if (V.cook) C.close(); A.push({ s: 'big' }); A.awake(true); },
    // leftovers
    leftp: function () { V.sheet = null; A.push({ s: 'leftp' }); },
    leftadd: function () { V.ledit = { name: '', serves: 2, where: 'fridge' }; V.sheet = { k: 'leftadd' }; },
    lserves: function (el) { V.ledit.name = val('lname'); V.ledit.serves = Math.max(1, (V.ledit.serves || 1) + +el.getAttribute('data-d')); },
    lwhere: function (el) { V.ledit.name = val('lname'); V.ledit.where = el.getAttribute('data-v'); },
    lsave: function () {
      var e = V.ledit, name = P.clean(val('lname'));
      if (!name && !e.rid) { A.toast('Say what it is', 'info'); return true; }
      K.leftAdd({ name: name, rid: e.rid, serves: e.serves, where: e.where }); V.sheet = null; V.ledit = null; A.toast('Put away', 'jar');
    },
    leftdone: function (el) {
      var l = HM.db.left.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0], how = el.getAttribute('data-v'); if (!l) return;
      K.leftDone(l, how); if (V.sheet && V.sheet.k === 'mkover') V.sheet = null; A.buzz('tick'); A.toast(how === 'freezer' ? 'Moved to the freezer' : how === 'eaten' ? 'Nice, nothing wasted' : 'Thrown away', how === 'eaten' ? 'check' : 'jar');
    },
    // prices and shops
    prices: function () { V.prq = ''; A.push({ s: 'prices' }); },
    cost: function (el) { var r = recipeOf(el); if (!r) return; U.scaleOf(r); V.sheet = { k: 'cost', id: r.id }; },
    price: function (el) { V.priceBack = V.sheet && V.sheet.k === 'cost' ? V.sheet : null; V.sheet = { k: 'price', v: el.getAttribute('data-v') }; },
    pricesave: function (el) {
      var name = el.getAttribute('data-v'), p = val('pp');
      if (!(+p > 0)) { A.toast('Type a price', 'info'); return true; }
      K.priceSet(name, p, val('pa')); V.sheet = V.priceBack || null; V.priceBack = null; A.toast('Price saved', 'cart');
    },
    pricedel: function (el) { K.priceSet(el.getAttribute('data-v'), 0); V.sheet = V.priceBack || null; V.priceBack = null; },
    cur: function (el) { HM.db.set.cur = el.getAttribute('data-v'); S.changed(); },
    store: function (el) { K.useStore(el.getAttribute('data-id')); A.buzz('seg'); },
    storeadd: function () { K.addStore('Shop ' + (HM.db.set.stores.length + 1)); A.toast('Added a shop. Name it and set its aisles.', 'cart'); },
    storedel: function (el) { if (K.delStore(el.getAttribute('data-id'))) A.toast('Shop removed', 'trash'); },
    rotplan: function (el) { var r = S.get(el.getAttribute('data-id')); if (!r) return; V.padd = { day: S.day(), slot: 'Dinner', kind: 'r', rid: r.id, serves: r.serves }; V.sheet = { k: 'plan' }; },
    // the editor: family recipes
    dfam: function () { E.grab(); V.draft.famOn = !V.draft.famOn; },
    famcard: function (el) { E.grab(); A.pickPhoto(el.getAttribute('data-v'), 'famcard'); return true; },
    famscan: function () { E.grab(); V.draft.famCard = V.draft.src && V.draft.src.scan || ''; },

    // the editor
    saver: function () { var r = E.save(); if (!r) return; V.draft = null; V.stack.pop(); if (!(A.top() && A.top().s === 'recipe' && A.top().id === r.id)) A.push({ s: 'recipe', id: r.id }); },
    fillpaste: function () { E.fillPaste(); },
    photo: function (el) { E.grab(); A.pickPhoto(el.getAttribute('data-v'), 'draft'); return true; },
    photodel: function () { E.grab(); V.draft.photo = ''; V.draft.img = ''; },
    dcourse: function (el) { E.grab(); var v = el.getAttribute('data-v'); V.draft.course = V.draft.course === v ? '' : v; },
    dtag: function (el) { E.grab(); var v = el.getAttribute('data-v'), t = V.draft.tags, i = t.indexOf(v); if (i >= 0) t.splice(i, 1); else t.push(v); },
    dtagadd: function () { E.grab(); var v = P.clean(V.draft.newtag); if (v && V.draft.tags.indexOf(v) < 0) V.draft.tags.push(v.charAt(0).toUpperCase() + v.slice(1)); V.draft.newtag = ''; },
    fetchurl: function () {
      var u = P.clean(val('impurl'));
      if (!/^https?:\/\//i.test(u)) { if (/^[\w-]+(\.[\w-]+)+/.test(u)) u = 'https://' + u; else { A.toast('Paste a web link starting with https://', 'link'); return true; } }
      V.imp = { url: u, state: 'loading' };
      if (N) A.native('fetch', u);
      else fetch(u).then(function (res) { return res.text().then(function (h) { E.fetched({ ok: res.ok, html: h, url: u, code: res.status }); }); }).catch(function () { E.fetched({ ok: false }); });
    },

    // grocery
    gchk: function (el) {
      var it = HM.db.groc.filter(function (g) { return g.id === el.getAttribute('data-id'); })[0];
      if (!it) return;
      it.chk = !it.chk; S.bought(it, it.chk); S.changed(); A.buzz('tick');
      el.classList.toggle('done', it.chk);
      setTimeout(A.render, 450);
      return true;
    },
    grocadd: function () { var v = val('gadd'); if (!P.clean(v)) return true; S.grocAdd(v); A.buzz('tick'); setTimeout(function () { var i = document.querySelector('[data-f="gadd"]'); if (i) i.focus(); }, 0); },
    clearchk: function () { var n = HM.db.groc.filter(function (g) { return g.chk; }).length; HM.db.groc = HM.db.groc.filter(function (g) { return !g.chk; }); S.changed(); A.toast('Cleared ' + n, 'check'); },
    sharegroc: function () { if (!HM.db.groc.some(function (g) { return !g.chk; })) { A.toast('The list is empty', 'cart'); return; } A.share(S.grocShare(), 'Grocery list'); return true; },
    gedit: function (el) { V.sheet = { k: 'gedit', id: el.getAttribute('data-id') }; A.buzz('lift'); },
    gaisle: function (el) { var it = HM.db.groc.filter(function (g) { return g.id === el.getAttribute('data-id'); })[0]; if (it) { it.aisle = el.getAttribute('data-v'); S.changed(); } },
    gsave: function (el) {
      var it = HM.db.groc.filter(function (g) { return g.id === el.getAttribute('data-id'); })[0]; if (!it) return;
      var name = P.clean(val('gname')) || it.name, amt = P.clean(val('gamt'));
      if (amt !== S.grocText(it)) { var l = P.line(amt + ' x'); it.amts = l.q != null ? P.addAmount({}, Object.assign(l, { item: name }), 1) : {}; }
      it.name = name; it.key = P.key(name);
      var pp = val('gpp');
      if (+pp > 0) K.priceSet(name, pp, val('gpa')); else if (pp === '' && K.priceOf(name) && HM.db.prices[P.key(name)]) K.priceSet(name, 0);
      S.changed(); V.sheet = null;
    },
    gdel: function (el) { HM.db.groc = HM.db.groc.filter(function (g) { return g.id !== el.getAttribute('data-id'); }); S.changed(); V.sheet = null; },
    gstaple: function (el) {
      var it = HM.db.groc.filter(function (g) { return g.id === el.getAttribute('data-id'); })[0]; if (!it) return;
      var p = S.pantryAdd(it.name, true); if (!p) { var ex = HM.db.pantry.filter(function (x) { return x.key === it.key; })[0]; if (ex) ex.always = true; }
      HM.db.groc = HM.db.groc.filter(function (g) { return g !== it; }); S.changed(); V.sheet = null; A.toast(it.name + ' is now a staple', 'jar');
    },

    // the meal plan
    week: function (el) { var d = +el.getAttribute('data-d'); V.week = d ? S.addDays(V.week || S.weekStart(), d) : null; A.buzz('tick'); A.scrollTo0 = true; },
    planadd: function (el) { V.padd = { day: el.getAttribute('data-v'), slot: 'Dinner', kind: 'r' }; V.sheet = { k: 'plan' }; },
    pent: function (el) {
      var e = S.planEntry(el.getAttribute('data-id')); if (!e) return;
      V.padd = { id: e.id, day: e.day, slot: e.slot, kind: e.left ? 'l' : e.rid ? 'r' : 'n', rid: e.rid, serves: e.serves, label: e.label, left: e.left };
      V.sheet = { k: 'plan' };
    },
    pslot: function (el) { V.padd.slot = el.getAttribute('data-v'); },
    pkind: function (el) { V.padd.kind = el.getAttribute('data-v'); if (V.padd.kind === 'l' && !V.padd.id) V.padd.serves = 2; },
    prec: function (el) { var r = S.get(el.getAttribute('data-id')); V.padd.rid = r.id; V.padd.serves = r.serves; A.buzz('tick'); },
    pleft: function (el) { V.padd.left = el.getAttribute('data-id'); A.buzz('tick'); },
    pserves: function (el) { var p = V.padd, r = S.get(p.rid); p.serves = Math.max(1, (p.serves || (r ? r.serves : 2)) + +el.getAttribute('data-d')); },
    psave: function () {
      var p = V.padd, lab = val('plabel');
      if (p.kind === 'n') p.label = lab;
      var kind = p.kind || 'r';
      if (kind === 'r' && !p.rid) { A.toast('Pick a recipe first', 'info'); return; }
      if (kind === 'l' && !p.left) { A.toast('Pick the meal it comes from', 'info'); return; }
      if (kind === 'n' && !P.clean(p.label)) { A.toast('Write what it is', 'info'); return; }
      var src = kind === 'l' ? S.planEntry(p.left) : null;
      var rid = kind === 'r' ? p.rid : kind === 'l' && src ? src.rid : '';
      if (p.id) { var e = S.planEntry(p.id); if (e) { e.slot = p.slot; e.rid = rid; e.serves = p.serves || 0; e.label = kind === 'n' ? p.label : ''; e.left = kind === 'l' ? p.left : ''; S.changed(); } }
      else S.planAdd(p.day, p.slot || 'Dinner', rid, p.serves, kind === 'n' ? p.label : '', kind === 'l' ? p.left : '');
      V.sheet = null; V.padd = null; A.buzz('confirm');
    },
    pdel: function (el) { var id = el.getAttribute('data-id'); HM.db.plan = HM.db.plan.filter(function (e) { return e.id !== id && e.left !== id; }); S.changed(); V.sheet = null; },
    weekgroc: function () {
      var res = S.planGrocery(V.week || S.weekStart(), 7); V.skipped = res.skipped;
      A.toast(res.meals ? 'Added ' + res.meals + ' meal' + (res.meals > 1 ? 's' : '') + ' to the grocery list' : 'No recipes planned this week', 'cart');
      if (res.meals) { V.tab = 'groc'; A.scrollTo0 = true; }
    },

    // collections
    col: function (el) { A.push({ s: 'col', id: el.getAttribute('data-id') }); },
    newcol: function (el) { V.cedit = { name: '', rule: null, rid: el.getAttribute('data-rid') || '' }; V.sheet = { k: 'col' }; },
    newsmart: function () { V.cedit = { name: '', rule: [], nr: { f: 'time', op: '<=' } }; V.sheet = { k: 'col' }; },
    coledit: function (el) { var c = S.col(el.getAttribute('data-id')); if (!c) return; V.cedit = { id: c.id, name: c.name, rule: c.rule ? c.rule.slice() : null, nr: { f: 'time', op: '<=' } }; V.sheet = { k: 'col' }; },
    rf: function (el) { V.cedit.name = val('cname'); var f = el.getAttribute('data-v'), F = S.fields[f]; V.cedit.nr = { f: f, op: F.ops ? F.ops[0] : '', v: '' }; },
    rop: function (el) { V.cedit.name = val('cname'); V.cedit.nr.v = val('rv'); V.cedit.nr.op = el.getAttribute('data-v'); },
    rv: function (el) { V.cedit.name = val('cname'); V.cedit.nr.v = el.getAttribute('data-v'); },
    radd: function () {
      var e = V.cedit; e.name = val('cname');
      var nr = e.nr, F = S.fields[nr.f];
      if (F.ops || F.text) nr.v = val('rv');
      if (nr.v === '' || nr.v == null) { A.toast('Choose a value for the rule', 'info'); return; }
      e.rule.push({ f: nr.f, op: nr.op, v: F.ops ? +nr.v : nr.v });
      e.nr = { f: nr.f, op: nr.op, v: '' };
    },
    rdel: function (el) { V.cedit.name = val('cname'); V.cedit.rule.splice(+el.getAttribute('data-n'), 1); },
    colsave: function () {
      var e = V.cedit, name = P.clean(val('cname'));
      if (!name) { A.toast('Give it a name', 'info'); return; }
      if (e.rule && !e.rule.length) { A.toast('Add at least one rule', 'info'); return; }
      if (e.id) { var c = S.col(e.id); c.name = name; c.rule = e.rule; }
      else { var nc = { id: S.uid('c'), name: name, icon: e.rule ? 'wand' : 'folder', rule: e.rule, ids: e.rid ? [e.rid] : [], made: S.now() }; HM.db.cols.push(nc); if (e.rid) A.toast('Saved to ' + name, 'folder'); }
      S.changed(); V.sheet = null; V.cedit = null;
    },
    coldel: function (el) { var id = el.getAttribute('data-id'); HM.db.cols = HM.db.cols.filter(function (c) { return c.id !== id; }); S.changed(); V.sheet = null; V.stack = V.stack.filter(function (x) { return !(x.s === 'col' && x.id === id); }); },

    // pantry
    phave: function (el) { var p = HM.db.pantry.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0]; if (!p) return; if (p.always) { p.always = false; p.have = true; } else p.have = !p.have; S.changed(); A.buzz('tick'); },
    pdel2: function (el) { HM.db.pantry = HM.db.pantry.filter(function (x) { return x.id !== el.getAttribute('data-id'); }); S.changed(); },
    padd2: function () { var v = val('padd'); if (P.clean(v)) S.pantryAdd(P.line(v).item || v, false); },
    padd3: function () { var v = val('padd3'); if (P.clean(v)) S.pantryAdd(v, true); },

    // settings
    theme: function (el) { HM.db.set.theme = el.getAttribute('data-v'); S.changed(); },
    units: function (el) { HM.db.set.units = el.getAttribute('data-v'); V.scale = {}; S.changed(); },
    set: function (el) { var k = el.getAttribute('data-k'); HM.db.set[k] = !HM.db.set[k]; S.changed(); A.buzz('tick'); },
    aisle: function (el) { var a = HM.db.set.aisles, n = +el.getAttribute('data-n'), m = n + +el.getAttribute('data-d'); if (m < 0 || m >= a.length) return; var x = a[n]; a[n] = a[m]; a[m] = x; S.changed(); A.buzz('tick'); },
    aislereset: function () { HM.db.set.aisles = D.aisles.slice(); S.changed(); },
    nosamples: function () { V.sheet = { k: 'confirm', title: 'Remove the sample recipes?', text: 'The ' + HM.db.recipes.filter(function (r) { return r.sample; }).length + ' recipes that came with the app go (lessons put theirs back when you start them). Your own recipes stay. You can add them back here.', ok: 'Remove', yes: 'nosamples2', danger: true }; },
    nosamples2: function () { HM.db.recipes.filter(function (r) { return r.sample; }).forEach(S.remove); V.sheet = null; A.toast('Sample recipes removed', 'trash'); },
    samples: function () { var n = addSamples(); A.toast('Added ' + n + ' sample recipes', 'check'); },
    bakenow: function () { if (!N) { A.toast('Backups to a folder work in the phone app. Use Save a backup here.', 'info'); return true; } V.bakAsk = true; A.autoBackup(true); A.toast('Backing up…', 'download', 3000); return true; },
    exp_json: function () {
      var photos = {};
      photosUsed().forEach(function (id) { var b = A.photoB64(id); if (b) photos[id] = b; });
      A.saveFile(exportName('json'), 'application/json', S.utf8(S.backup(photos))); return true;
    },
    exp_schema: function () {
      var list = HM.db.recipes.map(function (r) { return S.schema(r); });
      A.saveFile('hearth-and-mise-recipes-' + S.day() + '.json', 'application/json', S.utf8(JSON.stringify(list, null, 1))); return true;
    },
    exp_md: function () {
      var files = [], used = {};
      HM.db.recipes.forEach(function (r) {
        var slug = S.slug(r.title), n = 2;
        while (used[slug]) slug = S.slug(r.title) + '-' + n++;
        used[slug] = 1;
        var b = r.photo ? A.photoB64(r.photo) : '';
        files.push({ name: 'Hearth and Mise/' + slug + '/recipe.md', data: S.markdown(r, b ? 'photo.jpg' : '') });
        if (b) files.push({ name: 'Hearth and Mise/' + slug + '/photo.jpg', data: S.unb64(b) });
      });
      A.saveFile('hearth-and-mise-markdown-' + S.day() + '.zip', 'application/zip', S.zip(files)); return true;
    },
    exp_paprika: function () {
      A.toast('Packing…', 'file');
      var used = {};
      Promise.all(HM.db.recipes.map(function (r) {
        var o = S.paprika(r, r.photo ? A.photoB64(r.photo) : '');
        var name = S.slug(r.title), n = 2;
        while (used[name]) name = S.slug(r.title) + '-' + n++;
        used[name] = 1;
        return S.gzip(S.utf8(JSON.stringify(o))).then(function (gz) { return { name: name + '.paprikarecipe', data: gz }; });
      })).then(function (files) { A.saveFile('hearth-and-mise-' + S.day() + '.paprikarecipes', 'application/octet-stream', S.zip(files)); })
        .catch(function () { A.toast('Could not pack the Paprika file', 'info'); });
      return true;
    },
    imp_file: function () { V.sheet = null; A.openFile(); },

    // the What can I make screen and journal open from other places
    noop: function () { return true; }
  };
  // Hold actions (press and hold).
  var HOLD = { note: ACT.note, gedit: ACT.gedit };

  // ---------- typing ----------
  var IN = {
    thawat: function (el) { HM.db.set.thawAt = el.value || '20:00'; S.changed(); },
    dinnerat: function (el) { HM.db.set.dinnerAt = el.value || ''; S.changed(); },
    tlguests: function (el) { if (V.tl) V.tl.guests = el.value; var b = document.querySelector('[data-act="tlgroc"]'); if (b) b.lastChild.textContent = 'Add all ' + V.tl.ids.length + ' to the grocery list' + (+el.value ? ' for ' + (+el.value) : ''); },
    havet: function (el) {
      var h = V.have, r = h && S.get(h.rid), ing = r && r.ings.filter(function (i) { return i.id === h.ing; })[0]; if (!ing) return;
      h.text = el.value; var o = document.getElementById('haveout'); if (o) o.innerHTML = U.haveOut(r, ing, el.value);
      var b = document.querySelector('[data-act="haveuse"]'); if (b) b.disabled = !HM.C2.factorFor(ing, el.value);
    },
    pname: function (el) { if (V.pdraft) V.pdraft.name = el.value; },
    pavoid: function (el) { if (V.pdraft) V.pdraft.avoid = el.value; },
    rtotal: function (el) { (V.rcptOpt || (V.rcptOpt = {})).total = el.value; },
    q: function (el) { V.q = el.value; var box = document.getElementById('results'); if (box) box.innerHTML = U.libResults(); },
    gq: function (el) { V.gq = el.value; A.render(); },
    pq: function (el) { V.padd.q = el.value; var box = document.getElementById('picklist'); if (box) box.innerHTML = U.pickList((el.value ? S.search(el.value) : HM.db.recipes).slice(0, 40), V.padd.rid); },
    ingprev: function (el) { var box = document.getElementById('ingprev'); if (box) box.innerHTML = E.preview(el.value); },
    name: function (el) { HM.db.set.name = P.clean(el.value).slice(0, 30); S.changed(); },
    panfrom: function (el) { V.pans.from = el.value; A.render(); },
    panto: function (el) { V.pans.to = el.value; A.render(); },
    ovenf: function (el) { V.pans.f = el.value; var b = document.getElementById('ovenres'); if (b) b.innerHTML = U.ovenRes(); },
    ovenm: function (el) { V.pans.m = el.value; var b = document.getElementById('ovenres'); if (b) b.innerHTML = U.ovenRes(); },
    tlat: function (el) { V.tl.at = el.value; A.render(); },
    tlq: function (el) { V.tlq = el.value; var ids = V.tl.ids, box = document.getElementById('tlpicks'); if (box) box.innerHTML = U.tlPickList((el.value ? S.search(el.value) : HM.db.recipes).filter(function (r) { return ids.indexOf(r.id) < 0; }).slice(0, 40)); },
    prq: function (el) { V.prq = el.value; A.render(); },
    krid: function (el) { HM.db.set.krId = el.value.trim(); KR.forget(); S.changed(); var b = document.querySelector('[data-act="krfind"]'); if (b) b.disabled = !KR.ready(); },
    krsecret: function (el) { HM.db.set.krSecret = el.value.trim(); KR.forget(); S.changed(); var b = document.querySelector('[data-act="krfind"]'); if (b) b.disabled = !KR.ready(); },
    krzip: function (el) { HM.db.set.krZip = el.value.replace(/\D/g, '').slice(0, 5); S.changed(); },
    ingq: function (el) { V.ingq = el.value; var box = document.getElementById('ingres'); if (box) box.innerHTML = U.ingList(el.value.toLowerCase()); },
    storename: function (el) { var st = K.store(); st.name = P.clean(el.value).slice(0, 30) || 'My shop'; S.changed(); },
    gearq: function (el) { V.gearq = el.value; var b = document.getElementById('gearres'); if (b) b.innerHTML = U.gearList(el.value.toLowerCase()); },
    alt: function (el) { HM.db.set.alt = Math.max(0, Math.min(15000, Math.round(+el.value || 0))); S.changed(); var b = document.getElementById('altres'); if (b) b.innerHTML = U.altRes(); },
    pamt: function (el) { var p = HM.db.pantry.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0]; if (p) { p.amt = P.clean(el.value).slice(0, 30); if (p.amt) p.have = true; S.changed(); } },
    pexp: function (el) { var p = HM.db.pantry.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0]; if (p) { p.exp = el.value; if (el.value) p.have = true; S.changed(); A.render(); } }
  };

  // ---------- wiring ----------
  var held = false, holdT = null, down = null;
  function act(el, e) {
    var name = el.getAttribute('data-act'), fn = ACT[name];
    if (!fn) return;
    if (e) e.preventDefault();
    var keep = fn(el);
    if (V.cook) V.cook.touched = Date.now();
    if (!keep) A.render();
  }
  A.wire = function () {
    var root = document.getElementById('app');
    root.addEventListener('click', function (e) {
      if (held) { held = false; e.preventDefault(); return; }
      var el = e.target.closest('[data-act]');
      if (!el || el.tagName === 'FORM') return;
      if (el.disabled) return;
      // A tap on a timer inside a step shouldn't also check off the line around it.
      act(el, e);
    });
    root.addEventListener('submit', function (e) { var f = e.target.closest('form[data-act]'); if (f) { e.preventDefault(); act(f); } });
    root.addEventListener('input', function (e) { var k = e.target.getAttribute('data-in'); if (k && IN[k]) IN[k](e.target); });
    root.addEventListener('change', function (e) { var k = e.target.getAttribute('data-in'); if (k === 'pexp') IN.pexp(e.target); if (k === 'dinnerat' || k === 'thawat') A.render(); });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.getAttribute('data-f') === 'newtag') { e.preventDefault(); act({ getAttribute: function () { return 'dtagadd'; } }); }
      if (e.key === 'Enter' && e.target.getAttribute('data-f') === 'impurl') { e.preventDefault(); ACT.fetchurl(); A.render(); }
    });
    // Press and hold, swipes in Cook Mode, and dragging the servings scrubber.
    root.addEventListener('pointerdown', function (e) {
      held = false;
      if (V.cook) { V.cook.touched = Date.now(); if (V.cook.dim) return; }
      down = { x: e.clientX, y: e.clientY, t: Date.now(), swipe: !!e.target.closest('[data-swipe]'), scrub: e.target.closest('.scrub'), kr: e.target.closest('[data-kr]') };
      if (down.kr && e.target.closest('.tmr, .gear, .tech, input, a')) down.kr = null;
      var h = e.target.closest('[data-hold]');
      if (h && !e.target.closest('.tmr')) {
        clearTimeout(holdT);
        holdT = setTimeout(function () { held = true; var f = HOLD[h.getAttribute('data-hold')]; if (f) { f(h); A.render(); } }, 480);
      }
      if (down.scrub && !e.target.closest('.det')) scrubAt(e.clientX, down.scrub);
    });
    root.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (Math.abs(e.clientX - down.x) > 8 || Math.abs(e.clientY - down.y) > 8) clearTimeout(holdT);
      if (down.scrub) scrubAt(e.clientX, document.querySelector('.scrub'));
      if (down.kr) krDrag(e.clientX - down.x, e.clientY - down.y);
    });
    var up = function (e) {
      clearTimeout(holdT);
      if (down && down.kr) {
        var on = down.krOn, row = down.kr, far = e.clientX != null && e.clientX - down.x > 80 && e.type === 'pointerup';
        krDone(row);
        if (on) { held = true; if (far) A.krOpen(row.getAttribute('data-kr')); down = null; return; }
      }
      if (down && down.swipe && V.cook && e.clientX != null) {
        var dx = e.clientX - down.x, dy = e.clientY - down.y;
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - down.t < 700) { held = true; C.go(dx < 0 ? 1 : -1); }
      }
      down = null;
    };
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', up);
    root.addEventListener('contextmenu', function (e) { if (e.target.closest('[data-hold]')) e.preventDefault(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { C.away(); A.save(); C.sync(); A.watchSync(); A.remindSync(); A.widgetSync(); } else { C.back(); C.tick(); A.render(); } });
    window.addEventListener('pagehide', A.save);
    if (window.matchMedia) try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { A.render(); }); } catch (e) { }
  };
  // Swipe a food to the right to open its page on kroger.com: the row slides and a "Kroger" tag shows behind it.
  var krTag = null;
  function krDrag(dx, dy) {
    if (!down.krOn) {
      if (dx > 12 && dx > Math.abs(dy) * 1.5) { down.krOn = true; clearTimeout(holdT); }
      else return;
    }
    var row = down.kr, x = Math.max(0, Math.min(120, dx)), r = row.getBoundingClientRect();
    row.classList.add('krdrag');
    row.style.transform = 'translateX(' + x + 'px)';
    if (!krTag) { krTag = document.createElement('div'); krTag.className = 'krtag'; document.body.appendChild(krTag); }
    krTag.innerHTML = HM.Art.icon('cart') + '<span>' + (x > 80 ? 'Open' : 'Kroger') + '</span>';
    krTag.style.top = (r.top + r.height / 2) + 'px';
    krTag.style.left = Math.max(4, r.left - x + 6) + 'px';
    krTag.style.maxWidth = Math.max(28, x - 8) + 'px';
    krTag.classList.toggle('go', x > 80);
    krTag.style.opacity = String(Math.min(1, x / 60));
    if (x > 80 && !down.krBuzz) { down.krBuzz = true; A.buzz('tick'); }
    if (x <= 80) down.krBuzz = false;
  }
  function krDone(row) {
    if (row) { row.style.transform = ''; setTimeout(function () { row.classList.remove('krdrag'); }, 220); }
    if (krTag) { krTag.remove(); krTag = null; }
  }
  // Its own product page when one is known; otherwise a search for it on kroger.com.
  A.krOpen = function (name) {
    if (!name) return;
    var u = KR.linkOf(name) || KR.searchLink(name);
    A.buzz('confirm');
    if (N) A.native('openUrl', u); else window.open(u, '_blank');
    A.toast((KR.linkOf(name) ? 'Opening ' : 'Searching Kroger for ') + KR.term(name), 'cart');
  };
  // The servings scrubber: 0.25x to 10x on a log scale, snapping to ½, 1, 2 and 3.
  var lastDet = null, raf = 0;
  function scrubAt(x, el) {
    if (!el) return;
    var r = A.top() && S.get(A.top().id); if (!r) return;
    var box = el.querySelector('.sc-track').getBoundingClientRect(), k = Math.max(0, Math.min(1, (x - box.left) / box.width));
    var f = 0.25 * Math.pow(40, k), det = null;
    [0.5, 1, 2, 3].forEach(function (m) { if (Math.abs(Math.log(f / m) / Math.log(40)) < 0.03) det = m; });
    f = det || (f < 1 ? Math.round(f * 8) / 8 : f < 4 ? Math.round(f * 4) / 4 : Math.round(f * 2) / 2);
    f = Math.max(0.25, Math.min(10, f));
    if (det && det !== lastDet) A.buzz('seg');
    lastDet = det;
    U.scaleOf(r);
    V.scale[r.id].serves = r.serves * f;
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; A.render(); });
  }

  // Kroger requests leave through the phone, or the browser's fetch when testing in a browser.
  KR.send = function (o) {
    if (N) return A.native('api', JSON.stringify(o));
    if (typeof fetch !== 'function') return KR.answer({ ok: false, why: 'offline' });
    fetch(o.url, { method: o.method, headers: o.headers, body: o.method === 'POST' || o.method === 'PUT' ? o.body : undefined }).then(function (res) {
      return res.text().then(function (t) { KR.answer({ ok: res.ok, code: res.status, text: t }); });
    }).catch(function () { KR.answer({ ok: false, code: 0, why: 'offline' }); });
  };
  // Tell the phone what to check for sales while the app is closed (nothing when there is nothing to watch).
  // Tell the phone the reminders to show with the app closed: thaw tonight, start dinner.
  A.remindSync = function () {
    if (!N || !HM.PL) return;
    try { A.native('remind', JSON.stringify(HM.PL.reminders(Date.now(), 8))); } catch (e) { }
  };
  // The home screen widget: tonight's dinner, the grocery count, running timers.
  A.widgetSync = function () {
    if (!N || !HM.HOME) return;
    try { A.native('widget', JSON.stringify(HM.HOME.widget(Date.now()))); } catch (e) { }
  };
  // The weekly backup into Download/Hearth & Mise. The phone keeps the last few and answers 'autobak'.
  A.autoBackup = function (force) {
    if (!N || !HM.HOME || (!force && !HM.HOME.due(Date.now()))) return;
    var photos = {};
    photosUsed().forEach(function (id) { var b = A.photoB64(id); if (b) photos[id] = b; });
    A.native('autoBackup', HM.HOME.name(S.day()), S.backup(photos), String(HM.HOME.KEEP));
  };
  // A tap on the widget: what to open.
  A.takeOpen = function () {
    var o = N ? A.native('takeOpen') : '';
    if (!o) return;
    V.stack = []; V.sheet = null;
    if (o === 'groc' || o === 'plan' || o === 'cook') V.tab = o;
    else if (o === 'timers') { V.tab = 'cook'; V.sheet = { k: 'timers' }; }
    A.render();
  };
  A.watchSync = function () {
    if (!N || !HM.SH) return;
    var plan = HM.SH.watchPlan();
    A.native('watch', JSON.stringify(plan || { items: [] }));
  };
  A.start = function () {
    A.load();
    if (L.addEasy()) A.save();
    A.wire();
    A.render();
    setInterval(C.tick, 500);
    setInterval(C.idle, 10000);
    C.sync();
    A.takeShared();
    A.takeOpen();
    A.widgetSync();
    setTimeout(function () { A.autoBackup(false); }, 6000);
    // Sales at your Kroger, once a day, quietly. A card shows on the Library when something is on sale.
    setTimeout(function () { if (KR.hasStore()) KR.checkSales(false, function (s) { if (s && s.items.length && s.seen !== s.at && !V.stack.length && !V.cook) A.render(); }); }, 4000);
  };
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', A.start); else A.start();
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
