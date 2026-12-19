/*
 * The Christmas Movie Collection, 5: Runaway Railway (The Polar Express). The reindeer you picked rides the train to the North Pole:
 * the snowy station, the dining car, along the roofs of the carriages, a flight over the mountains, past the tunnels and across the bridges,
 * fast over the frozen lake, a flight under the northern lights, and into the North Pole station.
 * Same beat-based format as nightmare-noel.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   roofs: ['pcar']          roof(b, w, h) is the roof of a carriage.   ledge: 'pledge'   floating slabs of ice
 *   portal + portals: 4      the fly and run portals are a big glowing sleigh bell.   column: the flying gates are red bridge piers crowned with ice
 *   cracks: 'terrain/pcrack-'   ice(b, w, h) is a slab of ice that cracks under him and falls behind him (solid in the rules)
 *   slick: true              the fast stretch over the frozen lake is drawn as an iced floor
 *   bell(b, h)               a sleigh bell swinging on its rope, h = height of its lower edge. Run under it
 *   The conductor walks, the hobo races along the roofs from BEHIND, waiters toss mugs of hot chocolate, a runaway engine charges at you,
 *   golden tickets fly straight at you.
 * Music: Jingle Bells (Pierpont, 1857), verse and chorus, the last chorus 2 semitones higher.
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
  const ice = (b, w, h) => ({ b, t: 'ice', w, h });
  const roof = (b, w, h, c = 1) => ({ b, t: 'roof', w, h, c });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const bell = (b, h) => ({ b, t: 'pbell', h });
  const gate = (b, y, gap) => [{ b, t: 'machines', y, gap }, star(b, 430 - y)];
  const swoop = (b, t, h) => ({ b, t, h });
  const giftArc = (n, h = 0) => [star(n + .24, h + 112), gift(n + .66, h + 150), star(n + 1.08, h + 112)];
  return {
    id: 'polar-express', name: 'Runaway Railway', movie: 'The Polar Express', beats: 176, floors: true, roofs: ['pcar'], ledge: 'pledge', slick: true,
    portal: 'effects/pportal-', portals: 4, column: ['hazards/pblock', 'hazards/pcap'], cracks: 'terrain/pcrack-',
    checkpoints: [0, 16, 32.5, 62, 81, 107.5, 131.5, 148, 162.5],
    hints: [
      { from: .5, to: 4.4, text: 'All aboard the Polar Express!' },
      { from: 7.2, to: 9.6, text: 'Jump on the conductor to bonk him!' },
      { from: 12.4, to: 14.8, text: 'Stay low: run under the bell' },
      { from: 18.4, to: 21, text: 'The waiter throws hot chocolate. Jump!' },
      { from: 33, to: 35.4, text: 'Up on the roof of the train!' },
      { from: 36.2, to: 38.8, text: 'Someone races along the roof from behind!' },
      { from: 40.6, to: 43, text: 'Jump from car to car!' },
      { from: 59.6, to: 64, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 65.6, to: 67.8, text: 'A golden ticket! Fly under it' },
      { from: 81.2, to: 83.8, text: 'A runaway engine! Jump on it' },
      { from: 94.2, to: 96.6, text: 'Hop across the floating ice' },
      { from: 106.8, to: 109.8, text: 'The frozen lake! Faster and faster!' },
      { from: 129.6, to: 133, text: 'Fly under the northern lights!' },
      { from: 147.4, to: 150.2, text: 'The North Pole!' },
      { from: 171.5, to: 176, text: 'You made it! Merry Christmas!' },
    ],
    music: [
      { at: 0, song: 'jingle-verse', len: 64 },
      { at: 64, song: 'jingle-chorus', len: 64, style: 'big' },
      { at: 128, song: 'jingle-chorus', len: 48, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'pstation' }, { b: 16, name: 'pdining' }, { b: 31.5, name: 'proofs' }, { b: 59.5, name: 'psky' }, { b: 80, name: 'pmount' }, { b: 93.5, name: 'pbridges' },
      { b: 106.5, name: 'plake' }, { b: 130.5, name: 'paurora' }, { b: 147, name: 'pnorth' }, { b: 165, name: 'pend' }],
    events: [
      // 1. The snowy station at night: suitcases, the conductor, a bell to run under
      line(2.5, 4, 50),
      jump(5, 'pcase-1'), arc(5),
      jump(8, 'conductor'), arc(8),
      jump(11, 'pcase-2'), arc(11),
      bell(13.6, 124), line(13, 4, 45),

      // 2. The dining car: mugs of hot chocolate, a waiter who throws one, the conductor punching tickets
      jump(17, 'pmug-1'), arc(17),
      jump(22, 'waiter', { throws: [[20.36, 0]] }), arc(19.7), arc(22),
      jump(25, 'pmug-2'), arc(25),
      jump(28, 'conductor'), arc(28),
      jump(31, 'pbox'), arc(31),

      // 3. Up on the roofs of the carriages: the hobo races up from behind, then car to car
      line(32.5, 3, 50),
      jump(35, 'pgift'), arc(35),
      jump(39, 'hobo'), arc(39),
      gap(42.25, 17.7),
      roof(42.95, 5.3, 30), arc(42, 20),
      roof(48.95, 5.3, 65), jump(51, 'pcase-4', { h: 65 }), giftArc(51, 65),
      roof(54.95, 4.3, 30), arc(54, 55), line(56.2, 4, 80),

      // 4. Off the train and over the mountains, between the bridge piers, under the golden tickets
      { b: 61.5, t: 'fly' },
      line(62.5, 3, 130, 10),
      gate(65, 260, 215),
      swoop(68, 'pticket', 175), line(67.5, 3, 75),
      gate(71, 240, 212),
      swoop(74, 'pticket', 90), line(73.5, 3, 200),
      gate(77.3, 280, 210),

      // 5. Past the tunnels: the runaway engine, suitcases, a bell, the conductor, then floating ice over a chasm
      { b: 80.5, t: 'run' },
      line(81, 3, 50),
      jump(84, 'ploco'), arc(84),
      jump(87, 'pcase-1'), arc(87),
      bell(89.6, 124), line(89, 4, 45),
      jump(93, 'conductor'), arc(93),
      gap(96.25, 10.5),
      ledge(96.25, 2.5, 0), arc(98, 15), ledge(99.3, 2, 25), arc(101, 45), ledge(101.95, 2, 50), gift(104.55, 208), ledge(104.4, 2.35, 0),

      // 6. Fast across the frozen lake, where the ice cracks behind him
      { b: 108.5, t: 'speed', k: FAST },
      quick(110.5, 'pcase-2'), quickArc(110.5),
      quick(113, 'hobo'), quickArc(113),
      quick(115.5, 'pmug-1'), quickArc(115.5),
      gap(117.75, 6.75), quickArc(117.5, 10), ledge(118.5, 1.5, 20), quickArc(119.5, 30), ice(120.5, 1.5, 45), gift(121.29, 220), ledge(122.5, 1.5, 20), quickArc(123.5, 10),
      quick(127, 'ploco'), quickArc(127),
      { b: 129.5, t: 'speed', k: 1 },

      // 7. Up under the northern lights
      { b: 131, t: 'fly' },
      line(132, 3, 140, 10),
      gate(134.5, 250, 212),
      swoop(137.5, 'pticket', 175), line(137, 3, 75),
      gate(140.5, 230, 210), gift(142.6, 300),
      gate(145, 280, 210),

      // 8. The North Pole station: presents, a waiter, the conductor, a bell, the hobo once more
      { b: 147.5, t: 'run' },
      line(148, 3, 50),
      jump(151, 'pgift'), arc(151),
      jump(156, 'waiter', { throws: [[154.36, 0]] }), arc(153.7), arc(156),
      jump(159, 'conductor'), arc(159),
      bell(161.6, 124), line(161, 4, 45),
      jump(165, 'hobo'), arc(165),
      jump(168, 'pcase-3'), arc(168),
      jump(171, 'pbox'), arc(171),
      line(173, 5, 50),
    ].flat(2),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(6.5, 'pcase-4'), jump(29.5, 'pmug-2'), jump(85.5, 'pcase-3'), jump(157.5, 'pgift'), jump(169.5, 'pmug-1'),
    ],
  };
})());
