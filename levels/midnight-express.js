/*
 * Level 11: Midnight Express. Over the roofs of the sleeping town under the full moon: past smoking chimneys, from roof to roof,
 * up over the big chimney stacks, and fast along the rooftops with the postman elf at your heels.
 * Same beat-based format as gingerbread-gauntlet.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   roofs: true           roof(b, w, h, c) is a knitted roof h above the ground (c 1 or 2: two patterns), with the house below it in the dark
 *   ledge: 'beam'         ledges are wooden beams
 *   stack(b, n, h)        a big chimney stack to fly over: picture n (1-4), h tall
 *   chim-1, chim-2, chim-brick   chimneys (they smoke). ornfall: an ornament falls off its string in front of you and lies there
 *   lantern(b, h)         lantern swinging on a rope, h = height of its lower edge. Run under it
 *   cat (walks), owl and giftbird (swoop down), postelf (throws presents), dashelf (comes running from BEHIND, twice as fast as you)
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
  const roof = (b, w, h, c) => ({ b, t: 'roof', w, h, c });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const lantern = (b, h) => ({ b, t: 'lantern', h });
  const stack = (b, n, h) => ({ b, t: 'stack', n, h });
  const swoop = (b, t, h) => ({ b, t, h });
  return {
    id: 'midnight-express', name: 'Midnight Express', beats: 192, floors: true, roofs: true, ledge: 'beam',
    checkpoints: [0, 31, 45.5, 82, 113, 150, 164],
    hints: [
      { from: 8.8, to: 11.6, text: 'Jump over the cat… or land ON it!' },
      { from: 11.8, to: 14.6, text: 'Stay low: run under the lantern' },
      { from: 17.2, to: 20, text: 'The ornament falls in front of you. Jump!' },
      { from: 20.4, to: 23, text: 'An owl! Jump over it, or land on it' },
      { from: 28, to: 33.5, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 46.6, to: 51, text: 'Jump from roof to roof!' },
      { from: 112.6, to: 115.6, text: 'The elf throws presents. Jump!' },
    ],
    music: [
      { at: 0, song: 'housetop', len: 32, style: 'musicbox' },
      { at: 32, song: 'housetop', skip: 32, len: 32 },
      { at: 64, song: 'housetop', len: 32, style: 'musicbox' },
      { at: 96, song: 'housetop', skip: 32, len: 32, style: 'big' },
      { at: 128, song: 'housetop', len: 32 },
      { at: 160, song: 'housetop', skip: 32, len: 32, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'mtown' }, { b: 28.5, name: 'msky' }, { b: 44, name: 'mroofs' }, { b: 81.5, name: 'mexpress' }, { b: 113, name: 'mclocks' }, { b: 148, name: 'msky' }, { b: 162.5, name: 'mhome' }],
    events: [
      // 1. Over the roofs
      line(3.5, 4, 50),
      jump(7, 'chim-1'), arc(7),
      jump(10, 'cat'), arc(10),
      lantern(13.3, 122), line(12.5, 4, 45),
      jump(16, 'chim-brick'), arc(16),
      jump(19, 'ornfall'), arc(19),
      jump(22, 'owl'), arc(22),
      jump(25, 'chim-2'), arc(25),
      jump(28, 'cat'), arc(28),

      // 2. Up over the chimney stacks
      { b: 30, t: 'fly' },
      line(32.5, 4, 205, -18),
      stack(36, 1, 160), star(36, 245),
      swoop(39.5, 'giftbird', 175), line(39, 3, 75),
      stack(43, 2, 175), star(43, 260),

      // 3. Down again, and from roof to roof
      { b: 44.5, t: 'run' },
      gap(48.25, 32.7),
      roof(48.95, 5.3, 30, 1), arc(48, 20),
      roof(54.95, 5.3, 65, 2), arc(54, 40), jump(57, 'chim-1', { h: 65 }),
      roof(60.95, 4.3, 30, 1), arc(60, 55), line(62.2, 4, 80),
      roof(65.95, 6.3, 60, 2), arc(65, 40), jump(68.5, 'chim-brick', { h: 60 }), arc(68.5, 60),
      roof(72.95, 3.3, 95, 1), arc(72, 70), gift(74.6, 240),
      roof(76.95, 3.3, 60, 2), arc(76, 85),
      arc(80, 50),

      // 4. The midnight express
      { b: 83, t: 'speed', k: FAST },
      quick(86, 'chim-1'), quickArc(86),
      quick(89, 'dashelf'), quickArc(89),
      quick(92, 'cat'), quickArc(92),
      quick(95, 'ornfall'), quickArc(95),
      gap(97.25, 6.75), quickArc(97, 10), ledge(98, 1.5, 20), quickArc(99, 30), ledge(100, 1.5, 45), ledge(102, 1.5, 20), quickArc(103, 10),
      quick(106.5, 'chim-brick'), quickArc(106.5),
      quick(109, 'owl'), quickArc(109),
      { b: 112, t: 'speed', k: 1 },

      // 5. Past the clock tower
      jump(117, 'postelf', { throws: [[115.36, 0]] }), arc(114.7), arc(117),
      gap(119.25, 28.7),
      roof(119.95, 5.3, 30, 1), arc(119, 20),
      roof(125.95, 5.3, 65, 2), arc(125, 40), jump(128, 'chim-1', { h: 65 }),
      roof(131.95, 4.3, 30, 1), arc(131, 55), line(133.2, 4, 80),
      roof(136.95, 6.3, 60, 2), arc(136, 40), jump(139.5, 'chim-brick', { h: 60 }), arc(139.5, 60),
      roof(143.95, 3.3, 95, 1), arc(143, 70), gift(145.6, 240),
      arc(147, 60),

      // 6. One more flight, over the last chimney stacks
      { b: 149, t: 'fly' },
      swoop(152.5, 'owl', 110), line(152, 3, 225),
      stack(156, 3, 165), star(156, 250), gift(157.8, 300),
      swoop(159.5, 'giftbird', 200), line(159, 3, 95),
      stack(161.5, 4, 150), star(161.5, 235),

      // 7. Down, and home before morning
      { b: 163, t: 'run' },
      { b: 164.5, t: 'speed', k: FAST },
      quick(167, 'dashelf'), quickArc(167),
      quick(170, 'chim-1'), quickArc(170),
      quick(173, 'cat'), quickArc(173),
      quick(176, 'ornfall'), quickArc(176),
      quick(179, 'owl'), quickArc(179),
      quick(182, 'chim-brick'), quickArc(182),
      { b: 185, t: 'speed', k: 1 },
      jump(187.5, 'cat'), arc(187.5),
      line(190, 4, 50),
    ].flat(),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(5, 'chim-1'), jump(26.5, 'chim-1'), quick(84.6, 'chim-1'), quick(105, 'chim-1'), quick(171.5, 'chim-brick'), quick(180.5, 'chim-1'), jump(17.5, 'chim-1'),
    ],
  };
})());
