# Reindeer Dash: technical notes

## Quick start
- Static site. No build step, no packages, no server code. Live: https://martyniukserver.github.io/Reindeer-Games/ (GitHub Pages serves `main`; a push goes live in a minute or two).
- Play locally: double-click `index.html`, or use the `reindeer-dash` preview (port 8137).
- After any change to `levels/`, `src/sim.js` or `src/render.js` run `node tests/names.js` (a second entry with an old name silently replaces the first). After any change to `levels/` or `src/sim.js` run `node tests/solve.js` (about ten minutes for all levels, normal and Turbo), `node tests/checkpoints.js`, `node tests/enemies.js` and then `node tests/skills.js` (it uses the solutions that `solve.js` writes).
- After changing any file that browsers cache, raise its `?v=` number in `index.html` (pictures: `VERSION` in `src/render.js`).

## Architecture
Plain scripts loaded in order, no modules, so the page also works from `file://`.

| File | Job |
|---|---|
| `src/sim.js` | Rules and physics only. Fixed 120 steps a second. Runs in the browser and in Node. Returns events (jump, land, star, portal, crash, win) |
| `levels/*.js` | One file per level, as data placed in musical beats (120 BPM, 160 px per beat). Script order in `index.html` is the level order; the picker builds itself from them |
| `src/render.js` | Canvas drawing. Reads the sim, never changes it. World is always 540 units tall. Scenes are layer strengths that crossfade. Pictures load in packs (`CORE`, then `PACKS[level id]`, then the chosen reindeer): `View.need(level, hero)`, then `View.ready(level, hero)`. Every new picture must be listed in a pack. `HEROES` lists the playable reindeer |
| `src/audio.js` | All sound is synthesized. Public-domain carols in `SONGS`; each level lists which parts play when (`music`) |
| `src/main.js` | Loop, input, menus, level picker, reindeer picker, full screen, saving (`localStorage` key `reindeerDash.v1`) |
| `manifest.json` | Makes "Add to phone" / Add to Home Screen open full screen, sideways |
| `classic.html` | The previous game (3 old courses + Santa Delivery) unchanged except a Back link. `#santa` starts Santa mode. Uses the SVGs in `assets/{backgrounds,characters,collectibles,obstacles,portals,terrain}` |
| `tests/solve.js` | Robot player: proves the level can be finished, measures tap windows, writes `tests/solution-<level id>.json` and `-turbo.json`. One level only: `node tests/solve.js tinsel`, one course only: add `turbo` or `normal` |
| `tests/checkpoints.js` | Proves practice checkpoints never trap the player |
| `tests/enemies.js` | Proves every hazard and enemy really stops the player, and that the run-under ones do not |
| `tests/skills.js` | Proves the reindeer's skills are fair on every level. One level only: `node tests/skills.js thin-ice` |
| `tools/move_beats.js` | Moves and reorders whole stretches of a level file: `node tools/move_beats.js levels/x.js 75-83:-64 43-74:+32` (line ranges, beats to move) |

### Enemies
Defined in `ENEMIES` in `src/sim.js`; `enemyAt(enemy, playerX)` says where one is. **Position is always a function of the player's x, never of time or chance**, so every attempt is identical and the solver can prove the level. In level files `b` is the beat where player and enemy meet. Everything with a face (`STOMP`) can be landed on: it is flattened, the player bounces (higher when holding) and may jump once more in the air (`s.again`). Without that second jump, landings on Turbo lead straight into the next obstacle. Moves: walk (back and forth), slide, hop, pop (crate), swing (wreath, hanging cane), swoop (bat: dives to height `h` where you meet), throw (snowballs and presents are separate enemies made from `throws`). A new enemy needs: a row in `ENEMIES`, its pictures in the level's pack, and poses in `enemy()`. Drawings are chosen in `enemy()` in `render.js`; enemy art faces left.

### Frostbite Caverns (level 6)
- `cave: true` in a level file = knitted ceiling over the whole level. It is the only level with two flights, so never assume one `fly` and one `run` portal.
- Falling icicles (`drop` in `HAZARDS`): `fallen(h, x)` and `hazardY` work out the fall from the player's x. Growing ice spikes and cracking ice (`ice` platforms) are only drawn that way: the rules see full-size spikes and solid ice.
- Everything is blue on blue here, so dangers get a wider orange rim (`polish`) and the scenery a dark violet tint.
- `LOOK` in `render.js`: enemies that share drawings (hopper = crystal, bigfoot = yeti).

### Thin Ice (level 7)
- `water: true` in a level file = every gap is open water: falling in is a splash (`by: 'lake'`, depth `C.LAKE`), drawn in two layers by `water()` (dark lake behind, see-through layer in front of everything).
- `thin` (sheet of ice) is solid in the rules; cracking, breaking and sinking are only drawn (`thinIce`). `floe` really moves: `Sim.surface(p, x)` gives its height, it sinks `sink` px while he crosses it, and he rides it down. Always use `surface`, never `p.y`, for where a platform is. Anything standing on a `thin` sheet sinks with it (`h.on`).
- `chase: { from, to }` = giant snowball behind him, drawn only. It falls into the first gap after `from`, so there must be one.
- A yeti's throw must start close enough to be seen: keep the thing he throws within about 2.3 beats of him.

