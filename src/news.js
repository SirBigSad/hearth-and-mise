// Hearth & Mise: "What's new in this build". Give it a new id and items in every release. In node, prints the
// release notes for the Releases page (the workflow runs it).
(function (HM) {
  'use strict';
  HM.NEWS = {
    id: 'krswipe1',
    title: 'Swipe a food to Kroger',
    items: [
      'Swipe a food to the right on a recipe, the grocery list or Prices, and its Kroger page opens.',
      'A little Kroger tag shows behind the row as you swipe; let go past it to open the page.',
      'Settings, Grocery, Get all Kroger pages finds the exact product for every food you cook and buy, and keeps them.',
      'A food with no page yet opens a Kroger search for it, so swiping works even before Kroger is set up.',
      'Also from the last build: tap a Kroger price with a little ↗ to open the product.'
    ]
  };
  if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
    var n = process.env.GITHUB_RUN_NUMBER || '';
    console.log('## Hearth & Mise build ' + n + '\n\n**' + HM.NEWS.title + '**\n\n' + HM.NEWS.items.map(function (x) { return '- ' + x; }).join('\n'));
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
