/*
 * A robot player. Run:  node tests/solve.js            (all levels)
 *                      node tests/solve.js tinsel     (only levels whose file name contains "tinsel")
 *
 * It tries every sensible choice (tap or not, hold or not) all the way through each level.
 *  - proves the level CAN be finished, or says exactly where it is impossible
 *  - measures how forgiving each jump is: how long the window to tap is, in milliseconds
 *  - writes tests/solution-<level>.json, a set of button presses that wins, for replaying in a browser
 */
const fs = require('fs'), path = require('path');
const Sim = require('../src/sim.js');
const { C } = Sim;
const EVERY = 4;                       // decide 30 times a second (physics runs at 120)
const beat = x => (x / C.BEAT_PX).toFixed(1);

function advance(s, action) {          // action: 1 = tap/hold, 0 = nothing
  const n = Sim.copy(s);
  for (let i = 0; i < EVERY; i++) Sim.step(n, { held: !!action, pressed: !!action && i === 0 && n.mode === 'run' });
  return n;
}
const key = s => s.mode === 'fly' ? `f${Math.round(s.y / 3)},${Math.round(s.v / 20)}` : `r${Math.round(s.y / 2)},${Math.round(s.v / 20)},${s.grounded ? 1 : 0},${Math.round(s.air * 30)},${Math.round(Math.max(0, s.buffer) * 30)}`;

function solve(level) {
  const L = Sim.build(level);
  let layer = new Map([['start', { s: Sim.create(L), prev: null, a: 0 }]]);
  const layers = [layer];
  let furthest = 0;
  while (true) {
    const next = new Map(); let won = null;
    for (const node of layer.values()) {
      // Only taps that actually start a jump matter while running
      const canAct = node.s.mode === 'fly' || node.s.grounded || node.s.air < C.COYOTE;
      for (const a of canAct ? [0, 1] : [0]) {
        const s = advance(node.s, a);
        if (s.dead) continue;
        furthest = Math.max(furthest, s.x);
        const k = key(s), n = { s, prev: node, a, kids: 0 };
        // Prefer routes that collect more when two routes reach the same place
        const old = next.get(k);
        if (!old || old.s.stars.size + 5 * old.s.gifts.size < s.stars.size + 5 * s.gifts.size) next.set(k, n);
        (node.next = node.next || []).push(k);
        if (s.won) won = !won || s.stars.size + 5 * s.gifts.size > won.s.stars.size + 5 * won.s.gifts.size ? n : won;
      }
    }
    if (won) { layers.push(next); return { L, layers, won }; }
    if (!next.size) return { L, layers, furthest };
    for (const n of layer.values()) n.s.stars = n.s.gifts = null;     // only the newest layer needs its star list: saves gigabytes
    layer = next; layers.push(next);
  }
}

/** Which situations can still lead to a win? Work backwards from the finish. */
function markSafe(layers) {
  layers[layers.length - 1].forEach(n => { n.safe = true; });
  for (let i = layers.length - 2; i >= 0; i--) layers[i].forEach(n => { n.safe = (n.next || []).some(k => layers[i + 1].get(k)?.safe); });
}

/** Walk along the ground doing nothing until that kills you; the window is how long a tap would have worked. */
function tapWindows(L, layers) {
  const out = [];
  let i = 0;
  while (i < layers.length) {
    let good = 0, first = null, last = null, must = false;
    for (; i < layers.length; i++) {
      const g = [...layers[i].values()].find(n => n.s.grounded && n.s.mode === 'run' && n.safe);
      if (!g) { if (good) { must = true; break; } continue; }   // out of road: he had to jump by now
      const jumpOk = layers[i + 1]?.get(key(advance(g.s, 1)))?.safe;
      if (jumpOk) { good++; first = first ?? g.s.x; last = g.s.x; } else if (good) break;
    }
    if (good && must) out.push({ from: first, to: last, ms: Math.round(good * EVERY * C.STEP * 1000) });
  }
  return out;
}

let failed = false;
for (const file of fs.readdirSync(path.join(__dirname, '..', 'levels')).filter(f => f.endsWith('.js') && f.includes(process.argv[2] || ''))) {
  const level = require('../levels/' + file), t0 = Date.now();
  const r = solve(level);
  if (!r.won) { failed = true; console.log(`FAIL ${level.name}: impossible after beat ${beat(r.furthest)}`); continue; }
  markSafe(r.layers);
  const s = r.won.s, acts = [];
  for (let n = r.won; n.prev; n = n.prev) acts.push(n.a);
  acts.reverse();
  console.log(`OK   ${level.name}: can be finished. ${(s.x / C.SPEED).toFixed(0)}s long. Best route gets ${s.stars.size}/${r.L.stars.length} stars, ${s.gifts.size}/${r.L.gifts.length} gifts. (${Date.now() - t0} ms to check)`);
  const tight = tapWindows(r.L, r.layers).filter(w => w.ms < 400).sort((a, b) => a.ms - b.ms);
  console.log('     tightest tap windows: ' + tight.slice(0, 8).map(w => `beat ${beat(w.from)}: ${w.ms}ms`).join(', '));
  // Room to spare while flying: spread of safe heights at each gate
  const fly = r.layers.map(l => { const ys = [...l.values()].filter(n => n.safe && n.s.mode === 'fly').map(n => n.s.y); return ys.length ? { x: [...l.values()][0].s.x, room: Math.max(...ys) - Math.min(...ys) } : null; }).filter(Boolean).sort((a, b) => a.room - b.room);
  if (fly.length) console.log(`     narrowest flying spot: beat ${beat(fly[0].x)} with ${Math.round(fly[0].room)}px of room`);
  fs.writeFileSync(path.join(__dirname, `solution-${level.id}.json`), JSON.stringify({ level: level.id, every: EVERY, actions: acts.join('') }));
}
process.exit(failed ? 1 : 0);
