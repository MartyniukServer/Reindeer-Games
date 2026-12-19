/*
 * The Christmas Movie Collection, 11: Midnight Mischief (Gremlins). It is past midnight and the gremlins are loose in a small snowy town:
 * the living room (flickering televisions, a gremlin hiding in the popcorn), the street (gremlins, splashes of water, a runaway wagon,
 * baubles rolling), a fast dash down the street, the roofs, a flight over the town at midnight, the cinema full of gremlins, a short
 * flight, and the town square, where Gizmo races up from behind.
 * Pattern: a long run first, the fast stretch early (50.5-71.5, neon arrows: arrows), roofs, then two flights close together late
 * (96.5-115.5 and 153.5-166.5) with the cinema between them.
 * Same beat-based format as snow-day.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   roofs: ['gbrick']        roof(b, w, h) is red brick with icicles.   ledge: 'gledge'   snow, icicles and Christmas lights
 *   portal + portals: 3      the fly and run portals are a teal swirl of magic, turning
 *   'gremlin' and 'billy' walk, 'gpop' pops out of a popcorn bucket, 'gwagon' is a runaway wagon, 'gball' a rolling bauble,
 *   'gornfly' a bauble flying straight at you, 'gizmo' races up from BEHIND. 'gtv' flickers and 'gsplash' splashes: drawn only.
 * Music: We Three Kings as a music box (sneaking in the dark), the Dance of the Sugar Plum Fairy, Carol of the Bells higher.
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
  const roof = (b, w, h, c = 0) => ({ b, t: 'roof', w, h, c });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const gate = (b, y, gap) => [{ b, t: 'machines', y, gap }, star(b, 430 - y)];
  const swoop = (b, t, h) => ({ b, t, h });
  const giftArc = (n, h = 0) => [star(n + .24, h + 112), gift(n + .66, h + 150), star(n + 1.08, h + 112)];
  return {
    id: 'midnight-mischief', name: 'Midnight Mischief', movie: 'Gremlins', beats: 184, floors: true, arrows: true, roofs: ['gbrick'], ledge: 'gledge',
    portal: 'effects/gportal-', portals: 3, column: ['hazards/gmblock', 'hazards/gmcap'],
    checkpoints: [0, 13, 24, 39, 51, 73, 97, 117, 131, 154, 168],
    hints: [
      { from: .5, to: 4.4, text: 'Midnight! The gremlins are loose!' },
      { from: 7.6, to: 10, text: 'The TV flickers. Jump!' },
      { from: 16.4, to: 18.8, text: 'A gremlin hides in the popcorn!' },
      { from: 26.4, to: 28.8, text: 'Water splashes! Jump!' },
      { from: 48.8, to: 51.2, text: 'Faster! Down the street!' },
      { from: 73.2, to: 75.6, text: 'Over the roofs!' },
      { from: 95.6, to: 100, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 116.6, to: 119, text: 'The cinema is full of gremlins!' },
      { from: 171.4, to: 173.8, text: 'Gizmo races up from behind!' },
      { from: 179, to: 184, text: 'Merry Christmas, Gizmo!' },
    ],
    music: [
      { at: 0, song: 'orient', len: 64, style: 'musicbox' },
      { at: 64, song: 'plum', len: 64, style: 'big' },
      { at: 128, song: 'bells', len: 56, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'gliving' }, { b: 23.5, name: 'gstreet' }, { b: 49.5, name: 'gdash' }, { b: 73, name: 'groofs' }, { b: 95, name: 'gmsky' },
      { b: 115, name: 'gcinema' }, { b: 152.5, name: 'gmsky' }, { b: 166, name: 'gsquare' }],
    events: [
      // 1. The living room: presents, a flickering television, the first gremlin, popcorn, a gremlin hiding in a bucket
      line(2, 3, 50),
      jump(6, 'ggift-1'), arc(6),
      jump(9, 'gtv'), arc(9),
      jump(12, 'gremlin'), arc(12),
      jump(15, 'gpopcorn'), arc(15),
      jump(18, 'gpop'), arc(18),
      jump(21, 'ggift-4'), arc(21),

      // 2. The street: gremlins, water splashing, a runaway wagon, a bauble rolling at you
      jump(25, 'gremlin'), arc(25),
      jump(28, 'gsplash'), arc(28),
      jump(31, 'billy'), arc(31),
      jump(34, 'gvhs'), arc(34),
      jump(37, 'gwagon'), arc(37),
      jump(40, 'ggift-2'), arc(40),
      jump(43, 'gball'), arc(43),
      jump(45.5, 'gclock'), arc(45.5),
      jump(48, 'gpopcorn'), arc(48),

      // 3. Faster down the street, over the neon arrows
      { b: 50.5, t: 'speed', k: FAST },
      quick(52.5, 'ggift-3'), quickArc(52.5),
      quick(55, 'gremlin'), quickArc(55),
      quick(57.5, 'gspill'), quickArc(57.5),
      gap(59.75, 6.75), quickArc(59.5, 10), ledge(60.5, 1.5, 20), quickArc(61.5, 30), ledge(62.5, 1.5, 45), gift(63.29, 220), ledge(64.5, 1.5, 20), quickArc(65.5, 10),
      quick(69, 'gtv'), quickArc(69),
      { b: 71.5, t: 'speed', k: 1 },

      // 4. Over the roofs
      gap(75.25, 17.7),
      roof(75.95, 5.3, 30), arc(75, 20),
      roof(81.95, 5.3, 65), jump(84, 'gvhs', { h: 65 }), giftArc(84, 65),
      roof(87.95, 4.3, 30), arc(87, 55), line(89.2, 4, 80),

      // 5. A flight over the town at midnight: stone walls, baubles flying at you
      { b: 96.5, t: 'fly' },
      line(97.5, 3, 130, 10),
      gate(100, 260, 215),
      swoop(103, 'gornfly', 175), line(102.5, 3, 75),
      gate(106, 240, 212),
      swoop(109, 'gornfly', 90), line(108.5, 3, 200),
      gate(112.3, 280, 210),

      // 6. The cinema: gremlins in the popcorn, seats, a projector, spilled popcorn, ledges over the orchestra pit
      { b: 115.5, t: 'run' },
      line(116, 3, 50),
      jump(119, 'gpop'), arc(119),
      jump(122, 'gseat'), arc(122),
      jump(125, 'gremlin'), arc(125),
      jump(128, 'gprojector'), arc(128),
      jump(131, 'gpopcorn'), arc(131),
      jump(134, 'gpop'), arc(134),
      jump(137, 'gspill'), arc(137),
      gap(141.25, 10.5),
      ledge(141.25, 2.5, 0), arc(142.75, 15), ledge(144.05, 2, 25), arc(145.75, 45), ledge(146.7, 2, 50), gift(149.3, 208), ledge(149.15, 2.35, 0),

      // 7. A short flight out of the cinema
      { b: 153.5, t: 'fly' },
      line(154.5, 3, 130, 10),
      gate(157, 260, 215),
      swoop(160, 'gornfly', 175), line(159.5, 3, 75),
      gate(163, 240, 212),

      // 8. The town square: a last gremlin, Gizmo racing up from behind, presents
      { b: 166.5, t: 'run' },
      jump(170, 'gremlin'), arc(170),
      jump(174, 'gizmo'), arc(174),
      jump(178, 'ggift-1'), arc(178),
      line(180, 4, 50),
    ].flat(2),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(3.5, 'gvhs'), jump(23, 'gvhs'), jump(120.5, 'gvhs'), jump(176, 'gvhs'),
    ],
  };
})());
