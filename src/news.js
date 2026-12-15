// Hearth & Mise: "What's new in this build". Give it a new id and items in every release. In node, prints the
// release notes for the Releases page (the workflow runs it).
(function (HM) {
  'use strict';
  HM.NEWS = {
    id: 'first',
    title: 'The first build',
    items: [
      'Your recipe library with search by title, ingredient lists ("with eggs, pecorino") and feelings ("warming broth"), plus filters.',
      'Recipe pages that scale from ¼× to 10× and switch between US and metric, inside the steps too.',
      'Cook Mode: one big step at a time on a dark screen that stays on, tap-to-start timers, waving and voice.',
      'Import from a link, paste a whole recipe, or scan a card or cookbook page with the camera.',
      'A grocery list sorted by aisle that adds up the same food across recipes and leaves off your staples.',
      'A meal plan with leftovers, collections and smart collections, a cook journal, notes on any line, and every edit kept as a version.',
      'Backups, Markdown, recipe data and Paprika exports, and printing to index cards, pages or a whole cookbook.'
    ]
  };
  if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
    var n = process.env.GITHUB_RUN_NUMBER || '';
    console.log('## Hearth & Mise build ' + n + '\n\n**' + HM.NEWS.title + '**\n\n' + HM.NEWS.items.map(function (x) { return '- ' + x; }).join('\n'));
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