### Blizzard Blitz (level 8)
- `slopes` in a level file tilts the picture only: `lean()` in `render.js` turns everything in front of the backdrop around the player's feet. **The rules stay flat**, so a slope never changes what is possible. Anything that fills the screen inside that turn must reach 200 px past both sides; things hanging from the sky use `skyAt(x)`.
- Faster downhill = ordinary `speed` events (1.2), drawn as ski flags because of `flags: true`. Between them use `quick(n, ...)` in the level file instead of `jump(n, ...)`.
- `racer` (move `race`) comes from BEHIND at twice the player's speed. The red "!" (`warning()`) is not a hint and shows on every speed: without it nobody could know. Keep other obstacles 2 beats away from where you meet. Past that point he hops over obstacles, which is only drawn.
- `gust(b, w, push)` = wind while flying, added to lift and fall. 620 works both ways.
- `digger` = the snowman's drawings behind a heap of snow. In the rules he is full size all the time.
- `chase` with `avalanche: true` = wall of snow behind him, drawn only. It ends at `to`, which must be the start of a gap. Rope bridges after `from` are torn away behind him.
- `icefall` = `drop` like the icicles, but it hangs from the clouds and lands as a heap.

### Workshop Mayhem (level 9)
- `belts: true` = the fast stretches (`speed` events, 1.2, `quick()` in the level file) are drawn as conveyor belts on the floor (`conveyors()`), not candy arches. `ledge: 'belt'` = ledges are small belts. `pads: 'objects/giftpad-'` = the bouncy pads are presents.
- `floors: true` = the floor changes with the scene (metal blocks, red crates) even without a gap. Older levels do not set it, so they look as before.
- `press` and `hammer` pound to the music, but that is only drawn: from 1.5 beats before him they are shut / lying on the floor, and that is what their boxes are. The hammer's head lies in front of its stand, so `hammer(n)` in the level file sits .11 beat further on than `jump(n)`.
- `lift` = a belt on ropes that goes UP by `rise` while he crosses it: a floe with negative `sink` (`Sim.surface`). It moves less than 4 px a step, so he rides it.
- `machines(b, y, gap)` = flying gate: metal blocks with spikes from below and from the ceiling (`column()` in sim.js). Plain rectangles in the rules.
- Enemies: `nutcracker` (walk), `robot` (slide: marches at you), `jester` (throw, ammo `present`), `jack` (pop, the jack-in-the-box), `bauble` (swing: run under it).
- Music: Ding Dong Merrily on High (1589). The design asked for the Nutcracker March, but no written-out melody could be found to check it against, and it is not played from memory.

