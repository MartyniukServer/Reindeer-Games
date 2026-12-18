/*
 * The Christmas Movie Collection, 4: Nightmare Noel (The Nightmare Before Christmas). The reindeer you picked finds the way out of Halloween Town:
 * the graveyard, a swirl up into the night, back down among the ghosts, another flight past bats and jack-o'-lanterns, fast down the spiral
 * hill, over the gothic roofs, through a strange toy workshop and a haunted forest, and out into Christmas Town.
 * Same beat-based format as rooftop-rescue.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   roofs: ['nroof']         roof(b, w, h) is a raised gothic roof.   ledge: 'nledge'   floating stone ledges
 *   portal + portals: 3      the fly and run portals are a turning swirl.   baubles: pumpkins hang over the flying gates (pass)
 *   pump(b, h)               a pumpkin swinging on its rope, h = height of its lower edge. Run under it
 *   Ghosts float up and down, Zero the ghost dog comes racing from BEHIND, presents snap their jaws ('nchomp'), jack-o'-lanterns fly straight
 *   at you, bats dive from above. 'nbones' is a fence of bones that builds itself up as you come; 'nspin' a bat on a cross spinning in the air.
 *   There is no sheet of bad guys for this movie yet: these all come from the danger and effects sheets.
 * Music: We Three Kings (Hopkins, 1857) as a music box, God Rest Ye Merry Gentlemen (trad.), and Joy to the World (Handel / Mason) in Christmas Town.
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
  const pump = (b, h) => ({ b, t: 'npump', h });
  const pass = (b, y, gap) => [{ b, t: 'chimneys', y, gap }, star(b, 430 - y)];
  const swoop = (b, t, h) => ({ b, t, h });
  const spin = (b, h) => ({ b, t: 'nspin', h });
  const giftArc = (n, h = 0) => [star(n + .24, h + 112), gift(n + .66, h + 150), star(n + 1.08, h + 112)];
  return {
    id: 'nightmare-noel', name: 'Nightmare Noel', movie: 'The Nightmare Before Christmas', beats: 184, floors: true, roofs: ['nroof'], ledge: 'nledge', arrows: true,
    portal: 'effects/nportal-', portals: 3, baubles: ['hazards/npump'],
    slopes: [{ from: 64.5, to: 84, deg: 6 }],
    checkpoints: [0, 11, 25.5, 47, 62.5, 85, 112.5, 127, 144, 165.5],
    hints: [
      { from: .5, to: 4.4, text: 'Halloween Town! Find the way to Christmas Town' },
      { from: 8.2, to: 12.4, text: 'Into the swirl: HOLD to fly up  •  LET GO to drop' },
      { from: 15.2, to: 17.4, text: 'Watch out for the bat!' },
      { from: 18.4, to: 20.6, text: 'Fly over the spinning bat' },
      { from: 26, to: 28.4, text: 'Jump on the ghost to bonk it!' },
      { from: 32.2, to: 34.6, text: 'Stay low: run under the pumpkin' },
      { from: 35.4, to: 38.2, text: 'The present snaps! Jump over it' },
      { from: 40.6, to: 43.6, text: 'The bones come together: jump the fence!' },
      { from: 50, to: 52.4, text: 'A flying jack-o\'-lantern! Go under it' },
      { from: 62, to: 64.6, text: 'Down the spiral hill, faster and faster!' },
      { from: 87.8, to: 90.8, text: 'Zero races up from behind!' },
      { from: 92.6, to: 95, text: 'Jump from roof to roof!' },
      { from: 112.6, to: 115, text: 'A strange toy workshop...' },
      { from: 129.4, to: 132, text: 'Hop along the floating ledges' },
      { from: 143.6, to: 146.4, text: 'Christmas Town! Snow and lights!' },
      { from: 179.5, to: 184, text: 'You found Christmas! Merry Christmas!' },
    ],
    music: [
      { at: 0, song: 'orient', len: 64, style: 'musicbox' },
      { at: 64, song: 'gentlemen', len: 80, style: 'big' },
      { at: 144, song: 'joy', len: 40, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'ngrave' }, { b: 10, name: 'nsky' }, { b: 24, name: 'ngrave' }, { b: 45.5, name: 'nsky' }, { b: 61, name: 'nhill' }, { b: 84, name: 'ntown' },
      { b: 111.5, name: 'nshop' }, { b: 127.5, name: 'nforest' }, { b: 143.5, name: 'nxmas' }, { b: 172, name: 'nend' }],
    events: [
      // 1. The snowy graveyard
      line(2.5, 4, 50),
      jump(5, 'ntomb-1'), arc(5),
      jump(8, 'npkn-2'), arc(8),

      // 2. Into the swirl and up over the graveyard: a bat, a spinning bat, chimneys with pumpkins hanging over them
      { b: 10.5, t: 'fly' },
      line(11, 4, 160, 16),
      pass(14, 250, 220),
      swoop(17, 'nbat', 175), line(16.5, 3, 75),
      spin(20.4, 45), line(19.6, 5, 205, 10),
      pass(21.5, 230, 215), gift(19.2, 300),

      // 3. Down among the ghosts: a ghost, a pumpkin to run under, a present that snaps, a fence of bones
      { b: 24.5, t: 'run' },
      line(25.5, 4, 50),
      jump(28, 'nghost'), arc(28),
      jump(31, 'npkn-1'), arc(31),
      pump(34.6, 124), line(34, 4, 45),
      jump(38, 'nchomp'), arc(38),
      jump(41, 'ntomb-2'), arc(41),
      jump(43.5, 'nbones'), arc(43.5),

      // 4. Up again, into Halloween Town's sky: a flying jack-o'-lantern, bats, a spinning bat
      { b: 46, t: 'fly' },
      line(46.5, 4, 160, 16),
      pass(49.5, 250, 220),
      swoop(52.5, 'jackfly', 175), line(52, 3, 75),
      spin(55.5, 235), line(54.7, 5, 95, -6),
      swoop(57.2, 'nbat', 175), gift(57.8, 300),
      pass(58.5, 220, 215),

      // 5. Fast down the spiral hill
      { b: 61.5, t: 'run' },
      line(62.2, 3, 50),
      { b: 64.5, t: 'speed', k: FAST },
      quick(66.5, 'ntomb-3'), quickArc(66.5),
      quick(69, 'nghost'), quickArc(69),
      quick(71.5, 'npkn-2'), quickArc(71.5),
      quick(74, 'ntomb-4'), quickArc(74),
      quick(76.5, 'nbones'), quickArc(76.5),
      quick(79, 'npkn-3'), quickArc(79),
      quick(81.5, 'ntomb-1'), quickArc(81.5),
      { b: 84, t: 'speed', k: 1 },

      // 6. Halloween Town: a snapping present, Zero from behind, and roof to roof
      line(84.5, 3, 50),
      jump(87, 'nchomp'), arc(87),
      jump(91, 'zero'), arc(91),
      gap(94.25, 17.7),
      roof(94.95, 5.3, 30), arc(94, 20),
      roof(100.95, 5.3, 65), jump(103, 'npkn-2', { h: 65 }), giftArc(103, 65),
      roof(106.95, 4.3, 30), arc(106, 55), line(108.2, 4, 80),

      // 7. The strange toy workshop
      line(112.5, 3, 50),
      jump(115, 'nchomp'), arc(115),
      pump(118.6, 124), line(118, 4, 45),
      jump(122, 'ngift-1'), arc(122),
      jump(125, 'nghost'), arc(125),

      // 8. The haunted forest: a fence of bones, then floating stone ledges over a gap
      jump(128, 'nbones'), arc(128),
      gap(131.25, 10.5),
      ledge(131.25, 2.5, 0), arc(133, 15), ledge(134.3, 2, 25), arc(136, 45), ledge(136.95, 2, 50), gift(139.55, 208), ledge(139.4, 2.35, 0),

      // 9. Christmas Town: Jack's presents snap, Zero again, and out to the finish
      jump(146, 'ngift-2'), arc(146),
      jump(149, 'nchomp'), arc(149),
      jump(152, 'ngift-3'), arc(152),
      jump(156, 'zero'), arc(156),
      jump(160, 'npkn-1'), arc(160),
      pump(163.6, 124), line(163, 4, 45),
      jump(167, 'nghost'), arc(167),
      jump(170, 'ngift-1'), arc(170),
      jump(173, 'nchomp'), arc(173),
      jump(176, 'ngift-2'), arc(176),
      line(178, 5, 50),
    ].flat(2),
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(6.5, 'ntomb-4'), jump(39.5, 'ntomb-2'), jump(147.5, 'ngift-3'), jump(150.5, 'npkn-2'), jump(171.5, 'ngift-3'), jump(174.5, 'npkn-2'),
    ],
  };
})());
