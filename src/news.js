// Hearth & Mise: "What's new in this build". Give it a new id and items in every release. In node, prints the
// release notes for the Releases page (the workflow runs it).
(function (HM) {
  'use strict';
  HM.NEWS = {
    id: 'shop1',
    title: 'Shopping, start to finish',
    items: [
      'Kroger aisles: the grocery list in the order of your store\'s aisles, with Find aisles for the ones it does not know.',
      'Start shopping: big rows, the screen stays on, and a running total of what is in the cart. Done shopping saves what you paid.',
      'Scan a receipt: prices become what you really paid, the food goes in the pantry and off the list, and the shop goes in Spending.',
      'What you check off goes in your pantry with the day you bought it.',
      'Tell me when it\'s on sale: on any price, the phone checks your Kroger once a day, even with the app closed.',
      'Spending: this week, this month and the last 8 weeks, next to your budget.'
    ]
  };
  if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
    var n = process.env.GITHUB_RUN_NUMBER || '';
    console.log('## Hearth & Mise build ' + n + '\n\n**' + HM.NEWS.title + '**\n\n' + HM.NEWS.items.map(function (x) { return '- ' + x; }).join('\n'));
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
