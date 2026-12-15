// Hearth & Mise: fewer mistakes. What commonly goes wrong with each kind of dish, steps where the order matters,
// steps you must not walk away from, a quick check before moving on, what to take out ahead of time, baking
// problems, high altitude, seasoning, why things work, swaps that fail in baking, the "oops" notebook's words,
// more done-looks, and six baking lessons with their easy recipes. Words only; guard.js uses them.
(function (HM) {
  'use strict';
  var D = HM.D = HM.D || {};

  // ---------- common mistakes, by kind of dish ----------
  // k: words in the title, tags or course that mean this kind of dish. The first match wins, so specific ones come first.
  D.dishTips = [
    { k: ['risotto'], name: 'Risotto', tips: ['Add the hot stock a ladle at a time and stir; cold stock stops the cooking.', 'Stop while it still flows like lava on the plate. It thickens as it sits.', 'Toast the rice in the fat for a minute before any liquid goes in.'] },
    { k: ['carbonara'], name: 'Carbonara', tips: ['Take the pan off the heat before the eggs go in, or they scramble.', 'Save a mug of pasta water: it turns egg and cheese into a sauce.', 'Grate the cheese finely so it melts instead of clumping.'] },
    { k: ['stir-fry', 'stir fry', 'stirfry'], name: 'Stir-fry', tips: ['Cut and measure everything before the pan goes on. There is no time once it starts.', 'Cook in batches: a crowded pan steams instead of frying.', 'Get the pan very hot before the oil goes in.'] },
    { k: ['steak'], name: 'Steak', tips: ['Pat it dry and salt it ahead; a wet steak will not brown.', 'Do not move it until it lets go of the pan by itself.', 'Rest it 5 minutes before cutting, or the juice runs out.'] },
    { k: ['roast chicken', 'whole chicken', 'chicken thighs', 'chicken breast', 'chicken'], name: 'Chicken', tips: ['Check the thickest part reads 165°F (74°C). Color alone is not a safe test.', 'Pat the skin dry for crisp skin.', 'Wash your hands and board after touching raw chicken, before anything else.'] },
    { k: ['pork chop', 'pork'], name: 'Pork', tips: ['Pork is done at 145°F (63°C) with a short rest; past that it dries out fast.', 'Brown it well, then lower the heat to finish.'] },
    { k: ['burger', 'meatball', 'meatloaf'], name: 'Ground meat', tips: ['Mix and shape gently; pressing hard makes it tough.', 'Press a dimple into the middle of burgers so they stay flat.', 'Cook ground beef to 160°F (71°C), poultry to 165°F (74°C).'] },
    { k: ['salmon', 'fish', 'cod', 'tilapia', 'halibut', 'trout'], name: 'Fish', tips: ['Pat it dry and put it skin side down first.', 'It is done the moment it flakes; another minute dries it out.', 'Leave it alone until it releases from the pan.'] },
    { k: ['shrimp', 'prawn'], name: 'Shrimp', tips: ['They take 2 to 3 minutes. Pull them when they curl into a C, not an O.', 'Dry them first so they brown.'] },
    { k: ['scrambled'], name: 'Scrambled eggs', tips: ['Low heat and patience. High heat makes them rubbery.', 'Take them off while they still look a little wet.'] },
    { k: ['omelet', 'omelette', 'frittata'], name: 'Omelette', tips: ['A nonstick pan and medium-low heat.', 'Fill it when the top is still slightly wet, then fold.'] },
    { k: ['pasta', 'spaghetti', 'penne', 'linguine', 'lasagna', 'macaroni', 'noodle'], name: 'Pasta', tips: ['Use a big pot of well-salted water; a small pot makes it gummy.', 'Taste 2 minutes before the box time.', 'Save a cup of the water before draining: it saves a dry sauce.', 'Do not rinse it unless it is for a cold salad.'] },
    { k: ['rice', 'pilaf'], name: 'Rice', tips: ['Rinse it, measure the water exactly, and do not lift the lid while it cooks.', 'Let it rest 5 minutes off the heat before fluffing.'] },
    { k: ['soup', 'stew', 'chili', 'curry'], name: 'Soups and stews', tips: ['Brown things first for flavor; do not just boil them.', 'Simmer, do not boil hard: meat goes tough and vegetables fall apart.', 'Season at the end, after it has reduced.', 'Blend hot soup in small batches with the lid vented, or it can burst out.'] },
    { k: ['sauce', 'gravy'], name: 'Sauces', tips: ['Whisk flour or cornstarch into cold liquid first, never into hot, or it goes lumpy.', 'It thickens as it cools: stop a little thinner than you want.'] },
    { k: ['salad', 'dressing', 'vinaigrette'], name: 'Salads', tips: ['Dry the leaves well or the dressing slides off.', 'Dress just before serving; leaves wilt fast.', 'Taste the dressing on a leaf, not from the spoon.'] },
    { k: ['roasted', 'sheet pan', 'sheet-pan', 'roast'], name: 'Roasting', tips: ['Heat the oven fully first.', 'Spread things out in one layer; crowded pans steam.', 'Cut pieces the same size so they cook at the same time.'] },
    { k: ['fried', 'fries', 'tempura', 'schnitzel', 'milanese', 'cutlet'], name: 'Frying', tips: ['Keep the oil hot: fry a few pieces at a time.', 'Drain on a rack, not paper, so the bottom stays crisp.', 'Never put water on an oil fire. Cover it with a lid and turn off the heat.'] },
    { k: ['mashed potato', 'mash'], name: 'Mashed potatoes', tips: ['Start potatoes in cold salted water.', 'Mash by hand; a blender makes them gluey.', 'Warm the milk and butter first.'] },
    { k: ['pancake', 'waffle', 'crepe'], name: 'Pancakes', tips: ['Stir until just mixed; lumps are fine. Overmixing makes them tough.', 'The first one is a test; adjust the heat after it.', 'Flip when bubbles pop and stay open.'] },
    { k: ['cookie'], name: 'Cookies', tips: ['Measure flour by spooning it into the cup, or weigh it.', 'Chill the dough if it is very soft, or they spread flat.', 'Take them out when the middles still look a little soft.', 'Use a cool baking sheet for each batch.'] },
    { k: ['brownie', 'blondie'], name: 'Brownies', tips: ['Take them out when a toothpick has moist crumbs, not clean.', 'Let them cool before cutting, or they fall apart.'] },
    { k: ['muffin', 'quick bread', 'banana bread', 'scone'], name: 'Muffins and quick breads', tips: ['Stir wet into dry only until no flour shows. Lumps are good.', 'Check the date on your baking powder or soda.'] },
    { k: ['cake', 'cupcake'], name: 'Cakes', tips: ['Ingredients at room temperature mix smoothly.', 'Do not open the oven in the first two-thirds of the time, or it can sink.', 'Cool it fully before frosting.'] },
    { k: ['pie', 'galette', 'tart', 'crust', 'pastry'], name: 'Pastry', tips: ['Keep the butter and water ice cold; warm butter makes tough pastry.', 'Stop mixing when it just holds together.', 'Chill the dough before rolling.'] },
    { k: ['bread', 'loaf', 'boule', 'rolls', 'focaccia', 'pizza dough', 'dough'], name: 'Bread', tips: ['Water for yeast should feel warm, not hot: 105 to 110°F (40 to 43°C). Hot water kills it.', 'Go by how the dough looks (doubled), not only by the clock.', 'Let bread cool before slicing; it is still cooking inside.'] }
  ];

  // ---------- the order matters ----------
  // re: what in a step brings it up; say: the warning. Shown under the step.
  D.orderTips = [
    { re: /\bgarlic\b[^.]*\b(onion|shallot)|\b(onion|shallot)[^.]*\bgarlic\b/i, say: 'Garlic burns much faster than onion. Add it after the onion has softened, and cook it only 30 to 60 seconds.' },
    { re: /\b(egg|eggs|yolks?)\b[^.]*\b(pasta|cheese|hot)\b|\btemper\b/i, say: 'Take the pan off the heat before eggs go into anything hot, or they scramble. Or add a little hot liquid to the eggs first.' },
    { re: /\byeast\b[^.]*\b(water|milk)\b|\b(water|milk)\b[^.]*\byeast\b/i, say: 'The liquid for yeast should feel warm, not hot: 105 to 110°F (40 to 43°C). Too hot kills it.' },
    { re: /\b(flour|cornstarch|cornflour)\b[^.]*\b(whisk|stir)\b[^.]*\b(stock|broth|milk|liquid|water)\b|\bslurry\b/i, say: 'Mix flour or cornstarch with cold liquid until smooth before it goes into anything hot, or it turns lumpy.' },
    { re: /\bwet\b[^.]*\bdry\b|\bdry\b[^.]*\bwet\b|\bjust combined\b|\buntil just\b/i, say: 'Mix wet and dry only until no flour shows. Overmixing makes baking tough.' },
    { re: /\b(butter)\b[^.]*\b(sugar)\b[^.]*\b(cream|beat)|\bcream (together )?the butter\b/i, say: 'Beat the butter and sugar first, before the eggs and flour. The air you beat in makes it light.' },
    { re: /\beggs?\b[^.]*\bone at a time\b/i, say: 'One egg at a time, mixing well after each, or the mixture can split.' },
    { re: /\b(spices?|cumin|paprika|chili powder|curry powder)\b[^.]*\b(oil|fat|pan)\b/i, say: 'Spices in hot oil for 30 seconds wake up their flavor. Any longer and they turn bitter.' },
    { re: /\b(lemon|lime|vinegar)\b[^.]*\b(end|finish|just before|off the heat)\b/i, say: 'Sour things go in at the end. Cooked too long, the fresh taste fades.' },
    { re: /\b(fresh )?(basil|parsley|cilantro|mint|dill)\b[^.]*\b(stir in|scatter|garnish|top)\b/i, say: 'Soft herbs go in at the very end; they wilt and turn dark with heat.' },
    { re: /\b(swirl|stir|whisk)\b[^.]*\bbutter\b[^.]*\boff the heat\b|\boff the heat\b[^.]*\b(swirl|stir|whisk)\b[^.]*\bbutter\b/i, say: 'Butter stirred in off the heat at the end makes a glossy sauce. Over heat it splits and goes greasy.' },
    { re: /\bsalt\b[^.]*\b(beans|lentils)\b|\b(beans|lentils)\b[^.]*\bsalt\b/i, say: 'Salt dried beans near the end of cooking if your recipe says so; tomatoes and acid early can keep them hard.' },
    { re: /\bpreheat/i, say: 'Turn the oven on first, before anything else. It takes 10 to 20 minutes to heat.' }
  ];

  // ---------- don't walk away ----------
  D.watch = [
    { re: /\bcaramel|\bmelt(ed)? sugar|\bsugar\b[^.]*\b(amber|golden)\b/i, say: 'Sugar goes from golden to burnt in seconds.' },
    { re: /\bbroil|\bgrill(er)? on high|\bunder the grill\b/i, say: 'Under the broiler things burn in a minute or two.' },
    { re: /\btoast(ed)? (the )?(nuts|seeds|pine nuts|almonds|walnuts|pecans|sesame|coconut|spices|breadcrumbs|panko)/i, say: 'Toasting nuts and seeds turns to burning fast.' },
    { re: /\bdeep[- ]fry|\bhot oil\b|\b350°F\b[^.]*\boil\b|\bfry\b[^.]*\bbatches\b/i, say: 'Hot oil must never be left alone.' },
    { re: /\bmelt(ed)? (the )?chocolate\b/i, say: 'Chocolate burns easily; stir often over low heat.' },
    { re: /\b(milk|cream)\b[^.]*\b(boil|bring)\b|\bscald/i, say: 'Milk boils over in a moment.' },
    { re: /\bbrown butter\b|\buntil (the )?butter (is )?(brown|browned|nutty)/i, say: 'Browned butter turns burnt within a minute.' },
    { re: /\bgarlic\b[^.]*\b(30|60) seconds\b|\bgarlic\b[^.]*\bfragrant\b/i, say: 'Garlic burns in seconds.' }
  ];

  // ---------- a quick check before moving on ----------
  D.checks = [
    { re: /\bpreheat/i, q: 'Is the oven fully heated? Most ovens beep or a light goes off.' },
    { re: /\bheat\b[^.]*\boil\b[^.]*\b(shimmer|until hot|over medium-high|over high)|\buntil (the oil )?shimmers\b/i, q: 'Is the oil shimmering, with ripples on top?' },
    { re: /\bbring\b[^.]*\bto (a|the) (rolling )?boil\b/i, q: 'Is it at a full boil, with big bubbles that keep going when you stir?' },
    { re: /\bsimmer\b/i, q: 'Is it simmering: small, gentle bubbles, not a hard boil?' },
    { re: /\b(doubled|double in size)\b|\blet (it )?rise\b/i, q: 'Has the dough doubled? Press a finger in: the dent should fill back slowly.' },
    { re: /\bsear|\bbrown (the|it|on)\b/i, q: 'Is it browned, and does it let go of the pan by itself?' },
    { re: /\b(reduce|thicken)(s|ed)?\b|\bcoats? the back of a spoon\b/i, q: 'Does it coat the back of a spoon? Draw a line with your finger: it should stay.' },
    { re: /\bcream(ed)?\b[^.]*\b(butter|sugar)\b|\blight and fluffy\b/i, q: 'Is it pale and fluffy, lighter in color than when you started?' },
    { re: /\bsoft(en)?(ed)?\b[^.]*\bonions?\b|\bonions?\b[^.]*\b(soft|translucent)\b/i, q: 'Are the onions soft and see-through, not brown?' },
    { re: /\bwhisk\b[^.]*\buntil smooth\b|\bno lumps\b/i, q: 'Is it smooth, with no lumps left?' },
    { re: /\b165°F\b|\binternal temperature\b|\bthermometer\b/i, q: 'Did the thermometer in the thickest part read the right number?' },
    { re: /\btoothpick\b|\bskewer\b[^.]*\bclean\b/i, q: 'Does a toothpick in the middle come out clean, or with a few moist crumbs?' },
    { re: /\bstiff peaks\b|\bsoft peaks\b/i, q: 'Lift the whisk: do the peaks stand (stiff) or curl over (soft), as the recipe asks?' }
  ];

  // ---------- take it out ahead ----------
  D.ahead = [
    { re: /\bbutter\b[^,]*\b(softened|room temperature|room temp|soft)\b|\b(softened|room temperature)\b[^,]*\bbutter\b/i, what: 'butter', mins: 60, how: 'Leave it on the counter about an hour, until a finger leaves a dent. Not melted.' },
    { re: /\bcream cheese\b/i, what: 'cream cheese', mins: 60, how: 'An hour on the counter, so it beats smooth without lumps.', bakeOnly: true },
    { re: /\beggs?\b[^,]*\broom temperature\b|\broom temperature\b[^,]*\beggs?\b/i, what: 'eggs', mins: 30, how: 'Half an hour on the counter, or 5 minutes in a bowl of warm tap water.' },
    { re: /\beggs?\b/i, what: 'eggs', mins: 30, how: 'For baking, eggs mix in better if they are not fridge-cold: 30 minutes on the counter, or 5 in warm water.', bakeOnly: true, soft: true },
    { re: /\b(thawed|defrosted)\b|\bfrozen\b[^,]*\b(chicken|beef|pork|fish|shrimp|turkey)\b/i, what: 'frozen meat or fish', mins: 24 * 60, how: 'Thaw it in the fridge, about a day for each 2 to 3 lb. Never on the counter.' },
    { re: /\b(steak|roast|lamb)\b/i, what: 'the meat', mins: 30, how: 'Take it out of the fridge 30 minutes before cooking so it cooks evenly.', meatOnly: true, soft: true }
  ];
  // Things in the steps that take time you might not plan for: re finds it, say is the warning.
  D.surprise = [
    { re: /\b(overnight|the night before|24 hours|12 hours)\b/i, say: 'Part of this happens overnight. Start the day before.' },
    { re: /\b(chill|refrigerate|rest in the fridge)\b[^.]*?\b(\d+|one|two|three|four|several) ?(to \d+ )?(hours?|hrs?)\b/i, say: 'It needs to chill for hours.' },
    { re: /\b(chill|refrigerate)\b[^.]*?\b(\d+) ?(min|minutes)\b/i, say: 'It needs to chill before the next step.' },
    { re: /\bmarinate/i, say: 'It needs time to marinate before cooking.' },
    { re: /\b(rise|proof|prove)\b[^.]*?\b(\d+|one|two)\b[^.]*?\bhours?\b|\buntil doubled\b/i, say: 'Dough needs to rise: an hour or more of waiting.' },
    { re: /\bsoak/i, say: 'Something has to soak first.' },
    { re: /\bcool (completely|fully)\b|\blet cool\b[^.]*?\b(\d+) ?(min|minutes|hours?)\b/i, say: 'It has to cool before you can finish or serve it.' },
    { re: /\bdivided\b/i, say: 'An ingredient is "divided": you use it in more than one step. Don\'t put it all in at once.', ing: true },
    { re: /\bpreheat/i, say: 'Turn the oven on before you start chopping.' },
    { re: /\b(rest|stand)\b[^.]*?\b(\d+) ?(min|minutes)\b/i, say: 'It rests before serving: count that in.' }
  ];

  // ---------- baking ----------
  D.bakeFixes = [
    { id: 'flat', q: 'My cookies spread flat', a: ['The butter was too soft or melted: chill the dough 30 minutes before baking.', 'Too little flour: spoon it into the cup and level it, or weigh it.', 'A warm baking sheet: let it cool between batches.', 'Old baking soda: it should fizz when you drop a pinch in vinegar.'] },
    { id: 'cakey', q: 'Cookies came out puffy and cakey', a: ['Too much flour: scooping straight from the bag packs it in. Spoon and level, or weigh.', 'Baking powder instead of baking soda, or too much of it.'] },
    { id: 'dense', q: 'My cake is dense or heavy', a: ['Butter and sugar were not beaten long enough: 3 to 5 minutes until pale.', 'Cold eggs or butter: they do not trap air. Use room temperature.', 'Overmixed after the flour went in.', 'Old baking powder.'] },
    { id: 'sunk', q: 'The middle sank', a: ['The oven door was opened too early.', 'Underbaked: test with a toothpick in the very middle.', 'Too much baking powder or soda makes it rise then fall.', 'At high altitude, see the altitude notes.'] },
    { id: 'dry', q: 'It came out dry', a: ['Baked too long: start checking 5 to 10 minutes early. Ovens run hot.', 'Too much flour (scooped, not spooned).', 'Brush a dry cake with a little sugar syrup; it soaks in.'] },
    { id: 'raw', q: 'Raw in the middle, brown outside', a: ['The oven is too hot: use an oven thermometer, they are cheap.', 'Cover the top loosely with foil and keep baking.', 'A glass or dark pan bakes faster outside: lower the oven 25°F.'] },
    { id: 'tough', q: 'Muffins or bread are tough with tunnels', a: ['Overmixed. Stir wet into dry only until no flour shows; lumps are good.'] },
    { id: 'norise', q: 'My bread did not rise', a: ['The yeast was dead: the water was too hot, or the yeast too old.', 'The room was cold: put the bowl in the oven with just the light on.', 'Salt touched the yeast directly in a small bowl: mix salt into the flour.', 'Give it more time. Go by how it looks, not only the clock.'] },
    { id: 'soggy', q: 'The bottom of my pie is soggy', a: ['Bake on the lowest shelf, on a hot baking sheet.', 'Bake the crust a little first (blind bake) for wet fillings.', 'Toss juicy fruit with a spoon of cornstarch or flour.'] },
    { id: 'toughcrust', q: 'The pastry is tough or shrank', a: ['The butter got warm, or it was mixed too much.', 'Too much water. Add it a spoon at a time.', 'Chill it before rolling and again before baking.'] },
    { id: 'stuck', q: 'It stuck to the pan', a: ['Grease the pan and line the bottom with baking paper.', 'Let a cake cool 10 minutes in the pan, then run a knife around the edge.'] },
    { id: 'burntbottom', q: 'The bottoms burnt', a: ['Bake on the middle shelf, not the lowest.', 'Use a light-colored pan, or stack two sheets together.', 'Line with baking paper.'] },
    { id: 'cracked', q: 'The top cracked', a: ['Some cracking is normal in loaf cakes and banana bread.', 'For cheesecake: do not overbeat, and cool it slowly in the turned-off oven.'] },
    { id: 'lumpy', q: 'Lumps of flour in the batter', a: ['Sift or whisk the dry things together first.', 'Small lumps in muffins and pancakes are fine; they disappear.'] }
  ];
  // Baking soda and powder, and what counts as something sour for soda to work with.
  D.acidic = ['buttermilk', 'yogurt', 'yoghurt', 'sour cream', 'lemon', 'lime', 'vinegar', 'brown sugar', 'honey', 'molasses', 'cocoa', 'chocolate', 'banana', 'applesauce', 'maple', 'cream of tartar', 'orange juice', 'pumpkin', 'cream cheese'];
  // High altitude, by feet.
  D.altitude = [
    { from: 3000, leaven: 'Use ⅛ tsp less baking powder or soda for each teaspoon.', sugar: 'Use up to 1 tbsp less sugar for each cup.', liquid: 'Add 1 to 2 tbsp more liquid for each cup.', oven: 'Bake 15 to 25°F hotter and check 5 minutes early.' },
    { from: 5000, leaven: 'Use ⅛ to ¼ tsp less baking powder or soda for each teaspoon.', sugar: 'Use up to 2 tbsp less sugar for each cup.', liquid: 'Add 2 to 4 tbsp more liquid for each cup.', oven: 'Bake 15 to 25°F hotter and check 5 to 8 minutes early.' },
    { from: 7000, leaven: 'Use ¼ tsp less baking powder or soda for each teaspoon.', sugar: 'Use 1 to 3 tbsp less sugar for each cup.', liquid: 'Add 3 to 4 tbsp more liquid for each cup, and one more egg can help.', oven: 'Bake 15 to 25°F hotter and check 5 to 8 minutes early.' }
  ];
  // Pans for baking.
  D.panKinds = [
    ['metal', 'Light metal', 'The pan most recipes expect. Bake as written.'],
    ['dark', 'Dark or nonstick', 'Dark pans brown faster: lower the oven 25°F (15°C) and check 5 minutes early.'],
    ['glass', 'Glass', 'Glass holds heat and browns the bottom: lower the oven 25°F (15°C), and never put a cold glass dish in a hot oven or under the broiler.'],
    ['ceramic', 'Ceramic or stoneware', 'It heats slowly: it may need 5 to 10 minutes more. Check with a toothpick.']
  ];

  // ---------- the oops notebook ----------
  D.oops = [
    { id: 'burnt', w: 'Burnt', tip: 'Last time it burnt here. Use a little less heat and stir more often.' },
    { id: 'long', w: 'Cooked too long', tip: 'Last time it went too long here. Set a timer and check a few minutes early.' },
    { id: 'short', w: 'Not cooked enough', tip: 'Last time it was underdone here. Give it longer, and check it properly before moving on.' },
    { id: 'much', w: 'Too much of something', tip: 'Last time too much went in here. Measure carefully, level spoons.' },
    { id: 'forgot', w: 'Forgot something', tip: 'Last time something was forgotten here. Check the ingredients for this step before going on.' },
    { id: 'stuck', w: 'Stuck to the pan', tip: 'Last time it stuck here. Heat the pan and fat first, and don\'t move it too soon.' },
    { id: 'hot', w: 'Too hot or spicy', tip: 'Last time it was too hot here. Add the spice a little at a time and taste.' },
    { id: 'lumpy', w: 'Lumpy or split', tip: 'Last time it went lumpy or split here. Add things slowly, whisking, and keep the heat gentle.' },
    { id: 'mess', w: 'Spilled or messy', tip: 'Last time it got messy here. Use a bigger pan or bowl.' },
    { id: 'other', w: 'Something else', tip: 'Last time something went wrong here. Read your note below.' }
  ];

  // ---------- swaps that are risky in baking ----------
  // when: words in a swap's name or how; why: what goes wrong in baking.
  D.swapRisk = [
    { when: /\bhoney|maple|agave|syrup\b/i, why: 'Liquid sweeteners add water and brown faster. In baking use ¾ as much, cut other liquid by 3 tbsp a cup, and bake 25°F cooler.' },
    { when: /\b(oil|melted butter)\b/i, item: /butter/i, why: 'Oil can\'t be beaten with sugar to trap air. Cookies spread and cakes are denser.' },
    { when: /\bapplesauce|banana|flax|chia\b/i, why: 'Works in sweet, moist bakes like muffins, but cakes come out denser and flatter.' },
    { when: /\bbaking (soda|powder)\b|\bcream of tartar\b/i, why: 'Leavening swaps are exact chemistry. Measure carefully and expect a slightly different taste or rise.' },
    { when: /\bgluten[- ]free\b/i, why: 'Gluten-free flour needs a blend made for baking; plain swaps fall apart.' },
    { when: /\bwhole wheat|wholemeal\b/i, why: 'Heavier and thirstier. Replace only half, and add a spoon more liquid.' },
    { when: /\bmargarine|spread\b/i, why: 'Spreads have water in them; cookies spread and pastry goes soft.' },
    { when: /\ball-purpose|plain flour\b/i, item: /cake flour|bread flour/i, why: 'Close enough, but texture changes: cakes a little tougher, bread a little softer.' },
    { when: /\bcornstarch\b/i, item: /flour/i, why: 'For thickening sauces only, never for baking.' },
    { when: /\bmilk \+ butter\b/i, why: 'Won\'t whip, and makes richer cakes a little heavier.' }
  ];

  // ---------- seasoning ----------
  D.season = [
    { t: 'How much salt', p: ['<b>Pasta water:</b> about 1 tbsp kosher salt (2 tsp table salt) for every 4 quarts. It should taste lightly salty.', '<b>Meat:</b> about ¾ tsp kosher salt per pound, ideally 40 minutes to a day ahead.', '<b>Soup:</b> start with 1 tsp per quart, then taste at the end; it concentrates as it reduces.', '<b>Vegetables to roast:</b> about ½ tsp per pound.', '<b>Kosher salt vs table salt:</b> table salt is about twice as salty by the spoon. If a recipe says kosher and you have table salt, use half.'] },
    { t: 'Salt in layers', p: ['A little salt at each stage beats a lot at the end. Food salted only at the end tastes salty on top and flat inside.', 'Taste before you serve. If it is flat, add salt first; if it is still flat, add something sour.'] },
    { t: 'Fresh and dried herbs', p: ['1 tbsp fresh = 1 tsp dried. Dried herbs are stronger.', '<b>Hardy herbs</b> (rosemary, thyme, oregano, bay) go in early and cook with the food.', '<b>Soft herbs</b> (basil, parsley, cilantro, dill, mint) go in at the end or on top.'] },
    { t: 'What goes with what', p: ['<b>Chicken:</b> thyme, rosemary, lemon, garlic, paprika, cumin, tarragon.', '<b>Beef:</b> black pepper, garlic, rosemary, thyme, cumin, chili, smoked paprika.', '<b>Pork:</b> sage, fennel, apple, mustard, garlic, ginger, five-spice.', '<b>Fish:</b> lemon, dill, parsley, capers, garlic, chili, ginger.', '<b>Tomatoes:</b> basil, oregano, garlic, chili flakes.', '<b>Potatoes:</b> rosemary, garlic, chives, paprika, dill.', '<b>Eggs:</b> chives, black pepper, paprika, cheese.', '<b>Sweet baking:</b> cinnamon, vanilla, nutmeg, ginger, a pinch of salt.'] },
    { t: 'Fixing it at the end', p: ['Flat: salt. Still flat: lemon or vinegar.', 'Too sharp or sour: a pinch of sugar, or some fat like butter or cream.', 'Too salty: more of everything else, or something sour.', 'Too hot: dairy, sugar, or more of the base.', 'Taste, change one thing, taste again.'] },
    { t: 'Spices', p: ['Ground spices lose their flavor after about a year. Smell them: no smell, no flavor.', 'A short sizzle in oil (30 seconds) wakes them up. Longer turns them bitter.', 'Start with less chili than the recipe says; you can always add, never take away.'] }
  ];

  // ---------- why it works ----------
  D.science = [
    { t: 'Salt', p: ['Salt makes food taste more like itself, not just salty. It also tames bitterness.', 'On meat ahead of time, it is pulled in and keeps the meat juicy.', 'In bread it slows the yeast and strengthens the dough.'] },
    { t: 'Sour things (acid)', p: ['Lemon, vinegar, wine and tomatoes make flavors brighter and cut through richness.', 'Acid firms up vegetables and fish, which is why lime "cooks" fish in ceviche.', 'In baking, acid sets baking soda fizzing.'] },
    { t: 'Fat', p: ['Fat carries flavor and makes food feel rich.', 'Fat in a hot pan lets food brown without sticking.', 'In pastry, cold lumps of butter melt in the oven and leave flaky layers.'] },
    { t: 'Browning', p: ['Brown is flavor. Above about 300°F, the outside of meat, bread and onions turns brown and tasty.', 'Wet food can\'t brown: water keeps it at boiling point. Pat food dry.', 'A crowded pan traps steam. Give food space.'] },
    { t: 'Heat keeps going', p: ['Food keeps cooking after it leaves the heat. A big roast rises another 5 to 10°F as it rests.', 'Take things off a little before they look done: eggs, steak, fish, cookies.'] },
    { t: 'Resting meat', p: ['Hot meat\'s juices are under pressure. Cut it at once and they run out on the board.', 'Rest small cuts 5 minutes, roasts 15 to 20.'] },
    { t: 'Gluten', p: ['Flour and water, mixed and worked, make gluten: stretchy strands.', 'Bread wants lots of it, so you knead.', 'Cakes, muffins and pastry want little, so you mix gently and briefly.'] },
    { t: 'Baking soda and baking powder', p: ['Both make bubbles that lift a bake.', '<b>Baking soda</b> needs something sour in the recipe (buttermilk, yogurt, brown sugar, cocoa, lemon). It is about 4 times stronger.', '<b>Baking powder</b> already has its own acid. It works on its own.', 'They are not the same. Mixing them up is the most common baking mistake.'] },
    { t: 'Eggs', p: ['Eggs set when heated: that holds cakes and custards together.', 'Beaten whites trap air and lift soufflés and meringues.', 'Yolks help oil and water mix, as in mayonnaise.'] },
    { t: 'Starch', p: ['Flour, cornstarch and potatoes thicken liquids as they heat.', 'Starch clumps in hot liquid, so mix it with cold liquid first.', 'Pasta water is starchy: it helps sauces cling.'] },
    { t: 'Sugar', p: ['Sugar sweetens, browns, keeps bakes moist and makes cookies spread.', 'Less sugar in a cake recipe gives a drier, paler cake, not just a less sweet one.'] },
    { t: 'Why preheat and why room temperature', p: ['A cold oven cooks slowly and unevenly: cakes rise wrong, roasts steam.', 'Room-temperature butter and eggs blend into a smooth batter that holds air. Cold ones curdle the mix.'] }
  ];

  // ---------- more done looks: creaming, whipping, sugar, rising ----------
  D.looks.push(
    { id: 'cream', title: 'Creamed butter and sugar', k: ['cream the butter', 'cream butter', 'creamed', 'light and fluffy', 'beat the butter'],
      why: 'Soft (not melted) butter and 3 to 5 minutes of beating. This is where a cake gets its lightness.',
      items: [
        { name: 'Not yet', temp: '1 minute', look: 'Yellow, grainy and heavy.', pic: ['cream', '#F2CF63', 0] },
        { name: 'Light and fluffy', temp: '3 to 5 minutes', look: 'Pale, almost white, and fluffy like frosting.', pic: ['cream', '#FBF1CF', 1] }
      ] },
    { id: 'peaks', title: 'Whipped cream and egg whites', k: ['peaks', 'whip the cream', 'whipped cream', 'beat the egg whites', 'egg whites', 'meringue'],
      why: 'Use a clean bowl. For whites, not a drop of yolk.',
      items: [
        { name: 'Soft peaks', temp: '', look: 'Lift the whisk: the tip flops over.', pic: ['peak', '#FFFDF6', 0] },
        { name: 'Stiff peaks', temp: '', look: 'The tip stands straight up. Stop here.', pic: ['peak', '#FFFDF6', 1] },
        { name: 'Too far', temp: '', look: 'Grainy and lumpy (cream starts to turn to butter). Fold in a spoon of fresh cream to save it.', pic: ['peak', '#F6EFD6', 2] }
      ] },
    { id: 'caramel', title: 'Sugar and caramel', k: ['caramel', 'melt the sugar', 'amber'],
      why: 'Do not walk away. Swirl the pan rather than stirring. It is extremely hot: no tasting with fingers.',
      items: [
        { name: 'Melting', temp: '', look: 'Clear and bubbling.', pic: ['caramel', '#F4E7C2', 0] },
        { name: 'Golden', temp: '', look: 'Honey colored. Good for a light caramel.', pic: ['caramel', '#E0A33E', 1] },
        { name: 'Amber', temp: '', look: 'Like a new penny. Take it off now.', pic: ['caramel', '#B8661F', 2] },
        { name: 'Burnt', temp: '', look: 'Dark brown, smoking, bitter. Start again.', pic: ['caramel', '#4E2A12', 3] }
      ] },
    { id: 'rise', title: 'Dough rising', k: ['until doubled', 'let rise', 'let it rise', 'proof', 'knead'],
      why: 'Go by how it looks, not only the clock. A warm spot (an oven with only the light on) helps.',
      items: [
        { name: 'Just kneaded', temp: '', look: 'Smooth and springy; it stretches thin without tearing.', pic: ['rise', '#EEDDB8', 0] },
        { name: 'Doubled', temp: '1 to 2 hours', look: 'Twice the size. A floured finger leaves a dent that fills back slowly.', pic: ['rise', '#EEDDB8', 1] },
        { name: 'Over-risen', temp: '', look: 'Collapsed, smells strongly of alcohol. Knock it back and let it rise again, shorter.', pic: ['rise', '#E6D3AA', 2] }
      ] }
  );

  // ---------- six baking lessons ----------
  var more = [
    { key: 'easy-pancakes', v2: true, title: 'Fluffy Pancakes', summary: 'Measuring flour properly, and a batter that should stay lumpy.',
      prep: 10, cook: 15, serves: 3, course: 'Breakfast', cuisine: 'American', tags: ['Easy', 'Baking', 'Breakfast'],
      ings: ['1 cup all-purpose flour', '2 tbsp sugar', '2 tsp baking powder', '¼ tsp salt', '1 cup milk', '1 large egg', '2 tbsp butter, melted, plus more for the pan'],
      steps: ['Spoon the flour into the measuring cup until it heaps over, then sweep the top flat with the back of a knife. Do not scoop with the cup.',
        'Whisk the flour, sugar, baking powder and salt in a large bowl.',
        'In another bowl, whisk the milk, egg and melted butter.',
        'Pour the wet into the dry and stir with a spatula only until no dry flour shows. Small lumps are good.',
        'Heat a nonstick pan over medium heat with a little butter. Pour in ¼ cup of batter.',
        'Cook until bubbles pop and stay open and the edges look dry, about 2 minutes. Flip and cook 1 minute more. Make the first one a test and adjust the heat.'] },
    { key: 'easy-sugarcookies', v2: true, title: 'Butter Sugar Cookies', summary: 'Creaming butter and sugar until fluffy: the start of most cakes and cookies.',
      prep: 20, cook: 10, serves: 20, yieldUnit: 'cookies', course: 'Baking', cuisine: 'American', tags: ['Easy', 'Baking', 'Bake'],
      ings: ['½ cup unsalted butter, softened', '½ cup sugar', '1 large egg, room temperature', '1 tsp vanilla extract', '1½ cups all-purpose flour', '½ tsp baking powder', '¼ tsp salt'],
      steps: ['Take the butter and egg out of the fridge an hour before. Heat the oven to 350°F (175°C) and line a baking sheet with baking paper.',
        'Beat the butter and sugar with a mixer or a wooden spoon for 3 minutes, until pale and fluffy.',
        'Beat in the egg and vanilla until smooth.',
        'Whisk the flour, baking powder and salt in another bowl, then stir them in until just mixed.',
        'Roll the dough into balls the size of a walnut and set them 2 inches apart. Press each a little flat.',
        'Bake for 10 minutes, until the edges are just golden and the middles still look soft. Cool 5 minutes on the sheet.'] },
    { key: 'easy-galette', v2: true, title: 'Easy Apple Galette', summary: 'Pastry with cold butter, without a pie dish: just fold the edges over.',
      prep: 30, cook: 40, serves: 6, course: 'Baking', cuisine: 'French', tags: ['Easy', 'Baking', 'Dessert'],
      ings: ['1¼ cups all-purpose flour', '1 tbsp sugar', '½ tsp salt', '½ cup cold unsalted butter, cut into cubes', '4 tbsp ice water', '2 apples, thinly sliced', '3 tbsp sugar', '½ tsp ground cinnamon', '1 tbsp lemon juice', '1 large egg, beaten'],
      steps: ['Mix the flour, 1 tbsp sugar and salt in a bowl. Add the cold butter and pinch it into the flour with your fingertips until it looks like crumbs with some pea-sized bits.',
        'Sprinkle in the ice water a spoon at a time, stirring with a fork, until the dough just holds together when squeezed.',
        'Press it into a flat disc, wrap it, and chill in the fridge for 30 minutes.',
        'Heat the oven to 400°F (200°C). Toss the apples with 3 tbsp sugar, cinnamon and lemon juice.',
        'Roll the dough on a floured sheet of baking paper into a 12-inch circle. Pile the apples in the middle, leaving a 2-inch border, and fold the border up over them.',
        'Brush the pastry with the beaten egg. Slide the paper onto a baking sheet and bake for 40 minutes, until deep golden. Cool 10 minutes.'] },
    { key: 'easy-rolls', v2: true, title: 'Soft Dinner Rolls', summary: 'Yeast, kneading and letting dough rise, with a dough that forgives you.',
      prep: 30, cook: 18, serves: 12, yieldUnit: 'rolls', course: 'Baking', cuisine: 'American', tags: ['Easy', 'Baking', 'Bread'],
      ings: ['¾ cup milk', '2 tbsp sugar', '2¼ tsp instant yeast', '2 tbsp butter, melted', '1 large egg', '2½ cups all-purpose flour', '1 tsp salt'],
      steps: ['Warm the milk until it feels warm, not hot, on your wrist: about 105°F (40°C). Stir in the sugar and yeast.',
        'Add the melted butter and egg, then the flour and salt. Stir until a shaggy dough forms.',
        'Knead on a lightly floured counter for 8 minutes, until smooth and springy. Add flour only a spoon at a time if it sticks badly.',
        'Put the dough in an oiled bowl, cover, and let it rise in a warm spot for 1 hour, until doubled.',
        'Press the air out and cut it into 12 pieces. Roll each into a ball and set them in a greased 9 x 13 pan. Cover and let rise 30 minutes.',
        'Heat the oven to 375°F (190°C). Bake for 18 minutes, until golden brown. Brush with butter if you like.'] },
    { key: 'easy-cake', v2: true, title: 'One-Bowl Vanilla Cake', summary: 'A simple cake: room-temperature eggs, gentle mixing and the toothpick test.',
      prep: 15, cook: 35, serves: 8, course: 'Baking', cuisine: 'American', tags: ['Easy', 'Baking', 'Dessert'],
      ings: ['1½ cups all-purpose flour', '1 cup sugar', '1½ tsp baking powder', '¼ tsp salt', '½ cup unsalted butter, melted', '2 large eggs, room temperature', '¾ cup milk', '2 tsp vanilla extract'],
      steps: ['Heat the oven to 350°F (175°C). Grease an 8-inch round cake pan and line the bottom with a circle of baking paper.',
        'Whisk the flour, sugar, baking powder and salt in a large bowl.',
        'Add the melted butter, eggs, milk and vanilla. Whisk just until smooth, about 30 seconds.',
        'Pour into the pan and smooth the top. Bake for 30 to 35 minutes, without opening the oven for the first 25.',
        'A toothpick in the middle should come out clean or with a few crumbs. Cool 10 minutes in the pan, then turn it out to cool completely.'] },
    { key: 'easy-chipcookies', v2: true, title: 'Chewy Chocolate Chip Cookies', summary: 'Melted butter, brown sugar and taking them out while they look underdone.',
      prep: 15, cook: 11, serves: 18, yieldUnit: 'cookies', course: 'Baking', cuisine: 'American', tags: ['Easy', 'Baking', 'Bake'],
      ings: ['½ cup unsalted butter, melted and cooled', '½ cup packed brown sugar', '¼ cup sugar', '1 large egg', '1 tsp vanilla extract', '1¼ cups all-purpose flour', '½ tsp baking soda', '¼ tsp salt', '1 cup chocolate chips'],
      steps: ['Heat the oven to 350°F (175°C) and line a baking sheet with baking paper.',
        'Whisk the melted butter with both sugars until smooth, then whisk in the egg and vanilla.',
        'Stir in the flour, baking soda and salt until just mixed, then the chocolate chips.',
        'If the dough is very soft, chill it for 15 minutes so the cookies do not spread flat.',
        'Scoop balls of 2 tablespoons, 2 inches apart. Bake for 10 to 11 minutes, until the edges are golden and the middles still look soft.',
        'Cool on the sheet for 5 minutes; they firm up as they cool.'] }
  ];
  D.easy = (D.easy || []).concat(more);
  D.lessons = (D.lessons || []).concat([
    { n: 11, key: 'easy-pancakes', title: 'Measuring for baking', why: 'In baking, a little too much flour makes it dry and heavy. Spoon and level, or weigh.', learn: ['Spooning and leveling flour', 'Wet and dry in separate bowls', 'Stopping while it is lumpy'], guides: ['measure'] },
    { n: 12, key: 'easy-sugarcookies', title: 'Creaming', why: 'Beating butter and sugar until fluffy traps air: that is what makes cakes and cookies light.', learn: ['Softened butter', 'Beating until pale', 'Taking cookies out while soft'], guides: ['measure'] },
    { n: 13, key: 'easy-galette', title: 'Pastry', why: 'Cold butter and a light touch make flaky pastry. A galette is a pie with no dish to worry about.', learn: ['Rubbing in cold butter', 'Adding water a little at a time', 'Chilling the dough'], guides: ['measure'] },
    { n: 14, key: 'easy-rolls', title: 'Bread dough', why: 'Yeast is alive: warm, not hot, and time to rise. Kneading builds the stretch.', learn: ['Warm milk for yeast', 'Kneading', 'Rising until doubled'], guides: ['measure'] },
    { n: 15, key: 'easy-cake', title: 'A simple cake', why: 'Room-temperature eggs, a pan lined properly, and the oven left closed.', learn: ['Lining a pan', 'Mixing just enough', 'The toothpick test', 'Cooling before turning out'], guides: ['measure'] },
    { n: 16, key: 'easy-chipcookies', title: 'Cookies', why: 'Baking soda, brown sugar, and the hardest part: taking them out before they look done.', learn: ['Baking soda vs powder', 'Chilling soft dough', 'Carry-over baking'], guides: ['measure'] }
  ]);
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
