// Hearth & Mise: "What's new in this build". Give it a new id and items in every release. In node, prints the
// release notes for the Releases page (the workflow runs it).
(function (HM) {
  'use strict';
  HM.NEWS = {
    id: 'krcart1',
    title: 'Add to your Kroger cart',
    items: [
      'The grocery list has an Add to Kroger cart button: what is still to buy goes into your own Kroger cart, as the products your prices came from.',
      'Change how many of each, or tap a row to leave it out. Foods with no Kroger product yet can be found right there.',
      'The first time, sign in to your Kroger account in a window inside the app. Before that, add the Cart API and the redirect address shown on the page to your app at developer.kroger.com.',
      'It only fills the cart. You pick pickup or delivery and pay in the Kroger app, and can check the items off your list.',
      'From the last build: Kroger searches look for the food itself, and wrong products are flagged on Prices.'
    ]
  };
  if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
    var n = process.env.GITHUB_RUN_NUMBER || '';
    console.log('## Hearth & Mise build ' + n + '\n\n**' + HM.NEWS.title + '**\n\n' + HM.NEWS.items.map(function (x) { return '- ' + x; }).join('\n'));
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
