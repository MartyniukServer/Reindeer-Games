/*
 * Level 13: Sweater Overload. The sweater keeps changing: red, purple, blue, green, cream and candy canes, each with its own carol.
 * Five short flights, neon arrows that make you fast, knitted spikes, zappers, peppermint saws and spiky snowflake mines;
 * the sweater monster, the angry ornaments and the yarn octopus.
 * Same beat-based format as gingerbread-gauntlet.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   arrows: true           the fast stretches (speed events, quick() here) have neon arrows on the floor
 *   floors: true           the floor changes with the scene
 *   ledge: 'swledge'       ledges are thin blue sweater
 *   machines(b, y, gap)    flying gate: knitted blocks with knitted spikes, y = middle of the opening
 *   mine(b, h, sway)       spiky snowflake mine in the air
 *   gorn(b, h)             green ornament swinging on a rope, h = height of its lower edge. Run under it
 *   monster (charges at you), octopus (crawls back and forth), rorn (red ornament: hops), zap (lightning between two posts)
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
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const machines = (b, y, gap) => ({ b, t: 'machines', y, gap });
  const mine = (b, h, sway) => ({ b, t: 'swmine', h, sway, swayBeats: 4 });
  const gorn = (b, h) => ({ b, t: 'gorn', h });
  return {
    id: 'sweater-overload', name: 'Sweater Overload', beats: 192, floors: true, arrows: true, ledge: 'swledge', column: ['hazards/swblock', 'hazards/swcap'],
    checkpoints: [0, 21.6, 51.6, 86, 119.6, 153.6],
    hints: [
      { from: 3.8, to: 6.6, text: 'Jump over the knitted spikes!' },
      { from: 6.8, to: 9.6, text: 'The yarn octopus! Jump over it, or land on it' },
      { from: 9.8, to: 12.4, text: 'Zap! Jump over the lightning' },
      { from: 12.6, to: 15.2, text: 'An angry ornament! Jump over it' },
      { from: 15.4, to: 18, text: 'Stay low: run under the ornament' },
      { from: 18.2, to: 21, text: 'The sweater monster charges. Jump!' },
      { from: 22, to: 26, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 35.4, to: 39, text: 'Neon arrows: here you go faster!' },
    ],
    // A medley: a new carol for every sweater
    music: [
      { at: 0, song: 'jingle-chorus', len: 32 },
      { at: 32, song: 'deck', len: 32 },
      { at: 64, song: 'nick', len: 32, style: 'big' },
      { at: 96, song: 'king', len: 32, style: 'musicbox' },
      { at: 128, song: 'plum', len: 32 },
      { at: 160, song: 'jingle-chorus', skip: 32, len: 32, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'sred' }, { b: 31.5, name: 'spurple' }, { b: 63.5, name: 'sblue' }, { b: 95.5, name: 'sgreen' }, { b: 127.5, name: 'scream' }, { b: 159.5, name: 'scane' }],
    events: [
      // 1. The red sweater: everybody says hello
      line(2.5, 4, 50),
      jump(5, 'swspike-1'), arc(5),
      jump(8, 'octopus'), arc(8),
      jump(11, 'zap'), arc(11),
      jump(14, 'rorn'), arc(14),
      gorn(16.8, 122), line(16, 4, 45),
      jump(19, 'monster'), arc(19),
      { b: 22, t: 'fly' },
      line(23, 3, 130, 10),
      machines(25.5, 260, 215), star(25.5, 170),
      mine(27.8, 70, 0), line(27.2, 3, 190), gift(28, 320),
      machines(30, 240, 212), star(30, 190),

      // 2. The purple sweater: neon arrows
      { b: 32.5, t: 'run' },
      jump(35.5, 'swspike-5'), arc(35.5),
      { b: 37, t: 'speed', k: FAST },
      quick(39, 'zap'), quickArc(39),
      quick(42, 'octopus'), quickArc(42),
      quick(45, 'swspike-5'), quickArc(45),
      quick(48, 'swsaw'), quickArc(48),
      { b: 50.5, t: 'speed', k: 1 },
      { b: 52, t: 'fly' },
      line(53, 3, 140, 10),
      machines(55.5, 250, 212), star(55.5, 180),
      mine(57.8, 200, 0), line(57.2, 3, 90),
      machines(60.2, 280, 210), star(60.2, 150),

      // 3. The blue sweater: across on thin ledges
      { b: 63, t: 'run' },
      jump(66, 'swspike-4'), arc(66),
      jump(69, 'monster'), arc(69),
      gap(71.25, 10.5),
      ledge(71.25, 2.5, 0), arc(73, 15), ledge(74.3, 2, 25), arc(76, 45), ledge(76.95, 2, 50), gift(79.55, 208), ledge(79.4, 2.35, 0),
      jump(84, 'zap'), arc(84),
      { b: 86.5, t: 'fly' },
      line(87.5, 3, 140, 10),
      machines(90, 255, 212), star(90, 175),
      mine(92.4, 80, 0), line(91.8, 3, 200),
      machines(94.6, 230, 210), star(94.6, 200),

      // 4. The green sweater
      { b: 97, t: 'run' },
      jump(100, 'rorn'), arc(100),
      jump(103, 'swspike-3'), arc(103),
      gorn(105.8, 122), line(105, 4, 45),
      { b: 107.5, t: 'speed', k: FAST },
      quick(110, 'monster'), quickArc(110),
      quick(113, 'swspike-3'), quickArc(113),
      quick(116, 'zap'), quickArc(116),
      { b: 118.5, t: 'speed', k: 1 },
      { b: 120, t: 'fly' },
      line(121, 3, 150, 10),
      machines(123.5, 270, 212), star(123.5, 160),
      machines(126.6, 240, 210), star(126.6, 190),

      // 5. The cream sweater with the reindeer: fast, over the gaps
      { b: 129.5, t: 'run' },
      jump(132.5, 'octopus'), arc(132.5),
      jump(135.5, 'swspike-2'), arc(135.5),
      { b: 137, t: 'speed', k: FAST },
      quick(139, 'swsaw'), quickArc(139),
      gap(141.25, 6.75), quickArc(141, 10), ledge(142, 1.5, 20), quickArc(143, 30), ledge(144, 1.5, 45), gift(144.79, 220), ledge(146, 1.5, 20), quickArc(147, 10),
      quick(150, 'zap'), quickArc(150),
      { b: 152.5, t: 'speed', k: 1 },
      { b: 154, t: 'fly' },
      line(155, 3, 140, 10),
      machines(157.5, 250, 212), star(157.5, 180),
      mine(159.8, 220, 20), line(159.2, 3, 90),
      machines(162.4, 270, 210), star(162.4, 160),

      // 6. Candy canes and fireworks: the last dash
      { b: 165, t: 'run' },
      jump(168, 'monster'), arc(168),
      { b: 170, t: 'speed', k: FAST },
      quick(172, 'swspike-1'), quickArc(172),
      quick(175, 'octopus'), quickArc(175),
      quick(178, 'zap'), quickArc(178),
      quick(181, 'swspike-5'), quickArc(181),
      { b: 183.5, t: 'speed', k: 1 },
      jump(186, 'rorn'), arc(186),
      line(188.5, 6, 50),
    ].flat(),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(12.5, 'swspike-4'), quick(40.5, 'swspike-5'), quick(46.5, 'swspike-2'), jump(101.5, 'swspike-3'), quick(111.5, 'swspike-3'), jump(134, 'swspike-2'), quick(176.5, 'swspike-1'),
    ],
  };
})());
