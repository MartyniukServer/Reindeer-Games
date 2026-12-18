/*
 * Level 6: Frostbite Caverns. Inside the ice mountain: bats, falling icicles, cracking ice and a grumpy yeti.
 * Same beat-based format as elf-village.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   icicle                  hangs from the ceiling, falls before you get there and sticks in the ground: jump over it
 *   ice-spikes              grow out of the snow as you come closer
 *   bat(b)                  dives at your feet: jump over it or land on it     high(b)  a bat at head height: stay down
 *   ice(b, w, h)            bridge of ice blocks, w beats wide. Cracks under you and falls when you have gone
 *   stal(b, y, gap)         flying gate: stalagmite below, icicle above, y = middle of the opening
 *   crystal, bigfoot        walk back and forth          hopper   a crystal critter that hops on the spot
 *   yeti + throws           throws balls of ice. [beat, 0] rolls along the ground: jump. [beat, 100] flies high: stay down
 * jump(n, ...) = tap ON beat n. The only level so far with two flights.
 */
(function (root, level) {
  if (typeof module === 'object' && module.exports) module.exports = level;
  else (root.Levels = root.Levels || []).push(level);
})(typeof self !== 'undefined' ? self : this, (function () {
  const jump = (n, t, o) => ({ b: n + .66, t, ...o });
  const arc = (n, h) => ({ b: n + .66, t: 'arc', h });
  const gap = (b, w) => ({ b, t: 'gap', w });
  const ice = (b, w, h) => ({ b, t: 'ice', w, h });
  const star = (b, h) => ({ b, t: 'star', h });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const high = b => ({ b, t: 'bat', h: 92 });
  const stal = (b, y, gap) => ({ b, t: 'stal', y, gap });
  const flake = (b, h, sway) => ({ b, t: 'ice-flake-big', h, sway, swayBeats: 4 });
  return {
    id: 'frostbite-caverns', name: 'Frostbite Caverns', beats: 180, cave: true,
    checkpoints: [0, 33.5, 57, 89, 112, 133, 154],
    hints: [
      { from: 11.6, to: 16, text: 'Icicles fall! Jump when they land' },
      { from: 23.8, to: 27.6, text: 'High bat: stay DOWN!' },
      { from: 30.5, to: 36, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 64, to: 68, text: 'Cracking ice! Hop across' },
    ],
    music: [
      { at: 0, song: 'bells', len: 32, style: 'musicbox' },
      { at: 32, song: 'bells', len: 24, style: 'musicbox' },
      { at: 56, song: 'bells', skip: 16, len: 32 },
      { at: 88, song: 'bells', skip: 16, len: 24, style: 'big' },
      { at: 112, song: 'bells', len: 20, style: 'musicbox' },
      { at: 132, song: 'bells', skip: 16, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'icecave' }, { b: 31.5, name: 'windcave' }, { b: 55.5, name: 'grotto' }, { b: 87, name: 'icehall' }, { b: 111, name: 'windcave' }, { b: 131, name: 'yetiden' }],
    events: [
      // 1. Into the mountain - crystal critters, the first icicles and the first bats
      line(3.5, 4, 50),
      jump(7, 'ice-spikes'), arc(7),
      jump(10, 'crystal'), arc(10),
      jump(14, 'icicle'),
      jump(17, 'icicle'), arc(17),
      jump(20, 'crystal', { first: 1 }), arc(20),
      jump(23, 'bat'), arc(23),
      high(27), line(26, 5, 45),
      jump(30, 'ice-spikes'), arc(30),

      // 2. The narrow way - flying between ice and ice
      { b: 32.5, t: 'fly' },
      line(33.5, 4, 140, 12),
      stal(37, 250, 215), star(37, 180),
      stal(40.5, 300, 208), star(40.5, 130),
      { b: 44, t: 'bat', h: 170 }, line(43.4, 3, 70),
      stal(47.5, 215, 205), star(47.5, 215),
      flake(51, 85, 25), gift(51, 300),
      stal(54.3, 262, 205), star(54.3, 168),

      // 3. Down into the crystal grotto - across the cracking ice
      { b: 56, t: 'run' },
      jump(60, 'hopper'), arc(60),
      jump(63, 'icicle'), arc(63),
      gap(66.25, 10.5),
      ice(66.25, 2.5, 0), arc(68, 15), ice(69.3, 2, 25), arc(71, 45), ice(71.95, 2, 50), gift(74.55, 208), ice(74.4, 2.35, 0),
      jump(79, 'crystal'), arc(79),
      jump(81.5, 'crystal', { first: 1 }), arc(81.5),
      high(85), line(84, 5, 45),
      jump(87, 'ice-spikes'), arc(87),

      // 4. The great ice hall - here is the yeti
      jump(91, 'icicle'), arc(91),
      jump(93.5, 'icicle'), arc(93.5),
      jump(99, 'yeti', { throws: [[96.66, 0]] }), arc(96), arc(99),
      jump(102, 'ice-flake'), arc(102),
      jump(105, 'bat'), arc(105),
      jump(107.5, 'hopper'), arc(107.5),
      line(109.6, 4, 50),

      // 5. Deeper still - bats in the dark
      { b: 112, t: 'fly' },
      line(113.5, 3, 130, 15),
      stal(116.5, 225, 200), star(116.5, 205),
      { b: 119.8, t: 'bat', h: 90 }, line(119.2, 3, 230),
      stal(123, 300, 198), star(123, 130),
      { b: 126.4, t: 'ice-saw', h: 130, sway: 35, swayBeats: 4 }, line(125.8, 3, 50),
      stal(129.8, 235, 198), star(129.8, 195),

      // 6. The yeti's den - everything at once, and out into the light
      { b: 132, t: 'run' },
      jump(135, 'crystal'), arc(135),
      jump(137.5, 'icicle'), arc(137.5),
      gap(140.25, 12.4),
      ice(140.25, 2.5, 0), arc(142, 15), ice(143.3, 2, 30), arc(145, 50), ice(145.95, 1.8, 60), arc(147, 70), ice(148.2, 1.8, 30), gift(150.3, 190), ice(150.5, 2.15, 0),
      jump(155, 'bigfoot'), arc(155),
      high(159), line(158, 5, 45),
      jump(161.5, 'icicle'), arc(161.5),
      jump(169.5, 'yeti', { throws: [[164.66, 0], [167.16, 0]] }), arc(164), arc(166.5), arc(169.5),
      jump(173, 'ice-spikes'), arc(173),
      line(175.3, 8, 50),
    ],
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(8.5, 'ice-spikes'), jump(12, 'ice-spikes'), jump(15.5, 'ice-spikes'), jump(18.5, 'icicle'), jump(21.5, 'ice-spikes'), jump(25, 'icicle'), jump(28.5, 'icicle'),
      jump(61.5, 'ice-spikes'), jump(64.5, 'ice-spikes'), jump(83, 'icicle'),
      jump(97.5, 'ice-spikes'), jump(100.5, 'icicle'), jump(103.5, 'ice-spikes'),
      jump(156.8, 'ice-spikes'), jump(168, 'ice-spikes'), jump(171.2, 'icicle'),
    ],
  };
})());
