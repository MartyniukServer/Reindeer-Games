/*
 * Moves whole stretches of a level to new beats, so a level can be rearranged without retyping every number.
 *
 *   node tools/move_beats.js levels/elf-village.js 75-83:-64 43-74:+32
 *
 * Each argument is a range of lines of the file (1-based, both ends included) and how many beats to move it.
 * The ranges must sit side by side in the file. They are written back, in the order given, in place of the lines
 * they came from, so the same command both shifts and reorders. Moving by whole beats keeps every jump on the beat.
 *
 * What it moves on those lines: the first number of every helper call (jump(n), arc(n), gap(b, w) ... all take the
 * beat first), every `b:` and the beat of every `throws` pair. Hints, scenes, checkpoints, music, chase, slopes and
 * the Turbo `extra` list are NOT touched: fix those by hand, then run node tests/solve.js <level>.
 */
const fs = require('fs');
const [file, ...moves] = process.argv.slice(2);
if (!file || !moves.length) { console.log('usage: node tools/move_beats.js <level file> <from-to:+beats> ...'); process.exit(1); }

const text = fs.readFileSync(file, 'utf8'), eol = text.includes('\r\n') ? '\r\n' : '\n', lines = text.split(eol);
// Short numbers the way the level files write them: .66 rather than 0.66, no 0.30000000000000004
const show = n => { let s = String(Math.round(n * 1000) / 1000); if (s.startsWith('0.')) s = s.slice(1); else if (s.startsWith('-0.')) s = '-' + s.slice(2); return s; };
const NUM = '(-?(?:\\d+\\.?\\d*|\\.\\d+))';

function shift(line, d) {
  if (/^\s*\/\//.test(line)) return line;                                         // comments stay as they are
  line = line.replace(new RegExp('\\b([A-Za-z_]\\w*)\\(\\s*' + NUM, 'g'), (all, name, n) => name + '(' + show(+n + d));
  line = line.replace(new RegExp('\\bb:\\s*' + NUM, 'g'), (all, n) => 'b: ' + show(+n + d));
  line = line.replace(/throws:\s*\[(\s*\[[^\]]*\]\s*,?)*\s*\]/g, all => all.replace(new RegExp('\\[\\s*' + NUM + '\\s*,', 'g'), (pair, n) => '[' + show(+n + d) + ','));
  return line;
}

const parts = moves.map(m => {
  const hit = /^(\d+)-(\d+):([+-]?\d*\.?\d+)$/.exec(m);
  if (!hit) { console.log('cannot read ' + m + ' (want from-to:+beats)'); process.exit(1); }
  return { from: +hit[1], to: +hit[2], d: +hit[3] };
});
const sorted = [...parts].sort((a, b) => a.from - b.from);
for (let i = 1; i < sorted.length; i++) if (sorted[i].from !== sorted[i - 1].to + 1) { console.log('ranges must sit side by side: ' + sorted[i - 1].to + ' then ' + sorted[i].from); process.exit(1); }

const out = [];
for (const p of parts) for (let i = p.from; i <= p.to; i++) out.push(shift(lines[i - 1], p.d));
lines.splice(sorted[0].from - 1, out.length, ...out);
fs.writeFileSync(file, lines.join(eol));
console.log(out.map((l, i) => String(sorted[0].from + i).padStart(4) + '  ' + l).join('\n'));
