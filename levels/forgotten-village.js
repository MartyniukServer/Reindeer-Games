/*
 * The Christmas Movie Collection, 10: The Forgotten Village (Klaus). The picked reindeer brings Christmas back to a gloomy village:
 * a sled ride down the mountain (fast), the dark village by the fjord (the grump with his shovel, the villager throwing snowballs,
 * mailboxes, the fox), wall to wall over the roofs, one long flight over the fjord (bluebirds and letters on the wind), the forest
 * (rabbits, rolling logs, lanterns), Klaus's workshop (wind-up soldiers, Klaus handing out presents, toys), and the village again,
 * now lit up for Christmas, with Jesper the postman racing up from behind.
 * The village gets warmer as you go: the scenes darken less and less (unlit), and at the end the strings of lights come on (garland).
 * Same beat-based format as snow-day.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   sled: { from, to, pic }   he rides the sled full of presents down the mountain (drawn only), with slopes, as in gift-heist.js
 *   roofs: ['kroof']          roof(b, w, h) is a roof of blue knitted tiles.   ledge: 'kledge'   a log with snow
 *   portal + portals: 3       the fly and run portals are a swirl of snow, turning
 *   Jesper races up from BEHIND ('jesper'), Klaus throws presents ('klaus'), the villager throws snowballs ('kmum'), the grump and the
 *   wind-up soldiers walk ('kgrump', 'ksoldier'), the fox charges ('kfox'), rabbits hop ('krabbit'), logs and runaway sleds come at you
 *   ('klog', 'ksled'), bluebirds dive from above ('kbird'), letters fly straight at you ('kletter'), lanterns swing ('klamp').
 * Music: God Rest Ye Merry Gentlemen as a music box (the gloomy village), Carol of the Bells, Joy to the World higher (the lights come on).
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
  const giftArc = (n, h = 0) => [star(n + .24, h + 112), gift(n + .66, h + 150), star(n + 1.08, h + 112)];
  return {
    id: 'forgotten-village', name: 'The Forgotten Village', movie: 'Klaus', beats: 184, floors: true, roofs: ['kroof'], ledge: 'kledge',
    portal: 'effects/kportal-', portals: 3, column: ['hazards/kblock', 'hazards/kcap'],
    sled: { from: 8.5, to: 29.5, pic: 'objects/ksled' }, slopes: [{ from: 8.5, to: 29.5, deg: 6 }],
    checkpoints: [0, 12, 31, 45, 74, 93, 112, 126, 140, 152, 165],
    hints: [
      { from: .5, to: 4.4, text: 'Bring Christmas back to the village!' },
      { from: 6.6, to: 9.6, text: 'Hop on the sled: down the mountain!' },
      { from: 12.4, to: 14.8, text: 'A runaway sled! Jump!' },
      { from: 31, to: 33.4, text: 'The grump! Jump on him' },
      { from: 36.4, to: 38.8, text: 'She throws snowballs. Jump!' },
      { from: 52, to: 54.4, text: 'Jump from roof to roof!' },
      { from: 71.6, to: 76, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 77, to: 79.4, text: 'Bluebirds dive at you!' },
      { from: 93.6, to: 96, text: 'A rabbit hops. Jump over it!' },
      { from: 126, to: 128.4, text: 'Klaus\'s workshop! Wind-up soldiers!' },
      { from: 133.2, to: 135.6, text: 'Klaus hands out presents. Jump!' },
      { from: 150, to: 152.4, text: 'The village lights up!' },
      { from: 152.6, to: 155, text: 'Jesper races up from behind!' },
      { from: 179, to: 184, text: 'Merry Christmas, Klaus!' },
    ],
    music: [
      { at: 0, song: 'gentlemen', len: 64, style: 'musicbox' },
      { at: 64, song: 'bells', len: 80, style: 'big' },
      { at: 144, song: 'joy', len: 40, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'ktop' }, { b: 29, name: 'kvillage' }, { b: 71, name: 'kfjord' }, { b: 91, name: 'kforest' }, { b: 124.5, name: 'kshop' },
      { b: 149, name: 'klit' }],
    events: [
      // 1. At the top of the mountain, then on the sled down to the village, faster and faster
      line(2, 3, 50),
      jump(6, 'kmail-3'), arc(6),
      { b: 8.5, t: 'speed', k: FAST },
      quick(10.5, 'kcrate'), quickArc(10.5),
      quick(13, 'ksled'), quickArc(13),
      quick(15.5, 'khollow'), quickArc(15.5),
      gap(17.75, 6.75), quickArc(17.5, 10), ledge(18.5, 1.5, 20), quickArc(19.5, 30), ledge(20.5, 1.5, 45), gift(21.29, 220), ledge(22.5, 1.5, 20), quickArc(23.5, 10),
      quick(27, 'klog'), quickArc(27),
      { b: 29.5, t: 'speed', k: 1 },

      // 2. The gloomy village by the fjord: the grump, mailboxes, the villager throwing snowballs, a sack of letters, the fox
      jump(33, 'kgrump'), arc(33),
      jump(36, 'kmail-1'), arc(36),
      jump(41, 'kmum', { throws: [[39.36, 0]] }), arc(38.7), arc(41),
      jump(44, 'ksack'), arc(44),
      jump(47, 'kfox'), arc(47),
      jump(50, 'kmail-2'), arc(50),

      // 3. Roof to roof
      gap(53.25, 17.7),
      roof(53.95, 5.3, 30), arc(53, 20),
      roof(59.95, 5.3, 65), jump(62, 'kcrate', { h: 65 }), giftArc(62, 65),
      roof(65.95, 4.3, 30), arc(65, 55), line(67.2, 4, 80),

      // 4. One long flight over the fjord: stone walls with icicles, bluebirds, letters on the wind
      { b: 72.5, t: 'fly' },
      line(73.5, 3, 130, 10),
      gate(76, 260, 215),
      swoop(79, 'kbird', 175), line(78.5, 3, 75),
      gate(82, 240, 212),
      swoop(85, 'kletter', 90), line(84.5, 3, 200),
      gate(88.3, 280, 210),

      // 5. The forest: a rabbit, a hollow log, the fox, a lantern to run under, a rolling log, ledges over a ravine
      { b: 91.5, t: 'run' },
      line(92, 3, 50),
      jump(95, 'krabbit'), arc(95),
      jump(98, 'khollow'), arc(98),
      jump(101, 'kfox'), arc(101),
      swing(103.6, 'klamp', 124), line(103, 4, 45),
      jump(107, 'klog'), arc(107),
      jump(110, 'klantern'), arc(110),
      gap(113.25, 10.5),
      ledge(113.25, 2.5, 0), arc(115, 15), ledge(116.3, 2, 25), arc(118, 45), ledge(118.95, 2, 50), gift(121.55, 208), ledge(121.4, 2.35, 0),

      // 6. Klaus's workshop: wind-up soldiers, presents, the rocking horse, Klaus handing out presents, a drum, a teddy bear
      jump(127, 'ksoldier'), arc(127),
      jump(130, 'kgifts'), arc(130),
      jump(133, 'khorse'), arc(133),
      jump(138, 'klaus', { throws: [[136.36, 0]] }), arc(135.7), arc(138),
      jump(141, 'kdrum'), arc(141),
      jump(144, 'kbear'), arc(144),
      jump(147, 'ksoldier'), arc(147),

      // 7. The village again, lit up for Christmas: toy blocks, Jesper racing up from behind, the villager, a lantern, the rabbit
      jump(150, 'kblocks'), arc(150),
      jump(154, 'jesper'), arc(154),
      jump(158, 'kmail-1'), arc(158),
      jump(163, 'kmum', { throws: [[161.36, 0]] }), arc(160.7), arc(163),
      jump(166, 'kgifts'), arc(166),
      swing(168.6, 'klamp', 124), line(168, 4, 45),
      jump(172, 'ksoldier'), arc(172),
      jump(175, 'kcrate'), arc(175),
      jump(178, 'krabbit'), arc(178),
      line(180, 4, 50),
    ].flat(2),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(3.5, 'kdrum'), jump(96.5, 'kblocks'), jump(128.5, 'kdrum'), jump(173.5, 'kblocks'),
    ],
  };
})());
