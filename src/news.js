// Hearth & Mise: "What's new in this build". Give it a new id and items in every release. In node, prints the
// release notes for the Releases page (the workflow runs it).
(function (HM) {
  'use strict';
  HM.NEWS = {
    id: 'guard1',
    title: 'Fewer mistakes',
    items: [
      'A check-up on every recipe: foods the steps use that aren\'t listed, ingredients never used, an oven with no temperature, odd amounts of baking soda.',
      'Read it all first: before Cook Mode, everything to know and every step in one list.',
      'What to take out of the fridge ahead, with a reminder, and waits like chilling or rising flagged up front.',
      'Pantry amounts: recipes warn when you don\'t have enough.',
      'Warnings in steps when the order matters, and when you must not walk away (leave the app there and a timer calls you back).',
      'Cook Mode asks a quick check before the next step, and in baking, whether each ingredient is measured. Big timer buttons on every step.',
      'Baking in grams, soda vs powder tags, your pan, high altitude, and Baking problems in Help.',
      'Making more or less says what else changes. Common mistakes for each kind of dish.',
      'Oops: note what went wrong on a step and it reminds you next time. A Mistake notebook and a last-time card.',
      'Six baking lessons (11 to 16), new drawings for creaming, peaks, caramel and rising, Seasoning and Why it works guides, and swaps that warn when they fail in baking.'
    ]
  };
  if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
    var n = process.env.GITHUB_RUN_NUMBER || '';
    console.log('## Hearth & Mise build ' + n + '\n\n**' + HM.NEWS.title + '**\n\n' + HM.NEWS.items.map(function (x) { return '- ' + x; }).join('\n'));
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
