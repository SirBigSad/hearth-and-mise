// Hearth & Mise: "What's new in this build". Give it a new id and items in every release. In node, prints the
// release notes for the Releases page (the workflow runs it).
(function (HM) {
  'use strict';
  HM.NEWS = {
    id: 'decide1',
    title: 'Deciding, saving and remembering',
    items: [
      'Dinner roulette: one tap picks tonight\'s dinner. Choose quick, easy, cheap or "use what I have", and spin again.',
      'Fill the week: dinners for every open day, with no repeats and fresh food used twice. Tap a day to swap it.',
      'A weekly food budget on the Plan. Fill the week keeps under it.',
      'The grocery list shows what it will cost, in whole packages, with a price on each item.',
      'Kroger sales: once a day, the app checks what you cook for sales and puts a card on the Library.',
      'Find cheaper at Kroger: a cheaper match for the same amount, like the store brand or a bigger pack.',
      'Prices keep their history, so you can see what went up.',
      'How did it taste? Say so at the end of Cook Mode and get a fix now, and a reminder next time.',
      'What done looks like: drawings for steak, chicken, eggs, pasta, onions and more, right from the step.',
      'A cooking diary with your photos, a year in review, and any recipe as a picture to share.'
    ]
  };
  if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
    var n = process.env.GITHUB_RUN_NUMBER || '';
    console.log('## Hearth & Mise build ' + n + '\n\n**' + HM.NEWS.title + '**\n\n' + HM.NEWS.items.map(function (x) { return '- ' + x; }).join('\n'));
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
