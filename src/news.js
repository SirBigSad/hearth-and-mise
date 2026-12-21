// Hearth & Mise: "What's new in this build". Give it a new id and items in every release. In node, prints the
// release notes for the Releases page (the workflow runs it).
(function (HM) {
  'use strict';
  HM.NEWS = {
    id: 'home4',
    title: 'On your home screen',
    items: [
      'A home screen widget: tonight\'s dinner and when to start, the grocery list count, a running timer counting down, and leftovers to eat soon. Long-press the home screen, Widgets, Hearth & Mise.',
      'Weekly backups: once a week everything, photos included, is saved to Download/Hearth & Mise on your phone. The newest 4 are kept. Settings, Your recipes.',
      'Also new: cook two recipes at once, scale to what you have, make a recipe dairy-free, gluten-free, cheaper or lighter, leftover makeovers, and a sideways layout.'
    ]
  };
  if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
    var n = process.env.GITHUB_RUN_NUMBER || '';
    console.log('## Hearth & Mise build ' + n + '\n\n**' + HM.NEWS.title + '**\n\n' + HM.NEWS.items.map(function (x) { return '- ' + x; }).join('\n'));
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
