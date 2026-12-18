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
    checkpoints: [0, 29.6, 65, 97, 127, 162.2],
    hints: [
      { from: 8.8, to: 11.6, text: 'Jump over the cat… or land ON it!' },
      { from: 11.8, to: 14.6, text: 'Stay low: run under the lantern' },
      { from: 17.2, to: 20, text: 'The ornament falls in front of you. Jump!' },
      { from: 20.4, to: 23, text: 'An owl! Jump over it, or land on it' },
      { from: 29.6, to: 34, text: 'Jump from roof to roof!' },
      { from: 66, to: 71, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 126.6, to: 129.6, text: 'The elf throws presents. Jump!' },
    ],
    music: [
      { at: 0, song: 'housetop', len: 32, style: 'musicbox' },
      { at: 32, song: 'housetop', skip: 32, len: 32 },
      { at: 64, song: 'housetop', len: 32, style: 'musicbox' },
      { at: 96, song: 'housetop', skip: 32, len: 32, style: 'big' },
      { at: 128, song: 'housetop', len: 32 },
      { at: 160, song: 'housetop', skip: 32, len: 32, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'mtown' }, { b: 30, name: 'mroofs' }, { b: 65, name: 'msky' }, { b: 95.5, name: 'mexpress' }, { b: 127, name: 'mclocks' }, { b: 162, name: 'mhome' }],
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

      // 2. From roof to roof
      gap(31.25, 32.7),
      roof(31.95, 5.3, 30, 1), arc(31, 20),
      roof(37.95, 5.3, 65, 2), arc(37, 40), jump(40, 'chim-1', { h: 65 }),
      roof(43.95, 4.3, 30, 1), arc(43, 55), line(45.2, 4, 80),
      roof(48.95, 6.3, 60, 2), arc(48, 40), jump(51.5, 'chim-brick', { h: 60 }), arc(51.5, 60),
      roof(55.95, 3.3, 95, 1), arc(55, 70), gift(57.6, 240),
      roof(59.95, 3.3, 60, 2), arc(59, 85),
      arc(63, 50),

      // 3. Up over the chimney stacks
      { b: 66, t: 'fly' },
      line(68, 4, 160, 16), line(70.5, 4, 205, -18),
      stack(74, 1, 160), star(74, 245),
      swoop(77.5, 'giftbird', 175), line(77, 3, 75),
      stack(81, 2, 175), star(81, 260),
      swoop(84.5, 'owl', 110), line(84, 3, 225),
      stack(88, 3, 165), star(88, 250), gift(89.8, 300),
      swoop(91.5, 'giftbird', 200), line(91, 3, 95),
      stack(93.5, 4, 150), star(93.5, 235),

      // 4. The midnight express
      { b: 96, t: 'run' },
      { b: 97, t: 'speed', k: FAST },
      quick(100, 'chim-1'), quickArc(100),
      quick(103, 'dashelf'), quickArc(103),
      quick(106, 'cat'), quickArc(106),
      quick(109, 'ornfall'), quickArc(109),
      gap(111.25, 6.75), quickArc(111, 10), ledge(112, 1.5, 20), quickArc(113, 30), ledge(114, 1.5, 45), ledge(116, 1.5, 20), quickArc(117, 10),
      quick(120.5, 'chim-brick'), quickArc(120.5),
      quick(123, 'owl'), quickArc(123),
      { b: 126, t: 'speed', k: 1 },

      // 5. Past the clock tower
      jump(131, 'postelf', { throws: [[129.36, 0]] }), arc(128.7), arc(131),
      gap(133.25, 28.7),
      roof(133.95, 5.3, 30, 1), arc(133, 20),
      roof(139.95, 5.3, 65, 2), arc(139, 40), jump(142, 'chim-1', { h: 65 }),
      roof(145.95, 4.3, 30, 1), arc(145, 55), line(147.2, 4, 80),
      roof(150.95, 6.3, 60, 2), arc(150, 40), jump(153.5, 'chim-brick', { h: 60 }), arc(153.5, 60),
      roof(157.95, 3.3, 95, 1), arc(157, 70), gift(159.6, 240),
      arc(161, 60),

      // 6. Home before morning
      { b: 162.5, t: 'speed', k: FAST },
      quick(165, 'dashelf'), quickArc(165),
      quick(168, 'chim-1'), quickArc(168),
      quick(171, 'cat'), quickArc(171),
      quick(174, 'ornfall'), quickArc(174),
      quick(177, 'owl'), quickArc(177),
      quick(180, 'chim-brick'), quickArc(180),
      { b: 183, t: 'speed', k: 1 },
      jump(185.5, 'cat'), arc(185.5),
      line(188, 6, 50),
    ].flat(),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(5, 'chim-1'), jump(26.5, 'chim-1'), quick(98.6, 'chim-1'), quick(119, 'chim-1'), quick(169.5, 'chim-brick'), quick(178.5, 'chim-1'), jump(17.5, 'chim-1'),
    ],
  };
})());
