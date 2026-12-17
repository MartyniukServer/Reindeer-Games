/*
 * Are the reindeer's skills fair? Run:  node tests/skills.js            (all levels, about ten minutes)
 *                                      node tests/skills.js thin-ice   (only levels whose file name contains "thin-ice")
 *  1. A winning run made of quick taps must win with every reindeer, and nobody may end up with fewer stars.
 *  2. Rudolph: leave out any tap of that run. After his lucky bump there must always be a way to go on.
 *  3. Prancer: somebody who always holds the screen, on every jump, must be able to finish every level too.
 *  4. Dancer: a tap just before landing must still be an ordinary jump, so tapping a little early never wastes the twirl.
 */
const fs = require('fs'), path = require('path'), Sim = require('../src/sim.js'), { C } = Sim;
const SKILLS = ['lucky', 'speedy', 'spring', 'twirl', 'magnet'], part = process.argv[2] || '', beat = x => (x / C.BEAT_PX).toFixed(1);
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log((ok ? 'OK    ' : 'WRONG ') + t); };

/** Play a list of taps. Returns the end, and calls seen(event, state) on the way. */
function play(L, sol, skill, seen, acts = sol.actions) {
  const s = Sim.create(L, skill);
  for (let i = 0; !s.dead && !s.won && i < 60000; i++) {
    const a = acts[Math.floor(i / sol.every)] === '1';
    for (const e of Sim.step(s, { held: a, pressed: a && i % sol.every === 0 && s.mode === 'run' })) if (seen && seen(e, s)) return s;
  }
  return s;
}
/**
 * Look for any way to go on from here for this many beats, or to the finish. holds = keeps the screen pressed all through every jump.
 * The place is remembered coarsely, so a "no" is checked again more finely before it counts.
 */
function goesOn(start, beats, holds, fine) {
  const end = start.x + beats * C.BEAT_PX, dy = fine ? 2 : 4, dv = fine ? 20 : 40; let front = [start], far = start.x;
  while (front.length) {
    const next = new Map();
    for (const s of front) for (const go of s.mode === 'fly' || s.grounded || s.again || s.air < C.COYOTE ? [true, false] : [false]) {
      const n = Sim.copy(s); let ok = true;
      for (let k = 0; k < 4 && ok; k++) ok = !Sim.step(n, { held: go || (holds && n.mode === 'run' && !n.grounded), pressed: go && k === 0 && n.mode === 'run' }).some(e => e.e === 'crash');
      if (!ok) continue; far = Math.max(far, n.x); if (n.x >= end || n.won) return { ok: true };
      next.set(`${Math.round(n.y / dy)}|${Math.round(n.v / dv)}|${n.grounded}|${n.again}|${n.rise}|${n.mode === 'run' && !n.grounded ? Math.round(Math.min(n.air, .1) * 30) : 0}|${[...n.bonked.keys()].filter(i => n.L.enemies[i].x > n.x - 400)}`, n);
    }
    front = [...next.values()];
  }
  return fine ? { ok: false, far } : goesOn(start, beats, holds, true);
}

for (const file of fs.readdirSync(path.join(__dirname, '..', 'levels')).filter(f => f.endsWith('.js') && f.includes(part))) for (const turbo of [false, true]) {
  const def = require('../levels/' + file), L = Sim.build(def, turbo), name = def.name + (turbo ? ' TURBO' : ''), sol = require(`./solution-${def.id}${turbo ? '-turbo' : ''}.json`);
  const plain = play(L, sol);
  for (const k of SKILLS) { const s = play(L, sol, k); say(s.won && s.stars.size >= plain.stars.size && s.gifts.size === plain.gifts.size, `${name}: quick taps win with ${k} (${s.stars.size} stars${s.won ? '' : ', crashed at beat ' + beat(s.x)})`); }

  let bumps = 0; const stuck = [];
  for (let i = 0; i < sol.actions.length; i++) if (sol.actions[i] === '1' && sol.actions[i - 1] !== '1') {
    let j = i; while (sol.actions[j] === '1') j++;
    const acts = sol.actions.slice(0, i) + '0'.repeat(j - i) + sol.actions.slice(j); let hit = null;
    play(L, sol, 'lucky', (e, s) => e.e === 'lucky' && (hit = { by: e.by, s: Sim.copy(s) }), acts);
    if (hit) { bumps++; if (!goesOn(hit.s, 8).ok) stuck.push(`${hit.by} at beat ${beat(hit.s.x)}`); }
  }
  say(!stuck.length, `${name}: Rudolph can go on after ${bumps - stuck.length} of ${bumps} lucky bumps ${[...new Set(stuck)].join(', ')}`);

  const hold = goesOn(Sim.create(L, 'spring'), 1e6, true);
  say(hold.ok, `${name}: Prancer can finish while holding every jump ${hold.ok ? '' : '(stuck at beat ' + beat(hold.far) + ')'}`);
}

// Tap at every moment of a jump on flat ground, then look whether the jump after landing still comes
const flat = Sim.build({ beats: 30, checkpoints: [0], events: [] }); let early = 0, lost = 0, twirls = 0;
for (let at = 4; at < 100; at++) {
  const s = Sim.create(flat, 'twirl'); let jumps = 0, twirl = false, air = 0;
  while (s.x < 2 * C.BEAT_PX) Sim.step(s, {});
  for (let i = 0; i < 130; i++) for (const e of Sim.step(s, { held: i < 3 || (i >= at && i < at + 3), pressed: i === 0 || i === at })) { if (e.e === 'jump') { jumps++; twirl = twirl || !!e.twirl; } if (e.e === 'land' && !air) air = i; }
  if (twirl) twirls++; if (air && at <= air && at > air - C.BUFFER / C.STEP + 1) { early++; if (jumps < 2 || twirl) lost++; }
}
say(!lost && early > 10 && twirls > 30, `Dancer: ${early} early taps before landing, ${lost} wasted; ${twirls} moments to twirl`);
process.exit(bad ? 1 : 0);
