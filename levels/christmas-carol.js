/*
 * The Christmas Movie Collection, 12: Christmas Past, Present & Future (A Christmas Carol). Three ghosts visit on Christmas Eve, and the
 * picked reindeer travels with them through time: Victorian London at night (Scrooge with his cane, Bob Cratchit, crates and barrels),
 * an early flight with Marley's ghost, the warm parlour of Christmas past (presents, clockwork gears, a pocket watch swinging), a fast run
 * through the busy streets of Christmas present (Fred throwing snowballs, the jolly ghost racing up from behind), the roofs, a second
 * flight, the dark of Christmas yet to come (the hooded ghost, swinging chains, ghosts, floating ledges of ghostly ice), and Christmas
 * morning, when the sun comes up.
 * Pattern: fly very early (16.5-35.5), the fast stretch in the middle (58.5-79.5, iced cobbles: slick), roofs, a long flight (118.5-137.5),
 * then a long run to the end.
 * Same beat-based format as snow-day.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   roofs: ['croof']   roof(b, w, h) is a snowy roof over red brick.   ledge: 'cledge'   a floating ledge of ghostly teal ice
 *   portal + portals: 3   the fly and run portals are a clock face lighting up
 *   'scrooge' and 'cbob' walk, 'cfred' throws snowballs, 'cpresent' races up from BEHIND, 'cfuture' glides at you, 'marley' dives from
 *   above, 'cpastg' flies straight at you, 'cmace' and 'cwatch' swing (run under them), 'cgear' and 'cgear2' spin.
 * Music: Silent Night as a music box (Christmas Eve), God Rest Ye Merry Gentlemen, Joy to the World higher (Christmas morning).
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
    id: 'christmas-carol', name: 'Past, Present & Future', movie: 'A Christmas Carol', beats: 184, floors: true, slick: true, roofs: ['croof'], ledge: 'cledge',
    portal: 'effects/cportal-', portals: 3, column: ['hazards/cblock', 'hazards/ccap'],
    checkpoints: [0, 14, 37, 50, 59, 82, 96, 120, 139, 150, 167],
    hints: [
      { from: .5, to: 4.4, text: 'Three ghosts will visit tonight!' },
      { from: 7.4, to: 9.8, text: 'Scrooge! Jump on him!' },
      { from: 15.6, to: 20, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 21.4, to: 23.8, text: 'Marley\'s ghost swoops down!' },
      { from: 36, to: 38.4, text: 'Christmas Past!' },
      { from: 41.4, to: 43.8, text: 'Gears spin. Jump!' },
      { from: 56.6, to: 59, text: 'Christmas Present! Faster!' },
      { from: 79.6, to: 82, text: 'Fred throws snowballs. Jump!' },
      { from: 87.6, to: 90, text: 'A jolly ghost races up from behind!' },
      { from: 96, to: 98.4, text: 'Over the roofs!' },
      { from: 137.6, to: 140, text: 'Christmas Yet to Come...' },
      { from: 145, to: 147.4, text: 'Run under the chain!' },
      { from: 167, to: 169.4, text: 'Christmas morning!' },
      { from: 179, to: 184, text: 'God bless us, every one!' },
    ],
    music: [
      { at: 0, song: 'silent', len: 64, style: 'musicbox' },
      { at: 64, song: 'gentlemen', len: 64, style: 'big' },
      { at: 128, song: 'joy', len: 56, style: 'big', up: 2 },
    ],
    scenes: [{ b: 0, name: 'clondon' }, { b: 15, name: 'cghosts' }, { b: 35, name: 'cpast' }, { b: 57.5, name: 'cpresent' }, { b: 96, name: 'croofs' },
      { b: 117, name: 'cghosts' }, { b: 137, name: 'cfuture' }, { b: 166.5, name: 'cmorning' }],
    events: [
      // 1. London on Christmas Eve: crates, Scrooge with his cane, barrels
      line(2, 3, 50),
      jump(5, 'ccrate'), arc(5),
      jump(8, 'scrooge'), arc(8),
      jump(11, 'cbarrel'), arc(11),

      // 2. Marley's ghost takes him flying: stone walls with icicles, ghosts
      { b: 16.5, t: 'fly' },
      line(17.5, 3, 130, 10),
      gate(20, 260, 215),
      swoop(23, 'marley', 175), line(22.5, 3, 75),
      gate(26, 240, 212),
      swoop(29, 'cpastg', 90), line(28.5, 3, 200),
      gate(32.3, 280, 210),

      // 3. Christmas past, in the warm parlour: presents, clockwork gears, Bob, a pocket watch swinging
      { b: 35.5, t: 'run' },
      jump(39, 'cgifts'), arc(39),
      jump(42, 'cgear'), arc(42),
      jump(45, 'cbob'), arc(45),
      swing(48.6, 'cwatch', 124), line(48, 4, 45),
      jump(52, 'cbarrel'), arc(52),
      jump(56, 'cgear2'), arc(56),

      // 4. Christmas present: faster through the busy streets, over iced cobbles
      { b: 58.5, t: 'speed', k: FAST },
      quick(60.5, 'ccrate'), quickArc(60.5),
      quick(63, 'scrooge'), quickArc(63),
      quick(65.5, 'cgifts'), quickArc(65.5),
      gap(67.75, 6.75), quickArc(67.5, 10), ledge(68.5, 1.5, 20), quickArc(69.5, 30), ledge(70.5, 1.5, 45), gift(71.29, 220), ledge(72.5, 1.5, 20), quickArc(73.5, 10),
      quick(77, 'cbarrel'), quickArc(77),
      { b: 79.5, t: 'speed', k: 1 },
      jump(83, 'cfred', { throws: [[81.36, 0]] }), arc(80.7), arc(83),
      jump(86, 'cpile'), arc(86),
      jump(90, 'cpresent'), arc(90),
      jump(94, 'cbob'), arc(94),

      // 5. Over the roofs
      gap(97.25, 17.7),
      roof(97.95, 5.3, 30), arc(97, 20),
      roof(103.95, 5.3, 65), jump(106, 'ccrate', { h: 65 }), giftArc(106, 65),
      roof(109.95, 4.3, 30), arc(109, 55), line(111.2, 4, 80),

      // 6. A long flight through the night with the ghosts
      { b: 118.5, t: 'fly' },
      line(119.5, 3, 130, 10),
      gate(122, 260, 215),
      swoop(125, 'marley', 175), line(124.5, 3, 75),
      gate(128, 240, 212),
      swoop(131, 'cpastg', 90), line(130.5, 3, 200),
      gate(134.3, 280, 210),

      // 7. Christmas yet to come, in the dark: the hooded ghost, ghosts, a swinging chain, ledges of ghostly ice
      { b: 137.5, t: 'run' },
      jump(141, 'cfuture'), arc(141),
      jump(144, 'cghost'), arc(144),
      swing(146.6, 'cmace', 124), line(146, 4, 45),
      jump(150, 'cbarrel'), arc(150),
      jump(153, 'cfuture'), arc(153),
      gap(156.25, 10.5),
      ledge(156.25, 2.5, 0), arc(157.75, 15), ledge(159.05, 2, 25), arc(160.75, 45), ledge(161.7, 2, 50), gift(164.3, 208), ledge(164.15, 2.35, 0),

      // 8. Christmas morning: presents, Bob on his way to work, the pocket watch, home
      jump(169.5, 'cgifts'), arc(169.5),
      jump(172.5, 'cbob'), arc(172.5),
      swing(175.1, 'cwatch', 124), line(174.5, 4, 45),
      jump(178.5, 'ccrate'), arc(178.5),
      line(180.5, 3, 50),
    ].flat(2),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(3.5, 'cpile'), jump(40.5, 'cpile'), jump(54, 'cpile'), jump(171, 'cpile'),
    ],
  };
})());
