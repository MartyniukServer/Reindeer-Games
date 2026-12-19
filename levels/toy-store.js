/*
 * The Christmas Movie Collection, 8: Toy Store Stampede (Jingle All the Way). Turbo-Man himself runs (whatever reindeer was picked):
 * in front of the toy store, a quick jetpack hop over the crowd, the toy store (Myron throwing Turbo-Man boxes, jack-in-the-boxes,
 * the wind-up robot, the turning toy display, Howard racing up from behind, shelf to shelf), out over the city, the street (fast),
 * the Christmas parade, and a jetpack flight through the parade with fireworks.
 * Same beat-based format as gift-heist.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   hero: 'turbo'             Turbo-Man plays this level (src/render.js, HEROES): his jetpack is how he flies
 *   roofs: ['jshelf']         roof(b, w, h) is a toy shelf.   ledge: 'jledge'   small girders with lights
 *   arrows: true              the fast stretch gets neon arrows on the floor, as in Sweater Overload
 *   portal + portals: 3       the fly and run portals are a ring of golden sparks, turning
 *   Howard races up from BEHIND, Myron throws Turbo-Man boxes, the wind-up robot walks ('jrobot'), shopping carts charge at you ('jcart'),
 *   jack-in-the-boxes pop ('jjack'), flying presents ('jdrone') and toy rockets ('jrocket') come straight at you.
 * Music: Jingle Bells (the chorus), Deck the Halls, and Jingle Bells again, higher.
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
  const giftArc = (n, h = 0) => [star(n + .24, h + 112), gift(n + .66, h + 150), star(n + 1.08, h + 112)];
  return {
    id: 'toy-store', name: 'Toy Store Stampede', movie: 'Jingle All the Way', hero: 'turbo', beats: 182, floors: true, arrows: true, roofs: ['jshelf'], ledge: 'jledge',
    portal: 'effects/jportal-', portals: 3, column: ['hazards/jblock', 'hazards/jcap'],
    checkpoints: [0, 16, 28, 51, 72, 91, 102, 124, 131, 154, 173],
    hints: [
      { from: .5, to: 4.4, text: 'It\'s Turbo Time! Race to the toy store!' },
      { from: 7.2, to: 9.6, text: 'A runaway shopping cart! Jump!' },
      { from: 13.6, to: 18, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 19.6, to: 21.8, text: 'A toy rocket! Fly under it' },
      { from: 29, to: 31.4, text: 'Myron throws Turbo-Man boxes. Jump!' },
      { from: 38.2, to: 40.6, text: 'A jack-in-the-box! Jump on it' },
      { from: 46.4, to: 48.8, text: 'Howard races up from behind!' },
      { from: 50.6, to: 53, text: 'Jump from shelf to shelf!' },
      { from: 92, to: 94.4, text: 'Out on the street!' },
      { from: 100.4, to: 103.6, text: 'Faster and faster!' },
      { from: 124.2, to: 126.6, text: 'The Christmas parade!' },
      { from: 151.6, to: 156, text: 'Fly through the parade!' },
      { from: 177.5, to: 182, text: 'Turbo-Man saves Christmas!' },
    ],
    music: [
      { at: 0, song: 'jingle-chorus', len: 64, style: 'big' },
      { at: 64, song: 'deck', len: 64, style: 'big' },
      { at: 128, song: 'jingle-chorus', len: 54, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'jmall' }, { b: 13.5, name: 'jsky' }, { b: 26.5, name: 'jtoys' }, { b: 69.5, name: 'jsky' }, { b: 89.5, name: 'jstreet' },
      { b: 122.5, name: 'jparade' }, { b: 151, name: 'jflight' }, { b: 171.5, name: 'jend' }],
    events: [
      // 1. In front of the toy store: Turbo-Man boxes, a runaway shopping cart, presents
      line(2.5, 4, 50),
      jump(5, 'jbox-1'), arc(5),
      jump(8, 'jcart'), arc(8),
      jump(11, 'jgift-1'), arc(11),

      // 2. Turbo Time! A jetpack hop over the crowd: stacks of toy crates, a toy rocket
      { b: 15.5, t: 'fly' },
      line(16.5, 3, 130, 10),
      gate(19, 260, 215),
      swoop(22, 'jrocket', 175), line(21.5, 3, 75),
      gate(25, 240, 212),

      // 3. In the toy store: Myron throws Turbo-Man boxes, a teddy bear, a jack-in-the-box, the wind-up robot, the turning display, Howard
      { b: 27.5, t: 'run' },
      line(28, 3, 50),
      jump(34, 'myron', { throws: [[32.36, 0]] }), arc(31.7), arc(34),
      jump(37, 'jbear'), arc(37),
      jump(40, 'jjack'), arc(40),
      jump(43, 'jrobot'), arc(43),
      jump(46, 'jcarousel'), arc(46),
      jump(49, 'howard'), arc(49),

      // 4. Shelf to shelf
      gap(52.25, 17.7),
      roof(52.95, 5.3, 30), arc(52, 20),
      roof(58.95, 5.3, 65), jump(61, 'jgift-2', { h: 65 }), giftArc(61, 65),
      roof(64.95, 4.3, 30), arc(64, 55), line(66.2, 4, 80),

      // 5. Out of the store and over the city: crates, flying presents, a toy rocket
      { b: 71.5, t: 'fly' },
      line(72.5, 3, 130, 10),
      gate(75, 260, 215),
      swoop(78, 'jdrone', 175), line(77.5, 3, 75),
      gate(81, 240, 212),
      swoop(84, 'jrocket', 90), line(83.5, 3, 200),
      gate(87.3, 280, 210),

      // 6. The street: a shopping cart, boxes, a toy robot, then faster and faster with Howard racing along
      { b: 90.5, t: 'run' },
      line(91, 3, 50),
      jump(94, 'jcart'), arc(94),
      jump(97, 'jbox-2'), arc(97),
      jump(100, 'jtoy'), arc(100),
      { b: 102.5, t: 'speed', k: FAST },
      quick(104.5, 'jgift-3'), quickArc(104.5),
      quick(107, 'howard'), quickArc(107),
      quick(109.5, 'jbox-3'), quickArc(109.5),
      gap(111.75, 6.75), quickArc(111.5, 10), ledge(112.5, 1.5, 20), quickArc(113.5, 30), ledge(114.5, 1.5, 45), gift(115.29, 220), ledge(116.5, 1.5, 20), quickArc(117.5, 10),
      quick(121, 'jcart'), quickArc(121),
      { b: 123.5, t: 'speed', k: 1 },

      // 7. The Christmas parade: a jack-in-the-box, a rocking horse, Myron again, the robot, then girders over a gap in the street
      jump(127, 'jjack'), arc(127),
      jump(130, 'jhorse'), arc(130),
      jump(135, 'myron', { throws: [[133.36, 0]] }), arc(132.7), arc(135),
      jump(138, 'jrobot'), arc(138),
      gap(141.25, 10.5),
      ledge(141.25, 2.5, 0), arc(143, 15), ledge(144.3, 2, 25), arc(146, 45), ledge(146.95, 2, 50), gift(149.55, 208), ledge(149.4, 2.35, 0),

      // 8. The finale: a jetpack flight through the parade, with fireworks
      { b: 153.5, t: 'fly' },
      line(154.5, 3, 130, 10),
      gate(157, 260, 215),
      swoop(160, 'jrocket', 175), line(159.5, 3, 75),
      gate(163, 240, 212),
      swoop(166, 'jdrone', 90), line(165.5, 3, 200),
      gate(169.3, 280, 210),

      // 9. Down in the street, Christmas is saved
      { b: 172.5, t: 'run' },
      line(173, 3, 50),
      jump(176, 'jgift-1'), arc(176),
      line(178, 4, 50),
    ].flat(2),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(6.5, 'jgift-2'), jump(95.5, 'jgift-3'), jump(128.5, 'jbox-1'), jump(179, 'jbox-2'),
    ],
  };
})());
