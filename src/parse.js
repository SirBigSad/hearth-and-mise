// Hearth & Mise: reading and writing amounts. Ingredient lines, quantities and fractions, scaling, US and metric,
// timers and temperatures inside steps, merging grocery items, whole recipes from pasted text and from web pages.
// Pure functions: no screen, no saving. tests/check.js runs them in node.
(function (HM) {
  'use strict';
  var D = HM.D, P = HM.P = {};

  // ---------- small helpers ----------
  P.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  P.reEsc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  P.clean = function (s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); };

  // Every way a unit is written, longest first, so "fl oz" wins over "oz" and "tbsp" over "t".
  var unitNames = [];
  Object.keys(D.units).forEach(function (k) { D.units[k].n.forEach(function (n) { unitNames.push([n, k]); }); });
  unitNames.sort(function (a, b) { return b[0].length - a[0].length; });
  var countMap = {};
  D.counts.forEach(function (c) { countMap[c[0]] = c[0]; countMap[c[1]] = c[0]; });
  P.countPlural = function (u) {
    for (var i = 0; i < D.counts.length; i++) if (D.counts[i][0] === u) return D.counts[i][1];
    return u + 's';
  };

  // ---------- numbers ----------
  var FR = Object.keys(D.fracs).join('');
  // One number: "1", "1.5", "1,5", "1/2", "1 1/2", "1½", "1-1/2", "½".
  var NUM = '(?:\\d+(?:[.,]\\d+)?\\s*[' + FR + ']|\\d+\\s*(?:-|\\s)\\s*\\d+\\s*/\\s*\\d+|\\d+\\s*/\\s*\\d+|\\d+(?:[.,]\\d+)?|[' + FR + '])';
  P.NUM = NUM;
  P.num = function (s) {
    if (s == null) return null;
    s = String(s).trim().toLowerCase();
    if (D.numWords[s] != null) return D.numWords[s];
    var m, v = 0;
    if ((m = s.match(new RegExp('^(\\d+(?:[.,]\\d+)?)?\\s*([' + FR + '])$')))) return (m[1] ? parseFloat(m[1].replace(',', '.')) : 0) + D.fracs[m[2]];
    if ((m = s.match(/^(\d+)\s*(?:-|\s)\s*(\d+)\s*\/\s*(\d+)$/))) return +m[1] + (+m[2]) / (+m[3] || 1);
    if ((m = s.match(/^(\d+)\s*\/\s*(\d+)$/))) return (+m[1]) / (+m[2] || 1);
    if ((m = s.match(/^\d+(?:[.,]\d+)?$/))) return parseFloat(s.replace(',', '.'));
    return isNaN(v) ? null : null;
  };

  // Show a number the way a cook writes it: 1½, ⅓, 2¾. Falls back to one decimal when no kitchen fraction is close.
  var GLYPH = [[0, ''], [1 / 8, '⅛'], [1 / 4, '¼'], [1 / 3, '⅓'], [3 / 8, '⅜'], [1 / 2, '½'], [5 / 8, '⅝'], [2 / 3, '⅔'], [3 / 4, '¾'], [7 / 8, '⅞'], [1, '']];
  P.fmtNum = function (x) {
    if (x == null || isNaN(x)) return '';
    if (x >= 20) return String(Math.round(x));
    if (x >= 10) { var h = Math.round(x * 2) / 2; return h % 1 ? Math.floor(h) + '½' : String(h); }
    var w = Math.floor(x), f = x - w, best = null, bd = 9;
    GLYPH.forEach(function (g) { var d = Math.abs(f - g[0]); if (d < bd) { bd = d; best = g; } });
    if (bd > 0.035 && x < 1 && x > 0) {
      var r = Math.round(x * 100) / 100;
      return String(r).replace(/^0\./, '0.');
    }
    if (best[0] === 1) { w += 1; best = GLYPH[0]; }
    if (w === 0 && !best[1]) return x > 0 ? (Math.round(x * 100) / 100 + '') : '0';
    return (w ? String(w) : '') + best[1];
  };
  // Metric numbers: whole grams, rounded to sensible steps as they grow.
  P.fmtMetric = function (v, kind) {
    if (kind === 'w') {
      if (v >= 1000) return { n: (Math.round(v / 10) / 100).toString(), u: 'kg' };
      if (v >= 50) return { n: String(Math.round(v / 5) * 5), u: 'g' };
      if (v >= 10) return { n: String(Math.round(v)), u: 'g' };
      return { n: String(Math.round(v * 2) / 2).replace('.5', '.5'), u: 'g' };
    }
    if (v >= 1000) return { n: (Math.round(v / 10) / 100).toString(), u: 'l' };
    if (v >= 50) return { n: String(Math.round(v / 5) * 5), u: 'ml' };
    if (v >= 10) return { n: String(Math.round(v)), u: 'ml' };
    return { n: String(Math.round(v * 2) / 2), u: 'ml' };
  };

  // ---------- one ingredient line ----------
  // "2 large cloves garlic, finely minced" -> { q: 2, u: 'clove', sz: 'large', item: 'garlic', note: 'finely minced' }
  // q2 is the top of a range ("2-3 cups"), opt marks "(optional)", g is the group it sits in.
  P.line = function (raw) {
    var s = P.clean(raw).replace(/^[-*•·▢□◻☐✓✔]+\s*/, '');
    var r = { raw: s, q: null, q2: null, u: '', sz: '', pk: '', item: '', note: '', opt: false };
    if (!s) return r;
    if (/\(optional\)|,\s*optional\b|^optional:?\s*/i.test(s)) {
      r.opt = true;
      s = s.replace(/\s*\(optional\)/i, '').replace(/,\s*optional\b/i, '').replace(/^optional:?\s*/i, '').trim();
    }
    var rest = s, m;
    // A quantity: a number, a range, or a number word at the start.
    var qre = new RegExp('^(' + NUM + ')(?:\\s*(?:-|–|—|to|or)\\s*(' + NUM + '))?\\s*', 'i');
    if ((m = rest.match(qre))) {
      r.q = P.num(m[1]);
      if (m[2]) r.q2 = P.num(m[2]);
      rest = rest.slice(m[0].length);
    } else if ((m = rest.match(/^(a|an|one|two|three|four|five|six|seven|eight|nine|ten|twelve|half a|a dozen)\s+/i))) {
      var w = m[1].toLowerCase();
      r.q = w === 'half a' ? 0.5 : w === 'a dozen' ? 12 : D.numWords[w];
      rest = rest.slice(m[0].length);
    }
    if (r.q != null) {
      // A size in brackets right after the number: "2 (15 oz) cans", or after the unit: "2 cans (15 oz)".
      if ((m = rest.match(/^\(([^)]{1,30})\)\s*/))) { r.pk = m[1]; rest = rest.slice(m[0].length); }
      var low = rest.toLowerCase();
      // Measuring units.
      for (var i = 0; i < unitNames.length; i++) {
        var n = unitNames[i][0];
        if (low.indexOf(n) === 0) {
          var after = low.charAt(n.length);
          if (after === '' || /[\s,.)(]/.test(after) || n.slice(-1) === '.') {
            // A single "l" or "g" only counts as a unit when a space or the end follows it ("1 large" is not litres).
            r.u = unitNames[i][1];
            rest = rest.slice(n.length).trim();
            break;
          }
        }
      }
      if (!r.u) {
        // Size words and counting words: "2 large cloves", "1 small bunch", "3 cloves".
        var szm = low.match(new RegExp('^(' + D.sizes.map(P.reEsc).join('|') + ')\\s+'));
        var at = szm ? szm[0].length : 0, low2 = low.slice(at);
        var cm = low2.match(/^([a-z]+)\b/);
        if (cm && countMap[cm[1]]) {
          r.u = countMap[cm[1]];
          if (szm) r.sz = szm[1];
          rest = rest.slice(at + cm[1].length).trim();
        }
      }
      if (!r.pk && (m = rest.match(/^\(([^)]{1,30})\)\s*/))) { r.pk = m[1]; rest = rest.slice(m[0].length); }
      rest = rest.replace(/^of\s+/i, '');
    }
    // The food, then what to do to it after the first comma that isn't inside brackets.
    var depth = 0, cut = -1;
    for (var k = 0; k < rest.length; k++) {
      var ch = rest[k];
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      else if (ch === ',' && depth === 0) { cut = k; break; }
    }
    if (cut >= 0) { r.item = rest.slice(0, cut).trim(); r.note = rest.slice(cut + 1).trim(); }
    else r.item = rest.trim();
    // "to taste" and "for serving" are notes even without a comma.
    if (!r.note && (m = r.item.match(/\s+(to taste|for serving|for garnish|for frying|as needed)$/i))) { r.note = m[1]; r.item = r.item.slice(0, m.index); }
    if (r.q != null && !r.item && r.u && countMap[r.u] === undefined) r.item = '';
    return r;
  };

  // Ingredient lines with groups. Lines ending in ":" (or "For the sauce") start a group.
  P.isGroup = function (s) {
    s = P.clean(s);
    if (!s) return false;
    if (/^#+\s*/.test(s)) return true;
    if (/:$/.test(s) && s.length < 60 && !new RegExp('^' + NUM).test(s)) return true;
    if (/^for (the )?[a-z ]{2,30}$/i.test(s)) return true;
    return false;
  };
  P.groupName = function (s) { return P.clean(s).replace(/^#+\s*/, '').replace(/:$/, '').trim(); };

  // ---------- turning an ingredient into words ----------
  // The food's key, used to merge the same food across recipes: lower case, no fluff words, singular.
  P.singular = function (w) {
    if (/(ss|us|is)$/.test(w) || w.length < 4) return w;
    if (/ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (/(tomato|potato)es$/.test(w)) return w.slice(0, -2);
    if (/(ch|sh|x)es$/.test(w)) return w.slice(0, -2);
    if (/leaves$/.test(w)) return w.slice(0, -3) + 'f';
    if (/loaves$/.test(w)) return w.slice(0, -3) + 'f';
    if (/s$/.test(w)) return w.slice(0, -1);
    return w;
  };
  P.key = function (item) {
    var w = String(item || '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9àâçéèêëîïôûùüÿñæœ' -]/g, ' ').split(/\s+/).filter(Boolean);
    w = w.filter(function (x) { return D.fluff.indexOf(x) < 0; });
    if (!w.length) return String(item || '').toLowerCase().trim();
    w[w.length - 1] = P.singular(w[w.length - 1]);
    return w.join(' ');
  };
  // The longest name in a table found inside a food's name ("all-purpose flour" before "flour").
  P.lookup = function (table, item) {
    var s = ' ' + String(item || '').toLowerCase() + ' ', best = null, bl = 0;
    Object.keys(table).forEach(function (k) {
      if (k.length > bl && s.indexOf(k) >= 0) {
        var i = s.indexOf(k), a = s.charAt(i - 1), b = s.charAt(i + k.length);
        if (!/[a-z]/.test(a) && !/[a-z]/.test(b === 's' ? s.charAt(i + k.length + 1) : b)) { best = k; bl = k.length; }
      }
    });
    return best ? table[best] : null;
  };
  P.density = function (item) { return P.lookup(D.density, item); };
  P.isLiquid = function (item) {
    var s = String(item || '').toLowerCase();
    return D.liquids.some(function (w) { return new RegExp('\\b' + w + '\\b').test(s); }) && !/peanut butter/.test(s);
  };

  // An amount in base units: { k: 'v' (teaspoons) | 'w' (grams) | 'c' (counted, with unit u), v }.
  P.amount = function (ing, factor) {
    if (ing.q == null) return null;
    var f = factor || 1, q = ing.q * f, q2 = ing.q2 != null ? ing.q2 * f : null, U = D.units[ing.u];
    if (U) return { k: U.t, v: q * U.f, v2: q2 != null ? q2 * U.f : null };
    return { k: 'c', u: ing.u, v: q, v2: q2 };
  };

  // Pick a tidy US volume for an amount in teaspoons: 3 tsp -> 1 tbsp, 12 tbsp -> ¾ cup, but 6 tbsp stays 6 tbsp.
  function nice(x, tol) { var f = x - Math.floor(x); return GLYPH.some(function (g) { return Math.abs(f - g[0]) < (tol || 0.02); }); }
  P.usVolume = function (tsp) {
    var cups = tsp / 48, tb = tsp / 3;
    if (cups >= 0.25 && nice(cups) && (cups >= 1 || !Number.isInteger(Math.round(tb * 2) / 2) || [0.25, 1 / 3, 0.5, 2 / 3, 0.75].some(function (c) { return Math.abs(cups - c) < 0.01; }))) {
      if (cups >= 0.25 && (Math.abs(cups * 4 - Math.round(cups * 4)) < 0.02 || Math.abs(cups * 3 - Math.round(cups * 3)) < 0.02)) return { n: P.fmtNum(cups), u: 'cup', q: cups };
    }
    if (tsp >= 3 && nice(tb, 0.01) && (Math.abs(tb * 2 - Math.round(tb * 2)) < 0.02)) {
      if (tb > 16 && nice(cups)) return { n: P.fmtNum(cups), u: 'cup', q: cups };
      return { n: P.fmtNum(tb), u: 'tbsp', q: tb };
    }
    if (tsp < 3) return { n: P.fmtNum(tsp), u: 'tsp', q: tsp };
    if (cups >= 0.25) return { n: P.fmtNum(cups), u: 'cup', q: cups };
    return { n: P.fmtNum(tb), u: 'tbsp', q: tb };
  };
  P.usWeight = function (g) {
    var oz = g / 28.349523;
    if (oz >= 16) return { n: P.fmtNum(oz / 16), u: 'lb', q: oz / 16 };
    return { n: P.fmtNum(oz), u: 'oz', q: oz };
  };
  P.unitWord = function (u, q) {
    var U = D.units[u];
    if (U) return q != null && q > 1 && U.p ? U.p : U.s;
    if (!u) return '';
    return q != null && q > 1 ? P.countPlural(u) : u;
  };
  function join(n, u, tight) { return u ? (tight ? n + u : n + ' ' + u) : n; }

  // How an ingredient's amount reads at this scale and in this system ('us', 'metric' or '' for as written).
  // Returns { qty: '1½ cups', alt: '180g' (the other system, when useful), item, note }.
  P.show = function (ing, factor, sys) {
    var f = factor || 1, out = { qty: '', alt: '', item: ing.item || '', note: ing.note || '' };
    if (ing.q == null) { out.item = ing.item || ing.raw; return out; }
    var a = P.amount(ing, f), U = D.units[ing.u], rng = function (fn) {
      var x = fn(a.v); if (a.v2 == null) return x;
      var y = fn(a.v2); return { n: x.n + '–' + y.n, u: y.u, q: y.q, tight: x.tight };
    };
    var asWritten = !sys || f === 1 && (!U || (sys === 'us' && (U.t === 'v' ? ['ml', 'l', 'dl'].indexOf(ing.u) < 0 : ['g', 'kg'].indexOf(ing.u) < 0)) || (sys === 'metric' && ['ml', 'l', 'dl', 'g', 'kg'].indexOf(ing.u) >= 0));
    var metric = function (v) {
      if (a.k === 'w') { var m = P.fmtMetric(v, 'w'); return { n: m.n, u: m.u, tight: 1 }; }
      var d = P.density(ing.item);
      if (d && !P.isLiquid(ing.item) && v > 3) { var g = P.fmtMetric(v / 48 * d, 'w'); return { n: g.n, u: g.u, tight: 1 }; }
      if (v <= 3) { var s = P.usVolume(v); return { n: s.n, u: s.u, q: s.q }; }
      var ml = P.fmtMetric(v / D.units.ml.f, 'v'); return { n: ml.n, u: ml.u, tight: 1 };
    };
    var us = function (v) {
      if (a.k === 'w') {
        var d = P.density(ing.item);
        // Grams of flour or sugar read better as cups in US.
        if (d && ['g', 'kg'].indexOf(ing.u) >= 0 && !/butter|cheese|meat|chicken|pork|beef/.test(ing.item.toLowerCase())) { var vv = P.usVolume(v / d * 48); return vv; }
        return P.usWeight(v);
      }
      return P.usVolume(v);
    };
    var main;
    if (a.k === 'c') {
      main = { n: P.fmtNum(a.v) + (a.v2 != null ? '–' + P.fmtNum(a.v2) : ''), u: '' };
      var cw = a.u ? (ing.sz ? ing.sz + ' ' : '') + P.unitWord(a.u, a.v2 != null ? a.v2 : a.v) : '';
      out.qty = cw ? main.n + ' ' + cw : main.n;
      if (ing.pk) out.qty += ' (' + ing.pk + ')';
      if (!a.u && f !== 1 && a.v <= 1 && ing.q > 1) out.item = P.singularPhrase(out.item);
      if (!a.u && f !== 1 && a.v > 1 && ing.q <= 1) out.item = P.pluralPhrase(out.item);
      return out;
    }
    if (asWritten && f === 1) {
      out.qty = join(P.fmtNum(ing.q) + (ing.q2 != null ? '–' + P.fmtNum(ing.q2) : ''), (ing.sz ? ing.sz + ' ' : '') + P.unitWord(ing.u, ing.q2 || ing.q), U && U.tight);
    } else if (sys === 'metric') {
      main = rng(metric); out.qty = join(main.n, P.unitWord(main.u, main.q), main.tight);
    } else {
      main = rng(us); out.qty = join(main.n, P.unitWord(main.u, main.q), D.units[main.u] && D.units[main.u].tight);
    }
    if (ing.pk) out.qty += ' (' + ing.pk + ')';
    // The other system in brackets, for the inline step amounts ("1½ cups (180g) flour").
    if (a.k === 'v' && sys !== 'metric' && a.v > 3) {
      var d2 = P.density(ing.item);
      if (d2 && !P.isLiquid(ing.item)) { var gg = P.fmtMetric(a.v / 48 * d2, 'w'); out.alt = gg.n + gg.u; }
    }
    return out;
  };
  P.singularPhrase = function (s) { var w = s.split(' '); if (!w.length) return s; w[w.length - 1] = P.singular(w[w.length - 1]); return w.join(' '); };
  P.pluralPhrase = function (s) {
    var w = s.split(' '), l = w[w.length - 1];
    if (!l || /s$/.test(l)) return s;
    w[w.length - 1] = /(ch|sh|x)$/.test(l) ? l + 'es' : /[^aeiou]y$/.test(l) ? l.slice(0, -1) + 'ies' : /(tomato|potato)$/.test(l) ? l + 'es' : l + 's';
    return w.join(' ');
  };
  // The whole line as text at a scale: "1½ cups all-purpose flour, sifted".
  P.lineText = function (ing, factor, sys) {
    var s = P.show(ing, factor, sys);
    if (!s.qty) return ing.raw || s.item;
    return s.qty + ' ' + s.item + (s.note ? ', ' + s.note : '') + (ing.opt ? ' (optional)' : '');
  };

  // ---------- steps: timers, temperatures, amounts, the ingredients they use ----------
  var DUR = new RegExp('(' + NUM + '|an?|one|two|three|four|five|six|ten|fifteen|twenty|thirty|forty|half an?)' +
    '(?:\\s*(?:-|–|—|to)\\s*(' + NUM + '))?\\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?|h|m)\\b' +
    '(?:\\s*(?:and\\s*)?(' + NUM + ')\\s*(minutes?|mins?|m)\\b)?', 'gi');
  P.timers = function (text) {
    var out = [], m;
    DUR.lastIndex = 0;
    while ((m = DUR.exec(text))) {
      var w = m[1].toLowerCase(), a = /^half/.test(w) ? 0.5 : (D.numWords[w] != null ? D.numWords[w] : P.num(m[1]));
      var b = m[2] ? P.num(m[2]) : null, u = m[3].toLowerCase(), mul = /^h/.test(u) ? 3600 : /^s/.test(u) ? 1 : 60;
      if (u === 'm' || u === 'h') { if (!/\d/.test(m[1])) continue; }
      var sec = Math.round((b != null ? b : a) * mul);
      if (m[4]) sec += Math.round(P.num(m[4]) * 60);
      if (!sec || sec > 48 * 3600) continue;
      out.push({ at: m.index, len: m[0].length, text: m[0], sec: sec, low: b != null ? Math.round(a * mul) : null });
    }
    return out;
  };
  P.fmtDur = function (sec) {
    sec = Math.max(0, Math.round(sec));
    var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    return h ? h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s : (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  };
  P.fmtMins = function (min) {
    min = Math.round(min || 0);
    if (!min) return '';
    if (min < 60) return min + ' min';
    var h = Math.floor(min / 60), m = min % 60;
    return h + 'h' + (m ? ' ' + m + 'm' : '');
  };
  P.fToC = function (f) { return Math.round((f - 32) * 5 / 9 / 5) * 5; };
  P.cToF = function (c) { return Math.round((c * 9 / 5 + 32) / 5) * 5; };

  // Words that name an ingredient inside a step ("the chicken" for "bone-in skin-on chicken thighs").
  P.ingWords = function (ing) {
    var k = P.key(ing.item);
    if (!k) return [];
    var w = k.split(' ').filter(function (x) { return x.length > 2 && ['and', 'the', 'for', 'with', 'into', 'cut', 'red', 'green', 'white', 'black', 'dark', 'light'].indexOf(x) < 0; });
    var out = [k];
    if (w.length > 1) out.push(w.slice(-2).join(' '));
    if (w.length) {
      var last = w[w.length - 1];
      if (last.length > 3) out.push(last);
      if (w.length > 1 && w[0].length > 3 && ['stock', 'broth', 'juice', 'zest', 'oil', 'sauce', 'powder', 'flakes', 'paste', 'extract', 'water', 'vinegar', 'rind', 'yolk', 'white', 'flour', 'sugar', 'butter', 'milk', 'cream'].indexOf(last) < 0 && ['extra', 'virgin', 'kosher', 'unsalted', 'salted', 'grated', 'crumbled', 'granulated', 'instant', 'ground', 'smoked', 'heirloom', 'boneless', 'crushed', 'canned', 'chopped', 'large', 'small'].indexOf(w[0]) < 0) out.push(w[0]);
    }
    return out.filter(function (x, i) { return out.indexOf(x) === i; });
  };
  // Which ingredients a step uses: whole names first; a shared last word ("pepper") only if nothing better matched.
  P.stepIngs = function (text, ings) {
    var low = ' ' + String(text).toLowerCase().replace(/[^a-z0-9 -]/g, ' ') + ' ', hit = [];
    ings.forEach(function (ing, i) {
      if (ing.group) return;
      var ws = P.ingWords(ing);
      for (var j = 0; j < ws.length; j++) {
        var w = ws[j], re = new RegExp('[ -]' + P.reEsc(w) + '(?:e?s)?[ -]');
        if (re.test(low)) { hit.push({ i: i, w: w, full: j === 0 }); break; }
      }
    });
    // Drop a short-word match when another ingredient matched on the same word with its full name.
    return hit.filter(function (h) {
      return h.full || !hit.some(function (o) { return o !== h && o.full && P.key(ings[o.i].item).indexOf(h.w) >= 0; });
    }).map(function (h) { return h.i; });
  };

  // A step as HTML: amounts rescaled and converted, temperatures in your system, and durations as timer buttons.
  // tid makes each timer button's id; ings are the recipe's ingredient lines.
  P.stepHTML = function (text, ings, factor, sys, tid) {
    var parts = [], s = String(text || ''), f = factor || 1;
    // Find every special span, then build the HTML around them in order.
    var marks = [];
    P.timers(s).forEach(function (t, n) { marks.push({ at: t.at, len: t.len, html: '<button class="tmr" data-act="timer" data-sec="' + t.sec + '" data-label="' + P.esc(tid ? tid.label : '') + '" data-tid="' + (tid ? tid.id + '-' + n : n) + '"><i class="ic-timer"></i>' + P.esc(t.text) + '</button>' }); });
    var tre = /(\d{2,3})\s*°\s*([FC])\b(\s*\(\s*\d{2,3}\s*°\s*[FC]\s*\))?/g, m;
    while ((m = tre.exec(s))) {
      var v = +m[1], u = m[2], other = m[3], txt;
      if (other) txt = m[0];
      else if (sys === 'metric' && u === 'F') txt = P.fToC(v) + '°C';
      else if (sys === 'us' && u === 'C') txt = P.cToF(v) + '°F';
      else txt = m[0];
      marks.push({ at: m.index, len: m[0].length, html: '<b class="mono">' + P.esc(txt) + '</b>' });
    }
    // Amounts with a measuring unit: "2¼ cups flour", "2 tbsp balls".
    var are = new RegExp('(' + NUM + ')(?:\\s*(?:-|–|to)\\s*(' + NUM + '))?\\s*(' + unitNames.map(function (u) { return P.reEsc(u[0]); }).join('|') + ')(?![a-z])', 'gi');
    while ((m = are.exec(s))) {
      if (marks.some(function (k) { return m.index < k.at + k.len && m.index + m[0].length > k.at; })) continue;
      var uk = null;
      for (var i = 0; i < unitNames.length; i++) if (unitNames[i][0] === m[3].toLowerCase()) { uk = unitNames[i][1]; break; }
      if (!uk || (uk === 'l' || uk === 'g') && m[3].length === 1 && /[a-z]/i.test(s.charAt(m.index + m[0].length))) continue;
      // The food after the amount decides grams vs cups; match it to an ingredient when we can.
      var after = s.slice(m.index + m[0].length, m.index + m[0].length + 40).toLowerCase(), item = '';
      ings.forEach(function (ing) { if (!item && ing.item && P.ingWords(ing).some(function (w) { return after.indexOf(w) >= 0; })) item = ing.item; });
      var ing = { q: P.num(m[1]), q2: m[2] ? P.num(m[2]) : null, u: uk, item: item || after.split(/[ ,.]/).filter(Boolean).slice(0, 2).join(' ') };
      var sh = P.show(ing, item ? f : 1, sys), alt = sh.alt && sys !== 'metric' ? ' (' + sh.alt + ')' : '';
      marks.push({ at: m.index, len: m[0].length, html: '<b class="mono">' + P.esc(sh.qty) + '</b>' + (alt ? '<span class="alt mono">' + P.esc(alt) + '</span>' : '') });
    }
    // Bare counts of an ingredient when scaled: "crack in 6 eggs" -> "crack in 3 eggs".
    if (f !== 1) {
      var cre = new RegExp('\\b(\\d+)\\s+((?:[a-z-]+\\s+){0,2}?)([a-z-]+)', 'gi');
      while ((m = cre.exec(s))) {
        var at = m.index;
        if (marks.some(function (k) { return at < k.at + k.len && at + m[0].length > k.at; })) continue;
        var word = P.singular(m[3].toLowerCase()), found = null;
        ings.forEach(function (ing) { if (!found && ing.q != null && !D.units[ing.u] && P.singular(P.key(ing.item).split(' ').pop()) === word) found = ing; });
        if (found) marks.push({ at: at, len: m[1].length, html: '<b class="mono">' + P.esc(P.fmtNum(+m[1] * f)) + '</b>' });
      }
    }
    marks.sort(function (a, b) { return a.at - b.at; });
    var pos = 0;
    marks.forEach(function (k) {
      if (k.at < pos) return;
      parts.push(P.esc(s.slice(pos, k.at)), k.html);
      pos = k.at + k.len;
    });
    parts.push(P.esc(s.slice(pos)));
    return parts.join('');
  };

  // ---------- grocery merging ----------
  // Grocery items keep an amount per kind: v (teaspoons), w (grams), c:<unit> (counted). Merging the same food
  // adds within a kind; a volume of a food with a known weight per cup joins its weight.
  P.addAmount = function (amts, ing, factor) {
    var a = P.amount(ing, factor);
    if (!a) { amts.x = (amts.x || 0) + 1; return amts; }
    var k = a.k === 'c' ? 'c:' + (ing.sz ? ing.sz + ' ' : '') + (a.u || '') : a.k, v = a.v2 != null ? a.v2 : a.v;
    if (k === 'v' && amts.w != null && P.density(ing.item) && !P.isLiquid(ing.item)) { k = 'w'; v = v / 48 * P.density(ing.item); }
    else if (k === 'w' && amts.v != null && P.density(ing.item) && !P.isLiquid(ing.item)) { amts.w = (amts.w || 0) + amts.v / 48 * P.density(ing.item); delete amts.v; }
    amts[k] = (amts[k] || 0) + v;
    return amts;
  };
  // An item's amounts as words: "6 tbsp", "1 lb + 2 cups", "3 cloves".
  P.amountText = function (amts, item, sys) {
    var out = [];
    Object.keys(amts || {}).forEach(function (k) {
      var v = amts[k];
      if (k === 'x') return;
      if (k === 'v') {
        if (sys === 'metric') { var d = P.density(item); if (d && !P.isLiquid(item) && v > 3) { var g = P.fmtMetric(v / 48 * d, 'w'); out.push(g.n + g.u); } else if (v <= 3) { var t = P.usVolume(v); out.push(t.n + ' ' + P.unitWord(t.u, t.q)); } else { var ml = P.fmtMetric(v / D.units.ml.f, 'v'); out.push(ml.n + ml.u); } }
        else { var u = P.usVolume(v); out.push(u.n + ' ' + P.unitWord(u.u, u.q)); }
      } else if (k === 'w') {
        if (sys === 'metric') { var mm = P.fmtMetric(v, 'w'); out.push(mm.n + mm.u); }
        else { var w = P.usWeight(v); out.push(w.n + ' ' + w.u); }
      } else {
        var cu = k.slice(2), parts = cu.split(' '), unit = parts.pop(), sz = parts.join(' ');
        out.push(P.fmtNum(v) + (unit ? ' ' + (sz ? sz + ' ' : '') + P.unitWord(unit, v) : ''));
      }
    });
    return out.join(' + ');
  };
  P.aisle = function (item) {
    var s = ' ' + String(item || '').toLowerCase() + ' ';
    for (var i = 0; i < D.aisleWords.length; i++) {
      var a = D.aisleWords[i];
      for (var j = 0; j < a[1].length; j++) {
        var w = a[1][j];
        if (w === 'salt' && /\bsalted\b/.test(s)) continue;
        if (w === 'clove' && /garlic/.test(s)) continue;
        if (w === 'ground ' && /ground (beef|pork|lamb|turkey|chicken|meat)/.test(s)) continue;
        if (w === 'powder' && /baking powder/.test(s)) continue;
        if (s.indexOf(w) >= 0) return a[0];
      }
    }
    return 'Other';
  };

  // ---------- allergens and diets ----------
  P.allergens = function (ings) {
    var text = ings.filter(function (i) { return !i.group; }).map(function (i) { return ' ' + String(i.item || i.raw || '').toLowerCase() + ' '; });
    var out = [];
    D.allergens.forEach(function (a) {
      var hits = [];
      text.forEach(function (t, n) {
        var clear = a.not && a.not.some(function (x) { return t.indexOf(x) >= 0; });
        if (!clear && a.w.some(function (w) { return t.indexOf(w) >= 0; })) hits.push(n);
      });
      if (hits.length) out.push({ id: a.id, name: a.name, n: hits.length });
    });
    return out;
  };
  P.diet = function (ings) {
    var lines = ings.filter(function (i) { return !i.group; }).map(function (i) { return ' ' + String(i.item || i.raw || '').toLowerCase() + ' '; });
    var has = function (list, nots) {
      return lines.some(function (t) {
        if (nots && nots.some(function (x) { return t.indexOf(x) >= 0; })) return false;
        return list.some(function (w) { return new RegExp('[^a-z]' + P.reEsc(w)).test(t); });
      });
    };
    var out = [], meat = has(D.meat);
    if (!meat) out.push('Vegetarian');
    if (!meat && !has(D.animal, ['peanut butter', 'almond butter', 'coconut milk', 'almond milk', 'oat milk', 'soy milk', 'eggplant', 'butternut', 'butter bean', 'cocoa butter'])) out.push('Vegan');
    var al = P.allergens(ings).map(function (a) { return a.id; });
    if (al.indexOf('gluten') < 0) out.push('Gluten-free');
    if (al.indexOf('dairy') < 0) out.push('Dairy-free');
    if (al.indexOf('nuts') < 0 && al.indexOf('peanut') < 0) out.push('Nut-free');
    if (!has(D.fodmap)) out.push('Low-FODMAP');
    return out;
  };

  // ---------- a whole recipe from text (paste, scan, or a web page with no recipe data) ----------
  var HEAD_ING = /^(#+\s*)?(ingredients?|you will need|you'll need|what you need|shopping list)\s*:?\s*$/i;
  var HEAD_STEP = /^(#+\s*)?(instructions?|directions?|method|steps?|preparation|how to make it|to make|procedure)\s*:?\s*$/i;
  var HEAD_NOTES = /^(#+\s*)?(notes?|tips?|cook'?s notes?|storage|nutrition.*)\s*:?\s*$/i;
  P.meta = function (line, r) {
    var m, s = line.trim();
    if ((m = s.match(/^(?:serves|servings|yield|yields|makes|portions)\s*:?\s*(\d+)(?:\s*(?:-|to)\s*\d+)?\s*([a-z ]*)$/i))) {
      r.serves = +m[1];
      var yu = m[2].trim().toLowerCase();
      if (yu && !/^(servings?|people|portions?)$/.test(yu)) r.yieldUnit = yu;
      return true;
    }
    if ((m = s.match(/^(prep(?:aration)?(?: time)?|cook(?:ing)?(?: time)?|total(?: time)?|active(?: time)?)\s*:?\s*(.+)$/i))) {
      var min = P.minutesIn(m[2]);
      if (min == null) return false;
      var k = m[1].toLowerCase();
      if (/^prep|^active/.test(k)) r.prep = min; else if (/^cook/.test(k)) r.cook = min; else r.total = min;
      return true;
    }
    return false;
  };
  P.minutesIn = function (s) {
    var t = P.timers(String(s));
    if (!t.length) return null;
    return Math.round(t.reduce(function (a, x) { return a + x.sec; }, 0) / 60);
  };
  P.looksIng = function (s) {
    s = P.clean(s);
    if (!s) return false;
    if (new RegExp('^[-*•▢]?\\s*(' + NUM + ')\\s*\\S').test(s) && s.length < 120 && !/\.\s+[A-Z]/.test(s)) return !/^\d+[.)]\s/.test(s);
    if (/^(a|an|one|two|three|half a)\s+(cup|tablespoon|teaspoon|pinch|handful|clove|can|bunch)/i.test(s)) return true;
    if (/\b(to taste|for serving|for garnish|optional)\b/i.test(s) && s.length < 60) return true;
    return false;
  };
  P.text = function (text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n').map(function (l) { return l.replace(/\t/g, ' ').trim(); });
    var r = { title: '', summary: '', ings: [], steps: [], notes: [], serves: null, prep: null, cook: null, total: null };
    var mode = '', sawHead = false;
    lines.forEach(function (l) { if (HEAD_ING.test(l) || HEAD_STEP.test(l)) sawHead = true; });
    var pendingStep = null;
    function pushStep(s) {
      s = s.replace(/^(step\s*)?\d+\s*[.):-]\s*/i, '').replace(/^[-*•]\s*/, '').trim();
      if (s) r.steps.push(s);
    }
    lines.forEach(function (l, i) {
      if (!l) { if (pendingStep) { pushStep(pendingStep); pendingStep = null; } return; }
      if (HEAD_ING.test(l)) { mode = 'i'; return; }
      if (HEAD_STEP.test(l)) { mode = 's'; return; }
      if (HEAD_NOTES.test(l)) { if (pendingStep) { pushStep(pendingStep); pendingStep = null; } mode = 'n'; return; }
      if (P.meta(l, r)) return;
      if (!r.title && !mode && !P.looksIng(l) && l.length < 90 && !/^\d+[.)]/.test(l)) { r.title = l.replace(/^#+\s*/, ''); return; }
      if (mode === 'n') { r.notes.push(l); return; }
      var m2 = mode;
      if (!m2) {
        if (P.looksIng(l) || (P.isGroup(l) && i + 1 < lines.length && P.looksIng(lines[i + 1]))) m2 = 'i';
        else if (/^(step\s*)?\d+\s*[.)]\s/i.test(l) || l.length > 70) m2 = 's';
        else if (!sawHead && !r.ings.length && !r.steps.length && !r.summary && l.length > 30) { r.summary = l; return; }
        else m2 = r.steps.length ? 's' : 'i';
      }
      if (m2 === 'i') {
        // After the ingredients a long sentence is a step, even without a heading.
        if (mode === 'i' && !sawHead === false && l.length > 90 && !P.looksIng(l)) { m2 = 's'; }
        else { r.ings.push(l.replace(/^[-*•▢□]\s*/, '')); return; }
      }
      // Steps: a numbered line starts a new step; a line that carries on a sentence joins the one before.
      var starts = /^(step\s*)?\d+\s*[.):-]\s*/i.test(l) || /^[-*•]\s/.test(l);
      if (pendingStep && !starts && !/[.!?:)]$/.test(pendingStep)) pendingStep += ' ' + l;
      else { if (pendingStep) pushStep(pendingStep); pendingStep = l; }
    });
    if (pendingStep) pushStep(pendingStep);
    if (!r.title && r.summary) { r.title = r.summary; r.summary = ''; }
    return r;
  };

  // ---------- recipes from web pages ----------
  P.ent = function (s) {
    return String(s == null ? '' : s)
      .replace(/<!\[CDATA\[|\]\]>/g, '')
      .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(+n); })
      .replace(/&#x([0-9a-f]+);/gi, function (_, n) { return String.fromCharCode(parseInt(n, 16)); })
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;|&rsquo;|&lsquo;/g, "'")
      .replace(/&ldquo;|&rdquo;/g, '"').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&frac12;/g, '½')
      .replace(/&frac14;/g, '¼').replace(/&frac34;/g, '¾').replace(/&deg;/g, '°').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&hellip;/g, '…').replace(/&eacute;/g, 'é').replace(/&egrave;/g, 'è');
  };
  P.stripTags = function (s) { return P.clean(P.ent(String(s || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' '))); };
  // ISO 8601 durations from recipe data: "PT1H30M" -> 90.
  // Cook time when a recipe gives only prep and total: total minus prep. Zero or missing cook time counts as not given.
  P.cookFrom = function (prep, cook, total) {
    prep = +prep || 0; cook = +cook || 0; total = +total || 0;
    if (cook > 0) return cook;
    if (total > 0 && total > prep) return total - prep;
    return null;
  };
  P.iso = function (s) {
    if (!s) return null;
    if (typeof s === 'number') return s;
    var m = String(s).match(/P(?:(\d+)D)?T?(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+)S)?/i);
    if (!m || !(m[1] || m[2] || m[3] || m[4])) return P.minutesIn(s);
    return Math.round((+m[1] || 0) * 1440 + (+m[2] || 0) * 60 + (+m[3] || 0) + (+m[4] || 0) / 60);
  };
  function types(o) { var t = o && o['@type']; return Array.isArray(t) ? t : t ? [t] : []; }
  P.findRecipe = function (o, depth) {
    if (!o || typeof o !== 'object' || (depth || 0) > 6) return null;
    if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) { var f = P.findRecipe(o[i], (depth || 0) + 1); if (f) return f; } return null; }
    if (types(o).some(function (t) { return /(^|\/)Recipe$/i.test(t); })) return o;
    var keys = ['@graph', 'mainEntity', 'mainEntityOfPage', 'itemListElement', 'item'];
    for (var k = 0; k < keys.length; k++) if (o[keys[k]]) { var g = P.findRecipe(o[keys[k]], (depth || 0) + 1); if (g) return g; }
    return null;
  };
  function textOf(x) { if (x == null) return ''; if (typeof x === 'string') return P.stripTags(x); if (Array.isArray(x)) return x.map(textOf).join(', '); return P.stripTags(x.name || x.text || x['@id'] || ''); }
  function imgOf(x) {
    if (!x) return '';
    if (typeof x === 'string') return x;
    if (Array.isArray(x)) return imgOf(x[x.length > 1 ? 0 : 0]);
    return x.url || x.contentUrl || x['@id'] || '';
  }
  // Steps from recipeInstructions: a string, a list of strings, HowToStep objects, or HowToSection groups.
  function stepsOf(x, out, sec) {
    out = out || [];
    if (!x) return out;
    if (typeof x === 'string') {
      var t = P.ent(x).replace(/<\/(p|li|div|h\d)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ');
      t.split(/\n+|(?:^|\s)\d+\.\s+(?=[A-Z])/).map(P.clean).filter(Boolean).forEach(function (s) { out.push({ text: s, sec: sec || '' }); });
      return out;
    }
    if (Array.isArray(x)) { x.forEach(function (y) { stepsOf(y, out, sec); }); return out; }
    if (types(x).indexOf('HowToSection') >= 0) { stepsOf(x.itemListElement || x.steps, out, textOf(x.name)); return out; }
    if (x.itemListElement) { stepsOf(x.itemListElement, out, sec); return out; }
    var s = P.stripTags(x.text || x.description || x.name || '');
    if (s) out.push({ text: s, sec: sec || '' });
    return out;
  }
  // A recipe object from JSON-LD in our own shape.
  P.fromSchema = function (o, url) {
    var y = o.recipeYield, serves = null, yieldUnit = '';
    if (Array.isArray(y)) y = y[0];
    if (y != null) { var ym = String(y).match(/(\d+)\s*(.*)/); if (ym) { serves = +ym[1]; var yu = ym[2].trim().toLowerCase(); if (yu && !/^(servings?|people|portions?|serves)/.test(yu)) yieldUnit = yu.split(/[ ,(]/)[0]; } }
    var ings = (Array.isArray(o.recipeIngredient) ? o.recipeIngredient : Array.isArray(o.ingredients) ? o.ingredients : typeof o.recipeIngredient === 'string' ? o.recipeIngredient.split('\n') : []).map(function (s) { return P.stripTags(s); }).filter(Boolean);
    var steps = stepsOf(o.recipeInstructions), lines = [], sec = '';
    steps.forEach(function (s) { sec = s.sec || ''; lines.push(sec ? { text: s.text, sec: sec } : s.text); });
    var prep = P.iso(o.prepTime), cook = P.iso(o.cookTime), total = P.iso(o.totalTime);
    cook = P.cookFrom(prep, cook, total) != null ? P.cookFrom(prep, cook, total) : cook;
    var author = o.author ? (Array.isArray(o.author) ? o.author[0] : o.author) : null;
    var cat = textOf(o.recipeCategory), cuisine = textOf(o.recipeCuisine), kw = typeof o.keywords === 'string' ? o.keywords.split(',') : Array.isArray(o.keywords) ? o.keywords : [];
    var site = '';
    try { site = url ? String(url).replace(/^https?:\/\/(www\.)?/, '').split('/')[0] : ''; } catch (e) { }
    return {
      title: textOf(o.name) || 'Untitled recipe', summary: textOf(o.description).slice(0, 400), ings: ings, steps: lines,
      serves: serves, yieldUnit: yieldUnit, prep: prep, cook: cook, image: imgOf(o.image) ? P.absUrl(imgOf(o.image), url) : '',
      author: author ? textOf(author.name || author) : '', site: site, url: url || o.url || '',
      course: cat.split(',')[0].trim(), cuisine: cuisine.split(',')[0].trim(), keywords: kw.map(P.clean).filter(Boolean).slice(0, 12),
      license: textOf(o.license)
    };
  };
  // A recipe from a whole web page. Tries recipe data (JSON-LD), then microdata, then the page's own words.
  // Returns { recipe, how } or null.
  P.fromHTML = function (html, url) {
    html = String(html || '');
    var m, re = /<script[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi;
    while ((m = re.exec(html))) {
      var raw = m[1].trim().replace(/^<!--|-->$/g, '').replace(/^\/\*<!\[CDATA\[\*\/|\/\*\]\]>\*\/$/g, '');
      var data = null;
      try { data = JSON.parse(raw); } catch (e) { try { data = JSON.parse(raw.replace(/[\u0000-\u001f]+/g, ' ')); } catch (e2) { data = null; } }
      var rec = data && P.findRecipe(data);
      if (rec) {
        var out = P.fromSchema(rec, url);
        if (!out.image) out.image = P.ogImage(html, url);
        if (out.ings.length || out.steps.length) return { recipe: out, how: 'recipe data' };
      }
    }
    var md = P.microdata(html, url);
    if (md && (md.ings.length || md.steps.length)) return { recipe: md, how: 'page markup' };
    var tx = P.pageText(html);
    var t = P.text(tx.text);
    if (t.ings.length >= 2 && t.steps.length >= 1) {
      t.title = tx.title || t.title;
      t.image = P.ogImage(html, url);
      t.url = url; t.site = url ? String(url).replace(/^https?:\/\/(www\.)?/, '').split('/')[0] : '';
      return { recipe: t, how: 'page text' };
    }
    return null;
  };
  P.ogImage = function (html, url) {
    var m = String(html).match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) || String(html).match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
    return m ? P.absUrl(P.ent(m[1]), url) : '';
  };
  P.absUrl = function (u, base) {
    if (!u || /^https?:/i.test(u) || !base) return u || '';
    try { return new URL(u, base).toString(); } catch (e) { return u; }
  };
  // Microdata: itemprop="recipeIngredient" and friends.
  P.microdata = function (html, url) {
    if (!/itemprop=["']?(recipeIngredient|ingredients)/i.test(html)) return null;
    var grab = function (prop) {
      var out = [], re = new RegExp('<(\\w+)[^>]*itemprop=["\']?' + prop + '["\']?[^>]*>([\\s\\S]*?)</\\1>', 'gi'), m;
      while ((m = re.exec(html))) out.push(m[2]);
      return out;
    };
    var ings = grab('(?:recipeIngredient|ingredients)').map(P.stripTags).filter(Boolean);
    var steps = [];
    grab('recipeInstructions').forEach(function (h) {
      var li = h.match(/<li[^>]*>[\s\S]*?<\/li>|<p[^>]*>[\s\S]*?<\/p>/gi);
      (li || [h]).forEach(function (x) { var s = P.stripTags(x); if (s) steps.push(s); });
    });
    var name = grab('name')[0], title = name ? P.stripTags(name) : P.pageText(html).title;
    return { title: title || 'Untitled recipe', summary: '', ings: ings, steps: steps, image: P.ogImage(html, url), url: url,
      site: url ? String(url).replace(/^https?:\/\/(www\.)?/, '').split('/')[0] : '' };
  };
  // A page's readable words, one block per line, with the clutter (menus, scripts, ads, comments) taken out.
  P.pageText = function (html) {
    var t = String(html || '');
    var title = (t.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) || t.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || t.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
    t = t.replace(/<(script|style|noscript|svg|nav|header|footer|aside|form|iframe|button)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<(br|\/p|\/li|\/h\d|\/div|\/tr|li|h\d)[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, ' ');
    t = P.ent(t).split('\n').map(P.clean).filter(function (l) { return l && l.length < 600; }).join('\n');
    // Keep from the ingredients heading on, when there is one: the life story above it isn't the recipe.
    var at = t.search(/\n(ingredients?)\s*:?\s*\n/i);
    if (at > 0) t = t.slice(at);
    return { title: title ? P.stripTags(title).replace(/\s*[|–-]\s*[^|–-]+$/, '') : '', text: t };
  };

  // ---------- line diff, for version history ----------
  P.diff = function (a, b) {
    a = a || []; b = b || [];
    var n = a.length, m = b.length, i, j, L = [];
    for (i = 0; i <= n; i++) { L.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var out = []; i = 0; j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) { out.push({ t: '=', s: a[i] }); i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) { out.push({ t: '-', s: a[i] }); i++; }
      else { out.push({ t: '+', s: b[j] }); j++; }
    }
    while (i < n) out.push({ t: '-', s: a[i++] });
    while (j < m) out.push({ t: '+', s: b[j++] });
    return out;
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
