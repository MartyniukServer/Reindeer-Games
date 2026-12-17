/* Can you always get going again from a practice checkpoint, wherever you were when you passed it?
 * Tries every height (and rising / falling) at each checkpoint and looks for a way to survive 6 beats. */
const Sim = require('../src/sim.js');
const C = Sim.C;
function survives(start, beats) {
  const end = start.x + beats * C.BEAT_PX; let front = [start];
  while (front.length) {
    const next = new Map();
    for (const s of front) for (const go of [true, false]) {
      const n = Sim.copy(s); let ok = true;
      for (let k = 0; k < 4 && ok; k++) ok = !Sim.step(n, { held: go, pressed: go && k === 0 && n.mode === 'run' }).some(e => e.e === 'crash');
      if (!ok) continue; if (n.x >= end || n.won) return true;
      next.set(`${Math.round(n.y / 4)}|${Math.round(n.v / 40)}|${n.grounded}`, n);
    }
    front = [...next.values()];
  }
  return false;
}
let bad = 0;
for (const file of require('fs').readdirSync(__dirname + '/../levels')) {
  const L = Sim.build(require('../levels/' + file)); console.log(L.def.name);
L.checkpoints.forEach((x, i) => {
  if (!i) return;
  const base = Sim.create(L); base.x = x; base.checkpoint = i;
  while (base.portal < L.portals.length && L.portals[base.portal].x <= x) base.mode = L.portals[base.portal++].mode;
  let tried = 0, stuck = [];
  const under = L.platforms.filter(p => p.x0 <= x && p.x1 >= x).map(p => p.y), floor = Math.min(C.GROUND, ...under);
  const heights = base.mode === 'fly' ? [150, 190, 230, 270, 310, 350, 390, 430] : [0, 30, 70, 110, 130].map(u => floor - u);
  for (const y of heights) for (const v of base.mode === 'fly' ? [0] : y === floor ? [0] : [-300, 0, 400]) {
    const s = Sim.copy(base); s.y = y; s.v = v; s.grounded = base.mode === 'run' && y === floor; tried++;
    if (!survives(s, 6)) stuck.push(`y${y} v${v}`);
  }
  bad += stuck.length;
  console.log(`${stuck.length ? 'STUCK' : 'OK   '} checkpoint ${i} (beat ${x / C.BEAT_PX}, ${base.mode}): ${tried - stuck.length}/${tried} starts can continue ${stuck.join(', ')}`);
});
}
process.exit(bad ? 1 : 0);
