// Hearth & Mise: more fixed data, for the kitchen tools. Cooking words and how to do them, swaps, pan sizes,
// oven settings, safe and done temperatures, how long leftovers keep, what one of a thing weighs, and rough
// nutrition per 100 g. All of it general kitchen knowledge, written for this app. Nothing changes while it runs.
(function (HM) {
  'use strict';
  var D = HM.D = HM.D || {};

  // ---------- cooking words ----------
  // w: the words that find it in a step. pic: which little drawing. what: one line. how: the steps. done: how you know.
  D.techs = {
    sear: { name: 'Sear', pic: 'pan', w: ['sear', 'seared', 'searing'], what: 'Brown the outside of meat or fish fast in a very hot pan, for colour and flavour.',
      how: ['Pat the food dry; wet food steams instead of browning.', 'Heat the pan until the oil shimmers, then add the food and leave it alone.', 'Turn it only when it lets go of the pan by itself.'], done: 'A deep brown crust that releases without sticking.' },
    saute: { name: 'Sauté', pic: 'pan', w: ['sauté', 'saute', 'sautéed', 'sauteed', 'sautéing'], what: 'Cook small pieces quickly in a little fat over medium-high heat, moving them often.',
      how: ['Heat the pan first, then the fat.', 'Add the food in one layer; crowding cools the pan.', 'Stir or toss every so often.'], done: 'Tender and lightly golden at the edges.' },
    simmer: { name: 'Simmer', pic: 'pot', w: ['simmer', 'simmering', 'simmered'], what: 'Cook in liquid just below a boil: small, lazy bubbles.',
      how: ['Bring to a boil, then turn the heat down.', 'Aim for a few bubbles breaking the surface every second.', 'Adjust the heat as it reduces.'], done: 'Gentle bubbles, never a rolling boil.' },
    boil: { name: 'Boil', pic: 'pot', w: ['bring to a boil', 'rolling boil', 'boil'], what: 'Big, fast bubbles that keep going when you stir.',
      how: ['Cover the pot to get there faster.', 'Salt pasta water well, like mild sea water.'], done: 'Bubbles that do not stop when stirred.' },
    braise: { name: 'Braise', pic: 'pot', w: ['braise', 'braised', 'braising'], what: 'Brown first, then cook slowly, partly covered by liquid, until very tender.',
      how: ['Sear the meat and take it out.', 'Soften vegetables, add liquid to come halfway up.', 'Cover and cook low in the oven or on the stove.'], done: 'A fork goes in and twists out with no pull.' },
    deglaze: { name: 'Deglaze', pic: 'pan', w: ['deglaze', 'deglazing', 'scrape up the browned bits', 'scraping up the browned bits', 'scrape up'], what: 'Pour liquid into a hot pan and scrape up the browned bits stuck to the bottom. They are flavour.',
      how: ['Take the pan off the heat for a moment if using wine.', 'Pour in stock, wine or water; it will hiss.', 'Scrape with a wooden spoon until the bottom is clean.'], done: 'The bottom of the pan is clean and the liquid is brown.' },
    reduce: { name: 'Reduce', pic: 'pot', w: ['reduce', 'reduced', 'reducing', 'until reduced'], what: 'Simmer uncovered so water boils off and the flavour gets stronger and thicker.',
      how: ['Use a wide pan; it goes faster.', 'Keep it at a lively simmer, uncovered.'], done: 'It coats the back of a spoon, or has gone down by the amount asked.' },
    roast: { name: 'Roast', pic: 'oven', w: ['roast', 'roasted', 'roasting'], what: 'Cook in a hot oven, uncovered, so the outside browns.',
      how: ['Heat the oven fully first.', 'Spread food out with space between pieces.', 'Turn once halfway for even colour.'], done: 'Browned edges, tender inside.' },
    bake: { name: 'Bake', pic: 'oven', w: ['bake', 'baked', 'baking'], what: 'Cook in the oven with dry heat.', how: ['Heat the oven 15–20 minutes ahead.', 'Bake in the middle of the oven unless told otherwise.', 'Turn the pan halfway if your oven has hot spots.'], done: 'See the recipe: a clean toothpick, a hollow sound, or a set middle.' },
    fold: { name: 'Fold', pic: 'bowl', w: ['fold in', 'fold', 'folding', 'gently fold'], what: 'Mix gently so you keep the air in.',
      how: ['Add the lighter mix on top of the heavier one.', 'Cut down through the middle with a spatula, sweep along the bottom and up the side.', 'Turn the bowl a quarter and repeat, just until no streaks remain.'], done: 'No streaks, still light and airy.' },
    cream: { name: 'Cream butter and sugar', pic: 'bowl', w: ['cream the butter', 'cream together', 'creamed', 'beat the butter and sugar'], what: 'Beat soft butter and sugar together until pale and fluffy; it traps air for a lighter bake.',
      how: ['Butter should be soft enough to dent, not melted.', 'Beat on medium for 3–5 minutes.', 'Scrape the bowl once or twice.'], done: 'Pale, fluffy and bigger than it started.' },
    whisk: { name: 'Whisk', pic: 'bowl', w: ['whisk', 'whisked', 'whisking'], what: 'Beat quickly with a whisk to mix smooth or add air.', how: ['Tilt the bowl and use quick circles or side-to-side strokes.', 'Put a damp towel under the bowl so it stays put.'], done: 'Smooth, with no lumps.' },
    knead: { name: 'Knead', pic: 'dough', w: ['knead', 'kneaded', 'kneading'], what: 'Push, fold and turn dough to build the stretch that holds bread up.',
      how: ['Push the dough away with the heel of your hand.', 'Fold it back over, turn a quarter, repeat.', 'Keep going 8–10 minutes by hand, adding as little flour as you can.'], done: 'Smooth and springy; a thin piece stretches until light shows through.' },
    proof: { name: 'Proof (let rise)', pic: 'dough', w: ['proof', 'proofed', 'proofing', 'let rise', 'until doubled', 'rise until'], what: 'Let dough rest somewhere warm while the yeast makes it rise.',
      how: ['Cover it so the top doesn\'t dry out.', 'A warm spot is about 75–80°F (24–27°C), like an oven with only the light on.'], done: 'About doubled; a floured finger poke springs back slowly.' },
    rest: { name: 'Rest', pic: 'board', w: ['let rest', 'rest for', 'let it rest', 'resting'], what: 'Leave meat or dough alone for a while after cooking or mixing.',
      how: ['Rest meat loosely covered so the juices settle instead of running out.', 'Rest dough so it relaxes and is easier to shape.'], done: 'Meat: about 5 minutes for small cuts, 15–20 for roasts.' },
    blanch: { name: 'Blanch', pic: 'pot', w: ['blanch', 'blanched', 'blanching'], what: 'Cook briefly in boiling water, then stop the cooking in ice water.',
      how: ['Bring well-salted water to a full boil.', 'Cook 30 seconds to 2 minutes.', 'Move straight into ice water, then drain.'], done: 'Bright in colour, still crisp.' },
    poach: { name: 'Poach', pic: 'pot', w: ['poach', 'poached', 'poaching'], what: 'Cook gently in liquid that is hot but barely moving.',
      how: ['Keep the liquid at 160–180°F (70–80°C): steam and the odd bubble only.'], done: 'Just cooked through and tender.' },
    temper: { name: 'Temper', pic: 'bowl', w: ['temper', 'tempered', 'tempering'], what: 'Warm eggs slowly with a little hot liquid so they don\'t scramble.',
      how: ['Whisk the eggs in a bowl.', 'Pour in a ladle of the hot liquid while whisking.', 'Then pour the warmed eggs back into the pot, still stirring.'], done: 'Smooth, with no bits of cooked egg.' },
    emulsify: { name: 'Emulsify', pic: 'bowl', w: ['emulsify', 'emulsified', 'emulsion', 'glossy sauce', 'until glossy'], what: 'Make oil and water stay together in a smooth, glossy sauce.',
      how: ['Add the fat slowly while whisking or tossing.', 'A splash of starchy pasta water or mustard helps it hold.'], done: 'Glossy and creamy, not split or greasy.' },
    caramelize: { name: 'Caramelize', pic: 'pan', w: ['caramelize', 'caramelized', 'caramelise', 'caramelised', 'caramelizing'], what: 'Cook slowly until the natural sugars turn deep golden and sweet.',
      how: ['Onions: low to medium heat, stirring now and then, 30–45 minutes.', 'Add a splash of water if they catch.'], done: 'Soft, jammy and deep brown.' },
    bloom: { name: 'Bloom', pic: 'pan', w: ['bloom', 'bloomed', 'until fragrant'], what: 'Warm spices (or yeast, or gelatin) to wake them up.',
      how: ['Spices: stir in hot oil for 30–60 seconds.', 'Yeast: in warm water with a pinch of sugar for 5–10 minutes.'], done: 'Spices smell strong; yeast is foamy.' },
    brownbutter: { name: 'Brown butter', pic: 'pan', w: ['brown butter', 'browned butter', 'brown the butter'], what: 'Cook butter past melted until the milk bits turn toasty brown.',
      how: ['Use a light pan so you can see the colour.', 'Medium heat, swirling. It foams, quiets, then browns.', 'Pour it into a bowl straight away so it doesn\'t burn.'], done: 'Nutty smell, golden-brown flecks at the bottom.' },
    zest: { name: 'Zest', pic: 'board', w: ['zest', 'zested'], what: 'Grate off only the coloured skin of a lemon, lime or orange.', how: ['Use a fine grater; stop at the white pith, which is bitter.', 'Zest before you cut and juice the fruit.'], done: 'Fine, fragrant shreds with no white.' },
    mince: { name: 'Mince', pic: 'knife', w: ['mince', 'minced', 'finely chop'], what: 'Chop very finely, smaller than a grain of rice.', how: ['Slice thin, then cut across.', 'Rock the knife over the pile, keeping the tip down.'], done: 'Tiny, even bits.' },
    dice: { name: 'Dice', pic: 'knife', w: ['dice', 'diced'], what: 'Cut into small even cubes, about ¼–½ inch (6–12 mm).', how: ['Cut into flat slabs, then sticks, then across into cubes.', 'Keep the size even so it cooks evenly.'], done: 'Cubes about the same size.' },
    julienne: { name: 'Julienne', pic: 'knife', w: ['julienne', 'matchsticks', 'matchstick'], what: 'Cut into thin sticks, like matchsticks.', how: ['Cut thin slices, stack them, then cut into thin strips.'], done: 'Even, thin sticks.' },
    score: { name: 'Score', pic: 'knife', w: ['score', 'scored', 'slash the top'], what: 'Make shallow cuts on the surface.', how: ['Bread: one quick, confident slash about ¼ inch (6 mm) deep with a sharp blade.', 'Meat skin or fat: cut through the fat, not into the meat.'], done: 'Clean, shallow cuts.' },
    toast: { name: 'Toast nuts or spices', pic: 'pan', w: ['toast', 'toasted', 'toasting'], what: 'Heat in a dry pan until fragrant and lightly coloured.', how: ['Medium heat, shaking the pan often.', 'Tip them out as soon as they smell good; they burn fast.'], done: 'Fragrant and a shade darker.' },
    sift: { name: 'Sift', pic: 'bowl', w: ['sift', 'sifted'], what: 'Shake dry things through a sieve to break up lumps.', how: ['Tap the side of a fine sieve over the bowl.'], done: 'Fine and lump-free.' },
    season: { name: 'Season to taste', pic: 'board', w: ['season to taste', 'taste and season', 'adjust the seasoning', 'taste for seasoning'], what: 'Taste, then add salt (and pepper or acid) until it tastes right.', how: ['Add a little salt at a time and taste again.', 'Flat? It may need acid (lemon, vinegar) instead of salt.'], done: 'It tastes bright and full, not flat.' }
  };

  // ---------- swaps ----------
  // For when you're out of something. k: words that find the ingredient. s: [what to use, how].
  D.swaps = [
    { k: ['buttermilk'], s: [['Milk + lemon juice', '1 cup milk with 1 tbsp lemon juice or white vinegar; wait 5 minutes.'], ['Yogurt + milk', '¾ cup plain yogurt thinned with ¼ cup milk.']] },
    { k: ['egg'], not: ['egg yolk', 'egg white', 'eggplant'], s: [['Flax egg', '1 tbsp ground flaxseed + 3 tbsp water per egg; rest 5 minutes. For baking.'], ['Applesauce', '¼ cup per egg, in sweet bakes. A bit denser.'], ['Mashed banana', '¼ cup per egg, in sweet bakes. Tastes of banana.']] },
    { k: ['sour cream'], s: [['Greek yogurt', 'The same amount.'], ['Crème fraîche', 'The same amount; richer.']] },
    { k: ['heavy cream', 'double cream', 'whipping cream'], s: [['Milk + butter', '¾ cup milk + ¼ cup melted butter for 1 cup. Won\'t whip.'], ['Coconut cream', 'The same amount. Dairy-free; tastes of coconut.']] },
    { k: ['milk'], not: ['buttermilk', 'coconut milk', 'evaporated milk', 'condensed milk'], s: [['Oat or soy milk', 'The same amount.'], ['Water + butter', '1 cup water + 1½ tsp butter, in baking.']] },
    { k: ['butter'], not: ['peanut butter', 'almond butter', 'butter bean', 'buttermilk'], s: [['Oil', '¾ the amount of a neutral oil. Baking turns out denser.'], ['Coconut oil', 'The same amount, solid for creaming.']] },
    { k: ['brown sugar'], s: [['White sugar + molasses', '1 cup sugar + 1 tbsp molasses (2 tbsp for dark).'], ['White sugar', 'The same amount; less moist and caramel-like.']] },
    { k: ['granulated sugar', 'white sugar', 'caster sugar'], s: [['Honey', '¾ cup per cup of sugar; cut the liquid by 3 tbsp and the oven by 25°F (15°C).']] },
    { k: ['powdered sugar', 'icing sugar', "confectioners' sugar"], s: [['Blended sugar + cornstarch', 'Blend 1 cup sugar with 1 tbsp cornstarch until fine.']] },
    { k: ['honey'], s: [['Maple syrup', 'The same amount.'], ['Golden syrup', 'The same amount.']] },
    { k: ['baking powder'], s: [['Baking soda + cream of tartar', '¼ tsp baking soda + ½ tsp cream of tartar for 1 tsp.']] },
    { k: ['baking soda'], s: [['Baking powder', '3 tsp baking powder for 1 tsp soda. Taste can change.']] },
    { k: ['self-raising flour', 'self-rising flour'], s: [['Plain flour + baking powder + salt', '1 cup flour + 1½ tsp baking powder + ¼ tsp salt.']] },
    { k: ['cake flour'], s: [['Plain flour + cornstarch', '1 cup minus 2 tbsp flour, plus 2 tbsp cornstarch; sift.']] },
    { k: ['bread flour'], s: [['All-purpose flour', 'The same amount; a little less chewy.']] },
    { k: ['cornstarch', 'cornflour'], s: [['Flour', '2 tbsp flour for 1 tbsp cornstarch, for thickening.']] },
    { k: ['instant yeast'], s: [['Active dry yeast', '1¼× as much; bloom it in the warm water first.']] },
    { k: ['active dry yeast'], s: [['Instant yeast', '¾ as much; mix straight into the flour.']] },
    { k: ['chicken stock', 'chicken broth', 'vegetable stock', 'vegetable broth', 'beef stock', 'beef broth', 'stock', 'broth'], s: [['Water + bouillon', '1 cube or 1 tsp paste per cup of water.'], ['Water + soy sauce + butter', '1 cup water, 1 tsp soy sauce, 1 tsp butter. In a pinch.']] },
    { k: ['white wine'], not: ['white wine vinegar'], s: [['Stock + vinegar', 'The same amount of stock + 1 tsp white wine vinegar per cup.']] },
    { k: ['red wine'], not: ['red wine vinegar'], s: [['Stock + red wine vinegar', 'The same amount of stock + 1 tbsp red wine vinegar per cup.']] },
    { k: ['lemon juice'], s: [['Lime juice', 'The same amount.'], ['White wine vinegar', 'Half the amount.']] },
    { k: ['lime juice'], s: [['Lemon juice', 'The same amount.']] },
    { k: ['fresh herb', 'parsley', 'basil', 'thyme', 'rosemary', 'oregano', 'dill', 'cilantro', 'sage', 'mint'], s: [['Dried herbs', '1 tsp dried for 1 tbsp fresh. Add early, not at the end.']] },
    { k: ['shallot'], s: [['Onion + a little garlic', 'Same amount of mild onion, plus a pinch of garlic.']] },
    { k: ['garlic clove', 'garlic'], s: [['Garlic powder', '⅛ tsp for each clove.']] },
    { k: ['onion'], not: ['green onion', 'spring onion', 'onion powder'], s: [['Onion powder', '1 tbsp for a medium onion. Flavour only, no texture.'], ['Shallots', '3–4 shallots for a medium onion.']] },
    { k: ['fresh ginger', 'ginger'], s: [['Ground ginger', '¼ tsp for 1 tbsp fresh.']] },
    { k: ['pecorino', 'pecorino romano'], s: [['Parmesan', 'The same amount; milder and less salty.']] },
    { k: ['parmesan', 'parmigiano-reggiano'], s: [['Pecorino', 'The same amount; saltier.'], ['Grana Padano', 'The same amount.']] },
    { k: ['guanciale'], s: [['Pancetta', 'The same amount.'], ['Thick bacon', 'The same amount; smoky.']] },
    { k: ['pancetta'], s: [['Bacon', 'The same amount; smoky.']] },
    { k: ['panko', 'breadcrumb'], s: [['Crushed crackers', 'The same amount.'], ['Crushed cornflakes', 'The same amount; extra crunch.']] },
    { k: ['kosher salt'], s: [['Table salt', 'Half the amount: it is much saltier by the spoon.']] },
    { k: ['table salt', 'fine salt'], s: [['Kosher salt', 'About twice the amount (Diamond Crystal) or 1½× (Morton).']] },
    { k: ['vegetable oil', 'canola oil', 'neutral oil'], s: [['Sunflower or grapeseed oil', 'The same amount.'], ['Light olive oil', 'The same amount.']] },
    { k: ['olive oil'], s: [['Vegetable oil', 'The same amount; less flavour.']] },
    { k: ['mayonnaise'], s: [['Greek yogurt', 'The same amount; tangier and lighter.']] },
    { k: ['tomato paste'], s: [['Ketchup', 'The same amount; sweeter.'], ['Passata, reduced', '3 tbsp cooked down for 1 tbsp.']] },
    { k: ['canned tomato', 'crushed tomato', 'tomato'], not: ['tomato paste', 'cherry tomato', 'heirloom tomato'], s: [['Fresh tomatoes', 'About 1½ lb (700 g) chopped for a 28 oz can; cook longer.']] },
    { k: ['cannellini bean', 'white bean'], s: [['Great Northern or navy beans', 'The same amount.'], ['Chickpeas', 'The same amount; firmer.']] },
    { k: ['kale'], s: [['Spinach', 'The same amount; add at the very end.'], ['Chard', 'The same amount.']] },
    { k: ['arugula'], s: [['Watercress', 'The same amount.'], ['Baby spinach', 'The same amount; milder.']] },
    { k: ['vanilla extract'], s: [['Maple syrup', 'The same amount.'], ['Leave it out', 'Fine in most bakes.']] },
    { k: ['chocolate chip'], s: [['Chopped chocolate bar', 'The same weight; melts into pools.']] },
    { k: ['feta'], s: [['Goat cheese', 'The same amount.'], ['Ricotta salata', 'The same amount.']] },
    { k: ['cayenne'], s: [['Red pepper flakes', 'The same amount, or a little less.'], ['Hot sauce', 'A few drops.']] },
    { k: ['smoked paprika'], s: [['Sweet paprika + a pinch of cumin', 'The same amount.']] }
  ];

  // ---------- pans ----------
  // a: the area of the bottom in square inches. d: about how deep, in inches. For pans with no flat area (bundt) use v cups.
  D.pans = [
    { id: 'r8', name: '8 inch round', a: 50.3, d: 2 }, { id: 'r9', name: '9 inch round', a: 63.6, d: 2 }, { id: 'r10', name: '10 inch round', a: 78.5, d: 2 },
    { id: 's8', name: '8 inch square', a: 64, d: 2 }, { id: 's9', name: '9 inch square', a: 81, d: 2 },
    { id: 'p11', name: '11 × 7 inch', a: 77, d: 2 }, { id: 'p13', name: '9 × 13 inch', a: 117, d: 2 },
    { id: 'l9', name: '9 × 5 inch loaf', a: 45, d: 3 }, { id: 'l8', name: '8½ × 4½ inch loaf', a: 38, d: 2.75 },
    { id: 'sp9', name: '9 inch springform', a: 63.6, d: 3 }, { id: 'sp10', name: '10 inch springform', a: 78.5, d: 3 },
    { id: 'pie9', name: '9 inch pie plate', a: 52, d: 1.5 }, { id: 'q', name: 'Quarter sheet (13 × 9)', a: 117, d: 1 },
    { id: 'h', name: 'Half sheet (18 × 13)', a: 234, d: 1 }, { id: 'k10', name: '10 inch skillet', a: 63.6, d: 2 }, { id: 'k12', name: '12 inch skillet', a: 95, d: 2 },
    { id: 'm12', name: '12-cup muffin tin', a: 50, d: 1.25 }
  ];
  D.gas = [[225, 110, '¼'], [250, 120, '½'], [275, 140, '1'], [300, 150, '2'], [325, 165, '3'], [350, 180, '4'], [375, 190, '5'], [400, 200, '6'], [425, 220, '7'], [450, 230, '8'], [475, 245, '9']];

  // ---------- done temperatures ----------
  // w: words in an ingredient or step. f: the temperature in °F. note: what to know.
  D.done = [
    { name: 'Chicken and turkey', w: ['chicken', 'turkey', 'duck'], f: 165, note: 'In the thickest part, not touching bone. Thighs are nicer at 175–185°F (80–85°C).' },
    { name: 'Ground meat', w: ['ground beef', 'ground pork', 'mince', 'minced beef', 'burger', 'meatball', 'sausage'], f: 160, note: 'Ground poultry: 165°F (74°C).' },
    { name: 'Pork', w: ['pork', 'tenderloin', 'ham'], f: 145, note: 'Then rest 3 minutes. Slightly pink is safe.' },
    { name: 'Beef and lamb, medium-rare', w: ['steak', 'beef', 'lamb', 'ribeye', 'sirloin'], f: 130, note: 'Rare 120–125°F, medium 140°F, well done 160°F. Food-safety advice is 145°F plus a 3-minute rest.' },
    { name: 'Fish', w: ['fish', 'cod', 'halibut', 'tilapia', 'trout', 'snapper'], f: 145, note: 'Or until it flakes and is opaque. Salmon is often taken off at 125°F for a silky middle.' },
    { name: 'Salmon', w: ['salmon'], f: 125, note: 'Silky. 145°F (63°C) is the food-safety number, firmer.' },
    { name: 'Egg dishes', w: ['frittata', 'quiche', 'strata', 'custard'], f: 160, note: 'Custards for ice cream: 170–175°F (77–80°C), coats a spoon.' },
    { name: 'Lean bread', w: ['bread flour', 'boule', 'loaf', 'baguette'], f: 205, note: '200–210°F (93–99°C). Also sounds hollow when tapped underneath.' },
    { name: 'Rich bread (butter, eggs)', w: ['brioche', 'challah', 'enriched'], f: 190, note: '190°F (88°C).' },
    { name: 'Reheated leftovers', w: ['leftover', 'reheat'], f: 165, note: 'Hot all the way through.' }
  ];
  D.sugar = [['Soft ball (fudge)', 235, 240], ['Firm ball (caramels)', 245, 250], ['Hard ball (nougat)', 250, 265], ['Soft crack (toffee)', 270, 290], ['Hard crack (brittle)', 300, 310], ['Caramel', 320, 350]];
  D.fry = [['Deep frying', 350, 375], ['Shallow frying', 325, 350]];
  // Words in a step that say "cook until done".
  D.doneWords = ['until cooked through', 'cooked through', 'until done', 'thermometer', 'internal temperature', 'until the thickest', 'reads', 'until no longer pink', 'juices run clear', 'until it flakes', 'golden brown and', 'hollow when'];

  // ---------- leftovers ----------
  // How many days cooked food keeps in the fridge, by words in the recipe's title or tags. The first match wins.
  D.keep = [
    [['fish', 'salmon', 'shrimp', 'seafood', 'tuna'], 2], [['salad'], 2], [['rice', 'risotto'], 4], [['soup', 'stew', 'chili', 'broth', 'braise'], 4],
    [['chicken', 'turkey', 'pork', 'beef', 'lamb', 'meat', 'milanese'], 4], [['pasta', 'spaghetti', 'noodle', 'lasagna', 'carbonara'], 4],
    [['egg', 'shakshuka', 'frittata', 'quiche'], 3], [['bread', 'boule', 'loaf'], 3], [['cookie', 'cake', 'brownie', 'bar', 'muffin'], 6]
  ];
  D.keepDefault = 4;
  D.keepFreezer = 90;

  // ---------- what one weighs ----------
  // Grams for one of a counted thing, by name. Used for nutrition, prices and baker's percentages.
  D.each = {
    'egg': 50, 'egg yolk': 17, 'egg white': 33, 'onion': 150, 'red onion': 150, 'shallot': 30, 'green onion': 15, 'scallion': 15, 'garlic clove': 5, 'garlic': 5,
    'lemon': 100, 'lime': 65, 'orange': 180, 'carrot': 60, 'celery stalk': 40, 'celery': 40, 'potato': 210, 'sweet potato': 200, 'tomato': 120, 'heirloom tomato': 180,
    'cherry tomato': 15, 'bell pepper': 150, 'red bell pepper': 150, 'jalapeño': 15, 'jalapeno': 15, 'zucchini': 200, 'cucumber': 300, 'eggplant': 450, 'avocado': 150,
    'apple': 180, 'banana': 120, 'pear': 180, 'peach': 150, 'mushroom': 18, 'chicken thigh': 120, 'chicken breast': 200, 'chicken drumstick': 100, 'chicken wing': 45,
    'pork chop': 200, 'sausage': 75, 'bacon': 12, 'shrimp': 15, 'salmon fillet': 170, 'fillet': 150, 'tortilla': 45, 'pita': 60, 'bun': 60, 'bread': 30, 'crusty bread': 60,
    'parmesan rind': 0, 'bay leaf': 0, 'basil leaf': 0.5, 'leaf': 0.5
  };
  // Grams for one of a counting unit, when the food itself isn't in D.each.
  D.eachUnit = { clove: 5, can: 400, tin: 400, jar: 400, bunch: 150, sprig: 1, pinch: 0.4, dash: 0.6, slice: 30, piece: 50, head: 500, stalk: 40, rib: 40,
    handful: 25, package: 300, packet: 10, pkg: 300, box: 450, bag: 300, stick: 113, sheet: 250, fillet: 150, leaf: 0.5, knob: 15, splash: 10, bottle: 750,
    drop: 0.05, scoop: 60, strip: 12, wedge: 30, ear: 100, bulb: 50, loaf: 500 };
  // For a "bunch" of these, use this instead.
  D.bunch = { kale: 200, parsley: 60, cilantro: 60, basil: 40, mint: 30, dill: 30, spinach: 300, 'green onion': 100, scallion: 100, chard: 300, asparagus: 450 };

  // ---------- nutrition ----------
  // Per 100 g: [kcal, protein g, fat g, carbs g, fibre g, sodium mg]. Rough, general values.
  D.food = {
    'all-purpose flour': [364, 10, 1, 76, 2.7, 2], 'bread flour': [361, 12, 1.7, 73, 2.4, 2], 'whole wheat flour': [340, 13, 2.5, 72, 11, 2], 'flour': [364, 10, 1, 76, 2.7, 2],
    'cornstarch': [381, 0.3, 0.1, 91, 0.9, 9], 'sugar': [387, 0, 0, 100, 0, 1], 'brown sugar': [380, 0.1, 0, 98, 0, 28], 'powdered sugar': [389, 0, 0, 100, 0, 2],
    'honey': [304, 0.3, 0, 82, 0.2, 4], 'maple syrup': [260, 0, 0.1, 67, 0, 12], 'molasses': [290, 0, 0.1, 75, 0, 37],
    'butter': [717, 0.9, 81, 0.1, 0, 11], 'salted butter': [717, 0.9, 81, 0.1, 0, 640], 'olive oil': [884, 0, 100, 0, 0, 2], 'oil': [884, 0, 100, 0, 0, 0],
    'milk': [61, 3.2, 3.3, 4.8, 0, 43], 'buttermilk': [40, 3.3, 0.9, 4.8, 0, 105], 'heavy cream': [340, 2.8, 36, 2.7, 0, 27], 'cream': [340, 2.8, 36, 2.7, 0, 27],
    'sour cream': [198, 2.4, 19, 4.6, 0, 31], 'yogurt': [61, 3.5, 3.3, 4.7, 0, 46], 'greek yogurt': [97, 9, 5, 3.9, 0, 35], 'cream cheese': [342, 6, 34, 4, 0, 321],
    'parmesan': [431, 38, 29, 4, 0, 1529], 'pecorino': [387, 32, 27, 3.6, 0, 1800], 'cheddar': [403, 25, 33, 1.3, 0, 621], 'mozzarella': [280, 28, 17, 3, 0, 627],
    'feta': [264, 14, 21, 4, 0, 1116], 'ricotta': [174, 11, 13, 3, 0, 84], 'cheese': [380, 25, 30, 2, 0, 700],
    'egg': [143, 12.6, 9.5, 0.7, 0, 142], 'egg yolk': [322, 16, 27, 3.6, 0, 48], 'egg white': [52, 11, 0.2, 0.7, 0, 166],
    'chicken thigh': [180, 19, 11, 0, 0, 84], 'chicken breast': [120, 22.5, 2.6, 0, 0, 45], 'chicken': [170, 20, 10, 0, 0, 75], 'turkey': [150, 21, 7, 0, 0, 60],
    'ground beef': [254, 17, 20, 0, 0, 66], 'beef': [220, 26, 13, 0, 0, 60], 'steak': [220, 26, 13, 0, 0, 55], 'pork chop': [200, 21, 12, 0, 0, 55], 'pork': [240, 18, 18, 0, 0, 60],
    'bacon': [541, 37, 42, 1.4, 0, 1717], 'guanciale': [655, 9, 69, 0, 0, 1100], 'pancetta': [458, 14, 44, 0, 0, 1400], 'sausage': [300, 14, 26, 2, 0, 800], 'ham': [145, 21, 6, 1.5, 0, 1200],
    'lamb': [282, 17, 23, 0, 0, 59], 'salmon': [208, 20, 13, 0, 0, 59], 'cod': [82, 18, 0.7, 0, 0, 54], 'fish': [120, 20, 4, 0, 0, 60], 'shrimp': [85, 20, 0.5, 0, 0, 119], 'tuna': [130, 28, 1, 0, 0, 50],
    'tofu': [76, 8, 4.8, 1.9, 0.3, 7],
    'spaghetti': [371, 13, 1.5, 75, 3.2, 6], 'pasta': [371, 13, 1.5, 75, 3.2, 6], 'noodle': [371, 13, 1.5, 75, 3, 10], 'rice': [365, 7, 0.7, 80, 1.3, 5], 'quinoa': [368, 14, 6, 64, 7, 5],
    'oats': [389, 17, 7, 66, 11, 2], 'rolled oats': [389, 17, 7, 66, 11, 2], 'couscous': [376, 13, 0.6, 77, 5, 10], 'lentil': [352, 25, 1, 63, 11, 6],
    'bread': [265, 9, 3.2, 49, 2.7, 491], 'crusty bread': [270, 9, 2, 52, 2.5, 500], 'tortilla': [312, 8, 8, 52, 3.5, 600], 'panko': [395, 13, 5, 74, 4, 600], 'breadcrumb': [395, 13, 5, 72, 4, 700],
    'cannellini bean': [91, 6, 0.4, 16, 5, 300], 'bean': [100, 7, 0.5, 18, 6, 300], 'chickpea': [139, 7, 2.6, 22, 6, 250], 'black bean': [91, 6, 0.3, 16, 7, 300],
    'onion': [40, 1.1, 0.1, 9.3, 1.7, 4], 'shallot': [72, 2.5, 0.1, 17, 3.2, 12], 'garlic': [149, 6.4, 0.5, 33, 2.1, 17], 'garlic clove': [149, 6.4, 0.5, 33, 2.1, 17],
    'carrot': [41, 0.9, 0.2, 10, 2.8, 69], 'celery': [16, 0.7, 0.2, 3, 1.6, 80], 'tomato': [18, 0.9, 0.2, 3.9, 1.2, 5], 'canned tomato': [32, 1.6, 0.3, 7, 1.9, 140],
    'tomato paste': [82, 4.3, 0.5, 19, 4.1, 59], 'bell pepper': [26, 1, 0.3, 6, 2.1, 4], 'potato': [77, 2, 0.1, 17, 2.2, 6], 'sweet potato': [86, 1.6, 0.1, 20, 3, 55],
    'zucchini': [17, 1.2, 0.3, 3.1, 1, 8], 'mushroom': [22, 3.1, 0.3, 3.3, 1, 5], 'spinach': [23, 2.9, 0.4, 3.6, 2.2, 79], 'kale': [49, 4.3, 0.9, 8.8, 3.6, 38],
    'arugula': [25, 2.6, 0.7, 3.7, 1.6, 27], 'lettuce': [15, 1.4, 0.2, 2.9, 1.3, 28], 'broccoli': [34, 2.8, 0.4, 7, 2.6, 33], 'cucumber': [15, 0.7, 0.1, 3.6, 0.5, 2],
    'eggplant': [25, 1, 0.2, 6, 3, 2], 'corn': [86, 3.3, 1.4, 19, 2, 15], 'pea': [81, 5.4, 0.4, 14, 5, 5], 'avocado': [160, 2, 15, 8.5, 6.7, 7],
    'lemon': [29, 1.1, 0.3, 9.3, 2.8, 2], 'lemon juice': [22, 0.4, 0.2, 6.9, 0.3, 1], 'lime': [30, 0.7, 0.2, 10.5, 2.8, 2], 'lime juice': [25, 0.4, 0.1, 8.4, 0.4, 2],
    'apple': [52, 0.3, 0.2, 14, 2.4, 1], 'banana': [89, 1.1, 0.3, 23, 2.6, 1], 'berry': [50, 0.7, 0.3, 12, 2.4, 1], 'orange': [47, 0.9, 0.1, 12, 2.4, 0],
    'raisin': [299, 3.1, 0.5, 79, 3.7, 11], 'chocolate chip': [480, 4.2, 24, 64, 6, 10], 'chocolate': [546, 4.9, 31, 61, 7, 24], 'cocoa powder': [228, 20, 14, 58, 37, 21],
    'almond': [579, 21, 50, 22, 12.5, 1], 'walnut': [654, 15, 65, 14, 6.7, 2], 'pecan': [691, 9, 72, 14, 9.6, 0], 'pine nut': [673, 14, 68, 13, 3.7, 2], 'nut': [600, 18, 54, 18, 8, 3],
    'peanut butter': [588, 25, 50, 20, 6, 459], 'coconut milk': [197, 2, 21, 2.8, 0, 13], 'shredded coconut': [660, 7, 65, 24, 16, 37],
    'parsley': [36, 3, 0.8, 6.3, 3.3, 56], 'basil': [23, 3.2, 0.6, 2.7, 1.6, 4], 'cilantro': [23, 2.1, 0.5, 3.7, 2.8, 46], 'thyme': [101, 5.6, 1.7, 24, 14, 9], 'rosemary': [131, 3.3, 5.9, 21, 14, 26],
    'chicken stock': [6, 0.6, 0.2, 0.4, 0, 343], 'vegetable stock': [5, 0.2, 0.1, 1, 0, 300], 'beef stock': [7, 1.1, 0.2, 0.1, 0, 372], 'stock': [6, 0.5, 0.2, 0.5, 0, 340], 'broth': [6, 0.5, 0.2, 0.5, 0, 340],
    'wine': [83, 0.1, 0, 2.6, 0, 5], 'vinegar': [18, 0, 0, 0.04, 0, 2], 'soy sauce': [53, 8, 0.6, 4.9, 0.8, 5493], 'mayonnaise': [680, 1, 75, 0.6, 0, 635], 'ketchup': [101, 1, 0.1, 27, 0.3, 907],
    'mustard': [66, 4.4, 4, 5.8, 3.3, 1135], 'water': [0, 0, 0, 0, 0, 0], 'salt': [0, 0, 0, 0, 0, 38758], 'kosher salt': [0, 0, 0, 0, 0, 38758], 'sea salt': [0, 0, 0, 0, 0, 38758],
    'black pepper': [251, 10, 3.3, 64, 25, 20], 'pepper': [251, 10, 3.3, 64, 25, 20], 'red pepper flake': [318, 12, 17, 57, 27, 30], 'cayenne': [318, 12, 17, 57, 27, 30],
    'paprika': [282, 14, 13, 54, 35, 68], 'smoked paprika': [282, 14, 13, 54, 35, 68], 'cumin': [375, 18, 22, 44, 11, 168], 'cinnamon': [247, 4, 1.2, 81, 53, 10],
    'vanilla extract': [288, 0.1, 0.1, 13, 0, 9], 'baking soda': [0, 0, 0, 0, 0, 27360], 'baking powder': [53, 0, 0, 28, 0.2, 10600], 'yeast': [325, 40, 7.6, 41, 27, 51]
  };
  // Lines with these words in their note are only partly eaten, or not at all.
  D.notEaten = [['for frying', 0.15], ['for deep frying', 0.1], ['for serving', 0.5], ['to serve', 0.5], ['for dusting', 0.3], ['for greasing', 0], ['rind', 0]];
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
