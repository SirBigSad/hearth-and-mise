// Hearth & Mise: "What's new in this build". Give it a new id and items in every release. In node, prints the
// release notes for the Releases page (the workflow runs it).
(function (HM) {
  'use strict';
  HM.NEWS = {
    id: 'plan1',
    title: 'Planning ahead',
    items: [
      'Cook time worked out: when a recipe gives only prep and total time, cook time is total minus prep. The editor has a Total box that does the same.',
      'Thaw reminders: the evening before, a notification to move the meat or fish to the fridge. Dinner time: when to start, so it is ready on time.',
      'Prep day: the week\'s chopping, cooked rice and marinades in one list, with how long each keeps.',
      'Big meals: the Meal timeline checks for oven and stovetop clashes, says what to make ahead, and adds everything to the list for your guests.',
      'Goes well with: sides from your own recipes on every main dish.',
      'People you cook for: their allergies and dislikes flagged on recipes and the meal plan.',
      'Also new: shopping trips, Kroger aisles, receipt scanning, spending and price watching.'
    ]
  };
  if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
    var n = process.env.GITHUB_RUN_NUMBER || '';
    console.log('## Hearth & Mise build ' + n + '\n\n**' + HM.NEWS.title + '**\n\n' + HM.NEWS.items.map(function (x) { return '- ' + x; }).join('\n'));
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
