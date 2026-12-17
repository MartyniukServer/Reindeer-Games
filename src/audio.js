/*
 * All music and sounds are generated here: no audio files, nothing to license.
 * Melodies are public-domain carols: Jingle Bells (Pierpont, 1857), Deck the Halls (trad.), Good King Wenceslas (1582), Jolly Old Saint Nicholas (1800s),
 * Dance of the Sugar Plum Fairy (Tchaikovsky, 1892),
 * in new arrangements. docs/LEVEL_DESIGN.md gives each level its own carol.
 *
 * Music follows the player's position in the level, so jumps stay on the beat after a retry.
 */
(function () {
  'use strict';
  const SPB = 60 / Sim.C.BPM;
  const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => 12 * (+n.slice(-1) + 1) + NAMES[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0);
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  /** "E5 E5 E5:2" = note[:beats], "-" = rest */
  const tune = txt => { let b = 0; const out = []; for (const w of txt.trim().split(/\s+/)) { const [n, d] = w.split(':'); const len = +(d || 1); if (n !== '-') out.push({ b, m: midi(n), len }); b += len; } return { notes: out, beats: b }; };

  const verse = tune(`G4 E5 D5 C5  G4:3 G4:.5 G4:.5  G4 E5 D5 C5  A4:4  A4 F5 E5 D5  B4:4  G5 G5 F5 D5  E5:4
                      G4 E5 D5 C5  G4:4  G4 E5 D5 C5  A4:3 A4  A4 F5 E5 D5  G5 G5 G5 G5  A5 G5 F5 D5  C5:2 G5:2`);
  const chorus = tune(`E5 E5 E5:2  E5 E5 E5:2  E5 G5 C5:1.5 D5:.5  E5:4  F5 F5 F5:1.5 F5:.5  F5 E5 E5 E5:.5 E5:.5  E5 D5 D5 E5  D5:2 G5:2
                       E5 E5 E5:2  E5 E5 E5:2  E5 G5 C5:1.5 D5:.5  E5:4  F5 F5 F5:1.5 F5:.5  F5 E5 E5 E5:.5 E5:.5  G5 G5 F5 D5  C5:4`);
  const fala = 'D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5  C5 B4 C5:2', hall = 'G5:1.5 F5:.5 E5 D5  C5 D5 E5 C5 ';
  const deck = tune(`${hall} ${fala}  ${hall} ${fala}
                     D5:1.5 E5:.5 F5 D5  E5:1.5 F5:.5 G5 D5  E5:.5 F#5:.5 G5 A5:.5 B5:.5 C6  B5 A5 G5:2
                     ${hall}  A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5  E5 D5 C5:2`);
  // Good King Wenceslas (tune from Piae Cantiones, 1582). The last line is gently squeezed so the verse is 16 even bars.
  const feast = 'G4 G4 G4 A4  G4 G4 D4:2  E4 D4 E4 F#4  G4:2 G4:2 ', page = 'D5 C5 B4 A4 ';
  const king = tune(`${feast} ${feast}  ${page} B4 A4 G4:2  E4 D4 E4 F#4  G4:2 G4:2  D4 D4 E4 F#4  G4 G4 A4:2  ${page} G4 C5 G4:2`);
  // Jolly Old Saint Nicholas (trad., 1800s)
  const nickA = 'E5 E5 E5 E5  D5 D5 D5:2  C5 C5 C5 C5  E5:4  A4 A4 A4 A4  G4 G4 C5:2 ', nick = tune(`${nickA} D5 C5 D5 E5  D5:4  ${nickA} D5 C5 D5 E5  C5:4`);
  // Dance of the Sugar Plum Fairy (Tchaikovsky, The Nutcracker, 1892). Two tiptoe phrases, with an ending of our own that comes to rest.
  const tip = '-:1 G5:.5 E5:.5 G5 F#5  D#5 E5 - D5:.5 D5:.5  D5 C#5:.5 C#5:.5 C#5 C5:.5 C5:.5  C5 B4:.5 E5:.5 C5:.5 E5:.5 B4 ', toe = '-:1 G4:.5 E4:.5 G4 F#4  C5 B4 - ';
  const plum = tune(`${tip} ${toe} G5:.5 G5:.5  G5 F#5:.5 F#5:.5 F#5 E5:.5 E5:.5  E5 D#5:.5 F#5:.5 E5:.5 F#5:.5 D#5  ${tip} ${toe} E5:.5 E5:.5  E5 F#5:.5 F#5:.5 F#5 G5:.5 G5:.5  G5 F#5:.5 D#5:.5 E5:2`);
  /** Every tune the levels can ask for. ch = one chord per bar. */
  const SONGS = {
    'jingle-verse': { t: verse, ch: 'C C C F F G G C C C C F F G G C' },
    'jingle-chorus': { t: chorus, ch: 'C C C C F C D G C C C C F C G C' },
    deck: { t: deck, ch: 'C C G C C C G C G C Em G C C F C' },
    king: { t: king, ch: 'G G C G G G C G G G C G D D G G' },
    plum: { t: plum, ch: 'Em Em G C Em B Em B Em Em G C Em B Em Em' },
    nick: { t: nick, ch: 'C G F C F C G G C G F C F C G C' },
  };

  let notes = [], chords = [];
  /** Lay out a level's music from its list: { at, song, skip, len, up (semitones), style }. */
  function score(list) {
    notes = []; chords = [];
    list.forEach((p, i) => {
      const song = SONGS[p.song], skip = p.skip || 0, up = p.up || 0, end = Math.min(list[i + 1] ? list[i + 1].at : Infinity, p.at + (p.len || song.t.beats - skip));
      for (const n of song.t.notes) { const b = p.at + n.b - skip; if (b >= p.at && b < end) notes.push({ b, m: n.m + up, len: n.len, style: p.style }); }
      song.ch.split(' ').forEach((c, k) => { const b = p.at + k * 4 - skip; if (b >= p.at && b < end) chords.push({ b, root: midi(c[0] + '3') + up, minor: c.endsWith('m') || c === 'D', style: p.style }); });
    });
    notes.sort((a, b) => a.b - b.b);
  }

  let ac = null, master, music, sfx, noiseBuf, playing = false, cursor = 0, pos = () => 0, rate = () => 1;
  let musicOn = true, soundOn = true;

  function unlock() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createDynamicsCompressor(); master.connect(ac.destination);
      music = ac.createGain(); music.gain.value = musicOn ? .5 : 0; music.connect(master);
      sfx = ac.createGain(); sfx.gain.value = soundOn ? .8 : 0; sfx.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }

  function osc(dest, type, f, t, len, vol, to) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + len);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + len + .03);
  }
  function hiss(dest, t, len, vol, freq, type = 'highpass') {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = 2;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + len);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * .5); s.stop(t + len + .02);
  }

  /** Called every frame: queue up the next sixth of a second of music. */
  function pump() {
    if (!ac || !playing || ac.state !== 'running') return;
    const beat = SPB / rate(), now = pos(), until = now + .17 / beat, t0 = ac.currentTime;      // running fast makes the beats shorter
    if (cursor < now - 1) cursor = now;
    const when = b => Math.max(t0, t0 + (b - now) * beat);
    for (const n of notes) {
      if (n.b < cursor) continue; if (n.b >= until) break;
      const len = Math.min(1.4, n.len * beat * 1.5), t = when(n.b);
      if (n.style === 'musicbox') { osc(music, 'sine', hz(n.m + 12), t, .9, .26); osc(music, 'sine', hz(n.m + 31), t, .16, .07); osc(music, 'triangle', hz(n.m), t, .3, .10); continue; }
      osc(music, 'triangle', hz(n.m), t, len, .30); osc(music, 'sine', hz(n.m + 12), t, len * .7, .13); osc(music, 'sine', hz(n.m + 24), t, .12, .05);
      if (n.style === 'big') osc(music, 'triangle', hz(n.m - 12), t, len, .14);
    }
    for (let h = Math.ceil(cursor * 2); h / 2 < until; h++) {
      const b = h / 2, t = when(b), bar = Math.floor(b / 4) * 4, inBar = b - bar;
      const c = chords.find(x => x.b === bar);
      hiss(music, t, .07, h % 2 ? .05 : .10, 7500);                       // sleigh bells
      if (h % 2 === 0) {
        const soft = c && c.style === 'musicbox';
        if (inBar % 2 === 0) osc(music, 'sine', 130, t, .16, soft ? .2 : .5, 45);      // drum
        else if (!soft) hiss(music, t, .12, .12, 1800, 'bandpass');
        if (c) osc(music, 'triangle', hz(c.root - 12 + (inBar % 2 ? 7 : 0)), t, .34, .34);
      } else if (c) for (const k of [12, c.minor ? 15 : 16, 19]) osc(music, 'sine', hz(c.root + k), t, .2, .05);
    }
    cursor = until;
  }

  const fx = {
    jump: t => osc(sfx, 'triangle', 330, t, .16, .22, 720),
    land: t => hiss(sfx, t, .08, .10, 900, 'lowpass'),
    star: (t, n) => { const m = [72, 74, 76, 79, 81, 84][n % 6]; osc(sfx, 'sine', hz(m + 12), t, .28, .20); osc(sfx, 'sine', hz(m + 24), t + .04, .22, .10); },
    gift: t => [72, 76, 79, 84].forEach((m, i) => osc(sfx, 'triangle', hz(m), t + i * .07, .4, .24)),
    bounce: t => { osc(sfx, 'sine', 180, t, .34, .34, 900); osc(sfx, 'triangle', 360, t + .03, .26, .12, 1500); },
    bonk: (t, n) => { osc(sfx, 'triangle', 300, t, .1, .34, 110); hiss(sfx, t, .06, .14, 900, 'lowpass'); osc(sfx, 'sine', hz(72 + [0, 2, 4, 7, 9, 12][(n - 1) % 6]), t + .07, .22, .24); },
    faster: t => [67, 72, 76, 79, 84].forEach((m, i) => osc(sfx, 'triangle', hz(m), t + i * .05, .2, .2)),
    slower: t => [79, 76, 72].forEach((m, i) => osc(sfx, 'triangle', hz(m), t + i * .08, .22, .16)),
    portal: t => { osc(sfx, 'sine', 240, t, .5, .26, 1100); hiss(sfx, t, .45, .08, 2500, 'bandpass'); },
    crash: t => { osc(sfx, 'triangle', 420, t, .42, .32, 70); hiss(sfx, t, .22, .25, 700, 'lowpass'); osc(sfx, 'sine', 620, t + .3, .25, .10, 900); },
    check: t => [79, 84].forEach((m, i) => osc(sfx, 'sine', hz(m), t + i * .09, .3, .18)),
    click: t => osc(sfx, 'triangle', 520, t, .07, .18, 780),
    win: t => [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => { osc(sfx, 'triangle', hz(m), t + i * .09, .9, .22); osc(sfx, 'sine', hz(m + 12), t + i * .09, .7, .10); }),
  };

  window.Sound = {
    unlock, pump,
    play(name, n) { if (ac && soundOn && ac.state === 'running') fx[name](ac.currentTime, n || 0); },
    score,
    start(getBeat, getRate) { pos = getBeat; rate = getRate || (() => 1); cursor = getBeat(); playing = true; },
    stop() { playing = false; },
    pause() { playing = false; if (ac) ac.suspend().catch(() => {}); },
    resume() { if (ac) ac.resume().catch(() => {}); cursor = pos(); playing = true; },
    set(m, s) { musicOn = m; soundOn = s; if (ac) { music.gain.value = m ? .5 : 0; sfx.gain.value = s ? .8 : 0; } },
  };
})();
