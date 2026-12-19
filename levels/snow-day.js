/*
 * The Christmas Movie Collection, 9: Snow Day (A Christmas Story). The picked reindeer spends a snowy day in a knitted 1940s town:
 * the street at home (Randy waddling in his snowsuit, sleds, mailboxes, Ralphie), a flight over the town to school, the schoolyard
 * snowball fight (the two bullies throw snowballs, snowmen, the frozen flagpole, a giant rolling snowball, the snow fort's walls),
 * the slippery playground (fast, iced over, the neighbours' hounds racing up from behind, a runaway sled), the department store
 * (leg lamps that wobble, the pink bunny suit, the store Santa, a saucer sled and a pile of snowballs to bounce on), a flight home
 * at night over the chimneys, and the living room with the leg lamp in the window.
 * Same beat-based format as toy-store.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   roofs: ['csbrick']        roof(b, w, h) is a brick wall with snow on top.   ledge: 'csledge'   green knit with snow and icicles
 *   slick: true               the fast stretch is iced over, as in Booby Trap Blitz
 *   pads: 'objects/cspad-'    pad(b, 1) a red saucer sled, pad(b, 2) a pile of snowballs: both throw him up
 *   portal + portals: 3       the fly and run portals are a golden star, turning
 *   The bullies throw snowballs ('farkus', 'dill'), Randy marches at you ('randy'), the hounds race up from BEHIND ('bumpus'),
 *   a runaway sled charges at you ('csrun'), snowballs fly straight at you in the air ('csfly'), a giant snowball rolls ('csroll').
 * Music: Good King Wenceslas as a music box ("when the snow lay round about"), Ding Dong Merrily on High, Good King Wenceslas higher.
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
  const swing = (b, t, h) => ({ b, t, h });
  const pad = (b, c = 1) => ({ b, t: 'pad', c });
  const boing = b => [.2, .35, .5, .65, .8].map(t => star(b - .2 + t * 2, 1100 * t * (1 - t) + 30));
  const giftArc = (n, h = 0) => [star(n + .24, h + 112), gift(n + .66, h + 150), star(n + 1.08, h + 112)];
  return {
    id: 'snow-day', name: 'Snow Day', movie: 'A Christmas Story', beats: 184, floors: true, slick: true, roofs: ['csbrick'], ledge: 'csledge', pads: 'objects/cspad-',
    portal: 'effects/csportal-', portals: 3, column: ['hazards/csblock', 'hazards/cscap'],
    checkpoints: [0, 14, 32, 51, 72, 100, 122, 133, 158, 171],
    hints: [
      { from: .5, to: 4.4, text: 'A snow day! Run to school!' },
      { from: 5.2, to: 7.6, text: 'Randy waddles at you. Jump on him!' },
      { from: 29.6, to: 34, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 36, to: 38.4, text: 'A snowball! Fly over or under it' },
      { from: 61.2, to: 63.6, text: 'Farkus throws snowballs. Jump!' },
      { from: 68.4, to: 70.8, text: 'A giant snowball! Jump over it' },
      { from: 74, to: 76.4, text: 'Jump from wall to wall!' },
      { from: 99, to: 101.6, text: 'Slippery! Faster and faster!' },
      { from: 102.6, to: 105, text: 'The Bumpus hounds race up from behind!' },
      { from: 121.6, to: 124, text: 'The leg lamp! It\'s a major award!' },
      { from: 129.4, to: 131.8, text: 'Bounce on the saucer sled!' },
      { from: 149.6, to: 154, text: 'Fly home over the chimneys!' },
      { from: 178, to: 184, text: 'Merry Christmas, Ralphie!' },
    ],
    music: [
      { at: 0, song: 'king', len: 64, style: 'musicbox' },
      { at: 64, song: 'dingdong', len: 64, style: 'big' },
      { at: 128, song: 'king', len: 56, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'cshome' }, { b: 30, name: 'cssky' }, { b: 50.5, name: 'csschool' }, { b: 120.5, name: 'csstore' }, { b: 150, name: 'csnight' },
      { b: 169, name: 'cshouse' }],
    events: [
      // 1. The street at home: Randy in his snowsuit, a sled, a mailbox, a pile of snowballs, Ralphie, the bunny suit on the line
      line(2, 3, 50),
      jump(6, 'randy'), arc(6),
      jump(9, 'cssled'), arc(9),
      jump(12, 'csmailbox'), arc(12),
      jump(16, 'ralphie'), arc(16),
      jump(19, 'cspile'), arc(19),
      swing(22.6, 'csstar', 124), line(22, 4, 45),
      jump(26, 'cscrate'), arc(26),

      // 2. Over the town to school: chimneys, snowballs flying at you
      { b: 30.5, t: 'fly' },
      line(31.5, 3, 130, 10),
      gate(34, 260, 215),
      swoop(37, 'csfly', 175), line(36.5, 3, 75),
      gate(40, 240, 212),
      swoop(43, 'csfly', 90), line(42.5, 3, 200),
      gate(46.3, 280, 210),

      // 3. The schoolyard: snowmen, Ralphie, Farkus throwing snowballs, the frozen flagpole, a giant snowball, wall to wall, Grover Dill
      { b: 49.5, t: 'run' },
      line(50, 3, 50),
      jump(53, 'csman-1'), arc(53),
      jump(56, 'ralphie'), arc(56),
      jump(59, 'csman-2'), arc(59),
      jump(64, 'farkus', { throws: [[62.36, 0]] }), arc(61.7), arc(64),
      jump(67, 'cspole'), arc(67),
      jump(70, 'csroll'), arc(70),
      gap(73.25, 17.7),
      roof(73.95, 5.3, 30), arc(73, 20),
      roof(79.95, 5.3, 65), jump(82, 'csheap', { h: 65 }), giftArc(82, 65),
      roof(85.95, 4.3, 30), arc(85, 55), line(87.2, 4, 80),
      jump(96, 'dill', { throws: [[94.36, 0]] }), arc(93.7), arc(96),

      // 4. The slippery playground: a sled, the Bumpus hounds, snowballs, ledges over the ice, a runaway sled
      { b: 98.5, t: 'speed', k: FAST },
      quick(100.5, 'cssled'), quickArc(100.5),
      quick(103, 'bumpus'), quickArc(103),
      quick(105.5, 'cspile'), quickArc(105.5),
      gap(107.75, 6.75), quickArc(107.5, 10), ledge(108.5, 1.5, 20), quickArc(109.5, 30), ledge(110.5, 1.5, 45), gift(111.29, 220), ledge(112.5, 1.5, 20), quickArc(113.5, 10),
      quick(117, 'csrun'), quickArc(117),
      { b: 119.5, t: 'speed', k: 1 },

      // 5. The department store: leg lamps, the store Santa, a saucer sled to bounce on, the bunny suit, a pile of snowballs, ledges
      jump(123, 'cslamp'), arc(123),
      jump(126, 'cssanta'), arc(126),
      pad(130, 1), ...boing(130),
      jump(134, 'csbunny'), arc(134),
      pad(137, 2), ...boing(137),
      jump(141, 'cslamp'), arc(141),
      gap(144.25, 10.5),
      ledge(144.25, 2.5, 0), arc(146, 15), ledge(147.3, 2, 25), arc(149, 45), ledge(149.95, 2, 50), gift(152.55, 208), ledge(152.4, 2.35, 0),

      // 6. Home at night over the chimneys
      { b: 156.5, t: 'fly' },
      line(157.5, 3, 130, 10),
      gate(160, 260, 215),
      swoop(163, 'csfly', 175), line(162.5, 3, 75),
      gate(166, 240, 212),

      // 7. The living room: the radio, the leg lamp in the window, presents
      { b: 169.5, t: 'run' },
      line(170, 3, 50),
      jump(173, 'csradio'), arc(173),
      jump(176, 'cslamp'), arc(176),
      jump(179, 'csgift'), arc(179),
      line(181, 3, 50),
    ].flat(2),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(3.5, 'cspile'), jump(54.5, 'csman-3'), jump(124.5, 'csgift'), jump(174.5, 'csgift'),
    ],
  };
})());
