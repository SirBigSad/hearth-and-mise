// Hearth & Mise: getting recipes in and out. The editor (with paste-a-whole-recipe), importing from a link,
// scanning a card or cookbook page, logging a cook, and printing (index cards, full pages, whole cookbooks).
(function (HM) {
  'use strict';
  var E = HM.EDIT = {}, U = HM.UI, P = HM.P, S = HM.S, D = HM.D, A = HM.Art, esc = P.esc, ic = A.icon;
  var V = function () { return HM.V; };
  var db = function () { return HM.db; };

  // ---------- the add sheet ----------
  E.addSheet = function () {
    var row = function (act, icon, t, sub) { return '<button class="mrow big" data-act="' + act + '">' + ic(icon) + '<span><b>' + t + '</b><small>' + sub + '</small></span></button>'; };
    return '<div class="sh-h"><h2>Add a recipe</h2></div><div class="sh-b menu">' +
      row('newr', 'edit', 'Type or paste', 'Paste a whole recipe and it is split into ingredients and steps.') +
      row('import', 'link', 'Import from a link', 'Most recipe websites work. Or share a page to Hearth & Mise from your browser.') +
      row('scan', 'camera', 'Scan a card or cookbook page', 'Take a photo; the words are read on your phone.') +
      row('imp_file', 'file', 'Open a recipe file', 'A backup from this app, or recipe data (JSON).') + '</div>';
  };

  // ---------- the editor ----------
  // A draft is the recipe as fields and plain lines. New recipes, imports and scans all arrive here first.
  E.draftOf = function (r) {
    var s = S.snap(r);
    return { id: r.id, title: s.title, summary: s.summary, prep: s.prep || '', cook: s.cook || '', serves: s.serves, yieldUnit: s.yieldUnit,
      course: s.course, cuisine: s.cuisine, tags: s.tags.slice(), ings: s.ings.join('\n'), steps: S.snapSteps(s).join('\n\n'), url: r.src && r.src.url || '',
      photo: r.photo || '', img: r.img || '', why: '', src: r.src,
      famOn: !!r.family, famFrom: r.family && r.family.from || '', famStory: r.family && r.family.story || '', famCard: r.family && r.family.card || '' };
  };
  E.draftFrom = function (x, src) {
    var steps = (x.steps || []).map(function (s) { return typeof s === 'string' ? s : s; }), lines = [], sec = '';
    steps.forEach(function (s) {
      if (typeof s !== 'string') { if (s.sec && s.sec !== sec) { sec = s.sec; lines.push('## ' + sec); } lines.push(s.text); }
      else lines.push(s);
    });
    var tags = (x.keywords || []).filter(function (k) { return k.length < 24; }).slice(0, 6);
    return { id: '', title: x.title || '', summary: x.summary || '', prep: x.prep || '', cook: P.cookFrom(x.prep, x.cook, x.total) || '', serves: x.serves || 4,
      yieldUnit: x.yieldUnit || '', course: D.courses.indexOf(x.course) >= 0 ? x.course : '', cuisine: x.cuisine || '', tags: tags,
      ings: (x.ings || []).join('\n'), steps: lines.join('\n\n'), url: x.url || '', photo: x.photo || '', img: x.image || '', src: src, why: '',
      notes: (x.notes || []).join('\n') };
  };
  E.newDraft = function () { return { id: '', title: '', summary: '', prep: '', cook: '', serves: 4, yieldUnit: '', course: '', cuisine: '', tags: [], ings: '', steps: '', url: '', photo: '', img: '', src: { type: 'typed' }, why: '', paste: true }; };
  // Read the form back into the draft before anything redraws it.
  E.grab = function () {
    var d = V().draft;
    if (!d) return;
    document.querySelectorAll('.editor [data-f]').forEach(function (el) {
      var k = el.getAttribute('data-f');
      if (k === 'pastebox') { d.pasteText = el.value; return; }
      d[k] = el.value;
    });
  };
  E.preview = function (text) {
    var lines = String(text || '').split('\n').filter(function (l) { return l.trim(); });
    if (!lines.length) return '<p class="hint">One ingredient per line, like <span class="mono">2 large cloves garlic, finely minced</span>. A line ending in ":" starts a group.</p>';
    return '<div class="prev">' + lines.slice(0, 60).map(function (l) {
      if (P.isGroup(l)) return '<div class="pv grp">' + esc(P.groupName(l)) + '</div>';
      var p = P.line(l), U2 = D.units[p.u];
      return '<div class="pv">' + (p.q != null ? '<span class="pq mono">' + esc(P.fmtNum(p.q) + (p.q2 != null ? '–' + P.fmtNum(p.q2) : '')) + '</span>' : '<span class="pq none">—</span>') +
        (p.u ? '<span class="pu">' + esc((p.sz ? p.sz + ' ' : '') + (U2 ? U2.s : P.unitWord(p.u, p.q))) + '</span>' : '') + '<span class="pi">' + esc(p.item || l) + '</span>' +
        (p.note ? '<span class="pn">' + esc(p.note) + '</span>' : '') + (p.opt ? '<span class="pn">optional</span>' : '') + '</div>';
    }).join('') + '</div>';
  };
  E.page = function () {
    var d = V().draft || E.newDraft(), isNew = !d.id, srcType = d.src && d.src.type;
    var head = '<header class="bar"><button class="round" data-act="back" aria-label="Cancel">' + ic('close') + '</button><h1 class="bar-t">' + (isNew ? (srcType === 'link' ? 'Check the import' : srcType === 'scan' ? 'Check the scan' : 'New recipe') : 'Edit recipe') + '</h1>' +
      '<div class="bar-r"><button class="btn primary sm" data-act="saver">Save</button></div></header>';
    var html = head + '<div class="scroll editor" data-key="edit">';
    if (srcType === 'link') html += '<div class="card note-card">' + ic('link') + '<span>From <b>' + esc(d.src.site || 'the web') + '</b>' + (d.src.how ? ', read from its ' + esc(d.src.how) : '') + '. Check it over, then save. The import is kept as version 1, so you can always compare.</span></div>';
    if (srcType === 'scan') html += '<div class="card note-card">' + ic('camera') + '<span>Read from your photo. Scans can mix things up: check the amounts. The photo stays with the recipe.</span></div>';
    if (isNew && srcType !== 'link') {
      html += '<details class="card paste"' + (d.paste && !d.title ? ' open' : '') + '><summary>' + ic('text') + '<b>Paste a whole recipe</b></summary>' +
        '<textarea class="field" data-f="pastebox" rows="7" placeholder="Paste or type everything here: title, ingredients, steps. Headings like Ingredients and Method help but are not needed. The phone keyboard\'s microphone works here too.">' + esc(d.pasteText || '') + '</textarea>' +
        '<button class="btn wide" data-act="fillpaste">' + ic('wand') + 'Fill in the fields below</button></details>';
    }
    var cover = d.photo ? '<img class="art" alt="" src="' + esc(HM.APP.photoSrc(d.photo)) + '">' : d.img ? '<img class="art" alt="" src="' + esc(d.img) + '">' : '<div class="ph">' + ic('image', 'big') + '</div>';
    html += '<div class="photo-ed"><div class="pe-pic">' + cover + '</div><div class="pe-a"><button class="btn sm" data-act="photo" data-v="camera">' + ic('camera') + 'Camera</button><button class="btn sm" data-act="photo" data-v="gallery">' + ic('image') + 'Photos</button>' +
      (d.photo || d.img ? '<button class="btn sm ghost" data-act="photodel">Remove</button>' : '') + '</div></div>';
    html += '<label class="fl">Title<input class="field big" data-f="title" value="' + esc(d.title) + '" placeholder="e.g. Braised Short Ribs"></label>' +
      '<label class="fl">Description<textarea class="field" data-f="summary" rows="2" placeholder="A line about it (optional)">' + esc(d.summary) + '</textarea></label>' +
      '<div class="fl4 fl3"><label class="fl">Prep min<input class="field num" data-f="prep" type="number" inputmode="numeric" value="' + esc(d.prep) + '"></label>' +
      '<label class="fl">Cook min<input class="field num" data-f="cook" type="number" inputmode="numeric" value="' + esc(d.cook) + '" placeholder="' + (+d.total > +d.prep ? esc(String(d.total - (+d.prep || 0))) : '') + '"></label>' +
      '<label class="fl">Total min<input class="field num" data-f="total" type="number" inputmode="numeric" value="' + esc(d.total || '') + '" placeholder="' + ((+d.prep || 0) + (+d.cook || 0) || '') + '"></label></div>' +
      '<p class="hint fl3h">Only know the total? Type it with the prep time and the cook time works itself out.</p>' +
      '<div class="fl4 fl2"><label class="fl">Serves<input class="field num" data-f="serves" type="number" inputmode="numeric" value="' + esc(d.serves) + '"></label>' +
      '<label class="fl">Makes<input class="field" data-f="yieldUnit" value="' + esc(d.yieldUnit) + '" placeholder="servings"></label></div>';
    html += '<div class="lbl"><span>Ingredients</span></div><textarea class="field mono-ish" data-f="ings" data-in="ingprev" rows="9" placeholder="For the sauce:&#10;2 tbsp olive oil&#10;2 large cloves garlic, finely minced&#10;1 can (28 oz) crushed tomatoes">' + esc(d.ings) + '</textarea>' +
      '<div id="ingprev">' + E.preview(d.ings) + '</div>';
    html += '<div class="lbl"><span>Steps</span></div><textarea class="field" data-f="steps" rows="10" placeholder="One step per line or paragraph. Times like &quot;simmer for 20 minutes&quot; become timers.&#10;A line like ## For the sauce starts a section.">' + esc(d.steps) + '</textarea>';
    html += '<div class="lbl"><span>Course</span></div><div class="chips wrap">' + D.courses.map(function (c) { return '<button class="chip' + (d.course === c ? ' on' : '') + '" data-act="dcourse" data-v="' + c + '">' + c + '</button>'; }).join('') + '</div>';
    html += '<label class="fl">Cuisine<input class="field" data-f="cuisine" value="' + esc(d.cuisine) + '" placeholder="e.g. Italian" list="cuisines"></label><datalist id="cuisines">' + S.values('cuisine').map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist>';
    html += '<div class="lbl"><span>Tags</span></div>';
    Object.keys(D.tagGroups).forEach(function (g) {
      html += '<div class="tg"><small>' + g + '</small><div class="chips wrap">' + D.tagGroups[g].map(function (t) { return '<button class="chip sm' + (d.tags.indexOf(t) >= 0 ? ' on' : '') + '" data-act="dtag" data-v="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div></div>';
    });
    var own = d.tags.filter(function (t) { return !Object.keys(D.tagGroups).some(function (g) { return D.tagGroups[g].indexOf(t) >= 0; }); });
    html += '<div class="tg"><small>Your own</small><div class="chips wrap">' + own.map(function (t) { return '<button class="chip sm on" data-act="dtag" data-v="' + esc(t) + '">' + esc(t) + ' ×</button>'; }).join('') +
      '</div><div class="addrow in"><input data-f="newtag" placeholder="Add a tag" autocomplete="off"><button class="round" data-act="dtagadd" aria-label="Add tag">' + ic('plus') + '</button></div></div>';
    var scanId = d.src && d.src.scan;
    html += '<div class="card famed"><div class="srow"><span><b>' + ic('heart') + 'Family recipe</b><small>Who it came from, its story, and a photo of the card.</small></span>' + U.toggle(d.famOn, 'dfam') + '</div>' +
      (d.famOn ? '<label class="fl">From<input class="field" data-f="famFrom" value="' + esc(d.famFrom || '') + '" placeholder="e.g. Grandma Rose"></label>' +
        '<label class="fl">The story<textarea class="field" data-f="famStory" rows="3" placeholder="When it was made, who loved it, what to remember">' + esc(d.famStory || '') + '</textarea></label>' +
        '<div class="row-btns">' + (d.famCard ? '<img class="jphoto big" alt="" src="' + esc(HM.APP.photoSrc(d.famCard)) + '">' : '') +
        '<button class="btn sm" data-act="famcard" data-v="camera">' + ic('camera') + 'Photo of the card</button><button class="btn sm" data-act="famcard" data-v="gallery">' + ic('image') + 'Photos</button>' +
        (scanId && d.famCard !== scanId ? '<button class="btn sm" data-act="famscan">Use the scan</button>' : '') + '</div>' : '') + '</div>';
    html += '<label class="fl">Source link<input class="field" data-f="url" type="url" inputmode="url" value="' + esc(d.url) + '" placeholder="https://"></label>';
    if (!isNew) html += '<label class="fl">What did you change? <small>(optional, shown in version history)</small><input class="field" data-f="why" value="' + esc(d.why || '') + '" placeholder="e.g. Less sugar, more lemon"></label>';
    if (d.notes) html += '<label class="fl">Notes from the source<textarea class="field" data-f="notes" rows="3">' + esc(d.notes) + '</textarea></label>';
    return html + '<div class="pad tall"></div></div>';
  };
  // Paste box -> fields. Only fills what is empty, so it never wipes what you typed.
  E.fillPaste = function () {
    E.grab();
    var d = V().draft, t = P.text(d.pasteText || '');
    if (!t.ings.length && !t.steps.length && !t.title) return HM.APP.toast('Nothing to read there yet', 'info');
    if (!d.title) d.title = t.title;
    if (!d.summary) d.summary = t.summary;
    if (t.ings.length && !d.ings.trim()) d.ings = t.ings.join('\n');
    if (t.steps.length && !d.steps.trim()) d.steps = t.steps.join('\n\n');
    if (t.serves) d.serves = t.serves;
    if (t.yieldUnit) d.yieldUnit = t.yieldUnit;
    if (t.prep != null && !d.prep) d.prep = t.prep;
    if (!d.cook) d.cook = P.cookFrom(d.prep, t.cook, t.total) || '';
    if (t.notes.length) d.notes = t.notes.join('\n');
    d.paste = false;
    HM.APP.toast('Filled in ' + t.ings.length + ' ingredients and ' + t.steps.length + ' steps', 'check');
  };
  E.save = function () {
    E.grab();
    var d = V().draft, lines = function (s) { return String(s || '').split('\n'); };
    var stepLines = String(d.steps || '').split(/\n\s*\n|\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!P.clean(d.title)) { HM.APP.toast('Give it a title first', 'info'); return null; }
    var f = { title: d.title, summary: d.summary, prep: d.prep, cook: P.cookFrom(d.prep, d.cook, d.total) || d.cook, serves: d.serves, yieldUnit: P.clean(d.yieldUnit).toLowerCase(),
      course: d.course, cuisine: P.clean(d.cuisine), tags: d.tags, ings: lines(d.ings), steps: stepLines, photo: d.photo, image: d.img, forkOf: d.forkOf || '',
      family: d.famOn ? { from: P.clean(d.famFrom), story: String(d.famStory || '').trim(), card: d.famCard || '' } : null };
    var r;
    if (d.id) {
      r = S.get(d.id);
      if (!r) return null;
      if (d.url !== (r.src.url || '')) { r.src.url = d.url; if (d.url && !r.src.site) r.src.site = d.url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]; }
      r.img = d.img || '';
      var changed = S.edit(r, f, P.clean(d.why));
      HM.APP.toast(changed ? 'Saved as version ' + r.vers.length : 'No changes', 'check');
    } else {
      var src = d.src || { type: 'typed' };
      if (d.url) { src.url = d.url; if (!src.site) src.site = d.url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]; }
      var why = src.type === 'fork' && P.clean(d.why) ? P.clean(d.why) : src.type === 'link' ? 'Imported from ' + (src.site || 'the web') : src.type === 'scan' ? 'Scanned from a photo' : 'Written';
      r = S.add(S.make(f, src, why));
      if (d.notes && P.clean(d.notes)) r.notes['src'] = P.clean(d.notes);
      HM.APP.toast('Added to your library', 'check');
    }
    return r;
  };

  // ---------- import from a link ----------
  E.importPage = function () {
    var im = V().imp || {};
    var html = U.bar('Import from a link', '', { close: true }) + '<div class="scroll" data-key="import"><div class="pad-x">' +
      '<form class="addrow big" data-act="fetchurl"><input class="field" data-f="impurl" type="url" inputmode="url" placeholder="Paste a recipe link" value="' + esc(im.url || '') + '" autocomplete="off"' + (im.state === 'loading' ? ' disabled' : '') + '></form>' +
      '<button class="btn primary wide big" data-act="fetchurl"' + (im.state === 'loading' ? ' disabled' : '') + '>' + (im.state === 'loading' ? '<i class="spin"></i>Reading the page…' : ic('download') + 'Get the recipe') + '</button>';
    if (im.state === 'error') html += '<div class="card warn-card">' + ic('info') + '<span>' + esc(im.msg) + '</span></div>';
    html += '<div class="card help"><h3>' + ic('info') + 'How it reads a page</h3><p>Most recipe websites include the recipe as data for search engines. Hearth &amp; Mise reads that first, then the page\'s recipe markup, then its plain words. No AI and nothing sent anywhere but the page you asked for.</p>' +
      '<p>The site name, author and link stay with the recipe. The photo is saved on your phone so it works offline.</p><p>From your browser, use <b>Share</b> and pick Hearth &amp; Mise to import the page you are on.</p></div></div></div>';
    return html;
  };
  E.fetched = function (res) {
    var im = V().imp || (V().imp = {});
    if (!res || !res.ok) {
      im.state = 'error';
      var shut = res && (res.why === 'blocked' || res.code === 401 || res.code === 403 || res.code === 429);
      im.msg = res && res.why === 'offline' ? 'The phone is offline. Try again with a connection.'
        : shut ? 'That site would not let the app read the page' + (res.code ? ' (it answered ' + res.code + ')' : '') + '. Open it in your browser, select the recipe and copy it, then use Type or paste: it splits the text into ingredients and steps for you.'
        : 'Could not open that page' + (res && res.code ? ' (the site answered ' + res.code + ')' : '') + '. Check the link, or copy the recipe text and use Type or paste.';
      return HM.APP.render();
    }
    var got = P.fromHTML(res.html, res.url || im.url);
    if (!got) { im.state = 'error'; im.msg = 'No recipe found on that page. Some sites hide it behind sign-in or load it later. Copy the recipe text and use Type or paste instead.'; return HM.APP.render(); }
    im.state = '';
    var x = got.recipe, d = E.draftFrom(x, { type: 'link', url: x.url || im.url, site: x.site, author: x.author || '', how: got.how, license: x.license || '' });
    V().draft = d;
    HM.APP.replace({ s: 'edit' });
    // The photo is fetched into the phone so the recipe keeps it offline.
    if (x.image) HM.APP.native('grab', x.image);
    HM.APP.render();
  };

  // ---------- scanning ----------
  E.scanned = function (text, photo) {
    var t = P.text(text || '');
    if (!t.ings.length && !t.steps.length) {
      HM.APP.toast('Could not read a recipe in that photo. Try closer, flatter and brighter.', 'info', 5000);
      return;
    }
    var d = E.draftFrom({ title: t.title, summary: t.summary, ings: t.ings, steps: t.steps, serves: t.serves, prep: t.prep, cook: t.cook, total: t.total, notes: t.notes }, { type: 'scan', scan: photo });
    d.pasteText = text;
    V().draft = d;
    HM.APP.push({ s: 'edit' });
  };
  E.seeScan = function (r) {
    return '<div class="sh-h"><h2>The original</h2></div><div class="sh-b"><img class="scanimg" alt="" src="' + esc(HM.APP.photoSrc(r.scan)) + '"></div>';
  };

  // ---------- logging a cook ----------
  E.jSheet = function () {
    var j = V().jd || {}, r = S.get(j.rid);
    if (!r) return '';
    return '<div class="sh-h"><h2>' + (j.id ? 'Your cook' : 'Log a cook') + '</h2></div><div class="sh-b"><p class="quote">' + esc(r.title) + '</p>' +
      '<div class="center">' + U.stars(j.rating || 0, 'jstar', true) + '</div>' +
      '<label class="fl">Date<input class="field" data-f="jday" type="date" value="' + esc(j.day || S.day()) + '"></label>' +
      '<textarea class="field" data-f="jtext" rows="4" placeholder="How did it go? What would you change?">' + esc(j.text || '') + '</textarea>' +
      '<div class="row-btns">' + (j.photo ? '<img class="jphoto big" alt="" src="' + esc(HM.APP.photoSrc(j.photo)) + '">' : '') +
      '<button class="btn sm" data-act="jphoto" data-v="camera">' + ic('camera') + 'Camera</button><button class="btn sm" data-act="jphoto" data-v="gallery">' + ic('image') + 'Photos</button></div></div>' +
      '<div class="sh-f">' + (j.id ? '<button class="btn danger" data-act="jdel">' + ic('trash') + '</button>' : '') + '<button class="btn primary wide" data-act="jsave">Save</button></div>';
  };

  // ---------- printing ----------
  E.printSheet = function () {
    var p = V().pr || {}, r = S.get(p.id);
    return '<div class="sh-h"><h2>Print or save as PDF</h2></div><div class="sh-b menu">' +
      '<button class="mrow big" data-act="doprint" data-v="card">' + ic('note') + '<span><b>Index card</b><small>4 × 6 inches, for a recipe box.</small></span></button>' +
      '<button class="mrow big" data-act="doprint" data-v="page">' + ic('file') + '<span><b>Full page</b><small>Letter size with the photo, for a binder.</small></span></button>' +
      (r ? '<p class="hint">Prints at the servings and units you have set on the recipe page (' + U.multText(U.scaleOf(r).f) + ', ' + (U.scaleOf(r).sys === 'metric' ? 'metric' : 'US') + '). Your notes are included. On the phone, pick "Save as PDF" as the printer to keep a file.</p>' : '') + '</div>';
  };
  // A recipe as print HTML. f and sys are the scale and units; mode is 'card', 'page' or 'book'.
  E.printOne = function (r, mode, f, sys) {
    var ings = r.ings.map(function (i) {
      if (i.group != null) return '<li class="g">' + esc(i.group) + '</li>';
      var sh = P.show(i, f, sys);
      return '<li>' + (sh.qty ? '<b>' + esc(sh.qty) + '</b> ' : '') + esc(sh.item || i.raw) + (sh.note ? ', ' + esc(sh.note) : '') + (r.notes[i.id] ? '<em> — ' + esc(r.notes[i.id]) + '</em>' : '') + '</li>';
    }).join('');
    var sec = '', steps = r.steps.map(function (s) {
      var h = '';
      if (s.sec && s.sec !== sec) { sec = s.sec; h = '</ol><h4>' + esc(sec) + '</h4><ol>'; }
      return h + '<li>' + P.stepHTML(s.text, r.ings, f, sys, null).replace(/<button[^>]*>(?:<i[^>]*><\/i>)?([\s\S]*?)<\/button>/g, '$1') + (r.notes[s.id] ? '<em> — ' + esc(r.notes[s.id]) + '</em>' : '') + '</li>';
    }).join('');
    var meta = [r.prep ? 'Prep ' + P.fmtMins(r.prep) : '', r.cook ? 'Cook ' + P.fmtMins(r.cook) : '', (r.yieldUnit ? 'Makes ' : 'Serves ') + P.fmtNum(r.serves * f) + (r.yieldUnit ? ' ' + r.yieldUnit : '')].filter(Boolean).join(' · ');
    var fam = r.family ? '<p class="fam">' + esc((r.family.from ? 'From ' + r.family.from + '\u2019s kitchen. ' : '') + (r.family.story || '')) + '</p>' : '';
    var src = r.src && (r.src.author || r.src.site) ? '<p class="src">' + esc([r.src.author, r.src.site].filter(Boolean).join(', ')) + '</p>' : '';
    var pic = mode === 'card' ? '' : '<div class="pic">' + U.cover(r, true).replace(/ class="art over"/, ' class="art"') + '</div>';
    return '<section class="r ' + mode + '">' + pic + '<h2>' + esc(r.title) + '</h2><p class="meta">' + esc(meta) + '</p>' + (mode !== 'card' && r.summary ? '<p class="sum">' + esc(r.summary) + '</p>' : '') + fam +
      '<div class="cols"><div><h3>Ingredients</h3><ul>' + ings + '</ul></div><div><h3>Steps</h3><ol>' + steps + '</ol></div></div>' + src + '</section>';
  };
  E.printDoc = function (recipes, mode, title, f, sys) {
    var card = mode === 'card';
    var css = '@font-face{font-family:F;src:url(fonts/Fraunces.ttf)}@font-face{font-family:J;src:url(fonts/PlusJakartaSans.ttf)}@font-face{font-family:M;src:url(fonts/JetBrainsMono.ttf)}' +
      '@page{size:' + (card ? '6in 4in' : 'letter') + ';margin:' + (card ? '0.3in' : '0.6in') + '}*{box-sizing:border-box}body{margin:0;font:' + (card ? '8.5pt' : '10.5pt') + '/1.45 J,system-ui,sans-serif;color:#1F1A17}' +
      'h1,h2,h3,h4{font-family:F,Georgia,serif;margin:0}h2{font-size:' + (card ? '15pt' : '24pt') + ';line-height:1.1;margin:0 0 4pt}h3{font-size:' + (card ? '9pt' : '12pt') + ';text-transform:uppercase;letter-spacing:.08em;color:#C85A32;margin:8pt 0 4pt}h4{font-size:10pt;margin:6pt 0 2pt}' +
      '.meta{color:#6E655F;margin:0 0 6pt;font-family:M,monospace;font-size:' + (card ? '7pt' : '9pt') + '}.sum{font-family:F,Georgia,serif;font-style:italic;margin:0 0 8pt}' +
      '.cols{display:grid;grid-template-columns:' + (card ? '38% 1fr' : '34% 1fr') + ';gap:' + (card ? '10pt' : '18pt') + '}ul{list-style:none;padding:0;margin:0}ul li{padding:2pt 0;border-bottom:.5pt solid #EAE2D6}ul li.g{font-weight:700;border:0;padding-top:6pt}' +
      'ol{padding-left:14pt;margin:0}ol li{margin:0 0 5pt}b{font-family:M,monospace;font-weight:600}em{color:#4A6B53}.alt{color:#6E655F}.src{color:#6E655F;font-size:8pt;margin-top:8pt}' +
      '.pic{height:3.2in;border-radius:10pt;overflow:hidden;margin-bottom:12pt}.pic svg,.pic img{width:100%;height:100%;object-fit:cover;display:block}' +
      'section.r{page-break-after:always}section.r:last-child{page-break-after:auto}.title{height:9in;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;page-break-after:always}' +
      '.fam{font-family:F,Georgia,serif;font-style:italic;color:#4A6B53;margin:0 0 8pt}.title h1{font-size:40pt}.title p{color:#6E655F}.toc{page-break-after:always}.toc h2{margin-bottom:14pt}.toc li{padding:3pt 0;border-bottom:.5pt solid #EAE2D6;font-size:12pt}';
    var body = '';
    if (mode === 'book') {
      body += '<div class="title"><h1>' + esc(title) + '</h1><p>' + recipes.length + ' recipes · ' + esc(new Date().getFullYear()) + '</p></div>' +
        '<div class="toc"><h2>Contents</h2><ol>' + recipes.map(function (r) { return '<li>' + esc(r.title) + '</li>'; }).join('') + '</ol></div>';
    }
    body += recipes.map(function (r) {
      var sc = f != null ? { f: f, sys: sys } : { f: 1, sys: db().set.units };
      return E.printOne(r, mode === 'book' ? 'page' : mode, sc.f, sc.sys);
    }).join('');
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>' + css + '</style></head><body>' + body + '</body></html>';
  };
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