### Gingerbread Gauntlet (level 10)
- `crumble: true` = `ice` bridges (`cookies(b, w, h)` in the level file) are cookie blocks that crumble and fall behind him (`cracking()` draws `terrain/crumble-1..4`). In the rules they are solid, as in Frostbite Caverns.
- `springs: true` = bouncy pads are springs: squashed for a moment, then stretched (`objects/spring-1..3`). `ledge: 'icing'`.
- `column: [block, cap]` = the flying gates (`machines`) drawn with other pictures: cookie blocks and cookie spikes, turned upside down when they hang.
- Enemies: `cookieman` (walk), `mallow` (hop), `cupcake` (slide: runs at you), `mintroll` and `gumball` (roll). Dangers: `gspike-1..3`, `gbox-1..2`, spinning `mintsaw`, `cookiesaw`, `pinwheel` (flying).
- Music: The Twelve Days of Christmas, tune from a 1970 BBC school songbook (Frederic Austin's 1909 tune). The two 3/4 bars are stretched to 4/4.

### Midnight Express (level 11)
- `roofs: true` = `roof(b, w, h, c)` platforms are knitted roofs (`rooftop()` in render.js: `roof` or `roof2` picture, a dark house below) instead of Tinsel Town's houses. The rooftop passages copy Tinsel Town's layout, which the robot had already proven. `ledge: 'beam'`.
- `stack(b, n, h)` = a big chimney stack to fly over (picture `stack-n`, n 1-4). Chimneys (`chim-*`) smoke: drawn only (`effects/smoke-1..8`).
- `ornfall` = a `drop` hazard like the icicles: an ornament hangs on a string from the top of the screen, falls, and lies in a puff of snow (`ornfall()` in render.js).
- Enemies: `cat` (walk), `owl` and `giftbird` (swoop; the winged present uses its flying drawings for the dive too, via `HOP`), `postelf` (throws presents), `dashelf` (race: comes from behind; drawings shared with postelf through `LOOK`), `lantern` (swing: run under it).
- The backdrop is cut through the middle of the moon before it is mirrored, so there is one moon instead of two side by side.
- Music: Up on the Housetop (Hanby, 1864).
- Chord lists (`ch` in `SONGS`) may have extra spaces between groups. Until 2026-12-17 a double space counted as a silent bar, so the chords of Levels 10 and 11 ran one bar late.

### Aurora Ascension (level 12)
- Three flights (16-50, 78-127, 150-184). The knitted ceiling is drawn over every flight now, not only the first (levels with one flight look the same).
- `islands: true` = `roof(b, w, h)` platforms are floating ice islands (`terrain/astrip`, nothing below them). `ledge: 'icebar'`. `column: ['hazards/ablock', 'hazards/acap']` = the flying gates are ice blocks with crystal tips.
- `portal: 'effects/aportal-'` = the fly and run portals are a turning ring of northern lights (8 drawings) instead of the usual arches.
- `cgate` (crystal gate) grows out of the snow as he comes and sinks back after him: only drawn, the rules see it full size. `aflake` = spinning snowflake in the air.
- Swooping enemies: `high` below 0 comes up from below (`wisp`), `high: 0` flies straight at you (`sprite`, the star sprite), `snowowl` dives from above like the other owls. They lean the right way (`Math.sign(m.high)`).
- Scenery can float: `LIFT` in render.js says how high above the ground a prop hangs (islands, clouds, the moon). `curtain` = the northern lights (`effects/aurora-1..8`) rippling across the sky.
- Music: Silent Night (Gruber, 1818), the tune as sung today. Its 6/8 bars last 4 beats each, so its eighth notes are 2/3 of a beat. The last verse is 2 semitones higher (`up: 2`).

### Sweater Overload (level 13)
- Six sweaters take turns (red, purple, blue, green, cream, candy cane): scenes `sred`..`scane`, each with its own ground (`swg-*`, `floors: true`) and its own carol. The four backdrops (`sw-red`, `sw-purple`, `sw-blue`, `sw-green`) are drawn to the bottom of the screen.
- Music is a medley of carols the game already has (`music` parts with `song`, `skip`, `len`): no new tune.
- `arrows: true` = the fast stretches (`speed` 1.2, `quick()`) get neon arrows on the floor, not over holes. Five short flights with `machines` (`column: ['hazards/swblock', 'hazards/swcap']`) and spiky snowflake mines (`swmine`).
- `scane` has `fireworks`: bursts (`effects/fw-1..5`) in the sky, drawing only.
- Enemies: `monster` (slide: charges at you), `octopus` (walk, 7 frames), `rorn` (red ornament, hop), `gorn` (green ornament, swing: run under it). Dangers: `swspike-1..5`, spinning `swsaw`, `zap` (lightning flickers, 3 drawings; kept small so the tap window stays 233 ms).

### The Night Before Christmas (level 14, the finale)
- 200 beats, five parts of 40 (Joy to the World is 40 beats, played five times, the last two 2 semitones higher): village, toys, ice, one long night flight, sunrise.
- Mostly enemies and dangers of the earlier levels with their own rules and pictures: after `PACKS`, one line adds every earlier picture whose name matches a list (`enemies/walker-`, `hazards/ornfall`, `objects/arch-`, `effects/fw-` ...). To bring back another one, add its name there.
- New: `gifts: true` = `roof` platforms are a row of whole presents (`presents()`), `pads: 'objects/fspring-'` (c = 1..3), `finish: 'objects/fgate'`, `sleigh: true` = Santa's sleigh ahead of him over the last 18 beats, slower than he runs, so he reaches it at the finish (drawn only). `dawn` scene layer: warm light and the sun (`effects/sun-1..3`, drawn with 'screen' so its dark paper melts into the sky).
- New enemies: `fairy` (swoop from above, flying drawings also used for the dive via `HOP`), `flamp` (lantern, swing). Dangers: `fgift-1..3`, `fdrum`, `fhorse`, `fsaw-1..3` (only on the fast stretches: at normal speed the tap window is too short), `fmine-1..3`.
- The backdrop is cut through the moon and through the workshop's gear door before it is mirrored: one moon, one workshop.

### Christmas Movie Collection
- A level with `movie: '...'` goes on the second shelf of the level picker (`SHELVES` in `main.js`, choice saved as `save.shelf`). Numbers and the Next button stay on their own shelf (`after()`). The plan for all 18: `docs/movie-collection-plan.md`.
- `hero: 'kevin'` in a level file = who runs there, whatever reindeer was picked (`runner()` in `main.js`). Heroes with `only` in `HEROES` never show in the reindeer picker. Such a hero has no skill.
- **Booby Trap Blitz** (Home Alone): Kevin has no flying drawings, so the level has no flights. `roofs: [..]` = `roof(b, w, h, c)` uses picture `c` of the list (`rooftop()`), `ledge: 'hshelf'`, `pads: 'objects/hpad-'` (armchair), `slick: true` = the fast stretches are drawn as an iced floor. Scenes `hstreet`, `hliving`, `hkitchen`, `hcellar`, `hroof`, `hyard` over the `house` backdrop (`room` and `cellar` darken it).
- Enemies: `harry` (walk), `marv` (slide), `spider` (hop), `pcan` (swing). Dangers: `hpaint-1..4`, `htoy-1..3`, `hball-1..4`, `iron` (drop: hangs on a cord, falls, drawn by `iron()`), `bshelf` (tips over in front of him: only drawn, the rules see the heap). Burglars burst into feathers when flattened.
- Art: `tools/build_booby_trap.py` from `assets/source/2026-12-17-batch10`. Kevin: `heroes/kevin` → `build_borders.py kevin` → `bordered/kevin` (4 running drawings only; no `build_gallop`).
- Music: Carol of the Bells (`bells`), three times.
- **Holiday Meltdown** (Christmas Vacation): the picked reindeer plays, the Griswolds are the enemies. `roofs: ['vsnow', 'vroof', 'vdeck']`, `ledge: 'vgutter'` (rain gutters with lights), `pads: 'objects/vpad-'` (snow pile). Backdrop `griswold` (cut through the moon and mirrored).
- Scene layers: `unlit` darkens the street (the lights are not on yet), `garland` = strings of lights across the sky that blink on every beat (`effects/vlights-1..5`). The last scene `vlit` has neither darkness nor dim lights: the whole street lights up, with fireworks.
- `sled: { from, to }` = he rides a sled down the hill (`objects/vsled` under him, `vspray` snow behind, one gallop drawing held still): drawing only, with `slopes` and the usual fast `speed` stretch. Only arrows mark where the fast part starts.
- Enemies: `clark`, `eddie`, `art` (walk, 4 steps), `aunt` (throw, ammo `pie`, which wiggles like a present), `squirrel` (race: from behind), `vsled` (slide: runaway sled). Dangers: `ladder` and `xtree` tip over like `bshelf` (6 drawings; one rule in `render.js` for all three), `vtangle-1/2`, `vpost-1/2` (boxes kept small for the tap windows), `vwire` (sparks, `effects/vspark-1..8`).
- Art: `tools/build_holiday_meltdown.py` from `assets/source/2026-12-17-batch11` (the tools read the `.png` copies of the sheets there). Music: Deck the Halls, Jingle Bells chorus, Deck the Halls 2 semitones up.
- **Rooftop Rescue** (The Santa Clause): the picked reindeer helps Santa on Christmas Eve. Pattern: run, fly early (22-34), roofs, the fast magic passage (81-104), the workshop, fly with Santa late (140-164), land home. `roofs: ['swork', 'sroof']`, `ledge: 'sfloat'` (floating ledges with lights), `floors: true`. Backdrops `santa-1..3` (each cut through its moon and mirrored).
- `portal: 'objects/sportal-', portals: 2` = the fly and run portals are a magic fireplace with 2 drawings, drawn at the picture's own shape (without `portals` it is Aurora's 8-drawing ring). `baubles: [..]` = the ornaments over the flying gates (`chimneys`) use these pictures instead of `town/ornament-1..4`.
- Enemies: `bernard`, `bear` (walk), `gelf` (throw, ammo `sgift`), `gelfgirl` (race: from behind), `srobot`, `strain` (slide: marches / rolls at you), `sorn` (swing: run under it), `sball` (roll, not used yet). The flights reuse `giftbird`. Dangers: `chim-s1..3` (smoke), `sdish` (blinks), `sramp`, `sfan` (spins), `spress` (pounds like `press`: shut from 1.5 beats before him), `giftfall` (drop: falls out of the sky with a shadow first, drawn by `giftfall()`).
- Art: `tools/build_rooftop_rescue.py` from `assets/source/2026-12-17-batch11` (sheets 11, 12, 14, 15, 27, 29, 30). Music: Up on the Housetop, Jolly Old Saint Nicholas, Up on the Housetop 2 semitones up.
- **Nightmare Noel** (The Nightmare Before Christmas): the picked reindeer finds the way out of Halloween Town. Pattern: two flights early (10.5-24.5, 46-61.5), then a long run: fast down the spiral hill (`slopes`, `arrows`), gothic roofs, toy workshop, haunted forest, Christmas Town. `roofs: ['nroof']`, `ledge: 'nledge'`, ground skins `nknit` (purple knit), `nroof`, and the old red sweater `ground` in Christmas Town. Backdrops `nightmare-1` (Halloween Town, cut through Jack on the moon) and `nightmare-2` (Christmas Town, cut through the big tree), both from one sheet, made by `mirrored(a, b)`.
- `portal: 'effects/nportal-', portals: 3` = a turning swirl. `baubles: ['hazards/npump']` = pumpkins hang over the chimney gates.
- No sheet of bad guys exists for this movie yet, so they come from the danger and effects sheets: `nghost` (walk, floats up and down: `bounce`), `zero` (race, from behind; his nose is the fixed point of his drawings), `nchomp` (pop: a present that snaps its jaws), `jackfly` (swoop `high: 0`, flies straight at you), `nbat` (swoop from above), `npump` (swing). Swooping enemies with only 3 drawings use `FLAP3` in `HOP`. Dangers: `ntomb-1..4`, `npkn-1..3`, `ngift-1..3`, `nspin` (spins in the air, `r`), `nbones` (a heap of bones that builds itself into a fence as he comes and falls apart behind him: drawn only, the rules see the whole fence).
- Art: `tools/build_nightmare_noel.py` (sheets 16-20 of batch11). Music: We Three Kings as a music box, God Rest Ye Merry Gentlemen, Joy to the World.
- **Runaway Railway** (The Polar Express): the picked reindeer rides the train to the North Pole. Pattern: a long run (station, dining car, carriage roofs), fly over the mountains (61.5-80.5), tunnels and bridges, fast over the frozen lake (`slick`), fly under the northern lights (131-147.5), the North Pole station. `roofs: ['pcar']` (carriage roofs), `ledge: 'pledge'` (floating ice), `column: ['hazards/pblock', 'hazards/pcap']`, `portal: 'effects/pportal-', portals: 4` (a glowing sleigh bell), `cracks: 'terrain/pcrack-'` = the `ice` slabs crack with these drawings instead of `terrain/crack-`.
- Enemies: `conductor` (walk, 3 steps), `hobo` (race: along the roofs from behind), `waiter` (throw, ammo `pcocoa`: a mug of hot chocolate), `ploco` (slide: the runaway engine, drawn like `strain`), `pticket` (swoop `high: 0`, a golden ticket), `pbell` (swing). Dangers: `pcase-1..4` (suitcases), `pbox` (hatbox), `pgift`, `pmug-1/2`.
- Art: `tools/build_polar_express.py` from `assets/source/2026-12-18-batch12` (polar-1..6). Music: Jingle Bells, verse then chorus, the last chorus 2 semitones up.
- **The Great Gift Heist** (How the Grinch Stole Christmas): the picked reindeer gets Whoville's presents back. Pattern: streets and crooked roofs, fly over Whoville (51.5-63.5), the square, fly up Mt. Crumpit (87.5-106.5), the Grinch's cave, a fast sleigh ride down the mountain (134.5-155.5), Christmas morning (blinking `garland`). `roofs: ['grroof1', 'grroof2', 'grroof3']`, `ledge: 'grledge'`, `column: ['hazards/grblock', 'hazards/grcap']`, `portal: 'effects/grportal-', portals: 6` (one swirl, turned).
- `sled: { from, to, pic }`: `pic` = another sled picture (`objects/grsled`, the Grinch's sleigh), drawn at its own shape. Backdrops `grinch-1` (Whoville) and `grinch-2` (Mt. Crumpit) are both cut through the moon; the painting is very bright, so it is tinted hard (`TINT`). The sun (`dawn`) and `fireworks` show as pale squares on such a bright sky: do not use them on it.
- Enemies: `grinch` (throw, ammo `grslide`: a present that slides along the snow, `slides: true`), `max` (race, from behind), `grwalk` (walk, 7 steps), `grchomp` (slide: bites and charges), `grspring` (hop on a spring), `grroll` (roll), `grfly` (swoop `high: 0`, a flying present), `grbell`, `grstar`, `grwreath` (swing). Dangers: `grbox`, `grorn`, `grsock`, `grsack-1..3`, `grpile-1..4`, `grvac` (box kept small for the tap window). Things thrown with `slides` now use their own picture (`hazards/<name>`).
- Art: `tools/build_gift_heist.py` (grinch-1..6 of batch12). Music: Dance of the Sugar Plum Fairy as a music box (sneaking), Good King Wenceslas, Deck the Halls 2 semitones up.
- **Christmas in the Big City** (Elf): the picked reindeer leaves Santa's workshop for New York. Pattern: workshop and North Pole on foot (0-39), fly south early (39.5-51.5), the streets and roofs, a fast mailroom on conveyor belts (97.5-118.5, `belts: true`), the department store with bouncy pads, a snowball fight in Central Park, fly over the skyline late (168.5-184.5), a short run home. `roofs: ['eroof']`, `ledge: 'ecane'` (candy-cane ledges), `pads: 'objects/epad-'` (1 = elf shoe on a spring, 2 = maple syrup), `column: ['hazards/eblock', 'hazards/ecap']`, `portal: 'effects/eportal-', portals: 3` (the revolving door, turning). Backdrops `elf-1` (North Pole), `elf-2` (Central Park and the skyline, cut through the Empire State Building) and `elf-3` (the department store).
- No sheet of characters exists for Elf, so the elves, the wind-up robot, the toy bear and the winged presents are Rooftop Rescue's: one line after `PACKS` adds their pictures. New enemies drawn with them: `eelf` (throws snowballs `esball`, drawings of `gelf` through `LOOK`). Own enemies: `etaxi` (slide: a taxi charges at you, one drawing), `esnow` (roll), `elamp`, `estar`, `eorn` (swing). Dangers: `esyrup`, `ecookie`, `epancake`, `egum`, `enews`, `email`, `etrash`, `egift`, `egifts`, `ebar`, `etree-1..3`.
- Bouncy pads are drawn 66 x 58 whatever the picture, so a pad picture sits on a canvas of that shape. Pads are drawn only if their name is in the gold-rim rule in `render.js` (`/^objects.(gumdrop|...)/`): add every new pad picture there. Until 2026-12-18 the finale's springs (`fspring`) were missing from it and so were invisible.
- Art: `tools/build_big_city.py` (elf-1..5 of batch12). Music: Jolly Old Saint Nicholas as a music box, Jingle Bells chorus, Deck the Halls, Jingle Bells chorus 2 semitones up.
- **Toy Store Stampede** (Jingle All the Way): `hero: 'turbo'` = Turbo-Man runs, whatever reindeer was picked, and flies with his jetpack (so this level does fly). Pattern: three flights (an early hop 15.5-27.5, out of the store 71.5-90.5, the finale through the parade 153.5-172.5), a fast stretch on the street (102.5-123.5, `arrows: true`). `roofs: ['jshelf']` (toy shelves), `ledge: 'jledge'`, `column: ['hazards/jblock', 'hazards/jcap']` (toy crates with a comic burst), `portal: 'effects/jportal-', portals: 3` (a ring of golden sparks, turned). Backdrops `jingle-1` (the toy store) and `jingle-2` (the street with the parade), both from `2026-12-17-batch11/28-jingle-backdrop`, cut through the big tree.
- Turbo-Man in `HEROES` (`only: 'toy-store'`): 7 running drawings, 4 jumping (`air`), 8 flying (climb, up, 4 level, 2 down), 3 falling over, 4 cheering. `tools/build_toy_store.py` writes `heroes/turbo`, then `build_borders.py turbo` writes `bordered/turbo` (it reads `assets/game/heroes`, so copy the first into the game before running it). Grown-ups are drawn about his size (scale .8), or he looks like a child next to them.
- Enemies: `howard` (race, from behind), `myron` (throws Turbo-Man boxes `jtbox`, which wiggle like presents), `jrobot` (walk, 4 steps), `jcart` (slide: a runaway shopping cart), `jjack` (pop), `jdrone` (swoop `high: 0`, a present with a propeller, 4 drawings: `FLAP4`), `jrocket` (swoop `high: 0`, a toy rocket). Dangers: `jbox-1..3`, `jgift-1..3`, `jbear`, `jtoy`, `jhorse`, `jcarousel` (the toy display turns: 4 drawings).
- Art: `tools/build_toy_store.py` (jingle-2..8 of batch12; jingle-7 is a second Turbo-Man that is not used, jingle-5 has a third with a cape). Music: Jingle Bells chorus, Deck the Halls, Jingle Bells chorus 2 semitones up.
- **Snow Day** (A Christmas Story): the picked reindeer spends a snow day in a knitted 1940s town. Pattern: the street at home, a flight to school (30.5-49.5), the schoolyard snowball fight, a slippery fast playground (98.5-119.5, `slick: true`), the department store with bouncy pads, a short flight home at night (156.5-169.5), the living room. `roofs: ['csbrick']`, `ledge: 'csledge'` (green knit with icicles), `pads: 'objects/cspad-'` (1 = red saucer sled, 2 = pile of snowballs), `column: ['hazards/csblock', 'hazards/cscap']` (brick chimneys), `portal: 'effects/csportal-', portals: 3` (a golden star, turned 15 degrees each time). Backdrops `cstory-1` (street), `cstory-2` (schoolyard), `cstory-3` (store window, cut through the boy and the leg lamp), `cstory-4` (living room, cut through the leg lamp), all from `story-1`.
- Names start with `cs`: Rooftop Rescue already has most `s` names (`sball`, `slamp`, `ssled` ...).
- Enemies: `ralphie`, `cssanta` (walk), `randy` (slide: waddles at you), `farkus`, `dill` (throw snowballs `csball`), `bumpus` (race: the hounds, from behind), `csrun` (slide: a runaway sled, one drawing), `csfly` (swoop `high: 0`, a snowball with streaks, 3 drawings turned a little), `csroll` (roll), `csstar` (swing). Dangers: `cssled`, `csmailbox`, `csradio`, `cscrate`, `csbunny` (the pink bunny suit), `cspile`, `cspole` (the frozen flagpole, fallen), `csgift`, `csheap`, `csman-1..3` (snowmen), `cslamp` (the leg lamp wobbles: 4 drawings turned around its base; its glow on the sheet is taken away by `unglow()`).
- Art: `tools/build_snow_day.py` (story-1..6 of batch12). Music: Good King Wenceslas as a music box, Ding Dong Merrily on High, Good King Wenceslas 2 semitones up.
- **The Forgotten Village** (Klaus): the picked reindeer brings Christmas back to a gloomy village. Pattern: a fast sled ride down the mountain right at the start (8.5-29.5, `sled` with `pic: 'objects/ksled'` and `slopes`), the dark village by the fjord, roof to roof, ONE long flight over the fjord (72.5-91.5), the forest, Klaus's workshop, the village lit up. The village gets warmer as you go: each scene darkens less (`unlit` 1 → .8 → .5 → .2), and in the last scene (`klit`) the strings of lights come on (`garland`). `roofs: ['kroof']` (blue knitted tiles), `ledge: 'kledge'` (a log), `column: ['hazards/kblock', 'hazards/kcap']` (stone wall with icicles: the icicles point up on a standing gate and down on a hanging one), `portal: 'effects/kportal-', portals: 3` (a swirl of snow). Backdrops `klaus-1` (the mountain village at dusk) and `klaus-2` (the fjord).
- Enemies: `jesper` (race, from behind), `klaus` (throws presents `kgift`, which wiggle), `kmum` (throws snowballs `ksnow`), `kgrump`, `ksoldier` (walk), `kfox` (slide: charges), `krabbit` (hop), `ksled` (slide, 2 drawings, drawn like `train`), `klog` (slide, a log rolling in a spray of snow, drawn like `strain`), `kbird` (swoop from above), `kletter` (swoop `high: 0`), `klamp` (swing). Dangers: `kmail-1..3`, `ksack`, `kcrate`, `kgifts`, `klantern`, `khorse`, `kdrum`, `kblocks`, `kbear`, `khollow`.
- Art: `tools/build_forgotten_village.py` (klaus-1..8 of batch12; the friendly reindeer of klaus-7 are not used: a reindeer to jump on in a reindeer game would confuse). Music: God Rest Ye Merry Gentlemen as a music box, Carol of the Bells, Joy to the World 2 semitones up.
- **Midnight Mischief** (Gremlins): the picked reindeer in a small snowy town after midnight. Pattern: a long run first (living room, street), the fast stretch early (50.5-71.5, `arrows: true`), the roofs, then two flights close together late (96.5-115.5 and 153.5-166.5) with the cinema between them, and the town square (blinking `garland`; fireworks show as pale squares on this painting). `roofs: ['gbrick']`, `ledge: 'gledge'` (snow, icicles and lights), ground skins `gcarpet` (red carpet with lights), `gstone`, `gbrick`. `column: ['hazards/gmblock', 'hazards/gmcap']` (stone with a comic burst), `portal: 'effects/gportal-', portals: 3` (a teal swirl). Backdrops `gremlins-1` (living room and cinema, cut through the moon) and `gremlins-2` (the square, cut through the cinema).
- Gingerbread Gauntlet already has many `g` names (`ghouse-*`, `gtree-*`, `gsky` ...): this level uses `gm` where they clash (`gmsky`, `gmhouse-*`, `gmblock`). A scene or picture with the same name as an older one silently replaces it: `tests/names.js` checks for that.
- Enemies: `gremlin`, `billy` (walk, 6 steps), `gpop` (pop: a gremlin hiding in a popcorn bucket), `gwagon` (slide: a runaway wagon, drawn like `train`), `gball` (roll: a bauble), `gornfly` (swoop `high: 0`: a bauble flying at you), `gizmo` (race, from behind). Dangers: `ggift-1..4`, `gpopcorn`, `gspill`, `gseat`, `gprojector`, `gvhs`, `gclock`, `gtv` (flickers: 6 drawings), `gsplash` (water splashing up: 3 drawings).
- Art: `tools/build_midnight_mischief.py` (gremlins-1..4 of batch12). Music: We Three Kings as a music box, the Dance of the Sugar Plum Fairy, Carol of the Bells 2 semitones up.

### Less to change for each new level (2026-12-18)
- `'@name': 1` in a scene = backdrop `backgrounds/name` as a layer of its own, crossfading like the others, down to the bottom of the screen (`BACKS` in render.js). No more `LAYERS` entry, `fade()` line or sky condition per backdrop.
- `WIDE` in render.js: every danger and enemy in the listed levels' `PACKS` gets the wide warm rim. Add a new level's id there instead of growing the name pattern in `polish()`.
- `floors: true` only changes the floor at a scene that starts more than 200 px into a piece of ground. A scene that starts just after a gap keeps the floor from before the gap: start it a little before the gap ends.

### A skill for every reindeer
- `SKILL` in `src/sim.js` has the numbers; `HEROES` in `src/render.js` has who has which skill and all the texts. `Sim.create(L, skill)` starts a run with one; without it there is no skill (what `solve.js` uses).
- **The rule: a quick tap does exactly the same for everybody, and a skill only adds something on top.** So one set of levels fits all. Keep to it with any new skill, and run `tests/skills.js`.
- Rudolph `lucky`: one bump per run does not count (`saved`), then 2 beats in which nothing hurts; out of a hole he is thrown back up. His nose glows until it is used.
- Comet `speedy`: time runs 1.1 times as fast (`rush()` in `main.js`), on top of the chosen speed. So Comet's tap windows are 10% shorter (about 120 ms at the tightest on Turbo): the one skill that makes things harder.
- Prancer `spring`: holding longer than 0.12 s rises a third higher, then comes down quicker. The jump's LENGTH is what matters: a full hold is 1.58 beats, and versions of 1.62 or longer got stuck on Turbo when every jump was held.
- Dancer `twirl`: one more jump in the air. A tap just before landing (on the ground or on an enemy) does not use it (`landsSoon`).
- Cupid `magnet`: stars within 80 px more fly over.
- Character screen: `View.demo` runs the real rules and drawing on short courses (`SHOW`) in a small canvas.

### Three speeds
- `PACES` in `src/main.js`: Easy 1, Fast 1.25, Turbo 1.5. The number multiplies time itself (`acc += dt * pace.k`), so the course and the jumps stay identical and only tap windows shrink. The music follows.
- Turbo builds the level with its `extra` list too: `Sim.build(def, true)`. Extras need 1.5 beats of room on both sides (jump to jump) and only pictures from that level's pack.
- Records: Easy under the level id (as before the speeds existed), others under `id@fast`, `id@turbo`. The chosen speed is remembered (`save.pace`).
- Hint signs are only shown on Easy (the owner asked for this). The same goes for the sign with the reindeer's skill, at the start of the first attempt.
- Music: Easy = `pump`, Fast and Turbo = `rave` in `src/audio.js` (kick on every beat, the rest dips on each kick, chord stabs on Fast, quick notes on Turbo, two quiet bars when a `musicbox` part starts). Deep tunes are played an octave higher there, or the bass hides them.

### Bouncy gumdrops, speed arches, foreground
- `pad` throws the player up by itself (2 beats in the air). `speed` changes `s.speed`; music follows the player's x, so it speeds up too. `Sim.placeAt(L, x)` gives a correct player anywhere in a level (used by `?seek=` and tests).
- Foreground must stand out from the scenery (the owner asked for this): everything the player touches is drawn with `bold()` (rim and shadow made in `outline`: warm = danger, gold = good). The reindeer have a plain off-white border that is part of the picture (the owner chose this over white stitches): `tools/build_borders.py` adds it and writes `assets/game/bordered`, which is what the game loads. `assets/game/rudolph` and `heroes` are its input; run it again (old folder moved away first), and then `tools/build_gallop.py`, after changing a reindeer. Scenery goes through `tint` and `soften`, then the `veil`. Keep new scenery duller than the things in front.

### Where the flights go
- The owner asked (2026-12-17) for no more "run half the level, fly once, run": every level has its own pattern. Levels 1-11 were rearranged from their own stretches: some take off at the very start (Tinsel Town, Blizzard Blitz), most fly twice, Elf Village three short times, Midnight Express right before the dash home. A new level picks a pattern of its own. Never end a level in the air.
- Seams: at least 3 beats from a `run` portal to the first tap (he falls from up to the top of the screen first), at least 3 from a `fly` portal to the first gate, and no ground danger in the 1.5 beats before a portal.
- `tools/move_beats.js` moves and reorders whole stretches of a level file (beats in helper calls, `b:` and `throws`). By hand afterwards: portals at the seams, hints, scenes, checkpoints, the Turbo `extra` list, `chase`, `slopes`. Then `node tests/solve.js <level>`.
- A level hint shown while the skill sign is up (beats .4-5.4 of the first attempt) pushes the skill sign underneath it (`hint()` in render.js), so a level may take off at once.

### Artwork pipeline
`assets/source` (original sheets) → `tools/cut_assets.py` → `assets/cut` (715 separate pieces) → `tools/build_game_art.py` → `assets/game` (small WebP files, about 21 MB in all, loaded level by level).
Newer sheets have their own tools, from `assets/source/<date>-batchN` straight to `assets/game`: `tools/build_heroes.py` (playable reindeer), `tools/build_frosty_forest.py`, `tools/build_elf_village.py`, `tools/build_candy_canyon.py`, `tools/build_frostbite_caverns.py`, `tools/build_thin_ice.py`, `tools/build_blizzard_blitz.py`, `tools/build_workshop_mayhem.py`, `tools/build_gingerbread_gauntlet.py`, `tools/build_midnight_express.py`, `tools/build_aurora_ascension.py`, `tools/build_sweater_overload.py`, `tools/build_night_before.py`, `tools/build_booby_trap.py`, `tools/build_holiday_meltdown.py`, `tools/build_rooftop_rescue.py`, `tools/build_nightmare_noel.py`, `tools/build_polar_express.py`, `tools/build_gift_heist.py`, `tools/build_big_city.py`, `tools/build_toy_store.py`, `tools/build_snow_day.py`, `tools/build_forgotten_village.py`, `tools/build_midnight_mischief.py`. They share helpers in `cut_assets.py` and `build_heroes.py`.
Only `assets/game` is in git. `source` (140 MB) and `cut` (129 MB) stay on the PC: **back them up, git does not have them.**

## Conventions
- Pictures in `assets/game` are stored at 2x; draw at half their pixel size.
- Rudolph run/fly frames share one 330x250 canvas with the head locked in place, so swapping frames never jitters.
- Running: 30 drawings per stride for each reindeer (`bordered/<name>/gallop-<n>`), made by `tools/build_gallop.py` from the original 7 or 8: the body is melted from one drawing to the next, the legs are bent along curves measured by hand (`RUNS`). `leap` in `HEROES` = the moment of the stride when he is stretched out; the body rocks with it. To redo one reindeer, move its gallop files away and run the tool again.
- Rims and shadows are added in `render.js` (`outline`), not in the files.

## Testing helpers
- `?debug=1` hitboxes, beat, frame rate. `?level=2&seek=90` start level 2 at beat 90 (add `&practice=1`).
- Console: `__game.replay(await (await fetch('tests/solution-tinsel-town.json')).json())` plays a winning run. `__game.skip(5)` moves on 5 seconds. `__game.state` reports.

## Gotchas
- After a crash the game waits `WAIT` (3) seconds on every speed before it restarts; a tap restarts sooner, but not before `SKIP` (1.2 s), so taps a child was still making do not restart at once (`main.js`).
- Full screen only works from a tap, so Play, Resume and Next all ask for it. iPhone Safari cannot do it at all: those players get the Add to Home Screen tip instead. Chrome's `--headless=new` always refuses full screen; test it with Playwright's `chrome-headless-shell`.
- The art tools never overwrite. To rebuild, move the old output folder away first. Reason: Acronis Active Protection treats a script that rewrites many pictures as ransomware and freezes it.
- Always let the robot run a level to the very end in a browser after touching `render.js`: an error in the victory dance freezes the game at the finish, and the Node tests cannot see that (it went live once, 2026-12-17).
- Every new level needs its picture for the level picker: `assets/game/screens/level-<id>.webp`, 640x360, a frame of the game itself (robot replay, cropped to 16:9; on Fast so no hint sign shows). Without it the card is blank and nothing complains (Rooftop Rescue and Nightmare Noel went live that way, 2026-12-18).
- Browsers pause animation in hidden tabs, so use `__game.skip` for automated checks.
- Source sheets 16, 17 and 42 were not cut (duplicates / cream-paper reference sheets). Sheets 10, 11, 38, 45, 46, 47, 48 are mock-ups; 46 is the title screen.
- Jump height and running speed (`C.JUMP`, `C.SPEED`) fit every level exactly. Measured 2026-12-17: 28% weaker jumps make all 7 levels impossible, 10% weaker cuts the tap windows by a third or more, 10% higher or 10% faster can still be finished. After any change there, run the whole `solve.js`.
- Tap windows are 200 ms or more everywhere on Easy, 130 ms on Turbo (`solve.js` also lists shorter ones next to bouncy gumdrops in Candy Cane Canyon: ignore those, no tap is needed there). Keep it that way: the players are children.

## Current state (2026-12-17)
Working: Snowflake Summit, Tinsel Town, Frosty Forest, Elf Village, Candy Cane Canyon, Frostbite Caverns, Thin Ice, Blizzard Blitz, Workshop Mayhem, Gingerbread Gauntlet, Midnight Express, Aurora Ascension, Sweater Overload, The Night Before Christmas, the Christmas Movie Collection (11 of 18: Booby Trap Blitz, Runaway Railway, The Great Gift Heist, Christmas in the Big City, Toy Store Stampede, Snow Day, The Forgotten Village, Midnight Mischief, Holiday Meltdown, Rooftop Rescue, Nightmare Noel), three speeds, jumping on enemies, five reindeer with a skill each, practice, medals, saving, touch, keyboard, music, Santa mode.
Tested in desktop Chrome and Chrome's phone emulation. Not yet tested on a real iPhone, iPad or Android phone.

## Related files
`README.md` (design document), `IDEAS.md` (backlog).
