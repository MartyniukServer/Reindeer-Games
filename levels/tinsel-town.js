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
    checkpoints: [0, 30, 60, 81, 104, 130],
    hints: [
      { from: 13, to: 19, text: 'Low ornaments: stay on the ground!' },
      { from: 27, to: 33, text: 'Jump from roof to roof!' },
      { from: 77, to: 86, text: 'HOLD to fly up  •  LET GO to drop' },
    ],
    music: [
      { at: 0, song: 'deck' }, { at: 64, song: 'deck', len: 16 },
      { at: 80, song: 'deck', skip: 16, len: 48, style: 'musicbox' },
      { at: 128, song: 'deck', up: 2, style: 'big' },
    ],
    scenes: [{ b: 0, name: 'street' }, { b: 28, name: 'rooftops' }, { b: 79, name: 'townsky' }, { b: 127, name: 'square' }],
    events: [
      // 1. Town square - warm up, and learn that some things want you to stay down
      line(3.5, 4, 50),
      jump(7, 'barrel'), arc(7),
      jump(10, 'spike-small'),
      jump(12, 'candy-cane'), arc(12),
      hang(16, 122), line(15, 5, 45),
      jump(18, 'spike-double'), arc(18),
      hang(21.5, 122), line(21, 3, 45),
      jump(23, 'barrel'),
      jump(25, 'spike-small'), arc(25),

      // 2. Rooftops - jump on the beat at every edge, chimneys in between
      gap(28.25, 54.7),
      roof(28.95, 5.3, 30, 1), arc(28, 20),
      roof(34.95, 5.3, 65, 2), arc(34, 40), jump(37, 'chimney', 65),
      roof(40.95, 4.3, 30, 3), arc(40, 55), line(42.2, 4, 80),
      roof(45.95, 6.3, 60, 4), arc(45, 40), jump(48.5, 'chimney', 60), arc(48.5, 60),
      roof(52.95, 3.3, 95, 1), arc(52, 70), gift(54.6, 240),
      roof(56.95, 3.3, 60, 2), arc(56, 85),
      roof(60.95, 3.3, 25, 3), arc(60, 50),
      roof(64.95, 7.3, 60, 1), arc(64, 35), jump(67, 'chimney', 60), arc(67, 60), jump(70, 'chimney', 60),
      roof(72.95, 4.3, 90, 4), arc(72, 65), line(74.2, 4, 140),
      roof(77.95, 4.95, 45, 2), arc(77, 75),

      // 3. Above the chimneys
      { b: 80, t: 'fly' },
      line(82, 4, 160, 16), line(84.5, 4, 205, -18),
      tower(88, 150), { b: 88, t: 'star', h: 235 },
      { b: 91.5, t: 'ornament-big', h: 175, sway: 0 }, line(91, 3, 75),
      tower(95, 175), { b: 95, t: 'star', h: 260 },
      pass(99, 258, 220), { b: 99, t: 'star', h: 172 },
      tower(102.5, 165), { b: 102.5, t: 'star', h: 250 },
      line(104, 4, 190),
      pass(108, 205, 215), { b: 108, t: 'star', h: 225 },
      gift(110, 285),
      pass(112, 265, 215), { b: 112, t: 'star', h: 165 },
      { b: 115, t: 'ornament-big', h: 150, sway: 26, swayBeats: 3 }, line(114.5, 3, 60),
      tower(118.5, 180), { b: 118.5, t: 'star', h: 265 },
      pass(122, 235, 215), { b: 122, t: 'star', h: 195 },
      line(124, 5, 130, -12),

      // 4. Back to the square for the big finish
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
      jump(5.5, 'spike-small'), jump(8.5, 'spike-small'),
      jump(31, 'chimney', 30), jump(42.5, 'chimney', 30), jump(54.5, 'chimney', 95), jump(62.5, 'chimney', 25), jump(68.5, 'chimney', 60), jump(74.5, 'chimney', 90),
      jump(130, 'barrel'), jump(146, 'chimney', 80),
    ],
  };
})());
