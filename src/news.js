// Hearth & Mise: "What's new in this build". Give it a new id and items in every release. In node, prints the
// release notes for the Releases page (the workflow runs it).
(function (HM) {
  'use strict';
  HM.NEWS = {
    id: 'krmatch1',
    title: 'Better Kroger matches',
    items: [
      'Kroger searches look for the food itself: "very fresh bananas" are bananas, "zest of 1 orange" is an orange, "ground cloves" are cloves.',
      'Molasses is no longer matched to molasses cookies, an orange to orange juice, or garlic to garlic powder, unless the recipe asks for it.',
      'When nothing fits, it tries a simpler search (orange zest, then an orange) before giving up.',
      'Prices saved from the wrong product are marked "Wrong product?" on Prices, with Look them up again to fix them.',
      'From the last build: swipe a food right on a recipe, the grocery list or Prices to open its Kroger page.'
    ]
  };
  if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
    var n = process.env.GITHUB_RUN_NUMBER || '';
    console.log('## Hearth & Mise build ' + n + '\n\n**' + HM.NEWS.title + '**\n\n' + HM.NEWS.items.map(function (x) { return '- ' + x; }).join('\n'));
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
