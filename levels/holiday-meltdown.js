/*
 * The Christmas Movie Collection, 2: Holiday Meltdown (National Lampoon's Christmas Vacation). The reindeer you picked runs through the
 * Griswolds' Christmas: the street with the lights still off, the woods for a tree, the yard, the roof, the living room, and a sled down the hill.
 * At the bottom of the hill the whole street lights up at once.
 * Same beat-based format as booby-trap.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   roofs: [..]              roof(b, w, h, c) is a raised floor drawn with picture c of this list (0: snowy knit blocks, 1: roof, 2: deck)
 *   ledge: 'vgutter'         ledges are rain gutters with lights.   pads: 'objects/vpad-'  the bouncy pads are snow piles
 *   sled: { from, to }       he rides a sled between these beats (drawn only: the rules do not change). slopes tilt the picture, as in blizzard-blitz.js
 *   Clark and Art walk, Eddie shuffles, the aunt throws pies, the squirrel comes racing from BEHIND, runaway sleds slide at you.
 *   'ladder', 'xtree': tip over in front of him and lie on the floor as a heap (only drawn falling: the heap is the danger). 'vwire' sparks.
 * Music: Deck the Halls (Welsh, 18th century) and Jingle Bells (Pierpont, 1857).
 * jump(n, ...) = tap ON beat n at normal speed. quick(n, ...) = the same on the fast stretches (FAST times as fast).
 */
