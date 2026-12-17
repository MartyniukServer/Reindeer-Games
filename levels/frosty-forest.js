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
    checkpoints: [0, 32, 64, 97, 112, 129],
    hints: [
      { from: 8, to: 13, text: 'Jump over penguins… or land ON them!' },
      { from: 19.5, to: 24, text: 'Run UNDER the bunny when he hops!' },
      { from: 30, to: 35.5, text: 'After a bonk: TAP in the air to jump again!' },
      { from: 70.5, to: 76, text: 'High snowball: stay down!' },
      { from: 93.5, to: 101, text: 'HOLD to fly up  \u2022  LET GO to drop' },
    ],
    music: [
      { at: 0, song: 'king' }, { at: 64, song: 'king', skip: 32 },
      { at: 96, song: 'king', len: 32, style: 'musicbox' },
      { at: 128, song: 'king', skip: 32, up: 2, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'woods' }, { b: 32, name: 'frosthills' }, { b: 64, name: 'snowmen' }, { b: 95, name: 'treetops' }, { b: 127, name: 'grove' }],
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

      // 2. Frosty hills - sliding penguins, and walkers up on the hilltops
      jump(34, 'penguin'), arc(34),
      jump(36, 'spike-double'),
      gap(38.25, 14.7),
      hill(38.95, 5.3, 40), jump(41, 'walker', { h: 40 }), arc(41, 40),
      hill(44.95, 7.3, 75), arc(44, 55), jump(47, 'walker', { h: 75 }), jump(49, 'frosty', { h: 75 }), gift(49.66, 262),
      arc(52, 50),
      jump(55, 'penguin'), arc(55),
      jump(58, 'penguin'), arc(58),
      under(61), line(60.2, 4, 45),

      // 3. Snowmen! - low snowballs to jump, high ones to duck
      jump(69, 'snowman', { throws: [[66.66, 0]] }), arc(66), arc(69),
      jump(77, 'snowman', { throws: [[72.66, 0], [75.1, 100]] }), arc(72), line(74.4, 4, 45), arc(77),
      jump(80, 'frosty'),
      jump(87, 'snowman', { throws: [[83.66, 0], [85.66, 0]] }), arc(83), arc(85), arc(87),
      jump(90, 'penguin'), arc(90),
      jump(92.5, 'spike-small'),

      // 4. Over the treetops
      { b: 96, t: 'fly' },
      line(98, 4, 160, 16),
      pines(102.5, 195, 230), star(102.5, 235),
      pines(106.5, 318, 225), star(106.5, 112),
      { b: 110.3, t: 'snowball-giant', h: 150, sway: 30, swayBeats: 4 }, line(109.8, 3, 318), gift(111.6, 300),
      { b: 116.2, t: 'snowman', throws: [[114.4, 190]] }, line(114, 3, 110),
      pines(119.5, 175, 230, { open: true }), star(119.5, 250),
      { b: 122.6, t: 'snowball-giant', h: 60, sway: 24, swayBeats: 3 }, line(122, 3, 225),
      pines(126, 220, 225), star(126, 210),

      // 5. Christmas grove - everybody at once
      { b: 128, t: 'run' },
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
      jump(30.5, 'stump'), jump(32, 'spike-small'),
      jump(56.5, 'spike-small'), jump(62.5, 'log'), jump(64, 'spike-small'),
      jump(78.5, 'spike-small'), jump(88.5, 'spike-small'), jump(130, 'spike-double'),
    ],
  };
})());
