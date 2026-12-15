// The picture test: opens the app in a phone-sized browser, visits every screen and sheet, and saves a picture of each
// to tests/shots (or SHOTS_DIR). Fails on any page error or console error. SHOTS_SIZE=360x640 for a small phone.
// node tests/shots.js
var path = require('path'), fs = require('fs');
var { chromium } = require('playwright');
var size = (process.env.SHOTS_SIZE || '390x844').split('x').map(Number);
var dir = path.resolve(process.env.SHOTS_DIR || path.join(__dirname, 'shots'));
var port = +(process.env.SHOTS_PORT || 8772);
fs.mkdirSync(dir, { recursive: true });
fs.readdirSync(dir).forEach(function (f) { if (/\.png$/.test(f)) fs.unlinkSync(path.join(dir, f)); });
var srv = require('./serve.js')(port);
var n = 0, errs = [], p = null;
(async function () {
  var b = await chromium.launch();
  var ctx = await b.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 1 });
  p = await ctx.newPage();
  p.on('pageerror', function (e) { errs.push('page error: ' + e.message); });
  p.on('console', function (m) { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
  var shot = async function (name) { await p.waitForTimeout(350); n++; await p.screenshot({ path: path.join(dir, String(n).padStart(2, '0') + '-' + name + '.png') }); };
  var tap = async function (sel) { await p.click(sel); await p.waitForTimeout(120); };
  var shut = async function () { await p.mouse.click(size[0] / 2, 40); await p.waitForTimeout(150); };
  var scroll = async function (y) { await p.evaluate(function (y) { var s = document.querySelector('.scroll'); if (s) s.scrollTop = y; }, y); await p.waitForTimeout(150); };
  var hold = async function (sel) { var e = await p.$(sel); var bx = await e.boundingBox(); await p.mouse.move(bx.x + 40, bx.y + bx.height / 2); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); await p.waitForTimeout(150); };
  await p.goto('http://localhost:' + port + '/');
  await p.waitForSelector('.rcard');
  await shot('library');
  await tap('[data-act="newsok"]');
  await p.evaluate(function () { HM.db.set.beginner = false; HM.APP.render(); });
  await shot('library-clean');
  await tap('[data-act="filters"]'); await shot('filter-sheet');
  await tap('[data-act="filt"][data-k="diet"][data-v="Vegetarian"]'); await tap('.sh-f .btn'); await shot('library-filtered');
  await tap('[data-act="filters"]'); await tap('.sh-h [data-act="clearfilt"]'); await shut();
  await p.fill('[data-in="q"]', 'with eggs, pecorino, guanciale'); await p.waitForTimeout(200); await shot('search-ingredients');
  await p.fill('[data-in="q"]', 'warming winter broth'); await p.waitForTimeout(200); await shot('search-feeling');
  await p.fill('[data-in="q"]', ''); await p.waitForTimeout(100);
  await tap('[data-act="addsheet"]'); await shot('add-sheet'); await shut();
  // A recipe, scaled and converted.
  await tap('.rcard'); await shot('recipe');
  await tap('[data-act="mult"][data-v="2"]'); await tap('[data-act="sys"][data-v="metric"]');
  await scroll(560); await shot('recipe-2x-metric');
  await tap('.ing[data-act="check"]'); await tap('.ing[data-act="check"]:nth-of-type(3)').catch(function () { });
  await scroll(1100); await shot('recipe-steps');
  await hold('.step'); await shot('note-sheet');
  await p.fill('[data-f="note"]', 'Use the big skillet, the small one crowds them.'); await tap('[data-act="notesave"]');
  await tap('[data-act="togroc"]');
  await scroll(99999); await shot('recipe-bottom');
  await tap('[data-act="rmenu"]'); await shot('recipe-menu');
  await tap('.menu [data-act="edit"]'); await shot('edit');
  await p.fill('[data-f="ings"]', (await p.inputValue('[data-f="ings"]')).replace('2 tbsp olive oil', '3 tbsp olive oil') + '\n1 tsp smoked paprika');
  await p.fill('[data-f="why"]', 'More oil, a little paprika');
  await scroll(500); await shot('edit-preview');
  await tap('[data-act="saver"]'); await shot('recipe-after-edit');
  await tap('[data-act="rmenu"]'); await tap('.menu [data-act="history"]'); await shot('history');
  await tap('[data-act="hcmp"][data-v="orig"]').catch(function () { }); await shot('history-original');
  await tap('[data-act="back"]');
  await tap('.lbl [data-act="logcook"]'); await tap('[data-act="jstar"][data-n="4"]'); await p.fill('[data-f="jtext"]', 'Crispier skin with the extra oil.'); await shot('journal-sheet');
  await tap('[data-act="jsave"]');
  await tap('[data-act="rmenu"]'); await tap('.menu [data-act="print"]'); await shot('print-sheet'); await shut();
  // Cook Mode.
  await tap('[data-act="cook"]'); await shot('cook-step1');
  await tap('[data-act="ckgo"][data-d="1"]'); await tap('[data-act="ckgo"][data-d="1"]'); await shot('cook-step3');
  await tap('.ck-text .tmr'); await shot('cook-timer');
  await tap('[data-act="ckdrawer"]'); await shot('cook-drawer'); await shut();
  await tap('.ck-tools [data-act="timers"]'); await shot('timers-sheet'); await shut();
  while (await p.$('[data-act="ckgo"][data-d="1"]')) await tap('[data-act="ckgo"][data-d="1"]');
  await tap('[data-act="ckstar"][data-n="5"]'); await shot('cook-done');
  await tap('[data-act="ckfinish"]');
  await tap('[data-act="back"]');
  // Grocery, plan, cook tab, saved.
  await tap('[data-act="tab"][data-v="groc"]'); await shot('grocery');
  await p.fill('[data-f="gadd"]', '2 lemons'); await p.press('[data-f="gadd"]', 'Enter'); await p.waitForTimeout(100);
  await tap('.gi'); await p.waitForTimeout(500); await shot('grocery-checked');
  await hold('.gi'); await shot('grocery-item-sheet'); await shut();
  await tap('[data-act="tab"][data-v="plan"]'); await shot('plan');
  await tap('[data-act="planadd"]'); await tap('[data-act="prec"]'); await shot('plan-sheet'); await tap('[data-act="psave"]');
  await tap('.pday:nth-of-type(3) [data-act="planadd"]').catch(function () { });
  await tap('[data-act="pkind"][data-v="l"]').catch(function () { }); await tap('[data-act="pleft"]').catch(function () { }); await shot('plan-leftovers');
  await tap('[data-act="psave"]').catch(function () { });
  await shot('plan-filled');
  await tap('[data-act="tab"][data-v="cook"]'); await shot('cook-tab');
  // The kitchen tools.
  await tap('.ktile[data-act="timeline"]'); await tap('[data-act="tlpick"]'); await shot('timeline-pick');
  await tap('[data-act="tladd"]'); await tap('[data-act="tlpick"]'); await tap('[data-act="tladd"]');
  await p.fill('[data-in="tlat"]', '23:30'); await p.waitForTimeout(250); await shot('timeline'); await scroll(700); await shot('timeline-2');
  await tap('[data-act="back"]');
  await tap('.ktile[data-act="leftp"]'); await shot('leftovers-empty');
  await tap('.empty [data-act="leftadd"]'); await p.fill('[data-f="lname"]', 'Chili'); await shot('leftovers-sheet'); await tap('[data-act="lsave"]');
  await tap('.top [data-act="leftadd"], .bar [data-act="leftadd"], [data-act="leftadd"]'); await p.fill('[data-f="lname"]', 'Roast chicken'); await tap('[data-act="lwhere"][data-v="freezer"]').catch(function () { }); await tap('[data-act="lsave"]');
  await shot('leftovers'); await tap('[data-act="back"]');
  await tap('.ktile[data-act="stats"]'); await shot('stats'); await scroll(700); await shot('stats-2'); await tap('[data-act="back"]');
  await tap('[data-act="tools"]'); await shot('tools');
  await tap('[data-act="pans"]'); await shot('pans'); await scroll(700); await shot('pans-2'); await tap('[data-act="back"]');
  await tap('[data-act="donep"]'); await shot('done-temps'); await tap('[data-act="back"]');
  await tap('[data-act="techs"]'); await shot('cooking-words'); await tap('[data-act="tech"]'); await shot('cooking-word-sheet'); await shut(); await tap('[data-act="back"]');
  await tap('[data-act="swaps"]'); await shot('swaps'); await tap('[data-act="back"]');
  await tap('[data-act="back"]');
  await tap('[data-act="tab"][data-v="cook"]');
  await tap('.ktile[data-act="bigt"]'); await tap('[data-act="tquick"][data-v="5"]'); await tap('[data-act="tquick"][data-v="10"]'); await shot('big-timers'); await tap('[data-act="back"]');
  await shot('cook-tab-full');
  await p.evaluate(function () { HM.db.set.beginner = true; HM.APP.render(); });
  await shot('cook-tab-beginner');
  // New cooks: Learn to cook, a lesson, beginner help on a recipe and in Cook Mode, the guides.
  await tap('.learncard .lc-b'); await p.waitForTimeout(100); await shot('lesson-1');
  await tap('[data-act="back"]'); await tap('[data-act="tab"][data-v="cook"]');
  await tap('[data-act="tools"]'); await tap('.learncard .lc-b'); await tap('[data-act="back"]'); await tap('[data-act="back"]');
  await p.evaluate(function () { HM.APP.go({ s: 'learn' }); }); await shot('learn'); await scroll(700); await shot('learn-guides');
  await tap('[data-act="lesson"][data-n="2"]'); await shot('lesson-2');
  await tap('[data-act="lessongo"]'); await shot('beginner-recipe');
  await tap('[data-act="bopen"]'); await scroll(300); await shot('before-you-start');
  await tap('.iinfo'); await shot('ingredient-sheet'); await shut();
  await scroll(1400); await shot('step-tips');
  await tap('[data-act="back"]');
  await tap('[data-act="lessoncook"]'); await shot('cook-parts-1');
  await tap('[data-act="ckgo"][data-d="1"]'); await shot('cook-parts-2');
  await tap('[data-act="ckgo"][data-d="1"]'); await tap('[data-act="ckgo"][data-d="1"]'); await shot('cook-tip-wait');
  await tap('[data-act="fixes"]'); await shot('fixes-sheet'); await tap('[data-act="fixo"][data-v="salty"]'); await shot('fixes-open'); await shut();
  await tap('.ck-top [data-act="back"]'); await tap('[data-act="back"]');
  await p.evaluate(function () { HM.APP.go({ s: 'cuts' }); }); await shot('knife-cuts'); await tap('[data-act="back"]');
  await p.evaluate(function () { HM.APP.go({ s: 'measure' }); }); await shot('measuring'); await tap('[data-act="back"]');
  await p.evaluate(function () { HM.APP.go({ s: 'heat' }); }); await shot('heat'); await tap('[data-act="back"]');
  await p.evaluate(function () { HM.APP.go({ s: 'safety' }); }); await shot('food-safety'); await tap('[data-act="back"]');
  await p.evaluate(function () { HM.APP.go({ s: 'ingguide' }); }); await p.fill('[data-in="ingq"]', 'sh'); await p.waitForTimeout(150); await shot('ingredient-guide'); await tap('[data-act="back"]');
  await p.evaluate(function () { HM.APP.go({ s: 'kit' }); }); await tap('[data-act="kitchk"]'); await shot('starter-kitchen'); await tap('[data-act="back"]');
  // Kroger, with pretend answers from Kroger.
  await p.evaluate(function () {
    var prod = function (id, d, size, r, pr) { return { productId: id, description: d, brand: 'Kroger', items: [{ size: size, price: { regular: r, promo: pr || 0 } }] }; };
    HM.KR.send = function (o) {
      var t = /token/.test(o.url) ? { access_token: 'T', expires_in: 1800 } : /locations/.test(o.url) ? { data: [{ locationId: '01400943', name: 'Kroger Oakley', chain: 'KROGER', address: { addressLine1: '3100 Madison Rd', city: 'Cincinnati' } }, { locationId: '01400376', name: 'Kroger Hyde Park', address: { addressLine1: '3760 Paxton Ave', city: 'Cincinnati' } }] }
        : { data: [prod('1', 'Kroger ' + decodeURIComponent(o.url.match(/term=([^&]*)/)[1]), '16 oz', 3.49, 2.99), prod('2', 'Simple Truth Organic ' + decodeURIComponent(o.url.match(/term=([^&]*)/)[1]), '12 oz', 4.99), prod('3', 'Private Selection ' + decodeURIComponent(o.url.match(/term=([^&]*)/)[1]) + ' Blend', '1 lb', 5.49)] };
      setTimeout(function () { HM.KR.answer({ ok: true, code: 200, text: JSON.stringify(t) }); }, 20);
    };
    HM.APP.go({ s: 'kroger' });
  });
  await shot('kroger-setup');
  await p.fill('[data-in="krid"]', 'hearth-test-1234'); await p.fill('[data-in="krsecret"]', 'secret'); await p.fill('[data-in="krzip"]', '45209');
  await tap('[data-act="krfind"]'); await p.waitForTimeout(300); await shot('kroger-stores');
  await tap('[data-act="krstore"]'); await scroll(9999); await shot('kroger-ready');
  await tap('[data-act="krall"]'); await p.waitForTimeout(1500); await shot('kroger-picks'); await scroll(600); await shot('kroger-picks-2');
  await tap('[data-act="krsave"]'); await shot('kroger-saved');
  await p.evaluate(function () { HM.V.stack = []; HM.V.sheet = null; HM.APP.render(); }); await tap('[data-act="tab"][data-v="cook"]');
  // The recipe's new parts.
  await tap('[data-act="tab"][data-v="lib"]'); await tap('.rcard');
  await scroll(300); await shot('recipe-tools');
  await tap('[data-act="nut"]'); await scroll(99999); await shot('recipe-nutrition-similar');
  await tap('.rtools [data-act="mise"]'); await shot('get-ready'); await tap('.ing[data-act="mchk"]'); await shot('get-ready-ticked'); await tap('[data-act="back"]');
  await scroll(1200); var tw = await p.$('.step .tech'); if (tw) { await tw.click(); await p.waitForTimeout(150); await shot('step-cooking-word'); await shut(); }
  await tap('.rtools [data-act="pansr"]'); await shot('other-pan'); await tap('[data-act="back"]');
  await tap('[data-act="rmenu"]'); await tap('.menu [data-act="cost"]'); await shot('cost-sheet');
  await tap('.sheet [data-act="price"]'); await p.fill('[data-f="pp"]', '4.99'); await p.fill('[data-f="pa"]', '2 lb'); await shot('price-sheet'); await tap('[data-act="pricesave"]'); await shot('cost-sheet-priced'); await shut();
  await scroll(0); await shot('recipe-cost-line');
  await tap('[data-act="back"]'); await tap('[data-act="tab"][data-v="cook"]');
  await tap('[data-act="tab"][data-v="saved"]'); await shot('saved');
  await tap('[data-act="col"]'); await shot('collection'); await tap('[data-act="back"]');
  await tap('[data-act="newsmart"]'); await tap('[data-act="rf"][data-v="diet"]'); await tap('[data-act="rv"][data-v="Vegetarian"]'); await tap('[data-act="radd"]'); await shot('smart-sheet'); await shut();
  // New recipe from pasted text.
  await tap('[data-act="tab"][data-v="lib"]'); await tap('[data-act="addsheet"]'); await tap('[data-act="newr"]');
  await p.fill('[data-f="pastebox"]', "Grandma's Braised Short Ribs\nServes 6\nPrep time: 20 minutes\nCook time: 3 hours\n\nIngredients\n4 lb bone-in short ribs\n2 tsp kosher salt\n2 tbsp olive oil\n1 large onion, diced\n2 large cloves garlic, finely minced\n2 cups red wine\n2 cups beef stock\n\nMethod\n1. Season the ribs with salt and leave for 30 minutes.\n2. Brown them in the oil in a Dutch oven, about 12 minutes.\n3. Soften the onion and garlic, add wine and stock, cover and braise at 325°F for 3 hours.");
  await tap('[data-act="fillpaste"]'); await shot('edit-pasted');
  await tap('[data-act="saver"]'); await shot('new-recipe');
  await tap('[data-act="back"]');
  await tap('[data-act="addsheet"]'); await tap('[data-act="import"]'); await shot('import');
  await tap('[data-act="back"]');
  await tap('[data-act="settings"]'); await shot('settings'); await scroll(700); await shot('settings-2');
  await tap('[data-act="pantry"]'); await shot('pantry'); await tap('[data-act="back"]');
  await tap('[data-act="aisles"]'); await shot('aisles'); await tap('[data-act="storeadd"]'); await shot('shops'); await tap('[data-act="back"]');
  await tap('[data-act="prices"]'); await shot('prices'); await tap('[data-act="back"]');
  await tap('[data-act="dupes"]'); await shot('duplicates'); await tap('[data-act="back"]');
  await tap('[data-act="help"]'); await shot('help'); await tap('[data-act="back"]');
  await tap('[data-act="theme"][data-v="dark"]'); await tap('[data-act="back"]'); await shot('library-dark');
  await tap('.rcard'); await shot('recipe-dark');
  await tap('[data-act="back"]'); await tap('[data-act="tab"][data-v="groc"]'); await shot('grocery-dark');
  await b.close(); srv.close();
  console.log(n + ' pictures in ' + dir);
  if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
  console.log('No page errors.');
})().catch(async function (e) { try { await p.screenshot({ path: path.join(dir, 'FAILED.png') }); } catch (x) { } console.log('FAILED at picture ' + (n + 1) + ': ' + e.message); console.log(errs.join('\n')); srv.close(); process.exit(1); });
