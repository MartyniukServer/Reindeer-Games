/*
 * The Christmas Movie Collection, 15: March of the Toy Soldiers (The Nutcracker). At midnight the toys come to life and the picked
 * reindeer dashes through them: a fast run across the polished ballroom floor right at the start, the ballroom with its Christmas
 * tree (nutcrackers marching at him, a dancing ballerina, a drum to bounce on, a swinging crown, staves of music to jump along), one
 * long flight over the toy kingdom (falling stars, a swan), the toy blocks, the castle on its bridge (a drummer and a trumpeter
 * marching, a rocking horse), a short flight to the candy palace, and a celebration under the lights.
 * Pattern: the fast stretch at the very start (10.5-31.5, slick), one long flight right in the middle (82.5-101.5), the roofs, and
 * a short flight close to the end (160.5-173.5).
 * Same beat-based format as frozen-adventure.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   roofs: ['nutoys']   toy blocks.   ledge: 'nunote'   a floating stave of music.   pads: 'objects/nupad-'   a drum to bounce on
 *   portal + portals: 3   the fly and run portals are a snowflake, turning
 *   'nured', 'nudrummer', 'nutrump' march at you and 'nutrain' rolls at you (slide), 'nuballet' hops, 'nustar' falls from above,
 *   'nuswan' glides straight at you, 'nucrown' and 'nutiara' swing (run under them), 'nuflake' spins. Borrowed: 'nutcracker'
 *   (Workshop Mayhem's walking nutcracker).
 * Music: the Dance of the Sugar Plum Fairy as a music box, Ding Dong Merrily on High, the Sugar Plum Fairy 2 semitones up.
 * jump(n, ...) = tap ON beat n at normal speed. quick(n, ...) = the same on the fast stretch (FAST times as fast).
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
  const roof = (b, w, h, c = 0) => ({ b, t: 'roof', w, h, c });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const gate = (b, y, gap) => [{ b, t: 'machines', y, gap }, star(b, 430 - y)];
  const swoop = (b, t, h) => ({ b, t, h });
  const swing = (b, t, h) => ({ b, t, h });
  const pad = (b, c = 1) => ({ b, t: 'pad', c });
  const boing = b => [.2, .35, .5, .65, .8].map(t => star(b - .2 + t * 2, 1100 * t * (1 - t) + 30));
  const giftArc = (n, h = 0) => [star(n + .24, h + 112), gift(n + .66, h + 150), star(n + 1.08, h + 112)];
  return {
    id: 'toy-soldiers', name: 'March of the Toy Soldiers', movie: 'The Nutcracker', beats: 184, floors: true, slick: true, roofs: ['nutoys'], ledge: 'nunote',
    pads: 'objects/nupad-', portal: 'effects/nuportal-', portals: 3, column: ['hazards/nublock', 'hazards/nucap'],
    checkpoints: [0, 9, 33, 46, 63, 84, 103, 130, 147, 162, 175],
    hints: [
      { from: .5, to: 4.4, text: 'At midnight the toys come to life!' },
      { from: 8.6, to: 11, text: 'A polished floor: faster!' },
      { from: 34, to: 36.4, text: 'A marching nutcracker! Jump on him!' },
      { from: 43.4, to: 45.8, text: 'Bounce on the drum!' },
      { from: 50.4, to: 52.8, text: 'Run under the crown!' },
      { from: 81.6, to: 86, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 110, to: 112.4, text: 'Over the toy blocks!' },
      { from: 179, to: 184, text: 'Hooray for the Nutcracker!' },
    ],
    music: [
      { at: 0, song: 'plum', len: 64, style: 'musicbox' },
      { at: 64, song: 'dingdong', len: 64, style: 'big' },
      { at: 128, song: 'plum', len: 56, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'nuball' }, { b: 81.5, name: 'nusky' }, { b: 100.5, name: 'nutoy' }, { b: 128.5, name: 'nucastle' }, { b: 159.5, name: 'nusky2' },
      { b: 172.5, name: 'nucandy' }],
    events: [
      // 1. Midnight in the ballroom: straight away, fast across the polished floor
      line(2, 3, 50),
      jump(5, 'nudrum-3'), arc(5),
      { b: 10.5, t: 'speed', k: FAST },
      quick(12.5, 'nugift-3'), quickArc(12.5),
      quick(15, 'nucube'), quickArc(15),
      quick(17.5, 'nudrum-2'), quickArc(17.5),
      gap(19.75, 6.75), quickArc(19.5, 10), ledge(20.5, 1.5, 20), quickArc(21.5, 30), ledge(22.5, 1.5, 45), gift(23.29, 220), ledge(24.5, 1.5, 20), quickArc(25.5, 10),
      quick(29, 'nugift-2'), quickArc(29),
      { b: 31.5, t: 'speed', k: 1 },

      // 2. The ballroom: a nutcracker marching, a ballerina, a drum to bounce on, a crown, staves of music
      jump(35, 'nured'), arc(35),
      jump(38, 'nugift-1'), arc(38),
      jump(41, 'nuballet'), arc(41),
      pad(44, 1), ...boing(44),
      jump(48, 'nucube'), arc(48),
      swing(51.6, 'nucrown', 124), line(51, 4, 45),
      jump(55, 'nutcracker'), arc(55),
      jump(58, 'nuflake'), arc(58),
      jump(61, 'nudrummer'), arc(61),
      gap(64.25, 10.5),
      ledge(64.25, 2.5, 0), arc(65.75, 15), ledge(67.05, 2, 25), arc(68.75, 45), ledge(69.7, 2, 50), gift(72.3, 208), ledge(72.15, 2.35, 0),
      jump(77, 'nushoes'), arc(77), line(79, 2, 50),

      // 3. One long flight over the toy kingdom: falling stars, a swan
      { b: 82.5, t: 'fly' },
      line(83.5, 3, 130, 10),
      gate(86, 260, 215),
      swoop(89, 'nustar', 175), line(88.5, 3, 75),
      gate(92, 240, 212),
      swoop(95, 'nuswan', 90), line(94.5, 3, 200),
      gate(98.3, 280, 210),

      // 4. The toy kingdom: a toy train, a carriage, the toy blocks
      { b: 101.5, t: 'run' },
      jump(105, 'nutrain'), arc(105),
      jump(108, 'nucar'), arc(108),
      gap(111.25, 17.7),
      roof(111.95, 5.3, 30), arc(111, 20),
      roof(117.95, 5.3, 65), jump(120, 'nugift-3', { h: 65 }), giftArc(120, 65),
      roof(123.95, 4.3, 30), arc(123, 55), line(125.2, 4, 80),

      // 5. The castle on its bridge: a trumpeter, a rocking horse, a tiara, the ballerina, the drum again, nutcrackers
      jump(132, 'nutrump'), arc(132),
      jump(135, 'nuhorse'), arc(135),
      swing(138.6, 'nutiara', 124), line(138, 4, 45),
      jump(142, 'nuballet'), arc(142),
      pad(145, 1), ...boing(145),
      jump(149, 'nutcracker'), arc(149),
      jump(152, 'nugift-2'), arc(152),
      jump(155, 'nured'), arc(155), line(157, 2, 50),

      // 6. A short flight to the candy palace
      { b: 160.5, t: 'fly' },
      line(161.5, 3, 130, 10),
      gate(164, 260, 215),
      swoop(167, 'nustar', 175), line(166.5, 3, 75),
      gate(170, 240, 212),

      // 7. The candy palace: a celebration under the lights
      { b: 173.5, t: 'run' },
      jump(177, 'nugift-1'), arc(177),
      jump(180, 'nudrummer'), arc(180),
      line(181.8, 2, 50),
    ].flat(2),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(3.5, 'nugift-3'), jump(36.5, 'nudrum-3'), jump(56.5, 'nugift-3'), jump(133.5, 'nudrum-3'),
    ],
  };
})());
