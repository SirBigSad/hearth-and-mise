// Hearth & Mise: "What's new in this build". Give it a new id and items in every release. In node, prints the
// release notes for the Releases page (the workflow runs it).
(function (HM) {
  'use strict';
  HM.NEWS = {
    id: 'krlink1',
    title: 'Tap through to Kroger',
    items: [
      'Prices from Kroger now link to the product: tap a price with a little ↗ on the grocery list, a product on Sales or Find cheaper, or See it at Kroger on a price.',
      'It opens the product on kroger.com, or in the Kroger app if it is on your phone.',
      'Better matches: a food like molasses is no longer matched to molasses cookies, candy or ice cream.',
      'Prices you already have get their link the next time they are looked up (Check now on Sales, or Fill in prices).',
      'Also new: tools in steps are underlined in green; tap one for a drawing and what it is for.'
    ]
  };
  if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
    var n = process.env.GITHUB_RUN_NUMBER || '';
    console.log('## Hearth & Mise build ' + n + '\n\n**' + HM.NEWS.title + '**\n\n' + HM.NEWS.items.map(function (x) { return '- ' + x; }).join('\n'));
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
