/*
 * The Christmas Movie Collection, 13: Fire & Ice (The Year Without a Santa Claus). Snow Miser and Heat Miser are quarrelling, and the
 * picked reindeer has to get through both their lands: the winter kingdom (ice crystals, snow helpers, a rolling snowball), a flight over
 * the ice castle, Snow Miser's kingdom (Snow Miser throwing snowflakes, a helper pushing a snowball, spinning snowflake wheels, ledges of
 * ice), the village between them, roof to roof, Heat Miser's land (glowing heat panels, volcanoes, fire helpers, Heat Miser throwing
 * fireballs, spinning suns, spiky rollers of fire), a short flight over the lava, and a fast dash to the finish through the village,
 * where fire and ice celebrate together.
 * Pattern: fly early (30.5-49.5), a long run through both lands, a short flight late (141.5-154.5), and the fast stretch at the very end
 * (157.5-178.5, iced: slick). No other level ends on its fast stretch.
 * Same beat-based format as snow-day.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   roofs: ['fisroof', 'fifroof']   roof(b, w, h, 0) is a snowflake block, roof(b, w, h, 1) a flame block.   ledge: 'filedge'   floating ice
 *   portal + portals: 3   the fly and run portals are rings of fire, of fire and ice, and of ice
 *   'smiser' throws snowflakes, 'hmiser' fireballs, 'sminion' and 'hminion' walk, 'fipush' pushes a snowball at you, 'firoll' is a
 *   rolling snowball, 'fisnowfly' a snowflake diving from above, 'fiblaze' a fireball flying straight at you. 'fistar' and 'fisun' spin.
 * Music: Jolly Old Saint Nicholas as a music box (the cold), Deck the Halls (the heat), Up on the Housetop higher (both together).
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
    id: 'fire-ice', name: 'Fire & Ice', movie: 'The Year Without a Santa Claus', beats: 184, floors: true, slick: true, roofs: ['fisroof', 'fifroof'], ledge: 'filedge',
    portal: 'effects/fiportal-', portals: 3, column: ['hazards/fiblock', 'hazards/ficap'],
    checkpoints: [0, 14, 32, 51, 64, 85, 106, 120, 132, 143, 156],
    hints: [
      { from: .5, to: 4.4, text: 'Snow Miser and Heat Miser are fighting!' },
      { from: 7.4, to: 9.8, text: 'A little snow helper! Jump on him!' },
      { from: 16.4, to: 18.8, text: 'A snowball rolls at you!' },
      { from: 29.6, to: 34, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 50, to: 52.4, text: 'Snow Miser\'s ice kingdom!' },
      { from: 57.4, to: 59.8, text: 'Snow Miser throws snowflakes!' },
      { from: 84.6, to: 87, text: 'Over the roofs!' },
      { from: 105, to: 107.4, text: 'Heat Miser\'s land: it\'s hot!' },
      { from: 117.4, to: 119.8, text: 'Heat Miser throws fireballs!' },
      { from: 155, to: 157.4, text: 'Fire and ice together! Faster!' },
      { from: 179, to: 184, text: 'Merry Christmas from both Misers!' },
    ],
    music: [
      { at: 0, song: 'nick', len: 64, style: 'musicbox' },
      { at: 64, song: 'deck', len: 64, style: 'big' },
      { at: 128, song: 'housetop', len: 56, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'fiwinter' }, { b: 29.5, name: 'fisky' }, { b: 49, name: 'ficastle' }, { b: 84, name: 'fivillage' }, { b: 104, name: 'fiheat' },
      { b: 124, name: 'filava' }, { b: 140, name: 'fiskyhot' }, { b: 154, name: 'fifinale' }],
    events: [
      // 1. The winter kingdom: ice crystals, a snow helper, a block of ice, a spiky roller, a snowball rolling at you, a snowflake wheel
      line(2, 3, 50),
      jump(5, 'ficrystal'), arc(5),
      jump(8, 'sminion'), arc(8),
      jump(11, 'ficube'), arc(11),
      jump(14, 'fiice'), arc(14),
      jump(17, 'firoll'), arc(17),
      jump(20, 'fistar'), arc(20),
      jump(23, 'sminion'), arc(23),
      jump(26, 'ficrystal'), arc(26),

      // 2. A flight over the ice castle: blocks of ice, snowflakes diving, a fireball from Heat Miser's side
      { b: 30.5, t: 'fly' },
      line(31.5, 3, 130, 10),
      gate(34, 260, 215),
      swoop(37, 'fisnowfly', 175), line(36.5, 3, 75),
      gate(40, 240, 212),
      swoop(43, 'fiblaze', 90), line(42.5, 3, 200),
      gate(46.3, 280, 210),

      // 3. Snow Miser's kingdom: his helpers, Snow Miser throwing snowflakes, a snowball pushed at you, ledges of ice
      { b: 49.5, t: 'run' },
      jump(53, 'sminion'), arc(53),
      jump(56, 'fiice'), arc(56),
      jump(61, 'smiser', { throws: [[59.36, 0]] }), arc(58.7), arc(61),
      jump(64, 'fipush'), arc(64),
      jump(67, 'fistar'), arc(67),
      jump(70, 'ficube'), arc(70),
      gap(73.25, 10.5),
      ledge(73.25, 2.5, 0), arc(74.75, 15), ledge(76.05, 2, 25), arc(77.75, 45), ledge(78.7, 2, 50), gift(81.3, 208), ledge(81.15, 2.35, 0),

      // 4. The village between the two lands: roof to roof, cold and hot
      gap(87.25, 17.7),
      roof(87.95, 5.3, 30, 0), arc(87, 20),
      roof(93.95, 5.3, 65, 1), jump(96, 'fipot', { h: 65 }), giftArc(96, 65),
      roof(99.95, 4.3, 30, 0), arc(99, 55), line(101.2, 4, 80),

      // 5. Heat Miser's land: fire helpers, heat panels, volcanoes, Heat Miser throwing fireballs, spinning suns
      jump(107, 'hminion'), arc(107),
      jump(110, 'fiheat'), arc(110),
      jump(113, 'fivolc'), arc(113),
      jump(116, 'fiburn'), arc(116),
      jump(121, 'hmiser', { throws: [[119.36, 0]] }), arc(118.7), arc(121),
      jump(124, 'hminion'), arc(124),
      jump(127, 'fisun'), arc(127),
      jump(130, 'fipot'), arc(130),
      jump(133, 'fiheat'), arc(133),
      jump(136, 'hminion'), arc(136),

      // 6. A short flight over the lava
      { b: 141.5, t: 'fly' },
      line(142.5, 3, 130, 10),
      gate(145, 260, 215),
      swoop(148, 'fiblaze', 175), line(147.5, 3, 75),
      gate(151, 240, 212),

      // 7. Fire and ice together: a fast dash through the village to the finish
      { b: 154.5, t: 'run' },
      { b: 157.5, t: 'speed', k: FAST },
      quick(159.5, 'ficrystal'), quickArc(159.5),
      quick(162, 'sminion'), quickArc(162),
      quick(164.5, 'fiheat'), quickArc(164.5),
      gap(166.75, 6.75), quickArc(166.5, 10), ledge(167.5, 1.5, 20), quickArc(168.5, 30), ledge(169.5, 1.5, 45), gift(170.29, 220), ledge(171.5, 1.5, 20), quickArc(172.5, 10),
      quick(176, 'hminion'), quickArc(176),
      { b: 178.5, t: 'speed', k: 1 },
      line(180, 4, 50),
    ].flat(2),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(3.5, 'ficube'), jump(54.5, 'ficrystal'), jump(108.5, 'fipot'), jump(134.5, 'fipot'),
    ],
  };
})());
