/*
 * Draws the world. Reads the simulation, never changes it.
 * The picture is always 540 units tall; wider screens simply see further ahead.
 */
(function () {
  'use strict';
  const C = Sim.C, H = 540, G = C.GROUND;
  const ART = 'assets/game/', VERSION = '?v=1';       // raise the number after replacing pictures
  const img = {};
  const seq = (name, n) => Array.from({ length: n }, (_, i) => `${name}-${i + 1}`);
  const LIST = [
    ...seq('rudolph/run', 8), ...seq('rudolph/fly', 8), ...seq('rudolph/crash', 8), ...seq('rudolph/victory', 7),
    'backgrounds/sky', 'backgrounds/aurora', 'backgrounds/mountains', 'backgrounds/hills', 'backgrounds/forest',
    'terrain/ground-left', 'terrain/ground-mid', 'terrain/ground-right', ...seq('terrain/platform', 4),
    ...['spike-small', 'spike-medium', 'spike-tall', 'spike-double', 'spike-triple', 'log', 'stump', 'candy-cane', 'snowflake', 'peppermint'].map(n => 'hazards/' + n),
    'items/star', 'items/gift', 'objects/portal-fly', 'objects/portal-run', 'objects/finish', 'objects/sign', 'sky/moon', 'sky/cloud-1', 'sky/cloud-2',
    ...['cabin', 'cabin-trees', 'workshop', 'igloo', 'lamp', 'snowman', 'gifts', 'tree-1', 'tree-2', 'tree-3', 'pine-1', 'pine-2', 'pine-3', 'pine-4', 'rock'].map(n => 'scenery/' + n),
    'effects/yarn', 'effects/flake-1', 'effects/flake-2', 'effects/trail', ...seq('effects/dust', 8), ...seq('effects/burst', 8), ...seq('effects/star', 7),
  ];

  /** Load everything before play. A missing picture is skipped, never fatal. */
  function load(progress) {
    let done = 0;
    return Promise.all(LIST.map(name => new Promise(res => {
      const im = new Image();
      const finish = ok => { if (ok) img[name] = im; else console.warn('Missing picture:', name); progress(++done / LIST.length); res(); };
      im.onload = () => finish(true); im.onerror = () => finish(false);
      im.src = ART + name + '.webp' + VERSION;
    }))).then(prepare);
  }

  /** Far layers get a wash of night blue, so the play area always stands out in front. */
  function tint(im, colour, amount, fadeBottom) {
    if (!im) return null;
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = amount; g.fillStyle = colour; g.fillRect(0, 0, c.width, c.height);
    if (fadeBottom) { const gr = g.createLinearGradient(0, c.height * .3, 0, c.height); gr.addColorStop(0, 'rgba(120,170,225,0)'); gr.addColorStop(1, 'rgba(120,170,225,.55)'); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); }
    return c;
  }
  /** Hazards get a dark edge and a warm glow: danger must never blend into the scenery. */
  function outline(im) {
    if (!im) return null;
    const P = 22, c = document.createElement('canvas'); c.width = im.width + P * 2; c.height = im.height + P * 2;
    const g = c.getContext('2d'); g.shadowColor = '#ff5a4a'; g.shadowBlur = 20; g.drawImage(im, P, P); g.drawImage(im, P, P);
    const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; const q = d.getContext('2d');
    for (let a = 0; a < 16; a++) q.drawImage(im, P + Math.cos(a * Math.PI / 8) * 5, P + Math.sin(a * Math.PI / 8) * 5);
    q.globalCompositeOperation = 'source-in'; q.fillStyle = '#2a0714'; q.fillRect(0, 0, d.width, d.height);
    g.shadowBlur = 0; g.shadowColor = 'transparent'; g.drawImage(d, 0, 0); g.drawImage(im, P, P);
    return { c, kx: P / im.width, ky: P / im.height };
  }
  const hazard = (n, x, y, w, h) => { const e = edge['hazards/' + n]; if (e) g.drawImage(e.c, x - w * e.kx, y - h * e.ky, w * (1 + 2 * e.kx), h * (1 + 2 * e.ky)); };
  const edge = {};
  const far = {};
  function prepare() {
    far.mountains = tint(img['backgrounds/mountains'], '#14245a', .34, true);
    far.hills = tint(img['backgrounds/hills'], '#16306b', .42);
    far.forest = tint(img['backgrounds/forest'], '#101f4d', .40);
    for (const n of LIST) if (n.startsWith('scenery/')) far[n] = tint(img[n], '#101f4d', /cabin|work|lamp/.test(n) ? .22 : .42);
    for (const n of LIST) if (n.startsWith('hazards/')) edge[n] = outline(img[n]);
  }

  // Repeatable randomness: the scenery is the same on every attempt
  const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  const SCENES = {
    forest:    { aurora: 0,  forest: 1, props: ['pine-1', 'pine-2', 'pine-3', 'pine-4', 'pine-1'] },
    mountains: { aurora: .25, forest: 0, props: ['pine-4', 'rock', 'igloo', 'pine-2', 'rock'] },
    village:   { aurora: .1, forest: 0, props: ['cabin', 'tree-1', 'workshop', 'lamp', 'tree-2', 'cabin-trees', 'tree-3', 'lamp'] },
    aurora:    { aurora: 1,  forest: 0, props: ['pine-1', 'pine-4'] },
    canyon:    { aurora: .8, forest: 0, props: ['rock', 'igloo', 'rock'] },
    finale:    { aurora: .6, forest: 0, props: ['tree-1', 'tree-2', 'lamp', 'tree-3', 'cabin'] },
  };
  const SIZE = { cabin: 120, 'cabin-trees': 108, workshop: 112, igloo: 78, lamp: 112, snowman: 80, gifts: 52, 'tree-1': 190, 'tree-2': 180, 'tree-3': 186, 'pine-1': 190, 'pine-2': 160, 'pine-3': 165, 'pine-4': 150, rock: 58 };
  const RUN = [4, 8, 7, 6, 2, 3, 5];                   // the drawings in the order of a real gallop

  let cv, g, W = 960, scale = 1, reduced = false;
  let parts = [], flakes = [], shake = 0, sceneMix = { aurora: 0, forest: 1 }, crashAt = 0, now = 0;

  function init(canvas) {
    cv = canvas; g = cv.getContext('2d', { alpha: false });
    for (let i = 0; i < 46; i++) flakes.push({ x: rnd(i), y: rnd(i + 99), s: .5 + rnd(i + 200) * .9, d: rnd(i + 300) });
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function resize() {
    const w = cv.clientWidth || 960, h = cv.clientHeight || 540;
    const view = Math.max(1.45, Math.min(2.3, w / h));
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.round(Math.min(1080, (w / view < h ? w / view : h) * ratio));
    cv.height = px; cv.width = Math.round(px * view);
    scale = px / H; W = cv.width / scale;
  }
  const playerX = () => Math.max(190, W * .27);

  function put(im, x, y, w, h) { if (im) g.drawImage(im, x, y, w, h); }
  function strip(im, speed, cam, y, h) {
    if (!im) return;
    const w = im.width * h / im.height;
    let x = -((cam * speed) % w); if (x > 0) x -= w;
    for (; x < W; x += w) g.drawImage(im, Math.round(x * scale) / scale, y, w + 1 / scale, h);
  }

  function spark(o) { if (parts.length < 120) parts.push(Object.assign({ t: 0, life: .5, vx: 0, vy: 0, g: 0, size: 20, rot: 0, vr: 0 }, o)); }

  /** React to what the simulation reports. */
  function happened(ev, s) {
    if (ev.e === 'jump') spark({ seq: 'dust', n: 8, x: s.x - 20, y: s.y - 12, size: 46, life: .38 });
    if (ev.e === 'land') spark({ seq: 'dust', n: 8, x: s.x - 6, y: s.y - 12, size: ev.hard ? 62 : 44, life: .36 });
    if (ev.e === 'star' || ev.e === 'gift') {
      spark({ seq: 'star', n: 7, x: ev.x, y: ev.y, size: ev.e === 'gift' ? 120 : 54, life: .34, alpha: .8 });
      if (ev.e === 'gift') for (let i = 0; i < 14; i++) spark({ im: 'items/star', x: ev.x, y: ev.y, vx: (rnd(i) - .5) * 520, vy: -rnd(i + 5) * 420, g: 900, size: 20, life: .9, vr: 6 });
    }
    if (ev.e === 'portal') for (let i = 0; i < 16; i++) spark({ im: i % 2 ? 'effects/flake-1' : 'effects/flake-2', x: s.x, y: s.y - 50, vx: Math.cos(i * .39) * 300 + 160, vy: Math.sin(i * .39) * 300, size: 24, life: .6, vr: 5 });
    if (ev.e === 'crash') {
      crashAt = now; shake = reduced ? 0 : 1;
      spark({ seq: 'burst', n: 8, x: s.x + 34, y: s.y - 46, size: 190, life: .5 });
      for (let i = 0; i < 12; i++) spark({ im: i % 3 ? 'effects/yarn' : 'effects/flake-2', x: s.x, y: s.y - 46, vx: (rnd(i + 3) - .35) * 620, vy: -120 - rnd(i + 9) * 460, g: 1300, size: 34, life: 1.1, vr: 9 * (rnd(i) - .5) });
    }
    if (ev.e === 'win') for (let i = 0; i < 40; i++) spark({ im: ['items/star', 'effects/flake-1', 'items/gift', 'effects/yarn'][i % 4], x: s.x + (rnd(i) - .4) * 500, y: G - 360 - rnd(i + 4) * 160, vx: (rnd(i + 7) - .5) * 160, vy: rnd(i + 8) * 120, g: 260, size: 30, life: 2.4, vr: 5 });
  }

  function sceneAt(L, b) { let cur = L.def.scenes[0]; for (const s of L.def.scenes) if (b >= s.b) cur = s; return cur.name; }

  function background(L, cam, time, dt) {
    const b = (cam + W * .5) / C.BEAT_PX, sc = SCENES[sceneAt(L, b)];
    for (const k of ['aurora', 'forest']) sceneMix[k] += (sc[k] - sceneMix[k]) * Math.min(1, dt * 1.6);
    strip(img['backgrounds/sky'], .02, cam, 0, 340);
    g.fillStyle = '#0d2350'; g.fillRect(0, 340, W, 200);
    if (sceneMix.aurora > .02) { g.globalAlpha = sceneMix.aurora; strip(img['backgrounds/aurora'], .035, cam + time * 60, 0, 300); g.globalAlpha = 1; }
    g.globalAlpha = 1 - sceneMix.aurora * .85; put(img['sky/moon'], W * .78, 44, 84, 84); g.globalAlpha = 1;
    for (let i = 0; i < 4; i++) {
      const c = img['sky/cloud-' + (1 + i % 2)]; if (!c) continue;
      const w = 130 + i * 18, span = W + 320, x = ((i * 390 + 80 - cam * (.05 + i * .012)) % span + span) % span - 170;
      g.globalAlpha = .62; put(c, x, 66 + (i * 53) % 110, w, w * c.height / c.width); g.globalAlpha = 1;
    }
    strip(far.mountains, .12, cam, G - 218, 222);
    if (sceneMix.forest > .02) { g.globalAlpha = sceneMix.forest; strip(far.forest, .24, cam, G - 150, 160); g.globalAlpha = 1; }
    strip(far.hills, .3, cam, G - 88, 124);
    const deep = g.createLinearGradient(0, G - 12, 0, G + 40); deep.addColorStop(0, 'rgba(9,20,52,0)'); deep.addColorStop(1, '#091434'); g.fillStyle = deep; g.fillRect(0, G - 12, W, H);
    // Trees and houses, half speed
    const P = .5, gap = 205, left = cam * P;
    for (let i = Math.floor((left - 220) / gap); i * gap < left + W + 220; i++) {
      const worldB = (i * gap / P + W * .3) / C.BEAT_PX; if (worldB < 0) continue;
      const list = SCENES[sceneAt(L, worldB)].props, n = list[Math.floor(rnd(i) * list.length)], im = far['scenery/' + n];
      if (!im) continue;
      const h = SIZE[n] * (.88 + rnd(i + 50) * .24), w = h * im.width / im.height;
      put(im, i * gap + (rnd(i + 20) - .5) * 80 - left - w / 2, G + 8 - h, w, h);
    }
  }

  function slab(x0, x1, y, flip) {
    const mid = img['terrain/ground-mid'], l = img['terrain/ground-left'], r = img['terrain/ground-right']; if (!mid) return;
    const h = 135, w = mid.width / 2, cap = l ? l.width / 2 : 0;
    const a = Math.max(x0 + cap - 24, -w), b = Math.min(x1 - cap + 24, W + 60);
    g.save(); if (flip) { g.translate(0, y); g.scale(1, -1); g.translate(0, -y); }
    if (b > a) {
      g.save(); g.beginPath(); g.rect(a, y - 40, b - a, 200); g.clip();
      let x = x0 + cap - 24; x += Math.floor((a - x) / w) * w;
      for (; x < b; x += w) g.drawImage(mid, x, y - 19, w + .6, h);
      g.restore();
    }
    if (x0 > -80) put(l, x0 - 6, y - 19, cap, h);
    if (x1 < W + 80) put(r, x1 + 6 - cap, y - 19, cap, h);
    g.restore();
  }

  function world(L, s, cam, time, opt) {
    for (const [a, b] of L.ground) if (b - cam > -60 && a - cam < W + 60) slab(a - cam, b - cam, G);
    // Knitted ceiling over the flying section
    const fly = L.portals.find(p => p.mode === 'fly'), run = L.portals.find(p => p.mode === 'run');
    if (fly && run) { const a = fly.x + 200 - cam, b = run.x - 120 - cam; if (b > -60 && a < W + 60) slab(a, b, C.CEILING, true); }

    for (const p of L.platforms) { if (p.x1 < cam - 40 || p.x0 > cam + W + 40) continue; put(img['terrain/platform-' + p.size], p.x0 - cam, p.y - 9, p.x1 - p.x0, 62); }
    if (opt.practice) L.checkpoints.forEach((x, i) => { if (i && x > cam - 60 && x < cam + W + 60) { g.globalAlpha = i <= s.checkpoint ? 1 : .75; put(img['objects/sign'], x - cam - 42, G - 90, 84, 95); g.globalAlpha = 1; } });

    const pulse = 1 + Math.sin(time * Math.PI * 2 * C.BPM / 60) * .05;
    for (const [list, got, pic, size] of [[L.stars, s.stars, 'items/star', 44], [L.gifts, s.gifts, 'items/gift', 60]]) for (let i = 0; i < list.length; i++) {
      const o = list[i]; if (o.x < cam - 60 || got.has(i)) continue; if (o.x > cam + W + 60) break;
      const im = img[pic], w = size * pulse, bob = Math.sin(time * 3 + o.x * .01) * 4;
      if (im) { if (size === 60) { g.globalAlpha = .35; put(img['effects/star-5'], o.x - cam - 62, o.y - 62 + bob, 124, 124); g.globalAlpha = 1; } put(im, o.x - cam - w / 2, o.y - w / 2 + bob, w, w * im.height / im.width); }
    }
    for (const h of L.hazards) {
      if (h.x < cam - 160) continue; if (h.x > cam + W + 160) break;
      const y = Sim.hazardY(h, s.x), x = h.x - cam;
      if (h.t === 'tall') { g.save(); g.translate(x, y + h.dir * 8); g.scale(1, h.dir); hazard('spike-tall', -h.w / 2, -h.h - 8, h.w, h.h + 8); g.restore(); }
      else if (h.r) { g.save(); g.translate(x, y - h.h / 2); g.rotate(time * h.spin); hazard(h.t, -h.w / 2, -h.h / 2, h.w, h.h); g.restore(); }
      else hazard(h.t, x - h.w / 2, y - h.h + 6, h.w, h.h);
    }
    for (const p of L.portals) if (p.x > cam - 200 && p.x < cam + W + 200) {
      const im = img['objects/portal-' + p.mode], k = 1 + Math.sin(time * 4) * .015, w = 262 * k, h = 256 * k;
      put(im, p.x - cam - w / 2 + 20, (p.mode === 'fly' ? G + 8 : G + 8) - h, w, h);
    }
    const f = img['objects/finish']; if (f && L.length < cam + W + 400) { const w = 330; put(f, L.length - cam - w / 2 + 40, G + 10 - w * f.height / f.width, w, w * f.height / f.width); }
  }

  function rudolph(s, px, time) {
    const beat = s.x / C.BEAT_PX;
    if (s.dead) {
      const t = now - crashAt;
      const n = t < .5 ? 1 + Math.floor(t * 12) : 7 + Math.floor(t * 5) % 2, im = img['rudolph/crash-' + Math.min(8, n)];
      const hop = t < .5 ? Math.sin(t / .5 * Math.PI) * 70 : 0, floor = s.y > G + 20 ? G + 26 : s.mode === 'fly' ? Math.min(G, s.y + t * t * 900) : s.y;
      if (im) put(im, px - 60, floor - 113 - hop, 110, 115);
      return;
    }
    if (s.won) { const im = img['rudolph/victory-' + (1 + Math.floor(time * 7) % 7)]; if (im) put(im, px - 56, G - 150 + 4, 115, 155); return; }
    let n, kind = 'run', tilt = 0;
    if (s.mode === 'fly') {
      kind = 'fly'; n = s.v < -90 ? (s.v < -190 ? 2 : 7) : s.v > 150 ? 6 : 3 + Math.floor(time * 8) % 3; tilt = s.v / 900;
    } else if (s.grounded) n = RUN[Math.floor(beat * 7 * 1.02) % 7];
    else { n = s.v < -250 ? 4 : s.v < 260 ? 5 : s.v < 560 ? 7 : 8; tilt = Math.max(-.2, Math.min(.16, s.v / 3600)); }
    const im = img[`rudolph/${kind}-${n}`]; if (!im) { g.fillStyle = '#b51d30'; g.fillRect(px - 25, s.y - 80, 50, 80); return; }
    if (kind === 'fly') { const t = img['effects/trail']; if (t) { g.globalAlpha = .85; g.save(); g.translate(px - 34, s.y - 44); g.rotate(tilt * .6 + .28); put(t, -104, -26 + Math.sin(time * 20) * 2, 118, 60); g.restore(); g.globalAlpha = 1; } }
    if (s.mode === 'run' && s.y <= G) { g.globalAlpha = .22; g.fillStyle = '#0b1638'; g.beginPath(); g.ellipse(px + 4, G + 3, 46 * Math.max(.4, 1 - (G - s.y) / 260), 7, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    g.save(); g.translate(px, s.y - 48); g.rotate(tilt); put(im, -82, -62, 165, 125); g.restore();
  }

  function particles(cam, dt) {
    for (const p of parts) {
      p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const k = p.t / p.life; if (k >= 1) continue;
      const im = p.seq ? img[`effects/${p.seq}-${Math.min(p.n, 1 + Math.floor(k * p.n))}`] : img[p.im]; if (!im) continue;
      const w = p.size, h = w * im.height / im.width;
      g.globalAlpha = (k > .6 ? (1 - k) / .4 : 1) * (p.alpha || 1); g.save(); g.translate(p.x - cam, p.y); if (p.rot) g.rotate(p.rot); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
    }
    g.globalAlpha = 1; parts = parts.filter(p => p.t < p.life);
  }

  function snow(cam, time) {
    g.fillStyle = '#f4f8ff';
    for (const f of flakes) {
      const x = (((f.x * W * 1.3 - cam * .25 * f.s + Math.sin(time + f.d * 6) * 14) % (W + 20)) + W + 20) % (W + 20) - 10, y = (f.y * H + time * 46 * f.s) % H;
      g.globalAlpha = .35 + f.s * .35; g.beginPath(); g.arc(x, y, 1.3 + f.s * 1.3, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  }

  function hint(L, s) {
    const b = s.x / C.BEAT_PX, h = L.def.hints.find(q => b >= q.from && b < q.to); if (!h || s.dead || s.won) return;
    const a = Math.min(1, (b - h.from) * 1.5, (h.to - b) * 1.5);
    g.globalAlpha = Math.max(0, a); g.font = '800 27px "Arial Rounded MT Bold", ui-rounded, "Trebuchet MS", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(h.text).width + 56, x = W / 2, y = 118;
    g.fillStyle = '#a51c2e'; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - 27, w, 54, 18) : g.rect(x - w / 2, y - 27, w, 54); g.fill();
    g.setLineDash([9, 6]); g.strokeStyle = '#f5e7c8'; g.lineWidth = 3; g.stroke(); g.setLineDash([]);
    g.fillStyle = '#fff6df'; g.fillText(h.text, x, y + 1); g.globalAlpha = 1;
  }

  function debug(L, s, cam, fps) {
    g.lineWidth = 1.5; g.strokeStyle = '#0f0'; const b = Sim.body(s); g.strokeRect(b.l - cam, b.t, b.r - b.l, b.b - b.t);
    g.strokeStyle = '#f0f';
    for (const h of L.hazards) {
      if (Math.abs(h.x - cam - W / 2) > W) continue; const y = Sim.hazardY(h, s.x);
      if (h.r) { g.beginPath(); g.arc(h.x - cam, y - h.h / 2, h.r, 0, 7); g.stroke(); }
      else for (const [ox, up, w, hh] of h.boxes) { const d = h.dir || 1, lo = y - d * up, hi = y - d * (up + hh); g.strokeRect(h.x + ox - w / 2 - cam, Math.min(lo, hi), w, Math.abs(hi - lo)); }
    }
    g.fillStyle = '#0f0'; g.font = '14px monospace'; g.textAlign = 'left'; g.fillText(`beat ${(s.x / C.BEAT_PX).toFixed(2)}  ${s.mode}  y${s.y.toFixed(0)} v${s.v.toFixed(0)}  ${fps.toFixed(0)}fps  ${cv.width}x${cv.height}`, 12, 74);
  }

  let fps = 60;
  function frame(L, s, lead, time, dt, opt) {
    now = time;
    const x = s.x + (s.dead || s.won ? 0 : lead * C.SPEED), px = playerX(), cam = x - px;
    fps += ((dt ? 1 / dt : 60) - fps) * .05;
    g.setTransform(scale, 0, 0, scale, 0, 0);
    if (shake > 0) { shake -= dt * 3; g.translate(Math.sin(time * 90) * 7 * shake, Math.cos(time * 70) * 5 * shake); }
    background(L, cam, time, dt); world(L, s, cam, time, opt); rudolph(s, px, time); particles(cam, dt); snow(cam, time); hint(L, s);
    if (opt.debug) debug(L, s, cam, fps);
  }
  window.View = { load, init, resize, frame, happened, clear() { parts = []; shake = 0; }, get fps() { return fps; } };
})();
