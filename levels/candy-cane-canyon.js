/*
 * Level 5: Candy Cane Canyon. Bouncy gumdrops, spinning mints, and candy arches that make you FAST.
 * Same beat-based format as elf-village.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   pad(b, h)               bouncy gumdrop: run onto it and it throws you up. In the air for 2 beats (2.5 when fast)
 *   boing(b, h)             five stars along that flight
 *   { t: 'speed', k }       candy arch. k 1.25 = a quarter faster, 1 = normal again. The music speeds up with you
 *   ledge(b, w, h)          striped candy ledge, w beats wide
 *   lolly(b, h)             giant lollipop, h high
 *   gumdrop, runner         walk back and forth (the candy cane runner goes further and quicker)
 *   mint                    tucks in its feet and rolls at you          frosted  a gumdrop that hops on the spot
 *   hangcane                a candy cane swinging on a rope, h = height of its lower end
 * jump(n, ...) = tap ON beat n at normal speed. quick(n, ...) = the same between the speed arches.
 */
(function (root, level) {
  if (typeof module === 'object' && module.exports) module.exports = level;
  else (root.Levels = root.Levels || []).push(level);
})(typeof self !== 'undefined' ? self : this, (function () {
  const jump = (n, t, o) => ({ b: n + .66, t, ...o });
  const quick = (n, t, o) => ({ b: n + .83, t, ...o });
  const arc = (n, h) => ({ b: n + .66, t: 'arc', h });
  const quickArc = (n, h) => ({ b: n + .83, t: 'arc', h });
  const gap = (b, w) => ({ b, t: 'gap', w });
  const ledge = (b, w, h) => ({ b, t: 'ledge', w, h });
  const star = (b, h) => ({ b, t: 'star', h });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const lolly = (b, h, pink) => ({ b, t: 'lolly', h, pink });
  const hangcane = (b, h, o) => ({ b, t: 'hangcane', h, ...o });
  let colour = 0;
  const pad = (b, h) => ({ b, t: 'pad', h, c: 1 + colour++ % 4 });
  const boing = (b, h, k) => [.2, .35, .5, .65, .8].map(t => star(b - .2 + t * 2 * (k || 1), (h || 0) + 1100 * t * (1 - t) + 30));
  return {
    id: 'candy-cane-canyon', name: 'Candy Cane Canyon', beats: 160,
    checkpoints: [0, 32, 65, 80, 112, 129],
    hints: [
      { from: 7.5, to: 12.5, text: 'Jump over bad guys… or land ON them!' },
      { from: 13.8, to: 18, text: 'Bouncy gumdrop! Run right onto it' },
      { from: 61.5, to: 68, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 79.5, to: 84, text: 'Candy arch: here we go FAST!' },
    ],
    music: [
      { at: 0, song: 'plum', style: 'musicbox' },
      { at: 64, song: 'plum', len: 32, style: 'big' },
      { at: 96, song: 'plum', skip: 32, up: 3, style: 'musicbox' },
      { at: 128, song: 'plum', skip: 32, up: 2, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'gumhills' }, { b: 32, name: 'striped' }, { b: 63, name: 'sugarsky' }, { b: 79, name: 'gumhills' }, { b: 110.5, name: 'sugarsky' }, { b: 127, name: 'sweetnight' }],
    events: [
      // 1. Gumdrop hills - meet the candy gang and the first bouncy gumdrops
      line(3.5, 4, 50),
      jump(7, 'cone'), arc(7),
      jump(10, 'gumdrop'), arc(10),
      jump(13, 'cones'),
      pad(16), ...boing(16),
      jump(20, 'runner'), arc(20),
      jump(23, 'gumdrop'), arc(23),
      pad(26), lolly(26.8, 175), ...boing(26),
      jump(29, 'frosted'),

      // 2. The striped canyon - hop, hop, hop, then gumdrops all the way across
      jump(34, 'mint'), arc(34),
      jump(37, 'wheel'), arc(37),
      gap(39.25, 12.25),
      ledge(39.95, 1.3, 30), arc(39, 10), ledge(41.95, 1.3, 60), arc(41, 45), ledge(43.95, 1.3, 85), arc(43, 70),
      ledge(45.95, 1.1, 20), pad(46.6, 20), ...boing(46.6, 20),
      ledge(48.1, .9, 20), pad(48.55, 20), gift(49.35, 325),
      ledge(50.05, .9, 20), pad(50.5, 20), ...boing(50.5, 20),
      jump(55, 'gumdrop'), arc(55),
      jump(57.5, 'gumdrop', { first: 1 }), arc(57.5),
      jump(60, 'gumdrop'), arc(60),
      line(62.2, 4, 45),

      // 3. Sugar sky - a first flight
      { b: 64, t: 'fly' },
      line(66, 4, 160, 16),
      lolly(70.5, 165), star(70.5, 250),
      hangcane(74.3, 205, { range: .45 }), line(73.6, 3, 110),
      { b: 78, t: 'wheel-spiked', h: 150, sway: 35, swayBeats: 4 }, line(77.4, 3, 60),

      // 4. Back down for a sugar rush - a quarter faster
      { b: 79.5, t: 'run' },
      { b: 81, t: 'speed', k: 1.25 },
      quick(84, 'cone'), quickArc(84),
      quick(87, 'gumdrop'), quickArc(87),
      quick(90, 'cones-tall'),
      pad(93), lolly(94.05, 185, true), ...boing(93, 0, 1.25),
      quick(97, 'mint'), quickArc(97),
      quick(100, 'cone'),
      gap(103.3, 3.9), ledge(104.1, 2.6, 40), quickArc(103, 20), quickArc(106, 20),
      { b: 110, t: 'speed', k: 1 },

      // 5. Up into the sugar sky again, into the sunset
      { b: 111, t: 'fly' },
      lolly(114, 195, true), star(114, 280), gift(116, 305),
      { b: 118.4, t: 'wheel-spiked', h: 200, sway: 0 }, line(117.8, 3, 90),
      hangcane(121.8, 190, { range: .45 }), line(121.1, 3, 95),
      lolly(125.2, 160), star(125.2, 245),

      // 6. Candy night - one last sugar rush
      { b: 128, t: 'run' },
      { b: 131, t: 'speed', k: 1.25 },
      quick(134, 'gumdrop'), quickArc(134),
      quick(137, 'runner'), quickArc(137),
      pad(140), gap(140.5, 5.9), ...boing(140, 0, 1.25),
      ledge(142, .9, 20), pad(142.45, 20), gift(143.5, 325),
      ledge(144.45, .9, 20), pad(144.9, 20), ...boing(144.9, 20, 1.25),
      quick(149, 'frosted'), quickArc(149),
      quick(152, 'cones'), quickArc(152),
      line(155, 8, 50),
    ],
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(5.5, 'cone'), jump(8.5, 'cone'), jump(11.5, 'cone'), jump(18.5, 'cone'), jump(21.5, 'cone'),
      jump(30.5, 'cone'), jump(32, 'cone'), jump(35.5, 'cone'), jump(53, 'cones'),
    ],
  };
})());
