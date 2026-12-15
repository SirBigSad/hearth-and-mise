// Hearth & Mise: drawings. Line icons, and the drawn covers recipes get until you add a photo: a top-down view
// of the dish on linen, the same every time for the same recipe.
(function (HM) {
  'use strict';
  var A = HM.Art = {};

  // ---------- icons (24x24, drawn with lines) ----------
  var I = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    up: '<path d="M6 15l6-6 6 6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    bookmark: '<path d="M7 4h10v16l-5-3.5L7 20z"/>',
    bookmarkOn: '<path d="M7 4h10v16l-5-3.5L7 20z" fill="currentColor"/>',
    share: '<path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/>',
    more: '<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>',
    timer: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M10 2.8h4M12 2.8v2.6"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
    pause: '<path d="M9 6v12M15 6v12"/>',
    play: '<path d="M8 5.5v13l10-6.5z"/>',
    edit: '<path d="M4 20l4.2-1 10.5-10.5a2 2 0 0 0-3-3L5.2 16z"/><path d="M14 7l3 3"/>',
    history: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4M12 8v4l3 2"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    print: '<path d="M7 9V4h10v5M7 17H4v-7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v7h-3"/><rect x="7" y="14" width="10" height="6"/>',
    cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    cart: '<path d="M3.5 4.5h2.2l2.3 11h10.5l2-8H7"/><circle cx="9.5" cy="19.3" r="1.4"/><circle cx="17" cy="19.3" r="1.4"/>',
    book: '<path d="M5 4.5h10.5a2.5 2.5 0 0 1 2.5 2.5v13H7.5A2.5 2.5 0 0 1 5 17.5z"/><path d="M5 17.5A2.5 2.5 0 0 1 7.5 15H18"/>',
    pot: '<path d="M4.5 10h15v6.5a3.5 3.5 0 0 1-3.5 3.5H8a3.5 3.5 0 0 1-3.5-3.5z"/><path d="M2.5 10h19M9 6.5c0-1.5 1-1.5 1-3M14 6.5c0-1.5 1-1.5 1-3"/>',
    flame: '<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-3.3 2.6-5 3.5-8.4 2 1.3 2.6 3 2.6 4.4 1-.8 1.5-2 1.6-3.4 2.4 1.9 4.3 4.6 4.3 7.4 0 3.2-2.4 5.6-6 5.6z"/>',
    leaf: '<path d="M5 19c0-8 5-13 14-14-.5 9-5.5 14-14 14z"/><path d="M5 19l8-8"/>',
    spark: '<path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8z"/><path d="M18.5 16.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    heart: '<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/>',
    star: '<path d="M12 3.8l2.5 5.2 5.6.7-4.1 3.9 1 5.6-5-2.7-5 2.7 1-5.6L3.9 9.7l5.6-.7z"/>',
    starOn: '<path d="M12 3.8l2.5 5.2 5.6.7-4.1 3.9 1 5.6-5-2.7-5 2.7 1-5.6L3.9 9.7l5.6-.7z" fill="currentColor"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    camera: '<path d="M4 8h3.5l1.5-2.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    image: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/>',
    file: '<path d="M6 3.5h8l4 4V20.5H6z"/><path d="M14 3.5v4h4"/>',
    text: '<path d="M5 6h14M5 10h14M5 14h9M5 18h6"/>',
    trash: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
    mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M6 11.5a6 6 0 0 0 12 0M12 17.5v3"/>',
    wave: '<path d="M7.5 12.5V6.8a1.4 1.4 0 0 1 2.8 0V11M10.3 10.5V5.2a1.4 1.4 0 0 1 2.8 0V11M13.1 10.8V6.2a1.4 1.4 0 0 1 2.8 0v5.5M15.9 9.5a1.4 1.4 0 0 1 2.8 0v4.2c0 3.8-2.6 6.8-6.3 6.8-2.5 0-4-1.1-5.4-3.2L5 14.5a1.4 1.4 0 0 1 2.4-1.5l.1.1"/>',
    list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.8" cy="6.5" r="1.1" fill="currentColor"/><circle cx="4.8" cy="12" r="1.1" fill="currentColor"/><circle cx="4.8" cy="17.5" r="1.1" fill="currentColor"/>',
    note: '<path d="M5 4.5h14v10l-5 5H5z"/><path d="M14 19.5v-5h5M8.5 9h7M8.5 12.5h4"/>',
    user: '<circle cx="12" cy="9" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
    jar: '<path d="M8 3.5h8v3H8z"/><path d="M7 6.5h10a1.5 1.5 0 0 1 1.5 1.5v10.5A2 2 0 0 1 16.5 20.5h-9a2 2 0 0 1-2-2V8A1.5 1.5 0 0 1 7 6.5z"/><path d="M5.5 11h13"/>',
    download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>',
    upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19.5h14"/>',
    fork: '<circle cx="7" cy="5.5" r="2"/><circle cx="17" cy="5.5" r="2"/><circle cx="12" cy="19" r="2"/><path d="M7 7.5v1.5a3 3 0 0 0 3 3h4a3 3 0 0 0 3-3V7.5M12 12v5"/>',
    scale: '<path d="M4 18h16M6 18l6-11 6 11"/><circle cx="12" cy="6" r="1.4"/>',
    swap: '<path d="M7 7h12l-3.5-3.5M17 17H5l3.5 3.5"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    folder: '<path d="M3.5 7a1.5 1.5 0 0 1 1.5-1.5h4.5l2 2.5h7.5A1.5 1.5 0 0 1 20.5 9.5V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z"/>',
    wand: '<path d="M5 19L16 8M14 6l4 4"/><path d="M18 3v3M16.5 4.5h3M7 4v2M6 5h2M19 14v2M18 15h2"/>',
    home: '<path d="M4 11l8-6.5 8 6.5"/><path d="M6 9.5V19h12V9.5"/><path d="M12 19v-4.2c1.4 0 2.2-1 2.2-2.2 0-1.5-1.2-2-2.2-3.2-1 1.2-2.2 1.7-2.2 3.2 0 1.2.8 2.2 2.2 2.2z"/>',
    info: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8h.01"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5h4"/>',
    therm: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a3.5 3.5 0 1 1-4 0z"/><path d="M12 9v7"/>',
    drag: '<path d="M8 6h8M8 12h8M8 18h8"/>',
    speak: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'
  };
  A.icon = function (name, cls) {
    return '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (I[name] || I.spark) + '</svg>';
  };
  A.names = Object.keys(I);

  // ---------- covers ----------
  // A small, steady random stream from a word, so a recipe always gets the same drawing (display only).
  A.rng = function (seed) {
    var h = 2166136261;
    String(seed).split('').forEach(function (c) { h = Math.imul(h ^ c.charCodeAt(0), 16777619); });
    return function () { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  };
  var kinds = {
    Soup: 'soup', Baking: 'bread', Dessert: 'cookies', Breakfast: 'shakshuka', Salad: 'salad', Side: 'salad', Lunch: 'plate',
    Dinner: 'plate', Snack: 'cookies', Drink: 'soup', Sauce: 'soup'
  };
  A.kindFor = function (r) {
    if (r.art) return r.art;
    var t = (r.title + ' ' + r.ings.map(function (i) { return i.item || ''; }).join(' ')).toLowerCase();
    if (/pasta|spaghetti|noodle|linguine|rigatoni|penne/.test(t)) return /cream|egg|cheese|carbonara|alfredo/.test(t) ? 'pasta2' : 'pasta';
    if (/soup|stew|broth|chili|curry/.test(t)) return 'soup';
    if (/bread|loaf|boule|focaccia|dough/.test(r.title.toLowerCase())) return 'bread';
    if (/cookie|brownie|biscuit/.test(t)) return 'cookies';
    if (/salad/.test(t)) return 'salad';
    if (/chicken thigh|skillet|chicken/.test(t)) return 'skillet';
    if (/cutlet|schnitzel|milanese|chop/.test(t)) return 'cutlet';
    if (/egg/.test(t) && /tomato/.test(t)) return 'shakshuka';
    return kinds[r.course] || 'plate';
  };
  function leaf(x, y, l, a, c) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + l + '" ry="' + (l * 0.42) + '" fill="' + c + '" transform="rotate(' + a + ' ' + x + ' ' + y + ')"/>';
  }
  function lemon(x, y, r) {
    var s = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#F4D35E"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.82) + '" fill="#FBEFB0"/>';
    for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4; s += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + Math.cos(a) * r * 0.78).toFixed(1) + '" y2="' + (y + Math.sin(a) * r * 0.78).toFixed(1) + '" stroke="#F4D35E" stroke-width="' + (r * 0.12).toFixed(1) + '"/>'; }
    return s;
  }
  function sprig(x, y, len, a, rnd) {
    var s = '<g transform="rotate(' + a + ' ' + x + ' ' + y + ')"><line x1="' + x + '" y1="' + y + '" x2="' + (x + len) + '" y2="' + y + '" stroke="#5E7A4A" stroke-width="1.2"/>';
    for (var k = 4; k < len; k += 5) s += leaf(x + k, y - 2.2, 2.6, -35, '#6F8F55') + leaf(x + k + 2, y + 2.2, 2.6, 35, '#6F8F55');
    return s + '</g>';
  }
  function scatter(rnd, n, cx, cy, rad, fn) {
    var s = '';
    for (var k = 0; k < n; k++) { var a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * rad; s += fn(cx + Math.cos(a) * d, cy + Math.sin(a) * d, k); }
    return s;
  }
  function plate(cx, cy, r, inner) {
    return '<circle cx="' + cx + '" cy="' + (cy + 4) + '" r="' + (r + 2) + '" fill="#000" opacity=".10"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#FBF8F3"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.74) + '" fill="' + (inner || '#F3EEE6') + '"/>';
  }
  function skillet(cx, cy, r, inside) {
    return '<rect x="' + (cx + r * 0.7) + '" y="' + (cy - r * 0.14) + '" width="' + (r * 0.95) + '" height="' + (r * 0.28) + '" rx="' + (r * 0.1) + '" fill="#2A2522" transform="rotate(-28 ' + cx + ' ' + cy + ')"/>' +
      '<circle cx="' + cx + '" cy="' + (cy + 5) + '" r="' + (r + 3) + '" fill="#000" opacity=".16"/><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#2E2926"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.88) + '" fill="' + (inside || '#3A332F') + '"/>';
  }
  A.draw = {
    skillet: function (rnd) {
      var s = skillet(100, 104, 66, '#6B4A2B'), spots = [[78, 84], [122, 82], [80, 126], [124, 124]];
      spots.forEach(function (p) {
        var a = (rnd() * 60 - 30).toFixed(0);
        s += '<g transform="rotate(' + a + ' ' + p[0] + ' ' + p[1] + ')"><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="22" ry="17" fill="#B8742F"/><ellipse cx="' + (p[0] - 3) + '" cy="' + (p[1] - 3) + '" rx="17" ry="12" fill="#D9963F"/><ellipse cx="' + (p[0] - 6) + '" cy="' + (p[1] - 6) + '" rx="7" ry="4" fill="#EDB760" opacity=".8"/></g>';
      });
      s += lemon(101, 103, 10) + lemon(60, 104, 8) + lemon(140, 106, 8);
      s += sprig(70, 146, 30, -15, rnd) + sprig(118, 60, 26, 20, rnd) + scatter(rnd, 10, 100, 104, 50, function (x, y) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.4" fill="#F1E3C3"/>'; });
      return s + lemon(176, 36, 14) + sprig(18, 176, 34, -30, rnd);
    },
    pasta: function (rnd, red) {
      var s = plate(100, 102, 72), k;
      for (k = 0; k < 26; k++) {
        var r = 14 + rnd() * 34, a = rnd() * 360, l = 80 + rnd() * 140;
        s += '<path d="M' + (100 + r) + ' 102 A' + r + ' ' + r + ' 0 0 1 ' + (100 + r * Math.cos(l * Math.PI / 180)).toFixed(1) + ' ' + (102 + r * Math.sin(l * Math.PI / 180)).toFixed(1) + '" transform="rotate(' + a.toFixed(0) + ' 100 102)" stroke="' + (k % 3 ? '#E9C877' : '#DDB55F') + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
      }
      s += scatter(rnd, 11, 100, 100, 34, function (x, y) { return '<rect x="' + (x - 5).toFixed(1) + '" y="' + (y - 4).toFixed(1) + '" width="10" height="8" rx="2.5" fill="' + (red || '#D64B33') + '" transform="rotate(' + (rnd() * 90).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>'; });
      s += leaf(88, 86, 8, 20, '#3F7A3A') + leaf(112, 112, 9, -40, '#4C8A45') + leaf(104, 84, 7, 70, '#3F7A3A');
      s += scatter(rnd, 30, 100, 100, 36, function (x, y) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="1.2" fill="#FFF7DF"/>'; });
      s += '<circle cx="34" cy="34" r="15" fill="#D64B33"/><circle cx="30" cy="30" r="4" fill="#E87A5F"/><path d="M34 20l3-5" stroke="#4C7A35" stroke-width="2"/>';
      return s + '<circle cx="174" cy="168" r="13" fill="#E5533B"/><circle cx="170" cy="164" r="3.5" fill="#EE8A70"/>' + leaf(160, 34, 9, 30, '#4C8A45');
    },
    pasta2: function (rnd) {
      var s = plate(100, 102, 72), k;
      for (k = 0; k < 28; k++) {
        var r = 12 + rnd() * 36, a = rnd() * 360, l = 80 + rnd() * 160;
        s += '<path d="M' + (100 + r) + ' 102 A' + r + ' ' + r + ' 0 0 1 ' + (100 + r * Math.cos(l * Math.PI / 180)).toFixed(1) + ' ' + (102 + r * Math.sin(l * Math.PI / 180)).toFixed(1) + '" transform="rotate(' + a.toFixed(0) + ' 100 102)" stroke="' + (k % 3 ? '#F0D58C' : '#E6C46F') + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
      }
      s += scatter(rnd, 12, 100, 100, 36, function (x, y) { return '<rect x="' + (x - 6).toFixed(1) + '" y="' + (y - 2.5).toFixed(1) + '" width="12" height="5" rx="1.5" fill="#C9785F" transform="rotate(' + (rnd() * 180).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>'; });
      s += scatter(rnd, 70, 100, 100, 44, function (x, y) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r=".9" fill="#2B241F"/>'; });
      return s + '<path d="M150 150 l30 10 -6 18 -30 -8z" fill="#F2E6C9"/><circle cx="36" cy="40" r="11" fill="#F7E7B6"/><circle cx="36" cy="40" r="5.5" fill="#F2B632"/>';
    },
    cutlet: function (rnd) {
      var s = plate(100, 102, 74);
      s += '<path d="M58 112 C52 82 82 64 112 70 C142 74 152 98 140 120 C130 140 84 146 66 132 Z" fill="#B97432"/><path d="M62 110 C58 86 84 70 110 74 C136 78 146 98 136 116 C126 134 86 138 70 128 Z" fill="#D9984A"/>';
      s += scatter(rnd, 60, 100, 104, 36, function (x, y) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (0.8 + rnd() * 1.4).toFixed(1) + '" fill="' + (rnd() > 0.5 ? '#E9B566' : '#A9642A') + '"/>'; });
      s += scatter(rnd, 16, 108, 92, 24, function (x, y) { return leaf(x, y, 7 + rnd() * 4, rnd() * 180, rnd() > 0.5 ? '#5C8A3E' : '#73A34F'); });
      return s + '<path d="M142 132 a14 14 0 0 1 22 14 z" fill="#F4D35E"/><path d="M146 134 a10 10 0 0 1 14 10z" fill="#FBEFB0"/>' + lemon(30, 170, 12);
    },
    bread: function (rnd) {
      var s = '<rect x="18" y="30" width="164" height="150" rx="22" fill="#B98454"/><rect x="18" y="30" width="164" height="150" rx="22" fill="url(#grain)" opacity=".35"/>';
      s += '<circle cx="100" cy="110" r="60" fill="#000" opacity=".15"/><circle cx="100" cy="104" r="58" fill="#8F5426"/><circle cx="100" cy="104" r="52" fill="#B06B30"/><circle cx="92" cy="94" r="30" fill="#C78241" opacity=".8"/>';
      s += '<path d="M66 82 Q100 104 134 128 M134 80 Q104 100 68 126" stroke="#E9C99A" stroke-width="5" fill="none" stroke-linecap="round"/>';
      s += scatter(rnd, 40, 100, 104, 50, function (x, y) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (0.8 + rnd() * 1.6).toFixed(1) + '" fill="#F6EBDD" opacity=".7"/>'; });
      return s + '<path d="M150 22 l16 -10 6 8 -16 10z" fill="#D7C2A0"/>';
    },
    soup: function (rnd) {
      var s = '<circle cx="100" cy="107" r="74" fill="#000" opacity=".1"/><circle cx="100" cy="102" r="72" fill="#E9DFD0"/><circle cx="100" cy="102" r="60" fill="#C99A57"/><circle cx="96" cy="96" r="40" fill="#D7AA62" opacity=".6"/>';
      s += scatter(rnd, 22, 100, 102, 48, function (x, y) { return '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="5" ry="3.4" fill="#F5EEDF" transform="rotate(' + (rnd() * 180).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>'; });
      s += scatter(rnd, 12, 100, 102, 46, function (x, y) { return '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' q6 -8 12 0 q-6 8 -12 0" fill="#2F5E2C"/>'; });
      s += scatter(rnd, 12, 100, 102, 46, function (x, y) { return '<rect x="' + (x - 2.5).toFixed(1) + '" y="' + (y - 2.5).toFixed(1) + '" width="5" height="5" rx="1" fill="#E07B2E"/>'; });
      s += scatter(rnd, 30, 100, 102, 50, function (x, y) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="1.6" fill="#E9B23A" opacity=".7"/>'; });
      return s + '<rect x="150" y="150" width="40" height="12" rx="6" fill="#CBB79A" transform="rotate(35 170 156)"/>' + sprig(14, 40, 34, 25, rnd);
    },
    cookies: function (rnd) {
      var s = '<rect x="10" y="18" width="180" height="168" rx="6" fill="#F3EBDC"/><rect x="10" y="18" width="180" height="168" rx="6" fill="url(#grain)" opacity=".18"/>';
      [[60, 62], [140, 58], [100, 108], [52, 150], [146, 148]].forEach(function (p) {
        s += '<circle cx="' + p[0] + '" cy="' + (p[1] + 3) + '" r="30" fill="#000" opacity=".1"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="29" fill="#C48A4A"/><circle cx="' + (p[0] - 2) + '" cy="' + (p[1] - 2) + '" r="23" fill="#D9A563"/>';
        s += scatter(rnd, 7, p[0], p[1], 20, function (x, y) { return '<path d="M' + (x - 3).toFixed(1) + ' ' + (y + 2).toFixed(1) + ' l3 -6 3 6z" fill="#3B241A"/>'; });
        s += scatter(rnd, 3, p[0], p[1], 18, function (x, y) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="1.1" fill="#FFFFFF" opacity=".9"/>'; });
      });
      return s;
    },
    shakshuka: function (rnd) {
      var s = skillet(100, 104, 68, '#B8361F');
      s += scatter(rnd, 40, 100, 104, 52, function (x, y) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (2 + rnd() * 3).toFixed(1) + '" fill="' + (rnd() > 0.5 ? '#C9442A' : '#A72E19') + '"/>'; });
      [[74, 82], [124, 80], [100, 104], [70, 128], [128, 128], [100, 146]].forEach(function (p, k) {
        if (k === 5) return;
        s += '<path d="M' + (p[0] - 14) + ' ' + p[1] + ' q2 -12 14 -12 q14 0 14 12 q-2 12 -14 12 q-14 0 -14 -12z" fill="#FBF6EA"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="6.5" fill="#F2A71B"/><circle cx="' + (p[0] - 2) + '" cy="' + (p[1] - 2) + '" r="2" fill="#F9D27A"/>';
      });
      s += scatter(rnd, 14, 100, 104, 50, function (x, y) { return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="5" height="4" rx="1" fill="#FFFDF7"/>'; });
      s += scatter(rnd, 20, 100, 104, 52, function (x, y) { return leaf(x, y, 2.4, rnd() * 180, '#3E7A35'); });
      return s + '<path d="M18 164 q20 -16 46 -4 l-6 22 q-24 -8 -40 0z" fill="#D9A76A"/>';
    },
    salad: function (rnd) {
      var s = '<circle cx="100" cy="107" r="74" fill="#000" opacity=".1"/><circle cx="100" cy="102" r="72" fill="#F1ECE2"/><circle cx="100" cy="102" r="62" fill="#E4DCCD"/>';
      s += scatter(rnd, 34, 100, 102, 52, function (x, y) { return leaf(x, y, 8 + rnd() * 6, rnd() * 180, ['#4E8A3E', '#6FA34A', '#3D7033', '#86B65A'][Math.floor(rnd() * 4)]); });
      s += scatter(rnd, 8, 100, 102, 40, function (x, y) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6" fill="#D94A35"/>'; });
      s += scatter(rnd, 10, 100, 102, 44, function (x, y) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3" fill="#F2E6C6"/>'; });
      return s + lemon(170, 40, 12);
    },
    plate: function (rnd) {
      var s = plate(100, 102, 74);
      s += '<ellipse cx="88" cy="104" rx="30" ry="22" fill="#9A5A2E"/><ellipse cx="85" cy="100" rx="24" ry="16" fill="#B8733D"/>';
      s += scatter(rnd, 14, 128, 106, 16, function (x, y) { return '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="9" ry="3.2" fill="' + (rnd() > 0.5 ? '#5A9A44' : '#4C873A') + '" transform="rotate(' + (rnd() * 180).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>'; });
      s += scatter(rnd, 8, 104, 134, 12, function (x, y) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" fill="#E2B04A"/>'; });
      return s + sprig(24, 34, 34, 30, rnd) + lemon(172, 170, 11);
    }
  };
  // The cover as an SVG string. wide: 16:10 for the recipe page; otherwise square.
  A.cover = function (r, wide) {
    var kind = A.kindFor(r), rnd = A.rng(r.id + kind), fn = A.draw[kind] || A.draw.plate;
    var bgs = { bread: '#E8DCCB', cookies: '#E4D9C7', soup: '#DCD3C4', skillet: '#E9E1D3', shakshuka: '#E6DDCF' }, bg = bgs[kind] || '#EDE6DA';
    var vb = wide ? '-60 4 320 204' : '0 0 200 200';
    return '<svg class="art" viewBox="' + vb + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="grain" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#000" stroke-width=".4" opacity=".25"/></pattern>' +
      '<pattern id="linen" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 2.5h5M2.5 0v5" stroke="#fff" stroke-width=".5" opacity=".35"/></pattern></defs>' +
      '<rect x="-80" y="-20" width="360" height="260" fill="' + bg + '"/><rect x="-80" y="-20" width="360" height="260" fill="url(#linen)"/>' + fn(rnd) + '</svg>';
  };
  // The app's mark: a little house with a flame inside.
  A.logo = function () {
    return '<svg class="logo" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.2L12 4l9 7.2V20H3z" fill="var(--accent)"/><path d="M12 18.2c-2 0-3.2-1.3-3.2-3 0-1.9 1.5-2.8 2-4.7 1.1.7 1.5 1.7 1.5 2.5.6-.4.9-1.1.9-1.9 1.4 1.1 2.1 2.5 2.1 4.1 0 1.7-1.3 3-3.3 3z" fill="var(--bg)"/></svg>';
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
