/*
 * Proves no table in the game has the same name twice. In a JavaScript object a second entry with the same name silently replaces the
 * first, so nothing complains: on 2026-12-18 Midnight Mischief's 'gsky' scene replaced Gingerbread Gauntlet's flight scene that way.
 * Reads the source files as text and lists, for every { ... }, the names written before a colon.
 *   node tests/names.js            (or: node tests/names.js some/file.js)
 */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const FILES = process.argv.length > 2 ? process.argv.slice(2).map(f => path.relative(ROOT, path.resolve(f)))     // or only the files given
  : ['src/sim.js', 'src/render.js', 'src/audio.js', 'src/main.js', ...fs.readdirSync(path.join(ROOT, 'levels')).map(f => 'levels/' + f)];
let bad = 0;

for (const file of FILES) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const open = [];          // the names seen in each { that is still open
  let before = '{';         // what came just before: a punctuation mark, or 'word' / 'text' / 'number'
  const lineAt = i => src.slice(0, i).split('\n').length;
  // A name counts only right after { or , and right before a colon: so `a ? 'x' : 'y'` and `case 'x':` are not names
  const name = (key, at, end) => {
    let j = end; while (/\s/.test(src[j])) j++;
    if (src[j] !== ':' || (before !== '{' && before !== ',') || !open.length) return;
    const seen = open[open.length - 1];
    if (seen.has(key)) { bad++; console.log(`SAME NAME TWICE  ${file}:${lineAt(at)}  '${key}' (first at line ${seen.get(key)})`); }
    else seen.set(key, lineAt(at));
  };
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (/\s/.test(c)) continue;
    if (c === '/' && src[i + 1] === '/') { const n = src.indexOf('\n', i); i = n < 0 ? src.length : n; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 1; continue; }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1; while (j < src.length && src[j] !== c) j += src[j] === '\\' ? 2 : 1;
      if (c !== '`') name(src.slice(i + 1, j), i, j + 1);
      before = 'text'; i = j; continue;
    }
    if (c === '/' && !['word', 'text', 'number', ')', ']', '}'].includes(before)) {      // a regular expression, not a division
      let j = i + 1, inClass = false;
      while (j < src.length && (inClass || src[j] !== '/')) { if (src[j] === '\\') j++; else if (src[j] === '[') inClass = true; else if (src[j] === ']') inClass = false; j++; }
      while (/[a-z]/.test(src[j + 1])) j++;
      before = 'text'; i = j; continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      let j = i; while (j < src.length && /[\w$]/.test(src[j])) j++;
      const word = src.slice(i, j); name(word, i, j);
      before = ['return', 'typeof', 'case', 'in', 'of', 'new', 'else', 'void', 'delete'].includes(word) ? '(' : 'word'; i = j - 1; continue;
    }
    if (/[0-9]/.test(c)) { let j = i; while (j < src.length && /[\w.]/.test(src[j])) j++; before = 'number'; i = j - 1; continue; }
    if (c === '{') open.push(new Map());
    else if (c === '}') open.pop();
    before = c;
  }
}
console.log(bad ? `${bad} names written twice` : `OK   no table has the same name twice (${FILES.length} files)`);
process.exitCode = bad ? 1 : 0;
