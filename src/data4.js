// Hearth & Mise: more teaching content. How it tasted and what to do about it, and what "done" looks like.
(function (HM) {
  'use strict';
  var D = HM.D = HM.D || {};

  // ---------- taste and adjust ----------
  // Picked on the end card of Cook Mode. "now" fixes the plate in front of you; "next" goes on the recipe for next time.
  D.taste = [
    { id: 'right', w: 'Just right', now: '', next: '' },
    { id: 'bland', w: 'Bland', now: 'Add salt a small pinch at a time, stir and taste again. If it is still flat, a squeeze of lemon or a splash of vinegar wakes it up.',
      next: 'Salt a little at each stage, not only at the end, and taste before you serve.' },
    { id: 'salty', w: 'Too salty', now: 'Add more of everything else: more liquid in a soup, more pasta, rice or vegetables. A little lemon, cream or a pinch of sugar hides salt too.',
      next: 'Use less salt at first, and taste before adding more. Stock, soy sauce, cheese and bacon are already salty.' },
    { id: 'sour', w: 'Too sour', now: 'Add a pinch of sugar or a little honey, or something creamy like butter, cream or yogurt.',
      next: 'Add the lemon, vinegar or tomatoes a little at a time.' },
    { id: 'sweet', w: 'Too sweet', now: 'Add a squeeze of lemon or a splash of vinegar, and a pinch of salt.',
      next: 'Use a little less sugar or honey.' },
    { id: 'hot', w: 'Too spicy', now: 'Serve with something cool: yogurt, sour cream, rice, bread, or a squeeze of lime. Water does not help much; milk does.',
      next: 'Use half the chilli, and take the seeds out of fresh chillies.' },
    { id: 'rich', w: 'Too heavy or greasy', now: 'A squeeze of lemon or a little vinegar cuts through. Spoon off fat that sits on top.',
      next: 'Use a little less butter, oil or cream, and pour off fat from the pan after browning meat.' },
    { id: 'dry', w: 'Dry', now: 'Add a sauce, a spoon of the cooking liquid, a little butter or a drizzle of oil.',
      next: 'Take it off the heat sooner. A thermometer helps with meat. Let meat rest before cutting.' },
    { id: 'bitter', w: 'Bitter or burnt', now: 'Leave any burnt bits in the pan; do not scrape them in. A little sugar, salt or fat softens bitterness.',
      next: 'Use a lower heat and stir more often. Garlic burns fast: add it later.' },
    { id: 'raw', w: 'Underdone', now: 'Put it back on the heat or in the oven for a few more minutes, then check again.',
      next: 'Give it a little longer, or cut pieces smaller so they cook through.' }
  ];

  // ---------- what done looks like ----------
  // Each group has drawings (pic: the kind of drawing and its colours) and words. k: words in a step that bring it up.
  D.looks = [
    { id: 'steak', title: 'Steak', k: ['steak', 'sirloin', 'ribeye', 'rib-eye', 'filet', 'tenderloin', 'strip', 'flank', 'skirt', 'lamb chop'],
      why: 'Cut into the thickest part, or better, use a thermometer. It rises about 5°F while it rests.',
      items: [
        { name: 'Rare', temp: '125°F · 52°C', look: 'Cool red middle. Soft, like the base of your thumb.', pic: ['steak', '#B3263A', 0.12] },
        { name: 'Medium rare', temp: '135°F · 57°C', look: 'Warm red-pink middle. Most cooks aim here.', pic: ['steak', '#C8445A', 0.18] },
        { name: 'Medium', temp: '145°F · 63°C', look: 'Pink middle, firmer when pressed.', pic: ['steak', '#D9798A', 0.26] },
        { name: 'Medium well', temp: '150°F · 66°C', look: 'A thin line of pink.', pic: ['steak', '#C9968F', 0.36] },
        { name: 'Well done', temp: '160°F · 71°C', look: 'Brown all the way through. Firm.', pic: ['steak', '#A37D6A', 0.5] }
      ] },
    { id: 'chicken', title: 'Chicken', k: ['chicken', 'turkey', 'thigh', 'thighs', 'breast', 'breasts', 'drumstick', 'wings'],
      why: 'Chicken is never served pink. Cut into the thickest part, next to the bone if there is one.',
      items: [
        { name: 'Not done yet', temp: 'under 165°F · 74°C', look: 'Pink, shiny and wet in the middle. Juices run pink. Keep cooking.', pic: ['chicken', '#E9A9A0', 0] },
        { name: 'Done', temp: '165°F · 74°C', look: 'White all the way through, juices run clear. Thighs can show a little pink near the bone and still be done at 175°F.', pic: ['chicken', '#F3E6D6', 1] }
      ] },
    { id: 'eggs', title: 'Boiled eggs', k: ['boil the eggs', 'hard-boiled', 'hard boiled', 'soft-boiled', 'soft boiled', 'boiled egg', 'eggs into boiling', 'jammy'],
      why: 'Lower eggs into water that is already boiling, then start the timer. Cool them in cold water.',
      items: [
        { name: 'Soft', temp: '6 minutes', look: 'Set white, runny yolk. For toast soldiers.', pic: ['egg', '#F2A516', 1] },
        { name: 'Jammy', temp: '7 to 8 minutes', look: 'Yolk thick and sticky in the middle. For ramen and salads.', pic: ['egg', '#F0A92B', 0.5] },
        { name: 'Hard', temp: '10 to 11 minutes', look: 'Firm, pale yellow yolk all the way through. A green ring means it went too long.', pic: ['egg', '#F6D36B', 0] }
      ] },
    { id: 'fried', title: 'Fried eggs', k: ['fry the egg', 'fried egg', 'crack the egg', 'crack an egg', 'sunny', 'over easy'],
      why: 'Medium-low heat and a little butter or oil. Cover the pan to set the top without flipping.',
      items: [
        { name: 'Sunny side up', temp: 'about 3 minutes', look: 'White set, yolk still bright and runny. Not flipped.', pic: ['fried', '#F2A516', 1] },
        { name: 'Over easy', temp: '+ 30 seconds flipped', look: 'Flipped briefly. Yolk runny under a thin film.', pic: ['fried', '#EFB44A', 0.6] },
        { name: 'Over hard', temp: '+ 2 minutes flipped', look: 'Yolk cooked firm all the way through.', pic: ['fried', '#F3CF6A', 0] }
      ] },
    { id: 'scrambled', title: 'Scrambled eggs', k: ['scramble', 'scrambled'],
      why: 'Take them off the heat while they still look a little wet: they keep cooking on the plate.',
      items: [
        { name: 'Too soon', temp: '', look: 'Runny liquid egg still in the pan.', pic: ['scram', '#F6DA7A', 0] },
        { name: 'Just right', temp: '', look: 'Soft, shiny curds, a little wet. Take it off now.', pic: ['scram', '#F3CD55', 1] },
        { name: 'Too far', temp: '', look: 'Dry, rubbery and brown in spots. Lower heat next time.', pic: ['scram', '#E2B54A', 2] }
      ] },
    { id: 'pasta', title: 'Pasta', k: ['pasta', 'spaghetti', 'penne', 'linguine', 'fettuccine', 'rigatoni', 'macaroni', 'noodles'],
      why: 'Start tasting 2 minutes before the time on the box. Bite a piece and look at the middle.',
      items: [
        { name: 'Not yet', temp: '', look: 'Hard and chalky. A wide white core in the middle.', pic: ['pasta', '#EBD9A8', 0.5] },
        { name: 'Al dente', temp: '', look: 'Tender with a little bite. A tiny white dot in the middle. Perfect for sauce.', pic: ['pasta', '#EBD9A8', 0.14] },
        { name: 'Soft', temp: '', look: 'No bite at all; it starts to fall apart. Drain sooner next time.', pic: ['pasta', '#F1E3BA', 0] }
      ] },
    { id: 'rice', title: 'Rice', k: ['rice'],
      why: 'Keep the lid on while it cooks, then let it sit 5 minutes off the heat before you fluff it.',
      items: [
        { name: 'Not yet', temp: '', look: 'Water still bubbling at the bottom, grains hard in the middle.', pic: ['rice', '#F4EEDD', 0] },
        { name: 'Done', temp: '', look: 'Water gone, little holes on top, grains soft. Fluff with a fork.', pic: ['rice', '#FBF8EF', 1] }
      ] },
    { id: 'onion', title: 'Onions', k: ['onion', 'onions', 'shallot', 'shallots'],
      why: 'Recipes say soft, golden or caramelised: three different stops. Stir now and then.',
      items: [
        { name: 'Soft', temp: '5 to 8 minutes', look: 'See-through and floppy, hardly any colour.', pic: ['onion', '#EFE4BE', 0] },
        { name: 'Golden', temp: '10 to 15 minutes', look: 'Light brown at the edges, sweet smell.', pic: ['onion', '#D9A85A', 1] },
        { name: 'Caramelised', temp: '30 to 45 minutes', look: 'Deep brown all over, jammy and very sweet. Low heat, stir often.', pic: ['onion', '#9A5B2B', 2] }
      ] },
    { id: 'garlic', title: 'Garlic', k: ['garlic'],
      why: 'Garlic goes from perfect to burnt in seconds. Keep it moving and add the next thing right away.',
      items: [
        { name: 'Just right', temp: '30 to 60 seconds', look: 'Smells great, pale gold at most.', pic: ['garlic', '#F0DFA6', 0] },
        { name: 'Burnt', temp: '', look: 'Dark brown and bitter. Start the garlic again; it will spoil the dish.', pic: ['garlic', '#7A4A22', 1] }
      ] },
    { id: 'pancake', title: 'Pancakes', k: ['pancake', 'pancakes', 'griddle', 'batter onto'],
      why: 'Flip once. Pressing them flat makes them tough.',
      items: [
        { name: 'Ready to flip', temp: '', look: 'Bubbles pop and stay open, the edges look dry.', pic: ['pancake', '#EBCB8B', 0] },
        { name: 'Done', temp: '', look: 'Golden brown on both sides, springs back when pressed.', pic: ['pancake', '#C98B45', 1] }
      ] },
    { id: 'bread', title: 'Bread and cakes', k: ['bake until', 'toothpick', 'skewer', 'hollow', 'golden brown'],
      why: 'Ovens differ. Check 5 minutes early.',
      items: [
        { name: 'Cake not yet', temp: '', look: 'A toothpick in the middle comes out wet.', pic: ['pick', '#C9A06A', 0] },
        { name: 'Cake done', temp: '', look: 'The toothpick comes out clean or with a few crumbs. The top springs back.', pic: ['pick', '#C9A06A', 1] },
        { name: 'Bread done', temp: '200°F · 93°C inside', look: 'Deep golden crust. Sounds hollow when you knock the bottom.', pic: ['loaf', '#B9783B', 1] }
      ] },
    { id: 'fish', title: 'Fish', k: ['fish', 'salmon', 'cod', 'tilapia', 'halibut', 'trout', 'fillet'],
      why: 'Fish cooks fast. Check at the thickest part with a fork.',
      items: [
        { name: 'Not yet', temp: 'under 145°F · 63°C', look: 'See-through and shiny in the middle, does not flake.', pic: ['fish', '#E7907F', 0] },
        { name: 'Done', temp: '145°F · 63°C', look: 'No longer see-through, flakes apart with a fork.', pic: ['fish', '#F4C3A8', 1] }
      ] },
    { id: 'shrimp', title: 'Shrimp', k: ['shrimp', 'prawn', 'prawns'],
      why: 'Shrimp take only 2 to 3 minutes. Pull them as soon as they turn.',
      items: [
        { name: 'Not yet', temp: '', look: 'Grey and see-through, straight.', pic: ['shrimp', '#B9B8AE', 2] },
        { name: 'Done', temp: '', look: 'Pink and white, curled into a C.', pic: ['shrimp', '#F08A62', 1] },
        { name: 'Overdone', temp: '', look: 'Curled tight into an O, rubbery.', pic: ['shrimp', '#F08A62', 0] }
      ] }
  ];
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
