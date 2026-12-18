/* Ties it together: game loop, taps and keys, menus, saved progress. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), C = Sim.C;
  const query = new URLSearchParams(location.search), DEBUG = query.has('debug');
  /*
   * The three speeds. k = how fast the whole game runs, music included. The course stays the same, so it can always be finished.
   * Turbo also gets the level's `extra` obstacles. Each speed keeps its own records: Easy under the level's id, the others under id@speed.
   */
  const PACES = {
    easy: { name: 'Easy', icon: '❄️', k: 1, tip: 'Nice and steady' },
    fast: { name: 'Fast', icon: '🔥', k: 1.25, tip: 'Quicker, with techno beats' },
    turbo: { name: 'Turbo', icon: '⚡', k: 1.5, tip: 'Super quick, with extra things to jump!' },
  };
  const courses = [false, true].map(turbo => window.Levels.map(def => Sim.build(def, turbo)));
  let worlds = courses[0], pace = PACES.easy;
  let L = worlds[0], level = L.def;

  // ---- saved on this device only. If storage is blocked the game still works.
  const KEY = 'reindeerDash.v1';
  let save = { best: {}, music: true, sound: true, hero: 'rudolph', pace: 'easy' };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* private mode */ }
  if (!View.HEROES[save.hero] || View.HEROES[save.hero].only) save.hero = 'rudolph';
  if (!PACES[save.pace]) save.pace = 'easy';
  /** The chosen reindeer's skill, and how fast everything runs: the speed setting, times a little more for Comet. */
  /** Who runs: the chosen reindeer, unless the level has its own player (Kevin in Booby Trap Blitz). */
  const runner = (def = level) => def.hero || save.hero;
  const skill = () => View.HEROES[runner()].skill, rush = () => pace.k * (skill() === 'speedy' ? Sim.SKILL.ZIP : 1);
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };
  const record = (id = level.id, p = save.pace) => { const key = p === 'easy' ? id : `${id}@${p}`; return save.best[key] = save.best[key] || { percent: 0, practice: 0, stars: 0, gifts: 0, wins: 0 }; };
  function setPace(id) { save.pace = id; pace = PACES[id]; worlds = courses[id === 'turbo' ? 1 : 0]; }
  const medalFor = (w, stars, gifts) => stars >= w.stars.length * .9 && gifts === 3 ? 'medal-gold' : stars >= w.stars.length * .6 ? 'medal-silver' : 'medal-bronze';

  let state = 'loading', s = Sim.create(L), practice = false, attempt = 0, crashes = 0, checkpoint = null;
  let held = false, pressed = false, acc = 0, last = 0, clock = 0, endedAt = 0, starRun = 0;

  const percent = () => Math.min(100, Math.floor(s.x / L.length * 100));
  const show = name => { for (const p of document.querySelectorAll('.screen')) p.hidden = p.id !== name; $('hud').hidden = !(name === null || name === 'crash'); $('rotate').hidden = ['levels', 'win', 'heroes', 'wait'].includes(name); };

  function choose(i) { L = worlds[i] || worlds[0]; level = L.def; s = Sim.create(L); Sound.score(level.music); }
  /** Pick a level and play it as soon as its pictures are here. Only the first time in a level needs a wait. */
  let going = 0;
  async function go(i, isPractice) {
    const mine = ++going, slow = setTimeout(() => show('wait'), 150);
    choose(i); state = 'title'; $('waitFill').style.transform = 'scaleX(0)'; $('waitName').textContent = level.name;
    await View.need(L, runner(), p => { $('waitFill').style.transform = `scaleX(${p})`; });
    if (mine !== going) return clearTimeout(slow);              // something else was tapped meanwhile
    View.ready(L, runner());
    await new Promise(r => { requestAnimationFrame(() => requestAnimationFrame(r)); setTimeout(r, 400); });   // let the phone finish unpacking before the music starts
    clearTimeout(slow); if (mine === going) begin(isPractice);
  }
  /** Fetch a level's pictures quietly while the player reads a menu. */
  const fetchAhead = w => { if (w) View.need(w, runner(w.def)); };
  function begin(isPractice) {
    practice = isPractice; attempt = 0; crashes = 0; checkpoint = null; restart();
  }
  function restart() {
    s = practice && checkpoint ? Sim.copy(checkpoint) : Sim.create(L, skill());
    if (query.has('seek') && !checkpoint) seek(+query.get('seek'));
    attempt++; held = pressed = false; acc = 0; starRun = 0; state = 'play';
    View.clear(); show(null); hud(true);
    Sound.start(() => (s.x + acc * C.SPEED * s.speed) / C.BEAT_PX, () => s.speed * rush(), save.pace);
  }
  /** Developer helper: ?seek=90 starts at beat 90. */
  function seek(b) { s = Sim.placeAt(L, b * C.BEAT_PX, skill()); }
  function home() { state = 'title'; Sound.stop(); s = Sim.create(L); checkpoint = null; title(); show('title'); }
  function title() {
    const won = worlds.filter(w => record(w.def.id).wins).length, stars = worlds.reduce((n, w) => n + record(w.def.id).stars, 0), all = worlds.reduce((n, w) => n + w.stars.length, 0);
    $('best').textContent = won ? `${save.pace === 'easy' ? '' : `${pace.icon} ${pace.name}:   `}★ ${stars}/${all} stars   •   ${won} of ${worlds.length} levels finished` : `Help ${View.HEROES[save.hero].name} dash to the finish!`;
  }

  /** The level picker: one picture card per level file, so a new level shows up here by itself. */
  const add = (parent, tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; parent.append(e); return e; };
  function levels() { going++; state = 'title'; badge(); shelves(); speeds(); cards(); show('levels'); toNext(); }
  /** Two shelves of levels: the reindeer levels, and the Christmas Movie Collection (levels with a movie). The choice is remembered. */
  const SHELVES = { main: '🦌 Reindeer Dash', movies: '🎬 Christmas Movies' };
  const onShelf = w => !!w.def.movie === (save.shelf === 'movies');
  /** The level after this one on the same shelf. */
  const after = w => { const mine = worlds.filter(v => !!v.def.movie === !!w.def.movie); return mine[mine.indexOf(w) + 1]; };
  function shelves() {
    const box = $('shelves'); box.textContent = '';
    for (const [id, label] of Object.entries(SHELVES)) {
      const b = add(box, 'button', 'small ' + id, label); b.setAttribute('aria-pressed', id === (save.shelf || 'main'));
      press(b, () => { if (id === (save.shelf || 'main')) return; save.shelf = id; store(); shelves(); cards(); toNext(); });
    }
  }
  function speeds() {
    const box = $('speeds'); box.textContent = '';
    for (const [id, p] of Object.entries(PACES)) {
      const b = add(box, 'button', 'small ' + id, `${p.icon} ${p.name}`); b.setAttribute('aria-pressed', id === save.pace);
      press(b, () => { if (id === save.pace) return; setPace(id); store(); speeds(); const at = $('cards').scrollLeft; cards(); $('cards').scrollLeft = at; });
    }
    $('speedTip').textContent = pace.tip;
  }
  function cards() {
    const box = $('cards'); box.textContent = '';
    let count = 0;
    worlds.forEach((w, i) => {
      if (!onShelf(w)) return;
      const r = record(w.def.id), card = add(box, 'div', 'level'), pic = add(card, 'button', 'pic');
      pic.style.backgroundImage = `url(assets/game/screens/level-${w.def.id}.webp?v=2)`; pic.setAttribute('aria-label', `Play ${w.def.name}`);
      add(pic, 'b', 'num', String(++count));
      if (r.wins) { const m = add(pic, 'img', 'won'); m.src = `assets/game/ui/${medalFor(w, r.stars, r.gifts)}.webp?v=1`; m.alt = 'Medal'; }
      const name = add(pic, 'span', 'name', w.def.name); if (w.def.movie) add(name, 'small', '', '🎬 ' + w.def.movie);
      add(card, 'p', '', r.wins ? `★ ${r.stars}/${w.stars.length}   🎁 ${r.gifts}/3` : r.percent ? `Best so far: ${r.percent}%` : 'New!');
      const row = add(card, 'div', 'row'), play = add(row, 'button', 'small go2', '▶ Play'), prac = add(row, 'button', 'small alt', 'Practice');
      press(pic, () => go(i, false), true); press(play, () => go(i, false), true); press(prac, () => go(i, true), true);
    });
  }
  /** Slide to the first level that still has to be finished. */
  function toNext() {
    const mine = worlds.filter(onShelf), at = Math.max(0, mine.findIndex(w => !record(w.def.id).wins)), card = $('cards').children[at];
    if (card) card.scrollIntoView({ inline: 'center', block: 'nearest' }); fetchAhead(mine[at]);
  }

  /** Pick your reindeer. Tapping one shows what it can do on the little stage. The choice is remembered on this device. */
  const hero = () => View.HEROES[save.hero];
  const portrait = id => `assets/game/bordered/${id}/portrait.webp?v=1`;
  function badge() { $('whoPic').src = portrait(save.hero); $('whoName').textContent = `${hero().name} ${hero().icon}`; $('who').setAttribute('aria-label', `Change reindeer. Now: ${hero().name}, ${hero().power}`); }
  let leave = home;                                             // where the green button on the character screen goes
  function about() {
    const h = hero(); for (const o of $('herd').children) o.setAttribute('aria-pressed', o.dataset.id === save.hero);
    $('power').textContent = `${h.icon} ${h.power}`; $('does').textContent = h.does; $('choose').textContent = `✔ Pick ${h.name}`; $('finger').hidden = !['spring', 'twirl'].includes(h.skill);
    View.newDemo(); View.needDemo(save.hero);
  }
  function heroes(back) {
    leave = back;
    const box = $('herd'); box.textContent = '';
    for (const [id, h] of Object.entries(View.HEROES)) {
      if (h.only) continue;                                       // a level's own player is not a reindeer you can pick
      const b = add(box, 'button', 'hero'), im = add(b, 'img'); im.src = portrait(id); im.alt = ''; add(b, 'span', '', h.name); b.dataset.id = id;
      const p = add(b, 'span', 'power'); add(p, 'i', '', h.icon); p.append(' ' + h.power); add(b, 'small', '', h.short);
      press(b, () => { if (save.hero === id) return; save.hero = id; store(); title(); about(); });
    }
    about(); show('heroes');
  }
  function pause() { if (state !== 'play') return; state = 'paused'; held = false; Sound.pause(); $('pauseInfo').textContent = `${practice ? 'Practice' : 'Attempt ' + attempt}  •  ${percent()}%`; { const h = View.HEROES[runner()]; $('pauseSkill').textContent = `${h.icon} ${h.name}: ${h.tip}`; } show('pause'); }
  function resume() { if (state !== 'paused') return; state = 'play'; held = pressed = false; show(null); Sound.resume(); }

  /** After a crash: a breather of WAIT seconds on every speed (the owner asked for a longer pause). A tap restarts sooner, but not
   *  in the first SKIP seconds, or the taps a child was still making when he crashed would restart at once. */
  const WAIT = 3, SKIP = 1.2;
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
    const medal = practice ? 'trophy' : medalFor(L, n, s.gifts.size), next = after(L), harder = { easy: 'Fast', fast: 'Turbo' }[save.pace];
    fetchAhead(next);
    setTimeout(() => {
      if (state !== 'won') return;
      $('medal').src = `assets/game/ui/${medal}.webp?v=1`;
      $('winTitle').textContent = practice ? 'Practice complete!' : 'You did it!';
      $('winInfo').textContent = `★ ${n}/${all} stars    🎁 ${s.gifts.size}/3 presents${s.bonked.size ? `    👟 ${s.bonked.size} bad guy${s.bonked.size > 1 ? 's' : ''} bonked` : ''}`;
      $('winTip').textContent = practice ? 'Now try the full run!' : medal === 'medal-gold' ? `Gold medal! ${harder ? `Can you do it on ${harder}?` : 'You beat TURBO!'}` : `Attempt ${attempt}. Get 90% of the stars and all 3 presents for gold!`;
      $('next').hidden = !next || practice; if (next) $('next').textContent = `${next.def.name} ▶`;
      show('win');
    }, 1700);
  }

  // ---- heads-up display: only touch the page when a number changes
  const shown = {};
  function text(id, v) { if (shown[id] !== v) { shown[id] = v; $(id).textContent = v; } }
  function hud(force) {
    if (force) for (const k in shown) delete shown[k];
    const p = s.x / L.length * 100;
    const high = s.y < 200 && state === 'play'; if (shown.high !== high) { shown.high = high; $('hud').classList.toggle('faint', high); }      // never hide a high-flying reindeer
    $('fill').style.transform = `scaleX(${Math.min(1, p / 100)})`;
    text('pct', percent() + '%'); text('stars', '★ ' + s.stars.size); text('gifts', '🎁 ' + s.gifts.size + '/3'); text('try', (save.pace === 'easy' ? '' : pace.icon + ' ') + (practice ? 'PRACTICE' : 'ATTEMPT ' + attempt));
  }

  function handle(ev) {
    View.happened(ev, s);
    if (ev.e === 'star') Sound.play('star', starRun++); else if (ev.twirl) Sound.play('twirl'); else if (['lucky', 'jump', 'land', 'gift', 'portal', 'crash', 'bounce', 'crack', 'chase', 'racer', 'gust'].includes(ev.e)) Sound.play(ev.e); else if (ev.e === 'bonk') Sound.play('bonk', ev.n); else if (ev.e === 'speed') Sound.play(ev.up ? 'faster' : 'slower');
    if (ev.e === 'land') starRun = 0;
    if (ev.e === 'checkpoint' && practice && ev.i > 0) { checkpoint = Sim.copy(s); Sound.play('check'); }
    if (ev.e === 'crash') { if (ev.by === 'lake') Sound.play('splash'); crashed(); }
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
      acc += dt * rush();
      while (acc >= C.STEP && state === 'play') {
        acc -= C.STEP;
        const input = robot ? robot.next() : { held, pressed };
        pressed = false;
        for (const ev of Sim.step(s, input)) handle(ev);
      }
      hud();
      Sound.pump();
    }
    if (state === 'crash' && clock - endedAt > WAIT) restart();
    if (state !== 'loading' && state !== 'title') View.frame(L, s, state === 'play' ? acc : 0, clock, state === 'paused' ? 0 : dt, { practice, debug: DEBUG, hints: save.pace === 'easy', tip: attempt === 1 && View.HEROES[runner()].icon + ' ' + View.HEROES[runner()].tip });
    if (!$('heroes').hidden) { const r = View.demo($('demo'), save.hero, dt); $('demo').style.opacity = r ? 1 : 0; $('finger').classList.toggle('on', !!r && r.tap); }      // blank until this reindeer's pictures are here
  }

  // ---- input: anywhere on the screen, or Space / Up
  function down() {
    Sound.unlock();
    if (state === 'play') { held = pressed = true; }
    else if (state === 'crash' && clock - endedAt > SKIP) restart();
  }
  const up = () => { held = false; };
  const stage = $('stage');
  stage.addEventListener('pointerdown', e => { if (e.target.closest('button,a')) return; e.preventDefault(); down(); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, up);
  for (const n of ['contextmenu', 'selectstart', 'dragstart']) stage.addEventListener(n, e => e.preventDefault());
  stage.addEventListener('touchmove', e => { if (!e.target.closest('#levels,#heroes')) e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      if (state === 'title' || state === 'won' || state === 'paused') return;   // let Space press the focused button
      e.preventDefault(); if (!e.repeat) down();
    } else if (e.code === 'Escape' || e.code === 'KeyP') state === 'paused' ? resume() : pause();
  });
  addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') up(); });
  addEventListener('blur', up);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  /** Buttons. big = starts or resumes play, so it is also the moment to fill the phone's screen. */
  const press = (el, fn, big) => el.addEventListener('click', () => { Sound.unlock(); Sound.play('click'); if (big) fill(); document.activeElement?.blur(); fn(); });
  const click = (id, fn, big) => press($(id), fn, big);
  click('play', levels); click('back', home);
  click('pauseBtn', pause); click('resume', resume, true); click('again', () => { Sound.resume(); checkpoint = null; restart(); }, true);
  click('home1', () => { Sound.resume(); Sound.stop(); levels(); }); click('home2', levels); click('replay', () => begin(false), true);
  click('next', () => go(worlds.indexOf(after(L)), false), true);
  click('choose', () => leave()); click('pick', () => heroes(home)); click('who', () => heroes(levels));

  // ---- full screen. Browsers only allow it during a tap, so pressing Play does it.
  const root = document.documentElement, touch = matchMedia('(pointer: coarse)').matches, apple = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const installed = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
  const askFull = root.requestFullscreen || root.webkitRequestFullscreen, isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const canFull = touch && !installed && !!askFull && (document.fullscreenEnabled || document.webkitFullscreenEnabled) === true;
  async function fill(force) {
    if (!canFull || isFull() || (save.full === false && !force)) return;
    try { await askFull.call(root, { navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch (e) { /* the phone said no: play on in the normal page */ }
  }
  const fullButton = () => { $('full').textContent = isFull() ? '⛶ Exit full screen' : '⛶ Full screen'; };
  $('full').hidden = !canFull; fullButton();
  $('full').addEventListener('click', () => { const on = !isFull(); save.full = on; store(); if (on) fill(true); else (document.exitFullscreen || document.webkitExitFullscreen).call(document); });
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { fullButton(); if (!isFull()) pause(); });   // Back button or swipe: wait for the player
  // Home-screen icon: opens like an app, always full screen
  let install = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); install = e; $('install').hidden = false; });
  addEventListener('appinstalled', () => { $('install').hidden = true; });
  $('install').addEventListener('click', async () => { if (!install) return; install.prompt(); await install.userChoice; install = null; $('install').hidden = true; });
  if (touch && !installed && !canFull) { $('tip').hidden = false; $('tip').textContent = apple ? 'For full screen: tap Share, then Add to Home Screen' : 'For full screen: open this page in Chrome'; }

  function toggles() {
    for (const b of document.querySelectorAll('[data-toggle]')) { const on = save[b.dataset.toggle]; b.setAttribute('aria-pressed', on); b.textContent = (b.dataset.toggle === 'music' ? '♫ Music ' : '🔔 Sounds ') + (on ? 'on' : 'off'); }
    Sound.set(save.music, save.sound);
  }
  for (const b of document.querySelectorAll('[data-toggle]')) b.addEventListener('click', () => { Sound.unlock(); save[b.dataset.toggle] = !save[b.dataset.toggle]; store(); toggles(); });
  // ---- testing: window.__game.replay(solution) plays a recorded winning run
  let robot = null;
  window.__game = {
    get state() { return { state, level: level.id, hero: runner(), skill: s.skill, luck: s.luck, mode: s.mode, beat: s.x / C.BEAT_PX, percent: percent(), stars: s.stars.size, gifts: s.gifts.size, bonked: s.bonked.size, speed: s.speed, pace: save.pace, attempt, practice, fps: View.fps }; },
    async replay(sol, inPractice) { let i = 0; if (sol.turbo || save.pace === 'turbo') setPace(sol.turbo ? 'turbo' : 'easy'); await go(worlds.findIndex(w => w.def.id === sol.level), !!inPractice); robot = { next() { const a = sol.actions[Math.floor(i / sol.every)] === '1', first = i % sol.every === 0; i++; return { held: a, pressed: a && first && s.mode === 'run' }; } }; },
    stopRobot() { robot = null; }, setPace,
    /** Move the game on by this many seconds at once (used when the browser pauses hidden pages). */
    skip(sec) { for (let i = 0; i < sec * 60; i++) advance(1 / 60); return this.state; },
  };

  setPace(save.pace); choose(0); View.init($('game'));
  const fit = () => View.resize();
  addEventListener('resize', fit); if (window.ResizeObserver) new ResizeObserver(fit).observe($('game')); fit(); toggles(); requestAnimationFrame(tick);
  View.need(null, save.hero, p => { $('loadFill').style.transform = `scaleX(${p})`; }).then(() => {
    state = 'title'; title(); $('loading').hidden = true; $('menu').hidden = false; $('play').focus({ preventScroll: true });
    if (query.has('seek')) go((+query.get('level') || 1) - 1, query.has('practice')); else fetchAhead(worlds.find(w => !record(w.def.id).wins) || worlds[0]);
  });
})();
