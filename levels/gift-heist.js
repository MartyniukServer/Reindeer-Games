/*
 * The Christmas Movie Collection, 6: The Great Gift Heist (How the Grinch Stole Christmas). The reindeer you picked gets Whoville's presents back:
 * the streets at night, along the crooked roofs, a flight over Whoville, the town square, a flight up Mt. Crumpit, the Grinch's cave full of
 * stolen presents, a fast sleigh ride down the mountain, and Whoville on Christmas morning.
 * Same beat-based format as polar-express.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   roofs: [..]               roof(b, w, h, c) is a crooked Whoville block (picture c of the list).   ledge: 'grledge'   ledges with pompoms
 *   portal + portals: 6       the fly and run portals are a turning green swirl.   column: the flying gates are rock pillars of Mt. Crumpit
 *   sled: { from, to, pic }   he rides the Grinch's sleigh down the mountain (drawn only), with slopes, as in holiday-meltdown.js
 *   swing(b, t, h)            a bell, star or wreath swinging on its rope, h = height of its lower edge. Run under it
 *   The Grinch shoves stolen presents at you along the snow, Max races up from BEHIND, presents walk ('grwalk'), bite and charge ('grchomp'),
 *   bounce on springs ('grspring') and roll ('grroll'); presents fly straight at you ('grfly').
 * Music: Dance of the Sugar Plum Fairy (Tchaikovsky, 1892) on tiptoe while the Grinch sneaks about, Good King Wenceslas, and Deck the Halls on Christmas morning.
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
  const swing = (b, t, h) => ({ b, t, h });
  const gate = (b, y, gap) => [{ b, t: 'machines', y, gap }, star(b, 430 - y)];
  const swoop = (b, t, h) => ({ b, t, h });
  const giftArc = (n, h = 0) => [star(n + .24, h + 112), gift(n + .66, h + 150), star(n + 1.08, h + 112)];
  return {
    id: 'gift-heist', name: 'The Great Gift Heist', movie: 'How the Grinch Stole Christmas', beats: 184, floors: true, roofs: ['grroof1', 'grroof2', 'grroof3'], ledge: 'grledge',
    portal: 'effects/grportal-', portals: 6, column: ['hazards/grblock', 'hazards/grcap'],
    sled: { from: 134.5, to: 155.5, pic: 'objects/grsled' }, slopes: [{ from: 134.5, to: 155.5, deg: 6 }],
    checkpoints: [0, 22, 52, 64, 88, 107, 134, 156, 168],
    hints: [
      { from: .5, to: 4.4, text: 'Whoville at night. Get the presents back!' },
      { from: 7.2, to: 9.6, text: 'Jump on the present to bonk it!' },
      { from: 12.4, to: 14.8, text: 'Stay low: run under the bell' },
      { from: 15.4, to: 17.8, text: 'A present rolls at you. Jump!' },
      { from: 26.2, to: 28.8, text: 'Max races up from behind!' },
      { from: 30.6, to: 33, text: 'Jump from roof to roof!' },
      { from: 49.6, to: 54, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 55.6, to: 57.8, text: 'A flying present! Fly under it' },
      { from: 65.2, to: 67.6, text: 'The Grinch shoves presents at you. Jump!' },
      { from: 76.6, to: 79, text: 'This present bites! Jump on it' },
      { from: 85.4, to: 90, text: 'Up Mt. Crumpit!' },
      { from: 107.2, to: 109.8, text: 'The Grinch\'s cave, full of presents' },
      { from: 120, to: 122.4, text: 'Hop along the ledges' },
      { from: 132.4, to: 135.6, text: 'Down the mountain on the sleigh!' },
      { from: 156.2, to: 158.8, text: 'Christmas morning in Whoville' },
      { from: 179.5, to: 184, text: 'Christmas is saved! Merry Christmas!' },
    ],
    music: [
      { at: 0, song: 'plum', len: 64, style: 'musicbox' },
      { at: 64, song: 'king', len: 64, style: 'big' },
      { at: 128, song: 'deck', len: 56, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'grwho' }, { b: 21.5, name: 'grroofs' }, { b: 49.5, name: 'grsky' }, { b: 63, name: 'grsquare' }, { b: 86.5, name: 'grclimb' }, { b: 106, name: 'grcave' },
      { b: 132.5, name: 'grsled' }, { b: 155, name: 'grdawn' }, { b: 174, name: 'grend' }],
    events: [
      // 1. Whoville's streets at night: presents, a walking present, a bell to run under, a rolling present
      line(2.5, 4, 50),
      jump(5, 'grbox'), arc(5),
      jump(8, 'grwalk'), arc(8),
      jump(11, 'grsock'), arc(11),
      swing(13.6, 'grbell', 124), line(13, 4, 45),
      jump(17, 'grroll'), arc(17),
      jump(20, 'grorn'), arc(20),

      // 2. Along the crooked roofs: Max races up from behind, then roof to roof
      line(22.5, 3, 50),
      jump(25, 'grwalk'), arc(25),
      jump(29, 'max'), arc(29),
      gap(32.25, 17.7),
      roof(32.95, 5.3, 30, 0), arc(32, 20),
      roof(38.95, 5.3, 65, 1), jump(41, 'grsack-1', { h: 65 }), giftArc(41, 65),
      roof(44.95, 4.3, 30, 2), arc(44, 55), line(46.2, 4, 80),

      // 3. Up through the swirl, over Whoville: rock pillars, a flying present
      { b: 51.5, t: 'fly' },
      line(52.5, 3, 130, 10),
      gate(55, 260, 215),
      swoop(58, 'grfly', 175), line(57.5, 3, 75),
      gate(61, 240, 212),

      // 4. The town square: the Grinch himself, stolen presents, a star to run under, a present that bites
      { b: 63.5, t: 'run' },
      line(64, 3, 50),
      jump(70, 'grinch', { throws: [[68.36, 0]] }), arc(67.7), arc(70),
      jump(73, 'grpile-1'), arc(73),
      swing(75.6, 'grstar', 124), line(75, 4, 45),
      jump(79, 'grchomp'), arc(79),
      jump(82, 'grsack-2'), arc(82),
      jump(85, 'grspring'), arc(85),

      // 5. Up Mt. Crumpit between its rock pillars, flying presents coming down at you
      { b: 87.5, t: 'fly' },
      line(88.5, 3, 130, 10),
      gate(91, 260, 215),
      swoop(94, 'grfly', 175), line(93.5, 3, 75),
      gate(97, 240, 212),
      swoop(100, 'grfly', 90), line(99.5, 3, 200),
      gate(103.3, 280, 210),

      // 6. The Grinch's cave: the vacuum, piles of presents, a wreath to run under, a walking present, then ledges over a chasm
      { b: 106.5, t: 'run' },
      line(107, 3, 50),
      jump(110, 'grchomp'), arc(110),
      jump(113, 'grvac'), arc(113),
      swing(115.6, 'grwreath', 124), line(115, 4, 45),
      jump(119, 'grwalk'), arc(119),
      gap(122.25, 10.5),
      ledge(122.25, 2.5, 0), arc(124, 15), ledge(125.3, 2, 25), arc(127, 45), ledge(127.95, 2, 50), gift(130.55, 208), ledge(130.4, 2.35, 0),

      // 7. Down the mountain on the Grinch's sleigh, faster and faster
      { b: 134.5, t: 'speed', k: FAST },
      quick(136.5, 'grpile-3'), quickArc(136.5),
      quick(139, 'max'), quickArc(139),
      quick(141.5, 'grsack-3'), quickArc(141.5),
      gap(143.75, 6.75), quickArc(143.5, 10), ledge(144.5, 1.5, 20), quickArc(145.5, 30), ledge(146.5, 1.5, 45), gift(147.29, 220), ledge(148.5, 1.5, 20), quickArc(149.5, 10),
      quick(153, 'grroll'), quickArc(153),
      { b: 155.5, t: 'speed', k: 1 },

      // 8. Christmas morning in Whoville: the presents bounce, walk and bite once more, the Grinch, a bell, and home
      jump(159, 'grspring'), arc(159),
      jump(162, 'grbox'), arc(162),
      jump(167, 'grinch', { throws: [[165.36, 0]] }), arc(164.7), arc(167),
      jump(170, 'grsock'), arc(170),
      swing(172.6, 'grbell', 124), line(172, 4, 45),
      jump(176, 'grpile-4'), arc(176),
      line(178, 5, 50),
    ].flat(2),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(6.5, 'grpile-4'), jump(9.5, 'grsock'), jump(26.5, 'grbox'), jump(80.5, 'grpile-4'), jump(111.5, 'grsack-1'), jump(160.5, 'grpile-4'),
    ],
  };
})());
