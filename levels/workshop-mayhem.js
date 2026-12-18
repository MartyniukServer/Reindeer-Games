/*
 * Level 9: Workshop Mayhem. Through Santa's toy factory: past presses and hammers, along the conveyor belts, up into the rafters, and out through the packing room.
 * Same beat-based format as blizzard-blitz.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   belts: true           the fast stretches are conveyor belts (the floor moves) instead of candy arches
 *   floors: true          the floor changes with the scene (metal blocks, red crates), not only after a gap
 *   ledge: 'belt'         ledges are small conveyor belts
 *   pads                  picture for the bouncy pads: here a present on a spring
 *   press, hammer         pound away to the music; when you get there the press is shut and the hammer lies on the floor. Jump over
 *   lift(b, w, h, rise)   a belt on ropes that goes UP by `rise` while you ride it
 *   machines(b, y, gap)   flying gate: a pile of metal blocks with spikes from below, and one from the ceiling, y = middle of the opening
 *   nutcracker (walks), robot (comes marching at you), jester (throws presents), jack (jack-in-the-box: springs up, ducks back in)
 *   bauble                ornament swinging on a rope, h = height of its lower edge. Run under it
 * jump(n, ...) = tap ON beat n at normal speed. quick(n, ...) = the same on a conveyor belt (FAST times as fast).
 */
