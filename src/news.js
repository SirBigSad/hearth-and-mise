// Hearth & Mise: "What's new in this build". Give it a new id and items in every release. In node, prints the
// release notes for the Releases page (the workflow runs it).
(function (HM) {
  'use strict';
  HM.NEWS = {
    id: 'learn1',
    title: 'Learn to cook, and Kroger prices',
    items: [
      'Beginner help is on for everyone (turn it off in Settings): plain tips under steps, and Cook Mode shows one small bit of a step at a time.',
      'Learn to cook: 10 short lessons, each with an easy recipe to make. A lesson is done when you cook its recipe.',
      'Every recipe says Easy, Medium or Harder, and why. "Easy first" on the Library puts the simple ones on top.',
      'A "Before you start" card on each recipe: the tools, the skills, and what to do first.',
      'Guides: knife cuts with drawings, measuring, heat, food safety, a starter kitchen checklist, and what common ingredients are (tap the ? next to an ingredient).',
      'Help in Cook Mode for when something goes wrong: too salty, burnt, runny, stuck and more.',
      '"While you wait" hints in Cook Mode tell you what to do during a long step.',
      '10 easy recipes were added to your library: eggs, pasta, rice, a grilled cheese and more.',
      'Kroger prices: add your free Kroger codes in Settings, pick your store, and fill in prices for a recipe or your whole price list. Not tried against Kroger yet.'
    ]
  };
  if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
    var n = process.env.GITHUB_RUN_NUMBER || '';
    console.log('## Hearth & Mise build ' + n + '\n\n**' + HM.NEWS.title + '**\n\n' + HM.NEWS.items.map(function (x) { return '- ' + x; }).join('\n'));
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
