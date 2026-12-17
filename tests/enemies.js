/*
 * Does every danger really hurt? Run:  node tests/enemies.js
 * Runs straight into each hazard and enemy of every level without ever jumping, one at a time on flat ground.
 * Things you are meant to run under (hopping bunny with up:true, high snowballs, low ornaments) must NOT hurt.
 */
const Sim = require('../src/sim.js'), fs = require('fs'), path = require('path');
const under = e => e.up || e.t === 'ornament' || e.t === 'wreath' || (e.h >= 150 && !!Sim.ENEMIES[e.t]), seen = new Set(); let bad = 0;
function hits(e, throws) {
  const L = Sim.build({ beats: 24, checkpoints: [0], events: [{ ...e, b: 14, h: e.t === 'ornament' || under(e) ? e.h || 0 : 0, throws }] }), s = Sim.create(L);
  while (!s.won) { const c = Sim.step(s, { held: false, pressed: false }).find(x => x.e === 'crash'); if (c) return c.by; }
  return null;
}
const check = (name, want, got) => { if (seen.has(name)) return; seen.add(name); const ok = (got !== null) === want; if (!ok) bad++; console.log(`${ok ? 'OK   ' : 'WRONG'} ${name}: ${got ? 'stops you' : 'lets you through'}`); };
for (const file of fs.readdirSync(path.join(__dirname, '..', 'levels'))) for (const e of require('../levels/' + file).events) {
  if (!Sim.HAZARDS[e.t] && !Sim.ENEMIES[e.t]) continue;
  if (Sim.HAZARDS[e.t] && Sim.HAZARDS[e.t].r && e.h) continue;          // floats in the air, only met while flying
  check(e.t + (under(e) ? ' (run under)' : ''), !under(e), hits(e));
  for (const [, h] of e.throws || []) check(`${e.t} throws ${h ? 'high' : 'low'}`, !h, hits({ t: e.t }, [[11, h]]) === (Sim.ENEMIES[e.t].ammo || 'ball') ? 'ball' : null);
}
process.exit(bad ? 1 : 0);