(function (root, level) {
  if (typeof module === 'object' && module.exports) module.exports = level;
  else (root.Levels = root.Levels || []).push(level);
})(typeof self !== 'undefined' ? self : this, (function () {
  const FAST = 1.2;
  const jump = (n, t, o) => ({ b: n + .66, t, ...o });
  const quick = (n, t, o) => ({ b: n + .66 * FAST, t, ...o });
  // The hammer's head lies on the floor in front of its stand, so the middle of what you jump over is a little further left
  const hammer = n => ({ b: n + .66 + .11, t: 'hammer' }), quickHammer = n => ({ b: n + .66 * FAST + .11, t: 'hammer' });
  const star = (b, h) => ({ b, t: 'star', h });
  const arc = (n, h) => ({ b: n + .66, t: 'arc', h });
  const quickArc = (n, h = 0) => [star(n + .29, h + 112), star(n + .79, h + 150), star(n + 1.29, h + 112)];
  const gap = (b, w) => ({ b, t: 'gap', w });
  const ledge = (b, w, h) => ({ b, t: 'ledge', w, h });
  const lift = (b, w, h, rise) => ({ b, t: 'lift', w, h, rise });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const pad = b => ({ b, t: 'pad', c: 1 });
  const boing = b => [.2, .35, .5, .65, .8].map(t => star(b - .2 + t * 2, 1100 * t * (1 - t) + 30));
  const machines = (b, y, gap) => ({ b, t: 'machines', y, gap });
  const bauble = (b, h) => ({ b, t: 'bauble', h });
  const gear = (b, h, sway) => ({ b, t: 'gear-big', h, sway, swayBeats: 4 });
  return {
    id: 'workshop-mayhem', name: 'Workshop Mayhem', beats: 170, belts: true, ledge: 'belt', pads: 'objects/giftpad-', floors: true,
    checkpoints: [0, 33, 48, 80.5, 103.5, 115, 147.5],
    hints: [
      { from: 8.8, to: 11.6, text: 'Jump over toys… or land ON them!' },
      { from: 11.8, to: 14.6, text: 'The press slams shut. Jump over it!' },
      { from: 17.4, to: 20, text: 'Run onto the present: it throws you up!' },
      { from: 29.5, to: 35, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 47.6, to: 52, text: 'Conveyor belt: here we go FAST!' },
      { from: 61.6, to: 64.6, text: 'Ride the lift: it goes UP!' },
      { from: 96.2, to: 99, text: 'Stay low: run under the ornament' },
    ],
    music: [
      { at: 0, song: 'dingdong', len: 32, style: 'musicbox' },
      { at: 32, song: 'dingdong', len: 32 },
      { at: 64, song: 'dingdong', skip: 32, len: 28, style: 'musicbox' },
      { at: 92, song: 'dingdong', len: 24 },
      { at: 116, song: 'dingdong', skip: 32, len: 32, style: 'big' },
      { at: 148, song: 'dingdong', len: 32, style: 'musicbox' },
    ],
    scenes: [{ b: 0, name: 'toyroom' }, { b: 31, name: 'rafters' }, { b: 47, name: 'assembly' }, { b: 78.5, name: 'packing' }, { b: 101.5, name: 'rafters' }, { b: 113.5, name: 'express' }, { b: 146, name: 'tinker' }],
    events: [
      // 1. The toy room
      line(3.5, 4, 50),
      jump(7, 'woodbox'), arc(7),
      jump(10, 'nutcracker'), arc(10),
      jump(13, 'press'), arc(13),
      jump(16, 'jack'), arc(16),
      pad(19), ...boing(19),
      jump(22.5, 'toolbox'), arc(22.5),
      jump(25, 'gear'), arc(25),
      hammer(28), arc(28),

      // 2. Up into the rafters
      { b: 32, t: 'fly' },
      line(33.5, 4, 140, 12),
      machines(37, 255, 215), star(37, 175),
      gear(39.4, 60, 0), line(38.6, 5, 200, 10),
      machines(41.3, 235, 212), star(41.3, 195),
      gear(43.6, 230, 0), line(42.8, 5, 120, -10),
      machines(45.8, 300, 210), star(45.8, 130),

      // 3. Down onto the assembly line: the floor is a conveyor belt
      { b: 47.5, t: 'run' },
      { b: 49, t: 'speed', k: FAST },
      quick(52, 'robot'), quickArc(52),
      quick(55, 'press'), quickArc(55),
      quick(58, 'spikes'), quickArc(58),
      gap(60.25, 6.75), quickArc(60, 10), ledge(61, 1.5, 20), quickArc(62, 30), lift(63, 1.5, 45, 40), gift(63.79, 245), ledge(65, 1.5, 20), quickArc(66, 10),
      gap(69.2, 5.1), ledge(69, 5.5, 0), quick(71, 'robot'), quickArc(71),
      quickHammer(76), quickArc(76),
      { b: 79, t: 'speed', k: 1 },

      // 4. The packing room
      jump(82, 'spool'), arc(82),
      jump(84.5, 'jack'), arc(84.5),
      jump(87, 'press'), arc(87),
      jump(92, 'jester', { throws: [[90.36, 0]] }), arc(89.7), arc(92),
      pad(94.6), ...boing(94.6),
      bauble(98.3, 122), line(97.5, 4, 45),
      jump(100.5, 'nutcracker'), arc(100.5),

      // 5. Back up in the rafters
      { b: 102.5, t: 'fly' },
      gear(105.6, 130, 30), gift(105.6, 320),
      line(107.1, 4, 140, 24),
      machines(110, 240, 208), star(110, 190),
      machines(113.2, 280, 210), star(113.2, 150),

      // 6. Down onto the express belt
      { b: 114.5, t: 'run' },
      { b: 116, t: 'speed', k: FAST },
      quick(119, 'press'), quickArc(119),
      quick(121.5, 'robot'), quickArc(121.5),
      gap(124.25, 6.75), quickArc(124, 10), ledge(125, 1.5, 25), quickArc(126, 25), lift(127, 1.5, 0, 45), gift(127.79, 245), ledge(129, 1.5, 25), quickArc(130, 10),
      quickHammer(133.5), quickArc(133.5),
      gap(135.7, 5.1), ledge(135.5, 5.5, 0), quick(137, 'spikes'), quickArc(137), quick(139.5, 'gear'), quickArc(139.5),
      gap(143.3, 2.85), quickArc(143, 20), ledge(144, 1.35, 40), quickArc(145, 30),
      { b: 148, t: 'speed', k: 1 },

      // 7. The tinkers' room
      jump(150.5, 'jack'), arc(150.5),
      jump(153, 'nutcracker'), arc(153),
      jump(155.5, 'toolbox-red'), arc(155.5),
      jump(162.5, 'jester', { throws: [[158.36, 0], [160.86, 0]] }), arc(157.7), arc(160.2), arc(162.5),
      hammer(165), arc(165),
      line(167, 6, 50),
    ].flat(),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(5.2, 'spool'), jump(8.5, 'toolbox'), jump(80.3, 'woodbox'), jump(148.8, 'spool'),
      quick(50, 'toolbox'), quick(67.8, 'spool'), quick(73.7, 'toolbox'), quick(78, 'woodbox'), quick(117.4, 'spool'), quick(131.8, 'toolbox'),
    ],
  };
})());
