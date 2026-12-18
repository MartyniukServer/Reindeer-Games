/*
 * Level 14, the finale: The Night Before Christmas. A bit of every level on the way across the North Pole: the village, the toys,
 * the ice, a long flight through the night sky, and at sunrise one last dash to catch Santa's sleigh. Fireworks at the end.
 * Same beat-based format as aurora-ascension.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   gifts: true            roof(b, w, h) is a row of presents to stand on, h above the ground
 *   ledge: 'fledge'        ledges are thin blue sweater
 *   pads: 'objects/fspring-'   the bouncy pads are springs (c = 1, 2 or 3: blue, red, green)
 *   finish: 'objects/fgate'    the finish is the gate with the star
 *   sleigh: true           Santa's sleigh is ahead of him over the last beats (drawn only)
 *   machines(b, y, gap)    flying gate: present blocks with snowy spikes, y = middle of the opening
 *   mine(b, h, sway)       spiked ball in the air.  lamp(b, h): lantern on a rope, run under it
 * Enemies and dangers from the earlier levels keep their own rules and pictures.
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
  const roof = (b, w, h) => ({ b, t: 'roof', w, h });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const pad = (b, c) => ({ b, t: 'pad', c });
  const boing = b => [.2, .35, .5, .65, .8].map(t => star(b - .2 + t * 2, 1100 * t * (1 - t) + 30));
  const machines = (b, y, gap) => ({ b, t: 'machines', y, gap });
  const mine = (b, h, sway, c = 1) => ({ b, t: 'fmine-' + c, h, sway, swayBeats: 4 });
  const lamp = (b, h) => ({ b, t: 'flamp', h });
  const swoop = (b, t, h) => ({ b, t, h });
  return {
    id: 'night-before', name: 'The Night Before Christmas', beats: 200, floors: true, gifts: true, ledge: 'fledge', pads: 'objects/fspring-', finish: 'objects/fgate', sleigh: true,
    column: ['hazards/fblock', 'hazards/fcap'],
    checkpoints: [0, 26.5, 39, 79.6, 113.6, 150],
    hints: [
      { from: .5, to: 4.4, text: 'One last ride: catch up with Santa before sunrise!' },
      { from: 15.6, to: 18.2, text: 'Stay low: run under the lantern' },
      { from: 28.2, to: 31, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 46, to: 48.6, text: 'Boing! The spring throws you up' },
      { from: 58.6, to: 61, text: 'Hop from present to present!' },
      { from: 91, to: 93.4, text: 'Across on the little ledges' },
      { from: 150.4, to: 153, text: 'The sun is coming up. Hurry!' },
      { from: 193, to: 199, text: 'There is Santa! You caught him!' },
    ],
    music: [
      { at: 0, song: 'joy', len: 40, style: 'musicbox' },
      { at: 40, song: 'joy', len: 40 },
      { at: 80, song: 'joy', len: 40, style: 'big' },
      { at: 120, song: 'joy', len: 40, up: 2 },
      { at: 160, song: 'joy', len: 40, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'fvillage' }, { b: 39.5, name: 'ftoys' }, { b: 79.5, name: 'fice' }, { b: 114, name: 'fsky' }, { b: 148.5, name: 'fdawn' }],
    events: [
      // 1. The village: Frosty Forest and Tinsel Town say hello
      line(2.5, 4, 50),
      jump(5, 'fgift-1'), arc(5),
      jump(8, 'walker'), arc(8),
      jump(11, 'fdrum'), arc(11),
      jump(14, 'penguin'), arc(14),
      lamp(16.8, 122), line(16, 4, 45),
      jump(19, 'bunny'), arc(19),
      jump(22, 'fgift-2'), arc(22),
      jump(25, 'cat'), arc(25),
      { b: 28, t: 'fly' },
      line(29, 3, 130, 10),
      machines(31.5, 260, 215), star(31.5, 170),
      mine(33.8, 70, 0), line(33.2, 3, 190), gift(34, 320),
      machines(36, 240, 212), star(36, 190),

      // 2. The toys: Candy Cane Canyon, Workshop Mayhem and Gingerbread Gauntlet
      { b: 38.5, t: 'run' },
      jump(41.5, 'fhorse'), arc(41.5),
      jump(44.5, 'gumdrop'), arc(44.5),
      pad(47.5, 2), ...boing(47.5),
      jump(51, 'nutcracker'), arc(51),
      jump(54, 'gspike-2'), arc(54),
      jump(57, 'jack'), arc(57),
      gap(60.25, 17.7),
      roof(60.95, 5.3, 30), arc(60, 20),
      roof(66.95, 5.3, 65), arc(66, 40), jump(69, 'fgift-3', { h: 65 }),
      roof(72.95, 4.3, 30), arc(72, 55), line(74.2, 4, 80),

      // 3. The ice: Frostbite Caverns, Thin Ice and Midnight Express
      jump(81, 'crystal'), arc(81),
      jump(84, 'ornfall'), arc(84),
      jump(87, 'pingu'), arc(87),
      jump(90, 'acrystal-2'), arc(90),
      gap(92.25, 10.5),
      ledge(92.25, 2.5, 0), arc(94, 15), ledge(95.3, 2, 25), arc(97, 45), ledge(97.95, 2, 50), gift(100.55, 208), ledge(100.4, 2.35, 0),
      jump(105, 'bigfoot'), arc(105),
      jump(108, 'ornfall'), arc(108),
      jump(111, 'swspike-4'), arc(111),

      // 4. The night sky: one long flight with the owls, the wisps, the fairy and the star sprite
      { b: 114.5, t: 'fly' },
      line(115.5, 3, 140, 10),
      machines(118, 255, 212), star(118, 175),
      swoop(120.6, 'owl', 230), line(120, 3, 100),
      machines(123, 240, 210), star(123, 190),
      mine(125.4, 70, 0, 2), line(124.8, 3, 190), gift(125.6, 320),
      machines(127.8, 270, 212), star(127.8, 160),
      swoop(130.6, 'fairy', 150), line(130, 3, 260),
      machines(133.4, 250, 212), star(133.4, 180),
      swoop(136.2, 'wisp', 230), line(135.6, 3, 100),
      machines(138.8, 260, 212), star(138.8, 170),
      mine(141.2, 200, 0, 3), line(140.6, 3, 90),
      swoop(143.6, 'snowowl', 120), line(143, 3, 240),
      machines(146.4, 250, 212), star(146.4, 180),

      // 5. Sunrise: the last dash, Sweater Overload and Gingerbread Gauntlet, and Santa ahead
      { b: 149, t: 'run' },
      jump(152, 'monster'), arc(152),
      { b: 154, t: 'speed', k: FAST },
      quick(156, 'fgift-1'), quickArc(156),
      quick(159, 'cupcake'), quickArc(159),
      quick(162, 'fsaw-2'), quickArc(162),
      quick(165, 'swspike-1'), quickArc(165),
      quick(168, 'fdrum'), quickArc(168),
      { b: 170.5, t: 'speed', k: 1 },
      jump(173, 'rorn'), arc(173),
      jump(176, 'fhorse'), arc(176),
      lamp(178.8, 122), line(178, 4, 45),
      { b: 181, t: 'speed', k: FAST },
      quick(183, 'fgift-3'), quickArc(183),
      quick(186, 'nutcracker'), quickArc(186),
      quick(189, 'fsaw-3'), quickArc(189),
      { b: 191.5, t: 'speed', k: 1 },
      line(193, 6, 50),
    ].flat(),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(6.5, 'swspike-2'), jump(12.5, 'gspike-1'), jump(52.5, 'fgift-2'), jump(82.5, 'swspike-4'), jump(88.5, 'swspike-4'), quick(157.5, 'swspike-1'), jump(174.5, 'fgift-2'), quick(184.5, 'swspike-5'),
    ],
  };
})());
