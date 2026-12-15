// Hearth & Mise: "What's new in this build". Give it a new id and items in every release. In node, prints the
// release notes for the Releases page (the workflow runs it).
(function (HM) {
  'use strict';
  HM.NEWS = {
    id: 'kitchen1',
    title: 'Kitchen tools',
    items: [
      'Get ready: before you cook, a checklist of what to heat, get out, chop and measure.',
      'Meal timeline: pick two or three dishes and a time to eat, and see when to start each step. It can set reminders.',
      'Cooking words like sear and deglaze are underlined in steps; tap one for a short guide. Swaps show when you hold an ingredient.',
      'Kitchen tools: a different pan size, °F and °C, gas marks, air fryer and fan ovens, and done temperatures. Steps that cook meat show the number.',
      'Leftovers: say how much is left when you finish, and see how long it keeps. "Use it up" finds recipes for pantry food going off.',
      'Prices: type what you pay once and see about what a serving costs, and the week\'s plan. More than one shop, each with its own aisle order.',
      'Your numbers: cooks, streaks and favourites. "Haven\'t had in a while" on the plan. Tap a tag to see more like it, and "More like this" on every recipe.',
      'Family recipe cards with who it came from, its story and a photo of the card. Find duplicates and merge them.',
      'An estimate of nutrition per serving, baker\'s percentages for doughs, big timers for across the kitchen, and steps read aloud.',
      'Import from a link now opens sites that turn apps away in a hidden browser.'
    ]
  };
  if (typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module) {
    var n = process.env.GITHUB_RUN_NUMBER || '';
    console.log('## Hearth & Mise build ' + n + '\n\n**' + HM.NEWS.title + '**\n\n' + HM.NEWS.items.map(function (x) { return '- ' + x; }).join('\n'));
  }
})(typeof window !== 'undefined' ? (window.HM = window.HM || {}) : (global.HM = global.HM || {}));
