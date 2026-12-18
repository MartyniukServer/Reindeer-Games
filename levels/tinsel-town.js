/*
 * Level 2: Tinsel Town. Village street, rooftops, flying between chimneys. See docs/LEVEL_DESIGN.md.
 * Same beat-based format as snowflake-summit.js, plus:
 *   roof(b, w, h, colour)      a house w beats wide whose roof is h above the street (colour 1 red, 2 green, 3 blue, 4 gold)
 *   hang(b, h)                 an ornament on a string, its bottom h above the street: run under, do not jump
 *   tower(b, h)              a chimney h tall with open sky above
 *   pass(b, y, gap)            flying gate: chimney below, ornament above, y = middle of the opening
 * Roof edges sit a quarter beat after a beat, so jumping ON the beat always works.
 */
(function (root, level) {
  if (typeof module === 'object' && module.exports) module.exports = level;
  else (root.Levels = root.Levels || []).push(level);
})(typeof self !== 'undefined' ? self : this, (function () {
  const jump = (n, t, h = 0) => ({ b: n + .66, t, h });
  const arc = (n, h) => ({ b: n + .66, t: 'arc', h });
  const roof = (b, w, h, c) => ({ b, t: 'roof', w, h, c });
  const gap = (b, w) => ({ b, t: 'gap', w });
  const line = (b, n, h, rise) => ({ b, t: 'line', n, h, rise });
  const hang = (b, h) => ({ b, t: 'ornament', h });
  const pass = (b, y, gap, o) => ({ b, t: 'chimneys', y, gap, ...o });
  const tower = (b, h) => ({ b, t: 'chimneys', y: 430 - h - 100, gap: 200, open: true });
  const gift = (b, h) => ({ b, t: 'gift', h });
  return {
    id: 'tinsel-town', name: 'Tinsel Town', beats: 160,
    checkpoints: [0, 27, 54, 84, 105, 130],
    hints: [
      { from: 0, to: 8, text: 'HOLD to fly up  •  LET GO to drop' },
      { from: 37, to: 43, text: 'Low ornaments: stay on the ground!' },
      { from: 51, to: 57, text: 'Jump from roof to roof!' },
    ],
    music: [
      { at: 0, song: 'deck' }, { at: 64, song: 'deck', len: 16 },
      { at: 80, song: 'deck', skip: 16, len: 48, style: 'musicbox' },
      { at: 128, song: 'deck', up: 2, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'townsky' }, { b: 24.5, name: 'street' }, { b: 52, name: 'rooftops' }, { b: 103, name: 'townsky' }, { b: 127, name: 'square' }],
    events: [
      // 1. Flying in over the chimneys
      { b: 1.5, t: 'fly' },
      line(2, 4, 160, 16), line(4.5, 4, 205, -18),
      tower(8, 150), { b: 8, t: 'star', h: 235 },
      { b: 11.5, t: 'ornament-big', h: 175, sway: 0 }, line(11, 3, 75),
      tower(15, 175), { b: 15, t: 'star', h: 260 },
      pass(19, 258, 220), { b: 19, t: 'star', h: 172 },
      tower(22.5, 165), { b: 22.5, t: 'star', h: 250 },

      // 2. Down into the town square - warm up, and learn that some things want you to stay down
      { b: 25, t: 'run' },
      line(27.5, 4, 50),
      jump(31, 'barrel'), arc(31),
      jump(34, 'spike-small'),
      jump(36, 'candy-cane'), arc(36),
      hang(40, 122), line(39, 5, 45),
      jump(42, 'spike-double'), arc(42),
      hang(45.5, 122), line(45, 3, 45),
      jump(47, 'barrel'),
      jump(49, 'spike-small'), arc(49),

      // 3. Rooftops - jump on the beat at every edge, chimneys in between
      gap(52.25, 54.7),
      roof(52.95, 5.3, 30, 1), arc(52, 20),
      roof(58.95, 5.3, 65, 2), arc(58, 40), jump(61, 'chimney', 65),
      roof(64.95, 4.3, 30, 3), arc(64, 55), line(66.2, 4, 80),
      roof(69.95, 6.3, 60, 4), arc(69, 40), jump(72.5, 'chimney', 60), arc(72.5, 60),
      roof(76.95, 3.3, 95, 1), arc(76, 70), gift(78.6, 240),
      roof(80.95, 3.3, 60, 2), arc(80, 85),
      roof(84.95, 3.3, 25, 3), arc(84, 50),
      roof(88.95, 7.3, 60, 1), arc(88, 35), jump(91, 'chimney', 60), arc(91, 60), jump(94, 'chimney', 60),
      roof(96.95, 4.3, 90, 4), arc(96, 65), line(98.2, 4, 140),
      roof(101.95, 4.95, 45, 2), arc(101, 75),

      // 4. Up again, above the chimneys
      { b: 104, t: 'fly' }, line(104.5, 4, 190),
      pass(108, 205, 215), { b: 108, t: 'star', h: 225 },
      gift(110, 285),
      pass(112, 265, 215), { b: 112, t: 'star', h: 165 },
      { b: 115, t: 'ornament-big', h: 150, sway: 26, swayBeats: 3 }, line(114.5, 3, 60),
      tower(118.5, 180), { b: 118.5, t: 'star', h: 265 },
      pass(122, 235, 215), { b: 122, t: 'star', h: 195 },
      line(124, 5, 130, -12),

      // 5. Back to the square for the big finish
      { b: 128, t: 'run' },
      jump(132, 'barrel'), arc(132),
      jump(134, 'spike-double'),
      hang(137, 122), line(136.3, 3, 45),
      gap(139.25, 9.7),
      roof(139.95, 4.3, 45, 3), arc(139, 25), jump(142, 'chimney', 45),
      roof(144.95, 3.3, 80, 1), arc(144, 60), gift(146.6, 225),
      arc(148, 45),
      jump(151, 'candy-cane'), arc(151),
      jump(153, 'spike-small'),
      line(155, 8, 50),
    ],
    // Only on Turbo: more to jump, filling the quiet moments
    extra: [
      jump(29.5, 'spike-small'), jump(32.5, 'spike-small'),
      jump(55, 'chimney', 30), jump(66.5, 'chimney', 30), jump(78.5, 'chimney', 95), jump(86.5, 'chimney', 25), jump(92.5, 'chimney', 60), jump(98.5, 'chimney', 90),
      jump(130, 'barrel'), jump(146, 'chimney', 80),
    ],
  };
})());
