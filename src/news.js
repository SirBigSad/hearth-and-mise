// Hearth & Mise: "What's new in this build". Give it a new id and items in every release. In node, prints the
// release notes for the Releases page (the workflow runs it).
(function (HM) {
  'use strict';
  HM.NEWS = {
    id: 'gear1',
    title: 'Kitchen equipment',
    items: [
      'Tools in steps are underlined in green, like cooking words: a whisk, a Dutch oven, a baking sheet, a colander and about 45 more.',
      'Tap one to see a drawing of it, what it is, what it\'s for, a tip, and what to use if you don\'t have one.',
      'Read it all first shows the tools to get out before you start, and Before you start\'s "You\'ll need" list is tappable.',
      'A new Kitchen equipment guide (Kitchen tools, Guides) lists them all by pans, baking, hand tools, cutting and measuring, machines and wraps, with search.',
      '"Whisk the eggs" stays a cooking word; "with a whisk" is the tool.'
    ]
  };
  if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
    var n = process.env.GITHUB_RUN_NUMBER || '';
    console.log('## Hearth & Mise build ' + n + '\n\n**' + HM.NEWS.title + '**\n\n' + HM.NEWS.items.map(function (x) { return '- ' + x; }).join('\n'));
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
