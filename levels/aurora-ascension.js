/*
 * Level 12: Aurora Ascension. Up into the northern lights: nearly all of it flying, between piles of ice blocks with crystal tips,
 * past spinning snowflakes, wisps, snowy owls and star sprites, with two short runs over floating islands and icy bars.
 * Same beat-based format as gingerbread-gauntlet.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   islands: true          roof(b, w, h) is a floating island of ice, h above the ground
 *   ledge: 'icebar'        ledges are bars of ice
 *   machines(b, y, gap)    flying gate: ice blocks with crystal tips from below and from above, y = middle of the opening
 *   flake(b, h, sway)      a big spinning snowflake in the air
 *   cgate                  crystal gate: grows out of the snow as you come (only in the drawing). Jump over it
 *   aorn(b, h)             ornament swinging on a rope, h = height of its lower edge. Run under it
 *   wisp (rises up at you from below), snowowl (dives from above), sprite (the sleepy star: flies straight at you)
 * jump(n, ...) = tap ON beat n. Three flights: never assume one fly and one run portal.
 */
(function (root, level) {
  if (typeof module === 'object' && module.exports) module.exports = level;
  else (root.Levels = root.Levels || []).push(level);
})(typeof self !== 'undefined' ? self : this, (function () {
  const jump = (n, t, o) => ({ b: n + .66, t, ...o });
  const star = (b, h) => ({ b, t: 'star', h });
  const arc = (n, h) => ({ b: n + .66, t: 'arc', h });
  const gap = (b, w) => ({ b, t: 'gap', w });
  const ledge = (b, w, h) => ({ b, t: 'ledge', w, h });
  const roof = (b, w, h) => ({ b, t: 'roof', w, h });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const machines = (b, y, gap) => ({ b, t: 'machines', y, gap });
  const flake = (b, h, sway) => ({ b, t: 'aflake', h, sway, swayBeats: 4 });
  const aorn = (b, h) => ({ b, t: 'aorn', h });
  const swoop = (b, t, h) => ({ b, t, h });
  return {
    id: 'aurora-ascension', name: 'Aurora Ascension', beats: 192, islands: true, ledge: 'icebar', column: ['hazards/ablock', 'hazards/acap'], portal: 'effects/aportal-',
    checkpoints: [0, 15.6, 49.6, 77.6, 126.6, 149.6],
    hints: [
      { from: 3.8, to: 6.6, text: 'Jump over the crystals!' },
      { from: 6.8, to: 9.6, text: 'The crystal gate grows. Jump over it!' },
      { from: 9.6, to: 12, text: 'Stay low: run under the ornament' },
      { from: 12.2, to: 15, text: 'An owl! Jump over it, or land on it' },
      { from: 16, to: 21, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 25.6, to: 28.6, text: 'Wisps fly up from below. Follow the stars!' },
      { from: 37.6, to: 40.4, text: 'A star sprite! Fly over it' },
      { from: 53.8, to: 58, text: 'Jump from island to island!' },
    ],
    music: [
      { at: 0, song: 'silent', len: 48, style: 'musicbox' },
      { at: 48, song: 'silent', len: 48 },
      { at: 96, song: 'silent', len: 48, style: 'musicbox' },
      { at: 144, song: 'silent', len: 48, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'anorth' }, { b: 15.5, name: 'asky' }, { b: 49.5, name: 'aisles' }, { b: 77.5, name: 'ahigh' }, { b: 126.5, name: 'acrown' }, { b: 149.5, name: 'apeak' }],
    events: [
      // 1. On the ice under the northern lights
      line(2.5, 4, 50),
      jump(5, 'acrystal-1'), arc(5),
      jump(8, 'cgate'), arc(8),
      aorn(10.8, 122), line(10, 4, 45),
      jump(13, 'snowowl'), arc(13),

      // 2. Up into the lights
      { b: 16, t: 'fly' },
      line(17.5, 4, 140, 12),
      machines(21, 255, 215), star(21, 175),
      flake(23.4, 60, 0), line(22.6, 5, 200, 10),
      machines(25.3, 235, 212), star(25.3, 195),
      swoop(27.6, 'wisp', 230), line(27, 3, 100),
      machines(29.8, 300, 210), star(29.8, 130),
      flake(32.6, 130, 30), gift(32.6, 320),
      line(34.1, 4, 140, 24),
      machines(37, 240, 208), star(37, 190),
      swoop(39.6, 'sprite', 150), line(39, 3, 260),
      machines(42.2, 280, 210), star(42.2, 150),
      flake(44.6, 200, 20), line(44, 4, 90, 10),
      machines(47, 250, 212), star(47, 185),

      // 3. The floating islands
      { b: 50, t: 'run' },
      jump(53, 'acrystal-2'), arc(53),
      gap(55.25, 17.7),
      roof(55.95, 5.3, 30), arc(55, 20),
      roof(61.95, 5.3, 65), arc(61, 40), jump(64, 'aspike', { h: 65 }),
      roof(67.95, 4.3, 30), arc(67, 55), line(69.2, 4, 80),
      arc(72, 30),
      jump(75, 'cgate'), arc(75),

      // 4. High in the aurora
      { b: 78, t: 'fly' },
      line(79.5, 4, 150, 10),
      machines(83, 240, 212), star(83, 190),
      swoop(85.6, 'snowowl', 120), line(85, 3, 240),
      machines(88, 300, 210), star(88, 130),
      flake(90.5, 220, 25), line(89.8, 4, 90, 8),
      machines(93.2, 230, 208), star(93.2, 200),
      swoop(95.8, 'wisp', 260), line(95.2, 3, 110),
      machines(98.4, 270, 210), star(98.4, 160),
      swoop(101, 'sprite', 230), line(100.4, 3, 110),
      machines(103.6, 250, 210), star(103.6, 180),
      flake(106, 100, 30), gift(106, 310),
      machines(108.8, 290, 210), star(108.8, 140),
      swoop(111.4, 'snowowl', 100), line(110.8, 3, 230),
      machines(114, 235, 208), star(114, 195),
      flake(116.4, 240, 20), line(115.8, 4, 110, 8),
      machines(119, 280, 210), star(119, 150),
      swoop(121.6, 'wisp', 220), line(121, 3, 90),
      machines(124.2, 255, 210), star(124.2, 175),

      // 5. The crystal crown: bars of ice over the deep
      { b: 127, t: 'run' },
      jump(130, 'acrystal-3'), arc(130),
      aorn(132.8, 122), line(132, 4, 45),
      jump(135, 'cgate'), arc(135),
      gap(138.25, 10.5),
      ledge(138.25, 2.5, 0), arc(140, 15), ledge(141.3, 2, 25), arc(143, 45), ledge(143.95, 2, 50), gift(146.55, 208), ledge(146.4, 2.35, 0),

      // 6. The ascension: every gate a little higher, until the sky is open
      { b: 150, t: 'fly' },
      line(151.5, 4, 150, 14),
      machines(155, 260, 212), star(155, 170),
      swoop(157.6, 'sprite', 120), line(157, 3, 240),
      machines(160.2, 290, 210), star(160.2, 140),
      flake(162.6, 120, 25), line(162, 4, 250, -8),
      machines(165.4, 240, 210), star(165.4, 190),
      swoop(168, 'wisp', 250), line(167.4, 3, 100),
      machines(170.6, 220, 210), star(170.6, 210),
      swoop(173.2, 'snowowl', 90), line(172.6, 3, 230),
      machines(175.8, 200, 210), star(175.8, 230),
      flake(178.2, 90, 20), line(177.6, 4, 260, 6),
      machines(181, 190, 212), star(181, 240),

      // Down onto the ice
      { b: 184, t: 'run' },
      line(185.5, 8, 50),
    ],
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(2.5, 'aspike'), jump(186.5, 'aspike'), jump(189.5, 'acrystal-3'),
    ],
  };
})());
