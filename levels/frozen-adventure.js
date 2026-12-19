/*
 * The Christmas Movie Collection, 14: Frosty's Frozen Adventure (Frosty the Snowman). The picked reindeer has a snowy day out with
 * Frosty's friends: the town by the stone bridge (lumps of snow, presents, a walking snowman, swinging brooms), a short hop over the
 * rooftops, the forest by the waterfall (hopping snowmen, ledges of snow that melt away under him), a second short flight with
 * snowballs flying at him, the railway station and its glass roofs, a fast run along the icy platform, the warm greenhouse (a
 * bridge of snow that melts as he crosses it), and back in town, where Frosty waits under the Christmas lights.
 * Pattern: two short flights close together (38.5-51.5 and 80.5-93.5), the roofs, the fast stretch late (122.5-143.5, slick), and
 * a long run through the greenhouse to the finish.
 * Same beat-based format as fire-ice.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   roofs: ['fzglass']   greenhouse windows on brick.   ledge: 'fzledge'   floating ice with icicles
 *   cracks: 'terrain/fzmelt-'   ice(b, w, h) is a block of snow that melts under him and falls behind him (solid in the rules)
 *   portal + portals: 3   the fly and run portals are a Christmas wreath, turning
 *   'fzhop', 'fzmuff', 'fzwave' are hopping snowmen, 'fzslide' slides at you, 'fzhat' (the magic top hat) dives from above,
 *   'fzbroom' and 'fzbroom2' swing (run under them). Borrowed: 'frosty' (Frosty Forest's walking snowman), 'csroll' and 'csfly'
 *   (Snow Day's rolling and flying snowballs).
 * Music: Good King Wenceslas as a music box, the Jingle Bells chorus, Good King Wenceslas 2 semitones up.
 * jump(n, ...) = tap ON beat n at normal speed. quick(n, ...) = the same on the fast stretch (FAST times as fast).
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
  const ice = (b, w, h) => ({ b, t: 'ice', w, h });
  const roof = (b, w, h, c = 0) => ({ b, t: 'roof', w, h, c });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const gate = (b, y, gap) => [{ b, t: 'machines', y, gap }, star(b, 430 - y)];
  const swoop = (b, t, h) => ({ b, t, h });
  const swing = (b, t, h) => ({ b, t, h });
  const giftArc = (n, h = 0) => [star(n + .24, h + 112), gift(n + .66, h + 150), star(n + 1.08, h + 112)];
  return {
    id: 'frozen-adventure', name: 'Frosty\'s Frozen Adventure', movie: 'Frosty the Snowman', beats: 184, floors: true, slick: true, roofs: ['fzglass'], ledge: 'fzledge',
    cracks: 'terrain/fzmelt-', portal: 'effects/fzportal-', portals: 3, column: ['hazards/fzblock', 'hazards/fzcap'],
    checkpoints: [0, 14, 30, 40, 53, 71, 82, 95, 123, 145, 160],
    hints: [
      { from: .5, to: 4.4, text: 'A snowy day with Frosty\'s friends!' },
      { from: 7.4, to: 9.8, text: 'A walking snowman! Jump on him!' },
      { from: 22.4, to: 24.8, text: 'Run under the brooms!' },
      { from: 37.6, to: 42, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 59, to: 61.4, text: 'The snow melts under you: keep going!' },
      { from: 102, to: 104.4, text: 'Over the greenhouse roofs!' },
      { from: 121, to: 123.4, text: 'Icy platform: faster!' },
      { from: 151, to: 153.4, text: 'A bridge of snow!' },
      { from: 179, to: 184, text: 'Merry Christmas, Frosty!' },
    ],
    music: [
      { at: 0, song: 'king', len: 64, style: 'musicbox' },
      { at: 64, song: 'jingle-chorus', len: 64, style: 'big' },
      { at: 128, song: 'king', len: 56, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'fztown' }, { b: 37.5, name: 'fzsky' }, { b: 50.5, name: 'fzforest' }, { b: 79.5, name: 'fzsky2' }, { b: 92.5, name: 'fzstation' },
      { b: 143, name: 'fzgreen' }, { b: 170.5, name: 'fzfinale' }],
    events: [
      // 1. The town by the stone bridge: lumps of snow, a walking snowman, presents, a hopping snowman, a rolling snowball, a broom
      line(2, 3, 50),
      jump(5, 'fzlump-1'), arc(5),
      jump(8, 'frosty'), arc(8),
      jump(11, 'fzgifts'), arc(11),
      jump(14, 'fzhop'), arc(14),
      jump(17, 'csroll'), arc(17),
      jump(20, 'fzcane'), arc(20),
      swing(23.6, 'fzbroom', 124), line(23, 4, 45),
      jump(26, 'fzlump-2'), arc(26),
      jump(29, 'frosty'), arc(29),
      jump(32, 'fzhat2'), arc(32),
      jump(35, 'fztree'), arc(35),

      // 2. A short hop over the rooftops: snow blocks, the magic top hat diving at you
      { b: 38.5, t: 'fly' },
      line(39.5, 3, 130, 10),
      gate(42, 260, 215),
      swoop(45, 'fzhat', 175), line(44.5, 3, 75),
      gate(48, 240, 212),

      // 3. The forest by the waterfall: hopping snowmen, ledges of snow that melt under him, a walking snowman, a broom
      { b: 51.5, t: 'run' },
      jump(55, 'fzmuff'), arc(55),
      jump(58, 'fzlump-3'), arc(58),
      gap(60.25, 10.5),
      ledge(60.25, 2.5, 0), arc(61.75, 15), ice(63.05, 2, 25), arc(64.75, 45), ice(65.7, 2, 50), gift(68.3, 208), ledge(68.15, 2.35, 0),
      jump(73, 'frosty'), arc(73),
      swing(76.6, 'fzbroom2', 124), line(76, 4, 45),

      // 4. A second short flight: snowballs flying straight at him
      { b: 80.5, t: 'fly' },
      line(81.5, 3, 130, 10),
      gate(84, 260, 215),
      swoop(87, 'csfly', 90), line(86.5, 3, 200),
      gate(90, 240, 212),

      // 5. The railway station: a snowman sliding at you, then the glass roofs
      { b: 93.5, t: 'run' },
      jump(97, 'fzslide'), arc(97),
      jump(100, 'fzlump-1'), arc(100),
      gap(103.25, 17.7),
      roof(103.95, 5.3, 30), arc(103, 20),
      roof(109.95, 5.3, 65), jump(112, 'fzhat2', { h: 65 }), giftArc(112, 65),
      roof(115.95, 4.3, 30), arc(115, 55), line(117.2, 4, 80),

      // 6. Fast along the icy platform
      { b: 122.5, t: 'speed', k: FAST },
      quick(124.5, 'fzlump-2'), quickArc(124.5),
      quick(127, 'fzhop'), quickArc(127),
      quick(129.5, 'fzgifts'), quickArc(129.5),
      gap(131.75, 6.75), quickArc(131.5, 10), ledge(132.5, 1.5, 20), quickArc(133.5, 30), ice(134.5, 1.5, 45), gift(135.29, 220), ledge(136.5, 1.5, 20), quickArc(137.5, 10),
      quick(141, 'fzcane'), quickArc(141),
      { b: 143.5, t: 'speed', k: 1 },

      // 7. The warm greenhouse: a bridge of snow that melts as he crosses it
      jump(147, 'fzwave'), arc(147),
      jump(150, 'fzlump-3'), arc(150),
      gap(152.25, 6.5), ice(152.25, 6.5, 0), line(153, 4, 40),
      jump(161, 'csroll'), arc(161),
      swing(164.6, 'fzbroom', 124), line(164, 4, 45),
      jump(168, 'fzslide'), arc(168),

      // 8. Back in town under the Christmas lights, where Frosty waits
      jump(172, 'fzmuff'), arc(172),
      jump(175, 'fzgifts'), arc(175),
      jump(178, 'frosty'), arc(178),
      line(180.5, 4, 50),
    ].flat(2),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(3.5, 'fzlump-3'), jump(56.5, 'fzlump-2'), jump(148.5, 'fzlump-1'), jump(173.5, 'fzlump-2'),
    ],
  };
})());
