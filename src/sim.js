/*
 * The rules of the game, with no drawing and no sound.
 * Kept separate so tests/solve.js can play the level thousands of times without a browser
 * and prove it can be finished.
 *
 * Units: world pixels on a 540-tall screen. One musical beat = BEAT_PX of ground.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Sim = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BPM = 120, BEAT_PX = 160;
  const C = {
    BPM, BEAT_PX, SPEED: BEAT_PX * BPM / 60, STEP: 1 / 120,
    GROUND: 430, CEILING: 56,
    GRAVITY: 2200, JUMP: 728,
    FLY_LIFT: 1150, FLY_FALL: 900, FLY_MAX: 265,
    COYOTE: 0.07,        // may still jump this long after running off an edge
    BUFFER: 0.13,        // a tap this early before landing still counts
    PIT_DEPTH: 130,
  };

  // Hit areas are smaller than the pictures on purpose: near misses should feel like a win.
  // Boxes are [centre x, bottom above base, width, height]. r = circle (spinning things).
  const HAZARDS = {
    'spike-small':  { w: 55, h: 55, boxes: [[0, 0, 32, 20], [0, 20, 14, 18]] },
    'spike-medium': { w: 60, h: 75, boxes: [[0, 0, 34, 28], [0, 28, 16, 28]] },
    'spike-double': { w: 69, h: 60, boxes: [[0, 0, 50, 22], [-14, 22, 12, 18], [14, 22, 12, 18]] },
    'spike-triple': { w: 83, h: 70, boxes: [[0, 0, 62, 24], [0, 24, 18, 26]] },
    'log':          { w: 104, h: 55, boxes: [[-2, 0, 76, 38]] },
    'log-pile':     { w: 104, h: 75, boxes: [[0, 0, 72, 34], [0, 34, 40, 24]] },
    'stump':        { w: 76, h: 60, boxes: [[0, 0, 44, 46]] },
    'boulder':      { w: 92, h: 60, boxes: [[0, 0, 52, 42]] },
    'candy-cane':   { w: 58, h: 95, boxes: [[-8, 0, 16, 66], [4, 52, 24, 22]] },
    'snowflake':    { w: 92, h: 92, r: 32, spin: 1.6 },
    'barrel':       { w: 57, h: 74, boxes: [[0, 0, 38, 54]] },
    'chimney':      { w: 60, h: 66, boxes: [[0, 0, 42, 48]] },
    'ornament':     { w: 78, h: 100, r: 31, up: 39 },               // hangs on a string; h in the level = height of its bottom
    'ornament-big': { w: 106, h: 136, r: 43, up: 53 },
    'peppermint':   { w: 64, h: 64, r: 23, spin: -3 },
  };
  const PLATFORM_W = { 1: 72, 2: 120, 3: 164, 4: 258 };
  const TALL_SPIKE_ASPECT = 301 / 480;

  /** Turn the beat-based level file into world coordinates, sorted left to right. */
  function build(level) {
    const px = b => b * BEAT_PX;
    const L = { def: level, length: px(level.beats), hazards: [], platforms: [], stars: [], gifts: [], portals: [], checkpoints: level.checkpoints.map(px), ground: [], gaps: [] };
    const star = (b, h) => L.stars.push({ x: px(b), y: C.GROUND - h, r: 30 });
    for (const e of level.events) {
      const x = px(e.b), base = C.GROUND - (e.h || 0);
      if (HAZARDS[e.t]) {
        L.hazards.push({ t: e.t, x, y: base, ...HAZARDS[e.t], y0: base, sway: e.sway || 0, swayBeats: e.swayBeats || 4 });
      } else if (e.t === 'gate') {
        // Two giant ice spikes, one up and one down, with an opening centred on e.y
        const top = e.y - e.gap / 2, bottom = e.y + e.gap / 2;
        if (bottom < C.GROUND - 20) L.hazards.push(tallSpike(x, C.GROUND, C.GROUND - bottom, 1));
        if (top > C.CEILING + 20) L.hazards.push(tallSpike(x, C.CEILING, top - C.CEILING, -1));
      } else if (e.t === 'chimneys') {
        // Flying gate: a tall chimney from below, a big ornament hanging from above, e.y is the middle of the opening
        const top = e.y - e.gap / 2, bottom = e.y + e.gap / 2, o = HAZARDS['ornament-big'];
        if (bottom < C.GROUND - 20) L.hazards.push({ t: 'stack', x, y: C.GROUND, y0: C.GROUND, w: 80, h: C.GROUND - bottom, sway: 0, boxes: [[0, 0, 60, C.GROUND - bottom - 6]] });
        if (!e.open) L.hazards.push({ t: 'ornament-big', x, y: top, ...o, y0: top, sway: e.sway || 0, swayBeats: e.swayBeats || 4 });
      } else if (e.t === 'roof') {
        L.platforms.push({ x0: x, x1: x + px(e.w), y: base, roof: e.c || 1 });
      } else if (e.t === 'platform') {
        L.platforms.push({ x0: x, x1: x + PLATFORM_W[e.size], y: base, size: e.size });
      } else if (e.t === 'gap') L.gaps.push([x, x + px(e.w)]);
      else if (e.t === 'star') star(e.b, e.h);
      else if (e.t === 'arc') { star(e.b - .42, (e.h || 0) + 112); star(e.b, (e.h || 0) + 150); star(e.b + .42, (e.h || 0) + 112); }
      else if (e.t === 'line') for (let i = 0; i < e.n; i++) star(e.b + i * .5, e.h + (e.rise || 0) * i);
      else if (e.t === 'gift') L.gifts.push({ x, y: C.GROUND - e.h, r: 36 });
      else if (e.t === 'fly' || e.t === 'run') L.portals.push({ x, mode: e.t });
      else throw new Error('Unknown level event: ' + e.t);
    }
    let from = -2000;
    for (const [a, b] of L.gaps.sort((p, q) => p[0] - q[0])) { L.ground.push([from, a]); from = b; }
    L.ground.push([from, L.length + 4000]);
    for (const k of ['hazards', 'platforms', 'stars', 'gifts', 'portals']) L[k].sort((a, b) => (a.x ?? a.x0) - (b.x ?? b.x0));
    return L;
  }

  function tallSpike(x, y, h, dir) {
    const w = h * TALL_SPIKE_ASPECT, boxes = [];
    for (let i = 0; i < 5; i++) boxes.push([0, h * i / 5, w * .62 * (1 - i / 5.4), h / 5 - (i === 4 ? h * .06 : 0)]);
    return { t: 'tall', x, y, y0: y, w, h, dir, boxes, sway: 0 };
  }

  function create(L) {
    return { L, time: 0, x: 0, y: C.GROUND, v: 0, mode: 'run', grounded: true, air: 0, buffer: 0, held: false, dead: false, won: false, stars: new Set(), gifts: new Set(), portal: 0, checkpoint: -1, spin: 0 };
  }

  /** Player hit box. */
  function body(s) {
    return s.mode === 'fly' ? { l: s.x - 24, r: s.x + 26, t: s.y - 72, b: s.y - 26 } : { l: s.x - 18, r: s.x + 20, t: s.y - 78, b: s.y - 5 };
  }

  function hazardY(h, x) {
    return h.sway ? h.y0 + Math.sin(x / BEAT_PX / h.swayBeats * Math.PI * 2) * h.sway : h.y0;
  }

  function touches(b, h, x) {
    const y = hazardY(h, x);
    if (h.r) {
      const cx = h.x, cy = y - (h.up || h.h / 2);
      const dx = cx - Math.max(b.l, Math.min(cx, b.r)), dy = cy - Math.max(b.t, Math.min(cy, b.b));
      return dx * dx + dy * dy < h.r * h.r;
    }
    const dir = h.dir || 1;
    for (const [ox, up, w, hh] of h.boxes) {
      const lo = y - dir * up, hi = y - dir * (up + hh);
      if (b.r > h.x + ox - w / 2 && b.l < h.x + ox + w / 2 && b.b > Math.min(lo, hi) && b.t < Math.max(lo, hi)) return true;
    }
    return false;
  }

  const overGround = (L, x) => { for (const [a, b] of L.ground) if (x >= a - 12 && x <= b + 12) return true; return false; };

  /**
   * Advance one fixed step. input: { held, pressed } - pressed is true only on the step the
   * finger goes down, so holding does not make him bounce. Returns things that happened.
   */
  function step(s, input) {
    const out = [], dt = C.STEP, L = s.L;
    if (s.dead || s.won) return out;
    s.time += dt; s.x += C.SPEED * dt; s.held = input.held;

    while (s.portal < L.portals.length && s.x >= L.portals[s.portal].x) {
      s.mode = L.portals[s.portal++].mode; s.grounded = false; s.air = 1; s.v *= .4; s.buffer = 0;
      out.push({ e: 'portal', mode: s.mode });
    }

    if (s.mode === 'fly') {
      s.v += (input.held ? -C.FLY_LIFT : C.FLY_FALL) * dt;
      s.v = Math.max(-C.FLY_MAX, Math.min(C.FLY_MAX, s.v));
      s.y += s.v * dt;
      // Floor and ceiling are safe to slide along: only the ice hurts.
      if (s.y > C.GROUND) { s.y = C.GROUND; s.v = 0; }
      if (s.y < C.CEILING + 86) { s.y = C.CEILING + 86; s.v = Math.max(0, s.v); }
    } else {
      s.buffer = input.pressed ? C.BUFFER : s.buffer - dt;
      if (s.buffer > 0 && (s.grounded || s.air < C.COYOTE)) {
        s.v = -C.JUMP; s.grounded = false; s.air = 1; s.buffer = 0; out.push({ e: 'jump' });
      }
      const was = s.y;
      s.v += C.GRAVITY * dt; s.y += s.v * dt;
      let floor = null;
      if (s.v >= 0) {
        if (overGround(L, s.x) && was <= C.GROUND + 14 && s.y >= C.GROUND) floor = C.GROUND;
        for (const p of L.platforms) if (s.x >= p.x0 - 10 && s.x <= p.x1 + 10 && was <= p.y + (p.roof ? 18 : 6) && s.y >= p.y && (floor === null || p.y < floor)) floor = p.y;
      }
      if (floor !== null) {
        if (!s.grounded) out.push({ e: 'land', hard: s.v > 500 });
        s.y = floor; s.v = 0; s.grounded = true; s.air = 0;
      } else { s.grounded = false; s.air += dt; }
    }

    const b = body(s);
    for (const h of L.hazards) {
      if (h.x + h.w < b.l) continue;
      if (h.x - h.w > b.r) break;
      if (touches(b, h, s.x)) { s.dead = true; out.push({ e: 'crash', by: h.t }); return out; }
    }
    if (s.y > C.GROUND + C.PIT_DEPTH) { s.dead = true; out.push({ e: 'crash', by: 'pit' }); return out; }

    const cy = (b.t + b.b) / 2;
    for (const [list, got, e] of [[L.stars, s.stars, 'star'], [L.gifts, s.gifts, 'gift']]) {
      for (let i = 0; i < list.length; i++) {
        const o = list[i];
        if (o.x < s.x - 90) continue;
        if (o.x > s.x + 90) break;
        if (!got.has(i) && Math.abs(o.x - s.x) < o.r + 22 && Math.abs(o.y - cy) < o.r + 34) { got.add(i); out.push({ e, i, x: o.x, y: o.y }); }
      }
    }
    while (s.checkpoint + 1 < L.checkpoints.length && s.x >= L.checkpoints[s.checkpoint + 1]) { s.checkpoint++; out.push({ e: 'checkpoint', i: s.checkpoint }); }
    if (s.x >= L.length) { s.won = true; out.push({ e: 'win' }); }
    return out;
  }

  const copy = s => ({ ...s, stars: new Set(s.stars), gifts: new Set(s.gifts) });
  return { C, HAZARDS, build, create, step, body, hazardY, copy, touches };
});
