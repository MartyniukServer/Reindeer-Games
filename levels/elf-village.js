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
    checkpoints: [0, 32, 64, 97, 111, 129],
    hints: [
      { from: 7.5, to: 12.5, text: 'Elves on patrol! Jump over… or land ON them!' },
      { from: 16, to: 20.5, text: 'Elf upstairs: stay down!' },
      { from: 62.5, to: 69, text: 'RED presents bonk you. BLUE ones are yours!' },
      { from: 93.5, to: 101, text: 'HOLD to fly up  •  LET GO to drop' },
    ],
    music: [
      { at: 0, song: 'nick' }, { at: 64, song: 'nick', len: 32, up: 2 },
      { at: 96, song: 'nick', len: 32, style: 'musicbox' },
      { at: 128, song: 'nick', skip: 32, up: 2, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'market' }, { b: 32, name: 'station' }, { b: 64, name: 'toyshop' }, { b: 95, name: 'steeples' }, { b: 127, name: 'party' }],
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

      // 2. The station - here comes the toy train
      jump(34, 'train'), arc(34),
      jump(37, 'elf'), arc(37),
      gap(39.25, 13.7),
      hill(39.95, 4.3, 40), jump(42, 'elf', { h: 40 }), arc(42, 40),
      plank(44.95, 2.3, 70), arc(44, 45),
      plank(47.95, 2.3, 105), arc(47, 80), gift(49.1, 255),
      plank(50.95, 2.3, 60), line(51.6, 3, 110),
      jump(55, 'train'), arc(55),
      jump(58, 'crate'), arc(58),
      jump(61, 'train'),

      // 3. Toy shop - presents everywhere
      jump(69, 'thrower', { throws: [[66.66, 0]] }), arc(66), arc(69),
      jump(77, 'thrower', { throws: [[72.66, 0], [75.1, 100]] }), arc(72), line(74.4, 4, 45), arc(77),
      jump(80, 'sprout'),
      ...patrol(83.2, 150), line(82.2, 5, 45),
      jump(90, 'thrower', { throws: [[86.66, 0], [88.66, 0]] }), arc(86), arc(88), arc(90),
      jump(92, 'elf'),

      // 4. Over the rooftops
      { b: 96, t: 'fly' },
      line(98, 4, 160, 16),
      clock(102.5, 160), star(102.5, 245),
      wreath(106.3, 205, { range: .45 }), line(105.6, 3, 110),
      clock(110, 190), star(110, 275), gift(112, 300),
      { b: 114.4, t: 'candy-cross', h: 150, sway: 35, swayBeats: 4 }, line(113.8, 3, 60),
      clock(118, 175), star(118, 262),
      { b: 121.5, t: 'candy-cross', h: 200, sway: 0 }, line(120.9, 3, 90),
      wreath(125, 190, { range: .45 }), line(124.3, 3, 95),

      // 5. Village party - everybody is here
      { b: 128, t: 'run' },
      jump(132, 'elf'), arc(132),
      jump(134, 'train'), arc(134),
      wreath(137.4, 122), line(136.6, 4, 45),
      gap(139.25, 9.7),
      hill(139.95, 4.3, 45), arc(139, 25), jump(142, 'crate', { h: 45 }),
      plank(144.95, 3.3, 80), arc(144, 60), gift(146.6, 230),
      arc(148, 45),
      jump(153, 'thrower', { throws: [[151.66, 0]] }), arc(151), arc(153),
      line(155.5, 7, 50),
    ],
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(5.5, 'candy-cane'), jump(8.5, 'candy-cane'), jump(11.5, 'mailbox'), jump(22.5, 'mailbox'),
      jump(30.5, 'candy-cane'), jump(32, 'mailbox'), jump(35.5, 'candy-cane'),
      jump(56.5, 'mailbox'), jump(59.5, 'candy-cane'), jump(62.5, 'mailbox'), jump(64, 'candy-cane'),
      jump(78.5, 'mailbox'), jump(130, 'candy-cane'),
    ],
  };
})());
