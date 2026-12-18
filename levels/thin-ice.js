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
    id: 'thin-ice', name: 'Thin Ice', beats: 160, water: true, chase: { from: 115.4, to: 125.25 },
    checkpoints: [0, 34, 47.5, 82, 91, 114, 136],
    hints: [
      { from: 10.8, to: 14, text: 'Rolling snowball! Jump over it' },
      { from: 19.2, to: 22, text: 'Seals pop up: jump over or BONK them' },
      { from: 22.6, to: 26, text: 'High penguin: stay DOWN!' },
      { from: 31, to: 36.5, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 47.8, to: 52, text: 'Thin ice! Keep hopping' },
      { from: 115, to: 119.4, text: 'RUN! Giant snowball!' },
    ],
    music: [
      { at: 0, song: 'gentlemen', len: 32, style: 'musicbox' },
      { at: 32, song: 'gentlemen', skip: 32, len: 32 },
      { at: 64, song: 'gentlemen', skip: 64, len: 16, style: 'musicbox' },
      { at: 80, song: 'gentlemen', len: 32 },
      { at: 112, song: 'gentlemen', skip: 32, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'lakeshore' }, { b: 32, name: 'lakesky' }, { b: 46, name: 'openlake' }, { b: 80, name: 'lakesky' }, { b: 88.5, name: 'fishtown' }, { b: 113.5, name: 'moonlake' }, { b: 134.5, name: 'lakeparty' }],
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

      // 2. Over the open lake - between icebergs and floating islands
      { b: 33, t: 'fly' }, gap(34.2, 12),
      line(34.5, 4, 140, 12),
      berg(38, 250, 215), star(38, 180),
      berg(41.5, 300, 208), star(41.5, 130),
      berg(45, 220, 205), star(45, 210),

      // 3. Down onto the thin ice - every sheet breaks behind him
      { b: 46.5, t: 'run' },
      gap(50.25, 18.15), arc(50, 5),
      thin(51, 1.85, 0), arc(52.5, 10), floe(53.5, 1.85, 15), arc(55, 15), thin(56, 1.85, 30), arc(57.5, 30), floe(58.5, 1.85, 20), arc(60, 15),
      thin(61, 2.25, 0), thin(63.25, 2.1, 0), jump(62.5, 'cube'), arc(62.5),
      floe(66, 1.85, 20), gift(65.66, 205), arc(67.5, 15),
      jump(70.5, 'waddler', { first: 1 }), arc(70.5),
      jump(73, 'pingu'), arc(73),
      jump(75.5, 'slider'), arc(75.5),
      jump(78, 'ice-teeth'), arc(78),

      // 4. Up over the lake once more
      { b: 81, t: 'fly' }, gap(81.6, 8),
      berg(85, 230, 202), star(85, 200), gift(86.55, 255),
      berg(88.1, 265, 205), star(88.1, 165),

      // 5. The fishing village - the yeti does not want visitors
      { b: 90, t: 'run' },
      jump(93, 'lake-crystal'), arc(93),
      jump(95.5, 'waddler'), arc(95.5),
      jump(101, 'pusher', { throws: [[99.36, 0]] }), arc(98.7), arc(101),          // close together, so you can see him push
      jump(103.5, 'seal'), arc(103.5),
      jump(106, 'snowroll'), arc(106),
      jump(108.5, 'lake-rock'), arc(108.5),
      high(112), line(111, 5, 45),

      // 6. RUN! - the giant snowball
      jump(117.5, 'cube'), arc(117.5),
      jump(119.5, 'ice-teeth'), arc(119.5),
      jump(121.5, 'cube'), arc(121.5),
      jump(123.5, 'lake-rock'),
      gap(125.25, 9.75), arc(125, 5),
      thin(125.95, 1.65, 10), arc(127.25, 15), floe(128.2, 1.65, 30), arc(129.5, 30), thin(130.45, 1.65, 45), gift(132.41, 220), floe(132.7, 1.65, 25), arc(134, 15),

      // 7. Party on the ice - everybody is here
      jump(138, 'waddler'), arc(138),
      jump(140.5, 'seal'), arc(140.5),
      high(144), line(143, 5, 45),
      jump(146.5, 'snowroll'), arc(146.5),
      jump(154, 'pusher', { throws: [[149.86, 0], [152.36, 0]] }), arc(149.2), arc(151.7), arc(154),
      jump(157, 'ice-teeth'), arc(157),
      line(159, 2, 50),
    ],
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(11.25, 'cube'), jump(17, 'ice-teeth'), jump(20, 'cube'), jump(23, 'ice-teeth'),
      jump(69, 'ice-teeth'), jump(91.5, 'ice-teeth'), jump(110, 'cube'), jump(115.6, 'lake-rock'),
      jump(136.4, 'ice-teeth'), jump(142, 'cube'), jump(145, 'ice-teeth'), jump(158.6, 'cube'),
    ],
  };
})());
