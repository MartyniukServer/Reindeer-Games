/* Can you always get going again from a practice checkpoint, wherever you were when you passed it?
 * Tries every height (and rising / falling) at each checkpoint and looks for a way to survive 6 beats. */
const Sim = require('../src/sim.js');
const level = require('../levels/snowflake-summit.js');
const C = Sim.C, L = Sim.build(level);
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
L.checkpoints.forEach((x, i) => {
  if (!i) return;
  const base = Sim.create(L); base.x = x; base.checkpoint = i;
  while (base.portal < L.portals.length && L.portals[base.portal].x <= x) base.mode = L.portals[base.portal++].mode;
  let tried = 0, stuck = [];
  const heights = base.mode === 'fly' ? [150, 190, 230, 270, 310, 350, 390, 430] : [430, 400, 360, 320, 300];
  for (const y of heights) for (const v of base.mode === 'fly' ? [0] : y === 430 ? [0] : [-300, 0, 400]) {
    const s = Sim.copy(base); s.y = y; s.v = v; s.grounded = base.mode === 'run' && y === 430; tried++;
    if (!survives(s, 6)) stuck.push(`y${y} v${v}`);
  }
  bad += stuck.length;
  console.log(`${stuck.length ? 'STUCK' : 'OK   '} checkpoint ${i} (beat ${x / C.BEAT_PX}, ${base.mode}): ${tried - stuck.length}/${tried} starts can continue ${stuck.join(', ')}`);
});
process.exit(bad ? 1 : 0);
