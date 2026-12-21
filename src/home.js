// Hearth & Mise: off the app's own screen (HM.HOME). What the home screen widget shows, and the weekly backup
// to a folder on the phone. Nothing here goes online.
(function (HM) {
  'use strict';
  var HOME = HM.HOME = {}, S = HM.S, P = HM.P;
  var db = function () { return HM.db; };

  // ---------- the home screen widget ----------
  // { tonight, sub, groc, left, timers: [{ label, end | left }], day }. The phone draws it; the app sends it when it
  // goes to the background and whenever timers change.
  HOME.widget = function (now) {
    now = now || Date.now();
    var today = S.day(now), meals = S.planDay(today), pick = null;
    meals.forEach(function (e) { if (!pick || e.slot === 'Dinner') pick = e; });
    var tonight = '', sub = '';
    if (pick) {
      var r = pick.rid && S.get(pick.rid), from = pick.left && S.planEntry(pick.left), fr = from && S.get(from.rid);
      tonight = r ? r.title : fr ? 'Leftover ' + fr.title : pick.label || 'Something planned';
      if (r && !pick.left) {
        var mins = HM.K.recipeMins(r), at = db().set.dinnerAt;
        sub = at ? 'Start by ' + startBy(today, at, mins) : 'About ' + P.fmtMins(mins);
      } else sub = pick.slot === 'Dinner' ? 'Dinner' : pick.slot;
    } else {
      var tom = S.planDay(S.addDays(today, 1)).filter(function (e) { return e.rid; })[0], tr = tom && S.get(tom.rid);
      tonight = 'Nothing planned tonight';
      sub = tr ? 'Tomorrow: ' + tr.title : 'Tap to plan the week';
    }
    var groc = db().groc.filter(function (g) { return !g.chk; }).length;
    var soon = HM.K.leftSoon ? HM.K.leftSoon() : [];
    var timers = db().timers.filter(function (t) { return !t.gone && !t.rang; }).map(function (t) {
      return t.left != null ? { label: t.label, left: t.left } : { label: t.label, end: t.end };
    }).filter(function (t) { return t.left != null || t.end > now; }).slice(0, 2);
    return { tonight: tonight, sub: sub, groc: groc, left: soon.length ? 'Eat soon: ' + soon.slice(0, 2).map(function (l) { return l.name; }).join(', ') : '', timers: timers, day: today };
  };
  function startBy(day, hhmm, mins) {
    var m = String(hhmm).match(/^(\d{1,2}):(\d{2})/);
    if (!m) return '';
    var t = (+m[1]) * 60 + (+m[2]) - mins - 5;
    t = Math.max(0, Math.floor(t / 5) * 5);
    var h = Math.floor(t / 60), mm = t % 60;
    return (h % 12 || 12) + ':' + (mm < 10 ? '0' : '') + mm + ' ' + (h < 12 ? 'am' : 'pm');
  }
  HOME.startBy = startBy;

  // ---------- weekly backups ----------
  HOME.KEEP = 4;
  HOME.due = function (now) {
    var s = db().set;
    if (s.autoBak === false) return false;
    if (!db().recipes.length) return false;
    if (!s.lastBak) return true;
    return (S.dateOf(S.day(now)) - S.dateOf(s.lastBak)) / 864e5 >= 7;
  };
  HOME.name = function (day) { return 'Hearth & Mise backup ' + day + '.json'; };
  // What Settings says about it.
  HOME.status = function () {
    var s = db().set;
    if (s.autoBak === false) return 'Off';
    if (s.bakErr) return 'The last try did not work: ' + s.bakErr;
    if (!s.lastBak) return 'The first one is made the next time you open the app.';
    var d = S.dateOf(s.lastBak), when = s.lastBak === S.day() ? 'today' : d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    return 'Last: ' + when + ', in ' + (s.bakWhere || 'Download/Hearth & Mise') + '. Keeps the last ' + HOME.KEEP + '.';
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
