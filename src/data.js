// Hearth & Mise: fixed data. Units, weights per cup, aisles, allergens, words for "what it feels like" search,
// and the sample recipes a new kitchen starts with. Nothing here changes while the app runs.
(function (HM) {
  'use strict';
  var D = HM.D = {};

  // Measuring units. t: v = volume (base: teaspoons), w = weight (base: grams). f = how many base units in one.
  // n = the words people write for it (lower case, matched longest first). s = how it is shown. tight = no space before it.
  D.units = {
    tsp: { t: 'v', f: 1, s: 'tsp', n: ['teaspoons', 'teaspoon', 'tsps', 'tsp.', 'tsp'] },
    tbsp: { t: 'v', f: 3, s: 'tbsp', n: ['tablespoons', 'tablespoon', 'tbsps', 'tbsp.', 'tbsp', 'tbs.', 'tbs', 'tbl'] },
    cup: { t: 'v', f: 48, s: 'cup', p: 'cups', n: ['cups', 'cup', 'c.'] },
    floz: { t: 'v', f: 6, s: 'fl oz', n: ['fluid ounces', 'fluid ounce', 'fl. oz.', 'fl oz', 'fl.oz.', 'floz'] },
    pint: { t: 'v', f: 96, s: 'pint', p: 'pints', n: ['pints', 'pint', 'pt.', 'pt'] },
    quart: { t: 'v', f: 192, s: 'quart', p: 'quarts', n: ['quarts', 'quart', 'qt.', 'qt'] },
    gallon: { t: 'v', f: 768, s: 'gallon', p: 'gallons', n: ['gallons', 'gallon', 'gal'] },
    ml: { t: 'v', f: 0.2028841, s: 'ml', tight: 1, n: ['milliliters', 'millilitres', 'milliliter', 'millilitre', 'ml.', 'ml'] },
    dl: { t: 'v', f: 20.28841, s: 'dl', tight: 1, n: ['deciliters', 'decilitres', 'dl'] },
    l: { t: 'v', f: 202.8841, s: 'l', tight: 1, n: ['liters', 'litres', 'liter', 'litre', 'l'] },
    g: { t: 'w', f: 1, s: 'g', tight: 1, n: ['grams', 'gram', 'grammes', 'gr.', 'g.', 'g'] },
    kg: { t: 'w', f: 1000, s: 'kg', tight: 1, n: ['kilograms', 'kilogram', 'kilos', 'kilo', 'kg'] },
    oz: { t: 'w', f: 28.349523, s: 'oz', n: ['ounces', 'ounce', 'oz.', 'oz'] },
    lb: { t: 'w', f: 453.59237, s: 'lb', n: ['pounds', 'pound', 'lbs.', 'lbs', 'lb.', 'lb'] }
  };

  // Count words that work like a unit ("3 cloves garlic", "1 can tomatoes"). Singular first, then plural.
  D.counts = [
    ['clove', 'cloves'], ['can', 'cans'], ['tin', 'tins'], ['jar', 'jars'], ['bunch', 'bunches'], ['sprig', 'sprigs'],
    ['pinch', 'pinches'], ['dash', 'dashes'], ['slice', 'slices'], ['piece', 'pieces'], ['head', 'heads'],
    ['stalk', 'stalks'], ['rib', 'ribs'], ['handful', 'handfuls'], ['package', 'packages'], ['packet', 'packets'],
    ['pkg', 'pkgs'], ['box', 'boxes'], ['bag', 'bags'], ['stick', 'sticks'], ['sheet', 'sheets'], ['fillet', 'fillets'],
    ['leaf', 'leaves'], ['knob', 'knobs'], ['splash', 'splashes'], ['bottle', 'bottles'], ['drop', 'drops'],
    ['scoop', 'scoops'], ['strip', 'strips'], ['wedge', 'wedges'], ['ear', 'ears'], ['bulb', 'bulbs'], ['loaf', 'loaves']
  ];
  D.sizes = ['extra-large', 'extra large', 'large', 'medium', 'small', 'big', 'heaping', 'heaped', 'level', 'scant', 'generous', 'rounded'];

  // Words in front of a food that don't change what you buy (used to match the same food across recipes).
  D.fluff = ['fresh', 'freshly', 'large', 'medium', 'small', 'extra-large', 'big', 'ripe', 'good', 'quality', 'organic',
    'finely', 'coarsely', 'roughly', 'thinly', 'chopped', 'minced', 'diced', 'sliced', 'grated', 'shredded', 'crushed',
    'packed', 'softened', 'melted', 'cold', 'warm', 'room-temperature', 'boneless', 'skinless', 'bone-in', 'skin-on',
    'plus', 'more', 'about', 'heaping', 'level', 'scant', 'divided', 'whole', 'peeled', 'trimmed', 'drained', 'rinsed'];

  // Grams in one US cup. Matched by the longest name found in the ingredient.
  D.density = {
    'all-purpose flour': 120, 'plain flour': 120, 'bread flour': 127, 'whole wheat flour': 120, 'cake flour': 114,
    'self-raising flour': 120, 'self-rising flour': 120, 'almond flour': 96, 'rye flour': 102, 'flour': 120,
    'granulated sugar': 200, 'caster sugar': 200, 'white sugar': 200, 'brown sugar': 213, 'light brown sugar': 213,
    'dark brown sugar': 213, 'powdered sugar': 120, 'icing sugar': 120, "confectioners' sugar": 120, 'sugar': 200,
    'honey': 340, 'maple syrup': 322, 'molasses': 337, 'corn syrup': 328, 'golden syrup': 340,
    'butter': 227, 'unsalted butter': 227, 'salted butter': 227, 'peanut butter': 270,
    'cocoa powder': 85, 'cocoa': 85, 'chocolate chips': 170, 'chocolate': 170,
    'rolled oats': 90, 'oats': 90, 'rice': 185, 'arborio rice': 200, 'quinoa': 170, 'lentils': 192, 'couscous': 173,
    'cornmeal': 138, 'polenta': 160, 'cornstarch': 128, 'cornflour': 128,
    'baking powder': 192, 'baking soda': 288, 'bicarbonate of soda': 288, 'instant yeast': 150, 'active dry yeast': 150, 'yeast': 150,
    'kosher salt': 135, 'sea salt': 230, 'table salt': 288, 'salt': 288,
    'grated parmesan': 100, 'parmesan': 100, 'parmigiano-reggiano': 100, 'pecorino romano': 100, 'pecorino': 100,
    'shredded cheese': 113, 'cheddar': 113, 'mozzarella': 113, 'feta': 150, 'ricotta': 246,
    'panko': 60, 'panko breadcrumbs': 60, 'breadcrumbs': 108, 'bread crumbs': 108,
    'almonds': 143, 'walnuts': 120, 'pecans': 109, 'pine nuts': 135, 'nuts': 130, 'raisins': 150, 'shredded coconut': 85,
    'yogurt': 245, 'greek yogurt': 245, 'sour cream': 230, 'cream cheese': 232, 'mayonnaise': 220,
    'chopped tomatoes': 180, 'onion': 160, 'peas': 145, 'corn': 154, 'spinach': 30, 'kale': 67, 'arugula': 20, 'basil': 24,
    'parsley': 60, 'cilantro': 16, 'blueberries': 148, 'strawberries': 152
  };
  // Liquids are shown in milliliters in metric, even when a weight is known.
  D.liquids = ['water', 'milk', 'buttermilk', 'cream', 'stock', 'broth', 'wine', 'vinegar', 'juice', 'oil', 'sauce',
    'beer', 'coffee', 'tea', 'brandy', 'rum', 'vodka', 'extract', 'coconut milk', 'liqueur', 'syrup'];

  // Grocery aisles, in a shop's usual order. Each lists words that send a food there (checked in this order:
  // spices first, so "ground ginger" isn't produce).
  D.aisles = ['Produce', 'Meat & Fish', 'Dairy & Eggs', 'Bakery', 'Pantry', 'Spices', 'Frozen', 'Drinks', 'Other'];
  D.aisleWords = [
    ['Frozen', ['frozen', 'ice cream']],
    ['Spices', ['dried ', 'ground ', 'powder', 'flakes', 'black pepper', 'white pepper', 'peppercorn', 'cumin', 'paprika',
      'cinnamon', 'nutmeg', 'oregano', 'bay leaf', 'bay leaves', 'coriander seed', 'turmeric', 'cayenne', "za'atar", 'sumac',
      'cardamom', 'clove', 'allspice', 'garam masala', 'curry', 'chili flakes', 'red pepper flakes', 'fennel seed', 'saffron',
      'star anise', 'vanilla bean', 'mustard seed', 'smoked paprika', 'salt', 'seasoning', 'spice']],
    ['Pantry', ['stock', 'broth', 'bouillon', 'flour', 'breadcrumb', 'panko', 'coconut milk', 'peanut butter', 'almond butter']],
    ['Dairy & Eggs', ['milk', 'butter', 'cream', 'cheese', 'parmesan', 'parmigiano', 'pecorino', 'mozzarella', 'feta', 'cheddar',
      'gruyère', 'gruyere', 'ricotta', 'yogurt', 'yoghurt', 'egg', 'crème fraîche', 'creme fraiche', 'mascarpone', 'ghee']],
    ['Meat & Fish', ['chicken', 'beef', 'pork', 'lamb', 'turkey', 'duck', 'sausage', 'bacon', 'guanciale', 'pancetta', 'ham',
      'prosciutto', 'chorizo', 'steak', 'mince', 'ground meat', 'veal', 'fish', 'salmon', 'cod', 'tuna steak', 'halibut', 'trout',
      'shrimp', 'prawn', 'scallop', 'mussel', 'clam', 'crab', 'lobster', 'pork chop', 'lamb chop', 'brisket', 'short rib']],
    ['Bakery', ['bread', 'baguette', 'loaf', 'roll', 'bun', 'tortilla', 'pita', 'naan', 'brioche', 'focaccia', 'croissant', 'bagel']],
    ['Drinks', ['wine', 'beer', 'sparkling', 'soda water', 'cider', 'brandy', 'rum', 'vodka', 'whiskey', 'bourbon', 'sake']],
    ['Pantry', ['flour', 'sugar', 'oil', 'vinegar', 'stock', 'broth', 'bouillon', 'pasta', 'spaghetti', 'rigatoni', 'penne', 'linguine',
      'fettuccine', 'noodle', 'macaroni', 'orzo', 'rice', 'quinoa', 'couscous', 'beans', 'chickpea', 'lentil', 'canned', 'can ',
      'crushed tomatoes', 'tomato paste', 'passata', 'honey', 'syrup', 'molasses', 'chocolate', 'cocoa', 'baking', 'yeast', 'oats',
      'almond', 'walnut', 'pecan', 'cashew', 'pistachio', 'hazelnut', 'peanut', 'pine nut', 'raisin', 'breadcrumb', 'panko',
      'mustard', 'soy sauce', 'fish sauce', 'worcestershire', 'hot sauce', 'sriracha', 'ketchup', 'mayonnaise', 'tahini',
      'vanilla', 'cornstarch', 'cornmeal', 'polenta', 'coconut milk', 'olives', 'capers', 'anchov', 'tuna', 'jam', 'peanut butter',
      'sesame', 'seeds', 'water']],
    ['Produce', ['onion', 'garlic', 'shallot', 'scallion', 'leek', 'lemon', 'lime', 'orange', 'apple', 'pear', 'banana', 'berries',
      'berry', 'grape', 'tomato', 'potato', 'carrot', 'celery', 'kale', 'spinach', 'lettuce', 'arugula', 'rocket', 'chard', 'cabbage',
      'broccoli', 'cauliflower', 'zucchini', 'courgette', 'squash', 'pumpkin', 'eggplant', 'aubergine', 'mushroom', 'pepper',
      'chili', 'chile', 'jalapeño', 'jalapeno', 'cucumber', 'avocado', 'corn', 'peas', 'beet', 'radish', 'fennel', 'asparagus',
      'ginger', 'thyme', 'rosemary', 'parsley', 'basil', 'cilantro', 'coriander', 'mint', 'dill', 'sage', 'chives', 'tarragon',
      'herb', 'greens', 'sprout', 'mango', 'peach', 'plum', 'cherry', 'melon']]
  ];

  // What's always in the cupboard unless you say otherwise. These are left off grocery lists.
  D.staples = ['salt', 'kosher salt', 'black pepper', 'olive oil', 'vegetable oil', 'water'];

  // Allergens and what gives them away. "not" lists words that cancel a match ("almond milk" is not dairy).
  D.allergens = [
    { id: 'gluten', name: 'Gluten', w: ['flour', 'bread', 'pasta', 'spaghetti', 'rigatoni', 'penne', 'linguine', 'fettuccine',
      'noodle', 'macaroni', 'orzo', 'couscous', 'barley', 'rye', 'breadcrumb', 'panko', 'soy sauce', 'beer', 'tortilla', 'pita',
      'baguette', 'brioche', 'croissant', 'farro', 'bulgur', 'semolina', 'cracker'],
      not: ['almond flour', 'rice flour', 'coconut flour', 'corn tortilla', 'gluten-free', 'rice noodle', 'chickpea flour', 'tamari'] },
    { id: 'dairy', name: 'Dairy', w: ['milk', 'butter', 'cream', 'cheese', 'parmesan', 'parmigiano', 'pecorino', 'mozzarella',
      'feta', 'cheddar', 'ricotta', 'yogurt', 'yoghurt', 'ghee', 'mascarpone', 'crème fraîche', 'creme fraiche', 'gruyère', 'gruyere'],
      not: ['coconut milk', 'almond milk', 'oat milk', 'soy milk', 'peanut butter', 'almond butter', 'cream of tartar', 'cocoa butter'] },
    { id: 'egg', name: 'Egg', w: ['egg', 'mayonnaise', 'aioli'], not: ['eggplant'] },
    { id: 'nuts', name: 'Tree nuts', w: ['almond', 'walnut', 'pecan', 'cashew', 'pistachio', 'hazelnut', 'macadamia', 'pine nut', 'brazil nut'] },
    { id: 'peanut', name: 'Peanuts', w: ['peanut'] },
    { id: 'fish', name: 'Fish', w: ['fish', 'salmon', 'cod', 'tuna', 'anchov', 'halibut', 'trout', 'sardine', 'mackerel', 'fish sauce', 'worcestershire'] },
    { id: 'shellfish', name: 'Shellfish', w: ['shrimp', 'prawn', 'crab', 'lobster', 'scallop', 'mussel', 'clam', 'oyster'] },
    { id: 'soy', name: 'Soy', w: ['soy', 'tofu', 'edamame', 'miso', 'tamari', 'tempeh'] },
    { id: 'sesame', name: 'Sesame', w: ['sesame', 'tahini'] }
  ];
  D.fodmap = ['garlic', 'onion', 'shallot', 'leek', 'honey', 'apple', 'pear', 'mango', 'cauliflower', 'mushroom', 'beans',
    'chickpea', 'lentil', 'wheat', 'flour', 'bread', 'pasta', 'spaghetti', 'milk', 'yogurt', 'ricotta', 'agave', 'asparagus'];
  D.meat = ['chicken', 'beef', 'pork', 'lamb', 'turkey', 'duck', 'sausage', 'bacon', 'guanciale', 'pancetta', 'ham', 'prosciutto',
    'chorizo', 'steak', 'veal', 'mince', 'gelatin', 'fish', 'salmon', 'cod', 'tuna', 'anchov', 'shrimp', 'prawn', 'crab',
    'lobster', 'scallop', 'mussel', 'clam', 'chicken stock', 'beef stock', 'fish sauce', 'lard', 'short rib', 'brisket'];
  D.animal = ['egg', 'milk', 'butter', 'cream', 'cheese', 'parmesan', 'pecorino', 'mozzarella', 'feta', 'yogurt', 'honey', 'ghee', 'ricotta'];

  // Tag groups offered when you edit a recipe and filter the library.
  D.courses = ['Breakfast', 'Lunch', 'Dinner', 'Side', 'Soup', 'Salad', 'Snack', 'Dessert', 'Baking', 'Drink', 'Sauce'];
  D.tagGroups = {
    Occasion: ['Weeknight', 'Weekend', 'Holiday', 'Make-ahead', 'Party', 'Picnic'],
    Technique: ['Braise', 'Roast', 'Sear', 'Bake', 'Grill', 'Fry', 'Simmer', 'Steam', 'No-cook'],
    Equipment: ['Cast iron', 'Dutch oven', 'Sheet pan', 'Stand mixer', 'Food processor', 'Blender', 'Slow cooker', 'Pressure cooker', 'Sous vide', 'Grill'],
    Season: ['Spring', 'Summer', 'Autumn', 'Winter']
  };
  // Equipment and techniques spotted in the steps.
  D.spot = [
    ['Cast iron', ['cast-iron', 'cast iron']], ['Dutch oven', ['dutch oven']], ['Sheet pan', ['sheet pan', 'baking sheet', 'sheet tray']],
    ['Stand mixer', ['stand mixer', 'paddle attachment', 'dough hook']], ['Food processor', ['food processor']],
    ['Blender', ['blender', 'blend until']], ['Slow cooker', ['slow cooker', 'crock']], ['Pressure cooker', ['pressure cooker', 'instant pot']],
    ['Sous vide', ['sous vide', 'water bath']], ['Braise', ['braise']], ['Roast', ['roast']], ['Sear', ['sear']], ['Bake', ['bake']],
    ['Grill', ['grill']], ['Fry', ['fry', 'frying']], ['Simmer', ['simmer']]
  ];

  // Words for "what it feels like" search. Each word also looks for these in titles, ingredients and steps.
  D.moods = {
    warming: ['soup', 'stew', 'braise', 'simmer', 'broth', 'chili', 'roast', 'bean', 'ginger', 'winter'],
    warm: ['soup', 'stew', 'braise', 'simmer', 'broth', 'roast'],
    cozy: ['soup', 'stew', 'braise', 'bake', 'bread', 'pasta', 'cheese', 'roast'],
    comforting: ['soup', 'stew', 'pasta', 'cheese', 'bake', 'bread', 'butter'],
    rich: ['butter', 'cream', 'cheese', 'pecorino', 'parmesan', 'egg yolk', 'guanciale', 'braise', 'brown butter'],
    hearty: ['bean', 'stew', 'potato', 'beef', 'pork', 'lentil', 'sausage'],
    fresh: ['lemon', 'lime', 'herb', 'basil', 'parsley', 'mint', 'cucumber', 'salad', 'tomato', 'arugula'],
    light: ['salad', 'lemon', 'herb', 'steam', 'fish', 'vegetable'],
    bright: ['lemon', 'lime', 'vinegar', 'herb', 'tomato'],
    crispy: ['crisp', 'fry', 'panko', 'breadcrumb', 'roast', 'sear'],
    crunchy: ['crisp', 'panko', 'nut', 'toast'],
    spicy: ['chili', 'cayenne', 'jalapeño', 'pepper flakes', 'harissa', 'paprika', 'sriracha', 'hot sauce'],
    sweet: ['sugar', 'chocolate', 'honey', 'maple', 'caramel', 'vanilla'],
    smoky: ['smoked', 'paprika', 'bacon', 'grill', 'char'],
    summer: ['tomato', 'basil', 'zucchini', 'corn', 'grill', 'peach', 'berry', 'cucumber'],
    winter: ['squash', 'kale', 'bean', 'stew', 'soup', 'roast', 'braise', 'rosemary'],
    autumn: ['squash', 'pumpkin', 'apple', 'sage', 'mushroom', 'roast'],
    broth: ['stock', 'broth', 'soup', 'simmer'],
    soup: ['soup', 'broth', 'stock']
  };

  // Number words that can start a line or a timer ("two eggs", "an hour").
  D.numWords = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, half: 0.5, dozen: 12 };
  D.fracs = { '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875,
    '⅕': 0.2, '⅖': 0.4, '⅗': 0.6, '⅘': 0.8, '⅙': 1 / 6, '⅚': 5 / 6 };

  D.slots = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Prep'];

  // Sample recipes, written for this app. Ingredients and steps are plain lines, read by the same parser you use
  // when you paste a recipe in. A line ending in ":" starts a group. art picks the drawn cover.
  D.samples = [
    {
      key: 'lemon-chicken', title: 'Pan-Roasted Lemon Chicken with Garlic & Thyme',
      summary: 'Crackling skin, a sticky lemon pan sauce and one skillet to wash.',
      prep: 15, cook: 30, serves: 4, course: 'Dinner', cuisine: 'French', tags: ['Weeknight', 'Cast iron', 'Sear', 'Roast'],
      art: 'skillet', rating: 5,
      ings: ['For the chicken:', '4 bone-in skin-on chicken thighs', '1 tsp kosher salt', '½ tsp black pepper', '2 tbsp olive oil',
        '4 garlic cloves, crushed', '1 lemon, sliced', '4 sprigs fresh thyme', 'For the pan sauce:', '½ cup chicken stock',
        '2 tbsp unsalted butter', '1 tbsp lemon juice'],
      steps: ['Heat the oven to 425°F (220°C). Pat the chicken thighs dry and season all over with the salt and pepper.',
        'Heat the olive oil in a large cast-iron skillet over medium-high heat until it shimmers.',
        'Sear the chicken skin-side down in the hot skillet for 8–10 minutes until deeply golden brown and crisp.',
        'Flip the thighs, then tuck the garlic, lemon slices and thyme in around them.',
        'Roast in the oven for 18–20 minutes, until the thickest piece reads 165°F (74°C).',
        'Move the chicken to a plate. Set the skillet over medium heat, pour in the stock and scrape up the browned bits. Simmer for 2 minutes, then swirl in the butter and lemon juice and spoon it over the chicken.']
    },
    {
      key: 'tomato-pasta', title: 'Heirloom Tomato Pasta',
      summary: 'Raw summer tomatoes, warm garlic oil and hot spaghetti. Barely cooking at all.',
      prep: 10, cook: 15, serves: 4, course: 'Dinner', cuisine: 'Italian', tags: ['Weeknight', 'Summer'], art: 'pasta', rating: 4,
      ings: ['12 oz spaghetti', '1½ lb ripe heirloom tomatoes, chopped', '1 tsp kosher salt', '3 tbsp olive oil',
        '3 garlic cloves, thinly sliced', '¼ tsp red pepper flakes', '½ cup grated parmesan', '1 handful fresh basil leaves'],
      steps: ['Toss the tomatoes with the salt in a large bowl and leave them to release their juices while you cook.',
        'Boil the spaghetti in well-salted water for 9–10 minutes, until just tender.',
        'Meanwhile warm the olive oil, garlic and red pepper flakes in a small pan over low heat for 3 minutes, until the garlic is pale gold. Pour it over the tomatoes.',
        'Drain the pasta, add it to the bowl and toss with the parmesan and torn basil until glossy. Serve right away.']
    },
    {
      key: 'milanese', title: 'Crispy Pork Milanese',
      summary: 'Thin, golden cutlets with a lemony arugula salad piled on top.',
      prep: 15, cook: 20, serves: 4, course: 'Dinner', cuisine: 'Italian', tags: ['Weeknight', 'Fry'], art: 'cutlet', rating: 4,
      ings: ['4 boneless pork chops (about 1 lb)', '½ cup all-purpose flour', '2 large eggs', '1½ cups panko breadcrumbs',
        '½ cup grated parmesan', '1 tsp kosher salt', '½ cup vegetable oil, for frying', '2 cups arugula', '1 lemon, cut into wedges'],
      steps: ['Pound each pork chop between two sheets of parchment until it is ¼ inch thick. Season with the salt.',
        'Set out three plates: the flour, the eggs beaten with a splash of water, and the panko mixed with the parmesan.',
        'Dredge each cutlet in flour, then egg, then the panko, pressing so the crumbs stick.',
        'Heat the vegetable oil in a large skillet over medium-high heat. Fry two cutlets at a time for 3 minutes per side until deep golden.',
        'Drain on a rack, then top with the arugula and serve with lemon wedges.']
    },
    {
      key: 'boule', title: 'Same-Day Crusty Boule',
      summary: 'A crackly loaf baked in a pot, started after lunch and sliced by dinner.',
      prep: 20, cook: 180, serves: 1, yieldUnit: 'loaf', course: 'Baking', cuisine: 'French', tags: ['Weekend', 'Dutch oven', 'Bake'],
      art: 'bread', rating: 5,
      ings: ['3 cups bread flour', '1½ tsp kosher salt', '1 tsp instant yeast', '1½ cups warm water'],
      steps: ['Stir the bread flour, salt and yeast together in a large bowl, then mix in the warm water until no dry flour is left.',
        'Cover and leave somewhere warm to rise for 2 hours, until doubled and bubbly.',
        'Turn the dough onto a floured counter, fold the edges into the middle and roll it over into a tight ball. Rest it on parchment for 30 minutes.',
        'Meanwhile put a Dutch oven with its lid in the oven and heat to 450°F (230°C) for 30 minutes.',
        'Lift the dough into the hot pot by the parchment, cover and bake for 30 minutes. Uncover and bake 15 minutes more, until deep brown.',
        'Cool on a rack for 1 hour before slicing.']
    },
    {
      key: 'carbonara', title: 'Spaghetti Carbonara',
      summary: 'Eggs, pecorino and crisp guanciale. No cream, just a quick, careful toss.',
      prep: 10, cook: 15, serves: 4, course: 'Dinner', cuisine: 'Italian', tags: ['Weeknight'], art: 'pasta2', rating: 5,
      ings: ['12 oz spaghetti', '4 oz guanciale, cut into strips', '3 large eggs', '1 large egg yolk', '1 cup grated pecorino romano',
        '1 tsp black pepper, coarsely ground'],
      steps: ['Whisk the eggs, egg yolk, pecorino and most of the pepper in a bowl to a thick paste.',
        'Cook the guanciale in a large cold skillet over medium heat for 8 minutes, until the fat runs and the edges crisp. Turn off the heat.',
        'Boil the spaghetti in lightly salted water for 9 minutes. Save 1 cup of the pasta water, then drain.',
        'Toss the pasta into the skillet with the guanciale. Wait 1 minute, then pour in the egg mixture with a splash of pasta water and toss fast until creamy, adding more water as needed.',
        'Serve at once with the rest of the pepper.']
    },
    {
      key: 'bean-soup', title: 'White Bean & Kale Soup',
      summary: 'A rich, warming winter broth with soft beans and a parmesan rind.',
      prep: 15, cook: 40, serves: 6, course: 'Soup', cuisine: 'Italian', tags: ['Winter', 'Make-ahead', 'Dutch oven', 'Simmer'],
      art: 'soup', rating: 4,
      ings: ['2 tbsp olive oil', '1 onion, diced', '2 carrots, diced', '2 celery stalks, diced', '4 garlic cloves, minced',
        '1 sprig fresh rosemary', '6 cups vegetable stock', '2 cans (15 oz) cannellini beans, drained', '1 parmesan rind (optional)',
        '1 bunch kale, stems removed and chopped', 'Salt and black pepper, to taste'],
      steps: ['Warm the olive oil in a Dutch oven over medium heat. Add the onion, carrots and celery and cook for 10 minutes until soft.',
        'Stir in the garlic and rosemary and cook for 1 minute.',
        'Pour in the stock, add the beans and parmesan rind and bring to a boil. Lower the heat and simmer for 20 minutes.',
        'Mash a few beans against the side of the pot to thicken the broth, then stir in the kale and simmer for 5 minutes more.',
        'Fish out the rind and rosemary, season with salt and pepper, and serve.']
    },
    {
      key: 'cookies', title: 'Brown Butter Chocolate Chip Cookies',
      summary: 'Toffee-deep brown butter, crisp edges and soft middles.',
      prep: 45, cook: 12, serves: 24, yieldUnit: 'cookies', course: 'Baking', cuisine: 'American', tags: ['Weekend', 'Bake', 'Party'],
      art: 'cookies', rating: 5,
      ings: ['1 cup unsalted butter', '1 cup brown sugar, packed', '½ cup granulated sugar', '2 large eggs', '2 tsp vanilla extract',
        '2¼ cups all-purpose flour', '1 tsp baking soda', '1 tsp kosher salt', '1½ cups chocolate chips'],
      steps: ['Melt the butter in a light-colored pan over medium heat, swirling, for 5–7 minutes until it smells nutty and the bits are brown. Pour into a bowl and cool for 15 minutes.',
        'Whisk in the brown sugar and granulated sugar, then the eggs and vanilla until glossy.',
        'Stir in 2¼ cups flour, the baking soda and salt, then fold in the chocolate chips.',
        'Chill the dough for 30 minutes. Heat the oven to 350°F (175°C).',
        'Scoop 2 tbsp balls onto lined sheet pans and bake for 10–12 minutes, until the edges are set. Cool on the pans for 5 minutes.']
    },
    {
      key: 'shakshuka', title: 'Shakshuka',
      summary: 'Eggs poached in a smoky pepper and tomato sauce. Breakfast, lunch or dinner.',
      prep: 10, cook: 25, serves: 4, course: 'Breakfast', cuisine: 'Middle Eastern', tags: ['Weekend', 'Cast iron', 'Simmer'],
      art: 'shakshuka', rating: 4,
      ings: ['2 tbsp olive oil', '1 onion, thinly sliced', '1 red bell pepper, sliced', '3 garlic cloves, minced', '1 tsp ground cumin',
        '1 tsp smoked paprika', '¼ tsp cayenne (optional)', '1 can (28 oz) crushed tomatoes', '½ tsp kosher salt', '6 large eggs',
        '¼ cup crumbled feta', '2 tbsp chopped fresh parsley', 'Crusty bread, for serving'],
      steps: ['Heat the olive oil in a wide skillet over medium heat. Cook the onion and red pepper for 8 minutes until soft and sweet.',
        'Add the garlic, cumin, paprika and cayenne and stir for 1 minute until fragrant.',
        'Pour in the tomatoes with the salt and simmer for 10 minutes, until thick.',
        'Make 6 wells in the sauce and crack an egg into each. Cover and cook for 5–7 minutes, until the whites are set but the yolks still run.',
        'Scatter with the feta and parsley and serve straight from the pan with bread.']
    }
  ];
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
