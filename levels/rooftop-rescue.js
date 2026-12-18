/*
 * The Christmas Movie Collection, 3: Rooftop Rescue (The Santa Clause). It is Christmas Eve and the reindeer you picked helps out on the roofs:
 * through a magic fireplace and up into the night, roof to roof across the town, fast through the magic passage, into Santa's workshop
 * at the North Pole, and then flying with Santa's sleigh before landing home on the roofs.
 * Same beat-based format as holiday-meltdown.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   roofs: [..]              roof(b, w, h, c) is a raised floor drawn with picture c of this list (1: snowy roof tiles, 2: workshop girders)
 *   ledge: 'sfloat'          ledges are floating platforms with lights.   portal + portals: the fly and run portals are a magic fireplace (2 drawings)
 *   baubles: [..]            the ornaments that hang over the flying gates (pass)
 *   pass(b, y, gap)          flying gate: a tall chimney from below, an ornament from above, y = middle of the opening
 *   orn(b, h)                an ornament swinging on its rope, h = height of its lower edge. Run under it
 *   Bernard and the drummer bear walk up and down, the elf throws presents, the elf girl comes racing from BEHIND, the wind-up robot and the toy
 *   train come at you, presents winged like birds swoop down while you fly. 'giftfall' falls out of the sky in front of you; 'spress' pounds to the music.
 * Music: Up on the Housetop (Hanby, 1864) and Jolly Old Saint Nicholas (trad., 1800s).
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
  const roof = (b, w, h, c = 1) => ({ b, t: 'roof', w, h, c });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const orn = (b, h) => ({ b, t: 'sorn', h });
  const pass = (b, y, gap) => [{ b, t: 'chimneys', y, gap }, star(b, 430 - y)];
  const swoop = (b, t, h) => ({ b, t, h });
  const giftArc = (n, h = 0) => [star(n + .24, h + 112), gift(n + .66, h + 150), star(n + 1.08, h + 112)];
  return {
    id: 'rooftop-rescue', name: 'Rooftop Rescue', movie: 'The Santa Clause', beats: 176, floors: true, roofs: ['swork', 'sroof'], ledge: 'sfloat',
    portal: 'objects/sportal-', portals: 2, baubles: ['hazards/sorn-1', 'hazards/sorn-2', 'hazards/sorn-3'],
    checkpoints: [0, 23, 35.5, 62.5, 81.5, 105, 132.5, 141.5, 165.5],
    hints: [
      { from: .5, to: 4.4, text: 'Christmas Eve! Santa needs help on the roofs' },
      { from: 7.2, to: 9.6, text: 'Jump on Bernard to bonk him!' },
      { from: 12.4, to: 14.8, text: 'Stay low: run under the ornament' },
      { from: 15.4, to: 17.8, text: 'A present falls from the sky. Jump!' },
      { from: 20.6, to: 26, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 43, to: 46, text: 'Jump from roof to roof!' },
      { from: 68.6, to: 71.2, text: 'The elf throws presents. Jump!' },
      { from: 83.6, to: 86.4, text: 'An elf comes racing from behind!' },
      { from: 104.6, to: 107.2, text: 'Santa\'s workshop at the North Pole!' },
      { from: 120.6, to: 123.2, text: 'Hop along the floating ledges' },
      { from: 138.8, to: 144, text: 'Fly with Santa! HOLD to fly up' },
      { from: 171.5, to: 176, text: 'Christmas is saved! Merry Christmas!' },
    ],
    music: [
      { at: 0, song: 'housetop', len: 64 },
      { at: 64, song: 'nick', len: 64, style: 'big' },
      { at: 128, song: 'housetop', len: 48, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'sroofs' }, { b: 22, name: 'ssky' }, { b: 34, name: 'scity' }, { b: 80.5, name: 'spass' }, { b: 104, name: 'sshop' }, { b: 140, name: 'seve' }, { b: 164, name: 'shome' }],
    events: [
      // 1. Over the roofs on Christmas Eve: chimneys, Bernard, a satellite dish, an ornament to run under, a present falling from the sky
      line(2.5, 4, 50),
      jump(5, 'chim-s1'), arc(5),
      jump(8, 'bernard'), arc(8),
      jump(11, 'sdish'), arc(11),
      orn(13.6, 124), line(13, 4, 45),
      jump(17, 'giftfall'), arc(17),
      jump(20, 'chim-s2'), arc(20),

      // 2. Through the magic fireplace and up into the night, between the chimneys
      { b: 22.5, t: 'fly' },
      line(23, 4, 160, 16),
      pass(26.5, 250, 220),
      swoop(29.5, 'giftbird', 175), line(29, 3, 75),
      pass(32.5, 220, 215),

      // 3. Down onto the town's roofs, and roof to roof
      { b: 34.5, t: 'run' },
      line(35.5, 4, 50),
      jump(38, 'sramp'), arc(38),
      jump(41, 'bear'), arc(41),
      gap(44.25, 17.7),
      roof(44.95, 5.3, 30), arc(44, 20),
      roof(50.95, 5.3, 65), jump(53, 'chim-s3', { h: 65 }), giftArc(53, 65),
      roof(56.95, 4.3, 30), arc(56, 55), line(58.2, 4, 80),
      jump(64, 'srobot'), arc(64),
      jump(67, 'sdish'), arc(67),
      jump(72, 'gelf', { throws: [[70.36, 0]] }), arc(69.7), arc(72),
      jump(75, 'chim-s1'), arc(75),
      jump(78, 'bernard'), arc(78),

      // 4. The magic passage: faster and faster
      { b: 81, t: 'speed', k: FAST },
      quick(83, 'sfan'), quickArc(83),
      quick(86, 'gelfgirl'), quickArc(86),
      quick(89, 'chim-s2'), quickArc(89),
      quick(91.5, 'sramp'), quickArc(91.5),
      quick(94, 'giftfall'), quickArc(94),
      quick(96.5, 'sfan'), quickArc(96.5),
      quick(99, 'srobot'), quickArc(99),
      quick(101.5, 'chim-s3'), quickArc(101.5),
      { b: 104, t: 'speed', k: 1 },

      // 5. Santa's workshop at the North Pole: presses, the bear, the toy train, floating ledges over a gap, an elf with presents, Bernard
      line(104.5, 3, 50),
      jump(107, 'spress'), arc(107),
      jump(110, 'bear'), arc(110),
      jump(113, 'strain'), arc(113),
      jump(117, 'spress'), arc(117),
      gap(121.25, 10.5),
      ledge(121.25, 2.5, 0), arc(123, 15), ledge(124.3, 2, 25), arc(126, 45), ledge(126.95, 2, 50), gift(129.55, 208), ledge(129.4, 2.35, 0),
      jump(135, 'gelf', { throws: [[133.36, 0]] }), arc(132.7), arc(135),
      jump(138, 'bernard'), arc(138),

      // 6. Flying with Santa through the Christmas Eve sky
      { b: 140.5, t: 'fly' },
      line(141, 4, 160, 16),
      pass(144.5, 250, 220),
      swoop(147.5, 'giftbird', 175), line(147, 3, 75),
      pass(151, 205, 215), gift(153, 285),
      pass(155, 265, 215),
      { b: 158, t: 'ornament-big', h: 150, sway: 26, swayBeats: 3 }, line(157.5, 3, 60),
      pass(161.5, 235, 215),

      // 7. Home on the roofs, and fireworks
      { b: 164.5, t: 'run' },
      line(165, 4, 50),
      jump(168, 'chim-s1'), arc(168),
      jump(171, 'bear'), arc(171),
      line(173, 5, 50),
    ].flat(2),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(6.5, 'chim-s3'), jump(39.5, 'sfan'), jump(65.5, 'chim-s2'), jump(76.5, 'sdish'), jump(108.5, 'sfan'), jump(111.5, 'chim-s1'), jump(136.5, 'chim-s3'), jump(169.5, 'sfan'),
    ],
  };
})());
