/*
 * Does every danger really hurt? Run:  node tests/enemies.js
 * Runs straight into each hazard and enemy of every level without ever jumping, one at a time on flat ground.
 * Then lands on each enemy from above: everything with a face must be flattened, flying and swinging things must still hurt.
 * Things you are meant to run under (hopping bunny with up:true, high snowballs, high bats, low ornaments) must NOT hurt.
 */
const Sim = require('../src/sim.js'), fs = require('fs'), path = require('path');
const under = e => e.up || e.t === 'ornament' || e.t === 'wreath' || e.t === 'hangcane' || (e.h >= 150 && !!Sim.ENEMIES[e.t]) || (e.t === 'bat' && e.h >= 80), seen = new Set(); let bad = 0;
function hits(e, throws) {
  const L = Sim.build({ beats: 24, checkpoints: [0], events: [{ ...e, b: 14, h: e.t === 'ornament' || under(e) ? e.h || 0 : 0, throws }] }), s = Sim.create(L);
  while (!s.won) { const c = Sim.step(s, { held: false, pressed: false }).find(x => x.e === 'crash'); if (c) return c.by; }
  return null;
}
const check = (name, want, got) => { if (seen.has(name)) return; seen.add(name); const ok = (got !== null) === want; if (!ok) bad++; console.log(`${ok ? 'OK   ' : 'WRONG'} ${name}: ${got ? 'stops you' : name.includes('land on') ? 'gets flattened' : 'lets you through'}`); };
for (const file of fs.readdirSync(path.join(__dirname, '..', 'levels'))) for (const e of require('../levels/' + file).events) {
  if (!Sim.HAZARDS[e.t] && !Sim.ENEMIES[e.t]) continue;
  if (Sim.HAZARDS[e.t] && Sim.HAZARDS[e.t].r && e.h) continue;          // floats in the air, only met while flying
  check(e.t + (under(e) ? ' (run under)' : ''), !under(e), hits(e));
  for (const [, h] of e.throws || []) check(`${e.t} throws ${h ? 'high' : 'low'}`, !h, hits({ t: e.t }, [[11, h]]) === (Sim.ENEMIES[e.t].ammo || 'ball') ? 'ball' : null);
}
// Landing on top: try every moment to jump, and see whether any of them flattens it
for (const t of Object.keys(Sim.ENEMIES)) {
  const L = Sim.build({ beats: 24, checkpoints: [0], events: [{ b: 14, t, h: Sim.ENEMIES[t].move === 'swing' ? 40 : 0 }] }); let flat = 0; L.enemies.forEach(m => { if (m.move === 'ball') { m.from = 1e9; m.h0 = 20; } });
  for (let go = 11; go < 15; go += .05) {
    const s = Sim.create(L); let done = false;
    while (!s.won && !s.dead) { const tap = !done && s.x >= go * Sim.C.BEAT_PX; if (tap) done = true; if (Sim.step(s, { held: false, pressed: tap }).some(e => e.e === 'bonk')) flat++; }
  }
  check(`${t} when you land on it`, !Sim.STOMP[Sim.ENEMIES[t].move], flat ? null : 'stops you');
}
process.exit(bad ? 1 : 0);
