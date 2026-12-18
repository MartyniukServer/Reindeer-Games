/*
 * Level 1: Snowflake Summit.
 *
 * Everything is placed in musical beats (b). 1 beat = half a second.
 *   jump(n, thing)  puts a hazard so that tapping exactly ON beat n clears it.
 *   h = height above the ground.   y = screen height of the opening in a flying gate.
 *
 * After any change run:  node tests/solve.js    (proves the level can still be finished)
 */
(function (root, level) {
  if (typeof module === 'object' && module.exports) module.exports = level;
  else (root.Levels = root.Levels || []).push(level);
})(typeof self !== 'undefined' ? self : this, (function () {
  const jump = (n, t, o) => ({ b: n + .66, t, ...o });
  const arc = (n, h) => ({ b: n + .66, t: 'arc', h });
  const plat = (b, size, h) => ({ b, t: 'platform', size, h });
  const gap = (b, w) => ({ b, t: 'gap', w });
  const star = (b, h) => ({ b, t: 'star', h });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gate = (b, y, gap) => ({ b, t: 'gate', y, gap });

  return {
    id: 'snowflake-summit', name: 'Snowflake Summit', beats: 182,
    checkpoints: [0, 35, 66, 91, 123, 153],
    hints: [
      { from: 2, to: 13, text: 'TAP to jump!' },
      { from: 36, to: 40, text: 'Red sweater blocks are safe to land on' },
      { from: 62, to: 73, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 150, to: 154, text: 'Back to running... final sprint!' },
    ],
    music: [
      { at: 0, song: 'jingle-verse' }, { at: 64, song: 'jingle-chorus' },
      { at: 96, song: 'jingle-verse', skip: 8, style: 'musicbox' }, { at: 152, song: 'jingle-chorus', style: 'big' },
    ],
    scenes: [
      { b: 0, name: 'forest' }, { b: 35, name: 'mountains' }, { b: 64.5, name: 'aurora' },
      { b: 89, name: 'village' }, { b: 121.5, name: 'canyon' }, { b: 151, name: 'finale' },
    ],
    events: [
      // 1. Snowy forest - one jump at a time, lots of room
      line(4, 4, 50),
      jump(8, 'spike-small'), arc(8),
      jump(12, 'log'), arc(12),
      jump(16, 'spike-medium'),
      line(18, 3, 50),
      jump(20, 'spike-double'), arc(20),
      jump(23, 'stump'),
      jump(26, 'spike-small'), arc(26),
      jump(28, 'log'),
      jump(31, 'spike-double'), arc(31),
      { b: 33.66, t: 'gift', h: 165 },

      // 2. Mountain foothills - platforms over gaps
      gap(38, 2.5), plat(38.55, 4, 40), line(38.9, 3, 95),
      jump(43, 'spike-medium'),
      gap(46, 4.4), plat(46.5, 4, 40), plat(48.8, 4, 70), line(46.9, 3, 95), line(49.2, 3, 125),
      jump(52.5, 'log'), arc(52.5),
      gap(55.5, 5.1), plat(56, 3, 35), plat(57.7, 3, 70), plat(59.4, 3, 35), star(56.5, 90), star(58.2, 125), star(59.9, 90),
      { b: 58.2, t: 'gift', h: 245 },
      jump(62.6, 'spike-small'),

      // 3. Take-off - wide open sky, and already the first flight
      { b: 65, t: 'fly' },
      line(66, 4, 150, 18), line(68.5, 4, 205, -18),
      gate(73, 250, 235), star(73, 180),
      gate(77, 200, 225), star(77, 230),
      gate(81, 300, 225), star(81, 130),
      { b: 84, t: 'snowflake', h: 45, sway: 0 }, line(83.4, 3, 265),
      gate(88, 235, 215), star(88, 195),

      // 4. Down into the Christmas village - rhythm combinations
      { b: 89.5, t: 'run' },
      jump(93, 'candy-cane'), arc(93),
      jump(95, 'spike-small'),
      jump(98, 'log'), arc(98),
      jump(100, 'spike-double'),
      plat(103.6, 4, 60), jump(103.6, 'spike-triple'), line(104, 3, 115), jump(106.2, 'spike-small'),
      jump(109, 'stump'), arc(109),
      jump(111, 'spike-medium'),
      jump(113, 'log'), arc(113),
      gap(116, 1.1), arc(115.9),
      jump(119, 'spike-small'),

      // 5. Up again: the frozen canyon - tighter, with spinning snowflakes
      { b: 122, t: 'fly' }, line(122.8, 3, 90, 25),
      gate(126, 290, 205), star(126, 140),
      gate(129.5, 200, 205), star(129.5, 230),
      { b: 132.5, t: 'snowflake', h: 205 }, line(132, 3, 90),
      gate(136, 250, 195), star(136, 180),
      gate(139, 310, 195), star(139, 120),
      { b: 141.7, t: 'gift', h: 285 },
      { b: 141.8, t: 'peppermint', h: 120, sway: 25, swayBeats: 2 },
      gate(145, 235, 200), star(145, 195),
      line(147, 4, 150),

      // 6. Final sprint
      { b: 151, t: 'run' },
      jump(155, 'spike-small'), arc(155),
      jump(157, 'spike-double'),
      jump(159, 'log'), arc(159),
      jump(162, 'candy-cane'),
      jump(164, 'spike-small'), arc(164),
      gap(167, 2.6), plat(167.55, 4, 40), line(167.9, 3, 95),
      jump(172, 'spike-medium'), arc(172),
      jump(174, 'spike-triple'),
      line(176.5, 8, 50),
    ],
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(6, 'spike-small'), jump(10, 'stump'), jump(14, 'spike-small'), jump(21.5, 'spike-small'), jump(24.5, 'spike-small'), jump(29.5, 'spike-small'),
      jump(34, 'spike-small'), jump(36, 'spike-small'),
      jump(96.5, 'spike-small'),
      jump(153, 'spike-small'), jump(160.5, 'spike-small'),
    ],
  };
})());
