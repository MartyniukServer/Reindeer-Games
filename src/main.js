/* Ties it together: game loop, taps and keys, menus, saved progress. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), C = Sim.C;
  const query = new URLSearchParams(location.search), DEBUG = query.has('debug');
  const level = window.Levels[0], L = Sim.build(level);

  // ---- saved on this device only. If storage is blocked the game still works.
  const KEY = 'reindeerDash.v1';
  let save = { best: {}, music: true, sound: true };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* private mode */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };
  const record = () => save.best[level.id] = save.best[level.id] || { percent: 0, practice: 0, stars: 0, gifts: 0, wins: 0 };

  let state = 'loading', s = Sim.create(L), practice = false, attempt = 0, crashes = 0, checkpoint = null;
  let held = false, pressed = false, acc = 0, last = 0, clock = 0, endedAt = 0, starRun = 0;

  const percent = () => Math.min(100, Math.floor(s.x / L.length * 100));
  const show = name => { for (const p of document.querySelectorAll('.screen')) p.hidden = p.id !== name; $('hud').hidden = !(name === null || name === 'crash'); };

  function begin(isPractice) {
    practice = isPractice; attempt = 0; crashes = 0; checkpoint = null; restart();
  }
  function restart() {
    s = practice && checkpoint ? Sim.copy(checkpoint) : Sim.create(L);
    if (query.has('seek') && !checkpoint) seek(+query.get('seek'));
    attempt++; held = pressed = false; acc = 0; starRun = 0; state = 'play';
    View.clear(); show(null); hud(true);
    Sound.start(() => (s.x + acc * C.SPEED) / C.BEAT_PX);
  }
  /** Developer helper: ?seek=90 starts at beat 90. */
  function seek(b) {
    s.x = b * C.BEAT_PX; while (s.portal < L.portals.length && L.portals[s.portal].x <= s.x) s.mode = L.portals[s.portal++].mode;
    if (s.mode === 'fly') s.y = 290;
    while (s.checkpoint + 1 < L.checkpoints.length && L.checkpoints[s.checkpoint + 1] <= s.x) s.checkpoint++;
  }
  function home() { state = 'title'; Sound.stop(); s = Sim.create(L); checkpoint = null; title(); show('title'); }
  function title() {
    const r = record();
    $('best').textContent = r.wins ? `★ Finished!  Best: ${r.stars}/${L.stars.length} stars, ${r.gifts}/3 presents` : r.percent ? `Best so far: ${r.percent}%` : 'Help Rudolph dash to the finish!';
  }
  function pause() { if (state !== 'play') return; state = 'paused'; held = false; Sound.pause(); $('pauseInfo').textContent = `${practice ? 'Practice' : 'Attempt ' + attempt}  •  ${percent()}%`; show('pause'); }
  function resume() { if (state !== 'paused') return; state = 'play'; held = pressed = false; show(null); Sound.resume(); }

  function crashed() {
    const r = record(), p = percent(), isBest = p > (practice ? r.practice : r.percent);
    if (isBest) { r[practice ? 'practice' : 'percent'] = p; store(); }
    crashes++; state = 'crash'; endedAt = clock; Sound.stop();
    $('crashTitle').textContent = ['Bonk!', 'Oh deer!', 'Yarn it!', 'Whoopsie!', 'Snow way!', 'So close!'][p > 88 ? 5 : attempt % 5];
    $('crashInfo').textContent = `${p}%${isBest && p > 1 ? '  New best!' : ''}`;
    $('crashTip').textContent = !practice && crashes >= 4 && crashes % 4 === 0 ? 'Tip: PRACTICE lets you restart from checkpoints' : 'Tap to try again';
    show('crash');
  }
  function finished() {
    const r = record(), all = L.stars.length, n = s.stars.size;
    if (practice) r.practice = 100;
    else { r.percent = 100; r.wins++; r.stars = Math.max(r.stars, n); r.gifts = Math.max(r.gifts, s.gifts.size); }
    store(); state = 'won'; endedAt = clock; Sound.stop(); Sound.play('win');
    const medal = practice ? 'trophy' : n >= all * .9 && s.gifts.size === 3 ? 'medal-gold' : n >= all * .6 ? 'medal-silver' : 'medal-bronze';
    setTimeout(() => {
      if (state !== 'won') return;
      $('medal').src = `assets/game/ui/${medal}.webp?v=1`;
      $('winTitle').textContent = practice ? 'Practice complete!' : 'You did it!';
      $('winInfo').textContent = `★ ${n}/${all} stars    🎁 ${s.gifts.size}/3 presents`;
      $('winTip').textContent = practice ? 'Now try the full run with PLAY!' : medal === 'medal-gold' ? `Gold medal! Finished on attempt ${attempt}.` : `Attempt ${attempt}. Get 90% of the stars and all 3 presents for gold!`;
      show('win');
    }, 1700);
  }

  // ---- heads-up display: only touch the page when a number changes
  const shown = {};
  function text(id, v) { if (shown[id] !== v) { shown[id] = v; $(id).textContent = v; } }
  function hud(force) {
    if (force) for (const k in shown) delete shown[k];
    const p = s.x / L.length * 100;
    $('fill').style.transform = `scaleX(${Math.min(1, p / 100)})`;
    text('pct', percent() + '%'); text('stars', '★ ' + s.stars.size); text('gifts', '🎁 ' + s.gifts.size + '/3'); text('try', practice ? 'PRACTICE' : 'ATTEMPT ' + attempt);
  }

  function handle(ev) {
    View.happened(ev, s);
    if (ev.e === 'star') Sound.play('star', starRun++); else if (['jump', 'land', 'gift', 'portal', 'crash'].includes(ev.e)) Sound.play(ev.e);
    if (ev.e === 'land') starRun = 0;
    if (ev.e === 'checkpoint' && practice && ev.i > 0) { checkpoint = Sim.copy(s); Sound.play('check'); }
    if (ev.e === 'crash') crashed();
    if (ev.e === 'win') finished();
  }

  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    advance(dt);
    requestAnimationFrame(tick);
  }
  function advance(dt) {
    if (state !== 'paused') clock += dt;
    if (state === 'play') {
      acc += dt;
      while (acc >= C.STEP && state === 'play') {
        acc -= C.STEP;
        const input = robot ? robot.next() : { held, pressed };
        pressed = false;
        for (const ev of Sim.step(s, input)) handle(ev);
      }
      hud();
      Sound.pump();
    }
    if (state === 'crash' && clock - endedAt > 1.5) restart();
    if (state !== 'loading' && state !== 'title') View.frame(L, s, state === 'play' ? acc : 0, clock, state === 'paused' ? 0 : dt, { practice, debug: DEBUG });
  }

  // ---- input: anywhere on the screen, or Space / Up
  function down() {
    Sound.unlock();
    if (state === 'play') { held = pressed = true; }
    else if (state === 'crash' && clock - endedAt > .35) restart();
  }
  const up = () => { held = false; };
  const stage = $('stage');
  stage.addEventListener('pointerdown', e => { if (e.target.closest('button,a')) return; e.preventDefault(); down(); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, up);
  for (const n of ['contextmenu', 'selectstart', 'dragstart']) stage.addEventListener(n, e => e.preventDefault());
  stage.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  addEventListener('keydown', e => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      if (state === 'title' || state === 'won' || state === 'paused') return;   // let Space press the focused button
      e.preventDefault(); if (!e.repeat) down();
    } else if (e.code === 'Escape' || e.code === 'KeyP') state === 'paused' ? resume() : pause();
  });
  addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') up(); });
  addEventListener('blur', up);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  const click = (id, fn) => $(id).addEventListener('click', () => { Sound.unlock(); Sound.play('click'); document.activeElement?.blur(); fn(); });
  click('play', () => begin(false)); click('practice', () => begin(true));
  click('pauseBtn', pause); click('resume', resume); click('again', () => { Sound.resume(); checkpoint = null; restart(); });
  click('home1', () => { Sound.resume(); home(); }); click('home2', home); click('replay', () => { checkpoint = null; begin(false); });
  function toggles() {
    for (const b of document.querySelectorAll('[data-toggle]')) { const on = save[b.dataset.toggle]; b.setAttribute('aria-pressed', on); b.textContent = (b.dataset.toggle === 'music' ? '♫ Music ' : '🔔 Sounds ') + (on ? 'on' : 'off'); }
    Sound.set(save.music, save.sound);
  }
  for (const b of document.querySelectorAll('[data-toggle]')) b.addEventListener('click', () => { Sound.unlock(); save[b.dataset.toggle] = !save[b.dataset.toggle]; store(); toggles(); });
  const full = $('full');
  if (matchMedia('(pointer: coarse)').matches && document.documentElement.requestFullscreen) {
    full.hidden = false;
    full.addEventListener('click', () => document.documentElement.requestFullscreen().then(() => screen.orientation?.lock?.('landscape')).catch(() => {}));
  }

  // ---- testing: window.__game.replay(solution) plays a recorded winning run
  let robot = null;
  window.__game = {
    get state() { return { state, mode: s.mode, beat: s.x / C.BEAT_PX, percent: percent(), stars: s.stars.size, gifts: s.gifts.size, attempt, practice, fps: View.fps }; },
    replay(sol, inPractice) { let i = 0; begin(!!inPractice); robot = { next() { const a = sol.actions[Math.floor(i / sol.every)] === '1', first = i % sol.every === 0; i++; return { held: a, pressed: a && first && s.mode === 'run' }; } }; },
    stopRobot() { robot = null; },
    /** Move the game on by this many seconds at once (used when the browser pauses hidden pages). */
    skip(sec) { for (let i = 0; i < sec * 60; i++) advance(1 / 60); return this.state; },
  };

  View.init($('game'));
  const fit = () => View.resize();
  addEventListener('resize', fit); fit(); toggles(); requestAnimationFrame(tick);
  View.load(p => { $('loadFill').style.transform = `scaleX(${p})`; }).then(() => { state = 'title'; title(); $('loading').hidden = true; $('menu').hidden = false; $('play').focus({ preventScroll: true }); if (query.has('seek')) begin(query.has('practice')); });
})();
