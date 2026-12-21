// Hearth & Mise: Cook Mode and timers. One step at a time on a dark screen, timers that keep going when you leave,
// a ring and a buzz when one ends, waving and voice for messy hands, and the "how did it go" card at the end.
(function (HM) {
  'use strict';
  var C = HM.COOK = {}, P = HM.P, S = HM.S, A = HM.Art, U = HM.UI, esc = P.esc, ic = A.icon;
  var V = function () { return HM.V; };
  var db = function () { return HM.db; };

  // ---------- timers ----------
  // A timer: { id, label, rid, total (ms), end (time it rings) or left (ms, when paused), rang, gone }.
  C.left = function (t) { return t.left != null ? t.left : Math.max(0, t.end - Date.now()); };
  // A recipe's name cut to a few words for a timer, never ending on "with" or "and".
  C.shortName = function (t) {
    var w = String(t || '').split(' ').slice(0, 4);
    while (w.length > 1 && /^(with|and|&|of|the|in|a|on|for)$/i.test(w[w.length - 1])) w.pop();
    return w.join(' ').replace(/[,:;\-–]+$/, '');
  };
  C.start = function (sec, label, rid, key) {
    var ts = db().timers;
    // The same step's timer again: bring it back instead of starting a second one.
    var old = key && ts.filter(function (t) { return t.key === key && !t.gone; })[0];
    if (old) { if (old.rang) { old.end = Date.now() + old.total; old.rang = false; old.left = null; } C.sync(); return old; }
    var t = { id: S.uid('t'), key: key || '', label: label || 'Timer', rid: rid || '', total: sec * 1000, end: Date.now() + sec * 1000, left: null, rang: false, gone: false };
    ts.push(t);
    C.sync();
    return t;
  };
  C.get = function (id) { return db().timers.filter(function (t) { return t.id === id; })[0]; };
  C.pause = function (t) {
    if (t.left != null) { t.end = Date.now() + t.left; t.left = null; }
    else t.left = C.left(t);
    C.sync();
  };
  C.add = function (t, sec) {
    if (t.rang) { t.rang = false; t.end = Date.now() + sec * 1000; t.left = null; }
    else if (t.left != null) t.left += sec * 1000;
    else t.end += sec * 1000;
    t.total += sec * 1000;
    C.sync();
  };
  C.stop = function (t) { t.gone = true; db().timers = db().timers.filter(function (x) { return !x.gone; }); C.sync(); };
  // Tell the phone about running timers, so it can count them down in a notification and ring when the app is closed.
  C.sync = function () {
    S.changed();
    var list = db().timers.filter(function (t) { return !t.gone && !t.rang && t.left == null; }).map(function (t) { return { id: t.id, label: t.label, end: t.end }; });
    HM.APP.native('timers', JSON.stringify(list));
    if (HM.APP.widgetSync) HM.APP.widgetSync();
  };
  // Every half second: update the numbers on screen, ring the ones that just ended.
  C.tick = function () {
    var ts = db().timers, now = Date.now(), any = false;
    ts.forEach(function (t) {
      if (t.gone) return;
      var l = C.left(t);
      if (!t.rang && t.left == null && l <= 0) { t.rang = true; C.ring(t); any = true; }
      document.querySelectorAll('[data-tl="' + t.id + '"]').forEach(function (el) { el.textContent = t.rang ? 'Done' : P.fmtDur(l / 1000); });
      document.querySelectorAll('[data-tp="' + t.id + '"]').forEach(function (el) { el.style.width = (t.rang ? 100 : 100 - l / t.total * 100).toFixed(1) + '%'; });
    });
    if (any) HM.APP.render();
  };
  // A timer ended with the app open: a kitchen-loud ring, a long buzz and a card.
  var audio = null;
  C.ring = function (t) {
    HM.APP.buzz('alarm');
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var now = audio.currentTime;
      for (var k = 0; k < 6; k++) {
        var o = audio.createOscillator(), g = audio.createGain();
        o.type = 'square'; o.frequency.value = k % 2 ? 1320 : 990;
        g.gain.setValueAtTime(0.0001, now + k * 0.32); g.gain.exponentialRampToValueAtTime(0.35, now + k * 0.32 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, now + k * 0.32 + 0.26);
        o.connect(g); g.connect(audio.destination); o.start(now + k * 0.32); o.stop(now + k * 0.32 + 0.28);
      }
    } catch (e) { }
    HM.APP.toast(t.label + ': time is up', 'timer');
    if (db().set.speak) HM.APP.speak('Time is up: ' + t.label);
    C.sync();
  };
  C.pill = function (t) {
    var l = C.left(t);
    return '<button class="tpill' + (t.rang ? ' rang' : t.left != null ? ' paused' : '') + '" data-act="timers">' + ic(t.rang ? 'bell' : 'timer') + '<span class="mono" data-tl="' + t.id + '">' + (t.rang ? 'Done' : P.fmtDur(l / 1000)) + '</span>' + (t.left != null && !t.rang ? ic('pause') : '') + '</button>';
  };
  C.timerRow = function (t) {
    var l = C.left(t);
    return '<div class="trow' + (t.rang ? ' rang' : '') + '"><div class="tr-b"><b>' + esc(t.label) + '</b><span class="mono big" data-tl="' + t.id + '">' + (t.rang ? 'Done' : P.fmtDur(l / 1000)) + '</span>' +
      '<div class="tbar"><i data-tp="' + t.id + '" style="width:' + (t.rang ? 100 : 100 - l / t.total * 100).toFixed(1) + '%"></i></div></div>' +
      '<div class="tr-a">' + (t.rang ? '' : '<button class="round" data-act="tpause" data-id="' + t.id + '" aria-label="Pause">' + ic(t.left != null ? 'play' : 'pause') + '</button>') +
      '<button class="round" data-act="tplus" data-id="' + t.id + '" aria-label="One more minute"><b class="mono">+1</b></button><button class="round" data-act="tstop" data-id="' + t.id + '" aria-label="Stop">' + ic('close') + '</button></div></div>';
  };
  C.sheet = function () {
    var ts = db().timers.filter(function (t) { return !t.gone; });
    var quick = [1, 3, 5, 10, 15, 30, 60];
    return '<div class="sh-h"><h2>Timers</h2><button class="link" data-act="bigt">' + ic('timer') + 'Big view</button></div><div class="sh-b">' + (ts.length ? ts.map(C.timerRow).join('') : '<p class="hint">No timers running. Tap any time in a step, or start one here.</p>') +
      '<div class="lbl"><span>New timer</span></div><div class="chips wrap">' + quick.map(function (m) { return '<button class="chip" data-act="tquick" data-v="' + m + '">' + (m < 60 ? m + ' min' : '1 hour') + '</button>'; }).join('') + '</div></div>';
  };

  // ---------- Cook Mode ----------
  C.state = function () { return V().cook; };
  C.open = function (r, step) {
    V().cook = { id: r.id, step: Math.max(0, Math.min(step || 0, r.steps.length - 1)), sub: 0, done: false, drawer: false, rating: 0, touched: Date.now(), dim: false };
    V().lastCook = { id: r.id, step: V().cook.step };
    HM.APP.awake(true);
    C.sensors(true);
    C.say();
    C.autoT(r, V().cook.step);
  };
  // A step's first timer, started as you reach the step, when that's on.
  C.autoT = function (r, n) {
    if (!db().set.autoTimer || !r.steps[n]) return;
    var t = P.timers(r.steps[n].text)[0];
    if (t) C.start(t.sec, C.shortName(r.title) + ', step ' + (n + 1), r.id, r.id + '-' + n + '-0');
  };
  // Leaving the app on a step you must not walk away from: a short timer calls you back. Coming back stops it.
  C.away = function () {
    var c = C.state(), r = c && S.get(c.id);
    if (!r || c.done || !HM.G.on() || !HM.G.watchFor(r.steps[c.step].text)) return;
    var t = C.start(60, 'Back to the stove: ' + C.shortName(r.title), r.id, 'watch-' + r.id);
    c.watchT = t.id;
  };
  C.back = function () {
    var c = C.state(), t = c && c.watchT && C.get(c.watchT);
    if (t && !t.rang) C.stop(t);
    if (c) c.watchT = null;
  };
  // Read the step out, when that's on.
  C.say = function (force) {
    var c = C.state(), r = c && S.get(c.id);
    if (!r || c.done || (!force && !db().set.speak)) return;
    var sc = U.scaleOf(r), parts = C.parts(r, c.step);
    if (parts.length > 1) HM.APP.speak((c.sub ? '' : 'Step ' + (c.step + 1) + '. ') + HM.K.sayText(parts[Math.min(c.sub || 0, parts.length - 1)]));
    else HM.APP.speak('Step ' + (c.step + 1) + '. ' + HM.K.speakText(r, c.step, sc.f, sc.sys));
  };
  // A step as single actions, when beginner help is on: the step's HTML cut at its sentences.
  C.stepHTML = function (r, n) {
    var sc = U.scaleOf(r), h = P.stepHTML(r.steps[n].text, HM.C2 ? HM.C2.ingsFor(r, r.steps[n]) : r.ings, sc.f, sc.sys, { id: r.id + '-' + n, label: C.shortName(r.title) + ', step ' + (n + 1) });
    return db().set.techs !== false ? HM.K.techWrap(h) : h;
  };
  C.parts = function (r, n) {
    var h = C.stepHTML(r, n);
    return HM.L.on() ? HM.L.split(h) : [h];
  };
  C.close = function () {
    var c = V().cook;
    if (c && !c.done) V().lastCook = { id: c.id, step: c.step };
    V().cook = null;
    HM.APP.hush();
    HM.APP.awake(false);
    C.sensors(false);
  };
  C.sensors = function (on) {
    var s = db().set;
    HM.APP.native('wave', on && s.wave ? 'on' : 'off');
    HM.APP.native('listen', on && s.voice ? 'on' : 'off');
  };
  C.go = function (d) {
    var c = C.state(), r = c && S.get(c.id);
    if (!r) return;
    if (c.done) { if (d < 0) { c.done = false; } HM.APP.render(); return; }
    var np = C.parts(r, c.step).length;
    c.sub = c.sub || 0;
    // A quick check before leaving a step: is it really ready, is everything measured?
    if (d > 0 && c.sub >= np - 1 && !(c.asked || {})[c.step] && U.gate && U.gate(r, c)) { c.ask = true; HM.APP.buzz('lift'); return HM.APP.render(); }
    if (d > 0 && c.sub < np - 1) { c.sub++; HM.APP.buzz('tick'); C.say(); return HM.APP.render(); }
    if (d < 0 && c.sub > 0) { c.sub--; HM.APP.buzz('tick'); C.say(); return HM.APP.render(); }
    var n = c.step + d;
    if (n >= 0 && n < r.steps.length) c.sub = d < 0 ? C.parts(r, n).length - 1 : 0;
    if (n >= r.steps.length) { c.done = true; V().lastCook = null; HM.APP.buzz('confirm'); }
    else if (n >= 0) { c.step = n; V().lastCook = { id: r.id, step: n }; HM.APP.buzz('tick'); if (d > 0) C.autoT(r, n); }
    else { HM.APP.buzz('reject'); return; }
    c.drawer = false;
    if (c.done) HM.APP.hush(); else C.say();
    HM.APP.render();
  };
  C.page = function () {
    var c = C.state(), r = c && S.get(c.id);
    if (!r) return '';
    var sc = U.scaleOf(r), n = r.steps.length, ts = db().timers.filter(function (t) { return !t.gone; });
    var top = '<header class="ck-top"><button class="round dark" data-act="back" aria-label="Leave Cook Mode">' + ic('back') + '</button><span class="ck-pos">' + (c.done ? 'All done' : 'Step ' + (c.step + 1) + ' of ' + n) + '</span>' +
      '<div class="ck-pills">' + ts.slice(0, 2).map(C.pill).join('') + (ts.length > 2 ? '<button class="tpill more" data-act="timers">+' + (ts.length - 2) + '</button>' : '') + '</div></header>';
    var prog = '<div class="ck-prog">' + r.steps.map(function (s, k) { return '<i class="' + (k < c.step || c.done ? 'past' : k === c.step ? 'now' : '') + '"></i>'; }).join('') + '</div>';
    var body;
    if (c.done) {
      body = '<div class="ck-done"><div class="ck-cover">' + U.cover(r) + '</div><h2>Nicely done.</h2><p>How did it turn out?</p>' + U.stars(c.rating, 'ckstar', true) + U.tasteChips(c) +
        '<textarea class="field dark" data-f="cknote" rows="3" placeholder="What would you change next time?">' + esc(c.note || '') + '</textarea>' +
        '<div class="row-btns"><button class="btn dark" data-act="ckphoto">' + ic('camera') + (c.photo ? 'Photo added' : 'Add a photo') + '</button></div>' +
        '<div class="sc-row ckleft"><span class="sc-l">Leftovers to put away</span><div class="stepper dark"><button data-act="ckleft" data-d="-1" aria-label="Fewer">' + ic('minus') + '</button><b class="mono">' + (c.left || 0) + '</b><button data-act="ckleft" data-d="1" aria-label="More">' + ic('plus') + '</button></div></div>' +
        '<p class="faint small">' + (c.left ? 'Keeps about ' + HM.K.keepDays(r.title + ' ' + r.tags.join(' ') + ' ' + (r.course || '')) + ' days in the fridge. You\'ll see it on the Cook tab.' : 'Servings left over go on the Cook tab with how long they keep.') + '</p></div>';
    } else {
      var s = r.steps[c.step], sIngs = HM.C2 ? HM.C2.ingsFor(r, s) : r.ings, used = P.stepIngs(s.text, sIngs), checks = V().checks[r.id] || {};
      var chips = used.map(function (i) {
        var ing = sIngs[i], sh = HM.G.show(r, ing, sc.f, sc.sys);
        return '<button class="ckchip' + (checks[ing.id] ? ' done' : '') + '" data-act="check" data-rid="' + r.id + '" data-id="' + ing.id + '">' + esc((sh.qty ? sh.qty + ' ' : '') + sh.item) + '</button>';
      }).join('');
      body = '<div class="ck-step" data-swipe="ck">' + (s.sec ? '<div class="ck-sec">' + esc(s.sec) + '</div>' : '') +
        (chips ? '<div class="ck-chips">' + chips + '</div>' : '') +
        C.textHTML(r, c) + U.stepTimers(r, c.step) +
        (HM.K.doneFor(r, s.text) ? U.doneChip(HM.K.doneFor(r, s.text)) : '') +
        (HM.L.on() ? U.stepTip(P.stripTags(C.parts(r, c.step)[Math.min(c.sub || 0, C.parts(r, c.step).length - 1)]), true) + U.waitHTML(HM.L.whileWait(r, c.step, sc.f, sc.sys)) + U.looksBtn(s.text, true) : '') + U.stepGuard(r, s, true) +
        (c.step === 0 && !c.sub ? U.secondCard(r, true) : '') +
        (r.notes[s.id] ? '<p class="mynote dark">' + ic('note') + esc(r.notes[s.id]) + '</p>' : '') + '</div>';
    }
    var s2 = db().set, tools = c.done ? '' : '<div class="ck-tools"><button class="ckt" data-act="ckdrawer">' + ic('list') + 'Ingredients</button>' + (HM.L.on() || HM.G.on() ? '<button class="ckt" data-act="fixes">' + ic('info') + 'Help</button>' : '') +
      (HM.G.on() ? '<button class="ckt" data-act="oops" data-id="' + r.id + '">' + ic('note') + 'Oops</button>' : '') +
      '<button class="ckt' + (s2.wave ? ' on' : '') + '" data-act="ckwave">' + ic('wave') + 'Wave</button><button class="ckt' + (s2.voice ? ' on' : '') + '" data-act="ckvoice">' + ic('mic') + 'Voice</button>' +
      '<button class="ckt' + (s2.speak ? ' on' : '') + '" data-act="ckspeak">' + ic('speak') + 'Read</button>' +
      '<button class="ckt" data-act="timers">' + ic('timer') + 'Timers</button></div>';
    var foot = '<footer class="ck-foot"><button class="btn dark big" data-act="ckgo" data-d="-1"' + (c.step === 0 && !c.sub && !c.done ? ' disabled' : '') + '>' + (c.done ? 'Back' : 'Previous') + '</button>' +
      (c.done ? '<button class="btn primary big" data-act="ckfinish">Save to journal</button>' : '<button class="btn primary big" data-act="ckgo" data-d="1">' + (c.step === n - 1 && (c.sub || 0) >= C.parts(r, c.step).length - 1 ? 'Finish' : (c.sub || 0) < C.parts(r, c.step).length - 1 ? 'Next' : 'Next Step') + '</button>') + '</footer>';
    var drawer = c.drawer ? '<div class="scrim" data-act="ckdrawer"></div><div class="ck-drawer"><div class="sh-h"><h2>Ingredients</h2><span class="mono faint">' + U.multText(sc.f) + ' · ' + (sc.sys === 'metric' ? 'Metric' : 'US') + '</span></div><div class="sh-b">' +
      r.ings.map(function (i) { return i.group != null ? '<div class="grp">' + esc(i.group) + '</div>' : U.ingRow(r, i, sc, V().checks[r.id] || {}); }).join('') + '</div></div>' : '';
    var heard = V().heard ? '<div class="heard">' + ic('mic') + esc(V().heard) + '</div>' : '';
    return '<div class="cook cast' + (c.dim ? ' dimmed' : '') + '">' + top + '<div class="ck-mid">' + body + (!c.done && U.ckSide ? U.ckSide(r, sc) : '') + '</div>' + prog + tools + foot + drawer + heard + (c.ask && !c.done ? U.gateCard(r, c) : '') + (c.dim ? '<div class="dimmer" data-act="undim"></div>' : '') + '</div>';
  };
  // The step's words: whole, or as single actions with the one you're on lit up.
  C.textHTML = function (r, c) {
    var parts = C.parts(r, c.step);
    if (parts.length < 2) return '<p class="ck-text">' + parts[0] + '</p>';
    var sub = Math.min(c.sub || 0, parts.length - 1);
    return '<ol class="ck-parts">' + parts.map(function (p, k) { return '<li class="' + (k < sub ? 'past' : k === sub ? 'now' : 'next') + '"><span class="ck-text">' + p + '</span></li>'; }).join('') + '</ol>';
  };
  // Saving the end card into the cook journal.
  C.finish = function () {
    var c = C.state(), r = c && S.get(c.id);
    if (!r) return;
    var note = document.querySelector('[data-f="cknote"]');
    var lesson = !r.cooked && HM.D.lessons.filter(function (l) { return l.key === r.sample; })[0];
    var e = { rating: c.rating, text: note ? note.value : c.note, photo: c.photo || '', serves: U.scaleOf(r).serves, taste: c.taste || [] };
    if (r.combo) {
      // Cooked together: each dish gets the cook in its own journal.
      r.combo.map(S.get).filter(Boolean).forEach(function (x) { var sc = V().scale[x.id]; e.serves = sc ? sc.serves : x.serves; S.cooked(x, e); V().checks[x.id] = {}; });
      if (c.left) HM.K.leftAdd({ name: r.title, serves: c.left });
    } else {
      S.cooked(r, e);
      if (c.left) HM.K.leftAdd({ rid: r.id, serves: c.left });
    }
    V().checks[r.id] = {};
    C.close();
    HM.APP.toast(r.combo ? 'Saved to each recipe\'s cook journal' : lesson ? 'Lesson ' + lesson.n + ' done: ' + lesson.title + '!' : 'Saved to your cook journal', 'check', lesson ? 4000 : undefined);
  };

  // ---------- hands-free ----------
  C.wave = function () { if (C.state() && !C.state().done) C.go(1); };
  // What the phone heard. Short commands only; anything else is shown and ignored.
  C.heard = function (text) {
    var t = String(text || '').toLowerCase().trim(), c = C.state(), r = c && S.get(c.id);
    if (!t || !r) return;
    V().heard = '"' + text + '"';
    setTimeout(function () { V().heard = ''; HM.APP.render(); }, 2500);
    if (/^(next|next step|go on|continue|forward|done)\b/.test(t)) return C.go(1);
    if (/^(back|step back|previous|go back|last step)\b/.test(t)) return C.go(-1);
    if (/(repeat|again|read)/.test(t)) { C.say(true); return HM.APP.render(); }
    var m = t.match(/(?:start|set)?\s*(?:a\s+)?(\w+(?:[.,]\d+)?)\s*(minute|min|second|sec|hour)s?\s*timer|timer\s*(?:for\s*)?(\w+)\s*(minute|min|second|sec|hour)s?/);
    if (m) {
      var num = m[1] || m[3], unit = m[2] || m[4], v = P.num(num) != null ? P.num(num) : HM.D.numWords[num];
      if (v) { C.start(Math.round(v * (/^h/.test(unit) ? 3600 : /^s/.test(unit) ? 1 : 60)), C.shortName(r.title), r.id); HM.APP.toast('Timer started: ' + v + ' ' + unit + (v === 1 ? '' : 's'), 'timer'); return HM.APP.render(); }
    }
    if (/start (the )?timer/.test(t)) {
      var tm = P.timers(r.steps[c.step].text)[0];
      if (tm) { C.start(tm.sec, C.shortName(r.title) + ', step ' + (c.step + 1), r.id, r.id + '-' + c.step + '-0'); return HM.APP.render(); }
    }
    var hm = t.match(/how (?:much|many)\s+(.+?)\??$/);
    if (hm) {
      var want = P.key(hm[1].replace(/^(the|of)\s+/, '')), sc = U.scaleOf(r);
      var ing = r.ings.filter(function (i) { return i.item && (P.key(i.item).indexOf(want) >= 0 || want.indexOf(P.singular(P.key(i.item).split(' ').pop())) >= 0); })[0];
      HM.APP.toast(ing ? P.lineText(ing, sc.f, sc.sys) : 'No ' + hm[1] + ' in this recipe', 'scale', 5000);
      return;
    }
    HM.APP.render();
  };
  // Dim when nothing's been touched for a while and a timer is running.
  C.idle = function () {
    var c = C.state();
    if (!c || c.dim || !db().set.dim) return;
    if (Date.now() - c.touched > 180000 && db().timers.some(function (t) { return !t.gone && !t.rang && t.left == null; })) { c.dim = true; HM.APP.render(); }
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
