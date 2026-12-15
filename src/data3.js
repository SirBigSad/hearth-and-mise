// Hearth & Mise: what a new cook needs to know. Lessons and their easy recipes, a tip for each kind of step,
// fixes for when something goes wrong, knife cuts, measuring, heat, an ingredient guide, food safety and a
// starter kitchen. Words only; kitchen.js and learn.js use them, ui3.js draws them.
(function (HM) {
  'use strict';
  var D = HM.D;

  // ---------- easy recipes, one per lesson ----------
  D.easy = [
    { key: 'easy-eggs', title: 'Soft Scrambled Eggs', summary: 'Your first lesson: gentle heat and a little patience make creamy eggs.',
      prep: 2, cook: 5, serves: 1, course: 'Breakfast', cuisine: 'American', tags: ['Easy', 'Quick', 'Breakfast'],
      ings: ['2 large eggs', '1 pinch salt', '1 tsp butter', '1 tbsp milk (optional)'],
      steps: ['Crack the eggs into a bowl. If a bit of shell falls in, scoop it out with a larger piece of shell.',
        'Add the salt and the milk, if using. Whisk with a fork for about 30 seconds, until no streaks of white are left.',
        'Melt the butter in a small nonstick pan over medium-low heat until it foams.',
        'Pour in the eggs. Wait 20 seconds, then slowly push the eggs from the edge to the middle with a spatula.',
        'Keep pushing every few seconds for 2 to 3 minutes. Take the pan off the heat while the eggs still look a little wet; they finish cooking on the plate.'] },
    { key: 'easy-pasta', title: 'Pasta with Butter & Parmesan', summary: 'Boil, salt, drain and save a little cooking water: the moves behind every pasta.',
      prep: 5, cook: 15, serves: 2, course: 'Dinner', cuisine: 'Italian', tags: ['Easy', 'Quick', 'Vegetarian', 'Weeknight'],
      ings: ['8 oz spaghetti', '1 tbsp kosher salt', '3 tbsp butter', '½ cup grated parmesan', '¼ tsp black pepper'],
      steps: ['Fill a large pot about three-quarters full of water. Cover it and bring to a boil over high heat; this takes about 10 minutes.',
        'Add the salt to the boiling water, then the spaghetti. Stir for the first minute so it does not stick together.',
        'Boil for 9 minutes, stirring now and then. Taste a piece: it should be soft with a tiny bit of bite in the middle.',
        'Scoop out 1 cup of the cooking water with a mug and set it aside. Then drain the pasta in a colander in the sink.',
        'Put the pasta back in the empty pot off the heat. Add the butter, parmesan, pepper and a splash of the saved water. Toss with tongs until glossy, adding more water if it looks dry.'] },
    { key: 'easy-rice', title: 'Fluffy Stovetop Rice', summary: 'One cup of rice, the right amount of water, a lid you do not lift.',
      prep: 2, cook: 25, serves: 4, course: 'Side', cuisine: 'American', tags: ['Easy', 'Vegan', 'Make-ahead'],
      ings: ['1 cup long-grain white rice', '1½ cups water', '½ tsp salt', '1 tsp butter (optional)'],
      steps: ['Put the rice in a sieve and rinse it under cold water for about 30 seconds, until the water running out is less cloudy.',
        'Put the rice, water, salt and butter in a small pot with a lid. Bring to a boil over high heat, uncovered.',
        'As soon as it boils, turn the heat down to low, put the lid on and cook for 15 minutes. Do not lift the lid.',
        'Take the pot off the heat and leave it covered for 10 minutes more.',
        'Lift the lid and fluff the rice with a fork.'] },
    { key: 'easy-cheese', title: 'Golden Grilled Cheese', summary: 'Medium heat, a lid and patience give a crisp outside and a melted middle.',
      prep: 3, cook: 8, serves: 1, course: 'Lunch', cuisine: 'American', tags: ['Easy', 'Quick', 'Vegetarian'],
      ings: ['2 slices bread', '1 tbsp butter, softened', '2 slices cheddar cheese'],
      steps: ['Spread butter on one side of each slice of bread, all the way to the edges.',
        'Put one slice butter-side down in a cold frying pan. Lay the cheese on top, then the second slice, butter-side up.',
        'Turn the heat to medium. Cover the pan with a lid and cook for 3 to 4 minutes, until the bottom is golden brown.',
        'Flip the sandwich with a spatula. Cook for 3 minutes more, uncovered, until golden and the cheese has melted.',
        'Let it sit for 1 minute, then cut in half.'] },
    { key: 'easy-veg', title: 'Sheet-Pan Roasted Vegetables', summary: 'Cut everything the same size, spread it out, and let a hot oven do the work.',
      prep: 15, cook: 25, serves: 4, course: 'Side', cuisine: 'American', tags: ['Easy', 'Vegan', 'Sheet pan'],
      ings: ['1 lb broccoli', '2 carrots', '1 red onion', '2 tbsp olive oil', '1 tsp kosher salt', '½ tsp black pepper'],
      steps: ['Heat the oven to 425°F (220°C).',
        'Cut the broccoli into bite-size pieces. Peel the carrots and slice them into coins about as thick as a pencil. Cut the onion into wedges.',
        'Put everything on a large baking sheet. Drizzle with the oil, sprinkle with the salt and pepper, and toss with your hands.',
        'Spread the vegetables out in one layer with space between them; crowded vegetables steam instead of browning.',
        'Roast for 25 minutes, stirring once halfway, until the edges are browned and a fork slides into a carrot easily.'] },
    { key: 'easy-tacos', title: 'Weeknight Beef Tacos', summary: 'Brown meat properly, pour off the fat, and season it yourself.',
      prep: 10, cook: 15, serves: 4, course: 'Dinner', cuisine: 'Mexican', tags: ['Easy', 'Weeknight'],
      ings: ['1 lb ground beef', '1 onion, diced', '2 garlic cloves, minced', '1 tbsp chili powder', '1 tsp ground cumin', '1 tsp kosher salt', '½ cup water', '8 corn tortillas', '1 cup shredded lettuce', '½ cup shredded cheddar cheese', '1 tomato, diced'],
      steps: ['Put a large frying pan over medium-high heat. Add the beef and break it into small pieces with a wooden spoon.',
        'Cook for 6 to 8 minutes, stirring now and then, until no pink is left and the meat is browned in places.',
        'Tip the pan and spoon off most of the fat into a heatproof bowl. Never pour fat down the sink.',
        'Add the onion and cook for 4 minutes until soft. Add the garlic, chili powder, cumin and salt and stir for 1 minute.',
        'Pour in the water and simmer for 3 minutes until it thickens. Warm the tortillas in a dry pan for 30 seconds a side, then fill them with the beef, lettuce, cheese and tomato.'] },
    { key: 'easy-soup', title: 'Simple Tomato Soup', summary: 'Soften an onion slowly, simmer, then blend: how most soups are made.',
      prep: 10, cook: 30, serves: 4, course: 'Lunch', cuisine: 'American', tags: ['Easy', 'Vegetarian', 'Soup', 'Make-ahead'],
      ings: ['2 tbsp butter', '1 onion, diced', '2 garlic cloves, minced', '1 can (28 oz) whole tomatoes', '2 cups vegetable stock', '1 tsp sugar', '1 tsp kosher salt', '¼ cup heavy cream'],
      steps: ['Melt the butter in a large pot over medium heat. Add the onion and cook for 8 minutes, stirring often, until soft and see-through but not brown.',
        'Add the garlic and stir for 1 minute, until it smells good.',
        'Add the tomatoes with their juice, the stock, sugar and salt. Break the tomatoes up with a spoon.',
        'Bring to a boil, then turn the heat down so it bubbles gently. Simmer for 20 minutes.',
        'Take the pot off the heat. Blend until smooth with a stick blender, or let it cool for 10 minutes and blend it in batches, never filling the blender more than half full. Stir in the cream and taste for salt.'] },
    { key: 'easy-stirfry', title: 'Chicken & Veggie Stir-Fry', summary: 'Everything chopped before the heat goes on, then fast and hot.',
      prep: 20, cook: 12, serves: 3, course: 'Dinner', cuisine: 'Chinese', tags: ['Easy', 'Weeknight', 'Stir-fry'],
      ings: ['1 lb boneless chicken breast', '1 red bell pepper', '2 cups broccoli florets', '2 garlic cloves, minced', '3 tbsp soy sauce', '1 tbsp honey', '1 tsp cornstarch', '¼ cup water', '2 tbsp vegetable oil', '3 cups cooked rice'],
      steps: ['Cut the chicken into bite-size pieces. Wash your hands, the knife and the board with hot soapy water before you touch anything else.',
        'Cut the pepper into strips. In a small bowl, stir the soy sauce, honey, cornstarch and water together; this is the sauce.',
        'Heat 1 tbsp of the oil in a large frying pan over high heat until it shimmers. Add the chicken in one layer and cook for 5 to 6 minutes, turning once, until no pink is left inside. Move it to a plate.',
        'Add the rest of the oil, then the broccoli and pepper. Stir-fry for 3 minutes. Add the garlic and stir for 30 seconds.',
        'Put the chicken back in. Stir the sauce again and pour it in. Stir for 1 minute until it thickens and coats everything. Serve over the rice.'] },
    { key: 'easy-chicken', title: 'Sheet-Pan Chicken & Potatoes', summary: 'Your first roast: handling raw chicken safely and checking it with a thermometer.',
      prep: 15, cook: 40, serves: 4, course: 'Dinner', cuisine: 'American', tags: ['Easy', 'Sheet pan', 'Roast'],
      ings: ['6 bone-in skin-on chicken thighs', '1½ lb small potatoes', '3 tbsp olive oil', '2 tsp kosher salt', '1 tsp garlic powder', '1 tsp paprika', '½ tsp black pepper', '1 lemon'],
      steps: ['Heat the oven to 425°F (220°C). Cut the potatoes in half.',
        'Put the potatoes on a large baking sheet with 1 tbsp of the oil and 1 tsp of the salt. Toss and push them to the edges.',
        'Pat the chicken dry with paper towels and throw the towels away. Rub the chicken with the rest of the oil, salt, garlic powder, paprika and pepper. Wash your hands well.',
        'Put the chicken skin-side up in the middle of the sheet. Roast for 40 minutes, until the skin is crisp and a thermometer in the thickest piece, not touching bone, reads 165°F (74°C).',
        'Squeeze the lemon over everything and let it rest for 5 minutes before serving.'] },
    { key: 'easy-banana', title: 'Easy Banana Bread', summary: 'Baking basics: measuring properly, mixing gently and testing for done.',
      prep: 15, cook: 60, serves: 10, course: 'Baking', cuisine: 'American', tags: ['Easy', 'Baking', 'Make-ahead'],
      ings: ['3 very ripe bananas', '⅓ cup butter, melted', '¾ cup sugar', '1 large egg', '1 tsp vanilla extract', '1 tsp baking soda', '¼ tsp salt', '1½ cups all-purpose flour'],
      steps: ['Heat the oven to 350°F (175°C). Grease a 9 x 5 inch loaf pan with a little butter.',
        'Mash the bananas in a large bowl with a fork until mostly smooth.',
        'Stir in the melted butter, then the sugar, egg and vanilla.',
        'Sprinkle the baking soda and salt over the top and stir. Add the flour and stir gently with a spatula just until no dry flour is left; a few lumps are fine.',
        'Pour into the pan and bake for 55 to 60 minutes, until a toothpick pushed into the middle comes out clean. Cool in the pan for 10 minutes, then turn out onto a rack.'] }
  ];
  D.easy.forEach(function (r) { r.easy = true; });

  // ---------- lessons ----------
  D.lessons = [
    { n: 1, key: 'easy-eggs', title: 'Eggs', why: 'The quickest way to learn what heat does. Too hot and they go rubbery; low and slow keeps them soft.', learn: ['Cracking eggs without shell', 'Medium-low heat', 'Taking food off the heat before it looks done'], guides: ['heat'] },
    { n: 2, key: 'easy-pasta', title: 'Pasta', why: 'Boiling, salting water, draining, and using pasta water to make a sauce. You will use this every week.', learn: ['Bringing water to a boil', 'Salting the water', 'Tasting to check', 'Saving cooking water'], guides: ['heat'] },
    { n: 3, key: 'easy-rice', title: 'Rice', why: 'Rice is all about the right amount of water and leaving the lid on.', learn: ['Rinsing', 'Boil, then turn down to a simmer', 'Resting with the lid on'], guides: ['measure', 'heat'] },
    { n: 4, key: 'easy-cheese', title: 'Grilled cheese', why: 'Golden brown outside, melted inside: learning medium heat and when to flip.', learn: ['Even browning', 'Using a lid to melt', 'Flipping with a spatula'], guides: ['heat'] },
    { n: 5, key: 'easy-veg', title: 'Roasting vegetables', why: 'Cutting pieces the same size and giving them room in a hot oven.', learn: ['Chopping and slicing', 'Heating the oven first', 'Not crowding the pan'], guides: ['cuts'] },
    { n: 6, key: 'easy-tacos', title: 'Browning meat', why: 'Browning ground meat, pouring off fat safely, and seasoning with spices.', learn: ['Browning', 'Getting rid of fat', 'Blooming spices', 'Dicing an onion'], guides: ['cuts', 'safety'] },
    { n: 7, key: 'easy-soup', title: 'Soup', why: 'Softening onions slowly, simmering, and blending hot food safely.', learn: ['Softening onions', 'Simmering', 'Blending safely', 'Tasting for salt'], guides: ['cuts', 'heat'] },
    { n: 8, key: 'easy-stirfry', title: 'Stir-fry', why: 'Fast, hot cooking only works if everything is ready first. Also: handling raw chicken.', learn: ['Getting everything ready first', 'High heat', 'A sauce that thickens', 'Raw chicken safety'], guides: ['safety', 'cuts'] },
    { n: 9, key: 'easy-chicken', title: 'Roast chicken', why: 'A whole dinner on one pan, and checking meat is safe with a thermometer.', learn: ['Patting meat dry', 'Using a thermometer', 'Resting meat'], guides: ['safety'] },
    { n: 10, key: 'easy-banana', title: 'Baking', why: 'Baking needs careful measuring and a gentle hand. Banana bread forgives small mistakes.', learn: ['Measuring flour', 'Mixing just enough', 'The toothpick test'], guides: ['measure'] }
  ];

  // ---------- a tip for each kind of step ----------
  // w: words that find it in a step; look: what it should look like; wrong: the usual mistake.
  D.stepTips = [
    { w: ['preheat', 'heat the oven'], look: 'Most ovens take 10 to 15 minutes to heat. Many beep or a light goes off when ready.', wrong: 'Putting food in a cold oven makes it cook unevenly. Do this first, before you chop.' },
    { w: ['bring to a boil', 'bring to the boil', 'boiling water', 'pot of water', 'bring to a simmer'], look: 'A full boil is big bubbles that keep coming even when you stir. A lid gets it there faster.', wrong: 'Small bubbles at the edge are not a boil yet. Wait for bubbles across the whole surface.' },
    { w: ['simmer'], look: 'Small, gentle bubbles breaking now and then. Turn the heat down until you get that.', wrong: 'A hard boil makes sauces stick and meat tough. Turn it down if it is bubbling fast.' },
    { w: ['shimmer'], look: 'Oil is hot when it looks wavy, like heat over a road. Add the food then.', wrong: 'If the oil smokes, it is too hot: take the pan off the heat for a minute.' },
    { w: ['sear', 'brown the', 'browned', 'until golden', 'golden brown'], look: 'Leave it alone until it lets go of the pan easily. Golden brown is like toast.', wrong: 'Moving it too soon tears it and stops browning. Wet food steams: pat it dry first.' },
    { w: ['break it into', 'ground beef', 'ground turkey', 'ground pork'], look: 'Break the meat up as it cooks. It is done when no pink is left.', wrong: 'Too much meat in a small pan steams grey. Use a big pan.' },
    { w: ['until soft', 'until softened', 'see-through', 'translucent', 'soften the onion', 'cook the onion'], look: 'Onions turn soft, shiny and see-through at the edges, with little or no browning.', wrong: 'Too high and they burn before they soften. Medium heat, stir every minute or so.' },
    { w: ['garlic'], look: 'Garlic needs only 30 seconds to a minute: it smells strong and sweet.', wrong: 'Garlic burns fast and turns bitter. If it goes dark brown, start the garlic again.' },
    { w: ['stir-fry', 'stir fry'], look: 'Keep the food moving every few seconds over high heat.', wrong: 'Too much in the pan at once makes it steam. Cook in batches if the pan is full.' },
    { w: ['roast'], look: 'Browned edges and a fork goes in easily.', wrong: 'Crowded pans steam instead of browning: give pieces space.' },
    { w: ['bake'], look: 'Set a timer for the shortest time and check then. Ovens differ.', wrong: 'Opening the oven often lets the heat out. Look through the window if you can.' },
    { w: ['toothpick', 'skewer'], look: 'Push it into the middle and pull it out: clean or a few dry crumbs means done.', wrong: 'Wet batter on it means it needs 5 more minutes. Check again.' },
    { w: ['whisk'], look: 'Mixed evenly with no streaks. For eggs, no clear whites left.', wrong: 'A fork works if you have no whisk.' },
    { w: ['just until', 'do not overmix', "don't overmix", 'gently stir', 'stir gently', 'fold'], look: 'Stop as soon as you stop seeing dry flour. Lumps are fine.', wrong: 'Mixing too much makes cakes and breads tough and chewy.' },
    { w: ['knead'], look: 'The dough turns from sticky and rough to smooth and springy.', wrong: 'Adding lots of flour makes it dry. A little stickiness is normal.' },
    { w: ['drain'], look: 'Put the colander in the sink first, then pour away from you; the steam is very hot.', wrong: 'Save a mug of pasta water before draining if the recipe uses it.' },
    { w: ['flip', 'turn the', 'turn over'], look: 'Slide a thin spatula fully under before lifting. Flip once if you can.', wrong: 'If it sticks, it is not ready to flip yet. Wait a minute.' },
    { w: ['melt the butter', 'melt butter', 'butter until it foams', 'until it foams'], look: 'Butter melts, foams, then the foam settles. Add food while it foams.', wrong: 'Brown specks and a nutty smell mean it is browning. Fine for some recipes; black means burnt.' },
    { w: ['rest', 'let it sit', 'let stand', 'leave it covered'], look: 'Resting lets juices settle and food finish cooking. Leave it alone.', wrong: 'Cutting meat right away lets the juices run out onto the board.' },
    { w: ['165°f', '74°c', 'thermometer', 'reads'], look: 'Push the thermometer into the thickest part, not touching bone, and wait for the number to stop moving.', wrong: 'Checking the thin end gives a false reading. Check the thickest piece.' },
    { w: ['taste', 'season to taste', 'taste for salt'], look: 'Taste with a clean spoon each time. Add salt a pinch at a time, stir, and taste again.', wrong: 'Salt is easy to add and hard to take away. Go slowly.' },
    { w: ['thicken', 'until thick', 'coats'], look: 'It is thick enough when it coats the back of a spoon and a finger drawn through leaves a line.', wrong: 'Sauces thicken more as they cool. Stop a little thinner than you want.' },
    { w: ['blend'], look: 'Blend hot soup with a stick blender in the pot, or let it cool first.', wrong: 'Hot liquid in a full blender can blow the lid off. Half full at most, hold the lid with a towel.' },
    { w: ['crack the egg', 'crack the eggs', 'crack an egg'], look: 'Tap the egg on a flat counter, not the bowl edge, then pull it open with your thumbs.', wrong: 'Shell in the bowl? Scoop it out with a bigger piece of shell.' },
    { w: ['chop', 'dice', 'slice', 'mince', 'cut the', 'cut into'], look: 'Try to make pieces the same size so they cook at the same speed.', wrong: 'Curl your fingertips under (the claw grip) so the knife touches your knuckles, not fingertips.' },
    { w: ['peel'], look: 'A vegetable peeler works away from you or toward you; go slowly at first.', wrong: 'Peel over the bin or a bowl to save cleaning up.' },
    { w: ['raw chicken', 'chicken', 'pat the chicken dry'], look: 'Use one board for raw meat. Wash hands, board and knife with hot soapy water after.', wrong: 'Do not rinse raw chicken: it splashes germs around the sink.' },
    { w: ['grease', 'line the pan', 'parchment'], look: 'Rub a thin layer of butter or oil over the whole inside, corners too.', wrong: 'Missed spots stick. A paper towel helps spread it.' },
    { w: ['cover', 'lid'], look: 'A lid keeps heat and steam in. It cooks faster and stops drying out.', wrong: 'Do not lift the lid on rice: the steam is doing the cooking.' },
    { w: ['cool'], look: 'Cool on a rack if you have one, so the bottom does not go soggy.', wrong: 'Put leftovers in the fridge within 2 hours, even if still a bit warm.' }
  ];

  // ---------- something went wrong ----------
  D.fixes = [
    { id: 'salty', q: 'It\'s too salty', a: ['Add more of everything else: more liquid, vegetables, pasta or rice, unsalted.', 'A squeeze of lemon or a splash of vinegar makes salt taste less strong.', 'A spoon of cream, yogurt or butter softens it.', 'Potatoes do not really soak up salt: that is a myth. Adding more food is what works.'] },
    { id: 'bland', q: 'It tastes of nothing', a: ['Add salt a pinch at a time, stir, and taste. This fixes most bland food.', 'Then try something sour: lemon juice or vinegar, a little at a time.', 'Still flat? A little more of the spice, garlic, or a grating of cheese.'] },
    { id: 'burnt', q: 'The bottom burnt', a: ['Stop stirring. Pour the food that is not burnt into a clean pot without scraping the bottom.', 'Taste it. If it tastes smoky, a squeeze of lemon or a little sugar can hide it.', 'Soak the burnt pot in hot soapy water; a spoon of baking soda helps.', 'Next time: lower heat, a heavier pot, and stir more often.'] },
    { id: 'smoke', q: 'The pan is smoking', a: ['Take the pan off the heat and turn on the fan or open a window.', 'Light smoke from oil means it was too hot. Wipe it out and start again on a lower heat.', 'If oil catches fire: turn off the heat and slide a lid or baking sheet over it. Never use water. Leave it covered until cool.'] },
    { id: 'thin', q: 'The sauce is too thin', a: ['Let it simmer uncovered for a few more minutes; water boils away and it thickens.', 'Or mix 1 tsp cornstarch with 1 tbsp cold water, stir it in, and simmer for a minute.', 'Sauces thicken as they cool, so stop a little before you think it is ready.'] },
    { id: 'thick', q: 'The sauce is too thick', a: ['Stir in a splash of water, stock or milk, a spoon at a time.', 'For pasta, use the saved pasta water.'] },
    { id: 'stuck', q: 'It\'s sticking to the pan', a: ['Wait: meat and fish let go by themselves once browned.', 'Slide a thin metal spatula under it in one firm push.', 'Next time: heat the pan before the oil, and the oil before the food. Dry the food first.'] },
    { id: 'pale', q: 'It\'s not browning', a: ['The pan is too full: cook in batches with space between pieces.', 'The food is wet: pat it dry with paper towels.', 'The heat is too low, or you are moving it too often. Leave it alone for a few minutes.'] },
    { id: 'raw', q: 'Burnt outside, raw inside', a: ['Turn the heat down and put a lid on, or finish it in a 350°F (175°C) oven for 10 minutes.', 'For thick pieces of meat, cut one open or use a thermometer to check.', 'Next time: medium heat instead of high, or thinner pieces.'] },
    { id: 'tough', q: 'The meat is tough or dry', a: ['Slice it thinly across the lines in the meat; it eats much more tender.', 'Serve it with a sauce or gravy.', 'Next time: a thermometer stops overcooking. Take it off at the number and let it rest.'] },
    { id: 'mush', q: 'The pasta is mushy or stuck', a: ['Rinse stuck pasta under hot water and toss it with a little oil or butter.', 'Next time: lots of water, stir in the first minute, and taste 2 minutes before the packet time.'] },
    { id: 'rice', q: 'The rice is crunchy or mushy', a: ['Crunchy: add 2 to 3 tbsp water, lid on, low heat for 5 more minutes.', 'Mushy: spread it on a plate to dry a bit. Use it for fried rice tomorrow.', 'Wet and stuck at the bottom: the heat was too high or the lid was lifted.'] },
    { id: 'spicy', q: 'It\'s too spicy', a: ['Serve with yogurt, sour cream, cheese or milk: dairy calms the heat.', 'Add more of the other ingredients, or something sweet like a little honey.', 'Water makes it feel worse, not better.'] },
    { id: 'eggs', q: 'The eggs are rubbery', a: ['The heat was too high. Next time medium-low, and take them off while still a bit wet.', 'Rubbery eggs still taste fine in a wrap or fried rice.'] },
    { id: 'soggy', q: 'Vegetables went soggy', a: ['Too many in the pan, or too low heat. Spread them out in one layer.', 'Put soggy roasted vegetables back in a hot oven for 5 minutes, spread out.'] },
    { id: 'split', q: 'The sauce split or curdled', a: ['Take it off the heat. Whisk in a spoon of cold water or cream hard.', 'Cream and cheese sauces split when they boil. Keep them at a gentle heat.'] },
    { id: 'cake', q: 'The middle is raw or it sank', a: ['Put it back in the oven for 5 to 10 minutes; cover the top with foil if it is browning.', 'A sunk cake still tastes good. Call it a pudding.', 'Next time: check the oven temperature with an oven thermometer, and do not open the door early.'] },
    { id: 'splat', q: 'Oil is spitting', a: ['Turn the heat down a little and step back.', 'Water makes oil spit: pat food dry and lower it in away from you.', 'A splatter screen or a lid held at an angle helps.'] },
    { id: 'cut', q: 'I cut or burnt myself', a: ['Cut: press a clean towel on it firmly and hold your hand up. Deep cuts or bleeding that will not stop need a doctor.', 'Burn: hold it under cool (not ice) running water for 20 minutes. No butter or ice.', 'Large, deep or blistered burns need a doctor.'] }
  ];

  // ---------- knife cuts ----------
  D.cuts = [
    { id: 'claw', name: 'The claw grip', what: 'How to hold the food so you never cut a fingertip.', how: ['Curl the fingertips of the hand holding the food under, like a claw.', 'Rest the flat side of the knife against your knuckles.', 'Move your claw back a little after each cut. The knife never rises above your knuckles.'] },
    { id: 'board', name: 'A steady board', what: 'A board that slides is the most common cause of cuts.', how: ['Put a damp paper towel or cloth under the board.', 'Cut round things (onions, potatoes) in half first so they sit flat on the board.'] },
    { id: 'chop', name: 'Chop', what: 'Rough pieces about the size of a grape. Exact size does not matter.', how: ['Cut into strips, turn the strips, and cut across.', 'Aim for pieces about the same size.'] },
    { id: 'dice', name: 'Dice', what: 'Even little cubes, about the size of a pea (small) or a sugar cube (large).', how: ['Cut the food into flat slices.', 'Stack a few slices and cut them into sticks.', 'Line up the sticks and cut across into cubes.'] },
    { id: 'mince', name: 'Mince', what: 'As small as you can get it, for garlic, ginger and herbs.', how: ['Chop finely first.', 'Hold the tip of the knife down with your other hand flat on top of the blade.', 'Rock the knife up and down over the pile, moving across it, until the bits are tiny.'] },
    { id: 'slice', name: 'Slice', what: 'Flat pieces of the same thickness.', how: ['Use long, smooth strokes: push the knife forward and down.', 'Keep the claw grip and move back the same distance each time.'] },
    { id: 'sticks', name: 'Matchsticks', what: 'Thin sticks, for stir-fries and salads.', how: ['Cut into thin slices.', 'Stack them and cut into thin sticks.'] },
    { id: 'onion', name: 'Dicing an onion', what: 'The cut you will use most.', how: ['Cut off the top (not the root end), then cut the onion in half through the root.', 'Peel off the papery skin. Lay each half flat.', 'Make cuts from the top toward the root, stopping before the root so it holds together.', 'Cut across those cuts to make small pieces. Throw away the root end.'] },
    { id: 'garlic', name: 'Peeling garlic', what: 'The quick way.', how: ['Lay a clove on the board and press down on it with the flat of a big knife.', 'The skin cracks and slides off.'] },
    { id: 'herbs', name: 'Herbs', what: 'Soft herbs like basil and parsley bruise if you chop them too much.', how: ['Pick the leaves off woody stems. Parsley and cilantro stems are fine to chop.', 'Bunch the leaves tightly and slice across with a sharp knife.'] }
  ];

  // ---------- measuring ----------
  D.measure = [
    { t: 'Teaspoon and tablespoon', p: ['<b>tsp</b> is a teaspoon, the small one. <b>tbsp</b> (or a capital T) is a tablespoon, the big one.', '3 teaspoons make 1 tablespoon. Mixing them up is the most common recipe mistake, especially with salt.', 'Use measuring spoons, not the spoons you eat with: those are not the same size.'] },
    { t: 'Cups', p: ['Dry measuring cups (flour, sugar, rice) are filled to the top and leveled.', 'Liquid measuring cups have a spout and lines. Set the cup on the counter and look at the line at eye level.', '16 tablespoons make 1 cup. ½ cup is 8 tablespoons; ¼ cup is 4.'] },
    { t: 'Flour', p: ['Do not scoop the cup into the bag: that packs in too much flour and makes baking dry.', 'Spoon flour into the cup until it heaps over, then sweep the top flat with the back of a knife.', 'Or use a kitchen scale: 1 cup of all-purpose flour is about 125 g. Tap Metric on a recipe to see grams.'] },
    { t: 'Brown sugar and butter', p: ['"Packed" brown sugar means press it into the cup firmly with your fingers.', 'A US stick of butter is ½ cup, or 8 tablespoons. The wrapper has lines marking each tablespoon.'] },
    { t: 'A pinch, a dash, to taste', p: ['A pinch is what you can hold between your thumb and one finger, about ⅛ teaspoon.', 'A dash is a quick shake, about the same.', '"To taste" means add a little, stir, taste with a clean spoon, and add more until you like it.', '"A drizzle" is a thin stream, about 1 tablespoon.'] },
    { t: 'Short words in recipes', p: ['<b>oz</b> ounce (weight) · <b>fl oz</b> fluid ounce (liquid) · <b>lb</b> pound · <b>g</b> gram · <b>kg</b> kilogram · <b>ml</b> milliliter · <b>l</b> liter · <b>c</b> cup · <b>qt</b> quart · <b>pt</b> pint · <b>pkg</b> package', '°F is Fahrenheit (US ovens), °C is Celsius.'] },
    { t: 'When it does not have to be exact', p: ['Cooking (soups, stir-fries, salads) is forgiving: a bit more or less is fine.', 'Baking (cakes, bread, cookies) is chemistry: measure flour, sugar, baking soda and baking powder carefully.'] }
  ];

  // ---------- heat ----------
  D.heat = [
    { t: 'Low', d: 'Barely any sizzle. For melting butter or chocolate, keeping food warm, and the very gentlest simmer.' },
    { t: 'Medium-low', d: 'A soft, quiet sizzle. For scrambled eggs, softening onions slowly, and sauces with cream or cheese.' },
    { t: 'Medium', d: 'A steady sizzle. For most everyday cooking: onions, vegetables, pancakes, grilled cheese.' },
    { t: 'Medium-high', d: 'A loud sizzle as food goes in. For browning meat, searing, and stir-fries in a home pan.' },
    { t: 'High', d: 'For bringing water to a boil and very quick stir-fries. Rarely for anything left alone in a pan.' }
  ];
  D.heatTips = [
    'Your stove may run hotter or cooler than a recipe expects. Watch and listen to the food more than the number on the dial.',
    'Electric stoves are slow to change. When a recipe says "turn down the heat", lift the pan off for a moment while the burner cools.',
    'Is the pan hot? Flick a drop of water in a dry pan: if it skitters around like a ball, it is hot.',
    'Oil is ready when it shimmers (looks wavy). If it smokes, it is too hot.',
    'Boil: big bubbles everywhere that do not stop when you stir. Simmer: small, lazy bubbles here and there.',
    'Heat the oven before you start chopping. It takes 10 to 15 minutes.',
    'Most ovens have hot spots. Turning the pan halfway through helps things brown evenly.'
  ];

  // ---------- food safety ----------
  D.safety = [
    { t: 'Raw meat, chicken and fish', p: ['Use a separate board for raw meat, or cut vegetables first and meat last.', 'Wash your hands with soap after touching raw meat, before you touch anything else.', 'Do not rinse raw chicken. It splashes germs around the sink without making the chicken safer.', 'Keep raw meat on the bottom shelf of the fridge so it cannot drip onto other food.'] },
    { t: 'Is it cooked?', p: ['A cheap instant-read thermometer is the surest way. Push it into the thickest part.', 'Chicken and turkey: 165°F (74°C). Ground meat: 160°F (71°C). Pork: 145°F (63°C), then rest 3 minutes.', 'No thermometer? Cut into the thickest piece: chicken juices run clear and no pink is left.'] },
    { t: 'Thawing', p: ['Thaw in the fridge overnight (a day per 5 lb for big things).', 'In a hurry: seal it in a bag and sit it in cold water, changing the water every 30 minutes.', 'Never thaw meat on the counter.'] },
    { t: 'Leftovers', p: ['Do not leave cooked food out for more than 2 hours (1 hour on a hot day).', 'Cool big pots faster by splitting them into smaller containers.', 'Most cooked food keeps 3 to 4 days in the fridge. Reheat until steaming hot all the way through.', 'When in doubt, throw it out.'] },
    { t: 'In the kitchen', p: ['Turn pan handles in so they cannot be knocked.', 'Keep towels, paper and oven gloves away from burners.', 'A wet oven glove burns: steam goes straight through it. Use dry ones.', 'Grease fire: turn off the heat and cover the pan with a lid or baking sheet. Never water. A fire you cannot cover: get out and call for help.'] },
    { t: 'Allergies', p: ['If you cook for someone with an allergy, read every label: allergens hide in sauces, stocks and spice mixes.', 'Recipe pages show "Contains" with common allergens found in the ingredients, as a reminder only.'] }
  ];

  // ---------- a starter kitchen ----------
  D.kit = {
    tools: [
      ['knife', 'Chef\'s knife', 'One good 8-inch knife does nearly everything. A sharp knife is safer than a dull one.'],
      ['board', 'Cutting board', 'A big plastic or wood one. A second one just for raw meat helps.'],
      ['pan', 'Large frying pan', '10 to 12 inches. Nonstick is easiest to start with.'],
      ['pot', 'Large pot with a lid', 'For pasta, soups and boiling water.'],
      ['small', 'Small pot with a lid', 'For rice, sauces and eggs.'],
      ['sheet', 'Baking sheet', 'A rimmed metal one, for roasting vegetables and sheet-pan dinners.'],
      ['spoons', 'Measuring cups and spoons', 'One set of each.'],
      ['spatula', 'Spatula and wooden spoon', 'A thin flipping spatula and a wooden spoon for stirring.'],
      ['tongs', 'Tongs', 'For turning meat, tossing pasta and grabbing hot things.'],
      ['colander', 'Colander', 'For draining pasta and washing vegetables.'],
      ['bowls', 'Mixing bowls', 'A big one and a small one.'],
      ['therm', 'Instant-read thermometer', 'Cheap, and it ends the guessing about meat.'],
      ['peeler', 'Vegetable peeler', 'Faster and safer than a knife for peeling.'],
      ['grater', 'Box grater', 'For cheese, carrots and zest.'],
      ['gloves', 'Oven gloves', 'Two thick, dry ones.']
    ],
    pantry: [
      ['salt', 'Kosher salt', 'Bigger flakes are easier to pinch. Recipes here assume kosher salt.'],
      ['pepper', 'Black pepper', 'Ground is fine; a grinder is better.'],
      ['oil', 'Olive oil', 'For most cooking and dressings.'],
      ['voil', 'Vegetable oil', 'For high heat and frying.'],
      ['butter', 'Butter', 'Unsalted, kept in the fridge.'],
      ['garlic', 'Garlic', 'A whole head; keep it on the counter.'],
      ['onions', 'Onions', 'Yellow onions, kept somewhere cool and dark.'],
      ['pasta', 'Pasta', 'A long shape and a short shape.'],
      ['rice', 'Rice', 'Long-grain white rice.'],
      ['tomatoes', 'Canned tomatoes', 'Whole or diced, for sauces and soups.'],
      ['stock', 'Stock or broth', 'Chicken or vegetable, in a carton or cubes.'],
      ['flour', 'All-purpose flour', 'For baking and thickening.'],
      ['sugar', 'Sugar', 'White, and brown if you bake.'],
      ['eggs', 'Eggs', 'Keep them in the fridge.'],
      ['soy', 'Soy sauce', 'Salt and flavour for stir-fries and more.'],
      ['vinegar', 'Vinegar or lemons', 'A splash of sour wakes up a flat dish.'],
      ['spices', 'A few spices', 'Garlic powder, paprika, chili powder, cumin and dried oregano cover a lot.']
    ]
  };

  // ---------- the ingredient guide ----------
  // k: words that find it; what it is; look: how to spot it; where: the aisle; pick: choosing a good one; keep: storing it.
  D.ingInfo = [
    { k: ['shallot'], n: 'Shallot', what: 'A small, mild onion with a gentle, sweet taste.', look: 'Like a small, long onion with copper-pink papery skin, often in pairs.', where: 'Produce, near the onions and garlic.', pick: 'Firm and heavy, no soft spots or sprouts.', keep: 'Cool, dry and dark, like onions. Swap: ½ small onion for 1 shallot.' },
    { k: ['scallion', 'green onion', 'spring onion'], n: 'Green onions (scallions)', what: 'Young onions with a long green top. Mild; eaten raw or barely cooked.', look: 'Thin white bulb, long hollow green tops, sold in bunches.', where: 'Produce, with the herbs.', pick: 'Bright green tops, not slimy.', keep: 'Fridge, a week. Stand them in a glass of water to keep longer.' },
    { k: ['leek'], n: 'Leek', what: 'A big, mild onion relative. Only the white and light green parts are used.', look: 'Like a giant green onion, thick as a broom handle.', where: 'Produce, near the onions.', pick: 'Straight and firm with clean white ends.', keep: 'Fridge, a week. Wash well after slicing: grit hides between the layers.' },
    { k: ['garlic'], n: 'Garlic', what: 'A strong, savoury flavour base. A "head" is the whole bulb; a "clove" is one segment.', look: 'A white papery bulb made of many cloves.', where: 'Produce, near the onions. Jars of chopped garlic are in the same aisle or the fridge section.', pick: 'Firm and heavy, no green shoots.', keep: 'On the counter, not the fridge. A whole head keeps for weeks.' },
    { k: ['ginger'], n: 'Fresh ginger', what: 'A spicy, fresh root used in stir-fries, curries and drinks.', look: 'A knobby, beige root with thin skin.', where: 'Produce.', pick: 'Smooth, firm skin, not wrinkled.', keep: 'Fridge for weeks, or freezer for months (grate it frozen). Peel with the edge of a spoon.' },
    { k: ['cilantro', 'coriander leaves'], n: 'Cilantro (coriander)', what: 'A bright, fresh herb used in Mexican and Asian food. Some people find it tastes soapy.', look: 'Flat, frilly leaves; looks like flat parsley but smells strong and citrusy.', where: 'Produce, with the herbs.', pick: 'Bright green, not wilted or slimy.', keep: 'Fridge, stems in a glass of water with a bag over the top.' },
    { k: ['parsley'], n: 'Parsley', what: 'A fresh, mild herb. Flat-leaf (Italian) has more flavour than curly.', look: 'Bright green leaves on long stems, in bunches.', where: 'Produce, with the herbs.', pick: 'Perky and green.', keep: 'Fridge, wrapped in a damp paper towel in a bag.' },
    { k: ['basil'], n: 'Basil', what: 'A sweet, fragrant herb for Italian food, tomatoes and pesto.', look: 'Soft, shiny, bright green leaves.', where: 'Produce, with the herbs, often in a clamshell or with roots on.', pick: 'No black spots.', keep: 'On the counter in a glass of water. The fridge turns it black.' },
    { k: ['thyme'], n: 'Thyme', what: 'A woody herb with tiny leaves, for roasts, soups and stews.', look: 'Thin woody sprigs with tiny leaves.', where: 'Produce, herbs. Dried thyme is in the spice aisle.', pick: 'Green and fragrant.', keep: 'Fridge, a week or two. Strip the leaves by running your fingers down the stem.' },
    { k: ['rosemary'], n: 'Rosemary', what: 'A strong, piney herb for potatoes, lamb and chicken.', look: 'Sprigs with needle-like leaves.', where: 'Produce, herbs.', pick: 'Green, not dry.', keep: 'Fridge, two weeks.' },
    { k: ['bell pepper', 'red pepper', 'green pepper'], n: 'Bell pepper', what: 'A sweet, crunchy pepper. Not spicy. Red, yellow and orange are sweeter than green.', look: 'Big, glossy and blocky.', where: 'Produce.', pick: 'Firm, shiny and heavy, no wrinkles.', keep: 'Fridge, about a week.' },
    { k: ['jalapeño', 'jalapeno', 'chili pepper', 'chile'], n: 'Jalapeño', what: 'A small hot pepper. Most of the heat is in the seeds and white ribs.', look: 'Green, finger-sized and smooth.', where: 'Produce.', pick: 'Firm and glossy.', keep: 'Fridge. Wash hands after cutting and do not touch your eyes.' },
    { k: ['zucchini', 'courgette'], n: 'Zucchini', what: 'A mild summer squash that cooks quickly.', look: 'Long, dark green, like a smooth cucumber.', where: 'Produce.', pick: 'Small to medium, firm, shiny skin.', keep: 'Fridge, a week.' },
    { k: ['eggplant', 'aubergine'], n: 'Eggplant', what: 'A spongy vegetable that turns soft and creamy when cooked.', look: 'Large, glossy and purple-black.', where: 'Produce.', pick: 'Heavy for its size, skin springs back when pressed.', keep: 'Cool counter or fridge, a few days.' },
    { k: ['kale'], n: 'Kale', what: 'A sturdy, dark leafy green. Strip the leaves off the tough stems.', look: 'Dark, crinkly leaves in bunches.', where: 'Produce.', pick: 'Dark and crisp, not yellow.', keep: 'Fridge, a week.' },
    { k: ['spinach'], n: 'Spinach', what: 'A tender leafy green that shrinks a lot when cooked.', look: 'Small round leaves, often in bags or tubs.', where: 'Produce, bagged salads.', pick: 'No slimy leaves.', keep: 'Fridge, a few days. A huge pile cooks down to a handful.' },
    { k: ['avocado'], n: 'Avocado', what: 'A creamy, rich fruit for guacamole, toast and salads.', look: 'Pear-shaped with bumpy dark skin.', where: 'Produce.', pick: 'Ripe when it gives a little to a gentle squeeze. Hard ones ripen on the counter in 2 to 4 days.', keep: 'Counter until ripe, then fridge. Cut ones brown: squeeze lemon on them.' },
    { k: ['lemon'], n: 'Lemon', what: 'Juice and zest (the yellow skin, grated) add brightness. 1 lemon gives about 3 tbsp juice.', look: 'Bright yellow.', where: 'Produce.', pick: 'Heavy, with thin, smooth skin: more juice.', keep: 'Fridge, weeks. Roll it on the counter before squeezing.' },
    { k: ['lime'], n: 'Lime', what: 'Sharper than lemon, for Mexican and Southeast Asian food.', look: 'Small and green.', where: 'Produce.', pick: 'Heavy and slightly soft.', keep: 'Fridge.' },
    { k: ['potato'], n: 'Potatoes', what: 'Russet (floury) for baking and mash; yellow and red (waxy) for roasting and salads.', look: 'Russets are brown and long; yellow and red are smoother.', where: 'Produce.', pick: 'Firm, no green patches or sprouts.', keep: 'Cool, dark place, not the fridge. Cut off green bits.' },
    { k: ['sweet potato'], n: 'Sweet potatoes', what: 'Sweet, orange-fleshed potatoes for roasting and mash.', look: 'Long with copper-orange skin.', where: 'Produce.', pick: 'Firm, smooth skin.', keep: 'Cool, dark place.' },
    { k: ['mushroom'], n: 'Mushrooms', what: 'Earthy and meaty. White and cremini (brown) are the everyday kinds.', look: 'Small caps on stems, in tubs or loose.', where: 'Produce.', pick: 'Dry and firm, not slimy.', keep: 'Fridge in a paper bag. Wipe clean rather than soaking.' },
    { k: ['chicken thigh'], n: 'Chicken thighs', what: 'The dark meat from the leg: juicy and hard to overcook. Bone-in skin-on, or boneless skinless.', look: 'Packs in the meat case.', where: 'Meat counter or meat aisle.', pick: 'Pink, not grey; check the date.', keep: 'Fridge 1 to 2 days, or freeze. Cook to 165°F (74°C).' },
    { k: ['chicken breast'], n: 'Chicken breasts', what: 'White meat: lean, so it dries out if overcooked.', look: 'Large, pale, boneless pieces.', where: 'Meat aisle.', pick: 'Even thickness is easier to cook.', keep: 'Fridge 1 to 2 days, or freeze. Cook to 165°F (74°C).' },
    { k: ['ground beef', 'ground turkey', 'ground pork', 'mince'], n: 'Ground meat', what: 'Meat passed through a grinder. "80/20" means 20% fat: tastier but greasier.', look: 'Packs or tubes in the meat case.', where: 'Meat aisle.', pick: '80/20 or 85/15 for burgers and tacos; leaner for sauces.', keep: 'Fridge 1 to 2 days, or freeze. Cook to 160°F (71°C), no pink.' },
    { k: ['bacon'], n: 'Bacon', what: 'Cured, smoked pork belly strips.', look: 'Packs of striped strips.', where: 'Meat aisle or near the hot dogs.', pick: 'Thick-cut is easier to cook evenly.', keep: 'Fridge a week once open, or freeze. Cook it in a cold pan heated slowly.' },
    { k: ['salmon'], n: 'Salmon', what: 'A rich, pink fish. Cooks in 10 to 15 minutes.', look: 'Pink-orange fillets.', where: 'Seafood counter, or frozen.', pick: 'Smells fresh like the sea, not fishy.', keep: 'Cook the day you buy it, or freeze.' },
    { k: ['shrimp', 'prawn'], n: 'Shrimp', what: 'Cook in 2 to 3 minutes until pink and curled into a C. An O shape means overcooked.', look: 'Grey when raw, pink when cooked.', where: 'Seafood counter, or frozen (often better and cheaper).', pick: 'Frozen raw, peeled and deveined is easiest.', keep: 'Thaw frozen shrimp in cold water in 15 minutes.' },
    { k: ['tofu'], n: 'Tofu', what: 'Pressed soy bean curd. Takes on the flavours you cook it with.', look: 'White blocks in water-filled packs.', where: 'Fridge section near produce.', pick: 'Firm or extra-firm for frying; silken for soups and smoothies.', keep: 'Press out water with a towel before frying.' },
    { k: ['parmesan'], n: 'Parmesan', what: 'A hard, salty Italian cheese, grated over pasta.', look: 'A hard pale wedge, or grated in tubs.', where: 'Cheese section near the deli. The shaker kind is in the pasta aisle but tastes weaker.', pick: 'A wedge grated yourself tastes best.', keep: 'Fridge, wrapped, for weeks.' },
    { k: ['feta'], n: 'Feta', what: 'A salty, crumbly white cheese.', look: 'White blocks or crumbles in tubs.', where: 'Cheese section.', pick: 'Blocks in brine are creamier.', keep: 'Fridge, in its liquid.' },
    { k: ['heavy cream', 'whipping cream', 'double cream'], n: 'Heavy cream', what: 'Thick cream that does not split when boiled. Whips into whipped cream.', look: 'Small cartons.', where: 'Dairy, near the milk.', pick: '"Heavy" or "whipping" both work.', keep: 'Fridge, about a week once open.' },
    { k: ['buttermilk'], n: 'Buttermilk', what: 'Tangy, thin cultured milk for pancakes, biscuits and marinades.', look: 'Cartons near the milk.', where: 'Dairy.', pick: 'Any.', keep: 'Fridge. No buttermilk? 1 cup milk + 1 tbsp lemon juice, wait 5 minutes.' },
    { k: ['kosher salt'], n: 'Kosher salt', what: 'Salt with bigger flakes. Easier to pinch, and less salty by the spoon than table salt.', look: 'Boxes; Diamond Crystal or Morton.', where: 'Baking or spice aisle.', pick: 'Either brand; Morton is saltier by the spoon.', keep: 'Forever. Using table salt instead? Use about half as much.' },
    { k: ['baking soda'], n: 'Baking soda', what: 'Makes baking rise when mixed with something acidic. Not the same as baking powder.', look: 'Small orange box (Arm & Hammer).', where: 'Baking aisle.', pick: 'Any.', keep: 'Pantry, 6 months once open.' },
    { k: ['baking powder'], n: 'Baking powder', what: 'Makes baking rise. Has its own acid built in. Not the same as baking soda.', look: 'Small can (Clabber Girl, Rumford).', where: 'Baking aisle.', pick: 'Check the date: old powder does not work.', keep: 'Pantry, 6 months once open.' },
    { k: ['cornstarch', 'cornflour'], n: 'Cornstarch', what: 'A white powder that thickens sauces. Mix with cold water first.', look: 'Yellow box or tub.', where: 'Baking aisle.', pick: 'Any.', keep: 'Pantry, forever.' },
    { k: ['all-purpose flour', 'flour'], n: 'All-purpose flour', what: 'Everyday white flour for baking and thickening.', look: 'Paper bags, 2 to 5 lb.', where: 'Baking aisle.', pick: 'Bleached or unbleached both work.', keep: 'Pantry in a sealed container.' },
    { k: ['brown sugar'], n: 'Brown sugar', what: 'Sugar with molasses: moist and caramel-flavoured.', look: 'Bags or boxes, light or dark.', where: 'Baking aisle.', pick: 'Light for most recipes.', keep: 'Sealed. Gone hard? Microwave with a damp paper towel for 20 seconds.' },
    { k: ['vanilla'], n: 'Vanilla extract', what: 'A flavouring for baking. A little goes a long way.', look: 'Small brown bottles.', where: 'Baking aisle, near the spices.', pick: '"Pure" tastes better than "imitation".', keep: 'Pantry, years.' },
    { k: ['soy sauce'], n: 'Soy sauce', what: 'Salty, savoury sauce made from soybeans.', look: 'Dark brown in bottles.', where: 'International or Asian aisle.', pick: 'Low-sodium gives you more control.', keep: 'Pantry, or fridge once open.' },
    { k: ['fish sauce'], n: 'Fish sauce', what: 'A very salty, savoury sauce for Thai and Vietnamese food. Smells strong; tastes great in food.', look: 'Thin, amber liquid in bottles.', where: 'Asian aisle.', pick: 'Red Boat or Three Crabs.', keep: 'Pantry, a long time.' },
    { k: ['sesame oil'], n: 'Toasted sesame oil', what: 'A nutty oil used a few drops at a time for flavour, not for frying.', look: 'Small bottles of dark amber oil.', where: 'Asian aisle.', pick: '"Toasted" is the flavour one.', keep: 'Fridge once open.' },
    { k: ['coconut milk'], n: 'Coconut milk', what: 'Rich, creamy liquid from coconut for curries and soups. Not the drinking kind.', look: 'Cans.', where: 'Asian or international aisle.', pick: 'Full-fat for curries.', keep: 'Shake the can. Leftovers: fridge 4 days, or freeze.' },
    { k: ['stock', 'broth'], n: 'Stock or broth', what: 'Flavoured liquid for soups, sauces and rice. Stock and broth can be swapped.', look: 'Cartons, cans, cubes or jars of paste.', where: 'Soup aisle.', pick: 'Low-sodium lets you control the salt. Paste (Better Than Bouillon) keeps longest.', keep: 'Open cartons: fridge 5 days. Freeze leftovers in ice cube trays.' },
    { k: ['canned tomatoes', 'whole tomatoes', 'diced tomatoes', 'crushed tomatoes'], n: 'Canned tomatoes', what: 'Tomatoes picked ripe and canned. Often better than fresh for sauces.', look: 'Cans: whole, diced, crushed or puree.', where: 'Canned vegetables or pasta sauce aisle.', pick: 'Whole tomatoes are the most flexible.', keep: 'Pantry. Leftovers in a container in the fridge, 4 days.' },
    { k: ['tomato paste'], n: 'Tomato paste', what: 'Very thick, concentrated tomato. Cook it for a minute in oil to deepen the flavour.', look: 'Small cans or tubes.', where: 'Canned tomatoes.', pick: 'Tubes keep in the fridge after opening.', keep: 'Freeze leftover spoonfuls on wrap.' },
    { k: ['chickpea', 'garbanzo'], n: 'Chickpeas', what: 'Round, nutty beans for hummus, curries and salads.', look: 'Cans or dried bags.', where: 'Canned beans.', pick: 'Canned is easiest.', keep: 'Drain and rinse before using.' },
    { k: ['black beans', 'kidney beans', 'white beans', 'cannellini', 'beans'], n: 'Canned beans', what: 'Cooked beans ready to use. Drain and rinse to wash off the salty liquid.', look: 'Cans.', where: 'Canned beans, often near the Mexican foods.', pick: 'Any brand.', keep: 'Pantry. A 15 oz can is about 1½ cups drained.' },
    { k: ['quinoa'], n: 'Quinoa', what: 'A small seed cooked like rice. Rinse first or it tastes bitter.', look: 'Tiny beige or red beads.', where: 'Rice and grains aisle.', pick: 'Pre-rinsed saves a step.', keep: 'Pantry.' },
    { k: ['cumin'], n: 'Ground cumin', what: 'A warm, earthy spice for Mexican, Indian and Middle Eastern food.', look: 'Brown powder in a jar.', where: 'Spice aisle.', pick: 'Any.', keep: 'Spices lose flavour after about a year.' },
    { k: ['paprika'], n: 'Paprika', what: 'Ground sweet red pepper. "Smoked" paprika tastes smoky; plain is mild.', look: 'Red powder.', where: 'Spice aisle.', pick: 'Smoked paprika is a great one to own.', keep: 'Pantry.' },
    { k: ['chili powder'], n: 'Chili powder', what: 'A spice mix of ground chili, cumin and garlic for chili and tacos. Mild.', look: 'Red-brown powder.', where: 'Spice aisle.', pick: 'Any.', keep: 'Pantry.' },
    { k: ['red pepper flakes', 'chili flakes'], n: 'Red pepper flakes', what: 'Dried crushed chili. Spicy: start with a pinch.', look: 'Red flakes with seeds.', where: 'Spice aisle.', pick: 'Any.', keep: 'Pantry.' },
    { k: ['oregano'], n: 'Dried oregano', what: 'A herb for Italian and Mexican food. Dried is used more than fresh.', look: 'Green crumbled leaves.', where: 'Spice aisle.', pick: 'Any.', keep: 'Pantry, a year.' },
    { k: ['bay leaf', 'bay leaves'], n: 'Bay leaves', what: 'Dried leaves added to soups and stews for depth. Take them out before eating.', look: 'Whole dried green leaves.', where: 'Spice aisle.', pick: 'Any.', keep: 'Pantry.' },
    { k: ['cinnamon'], n: 'Cinnamon', what: 'A sweet, warm spice for baking and oatmeal.', look: 'Brown powder or rolled bark sticks.', where: 'Spice aisle.', pick: 'Ground is the everyday one.', keep: 'Pantry.' },
    { k: ['panko', 'breadcrumbs'], n: 'Panko breadcrumbs', what: 'Large, airy Japanese breadcrumbs: crunchier than regular.', look: 'Bags or canisters of white flakes.', where: 'Near the breadcrumbs, or the Asian aisle.', pick: 'Plain panko.', keep: 'Pantry.' },
    { k: ['tortilla'], n: 'Tortillas', what: 'Flat breads for tacos and wraps. Corn (small) or flour (soft, bigger).', look: 'Stacks in bags.', where: 'Bread aisle or Mexican aisle; some are in the fridge section.', pick: 'Corn for tacos, flour for burritos.', keep: 'Warm them in a dry pan so they do not crack.' },
    { k: ['egg'], n: 'Eggs', what: 'Recipes mean large eggs unless they say otherwise.', look: 'Cartons of 12.', where: 'Dairy section.', pick: 'Open the carton: no cracked eggs.', keep: 'Fridge, in the carton, for weeks. Older eggs peel easier when boiled.' },
    { k: ['butter'], n: 'Butter', what: 'Recipes usually mean unsalted, so you control the salt. A US stick is ½ cup.', look: 'Boxes of 4 sticks.', where: 'Dairy section.', pick: 'Unsalted for baking.', keep: 'Fridge, or freezer for months. Softened means it dents when pressed, about 1 hour out of the fridge.' },
    { k: ['yogurt', 'greek yogurt'], n: 'Yogurt', what: 'Greek yogurt is thick; regular is thinner.', look: 'Tubs.', where: 'Dairy.', pick: 'Plain, unsweetened for cooking.', keep: 'Fridge.' },
    { k: ['olive oil'], n: 'Olive oil', what: '"Extra virgin" has the most flavour, for dressings and most cooking.', look: 'Green-gold oil in bottles.', where: 'Oil aisle.', pick: 'A dark bottle keeps it fresh.', keep: 'Pantry, away from the stove.' },
    { k: ['vegetable oil', 'canola oil', 'neutral oil'], n: 'Vegetable oil', what: 'A plain oil for high heat and frying. Canola, sunflower or vegetable are all fine.', look: 'Clear yellow oil.', where: 'Oil aisle.', pick: 'Any.', keep: 'Pantry.' },
    { k: ['honey'], n: 'Honey', what: 'A natural sweetener.', look: 'Golden syrup in bottles.', where: 'Near the peanut butter or baking aisle.', pick: 'Any.', keep: 'Pantry forever. Crystallised? Warm the jar in hot water.' },
    { k: ['spaghetti', 'pasta', 'penne', 'rigatoni', 'linguine'], n: 'Dried pasta', what: 'Boil in plenty of salted water. 2 oz dry is about one serving.', look: 'Boxes and bags.', where: 'Pasta aisle.', pick: 'Any shape the recipe says, or one close to it.', keep: 'Pantry, a year or more.' },
    { k: ['rice'], n: 'Rice', what: 'Long-grain (fluffy), jasmine and basmati (fragrant), short-grain (sticky).', look: 'Bags.', where: 'Rice aisle.', pick: 'Long-grain white is the everyday rice.', keep: 'Pantry. Cooked rice: fridge within an hour, eat within 3 days.' }
  ];
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