(function (root, level) {
  if (typeof module === 'object' && module.exports) module.exports = level;
  else (root.Levels = root.Levels || []).push(level);
})(typeof self !== 'undefined' ? self : this, (function () {
  const FAST = 1.2;
  const jump = (n, t, o) => ({ b: n + .66, t, ...o });
  const quick = (n, t, o) => ({ b: n + .66 * FAST, t, ...o });
  const star = (b, h) => ({ b, t: 'star', h });
  const arc = (n, h) => ({ b: n + .66, t: 'arc', h });
  const quickArc = (n, h = 0) => [star(n + .29, h + 112), star(n + .79, h + 150), star(n + 1.29, h + 112)];
  const gap = (b, w) => ({ b, t: 'gap', w });
  const ledge = (b, w, h) => ({ b, t: 'ledge', w, h });
  const roof = (b, w, h, c = 1) => ({ b, t: 'roof', w, h, c });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const pad = (b, c = 1) => ({ b, t: 'pad', c });
  const boing = b => [.2, .35, .5, .65, .8].map(t => star(b - .2 + t * 2, 1100 * t * (1 - t) + 30));
  const boingGift = b => [star(b + .2, 206), star(b + .5, 280), gift(b + .8, 305), star(b + 1.1, 280), star(b + 1.4, 206)];      // the top of the bounce holds a present
  const giftArc = (n, h = 0) => [star(n + .24, h + 112), gift(n + .66, h + 150), star(n + 1.08, h + 112)];
  return {
    id: 'holiday-meltdown', name: 'Holiday Meltdown', movie: 'Christmas Vacation', beats: 192, floors: true, roofs: ['vsnow', 'vroof', 'vdeck'], ledge: 'vgutter', pads: 'objects/vpad-',
    sled: { from: 161, to: 185.5 }, slopes: [{ from: 161, to: 185.5, deg: 6 }],
    checkpoints: [0, 31.6, 63.6, 95.6, 127.6, 159.6],
    hints: [
      { from: .5, to: 4.4, text: 'The Griswolds are decorating. What could go wrong?' },
      { from: 7.2, to: 9.6, text: 'Jump on Clark to bonk him!' },
      { from: 12.4, to: 14.8, text: 'Look out: the ladder falls over!' },
      { from: 18.4, to: 20.8, text: 'Sparks! Jump the broken wire' },
      { from: 21.6, to: 24.2, text: 'The aunt throws pies. Jump!' },
      { from: 33.8, to: 36.4, text: 'The squirrel comes from behind!' },
      { from: 40.6, to: 43, text: 'Hop across the snowy blocks' },
      { from: 89.6, to: 92, text: 'Boing! Bounce on the snow pile' },
      { from: 101.4, to: 103.8, text: 'Hop along the gutters' },
      { from: 159.6, to: 162.4, text: 'Hop on the sled: down the hill!' },
      { from: 186, to: 191, text: 'The whole street lights up! Merry Christmas!' },
    ],
    music: [
      { at: 0, song: 'deck', len: 64 },
      { at: 64, song: 'jingle-chorus', len: 64, style: 'big' },
      { at: 128, song: 'deck', len: 64, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'vstreet' }, { b: 31.5, name: 'vwoods' }, { b: 63.5, name: 'vyard' }, { b: 95.5, name: 'vroof' }, { b: 127.5, name: 'vliving' }, { b: 159.5, name: 'vhill' }, { b: 185, name: 'vlit' }],
    events: [
      // 1. The street, lights still off: tangled lights everywhere, Clark, a ladder that falls, Eddie, a broken wire, the aunt with her pies
      line(2.5, 4, 50),
      jump(5, 'vtangle-1'), arc(5),
      jump(8, 'clark'), arc(8),
      jump(11, 'vpost-1'), arc(11),
      jump(14, 'ladder'), arc(14),
      jump(17, 'eddie'), arc(17),
      jump(20, 'vwire'), arc(20),
      jump(25, 'aunt', { throws: [[23.36, 0]] }), arc(22.7), arc(25),
      jump(28, 'vpost-2'), arc(28),

      // 2. Out to the woods for a tree: trees topple, the squirrel, Art, snowy blocks over a ravine, a runaway sled
      jump(33, 'xtree'), arc(33),
      jump(36, 'squirrel'), arc(36),
      jump(39, 'art'), arc(39),
      gap(42.25, 17.7),
      roof(42.95, 5.3, 30, 0), arc(42, 20),
      roof(48.95, 5.3, 65, 0), jump(51, 'vtangle-2', { h: 65 }), ...giftArc(51, 65),
      roof(54.95, 4.3, 30, 0), arc(54, 55), line(56.2, 4, 80),
      jump(62, 'vsled'), arc(62),

      // 3. The yard: ladders, Clark and Eddie, sparks, pies, a bouncy snow pile
      jump(65, 'ladder'), arc(65),
      jump(68, 'clark'), arc(68),
      jump(71, 'vtangle-1'), arc(71),
      jump(74, 'eddie'), arc(74),
      jump(77, 'vwire'), arc(77),
      jump(80, 'ladder'), arc(80),
      jump(85, 'aunt', { throws: [[83.36, 0]] }), arc(82.7), arc(85),
      jump(88, 'vpost-1'), arc(88),
      pad(91), ...boingGift(91),

      // 4. Up on the roof, hanging the lights: along the gutters over a gap
      jump(97, 'vtangle-2'), arc(97),
      jump(100, 'clark'), arc(100),
      gap(103.25, 10.5),
      ledge(103.25, 2.5, 0), arc(105, 15), ledge(106.3, 2, 25), arc(108, 45), ledge(108.95, 2, 50), gift(111.55, 208), ledge(111.4, 2.35, 0),
      jump(117, 'vwire'), arc(117),
      jump(120, 'ladder'), arc(120),
      jump(123, 'vpost-2'), arc(123),
      line(125, 2, 50),

      // 5. The living room: the tree falls over, the squirrel jumps out of it, the relatives
      jump(129, 'xtree'), arc(129),
      jump(132, 'squirrel'), arc(132),
      jump(135, 'eddie'), arc(135),
      jump(140, 'aunt', { throws: [[138.36, 0]] }), arc(137.7), arc(140),
      jump(143, 'vtangle-1'), arc(143),
      jump(146, 'art'), arc(146),
      pad(149), ...boingGift(149),
      jump(153, 'xtree'), arc(153),
      jump(156, 'squirrel'), arc(156),

      // 6. Down the hill on a sled, faster and faster: closer and closer together
      { b: 161, t: 'speed', k: FAST },
      quick(163, 'vsled'), quickArc(163),
      quick(166, 'vtangle-2'), quickArc(166),
      quick(169, 'squirrel'), quickArc(169),
      quick(171.5, 'xtree'), quickArc(171.5),
      quick(174, 'vsled'), quickArc(174),
      quick(176.5, 'vpost-1'), quickArc(176.5),
      quick(178.5, 'vtangle-1'), quickArc(178.5),
      quick(180.5, 'vsled'), quickArc(180.5),
      quick(182.5, 'vwire'), quickArc(182.5),
      { b: 185, t: 'speed', k: 1 },
      line(186.5, 5, 50),
    ].flat(),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(6.5, 'vpost-2'), jump(15.5, 'vtangle-2'), jump(66.5, 'vtangle-2'), jump(72.5, 'vpost-2'), jump(78.5, 'vtangle-1'), jump(98.5, 'vwire'),
      jump(118.5, 'vtangle-2'), jump(144.5, 'vpost-1'), quick(164.5, 'vtangle-1'), jump(188, 'vpost-2'),
    ],
  };
})());
