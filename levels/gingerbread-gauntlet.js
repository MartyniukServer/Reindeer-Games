/*
 * Level 10: Gingerbread Gauntlet. Through the gingerbread village: over cookie spikes, across bridges of cookie blocks that crumble
 * behind you, bouncing on springs, up over the rooftops, and a fast run home along the candy canes.
 * Same beat-based format as workshop-mayhem.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   crumble: true         the ice bridges (ice(b, w, h)) are cookie blocks that crumble and fall once you are across
 *   springs: true         the bouncy pads are springs
 *   ledge: 'icing'        ledges are slabs of icing
 *   column                pictures for the flying gates (machines): cookie blocks with cookie spikes
 *   cookieman (walks), mallow (the marshmallow: hops), cupcake (charges at you), mintroll / gumball (roll at you)
 *   gspike-1..3, gbox-1..2   cookie spikes, cookie blocks with spikes on top. mintsaw, cookiesaw, pinwheel: spinning candy
 * jump(n, ...) = tap ON beat n at normal speed. quick(n, ...) = the same on the candy-cane stretches (FAST times as fast).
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
  const cookies = (b, w, h) => ({ b, t: 'ice', w, h });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const pad = b => ({ b, t: 'pad', c: 1 });
  const boing = b => [.2, .35, .5, .65, .8].map(t => star(b - .2 + t * 2, 1100 * t * (1 - t) + 30));
  const machines = (b, y, gap) => ({ b, t: 'machines', y, gap });
  const pinwheel = (b, h, sway) => ({ b, t: 'pinwheel', h, sway, swayBeats: 4 });
  return {
    id: 'gingerbread-gauntlet', name: 'Gingerbread Gauntlet', beats: 180, floors: true, crumble: true, springs: true, ledge: 'icing', column: ['hazards/gblock', 'hazards/gspike-2'],
    checkpoints: [0, 35, 52, 71, 107, 122, 143],
    hints: [
      { from: 8.8, to: 11.6, text: 'Jump over the gingerbread man… or land ON him!' },
      { from: 14.6, to: 17.2, text: 'Run onto the spring: BOING!' },
      { from: 18.2, to: 20.6, text: 'A peppermint rolls at you. Jump!' },
      { from: 36.4, to: 40, text: 'The cookie bridge crumbles: keep going!' },
      { from: 72, to: 77, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 107.4, to: 110, text: 'Here comes a cupcake!' },
    ],
    music: [
      { at: 0, song: 'twelve', len: 36, style: 'musicbox' },
      { at: 36, song: 'twelve', skip: 36, len: 36 },
      { at: 72, song: 'twelve', len: 36, style: 'musicbox' },
      { at: 108, song: 'twelve', len: 36 },
      { at: 144, song: 'twelve', skip: 36, len: 36, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'gvillage' }, { b: 35, name: 'gbridges' }, { b: 71, name: 'gsky' }, { b: 105.5, name: 'gcastle' }, { b: 143, name: 'gfinale' }],
    events: [
      // 1. Into the village
      line(3.5, 4, 50),
      jump(7, 'gspike-1'), arc(7),
      jump(10, 'cookieman'), arc(10),
      jump(13, 'gbox-1'), arc(13),
      pad(16), ...boing(16),
      jump(19.5, 'mintroll'), arc(19.5),
      jump(22, 'mallow'), arc(22),
      jump(25, 'gspike-2'), arc(25),
      jump(28, 'mintsaw'), arc(28),
      jump(31, 'cookieman'), arc(31),
      jump(33.5, 'gspike-1'), arc(33.5),

      // 2. The cookie bridges
      gap(38.25, 10.5),
      cookies(38.25, 2.5, 0), arc(40, 15), cookies(41.3, 2, 25), arc(43, 45), cookies(43.95, 2, 50), gift(46.55, 208), cookies(46.4, 2.35, 0),
      jump(51, 'gumball'), arc(51),
      jump(54, 'cookieman'), arc(54),
      { b: 56, t: 'speed', k: FAST },
      quick(59, 'gspike-2'), quickArc(59),
      quick(62, 'mintroll'), quickArc(62),
      gap(64.25, 6.75), quickArc(64, 10), ledge(65, 1.5, 20), quickArc(66, 30), cookies(67, 1.5, 45), gift(67.79, 220), ledge(69, 1.5, 20), quickArc(70, 10),
      { b: 71.5, t: 'speed', k: 1 },

      // 3. Over the rooftops
      { b: 72, t: 'fly' },
      line(73.5, 4, 140, 12),
      machines(77, 255, 215), star(77, 175),
      pinwheel(79.4, 60, 0), line(78.6, 5, 200, 10),
      machines(81.3, 235, 212), star(81.3, 195),
      pinwheel(83.6, 230, 0), line(82.8, 5, 120, -10),
      machines(85.8, 300, 210), star(85.8, 130),
      pinwheel(88.6, 130, 30), gift(88.6, 320),
      line(90.1, 4, 140, 24),
      machines(93, 240, 208), star(93, 190),
      machines(96.2, 280, 210), star(96.2, 150),
      pinwheel(98.6, 200, 20), line(98, 4, 90, 10),
      machines(101, 250, 212), star(101, 185),
      machines(104, 270, 210), star(104, 160),

      // 4. Past the gingerbread castle
      { b: 106, t: 'run' },
      jump(109, 'cupcake'), arc(109),
      jump(111.5, 'gspike-1'), arc(111.5),
      jump(114, 'mallow'), arc(114),
      pad(117), ...boing(117),
      jump(120.5, 'cookiesaw'), arc(120.5),
      gap(123.25, 10.5),
      cookies(123.25, 2.5, 0), arc(125, 15), cookies(126.3, 2, 25), arc(128, 45), cookies(128.95, 2, 50), star(131.55, 208), cookies(131.4, 2.35, 0),
      jump(136, 'cupcake'), arc(136),
      jump(139, 'gbox-2'), arc(139),
      jump(141.5, 'mintroll'), arc(141.5),

      // 5. The candy-cane run home
      { b: 144, t: 'speed', k: FAST },
      quick(147, 'cookieman'), quickArc(147),
      quick(150, 'gspike-3'), quickArc(150),
      quick(153, 'gumball'), quickArc(153),
      gap(156.2, 5.1), cookies(156, 5.5, 0), quick(158, 'cupcake'), quickArc(158),
      quick(162.5, 'mintsaw'), quickArc(162.5),
      quick(165, 'gbox-1'), quickArc(165),
      quick(168, 'gspike-2'), quickArc(168),
      { b: 171, t: 'speed', k: 1 },
      jump(173, 'mallow'), arc(173),
      line(175, 6, 50),
    ].flat(),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(5, 'gspike-1'), jump(26.5, 'gspike-1'), jump(36, 'gbox-1'), jump(49.5, 'gspike-1'), jump(134.5, 'gspike-1'),
      quick(56.5, 'gspike-1'), quick(60.5, 'cookiesaw'), quick(145.3, 'gspike-1'), quick(166.5, 'gspike-1'), jump(171.5, 'gspike-1'),
    ],
  };
})());
