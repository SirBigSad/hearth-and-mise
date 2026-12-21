// Hearth & Mise: "What's new in this build". Give it a new id and items in every release. In node, prints the
// release notes for the Releases page (the workflow runs it).
(function (HM) {
  'use strict';
  HM.NEWS = {
    id: 'cook3',
    title: 'Cooking smarter',
    items: [
      'Cook two at once: on the Meal timeline, Cook both together gives one Cook Mode with every step in the right order, each marked with its dish.',
      'Scale to what I have: say you have 1.5 lb of chicken or 3 eggs, and the whole recipe is sized to it.',
      'Make it dairy-free, gluten-free, cheaper or lighter: every swap with a tip, the steps changed too, saved as your own copy.',
      'Leftovers: ideas to turn them into something new, like fried rice, quesadillas or soup, with your own recipes that fit.',
      'Sideways or on a tablet: ingredients beside the steps on recipes and in Cook Mode.',
      'Also new: thaw and dinner reminders, prep day, big meal clashes, sides, people you cook for, and cook time worked out from prep and total.'
    ]
  };
  if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
    var n = process.env.GITHUB_RUN_NUMBER || '';
    console.log('## Hearth & Mise build ' + n + '\n\n**' + HM.NEWS.title + '**\n\n' + HM.NEWS.items.map(function (x) { return '- ' + x; }).join('\n'));
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
