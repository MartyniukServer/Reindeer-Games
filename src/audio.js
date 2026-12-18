/*
 * All music and sounds are generated here: no audio files, nothing to license.
 * Melodies are public-domain carols: Jingle Bells (Pierpont, 1857), Deck the Halls (trad.), Good King Wenceslas (1582), Jolly Old Saint Nicholas (1800s),
 * Dance of the Sugar Plum Fairy (Tchaikovsky, 1892), Carol of the Bells (Leontovych, Shchedryk, 1914), God Rest Ye Merry, Gentlemen (trad., 1700s),
 * We Three Kings (Hopkins, 1857), Ding Dong Merrily on High (Branle de l'Official, Arbeau's Orchésographie, 1589),
 * The Twelve Days of Christmas (English, with Frederic Austin's tune of 1909), Up on the Housetop (Hanby, 1864), Silent Night (Gruber, 1818), Joy to the World (Mason, 1839),
 * in new arrangements. docs/LEVEL_DESIGN.md gives each level its own carol.
 *
 * Music follows the player's position in the level, so jumps stay on the beat after a retry.
 * Easy plays the sweet version (pump). Fast and Turbo play the same carol as techno (rave).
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
  // Carol of the Bells (Leontovych, Shchedryk, 1914). Three beats to a bar in the original; here each of its bars is squeezed into two of our beats.
  const hark = 'Bb4:.5 A4:.25 Bb4:.25 G4 ', pound = 'D5:.5 C5:.25 D5:.25 Bb4 ', down = (a, b, c) => `${a}:.25 ${a}:.25 ${a}:.5 ${b}:.5 ${c}:.5 `, merry = 'D4:.25 E4:.25 F#4:.25 G4:.25 A4:.5 Bb4:.5  C5:.25 D5:.25 C5:.5 Bb4 ';
  const bells = tune(`${hark.repeat(8)} ${pound.repeat(4)} ${hark.repeat(4)}  ${down('G5', 'F5', 'Eb5')} ${down('D5', 'C5', 'Bb4')} ${down('C5', 'D5', 'C5')} G4:.5 G4:.5 G4  ${merry} ${merry}  ${hark.repeat(6)} G4:4`);
  // God Rest Ye Merry, Gentlemen (trad., printed around 1760). It starts on the last beat of a bar, so the first bar is nearly empty. 20 bars: twice round is a whole level.
  const merryA = 'E4 B4 B4 A4  G4 F#4 E4 D4  E4 F#4 G4 A4  B4:3 ';
  const gentlemen = tune(`-:3 E4  ${merryA} E4  ${merryA} B4  C5 A4 B4 C5  D5 E5 B4 A4  G4 E4 F#4 G4  A4:2 G4 A4  B4:2 C5 B4  B4 A4 G4 F#4  E4:2 G4:.5 F#4:.5 E4  A4:2 G4 A4  B4 C5 D5 E5  B4 A4 G4 F#4  E4:4`);
  // We Three Kings (John Henry Hopkins Jr., 1857). In three in the original; here every bar of it lasts two of our beats, long-short, so it marches. The verse is 32 beats, the chorus the other 32.
  const threeKings = 'B4:1.5 A4:.5 G4:1.5 E4:.5  F#4:.5 G4:.5 F#4 E4:2 ', starOf = 'G4:1.5 G4:.5 G4:1.5 D4:.5  G4:1.5 E4:.5 G4:2 ';
  const orient = tune(`${threeKings} ${threeKings}  G4:1.5 G4:.5 A4:1.5 A4:.5  B4:1.5 B4:.5 D5:.5 C5:.5 B4  A4:.5 B4:.5 A4 G4:1.5 F#4:.5  E4:2 F#4:1.5 A4:.5  ${starOf} ${starOf}  G4:1.5 G4:.5 A4:1.5 B4:.5  C5:1.5 B4:.5 A4:1.5 B4:.5  ${starOf}`);
  /** Every tune the levels can ask for. ch = one chord per bar. */
  // Ding Dong Merrily on High: a French dance tune printed in 1589. Two bars of bells, then the long Gloria that runs down like a machine.
  const ding = 'Bb4 Bb4 C5:.5 Bb4:.5 A4:.5 G4:.5  F4:3 F4  G4 Bb4 Bb4 A4  Bb4:2 Bb4:2 ';
  const dingdong = tune(`${ding} ${ding}  F5:1.5 Eb5:.5 D5:.5 Eb5:.5 F5:.5 D5:.5  Eb5:1.5 D5:.5 C5:.5 D5:.5 Eb5:.5 C5:.5  D5:1.5 C5:.5 Bb4:.5 C5:.5 D5:.5 Bb4:.5
                         C5:1.5 Bb4:.5 A4:.5 Bb4:.5 C5:.5 A4:.5  Bb4:1.5 A4:.5 G4:.5 A4:.5 Bb4:.5 G4:.5  A4:1.5 G4:.5 F4 F4  G4 Bb4 Bb4 A4  Bb4:2 Bb4:2`);
  // The Twelve Days of Christmas: the first day, the second day, then the fifth with its five gold rings, counting back down to the partridge.
  // The two bars in 3/4 ('four calling birds, three French hens') are stretched to 4/4 here, so every bar has one chord.
  const partridge = 'C5 D5:.5 Bb4:.5 A4:.5 F4:.5 G4  F4:3 C4:.5 C4:.5 ';
  const twelve = tune(`C4 F4:.5 F4:.5 F4 E4:.5 F4:.5  G4:.5 A4:.5 Bb4:.5 G4:.5 A4:1.5 Bb4:.5  ${partridge}
                       C4:.5 F4:.5 F4:.5 F4:.5 F4 E4:.5 F4:.5  G4:.5 A4:.5 Bb4:.5 G4:.5 A4:2  C5 G4:.5 A4:.5 Bb4 A4:.5 Bb4:.5  ${partridge}
                       C4 F4:.5 F4:.5 F4 E4:.5 F4:.5  G4:.5 A4:.5 Bb4:.5 G4:.5 A4:2  C5:2 D5:.5 B4:1.5  C5:4
                       C5:.5 Bb4:.5 A4:.5 G4:.5 F4:2  Bb4 D4 F4:2  G4:.5 F4:.5 E4:.5 D4:.5 C4 A4:.5 Bb4:.5  ${partridge}`);
  // Up on the Housetop: the verse, then the 'Ho, ho, ho! Who wouldn't go!' chorus.
  const housetop = tune(`D5 D5:.5 E5:.5 D5 B4:.5 A4:.5  G4 B4 D5:2  E5 E5 D5 B4  A4 D5 D5:2  D5 D5:.5 E5:.5 D5 B4:.5 A4:.5  G4 B4 D5:2  E5 E5:.5 E5:.5 D5:.5 D5:.5 B4  A4 D5 G4:2
                         C5 C5 E5:2  D5 D5:.5 D5:.5 B4:2  A4 C5 C5:2  B4 D5:.5 D5:.5 G4 B4  D5 D5:.5 E5:.5 D5 B4  C5 D5 E5 -  D5 D5:.5 E5:.5 D5:.5 D5:.5 B4  A4 D5 G4 -`);
  // Silent Night (Franz Xaver Gruber, 1818), the tune as it is sung today. In 6/8 in the original: here each of its bars lasts four of our beats,
  // so its eighth notes are 2/3 of a beat long and swing against the kick.
  const silent = tune(`G4 A4:.3333 G4:.6667 E4:2  G4 A4:.3333 G4:.6667 E4:2  D5:1.3333 D5:.6667 B4:2  C5:1.3333 C5:.6667 G4:2
                       A4:1.3333 A4:.6667 C5 B4:.3333 A4:.6667  G4 A4:.3333 G4:.6667 E4:2  A4:1.3333 A4:.6667 C5 B4:.3333 A4:.6667  G4 A4:.3333 G4:.6667 E4:2
                       D5:1.3333 D5:.6667 F5 D5:.3333 B4:.6667  C5:2 E5:1.3333 -:.6667  C5 G4:.3333 E4:.6667 G4 F4:.3333 D4:.6667  C4:3.3333 -:.6667`);
  // Joy to the World: Lowell Mason's tune of 1839 ("Antioch", after Handel). In 2/4 in the original: here a quarter note is one beat,
  // so the hymn lasts 40 beats, and 'And heaven and nature sing' comes twice before the long run down.
  const joy = tune(`D5 C#5:.75 B4:.25 A4:1.5 G4:.5  F#4 E4 D4:1.5 A4:.5  B4:1.5 B4:.5 C#5:1.5 C#5:.5  D5:3.5
    D5:.5 D5:.5 C#5:.5 B4:.5 A4:.5 A4:.75 G4:.25 F#4:.5  D5:.5 D5:.5 C#5:.5 B4:.5 A4:.5 A4:.75 G4:.25 F#4:.5
    F#4:.5 F#4:.5 F#4:.5 F#4:.5 F#4:.25 G4:.25 A4:1.5 G4:.25 F#4:.25  E4:.5 E4:.5 E4:.5 E4:.25 F#4:.25 G4:1.5 F#4:.25 E4:.25
    F#4:.5 D5 B4:.5 A4:.75 G4:.25 F#4:.5 G4:.5  F#4 E4 D4:2`);
  const SONGS = {
    'jingle-verse': { t: verse, ch: 'C C C F F G G C C C C F F G G C' },
    'jingle-chorus': { t: chorus, ch: 'C C C C F C Dm G C C C C F C G C' },
    deck: { t: deck, ch: 'C C G C C C G C G C Em G C C F C' },
    king: { t: king, ch: 'G G C G G G C G G G C G D D G G' },
    plum: { t: plum, ch: 'Em Em G C Em B Em B Em Em G C Em B Em Em' },
    bells: { t: bells, ch: 'Gm Gm Eb Cm Gm Bb Eb Cm Gm Cm D D Gm Eb Cm Gm' },
    gentlemen: { t: gentlemen, ch: 'Em Em Em C B Em Em C B Am G Em D G B Em D G B Em' },
    orient: { t: orient, ch: 'Em B Em B Em G Am Em G C G C Em C G G' },
    dingdong: { t: dingdong, ch: 'Bb F Eb Bb Bb F Eb Bb Bb Cm Bb F Gm F Eb Bb' },
    silent: { t: silent, ch: 'C C G C F C F C G C G C' },
    joy: { t: joy, ch: 'D D A D D D D A D D' },
    housetop: { t: housetop, ch: 'G G C D G G C G  C Bm Am G G C G G' },
    twelve: { t: twelve, ch: 'F C Bb F  F C C Bb F  F C G C F Bb C Bb F' },
    nick: { t: nick, ch: 'C G F C F C G G C G F C F C G C' },
  };

  let notes = [], chords = [], hits = [], breaks = [];      // hits = the melody chopped up for techno, breaks = beats where a new part starts
  /** Lay out a level's music from its list: { at, song, skip, len, up (semitones), style }. */
  function score(list) {
    notes = []; chords = []; hits = []; breaks = list.map(p => p.at);
    list.forEach((p, i) => {
      const song = SONGS[p.song], skip = p.skip || 0, up = p.up || 0, end = Math.min(list[i + 1] ? list[i + 1].at : Infinity, p.at + (p.len || song.t.beats - skip));
      const low = song.t.notes.reduce((sum, n) => sum + n.m, 0) / song.t.notes.length < 70;      // a deep tune: techno plays it an octave higher, or the bass would hide it
      for (const n of song.t.notes) { const b = p.at + n.b - skip; if (b >= p.at && b < end) notes.push({ b, m: n.m + up, len: n.len, style: p.style, low }); }
      song.ch.trim().split(/\s+/).forEach((c, k) => { const b = p.at + k * 4 - skip; if (b >= p.at && b < end) chords.push({ b, at: p.at, root: midi(c.replace('m', '') + '3') + up, minor: c.endsWith('m'), style: p.style }); });
    });
    notes.sort((a, b) => a.b - b.b);
    // Techno does not like long notes: play them again and again in the off-beat pattern long-short-long
    for (const n of notes) for (let bar = 0; bar < n.len; bar += 2) for (const k of n.len < 2 ? [0] : [0, .75, 1.5]) if (bar + k < n.len) hits.push({ ...n, m: n.m + (n.low ? 12 : 0), b: n.b + bar + k, len: Math.min(n.len, n.len < 2 ? 1 : .6) });
  }

  let ac = null, master, music, sfx, noiseBuf, playing = false, cursor = 0, pos = () => 0, rate = () => 1, mode = 'easy', band = null;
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
    if (mode !== 'easy') { rave(until, when, beat); cursor = until; return; }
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

  /*
   * Techno. A thumping kick on every beat; everything else dips for a moment on each kick (duck), which makes it pump.
   * Fast has chord stabs, Turbo has a racing run of quick notes instead. A new part opens with two bars without the kick, then it drops back in.
   */
  function newBand() {
    const gain = (v, to) => { const x = ac.createGain(); x.gain.value = v; x.connect(to); return x; };
    const tone = (f, q, to) => { const x = ac.createBiquadFilter(); x.type = 'lowpass'; x.frequency.value = f; x.Q.value = q; x.connect(to); return x; };
    const out = gain(.8, music), duck = gain(1, out), bass = tone(700, 5, duck), lead = tone(4200, 1, duck), echo = ac.createDelay(1), back = gain(.34, duck);
    lead.connect(echo); echo.connect(back); back.connect(echo);
    band = { out, duck, bass, lead, echo };
  }
  function dropBand() { if (!band) return; const b = band; band = null; b.out.gain.setTargetAtTime(0, ac.currentTime, .03); setTimeout(() => b.out.disconnect(), 300); }
  /** Rushing wind that gets louder and higher: something is about to happen. */
  function riser(t, len) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.5;
    f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(7500, t + len); g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.22, t + len); g.gain.linearRampToValueAtTime(0, t + len + .03);
    s.connect(f); f.connect(g); g.connect(band.out); s.start(t); s.stop(t + len + .05);
  }
  /** Short and punchy: the pitch falls fast, then a low thump is left. */
  function kick(t) {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(52, t + .06);
    g.gain.setValueAtTime(.5, t); g.gain.setValueAtTime(.5, t + .04); g.gain.exponentialRampToValueAtTime(.001, t + .17); o.connect(g); g.connect(band.out); o.start(t); o.stop(t + .22);
    osc(band.out, 'triangle', 1400, t, .02, .3, 300);
  }
  function rave(until, when, beat) {
    if (!band) newBand();
    const { out, duck, bass, lead, echo } = band, turbo = mode === 'turbo', frantic = beat < .3;      // past 200 beats a minute the quick notes would only blur
    echo.delayTime.setTargetAtTime(beat * .75, ac.currentTime, .05);
    for (const n of hits) {
      if (n.b < cursor) continue; if (n.b >= until) break;
      const t = when(n.b), len = Math.max(.16, n.len * beat * 1.1), f = hz(n.m);
      if (n.style === 'musicbox') { osc(lead, 'triangle', f * 2, t, len * 1.3, .34); osc(lead, 'square', f, t, len, .13); continue; }
      osc(lead, 'sawtooth', f * 1.004, t, len, .27); osc(lead, 'sawtooth', f * .996, t, len, .27); osc(lead, 'square', f, t, len, .12);
      if (n.style === 'big') osc(lead, 'sawtooth', f * 2, t, len * .8, .13);
    }
    for (let q = Math.ceil(cursor * 4 - 1e-6); q / 4 < until; q++) {
      const b = q / 4, t = when(b), bar = Math.floor(b / 4) * 4, inBar = b - bar, on = q % 4, c = chords.find(x => x.b === bar);
      const quiet = !!c && c.at > 0 && c.style === 'musicbox' && b - c.at < 8, next = breaks.find(x => x > b);
      if (next && b === next - 4) riser(t, beat * 4);
      if (next && b >= next - 2) hiss(out, t, .07, .05 + .06 * (b - next + 2), 1900, 'bandpass');            // drum roll into the next part
      if (b > 0 && breaks.includes(b)) hiss(out, t, 1.1, .34, 5200);                                          // crash
      if (on === 0 && !quiet) {
        kick(t);
        duck.gain.setValueAtTime(.38, t); duck.gain.linearRampToValueAtTime(1, t + beat * .6);
        if (inBar % 2 === 1) { hiss(out, t, .16, .62, 1700, 'bandpass'); hiss(out, t + .014, .12, .4, 2600, 'bandpass'); }      // clap
      }
      if (on === 2) hiss(out, t, .1, quiet ? .12 : .3, 7800);
      else if (turbo && !frantic && on % 2) hiss(out, t, .035, .12, 9000);
      if (!c) continue;
      bass.frequency.setTargetAtTime(quiet ? 420 : 650 + 650 * (1 - Math.cos(b / 16 * Math.PI * 2)), t, .05);
      if (quiet) { if (inBar === 0) osc(bass, 'sawtooth', hz(c.root - 12), t, beat * 4, .22); } else if (frantic ? on === 2 : on) osc(bass, 'sawtooth', hz(c.root - (on === 2 ? 0 : 12)), t, beat * (frantic ? .42 : .26), .24);
      const third = c.minor ? 3 : 4;
      if (turbo) { if (!frantic || on % 2 === 0) osc(lead, 'square', hz(c.root + 12 + [0, 7, 12, 12 + third, 19, 12 + third, 12, 7][(frantic ? q / 2 : q) % 8]), t, beat * .28, .07); }
      else if ([0, 3, 6, 8, 11, 14].includes(inBar * 4)) for (const k of [12, 12 + third, 19]) osc(lead, 'sawtooth', hz(c.root + k), t, beat * .3, .07);
    }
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
    splash: t => { hiss(sfx, t, .5, .34, 1100, 'bandpass'); hiss(sfx, t + .12, .5, .16, 3200, 'bandpass'); osc(sfx, 'sine', 420, t, .3, .2, 90); },
    crack: t => { hiss(sfx, t, .05, .3, 3600, 'bandpass'); hiss(sfx, t + .07, .04, .22, 2500, 'bandpass'); hiss(sfx, t + .34, .34, .12, 1000, 'bandpass'); },      // snap, snap... splosh
    chase: t => { hiss(sfx, t, 2.4, .5, 130, 'lowpass'); osc(sfx, 'triangle', 70, t, 1.8, .3, 42); },
    racer: t => { [0, .16].forEach(d => { osc(sfx, 'square', 880, t + d, .09, .09, 660); osc(sfx, 'triangle', 880, t + d, .1, .2, 660); }); hiss(sfx, t + .3, .7, .16, 1500, 'bandpass'); },      // honk honk... whoosh
    gust: t => { hiss(sfx, t, .9, .22, 900, 'bandpass'); hiss(sfx, t + .15, .8, .12, 2200, 'bandpass'); },
    portal: t => { osc(sfx, 'sine', 240, t, .5, .26, 1100); hiss(sfx, t, .45, .08, 2500, 'bandpass'); },
    lucky: t => { hiss(sfx, t, .12, .2, 700, 'lowpass'); [76, 83, 88, 95].forEach((m, i) => osc(sfx, 'sine', hz(m), t + .05 + i * .06, .4, .24)); },      // bump... ting-a-ling
    twirl: t => { osc(sfx, 'triangle', 480, t, .2, .2, 1150); hiss(sfx, t, .24, .12, 2600, 'bandpass'); },
    crash: t => { osc(sfx, 'triangle', 420, t, .42, .32, 70); hiss(sfx, t, .22, .25, 700, 'lowpass'); osc(sfx, 'sine', 620, t + .3, .25, .10, 900); },
    check: t => [79, 84].forEach((m, i) => osc(sfx, 'sine', hz(m), t + i * .09, .3, .18)),
    click: t => osc(sfx, 'triangle', 520, t, .07, .18, 780),
    win: t => [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => { osc(sfx, 'triangle', hz(m), t + i * .09, .9, .22); osc(sfx, 'sine', hz(m + 12), t + i * .09, .7, .10); }),
  };

  window.Sound = {
    unlock, pump,
    play(name, n) { if (ac && soundOn && ac.state === 'running') fx[name](ac.currentTime, n || 0); },
    score,
    /** pace = 'easy', 'fast' or 'turbo' */
    start(getBeat, getRate, pace) { pos = getBeat; rate = getRate || (() => 1); mode = pace || 'easy'; dropBand(); cursor = getBeat(); playing = true; },
    stop() { playing = false; dropBand(); },
    pause() { playing = false; if (ac) ac.suspend().catch(() => {}); },
    resume() { if (ac) ac.resume().catch(() => {}); cursor = pos(); playing = true; },
    set(m, s) { musicOn = m; soundOn = s; if (ac) { music.gain.value = m ? .5 : 0; sfx.gain.value = s ? .8 : 0; } },
  };
})();
