/*
 * Level 7: Thin Ice. Across the frozen lake, from sunset to the northern lights: seals, penguins, ice that will not hold, and a snowball as big as a house.
 * Same beat-based format as frostbite-caverns.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   water: true           gaps are open water: falling in is a splash
 *   thin(b, w, h)         a sheet of ice, w beats wide. Cracks under him, breaks and sinks when he has gone
 *   floe(b, w, h)         floating ice. Goes down slowly while he is on it, so jump before it is too low
 *   berg(b, y, gap)       flying gate: iceberg below, floating ice island above, y = middle of the opening
 *   snowroll              rolling snowball, grows until you meet            seal    pops up out of a hole in the ice
 *   waddler, pingu        penguins: walks back and forth / hops on the spot     slider  a seal sliding on its belly
 *   pusher + throws       a yeti who shoves ice cubes at you. [beat, 0] = where you meet the cube
 *   chase                 from this beat a giant snowball comes after him, until the ice ends. Only to look at: it cannot catch him
 * jump(n, ...) = tap ON beat n.
 */
(function (root, level) {
  if (typeof module === 'object' && module.exports) module.exports = level;
  else (root.Levels = root.Levels || []).push(level);
})(typeof self !== 'undefined' ? self : this, (function () {
  const jump = (n, t, o) => ({ b: n + .66, t, ...o });
  const arc = (n, h) => ({ b: n + .66, t: 'arc', h });
  const gap = (b, w) => ({ b, t: 'gap', w });
  const thin = (b, w, h) => ({ b, t: 'thin', w, h });
  const floe = (b, w, h) => ({ b, t: 'floe', w, h });
  const star = (b, h) => ({ b, t: 'star', h });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const high = b => ({ b, t: 'pingu', up: true });
  const berg = (b, y, gap) => ({ b, t: 'berg', y, gap });
  return {
    id: 'thin-ice', name: 'Thin Ice', beats: 160, water: true, chase: { from: 113.4, to: 123.25 },
    checkpoints: [0, 32, 64, 89, 112, 134],
    hints: [
      { from: 10.8, to: 14, text: 'Rolling snowball! Jump over it' },
      { from: 19.2, to: 22, text: 'Seals pop up: jump over or BONK them' },
      { from: 22.6, to: 26, text: 'High penguin: stay DOWN!' },
      { from: 30.8, to: 35, text: 'Thin ice! Keep hopping' },
      { from: 63, to: 68, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 113, to: 117.4, text: 'RUN! Giant snowball!' },
    ],
    music: [
      { at: 0, song: 'gentlemen', len: 32, style: 'musicbox' },
      { at: 32, song: 'gentlemen', skip: 32, len: 32 },
      { at: 64, song: 'gentlemen', skip: 64, len: 16, style: 'musicbox' },
      { at: 80, song: 'gentlemen', len: 32 },
      { at: 112, song: 'gentlemen', skip: 32, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'lakeshore' }, { b: 31, name: 'openlake' }, { b: 63, name: 'lakesky' }, { b: 86.5, name: 'fishtown' }, { b: 111.5, name: 'moonlake' }, { b: 132.5, name: 'lakeparty' }],
    events: [
      // 1. The lake shore at sunset - meet the neighbours
      line(3.5, 4, 50),
      jump(7, 'ice-teeth'), arc(7),
      jump(9.5, 'waddler'), arc(9.5),
      jump(13, 'snowroll'), arc(13),
      jump(15.5, 'lake-rock'), arc(15.5),
      jump(18.5, 'slider'), arc(18.5),
      jump(21.5, 'seal'), arc(21.5),
      high(25), line(24, 5, 45),
      jump(27.5, 'snowroll'), arc(27.5),
      jump(30, 'ice-teeth'), arc(30),

      // 2. Thin ice - every sheet breaks behind him
      gap(33.25, 18.15), arc(33, 5),
      thin(34, 1.85, 0), arc(35.5, 10), floe(36.5, 1.85, 15), arc(38, 15), thin(39, 1.85, 30), arc(40.5, 30), floe(41.5, 1.85, 20), arc(43, 15),
      thin(44, 2.25, 0), thin(46.25, 2.1, 0), jump(45.5, 'cube'), arc(45.5),
      floe(49, 1.85, 20), gift(48.66, 205), arc(50.5, 15),
      jump(53.5, 'waddler', { first: 1 }), arc(53.5),
      jump(56, 'pingu'), arc(56),
      jump(58.5, 'slider'), arc(58.5),
      jump(61, 'ice-teeth'), arc(61),

      // 3. Over the open lake - between icebergs and floating islands
      { b: 64, t: 'fly' }, gap(65.2, 21.4),
      line(65.5, 4, 140, 12),
      berg(69, 250, 215), star(69, 180),
      berg(72.5, 300, 208), star(72.5, 130),
      berg(76, 220, 205), star(76, 210),
      berg(79.5, 290, 202), star(79.5, 140),
      line(77.4, 2, 190, -20), gift(81.2, 285),
      berg(83, 230, 202), star(83, 200),
      berg(86.1, 265, 205), star(86.1, 165),

      // 4. The fishing village - the yeti does not want visitors
      { b: 88, t: 'run' },
      jump(91, 'lake-crystal'), arc(91),
      jump(93.5, 'waddler'), arc(93.5),
      jump(99, 'pusher', { throws: [[97.36, 0]] }), arc(96.7), arc(99),          // close together, so you can see him push
      jump(101.5, 'seal'), arc(101.5),
      jump(104, 'snowroll'), arc(104),
      jump(106.5, 'lake-rock'), arc(106.5),
      high(110), line(109, 5, 45),

      // 5. RUN! - the giant snowball
      jump(115.5, 'cube'), arc(115.5),
      jump(117.5, 'ice-teeth'), arc(117.5),
      jump(119.5, 'cube'), arc(119.5),
      jump(121.5, 'lake-rock'),
      gap(123.25, 9.75), arc(123, 5),
      thin(123.95, 1.65, 10), arc(125.25, 15), floe(126.2, 1.65, 30), arc(127.5, 30), thin(128.45, 1.65, 45), gift(130.41, 220), floe(130.7, 1.65, 25), arc(132, 15),

      // 6. Party on the ice - everybody is here
      jump(136, 'waddler'), arc(136),
      jump(138.5, 'seal'), arc(138.5),
      high(142), line(141, 5, 45),
      jump(144.5, 'snowroll'), arc(144.5),
      jump(152, 'pusher', { throws: [[147.86, 0], [150.36, 0]] }), arc(147.2), arc(149.7), arc(152),
      jump(155, 'ice-teeth'), arc(155),
      line(157, 6, 50),
    ],
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(11.25, 'cube'), jump(17, 'ice-teeth'), jump(20, 'cube'), jump(23, 'ice-teeth'),
      jump(52, 'ice-teeth'), jump(62.5, 'cube'), jump(89.5, 'ice-teeth'), jump(108, 'cube'), jump(113.6, 'lake-rock'),
      jump(134.4, 'ice-teeth'), jump(140, 'cube'), jump(143, 'ice-teeth'), jump(156.6, 'cube'),
    ],
  };
})());
