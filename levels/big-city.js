/*
 * The Christmas Movie Collection, 7: Christmas in the Big City (Elf). The reindeer you picked leaves Santa's workshop for New York:
 * the workshop, the North Pole, a flight south, the busy streets and their taxis, along the roofs, the mailroom (fast, on conveyor belts),
 * the department store with its bouncy shoes and maple syrup, a snowball fight in Central Park, and a flight over the skyline.
 * Same beat-based format as gift-heist.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   roofs: ['eroof']          roof(b, w, h) is a green shingled roof.   ledge: 'ecane'   candy-cane ledges
 *   belts: true               the fast stretch is drawn as conveyor belts (the mailroom), as in Workshop Mayhem
 *   pads: 'objects/epad-'     pad(b, 1) an elf shoe on a spring, pad(b, 2) a puddle of maple syrup: both throw him up
 *   portal + portals: 3       the fly and run portals are the department store's revolving door, turning
 *   swing(b, t, h)            a lamp, star or ornament swinging on its rope, h = height of its lower edge. Run under it
 *   There is no sheet of characters for this movie: the elves (one throws snowballs, 'eelf'; one races up from behind), the wind-up robot,
 *   the toy bear and the winged presents are Rooftop Rescue's. Taxis charge at you ('etaxi'), giant snowballs roll ('esnow').
 * Music: Jolly Old Saint Nicholas as a music box at the North Pole, Jingle Bells in New York, Deck the Halls, and Jingle Bells again, higher.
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
  const swing = (b, t, h) => ({ b, t, h });
  const gate = (b, y, gap) => [{ b, t: 'machines', y, gap }, star(b, 430 - y)];
  const swoop = (b, t, h) => ({ b, t, h });
  const pad = (b, c = 1) => ({ b, t: 'pad', c });
  const boing = b => [.2, .35, .5, .65, .8].map(t => star(b - .2 + t * 2, 1100 * t * (1 - t) + 30));
  const giftArc = (n, h = 0) => [star(n + .24, h + 112), gift(n + .66, h + 150), star(n + 1.08, h + 112)];
  return {
    id: 'big-city', name: 'Christmas in the Big City', movie: 'Elf', beats: 194, floors: true, belts: true, roofs: ['eroof'], ledge: 'ecane', pads: 'objects/epad-',
    portal: 'effects/eportal-', portals: 3, column: ['hazards/eblock', 'hazards/ecap'],
    checkpoints: [0, 22, 40, 52, 77, 97, 119, 143, 169, 185],
    hints: [
      { from: .5, to: 4.4, text: 'Santa\'s workshop at the North Pole' },
      { from: 7.2, to: 9.6, text: 'Jump on the toy bear to bonk it!' },
      { from: 12.4, to: 14.8, text: 'Stay low: run under the ornament' },
      { from: 15.4, to: 17.8, text: 'The wind-up robot marches at you. Jump!' },
      { from: 26.2, to: 28.6, text: 'Bounce on the elf shoe!' },
      { from: 30, to: 32.4, text: 'An elf races up from behind!' },
      { from: 37.6, to: 42, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 44, to: 46.2, text: 'A flying present! Fly under it' },
      { from: 52, to: 54.6, text: 'New York City! Watch out for taxis' },
      { from: 59, to: 61.4, text: 'An elf throws snowballs. Jump!' },
      { from: 76.6, to: 79, text: 'Jump from roof to roof!' },
      { from: 95.4, to: 98.8, text: 'The mailroom: faster and faster!' },
      { from: 119.4, to: 121.8, text: 'The department store' },
      { from: 123, to: 125.2, text: 'Maple syrup! Bounce!' },
      { from: 143.4, to: 146, text: 'Snowball fight in Central Park!' },
      { from: 166.4, to: 170.4, text: 'Fly over the New York skyline!' },
      { from: 189.5, to: 194, text: 'Christmas spirit! Merry Christmas!' },
    ],
    music: [
      { at: 0, song: 'nick', len: 40, style: 'musicbox' },
      { at: 40, song: 'jingle-chorus', len: 64, style: 'big' },
      { at: 104, song: 'deck', len: 48, style: 'big' },
      { at: 152, song: 'jingle-chorus', len: 42, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'eshop' }, { b: 20.5, name: 'enorth' }, { b: 37.5, name: 'esky' }, { b: 50.5, name: 'ecity' }, { b: 76.5, name: 'eroofs' }, { b: 94.5, name: 'email' },
      { b: 120.5, name: 'estore' }, { b: 143.5, name: 'epark' }, { b: 166.5, name: 'eskyline' }, { b: 183.5, name: 'eend' }],
    events: [
      // 1. Santa's workshop: presents, a toy bear, cookies, an ornament to run under, the wind-up robot, gumdrops
      line(2.5, 4, 50),
      jump(5, 'egift'), arc(5),
      jump(8, 'bear'), arc(8),
      jump(11, 'ecookie'), arc(11),
      swing(13.6, 'eorn', 124), line(13, 4, 45),
      jump(17, 'srobot'), arc(17),
      jump(20, 'egum'), arc(20),

      // 2. The North Pole: little trees, a bouncy elf shoe, an elf racing up from behind
      line(22.5, 3, 50),
      jump(25, 'etree-2'), arc(25),
      pad(28, 1), ...boing(28),
      jump(32, 'gelfgirl'), arc(32),
      jump(35, 'etree-3'), arc(35),
      line(37, 3, 50),

      // 3. Through the revolving door and south: candy-cane pillars, a winged present
      { b: 39.5, t: 'fly' },
      line(40.5, 3, 130, 10),
      gate(43, 260, 215),
      swoop(46, 'giftbird', 175), line(45.5, 3, 75),
      gate(49, 240, 212),

      // 4. New York's busy streets: taxis, newspaper boxes, an elf throwing snowballs, a trash can, a lamp to run under, a mailbox
      { b: 51.5, t: 'run' },
      line(52, 3, 50),
      jump(55, 'etaxi'), arc(55),
      jump(58, 'enews'), arc(58),
      jump(63, 'eelf', { throws: [[61.36, 0]] }), arc(60.7), arc(63),
      jump(66, 'etrash'), arc(66),
      swing(68.6, 'elamp', 124), line(68, 4, 45),
      jump(72, 'email'), arc(72),

      // 5. An elf races up from behind, then along the roofs
      jump(75, 'gelfgirl'), arc(75),
      gap(78.25, 17.7),
      roof(78.95, 5.3, 30), arc(78, 20),
      roof(84.95, 5.3, 65), jump(87, 'egifts', { h: 65 }), giftArc(87, 65),
      roof(90.95, 4.3, 30), arc(90, 55), line(92.2, 4, 80),

      // 6. The mailroom, on conveyor belts: faster and faster
      { b: 97.5, t: 'speed', k: FAST },
      quick(99.5, 'esyrup'), quickArc(99.5),
      quick(102, 'srobot'), quickArc(102),
      quick(104.5, 'egifts'), quickArc(104.5),
      gap(106.75, 6.75), quickArc(106.5, 10), ledge(107.5, 1.5, 20), quickArc(108.5, 30), ledge(109.5, 1.5, 45), gift(110.29, 220), ledge(111.5, 1.5, 20), quickArc(112.5, 10),
      quick(116, 'esnow'), quickArc(116),
      { b: 118.5, t: 'speed', k: 1 },

      // 7. The department store: Christmas trees, maple syrup to bounce on, presents, a star to run under, the robot, another bouncy shoe
      jump(122, 'etree-1'), arc(122),
      pad(125, 2), ...boing(125),
      jump(129, 'egift'), arc(129),
      swing(131.6, 'estar', 124), line(131, 4, 45),
      jump(135, 'srobot'), arc(135),
      pad(138, 1), ...boing(138),
      jump(142, 'epancake'), arc(142),

      // 8. Snowball fight in Central Park: snowballs thrown and rolling, the toy bear, then candy-cane ledges over the frozen pond
      jump(147, 'eelf', { throws: [[145.36, 0]] }), arc(144.7), arc(147),
      jump(150, 'esnow'), arc(150),
      jump(153, 'bear'), arc(153),
      gap(156.25, 10.5),
      ledge(156.25, 2.5, 0), arc(158, 15), ledge(159.3, 2, 25), arc(161, 45), ledge(161.95, 2, 50), gift(164.55, 208), ledge(164.4, 2.35, 0),

      // 9. Over the New York skyline, spreading Christmas cheer
      { b: 168.5, t: 'fly' },
      line(169.5, 3, 130, 10),
      gate(172, 260, 215),
      swoop(175, 'giftbird', 175), line(174.5, 3, 75),
      gate(178, 240, 212),
      gate(181.3, 280, 210),

      // 10. Down on the street, the city full of Christmas lights
      { b: 184.5, t: 'run' },
      line(185, 3, 50),
      jump(188, 'ebar'), arc(188),
      line(190, 4, 50),
    ].flat(2),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(6.5, 'ecookie'), jump(22.5, 'egum'), jump(191.5, 'egift'),
    ],
  };
})());
