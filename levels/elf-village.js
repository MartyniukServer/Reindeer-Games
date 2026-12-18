/*
 * Level 4: Elf Village. Elves on patrol, flying presents, a grumpy toy train.
 * Same beat-based format as frosty-forest.js (moves are explained in src/sim.js, ENEMIES), plus:
 *   elf, sprout             walk back and forth (the small green sprout is quicker)
 *   thrower + throws        an elf who throws presents: [beat, 0] low, jump. [beat, 100] high, stay down
 *   train                   rolls at you          crate    a snowman jumps out, then hides. Jump the crate
 *   wreath                  swings on a rope, h = height of its lower edge. Run or fly under it
 *   clock(b, h)             clock tower to fly over      plank(b, w, h)  wooden walkway, w beats wide
 *   patrol(b, h)            an elf pacing on a walkway over your head: stay down
 */
(function (root, level) {
  if (typeof module === 'object' && module.exports) module.exports = level;
  else (root.Levels = root.Levels || []).push(level);
})(typeof self !== 'undefined' ? self : this, (function () {
  const jump = (n, t, o) => ({ b: n + .66, t, ...o });
  const arc = (n, h) => ({ b: n + .66, t: 'arc', h });
  const gap = (b, w) => ({ b, t: 'gap', w });
  const hill = (b, w, h) => ({ b, t: 'hill', w, h });
  const plank = (b, w, h) => ({ b, t: 'plank', w, h });
  const star = (b, h) => ({ b, t: 'star', h });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const gift = (b, h) => ({ b, t: 'gift', h });
  const clock = (b, h) => ({ b, t: 'clock', h });
  const wreath = (b, h, o) => ({ b, t: 'wreath', h, ...o });
  const patrol = (b, h) => [plank(b - .95, 1.9, h), { b, t: 'elf', h, range: .6, every: 5 }];
  return {
    id: 'elf-village', name: 'Elf Village', beats: 160,
    checkpoints: [0, 33, 45, 79, 89.5, 122, 131],
    hints: [
      { from: 7.5, to: 12.5, text: 'Elves on patrol! Jump over… or land ON them!' },
      { from: 16, to: 20.5, text: 'Elf upstairs: stay down!' },
      { from: 28.5, to: 36, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 88.5, to: 95, text: 'RED presents bonk you. BLUE ones are yours!' },
    ],
    music: [
      { at: 0, song: 'nick' }, { at: 64, song: 'nick', len: 32, up: 2 },
      { at: 96, song: 'nick', len: 32, style: 'musicbox' },
      { at: 128, song: 'nick', skip: 32, up: 2, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'market' }, { b: 31.5, name: 'steeples' }, { b: 43.5, name: 'station' }, { b: 77.5, name: 'steeples' }, { b: 87.5, name: 'toyshop' }, { b: 120.5, name: 'steeples' }, { b: 129.5, name: 'party' }],
    events: [
      // 1. Market street - elves walking up and down
      line(3.5, 4, 50),
      jump(7, 'mailbox'), arc(7),
      jump(10, 'elf'), arc(10),
      jump(13, 'candy-cane'),
      jump(15, 'elf'), arc(15),
      ...patrol(19, 150), line(18, 5, 45),
      jump(21, 'sprout'), arc(21),
      wreath(25, 122), line(24.2, 4, 45),
      jump(27, 'crate'), arc(27),
      jump(29, 'sprout'),

      // 2. A quick hop over the rooftops
      { b: 32, t: 'fly' },
      line(34, 4, 160, 16),
      clock(38.5, 160), star(38.5, 245),
      wreath(42.3, 205, { range: .45 }), line(41.6, 3, 110),

      // 3. Down to the station - here comes the toy train
      { b: 44, t: 'run' },
      jump(48, 'train'), arc(48),
      jump(51, 'elf'), arc(51),
      gap(53.25, 13.7),
      hill(53.95, 4.3, 40), jump(56, 'elf', { h: 40 }), arc(56, 40),
      plank(58.95, 2.3, 70), arc(58, 45),
      plank(61.95, 2.3, 105), arc(61, 80), gift(63.1, 255),
      plank(64.95, 2.3, 60), line(65.6, 3, 110),
      jump(69, 'train'), arc(69),
      jump(72, 'crate'), arc(72),
      jump(75, 'train'),

      // 4. Up again, past the clock towers
      { b: 78.5, t: 'fly' },
      clock(82, 190), star(82, 275), gift(84, 300),
      { b: 86.4, t: 'candy-cross', h: 150, sway: 35, swayBeats: 4 }, line(85.8, 3, 60),

      // 5. Down into the toy shop - presents everywhere
      { b: 88, t: 'run' },
      jump(95, 'thrower', { throws: [[92.66, 0]] }), arc(92), arc(95),
      jump(103, 'thrower', { throws: [[98.66, 0], [101.1, 100]] }), arc(98), line(100.4, 4, 45), arc(103),
      jump(106, 'sprout'),
      ...patrol(109.2, 150), line(108.2, 5, 45),
      jump(116, 'thrower', { throws: [[112.66, 0], [114.66, 0]] }), arc(112), arc(114), arc(116),
      jump(118, 'elf'),

      // 6. One last flight over the steeples
      { b: 121, t: 'fly' },
      clock(124, 175), star(124, 262),
      { b: 127.5, t: 'candy-cross', h: 200, sway: 0 }, line(126.9, 3, 90),

      // 7. Village party - everybody is here
      { b: 130, t: 'run' },
      jump(134, 'elf'), arc(134),
      jump(136, 'train'), arc(136),
      wreath(139.4, 122), line(138.6, 4, 45),
      gap(141.25, 9.7),
      hill(141.95, 4.3, 45), arc(141, 25), jump(144, 'crate', { h: 45 }),
      plank(146.95, 3.3, 80), arc(146, 60), gift(148.6, 230),
      arc(150, 45),
      jump(155, 'thrower', { throws: [[153.66, 0]] }), arc(153), arc(155),
      line(157.5, 5, 50),
    ],
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(5.5, 'candy-cane'), jump(8.5, 'candy-cane'), jump(11.5, 'mailbox'), jump(22.5, 'mailbox'),
      jump(30.5, 'candy-cane'), jump(49.5, 'candy-cane'),
      jump(70.5, 'mailbox'), jump(73.5, 'candy-cane'),
      jump(104.5, 'mailbox'), jump(132, 'candy-cane'),
    ],
  };
})());
