/*
 * The Christmas Movie Collection, 1: Booby Trap Blitz (Home Alone). Kevin (not a reindeer: hero: 'kevin') runs through his house
 * past his own traps while Harry and Marv chase him: in front of the house, the living room, the kitchen, the cellar, the roof, the yard.
 * Same beat-based format as night-before.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   movie: 'Home Alone'      the level belongs to the Christmas Movie Collection in the level picker
 *   hero: 'kevin'            who runs here, whatever reindeer was picked. Kevin cannot fly, so there are no flights
 *   roofs: [..]              roof(b, w, h, c) is a raised floor drawn with picture c of this list (1, 2: the roof, 0: red knit)
 *   ledge: 'hshelf'          ledges are bookshelves.   pads: 'objects/hpad-'  the bouncy pads are armchairs
 *   slick: true              the fast stretches are iced floor
 *   can(b, h): paint can on a rope, run under it.   'iron': falls off its cord when he comes (like the icicles).
 *   'bshelf': the bookshelf tips over in front of him and lies on the floor as a heap (only drawn falling: the heap is the danger)
 * Music: Carol of the Bells (Leontovych, 1914), three times round.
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
  const can = (b, h) => ({ b, t: 'pcan', h });
  return {
    id: 'booby-trap', name: 'Booby Trap Blitz', movie: 'Home Alone', hero: 'kevin', beats: 192, floors: true, roofs: ['hroof', 'hroof', 'hred'], ledge: 'hshelf', pads: 'objects/hpad-', slick: true,
    checkpoints: [0, 31.6, 63.6, 96.6, 127.6, 159.6],
    hints: [
      { from: .5, to: 4.4, text: 'Kevin is home alone, and the burglars are coming!' },
      { from: 9.6, to: 12, text: 'Jump on the burglars to bonk them!' },
      { from: 18.4, to: 20.8, text: 'Stay low: run under the paint can' },
      { from: 40.6, to: 43, text: 'Look out: the bookshelf falls over!' },
      { from: 54.6, to: 57, text: 'Boing! Bounce on the armchair' },
      { from: 63.6, to: 66, text: 'Irons fall from above!' },
      { from: 75.4, to: 78, text: 'Slippery! The floor is iced' },
      { from: 105.6, to: 108.2, text: 'Hop along the bookshelves' },
      { from: 129.8, to: 132.2, text: 'Up on the roof: roof to roof!' },
      { from: 187, to: 191, text: 'You did it! Merry Christmas, Kevin!' },
    ],
    music: [
      { at: 0, song: 'bells', len: 64 },
      { at: 64, song: 'bells', len: 64, style: 'big' },
      { at: 128, song: 'bells', len: 64, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'hstreet' }, { b: 31.5, name: 'hliving' }, { b: 63.5, name: 'hkitchen' }, { b: 96.5, name: 'hcellar' }, { b: 127.5, name: 'hroof' }, { b: 159.5, name: 'hyard' }],
    events: [
      // 1. In front of the house: the burglars are on their way
      line(2.5, 4, 50),
      jump(5, 'hpaint-1'), arc(5),
      jump(8, 'hball-1'), arc(8),
      jump(11, 'harry'), arc(11),
      jump(14, 'htoy-1'), arc(14),
      jump(17, 'hpaint-2'), arc(17),
      can(19.8, 122), line(19, 4, 45),
      jump(22, 'hball-2'), arc(22),
      jump(25, 'marv'), arc(25),
      jump(28, 'hpaint-4'), arc(28),

      // 2. The living room: toys and paint cans everywhere, the tarantula, a bookshelf that tips over, a bouncy armchair
      jump(33, 'htoy-2'), arc(33),
      jump(36, 'spider'), arc(36),
      jump(39, 'hpaint-3'), arc(39),
      jump(42, 'bshelf'), arc(42),
      jump(45, 'harry'), arc(45),
      can(47.8, 122), line(47, 4, 45),
      jump(50, 'hball-3'), arc(50),
      jump(53, 'marv'), arc(53),
      pad(56), ...boingGift(56),
      jump(60, 'htoy-3'), arc(60),

      // 3. The kitchen: irons fall off the shelves, and the floor is iced over
      jump(65, 'iron'), arc(65),
      jump(68, 'hpaint-1'), arc(68),
      jump(71, 'bshelf'), arc(71),
      jump(74, 'iron'), arc(74),
      { b: 76, t: 'speed', k: FAST },
      quick(78, 'hball-4'), quickArc(78),
      quick(81, 'htoy-1'), quickArc(81),
      quick(84, 'harry'), quickArc(84),
      quick(87, 'hpaint-2'), quickArc(87),
      quick(90, 'htoy-2'), quickArc(90),
      { b: 92.5, t: 'speed', k: 1 },
      jump(95, 'iron'), arc(95),

      // 4. The cellar: the tarantula again, toy cars, and bookshelves over a hole in the floor
      jump(98, 'spider'), arc(98),
      jump(101, 'htoy-3'), arc(101),
      jump(104, 'spider'), arc(104),
      gap(108.25, 10.5),
      ledge(108.25, 2.5, 0), arc(110, 15), ledge(111.3, 2, 25), arc(113, 45), ledge(113.95, 2, 50), gift(116.55, 208), ledge(116.4, 2.35, 0),
      jump(121, 'marv'), arc(121),
      jump(124, 'bshelf'), arc(124),

      // 5. Up on the roof: from roof to roof
      jump(129, 'hball-1'), arc(129),
      gap(132.25, 17.7),
      roof(132.95, 5.3, 30), arc(132, 20),
      roof(138.95, 5.3, 65), jump(141, 'hpaint-4', { h: 65 }), ...giftArc(141, 65),
      roof(144.95, 4.3, 30), arc(144, 55), line(146.2, 4, 80),
      jump(153, 'harry'), arc(153),
      can(155.8, 122), line(155, 4, 45),
      jump(158, 'hball-2'), arc(158),

      // 6. Out through the snowy yard, as fast as he can
      jump(161, 'spider'), arc(161),
      { b: 163, t: 'speed', k: FAST },
      quick(165, 'htoy-1'), quickArc(165),
      quick(168, 'marv'), quickArc(168),
      quick(171, 'hpaint-3'), quickArc(171),
      quick(174, 'harry'), quickArc(174),
      quick(177, 'hball-4'), quickArc(177),
      { b: 179.5, t: 'speed', k: 1 },
      jump(182, 'htoy-2'), arc(182),
      jump(185, 'harry'), arc(185),
      line(187, 5, 50),
    ].flat(),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(6.5, 'hball-3'), jump(15.5, 'hpaint-3'), jump(40.5, 'hball-4'), jump(66.5, 'hball-2'), quick(79.5, 'hpaint-1'), quick(88.5, 'hball-1'),
      jump(102.5, 'hball-3'), jump(159.5, 'hpaint-1'), quick(172.5, 'hball-2'), jump(183.5, 'hpaint-2'),
    ],
  };
})());
