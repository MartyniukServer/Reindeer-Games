/*
 * Level 8: Blizzard Blitz. Up the mountain in a snowstorm, down the other side at full speed, through the wind, and away from an avalanche.
 * Same beat-based format as thin-ice.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   slopes                { from, to, deg }: the path goes down (deg > 0) or up. Only the picture is tilted, the rules stay flat
 *   flags: true           the speed changes are ski flags instead of candy arches
 *   racer                 a penguin on his belly who comes from BEHIND, twice as fast as you. A red ! warns you
 *   digger                a snowman under the snow: only his hat sticks out until you are close
 *   woolball              rolling ball of wool, grows until you meet      icefall   ice that breaks off high up and lands in front of you
 *   hill over a gap       a pillar of rock to land on                     bridge(b, w)   rope bridge
 *   gust(b, w, push)      wind in the air: push < 0 blows you up, > 0 blows you down
 *   hail(b, y, gap)       flying gate: tower of ice below, ice hanging out of the clouds above, y = middle of the opening
 *   chase + avalanche     from this beat an avalanche comes after him, until the crevasse at `to`. Only to look at
 * jump(n, ...) = tap ON beat n at normal speed. quick(n, ...) = the same while running downhill (DOWN times as fast).
 */
(function (root, level) {
  if (typeof module === 'object' && module.exports) module.exports = level;
  else (root.Levels = root.Levels || []).push(level);
})(typeof self !== 'undefined' ? self : this, (function () {
  const DOWN = 1.2;
  const jump = (n, t, o) => ({ b: n + .66, t, ...o });
  const quick = (n, t, o) => ({ b: n + .66 * DOWN, t, ...o });
  const star = (b, h) => ({ b, t: 'star', h });
  const arc = (n, h) => ({ b: n + .66, t: 'arc', h });
  const quickArc = (n, h = 0) => [star(n + .29, h + 112), star(n + .79, h + 150), star(n + 1.29, h + 112)];
  const gap = (b, w) => ({ b, t: 'gap', w });
  const rock = (b, w, h) => ({ b, t: 'hill', w, h });
  const bridge = (b, w) => ({ b, t: 'bridge', w });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const gust = (b, w, push) => ({ b, t: 'gust', w, push });
  const hail = (b, y, gap) => ({ b, t: 'hail', y, gap });
  return {
    id: 'blizzard-blitz', name: 'Blizzard Blitz', beats: 170, flags: true, chase: { from: 115, to: 143.3, avalanche: true },
    slopes: [{ from: 3, to: 30.5, deg: -3.2 }, { from: 30, to: 62, deg: 5.5 }, { from: 92, to: 114, deg: -2.5 }, { from: 114.5, to: 147.5, deg: 6.5 }],
    checkpoints: [0, 31, 63, 91, 114, 147.5],
    hints: [
      { from: 13.4, to: 16.6, text: 'A hat in the snow? Jump over it!' },
      { from: 19.4, to: 22, text: 'Ice is falling! Jump over the heap' },
      { from: 33, to: 36, text: 'Penguin behind you! JUMP!' },
      { from: 63, to: 68, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 69.6, to: 73, text: 'The wind blows you UP: let go!' },
      { from: 114.4, to: 119, text: 'RUN! AVALANCHE!' },
    ],
    music: [
      { at: 0, song: 'orient', len: 32, style: 'musicbox' },
      { at: 32, song: 'orient', skip: 32, len: 32 },
      { at: 64, song: 'orient', len: 28, style: 'musicbox' },
      { at: 92, song: 'orient', len: 24 },
      { at: 116, song: 'orient', skip: 32, len: 32, style: 'big' },
      { at: 148, song: 'orient', skip: 32, len: 32, style: 'musicbox' },
    ],
    scenes: [{ b: 0, name: 'stormfoot' }, { b: 31, name: 'downhill' }, { b: 63, name: 'whiteout' }, { b: 89.5, name: 'buried' }, { b: 113.5, name: 'avalanche' }, { b: 146.5, name: 'aftermath' }],
    events: [
      // 1. Up the mountain - the storm is coming
      line(3.5, 4, 50),
      jump(7, 'wreck'), arc(7),
      jump(9.5, 'barrier'), arc(9.5),
      jump(13, 'woolball'), arc(13),
      jump(16, 'digger'), arc(16),
      jump(18.5, 'snowblocks'), arc(18.5),
      jump(21.5, 'icefall'), arc(21.5),
      jump(24.5, 'digger'), arc(24.5),
      jump(27, 'woolball'), arc(27),
      jump(29.5, 'wreck'), arc(29.5),

      // 2. Down the other side - the penguins are racing too
      { b: 32, t: 'speed', k: DOWN },
      quick(35, 'racer'), quickArc(35),
      quick(38, 'barrier'), quickArc(38),
      quick(41, 'racer'), quickArc(41),
      gap(43.25, 6.75), quickArc(43, 10), rock(44, 1.5, 20), quickArc(45, 30), rock(46, 1.5, 45), gift(46.79, 225), rock(48, 1.5, 20), quickArc(49, 10),
      gap(52.2, 5.1), bridge(52, 5.5), quick(54, 'racer'), quickArc(54),
      quick(59, 'wreck'), quickArc(59),
      { b: 62, t: 'speed', k: 1 },

      // 3. White-out - flying through the wind
      { b: 64, t: 'fly' },
      line(65.5, 4, 140, 12),
      hail(69, 255, 215), star(69, 175),
      gust(70, 2.4, -620), line(70.3, 5, 150, 22),
      hail(73.3, 235, 212), star(73.3, 195),
      gust(74.4, 2.4, 620), line(74.7, 5, 250, -30),
      hail(77.8, 300, 210), star(77.8, 130),
      { b: 80.6, t: 'storm-flake-big', h: 130, sway: 30, swayBeats: 4 }, gift(80.6, 320),
      gust(81.8, 2.4, -620), line(82.1, 4, 140, 24),
      hail(85, 240, 208), star(85, 190),
      hail(88.2, 280, 210), star(88.2, 150),

      // 4. The village under the snow
      { b: 90, t: 'run' },
      jump(93, 'barrier'), arc(93),
      jump(95.5, 'digger'), arc(95.5),
      jump(98, 'icefall'), arc(98),
      jump(103, 'yeti', { throws: [[101.36, 0]] }), arc(100.7), arc(103),
      jump(105.5, 'snowblocks'), arc(105.5),
      jump(108, 'woolball'), arc(108),
      jump(110.5, 'digger'), arc(110.5),
      jump(113, 'wreck'), arc(113),

      // 5. RUN! - the avalanche
      { b: 116, t: 'speed', k: DOWN },
      quick(119, 'barrier'), quickArc(119),
      quick(121.5, 'wreck'), quickArc(121.5),
      gap(124.25, 6.75), quickArc(124, 10), rock(125, 1.5, 25), quickArc(126, 25), rock(127, 1.5, 0), gift(127.79, 225), rock(129, 1.5, 25), quickArc(130, 10),
      quick(133.5, 'icefall'), quickArc(133.5),
      gap(135.7, 5.1), bridge(135.5, 5.5), quick(137, 'woolball'), quickArc(137), quick(139.5, 'woolball'), quickArc(139.5),
      gap(143.3, 2.85), quickArc(143, 20), rock(144, 1.35, 40), quickArc(145, 30),
      { b: 148, t: 'speed', k: 1 },

      // 6. The storm is over
      jump(150.5, 'digger'), arc(150.5),
      jump(153, 'racer'), arc(153),
      jump(155.5, 'barrier'), arc(155.5),
      jump(162.5, 'yeti', { throws: [[158.36, 0], [160.86, 0]] }), arc(157.7), arc(160.2), arc(162.5),
      jump(165, 'woolball'), arc(165),
      line(167, 6, 50),
    ].flat(),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(5.2, 'wreck'), jump(11.2, 'barrier'), jump(91.3, 'wreck'), jump(148.8, 'wreck'),
      quick(33, 'wreck'), quick(50.8, 'wreck'), quick(56.7, 'wreck'), quick(61, 'wreck'), quick(117.4, 'wreck'), quick(131.8, 'wreck'),
    ],
  };
})());
