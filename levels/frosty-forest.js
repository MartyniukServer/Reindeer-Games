/*
 * Level 3: Frosty Forest. The first level with enemies that move.
 * Same beat-based format as the other levels, plus (all the moves are explained in src/sim.js, ENEMIES):
 *   walker, frosty          walk back and forth on one spot (blue penguin, snowman in a red hat)
 *   penguin                 waits, then slides at you on his belly
 *   bunny                   hops on the beat. Jump over him, or with up:true run underneath
 *   snowman + throws        throws snowballs. [beat, 0] rolls along the ground: jump. [beat, 100] flies high: stay down
 *   hill(b, w, h)           raised ground, w beats wide
 *   After landing on an enemy the player can jump once more in the air.
 * For every enemy b is the place where the two of you MEET, so jump(n, 'walker') still means: tap ON beat n.
 */
(function (root, level) {
  if (typeof module === 'object' && module.exports) module.exports = level;
  else (root.Levels = root.Levels || []).push(level);
})(typeof self !== 'undefined' ? self : this, (function () {
  const jump = (n, t, o) => ({ b: n + .66, t, ...o });
  const arc = (n, h) => ({ b: n + .66, t: 'arc', h });
  const gap = (b, w) => ({ b, t: 'gap', w });
  const hill = (b, w, h) => ({ b, t: 'hill', w, h });
  const star = (b, h) => ({ b, t: 'star', h });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const pines = (b, y, gap, o) => ({ b, t: 'pines', y, gap, ...o });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const under = b => ({ b, t: 'bunny', up: true });
  return {
    id: 'frosty-forest', name: 'Frosty Forest', beats: 160,
    checkpoints: [0, 33, 50, 83, 99, 129],
    hints: [
      { from: 8, to: 13, text: 'Jump over penguins… or land ON them!' },
      { from: 19.5, to: 24, text: 'Run UNDER the bunny when he hops!' },
      { from: 26.5, to: 30.5, text: 'After a bonk: TAP in the air to jump again!' },
      { from: 30.5, to: 38, text: 'HOLD to fly up  \u2022  LET GO to drop' },
      { from: 104.5, to: 110, text: 'High snowball: stay down!' },
    ],
    music: [
      { at: 0, song: 'king' }, { at: 64, song: 'king', skip: 32 },
      { at: 96, song: 'king', len: 32, style: 'musicbox' },
      { at: 128, song: 'king', skip: 32, up: 2, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'woods' }, { b: 31.5, name: 'treetops' }, { b: 48.5, name: 'frosthills' }, { b: 81.5, name: 'treetops' }, { b: 97, name: 'snowmen' }, { b: 127, name: 'grove' }],
    events: [
      // 1. Edge of the forest - meet the penguin who walks and the bunny who hops
      line(3.5, 4, 50),
      jump(7, 'log'), arc(7),
      jump(10, 'walker'), arc(10),
      jump(13, 'spike-small'),
      jump(15, 'walker'), arc(15),
      jump(18, 'bunny'), arc(18),
      under(22), line(21.2, 5, 45),
      jump(24, 'stump'), arc(24),
      under(27.5), line(26.7, 4, 45),
      jump(29, 'walker'), arc(29),

      // 2. Up over the treetops already
      { b: 32, t: 'fly' },
      line(34, 4, 160, 16),
      pines(38.5, 195, 230), star(38.5, 235),
      pines(42.5, 318, 225), star(42.5, 112),
      { b: 46.3, t: 'snowball-giant', h: 150, sway: 30, swayBeats: 4 }, line(45.8, 3, 318), gift(47.6, 300),

      // 3. Down to the frosty hills - sliding penguins, and walkers up on the hilltops
      { b: 48.5, t: 'run' },
      jump(52, 'penguin'), arc(52),
      jump(54, 'spike-double'),
      gap(56.25, 14.7),
      hill(56.95, 5.3, 40), jump(59, 'walker', { h: 40 }), arc(59, 40),
      hill(62.95, 7.3, 75), arc(62, 55), jump(65, 'walker', { h: 75 }), jump(67, 'frosty', { h: 75 }), gift(67.66, 262),
      arc(70, 50),
      jump(73, 'penguin'), arc(73),
      jump(76, 'penguin'), arc(76),
      under(79), line(78.2, 4, 45),

      // 4. Up again, over the treetops - a snowman throws from below
      { b: 82, t: 'fly' },
      { b: 86.2, t: 'snowman', throws: [[84.4, 190]] }, line(84, 3, 110),
      pines(89.5, 175, 230, { open: true }), star(89.5, 250),
      { b: 92.6, t: 'snowball-giant', h: 60, sway: 24, swayBeats: 3 }, line(92, 3, 225),
      pines(96, 220, 225), star(96, 210),

      // 5. Down among the snowmen! - low snowballs to jump, high ones to duck
      { b: 97, t: 'run' },
      jump(103, 'snowman', { throws: [[100.66, 0]] }), arc(100), arc(103),
      jump(111, 'snowman', { throws: [[106.66, 0], [109.1, 100]] }), arc(106), line(108.4, 4, 45), arc(111),
      jump(114, 'frosty'),
      jump(121, 'snowman', { throws: [[117.66, 0], [119.66, 0]] }), arc(117), arc(119), arc(121),
      jump(124, 'penguin'), arc(124),
      jump(126.5, 'spike-small'),

      // 6. Christmas grove - everybody at once
      jump(132, 'walker'), arc(132),
      jump(134, 'penguin'), arc(134),
      under(137.3), line(136.5, 4, 45),
      gap(139.25, 9.7),
      hill(139.95, 4.3, 45), arc(139, 25), jump(142, 'frosty', { h: 45 }),
      hill(144.95, 3.3, 80), arc(144, 60), gift(146.6, 230),
      arc(148, 45),
      jump(153, 'snowman', { throws: [[151.66, 0]] }), arc(151), arc(153),
      line(155.5, 7, 50),
    ],
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(5.5, 'spike-small'), jump(8.5, 'spike-small'), jump(11.5, 'spike-small'), jump(16.5, 'spike-small'), jump(19.5, 'spike-small'),
      jump(30.5, 'stump'),
      jump(74.5, 'spike-small'),
      jump(112.5, 'spike-small'), jump(122.5, 'spike-small'), jump(130, 'spike-double'),
    ],
  };
})());
