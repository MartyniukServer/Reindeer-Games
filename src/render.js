/*
 * Draws the world. Reads the simulation, never changes it.
 * The picture is always 540 units tall; wider screens simply see further ahead.
 */
(function () {
  'use strict';
  const C = Sim.C, H = 540, G = C.GROUND;
  const ART = 'assets/game/', VERSION = '?v=5';       // raise the number after replacing pictures
  const img = {};
  const seq = (name, n) => Array.from({ length: n }, (_, i) => `${name}-${i + 1}`);
  const from = (dir, ...names) => names.map(n => dir + '/' + n);

  // Pictures come in packs: the shared ones first, then each level's own pack when that level is picked.
  const CORE = [
    ...from('items', 'star', 'gift'), ...from('objects', 'portal-fly', 'portal-run', 'finish', 'sign'), ...from('sky', 'moon', 'cloud-1', 'cloud-2'), ...from('backgrounds', 'sky', 'aurora'),
    ...from('hazards', 'spike-small', 'spike-medium', 'spike-tall', 'spike-double', 'spike-triple', 'log', 'stump', 'candy-cane'),
    'scenery/lamp', ...seq('scenery/pine', 4), 'effects/yarn', 'effects/flake-1', 'effects/flake-2', 'effects/trail', ...seq('effects/dust', 8), ...seq('effects/burst', 8), ...seq('effects/star', 7),
  ];
  const PACKS = {
    'snowflake-summit': [
      ...from('backgrounds', 'mountains', 'hills', 'forest'), ...from('terrain', 'ground-left', 'ground-mid', 'ground-right'), ...seq('terrain/platform', 4), ...from('hazards', 'snowflake', 'peppermint'),
      ...from('scenery', 'cabin', 'cabin-trees', 'workshop', 'igloo', 'tree-1', 'tree-2', 'tree-3', 'rock'),
    ],
    'tinsel-town': [
      'hazards/barrel', ...from('backgrounds', 'sky-dusk', 'mountains-near', 'town-far', 'town-near'), ...from('sky', 'crescent', 'sleigh'),
      ...seq('town/wall', 4), ...seq('town/ornament', 4), ...from('town', 'snow-left', 'snow-mid', 'snow-right', 'chimney', 'chimney-snow', 'wreath'),
    ],
    'frosty-forest': [
      ...from('backgrounds', 'peaks', 'fairisle', 'woods'), ...from('terrain', 'green-left', 'green-mid', 'green-right'), ...from('hazards', 'snowball-giant', 'snowball-thrown'), 'effects/wind-1', 'effects/wind-2',
      ...from('scenery', 'bush-1', 'bush-2', 'bush-3', 'fence-1', 'fence-2', 'hut', 'tree-1', 'tree-2', 'tree-3'),
      ...seq('enemies/walker-walk', 7), ...seq('enemies/frosty-walk', 8), ...seq('enemies/frosty-laugh', 2), ...seq('enemies/penguin-walk', 4), ...seq('enemies/penguin-slide', 3), ...seq('enemies/snowman-idle', 2), ...seq('enemies/snowman-wind', 2),
      ...from('enemies', 'walker-stand', 'walker-dizzy', 'penguin-crouch', 'penguin-dizzy', 'snowman-throw', 'snowman-laugh', 'snowman-shock', 'bunny-sit', 'bunny-push', 'bunny-up', 'bunny-top', 'bunny-land', 'bunny-rest', 'bunny-dizzy'),
    ],
    'elf-village': [
      ...from('backgrounds', 'sky-dusk', 'village'), ...from('sky', 'crescent', 'sleigh'), ...from('terrain', 'blue-left', 'blue-mid', 'blue-right', 'plank'), ...from('hazards', 'mailbox', 'parcel', 'wreath', 'candy-cross', 'clock'),
      ...from('scenery', 'house', 'bakery', 'toyshop', 'cottage-1', 'cottage-2', 'xmas-1', 'xmas-2', 'lamps', 'postbox', 'fence-1', 'bush-2', 'bush-3'),
      ...seq('enemies/elf-walk', 8), ...seq('enemies/elf-idle', 2), ...seq('enemies/elf-wind', 2), ...seq('enemies/elf-laugh', 2), ...seq('enemies/sprout-walk', 8), ...seq('enemies/sprout-laugh', 2), ...seq('enemies/train-roll', 2), ...seq('enemies/crate-up', 2),
      ...from('enemies', 'elf-throw', 'train-dizzy', 'crate-shut', 'crate-peek', 'crate-hat', 'crate-scared'),
    ],
    'candy-cane-canyon': [
      ...from('backgrounds', 'sky-day', 'sky-dusk', 'canyon'), 'sky/crescent', ...from('terrain', 'candy-left', 'candy-mid', 'candy-right', 'stripe-left', 'stripe-mid', 'stripe-right'),
      ...from('hazards', 'wheel', 'wheel-spiked', 'cone', 'cones', 'cones-tall', 'lolly', 'lolly-pink', 'hook-cane'), ...from('objects', 'arch-fast', 'arch-slow'), ...seq('objects/gumdrop', 4),
      ...from('scenery', 'canes-1', 'canes-2', 'lolly-1', 'lolly-2', 'gumdrops-1', 'gumdrops-2', 'gingerbread', 'candy-tree'), ...seq('enemies/gumdrop-walk', 6), ...seq('enemies/runner-walk', 7), ...seq('enemies/mint-walk', 4),
      ...from('enemies', 'gumdrop-dizzy', 'mint-crouch', 'mint-laugh', 'frosted-sit', 'frosted-up', 'frosted-rest', 'frosted-dizzy'),
    ],
    'frostbite-caverns': [
      'backgrounds/ice-cave', ...from('terrain', 'cave-left', 'cave-mid', 'cave-right'), ...seq('terrain/crack', 4), ...from('hazards', 'iceball', 'icicle', 'ice-flake', 'stalagmite', 'ice-saw'), ...seq('hazards/ice-spikes', 5),
      ...from('scenery', 'glow', 'glow-lit', 'crystals-1', 'crystals-2', 'mound-1', 'mound-2', 'pillar-1', 'pillar-2', 'ruin', 'stack-1', 'stack-2', 'cave-arch', 'cave-arch-2', 'crystal-rock', 'stalagmites'), ...seq('scenery/hang', 4),
      ...from('effects', 'gust-1', 'gust-2', 'shard-1', 'shard-2'), ...seq('enemies/bat-fly', 7), ...seq('enemies/bat-dive', 7), ...seq('enemies/crystal-walk', 7), ...seq('enemies/yeti-walk', 8), ...seq('enemies/yeti-idle', 2), ...seq('enemies/yeti-wind', 2), ...seq('enemies/yeti-laugh', 2),
      ...from('enemies', 'bat-laugh', 'bat-shout', 'crystal-push', 'crystal-up', 'crystal-top', 'crystal-land', 'crystal-rest', 'crystal-sit', 'crystal-dizzy', 'yeti-throw', 'yeti-shock'),
    ],
  };

  /*
   * The reindeer you can play as. run = the drawings in the order of a real gallop. air = which drawing to show
   * up to which falling speed. All run, jump and fly drawings share one size with the head in the same place.
   */
  const AIR = [[-450, 'jump-1'], [-150, 'jump-2'], [180, 'jump-3'], [480, 'jump-4'], [1e9, 'jump-5']];
  const HEROES = {
    rudolph: { name: 'Rudolph', dir: 'stitched/rudolph/', count: { run: 8, fly: 8, crash: 8, victory: 7 }, run: [4, 8, 7, 6, 2, 3, 5], air: [[-250, 'run-4'], [260, 'run-5'], [560, 'run-7'], [1e9, 'run-8']], fly: { climb: [2], up: [7], level: [3, 4, 5], down: [6] }, dizzy: [7, 8] },
    comet:   { name: 'Comet', head: 30, tall: 66,   dir: 'stitched/comet/',   count: { run: 8, jump: 5, fly: 8, crash: 7, victory: 4 }, run: [5, 8, 3, 4, 6, 1, 2, 7], air: AIR, fly: { climb: [6], up: [6], level: [2, 3, 4, 7], down: [8, 5] } },
    prancer: { name: 'Prancer', head: 30, tall: 66, dir: 'stitched/prancer/', count: { run: 8, jump: 5, fly: 8, crash: 6, victory: 6 }, run: [6, 1, 7, 8, 2, 3, 4, 5], air: AIR, fly: { climb: [1], up: [2], level: [3, 4, 5, 6], down: [7, 8] } },
    dancer:  { name: 'Dancer', head: 30, tall: 66,  dir: 'stitched/dancer/',  count: { run: 7, jump: 5, fly: 7, crash: 5, victory: 5 }, run: [6, 3, 4, 2, 5, 1, 7], air: AIR, fly: { climb: [1], up: [1], level: [2, 3, 4, 5, 6], down: [7] } },
    cupid:   { name: 'Cupid', head: 30, tall: 66,   dir: 'stitched/cupid/',   count: { run: 8, jump: 5, fly: 10, crash: 6, victory: 6 }, run: [6, 7, 2, 3, 4, 5, 1, 8], air: AIR, fly: { climb: [6, 7], up: [8], level: [1, 2, 3, 4, 5], down: [9, 10] } },
  };
  let hero = HEROES.rudolph;
  const drawings = h => Object.entries(h.count).flatMap(([move, n]) => seq(h.dir + move, n));

  const asked = {};
  /** Load one picture, once. A missing picture is skipped, never fatal, and is tried again next time. */
  const picture = name => asked[name] = asked[name] || new Promise(res => {
    const im = new Image();
    im.onload = async () => {
      // Unpack it now: otherwise the phone does that the first time it is drawn, and the game hiccups
      if (im.decode) await Promise.race([im.decode().catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
      img[name] = im; polish(name, im); res();
    };
    im.onerror = () => { console.warn('Missing picture:', name); delete asked[name]; res(); };
    im.src = ART + name + '.webp' + VERSION;
  });
  /** Everything one level and one reindeer need. Safe to call again: pictures already here are not loaded twice. */
  function need(L, who, progress) {
    const list = [...CORE, ...(L && PACKS[L.def.id] || []), ...drawings(HEROES[who] || HEROES.rudolph)]; let done = 0;
    return Promise.all(list.map(n => picture(n).then(() => { done++; if (progress) progress(done / list.length); })));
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
  /**
   * Everything behind the player is out of focus, like the background of a photograph, so the eye goes to what matters.
   * Kept small and stretched when drawn: that IS the blur, and it is less work for a phone.
   */
  function soften(im, k) {
    if (!im) return null; let w = im.width, h = im.height, from = im;
    while (k > 1) { const s = Math.min(2, k); w = Math.max(1, Math.round(w / s)); h = Math.max(1, Math.round(h / s)); k /= s; const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(from, 0, 0, w, h); from = c; }
    return from;
  }
  /**
   * Cut out like a sticker, so it stands clear of any background: a soft shadow, then a light rim, then (dangers only) a dark edge.
   * rim: warm for dangers, gold for things that are good to touch. The player has white stitching instead (tools/build_stitches.py).
   */
  function outline(im, rim, dark = 5, light = 3) {
    if (!im) return null;
    const P = 26, w = im.width + P * 2, h = im.height + P * 2, layer = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const ring = (r, colour) => { const c = layer(), q = c.getContext('2d'); for (let a = 0; a < 20; a++) q.drawImage(im, P + Math.cos(a * Math.PI / 10) * r, P + Math.sin(a * Math.PI / 10) * r); q.globalCompositeOperation = 'source-in'; q.fillStyle = colour; q.fillRect(0, 0, w, h); return c; };
    const c = layer(), g = c.getContext('2d'); g.shadowColor = 'rgba(14,4,34,.85)'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.drawImage(ring(dark + light, rim || '#ffd9a8'), 0, 0);
    g.shadowColor = 'transparent'; if (dark) g.drawImage(ring(dark, '#2a0714'), 0, 0); g.drawImage(im, P, P);
    return { c, kx: P / im.width, ky: P / im.height };
  }
  /** Reindeer pictures come with PAD pixels of stitched border on every side already: only the shadow is added here. */
  const PAD = 26;
  function shadow(im) {
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d');
    g.shadowColor = 'rgba(14,4,34,.8)'; g.shadowBlur = 12; g.shadowOffsetY = 5; g.drawImage(im, 0, 0); return { c, kx: PAD / (im.width - PAD * 2), ky: PAD / (im.height - PAD * 2) };
  }
  /** Draw a picture with its rim and shadow. */
  const bold = (n, x, y, w, h) => { const e = edge[n]; if (e) g.drawImage(e.c, x - w * e.kx, y - h * e.ky, w * (1 + 2 * e.kx), h * (1 + 2 * e.ky)); };
  const edge = {};

  /** Brick chimney of any height: knitted bricks, a wreath, and a cap of snow. Drawn at 2x. */
  function chimney(w, h, wreath) {
    const b = img['town/chimney'], sn = img['town/chimney-snow']; if (!b || !sn) return null;
    const c = document.createElement('canvas'), over = w * .13, sw = (w + over * 2) * 2, sh = sw * sn.height / sn.width, top = sh * .52;
    c.width = sw; c.height = h * 2 + top; const g = c.getContext('2d'), bh = w * 2 * b.height / b.width;
    for (let y = top; y < c.height; y += bh) g.drawImage(b, over * 2, y, w * 2, bh);
    const sd = g.createLinearGradient(over * 2, 0, over * 2 + w * 2, 0); sd.addColorStop(0, 'rgba(20,4,30,.35)'); sd.addColorStop(.3, 'rgba(20,4,30,0)'); sd.addColorStop(.75, 'rgba(20,4,30,0)'); sd.addColorStop(1, 'rgba(20,4,30,.45)');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = sd; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over';
    if (wreath && h > 90 && img['town/wreath']) g.drawImage(img['town/wreath'], c.width / 2 - 56, top + 66, 112, 108);
    g.drawImage(sn, 0, 0, sw, sh); c.over = over; c.top = top / 2; return c;
  }

  // Christmas lights: one unlit and one glowing picture per colour
  const BULBS = ['#ff4b4b', '#ffd24a', '#4fd97a', '#58a8ff', '#ff7ad1'], bulbs = [];
  function bulb(colour, lit) {
    const c = document.createElement('canvas'); c.width = c.height = 80; const g = c.getContext('2d');
    if (lit) { const gl = g.createRadialGradient(40, 42, 4, 40, 42, 38); gl.addColorStop(0, colour); gl.addColorStop(.35, colour + '88'); gl.addColorStop(1, colour + '00'); g.fillStyle = gl; g.fillRect(0, 0, 80, 80); }
    g.fillStyle = '#1d5a36'; g.fillRect(35, 24, 10, 9);
    g.fillStyle = colour; g.beginPath(); g.ellipse(40, 44, 8.5, 12.5, 0, 0, 7); g.fill();
    g.fillStyle = lit ? 'rgba(255,255,255,.85)' : 'rgba(10,6,40,.42)'; g.beginPath(); lit ? g.ellipse(38, 41, 4, 6, 0, 0, 7) : g.ellipse(40, 44, 8.5, 12.5, 0, 0, 7); g.fill();
    return c;
  }
  /** Bulb number i on a string: neighbours take turns, lighting up on the beat and fading. */
  function light(i, x, y, beat, size) {
    const b = bulbs[((i % 5) + 5) % 5]; if (!b) return; const s = size || 40, f = beat - Math.floor(beat), mine = ((i + Math.floor(beat)) % 2 + 2) % 2 === 0;
    const on = reduced ? .7 : mine ? 1 - f * .55 : .12 + f * .1;
    g.drawImage(b[0], x - s / 2, y - s * .3, s, s); g.globalAlpha = on; g.drawImage(b[1], x - s / 2, y - s * .3, s, s); g.globalAlpha = 1;
  }
  /** A drooping string of lights from one point to another. */
  function lights(x0, y0, x1, y1, sag, n, first, beat, size) {
    g.strokeStyle = '#174e32'; g.lineWidth = size ? 2.4 : 3.2; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); g.stroke();
    for (let i = 0; i < n; i++) { const k = (i + .5) / n, x = x0 + (x1 - x0) * k; if (x < -30 || x > W + 30) continue; light(first + i, x, y0 + (y1 - y0) * k + sag * 4 * k * (1 - k) + 2, beat, size); }
  }

  /** Work out once per level where things stand, and build its tall chimneys. Call after its pictures are loaded. */
  function ready(L, who) {
    hero = HEROES[who] || HEROES.rudolph; mix = {};
    const top = x => Math.min(C.GROUND, ...L.platforms.filter(p => (p.roof || p.hill || p.ledge || p.ice) && p.x0 <= x && p.x1 >= x).map(p => p.y));
    for (const p of L.portals) p.base = top(p.x);
    L.signs = L.checkpoints.map(top);
    L.skins = L.ground.map(([a]) => SCENES[sceneAt(L, Math.max(0, a / C.BEAT_PX))].ground);
    let k = 0;
    for (const h of L.hazards) {
      if (h.t.startsWith('ornament')) h.pic = 'town/ornament-' + (1 + k++ % 4);
      else if (h.t === 'pine') h.pic = 'scenery/pine-' + [1, 3, 4][k++ % 3];
      else if (h.t === 'stack' && !h.pic) { const c = chimney(h.w - 16, h.h - 14, true); h.art = c; h.pic = 'stack' + h.x; edge[h.pic] = outline(c); }
    }
    for (const m of L.enemies) m.balls = L.enemies.filter(e => e.by === m);
    if (img['town/chimney'] && !edge['hazards/chimney']) edge['hazards/chimney'] = outline(chimney(46, 52, false));
    if (!bulbs.length) BULBS.forEach((c, i) => { bulbs[i] = [bulb(c, false), bulb(c, true)]; });
    // Draw every picture once, tiny, behind the loading screen. A phone is slow the first time it draws one, and this way nobody sees it.
    for (const im of [...Object.values(img), ...Object.values(far), ...Object.values(edge).map(e => e && e.c)]) if (im && !warm.has(im)) { warm.add(im); g.drawImage(im, 0, 0, 2, 2); }
  }
  const warm = new Set(), far = {}, NAVY = '#101f4d';
  const TINT = {
    mountains: ['#14245a', .34, true], hills: ['#16306b', .42], forest: [NAVY, .40], 'mountains-near': ['#3a1c5e', .40], 'town-far': ['#2a1a56', .22], 'town-near': ['#1c1448', .34],
    peaks: ['#14245a', .30, true], fairisle: ['#16306b', .36], woods: [NAVY, .46], village: ['#1a1450', .50], canyon: ['#6a55b4', .40], 'ice-cave': ['#17104a', .46],
  };
  /** Get a freshly loaded picture ready for its job: scenery gets darker, dangers get their edge. */
  function polish(name, im) {
    const [dir, n] = name.split('/');
    if (dir === 'scenery' && /^(canes|lolly|gumdrops|ginger|candy)/.test(n)) far[name] = tint(im, '#54429c', .42);          // candy country: hazy violet, so red and white things in front stand out
    else if (dir === 'scenery' && /^(glow|crystal|mound|pillar|ruin|stack|cave|stalag|hang)/.test(n)) far[name] = tint(im, '#1d1458', n === 'glow-lit' ? .25 : .56);      // deep in the cave: dark violet, so bright ice in front stands out
    else if (dir === 'scenery') far[name] = tint(im, NAVY, /^(house|bakery|toyshop|cottage)/.test(n) ? .40 : /cabin|work|lamp|hut/.test(n) ? .22 : .42);
    if (dir === 'scenery') far[name] = soften(far[name], 3.2);
    if (dir === 'backgrounds') far[n] = soften(TINT[n] ? tint(im, ...TINT[n]) : im, /^(sky|aurora)/.test(n) ? 1.8 : 4);
    if (dir === 'hazards' || dir === 'enemies' || /^town.orn|^scenery.pine/.test(name)) edge[name] = /bat-|ice|crystal-|stalag/.test(n) ? outline(im, '#ffc58c', 5, 5) : outline(im);          // ice in front of ice: the warm rim is a little wider there
    if (/^objects.gumdrop/.test(name)) edge[name] = outline(im, '#ffe27a');               // gold rim = good to touch
    if (dir === 'stitched') edge[name] = shadow(im);
    if (dir === 'items') edge[name] = outline(im, '#4a1440', 0, 4);
  }

  // Repeatable randomness: the scenery is the same on every attempt
  const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  const NIGHT = { sky: 1, moon: 1, clouds: 1, mountains: 1, hills: 1 }, DUSK = { dusk: 1, crescent: 1, near: 1, townFar: 1 }, FROST = { sky: 1, moon: 1, peaks: 1, ground: 'green' }, EVE = { dusk: 1, crescent: 1, village: 1, ground: 'blue' }, CANDY = { canyon: 1, ground: 'candy' }, CAVE = { cave: 1, ground: 'cave' };
  const SCENES = {
    forest:    { ...NIGHT, forest: 1, props: ['pine-1', 'pine-2', 'pine-3', 'pine-4', 'rock', 'pine-1'] },
    mountains: { ...NIGHT, aurora: .25, props: ['pine-4', 'rock', 'igloo', 'pine-2', 'rock'] },
    village:   { ...NIGHT, aurora: .1, props: ['cabin', 'tree-1', 'workshop', 'lamp', 'tree-2', 'cabin-trees', 'tree-3', 'lamp'] },
    aurora:    { ...NIGHT, aurora: 1, props: ['pine-1', 'pine-4'] },
    canyon:    { ...NIGHT, aurora: .8, props: ['rock', 'igloo', 'rock'] },
    finale:    { ...NIGHT, aurora: .6, props: ['tree-1', 'tree-2', 'lamp', 'tree-3', 'cabin'] },
    // Level 2. ground: what you run on (a row of houses, the green sweater). Left out = the red sweater
    street:    { ...DUSK, townNear: 1, lamps: 1, props: [] },
    rooftops:  { ...DUSK, ground: 'houses', props: [] },
    townsky:   { sky: 1, moon: 1, clouds: .7, near: 1, townFar: 1, sleigh: 1, ground: 'houses', props: [] },
    square:    { sky: 1, moon: 1, aurora: .55, near: 1, townFar: 1, townNear: 1, lamps: 1, props: [] },
    // Level 4
    market:    { ...EVE, props: ['house', 'xmas-2', 'bakery', 'lamps', 'cottage-1', 'xmas-1', 'toyshop', 'postbox'] },
    station:   { ...EVE, clouds: .8, props: ['cottage-2', 'fence-1', 'lamps', 'cottage-1', 'xmas-2', 'bush-3', 'fence-1', 'postbox'] },
    toyshop:   { ...EVE, dusk: 0, crescent: 0, sky: 1, moon: 1, props: ['toyshop', 'xmas-1', 'lamps', 'bakery', 'xmas-2', 'house'] },
    steeples:  { ...EVE, dusk: 0, crescent: 0, sky: 1, aurora: .8, sleigh: 1, props: [] },
    party:     { ...EVE, dusk: 0, crescent: 0, sky: 1, moon: 1, aurora: .4, lamps: 1, props: ['toyshop', 'xmas-1', 'house', 'xmas-2', 'bakery', 'xmas-1', 'cottage-2'] },
    // Level 5: one candy day, from morning to night. late = how dark it has become
    gumhills:  { ...CANDY, day: 1, clouds: 1, props: ['gumdrops-1', 'lolly-1', 'candy-tree', 'canes-1', 'gumdrops-2', 'lolly-2', 'gingerbread'] },
    striped:   { ...CANDY, day: 1, clouds: 1, props: ['canes-1', 'gumdrops-2', 'canes-2'] },
    sugarsky:  { ...CANDY, dusk: 1, crescent: 1, late: .35, props: ['lolly-2', 'lolly-1'] },
    sweetnight: { ...CANDY, sky: 1, moon: 1, aurora: .7, late: .62, lamps: 1, props: ['gingerbread', 'canes-2', 'candy-tree', 'lolly-1', 'gumdrops-1', 'gingerbread', 'canes-1'] },
    // Level 6, all inside the mountain. violet and aqua = the colour of the light, hang = rocks on the ceiling
    icecave:   { ...CAVE, hang: 1, props: ['crystals-1', 'mound-1', 'stalagmites', 'glow', 'stack-1', 'cave-arch-2', 'mound-2'] },
    grotto:    { ...CAVE, violet: 1, hang: 1, props: ['glow', 'crystals-2', 'crystal-rock', 'glow', 'crystals-1', 'stalagmites'] },
    windcave:  { ...CAVE, aqua: 1, wind: 1, hang: 1, props: [] },
    icehall:   { ...CAVE, aqua: .5, props: ['pillar-1', 'glow', 'pillar-2', 'ruin', 'pillar-1', 'cave-arch'] },
    yetiden:   { ...CAVE, violet: 1, hang: 1, props: ['cave-arch', 'stack-2', 'glow', 'stalagmites', 'crystal-rock', 'ruin'] },
    // Level 3
    woods:      { ...FROST, woods: 1, aurora: .35, props: ['bush-1', 'fence-2', 'bush-2', 'bush-3', 'fence-1'] },
    frosthills: { ...FROST, fair: 1, clouds: 1, props: ['bush-2', 'pine-3', 'fence-1', 'pine-4', 'bush-1'] },
    snowmen:    { ...FROST, woods: 1, aurora: .8, props: ['hut', 'bush-3', 'fence-1', 'bush-1', 'hut', 'fence-2'] },
    treetops:   { ...FROST, fair: 1, aurora: 1, wind: 1, props: [] },
    grove:      { ...FROST, fair: 1, aurora: .7, lamps: 1, props: ['tree-1', 'bush-1', 'tree-2', 'hut', 'tree-3', 'bush-3'] },
  };
  const SIZE = { glow: 150, 'crystals-1': 180, 'crystals-2': 165, 'mound-1': 100, 'mound-2': 80, 'pillar-1': 190, 'pillar-2': 190, ruin: 130, 'stack-1': 140, 'stack-2': 180, 'cave-arch': 215, 'cave-arch-2': 190, 'crystal-rock': 150, stalagmites: 150, cabin: 120, 'cabin-trees': 108, workshop: 112, igloo: 78, lamp: 112, snowman: 80, gifts: 52, 'tree-1': 190, 'tree-2': 180, 'tree-3': 186, 'pine-1': 190, 'pine-2': 160, 'pine-3': 165, 'pine-4': 150, rock: 58, 'bush-1': 58, 'bush-2': 60, 'bush-3': 62, 'fence-1': 70, 'fence-2': 66, hut: 112, house: 196, bakery: 188, toyshop: 204, 'cottage-1': 150, 'cottage-2': 150, 'xmas-1': 176, 'xmas-2': 128, lamps: 136, postbox: 70, 'canes-1': 190, 'canes-2': 190, 'lolly-1': 165, 'lolly-2': 160, 'gumdrops-1': 92, 'gumdrops-2': 72, gingerbread: 165, 'candy-tree': 165 };

  let cv, g, W = 960, scale = 1, reduced = false;
  let parts = [], flakes = [], shake = 0, mix = {}, crashAt = 0, foe = -1, now = 0, padHit = {};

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
    if (ev.e === 'jump' && ev.air) for (let i = 0; i < 6; i++) spark({ pic: 'items/star', n: 1, x: s.x, y: s.y - 10, vx: Math.cos(i / 6 * 6.28) * 150, vy: Math.sin(i / 6 * 6.28) * 110, size: 20, life: .35 });      // second jump after a bonk
    if (ev.e === 'jump') spark({ seq: 'dust', n: 8, x: s.x - 20, y: s.y - 12, size: 46, life: .38 });
    if (ev.e === 'land') spark({ seq: 'dust', n: 8, x: s.x - 6, y: s.y - 12, size: ev.hard ? 62 : 44, life: .36 });
    if (ev.e === 'star' || ev.e === 'gift') {
      spark({ seq: 'star', n: 7, x: ev.x, y: ev.y, size: ev.e === 'gift' ? 120 : 54, life: .34, alpha: .8 });
      if (ev.e === 'gift') for (let i = 0; i < 14; i++) spark({ im: 'items/star', x: ev.x, y: ev.y, vx: (rnd(i) - .5) * 520, vy: -rnd(i + 5) * 420, g: 900, size: 20, life: .9, vr: 6 });
    }
    if (ev.e === 'bounce') { padHit[ev.i] = now; spark({ seq: 'star', n: 7, x: ev.x, y: ev.y - 40, size: 96, life: .34, alpha: .9 }); }
    if (ev.e === 'bonk') {
      spark({ seq: 'dust', n: 8, x: ev.x - 34, y: ev.y + 34, size: 50, life: .3 }); spark({ seq: 'dust', n: 8, x: ev.x + 34, y: ev.y + 34, size: 50, life: .3 });      // no big bang: it would hide the squashed face
      for (let i = 0; i < 6; i++) spark({ im: 'items/star', x: ev.x, y: ev.y, vx: Math.cos(i * 1.05) * 260 + 160, vy: Math.sin(i * 1.05) * 200 - 120, g: 700, size: 18, life: .6, vr: 6 });
    }
    if (ev.e === 'speed') for (let i = 0; i < 14; i++) spark({ im: i % 2 ? 'items/star' : 'effects/yarn', x: s.x, y: s.y - 50, vx: Math.cos(i * .45) * 320 + 260, vy: Math.sin(i * .45) * 320, size: 22, life: .6, vr: 5 });
    if (ev.e === 'portal') for (let i = 0; i < 16; i++) spark({ im: i % 2 ? 'effects/flake-1' : 'effects/flake-2', x: s.x, y: s.y - 50, vx: Math.cos(i * .39) * 300 + 160, vy: Math.sin(i * .39) * 300, size: 24, life: .6, vr: 5 });
    if (ev.e === 'crash') {
      crashAt = now; foe = ev.enemy === undefined ? -1 : ev.enemy; shake = reduced ? 0 : 1;
      spark({ seq: 'burst', n: 8, x: s.x + 34, y: s.y - 46, size: 190, life: .5 });
      for (let i = 0; i < 12; i++) spark({ im: i % 3 ? 'effects/yarn' : 'effects/flake-2', x: s.x, y: s.y - 46, vx: (rnd(i + 3) - .35) * 620, vy: -120 - rnd(i + 9) * 460, g: 1300, size: 34, life: 1.1, vr: 9 * (rnd(i) - .5) });
    }
    if (ev.e === 'win') for (let i = 0; i < 40; i++) spark({ im: ['items/star', 'effects/flake-1', 'items/gift', 'effects/yarn'][i % 4], x: s.x + (rnd(i) - .4) * 500, y: G - 360 - rnd(i + 4) * 160, vx: (rnd(i + 7) - .5) * 160, vy: rnd(i + 8) * 120, g: 260, size: 30, life: 2.4, vr: 5 });
  }

  function sceneAt(L, b) { let cur = L.def.scenes[0]; for (const s of L.def.scenes) if (b >= s.b) cur = s; return cur.name; }

  const LAYERS = ['sky', 'dusk', 'day', 'canyon', 'cave', 'violet', 'aqua', 'hang', 'late', 'aurora', 'moon', 'crescent', 'clouds', 'sleigh', 'mountains', 'near', 'peaks', 'forest', 'hills', 'village', 'townFar', 'fair', 'woods', 'townNear', 'lamps', 'wind'];
  function background(L, cam, time, dt, beat) {
    const b = (cam + W * .5) / C.BEAT_PX, sc = SCENES[sceneAt(L, b)];
    for (const k of LAYERS) { const want = sc[k] || 0; mix[k] = mix[k] === undefined ? want : Math.abs(want - mix[k]) < .01 ? want : mix[k] + (want - mix[k]) * Math.min(1, dt * 1.6); }
    const fade = (k, draw) => { if (mix[k] > .02) { g.globalAlpha = mix[k]; draw(); g.globalAlpha = 1; } };
    g.fillStyle = '#0d2350'; g.fillRect(0, 0, W, H);
    if (mix.dusk < .98 && mix.cave < .98) strip(far.sky, .02, cam, 0, 340);
    fade('dusk', () => strip(far['sky-dusk'], .02, cam, 0, 400));
    fade('day', () => strip(far['sky-day'], .02, cam, 0, 400));
    fade('aurora', () => strip(far.aurora, .035, cam + time * 60, 0, 300));
    g.globalAlpha = mix.moon * (1 - mix.aurora * .85); put(img['sky/moon'], W * .78, 44, 84, 84); g.globalAlpha = 1;
    fade('crescent', () => put(img['sky/crescent'], W * .8, 62, 66, 79));
    if (mix.clouds > .02) for (let i = 0; i < 4; i++) {
      const c = img['sky/cloud-' + (1 + i % 2)]; if (!c) continue;
      const w = 130 + i * 18, span = W + 320, x = ((i * 390 + 80 - cam * (.05 + i * .012)) % span + span) % span - 170;
      g.globalAlpha = .62 * mix.clouds; put(c, x, 66 + (i * 53) % 110, w, w * c.height / c.width); g.globalAlpha = 1;
    }
    // Santa crosses the sky while you fly over the town
    fade('sleigh', () => { const span = W + 500, x = (cam * .09 + time * 26) % span - 220; put(img['sky/sleigh'], x, 112 + Math.sin(time * 1.4) * 9, 96, 72); });
    fade('mountains', () => strip(far.mountains, .12, cam, G - 218, 222));
    fade('near', () => strip(far['mountains-near'], .12, cam, G - 236, 250));
    fade('peaks', () => strip(far.peaks, .1, cam, G - 226, 240));
    fade('forest', () => strip(far.forest, .24, cam, G - 150, 160));
    fade('hills', () => strip(far.hills, .3, cam, G - 88, 124));
    fade('townFar', () => strip(far['town-far'], .22, cam, G - 172, 203));
    fade('village', () => strip(far.village, .2, cam, G - 238, 251));
    fade('canyon', () => strip(far.canyon, .2, cam, G - 252, 266));
    fade('fair', () => strip(far.fairisle, .22, cam, G - 184, 206));
    fade('woods', () => strip(far.woods, .36, cam, G - 196, 218));
    fade('cave', () => strip(far['ice-cave'], .18, cam, 20, G));
    if (mix.hang > .02) {                                                // rocks and icicles far up on the ceiling, a little nearer than the cave wall
      const gap = 260, left = cam * .34; g.globalAlpha = mix.hang;
      for (let i = Math.floor((left - 300) / gap); i * gap < left + W + 300; i++) { const im = far['scenery/hang-' + (1 + Math.floor(rnd(i + 70) * 4))]; if (!im) continue; const h = 120 + rnd(i + 5) * 60, w = h * im.width / im.height; put(im, i * gap - left - w / 2 + rnd(i + 8) * 60, 34, w, h); }
      g.globalAlpha = 1;
    }
    for (const [k, colour] of [['violet', 'rgba(74,22,132,.34)'], ['aqua', 'rgba(6,58,104,.40)']]) fade(k, () => { g.fillStyle = colour; g.fillRect(0, 0, W, G + 20); });
    const deep = g.createLinearGradient(0, G - 12, 0, G + 40); deep.addColorStop(0, 'rgba(9,20,52,0)'); deep.addColorStop(1, '#091434'); g.fillStyle = deep; g.fillRect(0, G - 12, W, H);
    if (mix.canyon > .02) { const syrup = g.createLinearGradient(0, G - 12, 0, G + 50); syrup.addColorStop(0, 'rgba(74,12,62,0)'); syrup.addColorStop(1, '#3d0a36'); fade('canyon', () => { g.fillStyle = syrup; g.fillRect(0, G - 12, W, H); }); }
    if (mix.cave > .02) { const lake = g.createLinearGradient(0, G - 12, 0, H); lake.addColorStop(0, 'rgba(8,40,96,0)'); lake.addColorStop(.35, '#0a3f86'); lake.addColorStop(1, '#04163f'); fade('cave', () => { g.fillStyle = lake; g.fillRect(0, G - 12, W, H); }); }
    fade('townNear', () => strip(far['town-near'], .42, cam, G - 142, 150));
    if (mix.lamps > .02) {                                              // lamp posts joined by strings of lights
      const P = .55, step = 300, left = cam * P, lamp = far['scenery/lamp']; g.globalAlpha = mix.lamps;
      for (let i = Math.floor((left - 60) / step) - 1; i * step < left + W + 60; i++) {
        const x = i * step - left; if (mix.lamps > .5) lights(x, G - 118, x + step, G - 118, 16, 9, i * 9, beat, 30);
        g.globalAlpha = mix.lamps; if (lamp) put(lamp, x - 28, G + 6 - 126, 126 * lamp.width / lamp.height, 126);
      }
      g.globalAlpha = 1;
    }
    if (mix.wind > .02) for (let i = 0; i < 4; i++) {                   // gusts blowing past high above the trees
      const im = img[(mix.cave > .5 ? 'effects/gust-' : 'effects/wind-') + (1 + i % 2)], span = W + 460, x = span - (cam * .3 + time * (150 + i * 35) + i * 370) % span - 230; if (!im) continue;
      g.globalAlpha = mix.wind * .4; g.save(); g.translate(x, 110 + (i * 83) % 250); g.scale(-1, 1); put(im, -85, -36, 170, 170 * im.height / im.width); g.restore(); g.globalAlpha = 1;
    }
    // Trees and houses, half speed
    const P = .5, gap = 205, left = cam * P;
    for (let i = Math.floor((left - 220) / gap); i * gap < left + W + 220; i++) {
      const worldB = (i * gap / P + W * .3) / C.BEAT_PX; if (worldB < 0) continue;
      const list = SCENES[sceneAt(L, worldB)].props; if (!list.length) continue;
      const n = list[mix.cave > .5 ? i % list.length : Math.floor(rnd(i) * list.length)], im = far['scenery/' + n];
      if (!im) continue;
      const h = SIZE[n] * (.88 + rnd(i + 50) * .24), w = h * im.width / im.height;
      const x = i * gap + (rnd(i + 20) - .5) * 80 - left - w / 2; put(im, x, G + 8 - h, w, h);
      const lit = n === 'glow' && far['scenery/glow-lit']; if (lit) { g.globalAlpha = reduced ? .3 : .6 * Math.pow(1 - (beat / 2 - Math.floor(beat / 2)), 1.5); put(lit, x, G + 8 - h, w, h); g.globalAlpha = 1; }      // crystals light up with the music
    }
    const veil = g.createLinearGradient(0, G - 330, 0, G); veil.addColorStop(0, 'rgba(18,12,62,0)'); veil.addColorStop(.45, 'rgba(18,12,62,.22)'); veil.addColorStop(1, 'rgba(18,12,62,.34)'); g.fillStyle = veil; g.fillRect(0, G - 330, W, 340);      // quieter scenery where the action is
    if (mix.late > .02) { g.globalAlpha = mix.late * .62; g.fillStyle = '#1b0f45'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }          // evening falls over everything behind the player
  }

  /** The front of a house or terrace from x0 to x1, its snowy roof at y, with lights along the gutter. */
  const wallAt = (c, sx, sw, x, y, h) => { const im = img['town/wall-' + c]; if (im && sw > 0) g.drawImage(im, sx * 2, 0, sw * 2, Math.min(im.height, h * 2), x, y, sw + .6, Math.min(im.height / 2, h)); };
  function house(x0, x1, y, colour, beat, worldX) {
    const h = H - y + 8, n = Math.floor((x1 - x0) / 160 + .001), side = (x1 - x0 - n * 160) / 2;
    if (colour) { wallAt(colour, 160 - side, side, x0, y, h); wallAt(colour, 0, side, x1 - side, y, h); }
    for (let i = 0; i < n; i++) {
      const x = x0 + side + i * 160; if (x > W || x < -160) continue;
      const c = colour || 1 + Math.floor(i / 3) % 4; wallAt(c, 0, 160, x, y, h);
      if (!colour && i % 3 === 0) { g.fillStyle = 'rgba(12,6,34,.5)'; g.fillRect(x, y, 5, h); }
    }
    if (colour) { g.fillStyle = 'rgba(12,6,34,.38)'; g.fillRect(x0, y, 7, h); g.fillRect(x1 - 7, y, 7, h); }
    const l = img['town/snow-left'], m = img['town/snow-mid'], rr = img['town/snow-right']; if (!l || !m || !rr) return;
    const cap = l.width / 2, w = m.width / 2, sh = l.height / 2, a = Math.max(x0 + cap - 24, -w), b = Math.min(x1 - cap + 24, W + 60);
    const from = Math.floor((Math.max(-40, x0) - x0) / 40);
    for (let i = Math.max(0, from); x0 + 20 + i * 40 < Math.min(x1 - 8, W + 40); i++) light(i + Math.round(worldX / 40), x0 + 20 + i * 40, y + 28 + (i % 2) * 4, beat, 36);
    if (b > a) { g.save(); g.beginPath(); g.rect(a, y - 40, b - a, 100); g.clip(); let x = x0 + cap - 24; x += Math.floor((a - x) / w) * w; for (; x < b; x += w) g.drawImage(m, x, y - 19, w + .6, sh); g.restore(); }
    if (x0 > -120) put(l, x0 - 6, y - 19, cap, sh); if (x1 < W + 120) put(rr, x1 + 6 - cap, y - 19, cap, sh);
  }

  /** A piece of sweater ground. deep: keep knitting downwards, for hills that stand taller than the pattern. */
  function slab(x0, x1, y, flip, skin, deep) {
    const name = 'terrain/' + (skin || 'ground'), mid = img[name + '-mid'], l = img[name + '-left'], r = img[name + '-right']; if (!mid) return;
    const w = mid.width / 2, cap = l ? l.width / 2 : 0, a = Math.max(x0 + cap - 24, -w), b = Math.min(x1 - cap + 24, W + 60);
    g.save(); if (flip) { g.translate(0, y); g.scale(1, -1); g.translate(0, -y); }
    for (const [from, to] of deep ? [[112, y + 37 + 72], [0, y - 19]] : [[0, y - 19]]) {
      const tall = mid.height - from, row = (im, x, w) => g.drawImage(im, 0, from, im.width, tall, x, to, w, tall / 2);
      if (b > a) {
        g.save(); g.beginPath(); g.rect(a, y - 40, b - a, 260); g.clip();
        let x = x0 + cap - 24; x += Math.floor((a - x) / w) * w;
        for (; x < b; x += w) row(mid, x, w + .6);
        g.restore();
      }
      if (l && x0 > -30 - cap) row(l, x0 - 6, cap);
      if (r && x1 < W + 30 + cap) row(r, x1 + 6 - cap, cap);
    }
    g.restore();
  }

  /** The drawing for an enemy that has just been landed on, and the one for an enemy that has just stopped the player. */
  const FLAT = { walker: 'dizzy', bunny: 'dizzy', penguin: 'dizzy', train: 'dizzy', gumdrop: 'dizzy', frosted: 'dizzy', crystal: 'dizzy', hopper: 'dizzy', bat: 'shout', yeti: 'shock', bigfoot: 'shock', snowman: 'shock', crate: 'scared', mint: 'laugh' };
  const GLAD = { walker: 'dizzy', bunny: 'dizzy', penguin: 'dizzy', train: 'dizzy', gumdrop: 'dizzy', frosted: 'dizzy', crystal: 'dizzy', hopper: 'dizzy', bat: 'laugh', snowman: 'laugh', crate: 'up-2', mint: 'laugh', runner: 'walk-4' };
  const LOOK = { thrower: 'elf', hopper: 'crystal', bigfoot: 'yeti' }, look = m => `enemies/${LOOK[m.t] || m.t}-`;      // enemies that share their drawings with another one
  const BALL = { ball: 'snowball-thrown' };
  const STEPS = { walker: 7, runner: 7, gumdrop: 6, crystal: 7 }, HOP = { push: 'sit', up: 'up', top: 'up', land: 'rest', rest: 'rest', sit: 'sit' };          // walking drawings (the rest have 8), and the frosted gumdrop's three poses

  /** Landed on: squashed flat for a moment, then he tumbles off the screen. */
  function flattened(m, t, cam) {
    const at = Sim.enemyAt(m, m.bonkedAt), x = at.x - cam, name = look(m) + (FLAT[m.t] || 'walk-1'); if (x < -200 || t > 1.6) return;
    const squash = t < .2, k = Math.max(0, t - .2), y = at.y + 5 - 330 * k + 1150 * k * k; if (y > H + 160) return;
    g.save(); g.translate(x + k * 130, y); if (!squash) { g.translate(0, -m.h * .3); g.rotate(k * 7); g.translate(0, m.h * .3); }
    const sy = squash ? .38 : Math.min(.85, .38 + k * 3); g.scale(1.45 - sy * .45, sy); bold(name, -m.w / 2, -m.h, m.w, m.h); g.restore();
    if (t < .5) for (let i = 0; i < 3; i++) { const a = t * 14 + i * 2.1, z = 16; put(img['items/star'], x + k * 130 + Math.cos(a) * 34 - z / 2, y - m.h * .55 + Math.sin(a) * 8 - z / 2, z, z); }
  }

  /** Draw one enemy. Where it is comes from the rules (Sim.enemyAt); here we only choose the drawing that fits. */
  function enemy(L, i, s, p, cam, time) {
    const m = L.enemies[i]; if (s.bonked.has(i)) { m.bonkedAt = s.bonked.get(i); return flattened(m, (p - m.bonkedAt) / C.SPEED, cam); }
    const at = Sim.enemyAt(m, p); if (!at) return;
    const x = at.x - cam; if (x < -150 || x > W + 150) return;
    if (m.move === 'swing') {                                           // on its rope, up into the sky
      const top = at.y - m.h + 8; g.strokeStyle = '#2a0714'; g.lineWidth = 7; g.beginPath(); g.moveTo(m.x - cam, -20); g.lineTo(x, top); g.stroke(); g.strokeStyle = '#e0a63c'; g.lineWidth = 4; g.setLineDash([8, 3]); g.stroke(); g.setLineDash([]);
      g.save(); g.translate(x, top); g.rotate(at.tilt * .3); bold(m.t === 'hangcane' ? 'hazards/hook-cane' : 'hazards/wreath', -m.w / 2, -6, m.w, m.h); g.restore(); return;
    }
    if (m.move === 'ball') {
      g.save(); g.translate(x, at.y - m.up); g.rotate(-at.step * 11); bold('hazards/' + (BALL[m.t] || m.t), -m.w / 2, -m.h / 2, m.w, m.h); g.restore(); return;
    }
    const hit = s.dead && (i === foe || (L.enemies[foe] && L.enemies[foe].by === m)), beat = p / C.BEAT_PX;
    let pose, w = m.w, h = m.h, tilt = 0, bounce = 0, smoke = 0, dir = at.dir;
    if (m.move === 'walk') {
      const n = STEPS[m.t] || 8, gone = at.step * 4 * m.range / m.every * (n === 8 ? .8 : 1), turning = Math.abs(at.x - m.x) > m.range * .94;
      pose = turning && m.t === 'walker' ? 'stand' : 'walk-' + (1 + Math.floor(gone / 11) % n);
    } else if (m.move === 'pop') pose = at.pose === 'up' ? 'up-' + (1 + Math.floor(beat * 2) % 2) : at.pose;
    else if (m.t === 'train') { pose = 'roll-' + (1 + Math.floor(time * 8) % 2); bounce = Math.abs(Math.sin(time * 13)) * 2.5; smoke = at.pose === 'slide' ? 1 : .5; }
    else if (m.move === 'slide') {
      pose = at.pose === 'walk' ? 'walk-' + (Math.floor(beat * 2) % 2 ? 1 : 3) : at.pose === 'crouch' ? 'crouch' : 'slide-' + (1 + Math.floor(at.step / 42) % 3);
      if (at.pose === 'slide' && !s.dead) { const d = img['effects/dust-' + (2 + Math.floor(time * 14) % 5)]; if (d) { g.globalAlpha = .8; put(d, x + 26, at.y - 34, 52, 52 * d.height / d.width); g.globalAlpha = 1; } }
      if (m.t === 'mint' && at.pose === 'slide' && !hit) {              // the peppermint tucks in its feet and rolls
        g.save(); g.translate(x, at.y + 4 - m.h * .46); g.rotate(-at.step / (m.h * .46)); bold('hazards/wheel', -m.h * .46, -m.h * .46, m.h * .92, m.h * .92); g.restore(); return;
      }
    } else if (m.move === 'swoop') {                                    // flaps while he is high up, stretches out to dive, and screams just before you meet
      const near = Math.abs(at.k); pose = near > .8 ? 'fly-' + (1 + Math.floor(time * 14) % 7) : at.k > -.3 && at.k < -.1 ? 'shout' : 'dive-' + (1 + Math.floor(time * 12) % 7); tilt = at.k * -.35;
    } else if (m.move === 'hop') pose = at.pose === 'air' ? (at.k < .12 ? 'push' : at.k < .36 ? 'up' : at.k < .68 ? 'top' : 'land') : at.k < .2 ? 'rest' : at.k > .78 ? 'push' : 'sit';
    else {
      pose = 'idle-' + (1 + Math.floor(beat) % 2);
      for (const b of m.balls || []) { const d = p - (b.x - (b.from - b.x) / b.speed); if (d > -200 && d < 120) pose = d < -90 ? 'wind-1' : d < 0 ? 'wind-2' : 'throw'; }
      if (p > m.x - 70) pose = m.t === 'thrower' ? 'idle-2' : 'shock';
    }
    if (hit) {                                                          // snowmen find it funny, small animals see stars
      const jolly = GLAD[m.t] !== 'dizzy'; smoke = 0; pose = GLAD[m.t] || 'laugh-' + (1 + Math.floor(time * 7) % 2); dir = -1;
      if (jolly && m.move !== 'swoop') bounce = Math.abs(Math.sin(time * 11)) * 5; if (m.t === 'frosty') { w = 120; h = 100; }
    }
    if (m.t === 'frosted' && HOP[pose]) pose = HOP[pose];
    if (!s.dead || hit) { g.globalAlpha = .2; g.fillStyle = '#0b1638'; g.beginPath(); g.ellipse(x, (m.move === 'swoop' ? G : m.y) + 3, w * .34, 6, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (smoke && !s.dead) for (let i = 0; i < 4; i++) {                 // puffs from the train's funnel
      const k = (time * 1.5 + i / 4) % 1, d = img['effects/dust-3'], z = 20 + k * 30; if (d) { g.globalAlpha = (1 - k) * .75 * smoke; put(d, x - 46 + k * 80 - z / 2, at.y - 72 - k * 46 - z / 2, z, z * d.height / d.width); g.globalAlpha = 1; }
    }
    g.save(); g.translate(x, at.y + 5 - bounce); if (dir > 0) g.scale(-1, 1); if (tilt && !hit) { g.translate(0, -h / 2); g.rotate(tilt); g.translate(0, h / 2); } bold(look(m) + pose, -w / 2, -h, w, h); g.restore();
  }

  /** A fat gold arrowhead: this way! */
  function chevron(x, y, r, turn, alpha) {
    g.save(); g.translate(x, y); g.rotate(turn); g.globalAlpha = alpha; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-r * .5, -r); g.lineTo(r * .5, 0); g.lineTo(-r * .5, r); g.strokeStyle = '#5a1230'; g.lineWidth = r * .95; g.stroke(); g.strokeStyle = '#ffd54a'; g.lineWidth = r * .55; g.stroke(); g.restore(); g.globalAlpha = 1;
  }

  /** A bridge of ice blocks. Each cracks when he is on it and drops into the lake when he has passed. */
  function cracking(q, cam, p) {
    const n = Math.max(1, Math.round((q.x1 - q.x0) / 118)), w = (q.x1 - q.x0) / n, k = w / 252;
    for (let i = 0; i < n; i++) {
      const x0 = q.x0 + i * w, gone = p - x0 - w - 26, on = p > x0 - 14, drop = Math.max(0, gone) / C.SPEED, y = q.y - 33 * k + 60 * drop + 900 * drop * drop; if (y > H + 20) continue;
      const im = img['terrain/crack-' + (gone > 34 ? 4 : gone > 0 ? 3 : on ? 2 : 1)], shake = on && gone <= 0 && !reduced ? Math.sin(p * .5) * 1.2 : 0; put(im, x0 - cam - 4 * k + shake, y, 266 * k, 146 * k);
    }
  }
  /** An icicle on the ceiling: trembles, falls, and sticks in the ground in a puff of snow. A dark spot shows where it will land. */
  function icicle(h, x, y, p, time) {
    const k = Sim.fallen(h, p), soon = p - h.x + Sim.LET_GO, w = h.w, tremble = k === 0 && soon > -190 && !reduced ? Math.sin(time * 70) * 2.2 : 0, since = p - h.x + Sim.LET_GO - Sim.FALL;
    if (soon > -260) { const z = Math.min(1, (soon + 260) / 400); g.globalAlpha = .34 * z; g.fillStyle = '#060b2a'; g.beginPath(); g.ellipse(x, h.y0 + 4, 10 + 20 * z, 3 + 4 * z, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (k > 0 && k < 1) for (let i = -1; i < 2; i++) { g.globalAlpha = .5; g.strokeStyle = '#dff4ff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + i * 15, y - h.h - 8 - Math.abs(i) * 8); g.lineTo(x + i * 15, y - h.h - 8 - 46 * k); g.stroke(); g.globalAlpha = 1; }
    bold('hazards/icicle', x - w / 2 + tremble, y - h.h + 18, w, h.h);
    if (since > 0 && since < 150) {                                      // it has just landed
      const d = img['effects/dust-' + (1 + Math.floor(since / 150 * 8))]; if (d) put(d, x - 46, h.y0 - 40, 92, 92 * d.height / d.width);
      for (let i = 0; i < 4; i++) { const t = since / C.SPEED, im = img['effects/shard-' + (1 + i % 2)], vx = (i - 1.5) * 130; if (im) { g.globalAlpha = 1 - since / 150; g.save(); g.translate(x + vx * t, h.y0 - 30 - 260 * t + 700 * t * t); g.rotate(t * 9 * (i - 1.5)); g.drawImage(im, -7, -12, 14, 24); g.restore(); g.globalAlpha = 1; } }
    }
  }

  function world(L, s, cam, time, opt, beat, p) {
    const here = p;
    const skinAt = x => SCENES[sceneAt(L, x / C.BEAT_PX)].ground;
    L.ground.forEach(([a, b], i) => { if (b - cam > -60 && a - cam < W + 60) L.skins[i] === 'houses' ? house(a - cam, b - cam, G, 0, beat, a) : slab(a - cam, b - cam, G, false, L.skins[i]); });
    // Knitted ceiling over the flying section
    const fly = L.portals.find(p => p.mode === 'fly'), run = L.portals.find(p => p.mode === 'run');
    if (L.def.cave) slab(-400 - cam, L.length + 3000 - cam, C.CEILING, true, 'cave');       // under the mountain there is a ceiling all the way
    else if (fly && run) { const a = fly.x + 200 - cam, b = run.x - 120 - cam; if (b > -60 && a < W + 60) {
      const skin = skinAt(fly.x + 640);
      if (skin !== 'houses') slab(a, b, C.CEILING, true, skin);
      else for (let x = a, i = 0; x < b; x += 160, i++) if (x > -170 && x < W + 10) lights(x, 52, x + 160, 52, 10, 5, i * 5, beat, 38);     // over the town the ceiling is a string of lights
    } }

    for (const p of L.platforms) {
      if (p.x1 < cam - 40 || p.x0 > cam + W + 40) continue;
      if (p.ledge) { slab(p.x0 - cam, p.x1 - cam, p.y, false, 'stripe'); continue; }
      if (p.hill) { slab(p.x0 - cam, p.x1 - cam, p.y, false, skinAt(p.x0), true); continue; }
      if (p.ice) { cracking(p, cam, here); continue; }
      if (p.plank) { const im = img['terrain/plank'], n = Math.max(1, Math.round((p.x1 - p.x0) / 170)), w = (p.x1 - p.x0) / n; for (let i = 0; i < n; i++) put(im, p.x0 - cam + i * w - 2, p.y - 8, w + 4, 47); continue; }
      if (p.roof) { house(p.x0 - cam, p.x1 - cam, p.y, p.roof, beat, p.x0); continue; }
      put(img['terrain/platform-' + p.size], p.x0 - cam, p.y - 9, p.x1 - p.x0, 62);
    }
    if (opt.practice) L.checkpoints.forEach((x, i) => { if (i && x > cam - 60 && x < cam + W + 60) { g.globalAlpha = i <= s.checkpoint ? 1 : .75; put(img['objects/sign'], x - cam - 42, L.signs[i] - 90, 84, 95); g.globalAlpha = 1; } });

    const pulse = 1 + Math.sin(time * Math.PI * 2 * C.BPM / 60) * .05;
    for (const [list, got, pic, size] of [[L.stars, s.stars, 'items/star', 44], [L.gifts, s.gifts, 'items/gift', 60]]) for (let i = 0; i < list.length; i++) {
      const o = list[i]; if (o.x < cam - 60 || got.has(i)) continue; if (o.x > cam + W + 60) break;
      const im = img[pic], w = size * pulse, bob = Math.sin(time * 3 + o.x * .01) * 4;
      if (im) { if (size === 60) { g.globalAlpha = .35; put(img['effects/star-5'], o.x - cam - 62, o.y - 62 + bob, 124, 124); g.globalAlpha = 1; } bold(pic, o.x - cam - w / 2, o.y - w / 2 + bob, w, w * im.height / im.width); }
    }
    L.speeds.forEach(q => {                                              // candy arches that change your speed
      const im = img['objects/arch-' + (q.k > 1 ? 'fast' : 'slow')]; if (!im || q.x < cam - 220 || q.x > cam + W + 220) return;
      const h = q.k > 1 ? 262 : 220, w = h * im.width / im.height; put(im, q.x - cam - w / 2, G + 9 - h, w, h);
      if (q.k > 1) for (let i = 0; i < 3; i++) chevron(q.x - cam - 34 + i * 30, G - 92, 17, 0, .25 + .75 * Math.max(0, Math.sin(time * 9 - i * 1.1)));
    });
    L.pads.forEach((q, i) => {
      const x = q.x - cam; if (x < -80 || x > W + 80) return;
      const t = now - (padHit[i] ?? -9), sq = 1 - .5 * Math.exp(-t * 7) * Math.cos(t * 26) + Math.sin(time * Math.PI * 4 + i) * .03, w = 66 * (1.5 - sq * .5), h = 58 * sq;
      bold('objects/gumdrop-' + q.c, x - w / 2, q.y + 5 - h, w, h);
      if (t > .6) for (let k = 0; k < 2; k++) chevron(x, q.y - 76 - k * 17 - Math.sin(time * 6) * 4, 11, -Math.PI / 2, .35 + .65 * Math.max(0, Math.sin(time * 8 - k * 1.2)));
    });
    for (const h of L.hazards) {
      if (h.x < cam - 160) continue; if (h.x > cam + W + 160) break;
      const y = Sim.hazardY(h, p), x = h.x - cam;
      if (h.t === 'tall') { g.save(); g.translate(x, y + h.dir * 8); g.scale(1, h.dir); if (h.pic) { g.scale(1, -1); bold('hazards/' + h.pic, -h.w / 2, -16, h.w, h.h + 18); } else bold('hazards/spike-tall', -h.w / 2, -h.h - 8, h.w, h.h + 8); g.restore(); }
      else if (h.drop) icicle(h, x, y, p, time);
      else if (h.t === 'ice-spikes') { const k = Math.max(0, Math.min(.999, (p - h.x + 5.2 * C.BEAT_PX) / (2.6 * C.BEAT_PX))), n = 'hazards/ice-spikes-' + (1 + Math.floor(k * 5)), im = img[n]; if (im) bold(n, x - im.width / 4, y + 7 - im.height / 2, im.width / 2, im.height / 2); }
      else if (h.t === 'stalagmite') bold('hazards/stalagmite', x - h.w / 2, G + 8 - h.h, h.w, h.h);
      else if (h.t === 'stack') bold(h.pic, x - h.art.width / 4, G + 10 - h.art.height / 2, h.art.width / 2, h.art.height / 2);
      else if (h.t === 'lolly') bold(h.pink ? 'hazards/lolly-pink' : 'hazards/lolly', x - h.w / 2, G + 8 - h.h, h.w, h.h + 2);
      else if (h.t === 'clock') bold('hazards/clock', x - h.w / 2, G + 8 - h.h, h.w, h.h + 2);
      else if (h.t === 'pine') { const im = img[h.pic]; if (im) { const w = h.h * im.width / im.height; bold(h.pic, x - w / 2, G + 8 - h.h, w, h.h + 2); } }
      else if (h.up) {                                                  // ornament on its string, swaying a little
        const top = y - h.h + 6; g.save(); g.translate(x, 0); g.rotate(Math.sin(time * 1.6 + h.x) * .012);
        g.strokeStyle = '#2a0714'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -20); g.lineTo(0, top); g.stroke(); g.strokeStyle = '#f2bd45'; g.lineWidth = 3; g.setLineDash([7, 3]); g.stroke(); g.setLineDash([]);
        bold(h.pic, -h.w / 2, y - h.h, h.w, h.h); g.restore();
      }
      else if (h.r) { g.save(); g.translate(x, y - h.h / 2); g.rotate(time * h.spin); bold('hazards/' + (h.pic || h.t), -h.w / 2, -h.h / 2, h.w, h.h); g.restore(); }
      else bold('hazards/' + h.t, x - h.w / 2, y - h.h + 6, h.w, h.h);
    }
    for (let i = 0; i < L.enemies.length; i++) if (Math.abs(L.enemies[i].x - cam - W / 2) < W / 2 + 700) enemy(L, i, s, p, cam, time);
    for (const p of L.portals) if (p.x > cam - 200 && p.x < cam + W + 200) {
      const im = img['objects/portal-' + p.mode], k = 1 + Math.sin(time * 4) * .015, w = 262 * k, h = 256 * k;
      put(im, p.x - cam - w / 2 + 20, p.base + 8 - h, w, h);
    }
    const f = img['objects/finish']; if (f && L.length < cam + W + 400) { const w = 330; put(f, L.length - cam - w / 2 + 40, G + 10 - w * f.height / f.width, w, w * f.height / f.width); }
  }

  /** The player, as whichever reindeer was picked. */
  function reindeer(s, px, time) {
    const beat = s.x / C.BEAT_PX, pic = n => img[hero.dir + n];
    if (s.dead) {
      const t = now - crashAt, last = hero.count.crash, step = 1 + Math.floor(t * 12), spin = hero.dizzy;
      const n = 'crash-' + (spin && t >= .5 ? spin[Math.floor(t * 5) % 2] : Math.min(spin ? 6 : last, step)), im = pic(n); if (!im) return;
      const hop = t < .5 ? Math.sin(t / .5 * Math.PI) * 70 : 0, floor = s.y > G + 20 ? G + 26 : s.mode === 'fly' ? Math.min(G, s.y + t * t * 900) : s.y, w = im.width / 2 - PAD, h = im.height / 2 - PAD;
      bold(hero.dir + n, px - 5 - w / 2, floor + 2 - h - hop, w, h);
      if (!spin && t > .5) for (let i = 0; i < 4; i++) {                // stars going round and round
        const a = time * 4.5 + i * Math.PI / 2, z = 15 + Math.sin(a) * 4; put(img['items/star'], px + hero.head + Math.cos(a) * 34 - z / 2, floor - hero.tall + Math.sin(a) * 9 - z / 2, z, z);
      }
      return;
    }
    if (s.won) { const n = 'victory-' + (1 + Math.floor(time * 7) % hero.count.victory), im = pic(n), w = im && im.width / 2 - PAD, h = im && im.height / 2 - PAD; if (im) bold(hero.dir + n, px + 1 - w / 2, G + 8 - h, w, h); return; }
    let n, tilt = 0; const flying = s.mode === 'fly', pick = list => list[Math.floor(time * 8) % list.length];
    if (flying) { const f = hero.fly; n = 'fly-' + pick(s.v < -190 ? f.climb : s.v < -90 ? f.up : s.v > 150 ? f.down : f.level); tilt = s.v / 900; }
    else if (s.grounded) n = 'run-' + hero.run[Math.floor(beat * 1.02 * hero.run.length) % hero.run.length];
    else { n = hero.air.find(([v]) => s.v < v)[1]; tilt = Math.max(-.2, Math.min(.16, s.v / 3600)); }
    const im = pic(n); if (!im) { g.fillStyle = '#b51d30'; g.fillRect(px - 25, s.y - 80, 50, 80); return; }
    if (flying || (s.speed > 1 && s.mode === 'run')) { const t = img['effects/trail']; if (t) { g.globalAlpha = .85; g.save(); g.translate(px - 34, s.y - 44); g.rotate(tilt * .6 + .28); put(t, -104, -26 + Math.sin(time * 20) * 2, 118, 60); g.restore(); g.globalAlpha = 1; } }
    let under = null; for (const [a, b] of s.L.ground) if (s.x >= a && s.x <= b) under = G;
    for (const p of s.L.platforms) if (s.x >= p.x0 && s.x <= p.x1 && s.y <= p.y + 4 && (under === null || p.y < under)) under = p.y;
    if (s.mode === 'run' && under !== null) { g.globalAlpha = .22; g.fillStyle = '#0b1638'; g.beginPath(); g.ellipse(px + 4, under + 3, 46 * Math.max(.4, 1 - (under - s.y) / 260), 7, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    g.save(); g.translate(px, s.y - 48); g.rotate(tilt); bold(hero.dir + n, -82, -62, 165, 125); g.restore();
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

  /** Streaks rushing past while he is going fast. */
  function rush(s, cam) {
    if (s.speed <= 1 || s.dead || reduced) return; g.strokeStyle = '#fff3d6'; g.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const len = 60 + rnd(i) * 120, x = W + 200 - (cam * (1.2 + rnd(i + 40) * .8) + i * 331) % (W + 500), y = 90 + rnd(i + 80) * (G - 130); g.globalAlpha = .14 + rnd(i + 9) * .2; g.lineWidth = 2 + rnd(i + 5) * 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y); g.stroke(); }
    g.globalAlpha = 1;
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
      if (h.r) { g.beginPath(); g.arc(h.x - cam, y - (h.up || h.h / 2), h.r, 0, 7); g.stroke(); }
      else for (const [ox, up, w, hh] of h.boxes) { const d = h.dir || 1, lo = y - d * up, hi = y - d * (up + hh); g.strokeRect(h.x + ox - w / 2 - cam, Math.min(lo, hi), w, Math.abs(hi - lo)); }
    }
    for (const q of L.pads) g.strokeRect(q.x - 34 - cam, q.y - 26, 68, 38);
    for (const m of L.enemies) {
      const at = Sim.enemyAt(m, s.x); if (!at || s.bonked.has(L.enemies.indexOf(m))) continue;
      if (m.r) { g.beginPath(); g.arc(at.x - cam, at.y - (m.up || m.h / 2), m.r, 0, 7); g.stroke(); } else for (const [ox, up, w, hh] of m.boxes) g.strokeRect(at.x + ox - w / 2 - cam, at.y - up - hh, w, hh);
    }
    g.fillStyle = '#0f0'; g.font = '14px monospace'; g.textAlign = 'left'; g.fillText(`beat ${(s.x / C.BEAT_PX).toFixed(2)}  ${s.mode}  y${s.y.toFixed(0)} v${s.v.toFixed(0)}  ${fps.toFixed(0)}fps  ${cv.width}x${cv.height}`, 12, 74);
  }

  let fps = 60;
  function frame(L, s, lead, time, dt, opt) {
    now = time;
    const x = s.x + (s.dead || s.won ? 0 : lead * C.SPEED * s.speed), px = playerX(), cam = x - px;
    fps += ((dt ? 1 / dt : 60) - fps) * .05;
    g.setTransform(scale, 0, 0, scale, 0, 0);
    if (shake > 0) { shake -= dt * 3; g.translate(Math.sin(time * 90) * 7 * shake, Math.cos(time * 70) * 5 * shake); }
    const beat = x / C.BEAT_PX; background(L, cam, time, dt, beat); world(L, s, cam, time, opt, beat, x); reindeer(s, px, time); particles(cam, dt); rush(s, cam); snow(cam, time); hint(L, s);
    if (opt.debug) debug(L, s, cam, fps);
  }
  window.View = { HEROES, need, ready, init, resize, frame, happened, clear() { parts = []; shake = 0; foe = -1; padHit = {}; }, get fps() { return fps; } };
})();
