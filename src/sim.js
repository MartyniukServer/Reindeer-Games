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
    LAKE: 64,            // how far under the ground open water counts as a splash (levels with water: true)
    BOUNCE: 540,         // the little hop after landing on an enemy. Holding the screen makes it a full jump
    PAD: 1100,           // a bouncy gumdrop: exactly two beats in the air, more than twice as high as a jump
  };

  /*
   * Each reindeer has one skill. THE RULE: a quick tap does exactly the same for everybody, and a skill only ever adds something on top,
   * so a level that can be finished can be finished by all of them (tests/skills.js checks that).
   *   lucky   Rudolph: one bump per run does not count       speedy  Comet: the whole game runs faster, music included (done in main.js, not here)
   *   spring  Prancer: keep holding and he jumps higher       twirl   Dancer: one more jump in the air      magnet  Cupid: stars fly to him
   */
  const SKILL = {
    ZIP: 1.1,            // Comet's speed
    SAFE: 2 * BEAT_PX,   // how far Rudolph cannot be hurt after his lucky bump
    // Prancer: a press longer than HOLD counts as holding. While he holds and rises, gravity is only FLOAT as strong.
    // On the way down it is DROP as strong until he is back at the top of an ordinary jump (TOP): higher, but hardly longer, so he still lands on the beat
    HOLD: 0.12, FLOAT: .55, DROP: 2, TOP: C.JUMP * C.JUMP / 2 / C.GRAVITY,
    TWIRL: 640,          // Dancer's second jump, a little smaller than the first
    MAGNET: 80,          // Cupid: this much further away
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
    'mailbox':      { w: 48, h: 84, boxes: [[0, 0, 18, 36], [0, 34, 34, 38]] },
    'candy-cross':  { w: 124, h: 110, r: 40, spin: 1.6 },
    'barrel':       { w: 57, h: 74, boxes: [[0, 0, 38, 54]] },
    'chimney':      { w: 60, h: 66, boxes: [[0, 0, 42, 48]] },
    'ornament':     { w: 78, h: 100, r: 31, up: 39 },               // hangs on a string; h in the level = height of its bottom
    'ornament-big': { w: 106, h: 136, r: 43, up: 53 },
    'peppermint':   { w: 64, h: 64, r: 23, spin: -3 },
    'snowball-giant': { w: 92, h: 88, r: 36, spin: -1.1 },
    // Candy Cane Canyon
    'cone':         { w: 56, h: 70, boxes: [[0, 0, 32, 26], [0, 26, 15, 26]] },
    'cones':        { w: 108, h: 52, boxes: [[0, 0, 62, 20], [-26, 20, 10, 14], [0, 20, 10, 16], [26, 20, 10, 14]] },
    'cones-tall':   { w: 112, h: 68, boxes: [[0, 0, 64, 26], [-14, 26, 14, 20], [14, 26, 14, 20]] },
    'wheel':        { w: 78, h: 78, r: 27, spin: -2.6 },
    'wheel-spiked': { w: 108, h: 110, r: 41, spin: -2.2 },
    // Frostbite Caverns
    'ice-spikes':   { w: 112, h: 85, boxes: [[0, 0, 62, 26], [0, 26, 26, 28]] },      // grow out of the snow while you come closer (only the drawing: by the time you are there they are full size)
    'icicle':       { w: 56, h: 90, boxes: [[0, 0, 22, 26], [0, 26, 34, 30]], drop: true },      // hangs from the ceiling, falls, and sticks in the ground in front of you
    'ice-flake':    { w: 80, h: 86, r: 28, spin: 1.3 },
    'ice-flake-big': { w: 124, h: 133, r: 46, spin: 1, pic: 'ice-flake' },
    'ice-saw':      { w: 108, h: 106, r: 41, spin: -2.6 },
    // Thin Ice
    'ice-teeth':    { w: 104, h: 66, boxes: [[0, 0, 66, 26], [-24, 26, 9, 16], [0, 26, 10, 18], [24, 26, 9, 16]] },
    'lake-rock':    { w: 112, h: 66, boxes: [[0, 0, 58, 40]] },
    'cube':         { w: 63, h: 66, boxes: [[0, 0, 44, 48]] },
    'lake-crystal': { w: 88, h: 90, boxes: [[0, 0, 46, 30], [-4, 30, 22, 28]] },
    // Blizzard Blitz
    'barrier':      { w: 112, h: 68, boxes: [[0, 0, 64, 42]] },
    'wreck':        { w: 136, h: 51, boxes: [[2, 0, 70, 20], [32, 20, 12, 16]] },                  // a roof that the snow has swallowed
    'snowblocks':   { w: 98, h: 83, boxes: [[0, 0, 62, 32], [-10, 32, 32, 28]] },
    'icefall':      { w: 124, h: 71, boxes: [[0, 0, 64, 26], [3, 26, 20, 24]], drop: true },     // a lump of ice breaks off high above, and is a heap of snow by the time he is there
    'storm-flake':  { w: 84, h: 93, r: 30, spin: 1.7 },
    'storm-flake-big': { w: 126, h: 139, r: 46, spin: 1.3, pic: 'storm-flake' },
    // Workshop Mayhem. press and hammer pound away to the music, but only the drawing moves: when he gets there
    // the press is shut and the hammer lies on the floor in front of its stand, and that is what the boxes are
    'press':        { w: 115, h: 106, boxes: [[0, 0, 72, 24], [0, 24, 52, 30]] },
    'hammer':       { w: 165, h: 118, boxes: [[0, 0, 46, 24], [0, 24, 24, 20], [-44, 0, 26, 22]] },
    'gear':         { w: 80, h: 80, r: 27, spin: -2.2 },
    // Gingerbread Gauntlet: cookie spikes, cookie blocks with spikes on top, spinning candy
    'gspike-1':  { w: 52, h: 52, boxes: [[0, 0, 36, 18], [0, 18, 18, 16]] },
    'gspike-2':  { w: 95, h: 60, boxes: [[0, 0, 76, 18], [-20, 18, 18, 18], [20, 18, 18, 18]] },
    'gspike-3':  { w: 118, h: 58, boxes: [[0, 0, 98, 18], [-38, 18, 14, 16], [0, 18, 14, 16], [38, 18, 14, 16]] },
    'gbox-1':    { w: 58, h: 75, boxes: [[0, 0, 48, 42], [0, 42, 20, 18]] },
    'gbox-2':    { w: 86, h: 80, boxes: [[0, 0, 66, 40], [-16, 40, 14, 16], [16, 40, 14, 16]] },
    'mintsaw':   { w: 82, h: 80, r: 28, spin: 3.2 },
    'cookiesaw': { w: 80, h: 80, r: 28, spin: -2.6 },
    'pinwheel':  { w: 120, h: 120, r: 44, spin: 2.4 },
    // Midnight Express: chimneys on the roofs, and an ornament that falls off its string in front of you
    'chim-1':     { w: 60, h: 61, boxes: [[0, 0, 44, 48]] },
    'chim-2':     { w: 52, h: 78, boxes: [[0, 0, 34, 62]] },
    'chim-brick': { w: 52, h: 67, boxes: [[0, 0, 40, 52]] },
    'ornfall':    { w: 56, h: 63, boxes: [[0, 0, 44, 28], [0, 28, 32, 22]], drop: true },
    // Aurora Ascension: crystals, a small ice spike, the crystal gate (it grows out of the snow, but only in the drawing) and a spinning snowflake
    'acrystal-1': { w: 70, h: 85, boxes: [[0, 0, 52, 26], [0, 26, 28, 32]] },
    'acrystal-2': { w: 55, h: 81, boxes: [[0, 0, 42, 24], [0, 24, 22, 34]] },
    'acrystal-3': { w: 48, h: 72, boxes: [[0, 0, 36, 20], [0, 20, 18, 30]] },
    'aspike':     { w: 36, h: 58, boxes: [[0, 0, 26, 16], [0, 16, 12, 26]] },
    'cgate':      { w: 88, h: 78, boxes: [[0, 0, 62, 36], [0, 36, 40, 14], [-24, 36, 10, 18], [24, 36, 10, 18]] },
    'aflake':     { w: 98, h: 106, r: 36, spin: 1.3 },
    // Sweater Overload: knitted spikes in five colours, a peppermint saw, a spiky snowflake mine, a zapper (two posts with lightning between)
    'swspike-1':  { w: 62, h: 43, boxes: [[0, 0, 52, 18], [0, 18, 28, 14]] },
    'swspike-2':  { w: 62, h: 43, boxes: [[0, 0, 52, 18], [0, 18, 28, 14]] },
    'swspike-3':  { w: 62, h: 43, boxes: [[0, 0, 52, 18], [0, 18, 28, 14]] },
    'swspike-4':  { w: 62, h: 43, boxes: [[0, 0, 52, 18], [0, 18, 28, 14]] },
    'swspike-5':  { w: 62, h: 43, boxes: [[0, 0, 52, 18], [0, 18, 28, 14]] },
    'swsaw':      { w: 85, h: 84, r: 31, spin: 3 },
    'swmine':     { w: 75, h: 75, r: 28, spin: 1.5 },
    // The Night Before Christmas: presents, a drum and a rocking horse to jump, saws in three colours, spiked balls in the air
    'fgift-1':    { w: 62, h: 64, boxes: [[0, 0, 50, 40], [0, 40, 30, 14]] },
    'fgift-2':    { w: 62, h: 65, boxes: [[0, 0, 50, 40], [0, 40, 30, 14]] },
    'fgift-3':    { w: 62, h: 64, boxes: [[0, 0, 50, 40], [0, 40, 30, 14]] },
    'fdrum':      { w: 65, h: 66, boxes: [[0, 0, 56, 40], [0, 40, 30, 14]] },
    'fhorse':     { w: 75, h: 69, boxes: [[0, 0, 58, 24], [6, 24, 26, 30]] },
    'fsaw-1':     { w: 85, h: 84, r: 31, spin: 3 },
    'fsaw-2':     { w: 85, h: 84, r: 31, spin: 3 },
    'fsaw-3':     { w: 85, h: 84, r: 31, spin: 3 },
    'fmine-1':    { w: 75, h: 76, r: 28, spin: 1.5 },
    'fmine-2':    { w: 75, h: 76, r: 28, spin: 1.5 },
    'fmine-3':    { w: 75, h: 76, r: 28, spin: 1.5 },
    // Booby Trap Blitz (Home Alone): paint cans, toy cars and glass ornaments on the floor, an iron that falls off a shelf above (drop, like
    // the icicles), and a bookshelf that tips over in front of him: it falls 1.5 beats before he gets there, and the heap on the floor is its box
    'hpaint-1':   { w: 56, h: 58, boxes: [[0, 0, 46, 44]] },
    'hpaint-2':   { w: 56, h: 58, boxes: [[0, 0, 46, 44]] },
    'hpaint-3':   { w: 56, h: 58, boxes: [[0, 0, 46, 44]] },
    'hpaint-4':   { w: 56, h: 58, boxes: [[0, 0, 46, 44]] },
    'htoy-1':     { w: 95, h: 52, boxes: [[0, 0, 84, 24], [4, 24, 46, 20]] },
    'htoy-2':     { w: 95, h: 57, boxes: [[0, 0, 84, 26], [0, 26, 50, 22]] },
    'htoy-3':     { w: 95, h: 56, boxes: [[0, 0, 84, 24], [0, 24, 50, 18]] },
    'hball-1':    { w: 48, h: 69, boxes: [[0, 0, 40, 40]] },
    'hball-2':    { w: 48, h: 70, boxes: [[0, 0, 40, 40]] },
    'hball-3':    { w: 48, h: 69, boxes: [[0, 0, 40, 40]] },
    'hball-4':    { w: 48, h: 70, boxes: [[0, 0, 40, 40]] },
    'iron':       { w: 62, h: 60, boxes: [[0, 0, 50, 28], [4, 28, 30, 18]], drop: true },
    'bshelf':     { w: 180, h: 145, boxes: [[0, 0, 92, 22], [0, 22, 48, 14]] },
    // Holiday Meltdown: a ladder and a Christmas tree that tip over in front of you (the box is the heap they end up as), tangled lights, lights strung between posts, a broken wire that sparks
    'ladder':     { w: 160, h: 105, boxes: [[0, 0, 96, 20]] },
    'xtree':      { w: 160, h: 100, boxes: [[0, 0, 84, 26]] },
    'vtangle-1':  { w: 98, h: 55, boxes: [[0, 0, 80, 34]] },
    'vtangle-2':  { w: 98, h: 44, boxes: [[0, 0, 84, 30]] },
    'vpost-1':    { w: 92, h: 41, boxes: [[0, 0, 70, 28]] },
    'vpost-2':    { w: 92, h: 50, boxes: [[0, 0, 70, 32]] },
    'vwire':      { w: 92, h: 35, boxes: [[0, 0, 80, 24]] },
    // Rooftop Rescue (The Santa Clause): chimneys, satellite dishes, an icy ramp, a present that falls out of the sky (drop, like the icicles), spinning fans,
    // and the workshop's presses: they pound to the music, but only in the drawing; when he gets there the press is shut, and that is its box
    'chim-s1':    { w: 66, h: 63, boxes: [[0, 0, 48, 48]] },
    'chim-s2':    { w: 58, h: 65, boxes: [[0, 0, 42, 50]] },
    'chim-s3':    { w: 52, h: 62, boxes: [[0, 0, 36, 48]] },
    'sdish':      { w: 62, h: 76, boxes: [[0, 0, 44, 22], [2, 22, 30, 30]] },
    'sramp':      { w: 92, h: 51, boxes: [[0, 0, 74, 26], [14, 26, 40, 12]] },
    'giftfall':   { w: 72, h: 68, boxes: [[0, 0, 46, 30], [0, 30, 32, 12]], drop: true },
    'sfan':       { w: 64, h: 64, boxes: [[0, 0, 50, 46]] },
    'spress':     { w: 62, h: 80, boxes: [[0, 0, 52, 30], [0, 30, 40, 10]] },
    // Nightmare Noel (The Nightmare Before Christmas): tombstones, jack-o'-lanterns, spooky presents, a bat on a cross that spins in the air,
    // and a fence of bones that builds itself up out of a heap as you come (only drawn: the rules see the whole fence)
    'ntomb-1':    { w: 64, h: 70, boxes: [[0, 0, 46, 48]] },
    'ntomb-2':    { w: 48, h: 72, boxes: [[0, 0, 30, 50]] },
    'ntomb-3':    { w: 58, h: 69, boxes: [[0, 0, 44, 48]] },
    'ntomb-4':    { w: 52, h: 69, boxes: [[0, 0, 38, 44]] },
    'npkn-1':     { w: 76, h: 69, boxes: [[0, 0, 56, 44]] },
    'npkn-2':     { w: 58, h: 59, boxes: [[0, 0, 46, 40]] },
    'npkn-3':     { w: 44, h: 72, boxes: [[0, 0, 34, 50]] },
    'ngift-1':    { w: 64, h: 58, boxes: [[0, 0, 52, 44]] },
    'ngift-2':    { w: 56, h: 63, boxes: [[0, 0, 44, 48]] },
    'ngift-3':    { w: 59, h: 50, boxes: [[0, 0, 50, 36]] },
    'nspin':      { w: 112, h: 87, r: 34, spin: 2.6 },
    'nbones':     { w: 132, h: 68, boxes: [[0, 0, 64, 30], [0, 30, 40, 12]] },
    // Runaway Railway (The Polar Express): suitcases, a hatbox and a present on the train, mugs of hot chocolate
    'pcase-1':    { w: 66, h: 59, boxes: [[0, 0, 52, 44]] }, 'pcase-2': { w: 65, h: 57, boxes: [[0, 0, 52, 44]] },
    'pcase-3':    { w: 68, h: 55, boxes: [[0, 0, 54, 42]] }, 'pcase-4': { w: 70, h: 54, boxes: [[0, 0, 56, 40]] },
    'pbox':       { w: 55, h: 55, boxes: [[0, 0, 44, 42]] }, 'pgift': { w: 50, h: 50, boxes: [[0, 0, 40, 38]] },
    'pmug-1':     { w: 56, h: 57, boxes: [[-4, 0, 40, 44]] }, 'pmug-2': { w: 56, h: 53, boxes: [[-4, 0, 40, 40]] },
    // The Great Gift Heist (How the Grinch Stole Christmas): Whoville's presents, ornaments and stockings, sacks and piles of stolen presents, the Grinch's vacuum
    'grbox':      { w: 56, h: 55, boxes: [[0, 0, 44, 44]] }, 'grorn': { w: 52, h: 62, boxes: [[0, 0, 40, 46]] }, 'grsock': { w: 46, h: 58, boxes: [[0, 0, 34, 46]] },
    'grsack-1':   { w: 66, h: 45, boxes: [[0, 0, 54, 36]] }, 'grsack-2': { w: 62, h: 45, boxes: [[0, 0, 50, 36]] }, 'grsack-3': { w: 56, h: 42, boxes: [[0, 0, 46, 34]] },
    'grpile-1':   { w: 72, h: 57, boxes: [[0, 0, 58, 46]] }, 'grpile-2': { w: 70, h: 55, boxes: [[0, 0, 56, 44]] },
    'grpile-3':   { w: 76, h: 41, boxes: [[0, 0, 62, 34]] }, 'grpile-4': { w: 80, h: 24, boxes: [[0, 0, 66, 20]] },
    'grvac':      { w: 105, h: 45, boxes: [[-6, 0, 66, 32]] },
    // Christmas in the Big City (Elf): maple syrup, cookies, pancakes, gumdrops, newspaper boxes, mailboxes, trash cans, presents, barriers, trees in planters
    'esyrup':     { w: 40, h: 52, boxes: [[0, 0, 32, 42]] }, 'ecookie': { w: 56, h: 34, boxes: [[0, 0, 48, 26]] }, 'epancake': { w: 56, h: 41, boxes: [[0, 0, 46, 32]] },
    'egum':       { w: 56, h: 33, boxes: [[0, 0, 48, 28]] }, 'enews': { w: 42, h: 60, boxes: [[0, 0, 34, 50]] }, 'email': { w: 42, h: 58, boxes: [[0, 0, 34, 48]] },
    'etrash':     { w: 38, h: 50, boxes: [[0, 0, 30, 42]] }, 'egift': { w: 50, h: 43, boxes: [[0, 0, 42, 36]] }, 'egifts': { w: 60, h: 35, boxes: [[0, 0, 52, 28]] },
    'ebar':       { w: 70, h: 33, boxes: [[0, 0, 60, 26]] }, 'etree-1': { w: 50, h: 63, boxes: [[0, 0, 38, 50]] }, 'etree-2': { w: 46, h: 53, boxes: [[0, 0, 36, 42]] },
    'etree-3':    { w: 41, h: 47, boxes: [[0, 0, 32, 38]] },
    // Toy Store Stampede (Jingle All the Way): Turbo-Man boxes, presents, a teddy bear, a toy robot, a rocking horse, the turning toy display
    'jbox-1':     { w: 43, h: 50, boxes: [[0, 0, 34, 42]] }, 'jbox-2': { w: 42, h: 50, boxes: [[0, 0, 34, 42]] }, 'jbox-3': { w: 42, h: 45, boxes: [[0, 0, 34, 38]] },
    'jgift-1':    { w: 52, h: 40, boxes: [[0, 0, 44, 32]] }, 'jgift-2': { w: 50, h: 38, boxes: [[0, 0, 42, 30]] }, 'jgift-3': { w: 46, h: 41, boxes: [[0, 0, 38, 34]] },
    'jbear':      { w: 46, h: 53, boxes: [[0, 0, 36, 42]] }, 'jtoy': { w: 37, h: 51, boxes: [[0, 0, 28, 42]] }, 'jhorse': { w: 62, h: 63, boxes: [[0, 0, 50, 46]] },
    'jcarousel':  { w: 70, h: 78, boxes: [[0, 0, 54, 56]] },
    // Snow Day (A Christmas Story)
    'cssled': { w: 56, h: 33, boxes: [[0, 0, 46, 26]] }, 'csmailbox': { w: 30, h: 51, boxes: [[0, 0, 22, 44]] }, 'csradio': { w: 40, h: 39, boxes: [[0, 0, 32, 32]] },
    'cscrate': { w: 46, h: 37, boxes: [[0, 0, 38, 30]] }, 'csbunny': { w: 31, h: 54, boxes: [[0, 0, 24, 44]] }, 'cspile': { w: 46, h: 34, boxes: [[0, 0, 38, 28]] },
    'cspole': { w: 60, h: 27, boxes: [[0, 0, 50, 22]] }, 'csgift': { w: 40, h: 40, boxes: [[0, 0, 32, 32]] }, 'csheap': { w: 52, h: 29, boxes: [[0, 0, 42, 22]] },
    'csman-1': { w: 40, h: 38, boxes: [[0, 0, 32, 30]] }, 'csman-2': { w: 38, h: 39, boxes: [[0, 0, 30, 32]] }, 'csman-3': { w: 42, h: 35, boxes: [[0, 0, 34, 28]] },
    'cslamp': { w: 48, h: 60, boxes: [[0, 0, 22, 46]] },
    // The Forgotten Village (Klaus)
    'kmail-1': { w: 31, h: 45, boxes: [[0, 0, 22, 40]] }, 'kmail-2': { w: 30, h: 46, boxes: [[0, 0, 22, 40]] }, 'kmail-3': { w: 31, h: 46, boxes: [[0, 0, 22, 40]] },
    'ksack': { w: 42, h: 44, boxes: [[0, 0, 34, 36]] }, 'kcrate': { w: 40, h: 43, boxes: [[0, 0, 34, 36]] }, 'kgifts': { w: 35, h: 44, boxes: [[0, 0, 28, 38]] },
    'klantern': { w: 26, h: 42, boxes: [[0, 0, 20, 36]] }, 'khorse': { w: 52, h: 47, boxes: [[0, 0, 42, 38]] }, 'kdrum': { w: 36, h: 32, boxes: [[0, 0, 30, 26]] },
    'kblocks': { w: 29, h: 44, boxes: [[0, 0, 24, 38]] }, 'kbear': { w: 37, h: 46, boxes: [[0, 0, 30, 38]] }, 'khollow': { w: 46, h: 35, boxes: [[0, 0, 38, 28]] },
    // Midnight Mischief (Gremlins)
    'ggift-1': { w: 35, h: 39, boxes: [[0, 0, 28, 32]] }, 'ggift-2': { w: 33, h: 35, boxes: [[0, 0, 26, 30]] }, 'ggift-3': { w: 32, h: 36, boxes: [[0, 0, 26, 30]] },
    'ggift-4': { w: 42, h: 37, boxes: [[0, 0, 34, 30]] }, 'gpopcorn': { w: 31, h: 33, boxes: [[0, 0, 24, 28]] }, 'gspill': { w: 46, h: 36, boxes: [[0, 0, 38, 28]] },
    'gseat': { w: 32, h: 41, boxes: [[0, 0, 26, 34]] }, 'gprojector': { w: 36, h: 48, boxes: [[0, 0, 28, 40]] }, 'gvhs': { w: 36, h: 26, boxes: [[0, 0, 30, 20]] },
    'gclock': { w: 42, h: 47, boxes: [[0, 0, 34, 38]] }, 'gtv': { w: 36, h: 45, boxes: [[0, 0, 28, 38]] }, 'gsplash': { w: 48, h: 36, boxes: [[0, 0, 36, 26]] },
    // Christmas Past, Present & Future (A Christmas Carol)
    'ccrate': { w: 36, h: 35, boxes: [[0, 0, 30, 30]] }, 'cbarrel': { w: 33, h: 41, boxes: [[0, 0, 26, 34]] }, 'cgifts': { w: 50, h: 31, boxes: [[0, 0, 42, 26]] },
    'cpile': { w: 48, h: 26, boxes: [[0, 0, 40, 20]] }, 'cghost': { w: 42, h: 42, boxes: [[0, 0, 32, 34]] },
    'cgear': { w: 60, h: 59, r: 21, spin: 2.5 }, 'cgear2': { w: 50, h: 50, r: 17, spin: -3 },
    // Fire & Ice (The Year Without a Santa Claus)
    'fiice': { w: 54, h: 32, boxes: [[0, 0, 46, 22]] }, 'fiburn': { w: 54, h: 32, boxes: [[0, 0, 46, 22]] }, 'fiheat': { w: 38, h: 43, boxes: [[0, 0, 30, 36]] },
    'ficrystal': { w: 42, h: 38, boxes: [[0, 0, 32, 30]] }, 'ficube': { w: 48, h: 34, boxes: [[0, 0, 40, 26]] }, 'fipot': { w: 48, h: 35, boxes: [[0, 0, 40, 26]] },
    'fivolc': { w: 50, h: 45, boxes: [[0, 0, 40, 34]] }, 'fistar': { w: 55, h: 54, r: 20, spin: 3 }, 'fisun': { w: 58, h: 53, r: 20, spin: -2.5 },
    // Frosty's Frozen Adventure (Frosty the Snowman): lumps of snow, presents, a candy cane, a little tree, a top hat in the snow
    'fzlump-1': { w: 32, h: 40, boxes: [[0, 0, 26, 32]] }, 'fzlump-2': { w: 30, h: 36, boxes: [[0, 0, 24, 28]] }, 'fzlump-3': { w: 48, h: 34, boxes: [[0, 0, 40, 26]] },
    'fzgifts': { w: 55, h: 29, boxes: [[0, 0, 48, 22]] }, 'fzcane': { w: 32, h: 42, boxes: [[0, 0, 22, 34]] }, 'fztree': { w: 36, h: 45, boxes: [[0, 0, 26, 36]] },
    'fzhat2': { w: 48, h: 44, boxes: [[0, 0, 38, 32]] },
    // March of the Toy Soldiers (The Nutcracker): drums, presents, ballet shoes, a rocking horse, a train carriage, a toy block, a spinning snowflake
    'nudrum-1': { w: 45, h: 36, boxes: [[0, 0, 38, 28]] }, 'nudrum-2': { w: 38, h: 39, boxes: [[0, 0, 30, 30]] }, 'nudrum-3': { w: 23, h: 32, boxes: [[0, 0, 18, 26]] },
    'nugift-1': { w: 42, h: 37, boxes: [[0, 0, 36, 30]] }, 'nugift-2': { w: 33, h: 34, boxes: [[0, 0, 28, 28]] }, 'nugift-3': { w: 28, h: 28, boxes: [[0, 0, 24, 22]] },
    'nushoes': { w: 30, h: 35, boxes: [[0, 0, 24, 26]] }, 'nuhorse': { w: 46, h: 47, boxes: [[0, 0, 36, 36]] }, 'nucar': { w: 35, h: 41, boxes: [[0, 0, 30, 32]] },
    'nucube': { w: 34, h: 35, boxes: [[0, 0, 28, 28]] }, 'nuflake': { w: 50, h: 55, r: 20, spin: 2.5 },
    'zap':        { w: 72, h: 51, boxes: [[0, 0, 58, 14], [0, 14, 42, 16], [-25, 14, 10, 24], [25, 14, 10, 24]] },
    'gear-big':     { w: 136, h: 136, r: 48, spin: 1.5, pic: 'gear' },
    'spikes':       { w: 115, h: 44, boxes: [[0, 0, 84, 16], [-30, 16, 10, 12], [0, 16, 10, 14], [30, 16, 10, 12]] },
    'woodbox':      { w: 82, h: 70, boxes: [[0, 0, 54, 46]] },
    'toolbox':      { w: 77, h: 64, boxes: [[0, 0, 50, 38]] },
    'toolbox-red':  { w: 82, h: 64, boxes: [[0, 0, 52, 38]] },
    'spool':        { w: 67, h: 62, boxes: [[0, 0, 44, 42]] },
  };
  /*
   * Enemies. Where one is depends only on how far the player has come (p), never on chance or on a clock,
   * so each is in the same place on every attempt and tests/solve.js can prove the level is fair.
   * b in the level file is where player and enemy MEET; everything before and after is worked out from that.
   *   walk   back and forth on one spot            slide  waits, then comes at you along the ground
   *   hop    up and down on the beat               throw  stands still and throws things
   *   pop    jumps up out of a box, then ducks     swing  hangs on a rope and swings left and right
   *   swoop  flies in high, dives to height h where you meet, and climbs away again
   *   roll   a snowball that comes rolling at you and grows until you meet
   *   race   comes from BEHIND, twice as fast as you, slides under you when you jump, and is gone
   * Everything with a face can be jumped on (STOMP). After that he may jump once more in the air (s.again). Thrown and swinging things always hurt.
   */
  const STOMP = { walk: 1, slide: 1, hop: 1, throw: 1, pop: 1, swoop: 1, race: 1 };
  const ENEMIES = {
    walker:  { move: 'walk', w: 100, h: 85, boxes: [[0, 0, 34, 44]], range: .42, every: 6 },
    frosty:  { move: 'walk', w: 110, h: 95, boxes: [[0, 0, 36, 50]], range: .5, every: 7 },
    penguin: { move: 'slide', w: 120, h: 90, boxes: [[2, 0, 56, 32]], speed: .65, lead: 2.4 },
    bunny:   { move: 'hop', w: 100, h: 85, boxes: [[0, 0, 36, 42]], every: 2, air: 1.2, high: 165 },
    snowman: { move: 'throw', w: 100, h: 105, boxes: [[0, 0, 36, 54]] },
    ball:    { move: 'ball', w: 40, h: 40, r: 15, up: 18, speed: .8 },
    // Elf Village
    elf:     { move: 'walk', w: 110, h: 95, boxes: [[0, 0, 34, 50]], range: .5, every: 5 },
    sprout:  { move: 'walk', w: 115, h: 83, boxes: [[0, 0, 32, 42]], range: .8, every: 6 },
    thrower: { move: 'throw', w: 110, h: 95, boxes: [[0, 0, 34, 50]], ammo: 'parcel' },
    parcel:  { move: 'ball', w: 43, h: 44, r: 16, up: 20, speed: .8 },
    train:   { move: 'slide', w: 165, h: 85, boxes: [[0, 0, 84, 40]], speed: .5, lead: 3 },
    crate:   { move: 'pop', w: 95, h: 105, boxes: [[0, 0, 46, 44]] },
    wreath:  { move: 'swing', w: 68, h: 68, r: 28, range: .3, every: 3 },
    // Candy Cane Canyon
    gumdrop: { move: 'walk', w: 100, h: 85, boxes: [[0, 0, 42, 46]], range: .45, every: 6 },
    runner:  { move: 'walk', w: 100, h: 105, boxes: [[0, 0, 30, 54]], range: 1, every: 6 },
    mint:    { move: 'slide', w: 112, h: 94, boxes: [[0, 0, 48, 50]], speed: .6, lead: 2.6 },
    frosted: { move: 'hop', w: 120, h: 90, boxes: [[0, 0, 40, 44]], every: 2, air: 1.2, high: 165 },
    hangcane: { move: 'swing', w: 66, h: 125, boxes: [[2, 4, 22, 70]], range: .3, every: 3 },
    // Frostbite Caverns
    bat:     { move: 'swoop', w: 160, h: 100, boxes: [[0, 12, 42, 36]], speed: .5, lead: 3, high: 200 },
    crystal: { move: 'walk', w: 110, h: 92, boxes: [[0, 0, 40, 48]], range: .5, every: 6 },
    hopper:  { move: 'hop', w: 110, h: 92, boxes: [[0, 0, 40, 46]], every: 2, air: 1.2, high: 165 },
    bigfoot: { move: 'walk', w: 135, h: 133, boxes: [[0, 0, 44, 60]], range: .6, every: 8 },
    yeti:    { move: 'throw', w: 135, h: 133, boxes: [[0, 0, 44, 60]], ammo: 'iceball', hand: 84 },
    iceball: { move: 'ball', w: 46, h: 45, r: 17, up: 20, speed: .8 },
    // Thin Ice. near = how far in front of him the thrown thing starts, slides = it stays flat on the ice
    pingu:   { move: 'hop', w: 115, h: 95, boxes: [[0, 0, 36, 46]], every: 2, air: 1.2, high: 165 },
    waddler: { move: 'walk', w: 115, h: 95, boxes: [[0, 0, 36, 46]], range: .5, every: 5 },
    seal:    { move: 'pop', w: 140, h: 103, boxes: [[0, 0, 66, 16], [0, 16, 38, 32]] },
    slider:  { move: 'slide', w: 160, h: 69, boxes: [[-8, 0, 66, 34]], speed: .65, lead: 2.6 },
    pusher:  { move: 'throw', w: 146, h: 125, boxes: [[0, 0, 42, 60]], ammo: 'slidecube', near: 52 },
    slidecube: { move: 'ball', w: 66, h: 60, boxes: [[0, 0, 44, 44]], speed: 1, slides: true },
    snowroll: { move: 'roll', w: 84, h: 78, r: 31, speed: .55, lead: 5 },
    // Blizzard Blitz. digger = a snowman buried in the snow: only his hat sticks out until you are close
    racer:   { move: 'race', w: 120, h: 90, boxes: [[-2, 0, 54, 32]], speed: 2, lead: 5.2 },
    digger:  { move: 'pop', w: 100, h: 105, boxes: [[0, 0, 54, 22], [0, 22, 34, 34]] },
    woolball: { move: 'roll', w: 92, h: 92, r: 34, speed: .55, lead: 5 },
    // Workshop Mayhem. The jester elf throws presents; the jack-in-the-box springs up and ducks back in before you get there
    nutcracker: { move: 'walk', w: 120, h: 131, boxes: [[0, 0, 34, 62]], range: .5, every: 6 },
    robot:   { move: 'slide', w: 115, h: 111, boxes: [[0, 0, 46, 54]], speed: .6, lead: 2.6 },
    jester:  { move: 'throw', w: 135, h: 115, boxes: [[0, 0, 36, 52]], ammo: 'present' },
    present: { move: 'ball', w: 48, h: 32, r: 14, up: 16, speed: .8 },
    jack:    { move: 'pop', w: 100, h: 131, boxes: [[0, 0, 50, 46]] },
    bauble:  { move: 'swing', w: 69, h: 75, r: 28, range: .3, every: 3 },
    // Gingerbread Gauntlet. The cupcake charges at you; peppermints and gumballs roll at you
    cookieman: { move: 'walk', w: 110, h: 100, boxes: [[0, 0, 36, 62]], range: .5, every: 6 },
    mallow:  { move: 'hop', w: 110, h: 98, boxes: [[0, 0, 42, 50]], every: 2, air: 1.2, high: 165 },
    cupcake: { move: 'slide', w: 115, h: 105, boxes: [[0, 0, 46, 58]], speed: .6, lead: 2.6 },
    mintroll: { move: 'roll', w: 92, h: 92, r: 34, speed: .55, lead: 5 },
    gumball: { move: 'roll', w: 92, h: 92, r: 34, speed: .7, lead: 5 },
    // Midnight Express. The postman elf throws presents, or comes running from behind (dashelf); owls and presents with wings swoop down
    cat:     { move: 'walk', w: 110, h: 80, boxes: [[0, 0, 50, 40]], range: .5, every: 6 },
    owl:     { move: 'swoop', w: 115, h: 70, boxes: [[0, 10, 40, 30]], speed: .5, lead: 3, high: 200 },
    giftbird: { move: 'swoop', w: 110, h: 75, boxes: [[0, 12, 40, 34]], speed: .5, lead: 3, high: 200 },
    postelf: { move: 'throw', w: 110, h: 90, boxes: [[0, 0, 34, 52]], ammo: 'present' },
    dashelf: { move: 'race', w: 110, h: 90, boxes: [[-2, 0, 40, 50]], speed: 2, lead: 5.2 },
    lantern: { move: 'swing', w: 50, h: 64, r: 22, range: .3, every: 3 },
    // Aurora Ascension. high below 0 = comes up from below; high 0 = flies straight at you
    wisp: { move: 'swoop', w: 170, h: 85, boxes: [[-15, 15, 44, 44]], speed: .6, lead: 3, high: -150 },
    snowowl: { move: 'swoop', w: 130, h: 80, boxes: [[-8, 14, 52, 40]], speed: .5, lead: 3, high: 200 },
    sprite: { move: 'swoop', w: 160, h: 75, boxes: [[-15, 12, 44, 44]], speed: 1, lead: 4, high: 0 },
    aorn: { move: 'swing', w: 60, h: 58, r: 26, range: .3, every: 3 },
    // Sweater Overload: the sweater monster charges at you, the yarn octopus crawls back and forth, the red ornament hops, the green one swings
    // The Night Before Christmas: the fairy dives from the sky, the lantern swings (run under it). Everybody else comes from the earlier levels
    fairy: { move: 'swoop', w: 160, h: 80, boxes: [[-10, 14, 42, 38]], speed: .5, lead: 3, high: 160 },
    flamp: { move: 'swing', w: 50, h: 79, r: 22, range: .3, every: 3 },
    // Booby Trap Blitz: Harry walks up and down with his sack, Marv runs at you, the tarantula hops. The paint can swings on its rope: run under it
    harry: { move: 'walk', w: 150, h: 110, boxes: [[0, 0, 42, 64]], range: .5, every: 6 },
    marv: { move: 'slide', w: 150, h: 120, boxes: [[0, 0, 44, 66]], speed: .6, lead: 2.6 },
    spider: { move: 'hop', w: 145, h: 80, boxes: [[0, 0, 62, 34]], every: 2, air: 1.2, high: 150 },
    pcan: { move: 'swing', w: 58, h: 74, r: 24, range: .3, every: 3 },
    // Holiday Meltdown: Clark and grumpy Art walk up and down, Cousin Eddie only shuffles, the aunt throws pies, the squirrel comes racing from behind, runaway sleds come at you
    clark: { move: 'walk', w: 150, h: 120, boxes: [[0, 0, 42, 64]], range: .5, every: 6 },
    eddie: { move: 'walk', w: 150, h: 120, boxes: [[0, 0, 44, 64]], range: .3, every: 8 },
    art: { move: 'walk', w: 160, h: 125, boxes: [[0, 0, 42, 60]], range: .5, every: 6 },
    aunt: { move: 'throw', w: 140, h: 115, boxes: [[0, 0, 36, 54]], ammo: 'pie' },
    pie: { move: 'ball', w: 48, h: 31, r: 14, up: 16, speed: .8 },
    squirrel: { move: 'race', w: 150, h: 95, boxes: [[-2, 0, 50, 34]], speed: 2, lead: 5.2 },
    vsled: { move: 'slide', w: 220, h: 90, boxes: [[0, 0, 64, 30]], speed: .6, lead: 2.6 },
    // Rooftop Rescue: Bernard and the drummer bear walk up and down, an elf throws presents, an elf girl comes racing from behind, the wind-up robot
    // and the toy train come at you, an ornament swings on its rope (run under it), and a snowball rolls at you
    bernard: { move: 'walk', w: 140, h: 115, boxes: [[0, 0, 40, 62]], range: .5, every: 6 },
    bear: { move: 'walk', w: 135, h: 100, boxes: [[0, 0, 46, 52]], range: .45, every: 6 },
    gelf: { move: 'throw', w: 180, h: 103, boxes: [[0, 0, 34, 52]], ammo: 'sgift' },
    sgift: { move: 'ball', w: 50, h: 25, r: 14, up: 14, speed: .8 },
    gelfgirl: { move: 'race', w: 150, h: 103, boxes: [[-2, 0, 40, 50]], speed: 2, lead: 5.2 },
    srobot: { move: 'slide', w: 150, h: 107, boxes: [[0, 0, 46, 54]], speed: .6, lead: 2.6 },
    strain: { move: 'slide', w: 170, h: 90, boxes: [[0, 0, 84, 40]], speed: .5, lead: 3 },
    sorn: { move: 'swing', w: 60, h: 70, r: 26, range: .3, every: 3 },
    sball: { move: 'roll', w: 92, h: 87, r: 34, speed: .55, lead: 5 },
    // Nightmare Noel: ghosts float up and down, Zero the ghost dog comes racing from behind, presents snap their jaws as you come,
    // jack-o'-lanterns fly straight at you, bats dive from above, and pumpkins swing on their ropes (run under them)
    nghost: { move: 'walk', w: 135, h: 85, boxes: [[-12, 10, 44, 50]], range: .45, every: 6 },
    zero: { move: 'race', w: 165, h: 79, boxes: [[0, 4, 50, 36]], speed: 2, lead: 5.2 },
    nchomp: { move: 'pop', w: 88, h: 90, boxes: [[0, 0, 56, 46]] },
    jackfly: { move: 'swoop', w: 140, h: 95, boxes: [[-14, 11, 44, 44]], speed: 1, lead: 4, high: 0 },
    nbat: { move: 'swoop', w: 107, h: 56, boxes: [[0, 9, 42, 28]], speed: .5, lead: 3, high: 200 },
    npump: { move: 'swing', w: 54, h: 62, r: 23, range: .3, every: 3 },
    // Runaway Railway: the conductor walks the train, the hobo races along the roofs from behind, waiters toss mugs of hot chocolate,
    // a runaway locomotive charges at you, golden tickets flutter straight at you, and sleigh bells swing on their ropes (run under them)
    conductor: { move: 'walk', w: 140, h: 118, boxes: [[0, 0, 40, 62]], range: .5, every: 6 },
    hobo: { move: 'race', w: 150, h: 108, boxes: [[-2, 0, 40, 52]], speed: 2, lead: 5.2 },
    waiter: { move: 'throw', w: 150, h: 115, boxes: [[0, 0, 34, 56]], ammo: 'pcocoa' },
    pcocoa: { move: 'ball', w: 44, h: 42, r: 15, up: 16, speed: .8 },
    ploco: { move: 'slide', w: 170, h: 100, boxes: [[0, 0, 84, 44]], speed: .5, lead: 3 },
    pticket: { move: 'swoop', w: 88, h: 60, boxes: [[0, 8, 52, 30]], speed: 1, lead: 4, high: 0 },
    pbell: { move: 'swing', w: 54, h: 75, r: 24, range: .3, every: 3 },
    // The Great Gift Heist: the Grinch shoves stolen presents at you along the snow, Max races up from behind, presents walk, bite (they charge at you),
    // bounce on springs and roll; presents fly straight at you; bells, stars and wreaths swing on their ropes (run under them)
    grinch: { move: 'throw', w: 150, h: 125, boxes: [[0, 0, 38, 70]], ammo: 'grslide' },
    grslide: { move: 'ball', w: 70, h: 47, boxes: [[-10, 0, 44, 40]], speed: 1, slides: true },
    max: { move: 'race', w: 160, h: 105, boxes: [[-6, 0, 50, 44]], speed: 2, lead: 5.2 },
    grwalk: { move: 'walk', w: 110, h: 105, boxes: [[0, 0, 48, 58]], range: .5, every: 6 },
    grchomp: { move: 'slide', w: 140, h: 105, boxes: [[0, 0, 56, 54]], speed: .6, lead: 2.6 },
    grspring: { move: 'hop', w: 100, h: 120, boxes: [[0, 0, 40, 62]], every: 2, air: 1.2, high: 165 },
    grroll: { move: 'roll', w: 92, h: 93, r: 34, speed: .55, lead: 5 },
    grfly: { move: 'swoop', w: 110, h: 75, boxes: [[-20, 14, 50, 36]], speed: 1, lead: 4, high: 0 },
    grbell: { move: 'swing', w: 58, h: 61, r: 24, range: .3, every: 3 }, grstar: { move: 'swing', w: 54, h: 60, r: 24, range: .3, every: 3 },
    grwreath: { move: 'swing', w: 58, h: 67, r: 25, range: .3, every: 3 },
    // Christmas in the Big City: an elf throws snowballs (drawn as Rooftop Rescue's elf), taxis charge at you, giant snowballs roll, lamps, stars and ornaments swing.
    // The racing elf, the wind-up robot, the toy bear and the winged presents are Rooftop Rescue's own
    eelf: { move: 'throw', w: 180, h: 103, boxes: [[0, 0, 34, 52]], ammo: 'esball' },
    esball: { move: 'ball', w: 30, h: 30, r: 13, up: 14, speed: .8 },
    etaxi: { move: 'slide', w: 150, h: 91, boxes: [[0, 0, 96, 44]], speed: .5, lead: 3 },
    esnow: { move: 'roll', w: 92, h: 91, r: 34, speed: .55, lead: 5 },
    elamp: { move: 'swing', w: 58, h: 57, r: 24, range: .3, every: 3 }, estar: { move: 'swing', w: 50, h: 63, r: 22, range: .3, every: 3 },
    eorn: { move: 'swing', w: 45, h: 71, r: 21, range: .3, every: 3 },
    // Toy Store Stampede: Howard races up from behind, Myron throws Turbo-Man boxes, a wind-up robot walks, shopping carts charge at you,
    // jack-in-the-boxes pop, flying presents and toy rockets come straight at you
    howard: { move: 'race', w: 150, h: 95, boxes: [[0, 0, 36, 50]], speed: 2, lead: 5.2 },
    myron: { move: 'throw', w: 160, h: 95, boxes: [[0, 0, 34, 52]], ammo: 'jtbox' },
    jtbox: { move: 'ball', w: 36, h: 43, r: 16, up: 18, speed: .8 },
    jrobot: { move: 'walk', w: 115, h: 95, boxes: [[0, 0, 40, 50]], range: .5, every: 6 },
    jcart: { move: 'slide', w: 180, h: 103, boxes: [[0, 0, 78, 48]], speed: .5, lead: 3 },
    jjack: { move: 'pop', w: 95, h: 123, boxes: [[0, 0, 50, 46]] },
    jdrone: { move: 'swoop', w: 115, h: 95, boxes: [[0, 12, 48, 44]], speed: 1, lead: 4, high: 0 },
    jrocket: { move: 'swoop', w: 125, h: 55, boxes: [[-14, 14, 60, 30]], speed: 1, lead: 4, high: 0 },
    // Snow Day (A Christmas Story)
    ralphie: { move: 'walk', w: 110, h: 85, boxes: [[0, 0, 36, 52]], range: .5, every: 6 },
    randy: { move: 'slide', w: 130, h: 85, boxes: [[0, 0, 40, 50]], speed: .5, lead: 3 },
    farkus: { move: 'throw', w: 130, h: 85, boxes: [[0, 0, 34, 50]], ammo: 'csball' }, dill: { move: 'throw', w: 130, h: 85, boxes: [[0, 0, 34, 50]], ammo: 'csball' },
    csball: { move: 'ball', w: 30, h: 27, r: 13, up: 14, speed: .8 },
    bumpus: { move: 'race', w: 145, h: 65, boxes: [[0, 0, 56, 40]], speed: 2, lead: 5.2 },
    cssanta: { move: 'walk', w: 110, h: 95, boxes: [[0, 0, 46, 58]], range: .45, every: 6 },
    csrun: { move: 'slide', w: 155, h: 70, boxes: [[0, 0, 96, 40]], speed: .5, lead: 3 },
    csfly: { move: 'swoop', w: 95, h: 70, boxes: [[-12, 10, 44, 40]], speed: 1, lead: 4, high: 0 },
    csroll: { move: 'roll', w: 92, h: 89, r: 34, speed: .55, lead: 5 },
    csstar: { move: 'swing', w: 50, h: 41, r: 20, range: .3, every: 3 },
    // The Forgotten Village (Klaus)
    jesper: { move: 'race', w: 110, h: 70, boxes: [[0, 0, 36, 54]], speed: 2, lead: 5.2 },
    klaus: { move: 'throw', w: 125, h: 86, boxes: [[0, 0, 46, 62]], ammo: 'kgift' }, kgift: { move: 'ball', w: 30, h: 28, r: 13, up: 14, speed: .8 },
    kmum: { move: 'throw', w: 95, h: 64, boxes: [[0, 0, 34, 50]], ammo: 'ksnow' }, ksnow: { move: 'ball', w: 30, h: 28, r: 13, up: 14, speed: .8 },
    kgrump: { move: 'walk', w: 110, h: 66, boxes: [[0, 0, 40, 52]], range: .5, every: 6 },
    ksoldier: { move: 'walk', w: 90, h: 65, boxes: [[0, 0, 36, 52]], range: .5, every: 6 },
    kfox: { move: 'slide', w: 85, h: 50, boxes: [[0, 0, 50, 34]], speed: .5, lead: 3 },
    krabbit: { move: 'hop', w: 75, h: 55, boxes: [[0, 0, 36, 40]], every: 2, air: 1.2, high: 165 },
    ksled: { move: 'slide', w: 130, h: 60, boxes: [[0, 0, 90, 40]], speed: .5, lead: 3 }, klog: { move: 'slide', w: 85, h: 50, boxes: [[0, 0, 60, 40]], speed: .5, lead: 3 },
    kbird: { move: 'swoop', w: 85, h: 65, boxes: [[0, 10, 40, 30]], speed: .5, lead: 3, high: 200 },
    kletter: { move: 'swoop', w: 95, h: 65, boxes: [[-10, 12, 46, 34]], speed: 1, lead: 4, high: 0 },
    klamp: { move: 'swing', w: 42, h: 62, r: 22, range: .3, every: 3 },
    // Midnight Mischief (Gremlins)
    gizmo: { move: 'race', w: 100, h: 65, boxes: [[0, 0, 40, 44]], speed: 2, lead: 5.2 },
    gremlin: { move: 'walk', w: 95, h: 70, boxes: [[0, 0, 40, 54]], range: .5, every: 6 },
    billy: { move: 'walk', w: 80, h: 75, boxes: [[0, 0, 32, 58]], range: .45, every: 6 },
    gpop: { move: 'pop', w: 65, h: 75, boxes: [[0, 0, 44, 44]] },
    gwagon: { move: 'slide', w: 130, h: 50, boxes: [[0, 0, 56, 36]], speed: .5, lead: 3 },
    gornfly: { move: 'swoop', w: 65, h: 60, boxes: [[-8, 8, 40, 34]], speed: 1, lead: 4, high: 0 },
    gball: { move: 'roll', w: 75, h: 70, r: 28, speed: .55, lead: 5 },
    // Christmas Past, Present & Future (A Christmas Carol)
    scrooge: { move: 'walk', w: 100, h: 75, boxes: [[0, 0, 36, 56]], range: .5, every: 6 },
    cbob: { move: 'walk', w: 85, h: 60, boxes: [[0, 0, 34, 46]], range: .5, every: 6 },
    cfred: { move: 'throw', w: 115, h: 65, boxes: [[0, 0, 34, 46]], ammo: 'csball' },
    cpresent: { move: 'race', w: 100, h: 70, boxes: [[0, 0, 40, 52]], speed: 2, lead: 5.2 },
    cfuture: { move: 'slide', w: 100, h: 65, boxes: [[0, 0, 38, 46]], speed: .5, lead: 3 },
    marley: { move: 'swoop', w: 100, h: 75, boxes: [[0, 10, 44, 36]], speed: .5, lead: 3, high: 200 },
    cpastg: { move: 'swoop', w: 100, h: 75, boxes: [[-10, 12, 46, 34]], speed: 1, lead: 4, high: 0 },
    cmace: { move: 'swing', w: 35, h: 58, r: 16, range: .3, every: 3 }, cwatch: { move: 'swing', w: 38, h: 46, r: 18, range: .3, every: 3 },
    // Fire & Ice (The Year Without a Santa Claus)
    smiser: { move: 'throw', w: 170, h: 88, boxes: [[0, 0, 42, 66]], ammo: 'fiflake' }, fiflake: { move: 'ball', w: 30, h: 31, r: 14, up: 14, speed: .8 },
    hmiser: { move: 'throw', w: 170, h: 88, boxes: [[0, 0, 42, 66]], ammo: 'fifire' }, fifire: { move: 'ball', w: 30, h: 27, r: 13, up: 14, speed: .8 },
    sminion: { move: 'walk', w: 75, h: 50, boxes: [[0, 0, 34, 40]], range: .5, every: 6 },
    hminion: { move: 'walk', w: 75, h: 53, boxes: [[0, 0, 34, 40]], range: .5, every: 6 },
    fipush: { move: 'slide', w: 100, h: 55, boxes: [[0, 0, 60, 42]], speed: .5, lead: 3 },
    firoll: { move: 'roll', w: 75, h: 75, r: 30, speed: .55, lead: 5 },
    fisnowfly: { move: 'swoop', w: 65, h: 60, boxes: [[0, 10, 40, 30]], speed: .5, lead: 3, high: 200 },
    fiblaze: { move: 'swoop', w: 65, h: 60, boxes: [[-8, 8, 40, 34]], speed: 1, lead: 4, high: 0 },
    // Frosty's Frozen Adventure (Frosty the Snowman): hopping snowmen, a snowman sliding at you, the magic top hat, swinging brooms
    fzhop: { move: 'hop', w: 80, h: 75, boxes: [[0, 0, 34, 50]], every: 2, air: 1.2, high: 165 },
    fzmuff: { move: 'hop', w: 90, h: 75, boxes: [[0, 0, 34, 50]], every: 2, air: 1.2, high: 165 },
    fzwave: { move: 'hop', w: 103, h: 75, boxes: [[0, 0, 36, 50]], every: 2, air: 1.2, high: 165 },
    fzslide: { move: 'slide', w: 76, h: 75, boxes: [[0, 0, 36, 52]], speed: .5, lead: 3 },
    fzhat: { move: 'swoop', w: 90, h: 75, boxes: [[0, 10, 46, 30]], speed: .5, lead: 3, high: 200 },
    fzbroom: { move: 'swing', w: 26, h: 62, r: 14, range: .3, every: 3 }, fzbroom2: { move: 'swing', w: 28, h: 62, r: 14, range: .3, every: 3 },
    // March of the Toy Soldiers (The Nutcracker): toys marching at you, a toy train, a ballerina, a falling star, a swan, swinging crowns
    nured: { move: 'slide', w: 45, h: 83, boxes: [[0, 0, 26, 56]], speed: .5, lead: 3 },
    nudrummer: { move: 'slide', w: 54, h: 83, boxes: [[0, 0, 34, 56]], speed: .5, lead: 3 },
    nutrump: { move: 'slide', w: 71, h: 81, boxes: [[0, 0, 40, 56]], speed: .5, lead: 3 },
    nutrain: { move: 'slide', w: 115, h: 74, boxes: [[0, 0, 84, 48]], speed: .5, lead: 3 },
    nuballet: { move: 'hop', w: 76, h: 86, boxes: [[0, 0, 30, 58]], every: 2, air: 1.2, high: 165 },
    nustar: { move: 'swoop', w: 75, h: 75, boxes: [[0, 10, 40, 36]], speed: .5, lead: 3, high: 200 },
    nuswan: { move: 'swoop', w: 95, h: 80, boxes: [[-6, 10, 56, 40]], speed: 1, lead: 4, high: 0 },
    nucrown: { move: 'swing', w: 45, h: 36, r: 18, range: .3, every: 3 }, nutiara: { move: 'swing', w: 43, h: 29, r: 16, range: .3, every: 3 },
    monster: { move: 'slide', w: 140, h: 100, boxes: [[0, 0, 54, 60]], speed: .6, lead: 2.6 },
    octopus: { move: 'walk', w: 150, h: 90, boxes: [[0, 0, 60, 40]], range: .5, every: 6 },
    rorn: { move: 'hop', w: 75, h: 80, boxes: [[0, 4, 46, 46]], every: 2, air: 1.2, high: 150 },
    gorn: { move: 'swing', w: 62, h: 70, r: 28, range: .3, every: 3 },
  };
  const wrap = (v, m) => ((v % m) + m) % m;
  /** Where an enemy is when the player has reached p: { x, y, dir (-1 looks left), and what it is doing }. */
  function enemyAt(m, p) {
    const away = p - m.x;                                   // negative: the player has not got there yet
    if (m.move === 'walk') {
      const u = wrap(away / m.every - .25, 1), right = (u < .5 ? -1 : 1) * m.first;
      return { x: m.x + m.first * (4 * Math.abs(u - .5) - 1) * m.range, y: m.y, dir: right, step: Math.abs(away) };
    }
    if (m.move === 'slide') {
      if (away < -m.lead) return { x: m.x + m.speed * m.lead, y: m.y, dir: -1, pose: away < -m.lead - 70 ? 'walk' : 'crouch', step: Math.abs(away) };
      return { x: m.x - m.speed * away, y: m.y, dir: -1, pose: 'slide', step: away + m.lead };
    }
    if (m.move === 'hop') {
      const rest = m.every - m.air, q = wrap(away + (m.up ? m.air / 2 : -rest / 2), m.every), k = q / m.air;
      return k < 1 ? { x: m.x, y: m.y - m.high * 4 * k * (1 - k), dir: -1, pose: 'air', k } : { x: m.x, y: m.y, dir: -1, pose: 'sit', k: (q - m.air) / rest };
    }
    if (m.move === 'roll') return { x: m.x - m.speed * away, y: m.y, dir: -1, k: .5 + .5 * Math.max(0, Math.min(1, 1 + away / m.lead)), step: m.speed * away };      // k = how big it has grown
    if (m.move === 'race') return { x: m.x + m.speed * away, y: m.y, dir: 1, pose: 'slide', step: m.speed * away };
    if (m.move === 'ball') {
      const x = m.x - m.speed * away; if (x > m.from) return null;                                   // still in his hand
      if (m.slides) return { x, y: m.y, dir: -1, step: 0 };
      const k = (m.from - x) / (m.from - m.x), hand = m.hand || 58;
      const h = m.h0 === 0 ? (k < .5 ? hand * (1 - k * k * 4) : Math.abs(Math.sin((k - .5) * 9)) * 9 * Math.max(0, 1 - (k - .5) * 1.6)) : hand + (m.h0 - hand) * Math.min(1, k * 1.8);
      return { x, y: m.y - h, dir: -1, step: k };
    }
    if (m.move === 'swing') { const a = Math.sin(away / m.every * Math.PI * 2); return { x: m.x + a * m.range, y: m.y - Math.abs(a) * 7, dir: -1, tilt: -a }; }
    if (m.move === 'swoop') { const k = Math.min(1, Math.abs(away) / m.lead); return { x: m.x - m.speed * away, y: m.y - m.high * k * k, dir: -1, k: Math.sign(away) * k }; }
    if (m.move === 'pop') return { x: m.x, y: m.y, dir: -1, pose: away < -430 ? 'shut' : away < -370 ? 'peek' : away < -150 ? 'up' : away < -100 ? 'peek' : away < 60 ? 'hat' : 'scared' };
    return { x: m.x, y: m.y, dir: -1 };
  }
  const PLATFORM_W = { 1: 72, 2: 120, 3: 164, 4: 258 };
  const TALL_SPIKE_ASPECT = 301 / 480;

  /** Turn the beat-based level file into world coordinates, sorted left to right. turbo = also put in the level's `extra` obstacles. */
  function build(level, turbo) {
    const px = b => b * BEAT_PX;
    const L = { def: level, length: px(level.beats), hazards: [], platforms: [], enemies: [], stars: [], gifts: [], portals: [], pads: [], speeds: [], gusts: [], checkpoints: level.checkpoints.map(px), ground: [], gaps: [] };
    const star = (b, h) => L.stars.push({ x: px(b), y: C.GROUND - h, r: 30 });
    for (const e of turbo ? level.events.concat(level.extra || []) : level.events) {
      const x = px(e.b), base = C.GROUND - (e.h || 0);
      if (HAZARDS[e.t]) {
        L.hazards.push({ t: e.t, x, y: base, ...HAZARDS[e.t], y0: base, sway: e.sway || 0, swayBeats: e.swayBeats || 4 });
      } else if (ENEMIES[e.t]) {
        const k = ENEMIES[e.t], m = { ...k, t: e.t, x, y: base, first: e.first || -1, up: !!e.up };
        for (const f of ['range', 'every', 'lead', 'air']) if (k[f]) m[f] = px(e[f] || k[f]);
        if (e.speed) m.speed = e.speed;
        if (m.move === 'hop' || m.move === 'pop') m.reach = 60; else m.reach = m.range ? m.range + 90 : 170;
        L.enemies.push(m);
        // throws: [beat where you meet the ball, height it flies at]. 0 = rolls along the ground, 100 = stay low
        for (const [at, h] of e.throws || []) L.enemies.push({ ...ENEMIES[m.ammo || 'ball'], t: m.ammo || 'ball', x: px(at), y: base, h0: h, from: x - (m.near || 26), by: m, reach: 170, hand: m.hand });
      } else if (e.t === 'pines') {
        // Flying gate: a tall pine from below, a giant ice spike from above, e.y is the middle of the opening
        const top = e.y - e.gap / 2, bottom = e.y + e.gap / 2, hh = C.GROUND - bottom;
        if (hh > 20) L.hazards.push({ t: 'pine', x, y: C.GROUND, y0: C.GROUND, w: hh * .62, h: hh, sway: 0, boxes: [[0, 0, hh * .34, hh * .4], [0, hh * .4, hh * .24, hh * .3], [0, hh * .7, hh * .1, hh * .22]] });
        if (top > C.CEILING + 20 && !e.open) L.hazards.push(tallSpike(x, C.CEILING, top - C.CEILING, -1));
      } else if (e.t === 'clock') {
        // A clock tower to fly over
        const hh = e.h, w = hh * .59; L.hazards.push({ t: 'clock', x, y: C.GROUND, y0: C.GROUND, w, h: hh, sway: 0, boxes: [[0, 0, w * .62, hh * .66], [0, hh * .66, w * .5, hh * .2], [0, hh * .86, w * .16, hh * .1]] });
      } else if (e.t === 'lolly') {
        // A giant lollipop to fly over
        const hh = e.h; L.hazards.push({ t: 'lolly', pink: e.pink, x, y: C.GROUND, y0: C.GROUND, w: hh * .54, h: hh, sway: 0, boxes: [[0, 0, hh * .09, hh * .52], [0, hh * .52, hh * .30, hh * .42], [0, hh * .60, hh * .42, hh * .26]] });
      } else if (e.t === 'pad') {
        L.pads.push({ x, y: base, v: e.power || C.PAD, c: e.c || 1 });
      } else if (e.t === 'speed') {
        L.speeds.push({ x, k: e.k });                      // 1 = normal. The music follows the player, so it speeds up too
      } else if (e.t === 'gust') {
        L.gusts.push({ x0: x, x1: x + px(e.w), push: e.push });      // wind in a flying section. push < 0 blows him up, > 0 blows him down
      } else if (e.t === 'bridge') {
        L.platforms.push({ x0: x, x1: x + px(e.w), y: base, bridge: true });
      } else if (e.t === 'hail') {
        // Flying gate: a tower of ice from below, ice hanging out of the clouds from above, e.y is the middle of the opening
        const top = e.y - e.gap / 2, bottom = e.y + e.gap / 2, hh = C.GROUND - bottom, w = hh * 1.176, sh = top - 6, sw = sh * .894;
        if (hh > 30 && e.tower !== 0) L.hazards.push({ t: 'tower', x, y: C.GROUND, y0: C.GROUND, w, h: hh, sway: 0, boxes: [[0, 0, w * .8, hh * .34], [w * .03, hh * .34, w * .62, hh * .12], [-w * .04, hh * .46, w * .34, hh * .28], [w * .02, hh * .74, w * .17, hh * .2]] });
        if (!e.open) L.hazards.push({ t: 'hail', x: x + (e.lean || 0), y: 6, y0: 6, w: sw, h: sh, dir: -1, sway: 0, boxes: [[0, 0, sw * .84, sh * .32], [0, sh * .32, sw * .62, sh * .3], [0, sh * .62, sw * .34, sh * .18], [0, sh * .8, sw * .14, sh * .15]] });
      } else if (e.t === 'ledge') {
        L.platforms.push({ x0: x, x1: x + px(e.w), y: base, ledge: true });
      } else if (e.t === 'ice') {
        L.platforms.push({ x0: x, x1: x + px(e.w), y: base, ice: true });      // cracks under his feet and falls once he is gone, so it is always solid when it matters
      } else if (e.t === 'thin') {
        L.platforms.push({ x0: x, x1: x + px(e.w), y: base, ice: true, thin: true });      // the same in one long piece: cracks, breaks and splashes into the lake behind him
      } else if (e.t === 'floe') {
        L.platforms.push({ x0: x, x1: x + px(e.w), y: base, floe: true, sink: e.sink === undefined ? 20 : e.sink });      // floating ice: goes down slowly while he is on it
      } else if (e.t === 'berg') {
        // Flying gate: an iceberg from below, a floating ice island with its point down from above, e.y is the middle of the opening
        const top = e.y - e.gap / 2, bottom = e.y + e.gap / 2, foot = C.GROUND + 44, hh = foot - bottom, w = hh * 1.22, sw = 250, sh = 188;      // foot: it stands in the water
        if (hh > 70) L.hazards.push({ t: 'berg', x, y: foot, y0: foot, w, h: hh, sway: 0, boxes: [[0, 0, w * .72, hh * .3], [w * .05, hh * .3, w * .42, hh * .28], [w * .12, hh * .58, w * .15, hh * .34]] });
        if (!e.open) L.hazards.push({ t: 'skyfloe', x: x + (e.lean || 0), y: top - sh, y0: top - sh, w: sw, h: sh, dir: -1, sway: 0, boxes: [[0, 0, sw * .84, sh * .34], [0, sh * .34, sw * .6, sh * .26], [sw * .03, sh * .6, sw * .34, sh * .2], [sw * .05, sh * .8, sw * .13, sh * .14]] });
      } else if (e.t === 'lift') {
        L.platforms.push({ x0: x, x1: x + px(e.w), y: base, sink: -e.rise, lift: true });      // a conveyor belt on ropes: it goes UP while he rides it
      } else if (e.t === 'machines') {
        // Flying gate in the workshop: a pile of metal blocks with spikes on top, and one hanging from the ceiling with spikes underneath. e.y = middle of the opening
        const top = e.y - e.gap / 2, bottom = e.y + e.gap / 2;
        if (C.GROUND - bottom > 30) L.hazards.push(column(x, C.GROUND, C.GROUND - bottom, 1));
        if (top - C.CEILING > 30 && !e.open) L.hazards.push(column(x + (e.lean || 0), C.CEILING, top - C.CEILING, -1));
      } else if (e.t === 'stack') {
        // A big chimney stack to fly over: picture n (1-4), h tall
        const hh = e.h, w = hh * [.836, .805, .706, .87][e.n - 1]; L.hazards.push({ t: 'stack-' + e.n, x, y: C.GROUND, y0: C.GROUND, w, h: hh, sway: 0, boxes: [[0, 0, w * .78, hh * .62], [0, hh * .62, w * .58, hh * .3]] });
      } else if (e.t === 'plank') {
        L.platforms.push({ x0: x, x1: x + px(e.w), y: base, plank: true });
      } else if (e.t === 'gate') {
        // Two giant ice spikes, one up and one down, with an opening centred on e.y
        const top = e.y - e.gap / 2, bottom = e.y + e.gap / 2;
        if (bottom < C.GROUND - 20) L.hazards.push(tallSpike(x, C.GROUND, C.GROUND - bottom, 1));
        if (top > C.CEILING + 20) L.hazards.push(tallSpike(x, C.CEILING, top - C.CEILING, -1));
      } else if (e.t === 'stal') {
        // Narrow way through a cave: ice growing up from the ground, an icicle hanging down, e.y is the middle of the opening
        const top = e.y - e.gap / 2, bottom = e.y + e.gap / 2, hh = C.GROUND - bottom, w = hh * .905;
        if (hh > 40) L.hazards.push({ t: 'stalagmite', x, y: C.GROUND, y0: C.GROUND, w, h: hh, sway: 0, boxes: [[0, 0, w * .62, hh * .3], [-w * .06, hh * .3, w * .4, hh * .38], [0, hh * .68, w * .14, hh * .25]] });
        if (top > C.CEILING + 20) L.hazards.push({ ...tallSpike(x, C.CEILING, top - C.CEILING, -1), pic: 'icicle' });
      } else if (e.t === 'chimneys') {
        // Flying gate: a tall chimney from below, a big ornament hanging from above, e.y is the middle of the opening
        const top = e.y - e.gap / 2, bottom = e.y + e.gap / 2, o = HAZARDS['ornament-big'];
        if (bottom < C.GROUND - 20) L.hazards.push({ t: 'stack', x, y: C.GROUND, y0: C.GROUND, w: 80, h: C.GROUND - bottom, sway: 0, boxes: [[0, 0, 60, C.GROUND - bottom - 6]] });
        if (!e.open) L.hazards.push({ t: 'ornament-big', x, y: top, ...o, y0: top, sway: e.sway || 0, swayBeats: e.swayBeats || 4 });
      } else if (e.t === 'roof') {
        L.platforms.push({ x0: x, x1: x + px(e.w), y: base, roof: e.c || 1 });
      } else if (e.t === 'hill') {
        L.platforms.push({ x0: x, x1: x + px(e.w), y: base, hill: true });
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
    for (const k of ['hazards', 'enemies', 'platforms', 'stars', 'gifts', 'portals', 'pads', 'speeds', 'gusts']) L[k].sort((a, b) => (a.x ?? a.x0) - (b.x ?? b.x0));
    return L;
  }

  /** A pile of metal blocks with a row of spikes at its end. dir -1 = hangs from the ceiling. */
  function column(x, y, h, dir) {
    return { t: 'column', x, y, y0: y, w: 76, h, dir, sway: 0, boxes: [[0, 0, 62, h - 18], [0, h - 18, 50, 14]] };
  }

  function tallSpike(x, y, h, dir) {
    const w = h * TALL_SPIKE_ASPECT, boxes = [];
    for (let i = 0; i < 5; i++) boxes.push([0, h * i / 5, w * .62 * (1 - i / 5.4), h / 5 - (i === 4 ? h * .06 : 0)]);
    return { t: 'tall', x, y, y0: y, w, h, dir, boxes, sway: 0 };
  }

  function create(L, skill) {
    return { skill: skill || null, luck: skill === 'lucky' ? 1 : 0, safe: -1, twirl: false, rise: false, since: 9, from: 0, L, time: 0, x: 0, y: C.GROUND, v: 0, mode: 'run', grounded: true, air: 0, buffer: 0, held: false, dead: false, won: false, stars: new Set(), gifts: new Set(), portal: 0, checkpoint: -1, spin: 0, speed: 1, gear: 0, bonked: new Map(), again: false };      // again = just flattened someone, so he may jump once more in the air
  }

  /** The player standing (or flying) at x, with everything he passed on the way already counted. For tests and ?seek= */
  function placeAt(L, x, skill) {
    const s = create(L, skill); s.x = x;
    while (s.portal < L.portals.length && L.portals[s.portal].x <= x) s.mode = L.portals[s.portal++].mode;
    while (s.gear < L.speeds.length && L.speeds[s.gear].x <= x) s.speed = L.speeds[s.gear++].k;
    while (s.checkpoint + 1 < L.checkpoints.length && L.checkpoints[s.checkpoint + 1] <= x) s.checkpoint++;
    if (s.mode === 'fly') { s.y = 290; s.grounded = false; }
    return s;
  }

  /** Player hit box. */
  function body(s) {
    return s.mode === 'fly' ? { l: s.x - 24, r: s.x + 26, t: s.y - 72, b: s.y - 26 } : { l: s.x - 18, r: s.x + 20, t: s.y - 78, b: s.y - 5 };
  }

  /** Falling icicles: let go this many beats before you get there, and take this long to fall. */
  const LET_GO = 2.8 * BEAT_PX, FALL = .9 * BEAT_PX;
  /** 0 = still hanging, 1 = stuck in the ground. Like everything here it depends on how far the player has come, not on time. */
  const fallen = (h, x) => Math.max(0, Math.min(1, (x - h.x + LET_GO) / FALL));

  function hazardY(h, x) {
    if (h.drop) { const top = C.CEILING + h.h - 18, k = fallen(h, x); return top + (h.y0 - top) * k * k; }
    return h.sway ? h.y0 + Math.sin(x / BEAT_PX / h.swayBeats * Math.PI * 2) * h.sway : h.y0;
  }

  function touches(b, h, x, at) {
    const y = at ? at.y : hazardY(h, x), hx = at ? at.x : h.x;
    if (h.r) {
      const cx = hx, cy = y - (h.up || h.h / 2);
      const dx = cx - Math.max(b.l, Math.min(cx, b.r)), dy = cy - Math.max(b.t, Math.min(cy, b.b));
      return dx * dx + dy * dy < h.r * h.r;
    }
    const dir = h.dir || 1;                                // -1 = hangs from above, its boxes reach downwards
    for (const [ox, up, w, hh] of h.boxes) {
      const lo = y - dir * up, hi = y - dir * (up + hh);
      if (b.r > hx + ox - w / 2 && b.l < hx + ox + w / 2 && b.b > Math.min(lo, hi) && b.t < Math.max(lo, hi)) return true;
    }
    return false;
  }

  /** How high a platform is when the player has reached x. Only floating ice and lifts move: ice sinks while he runs over it, a lift goes up. */
  const surface = (p, x) => { if (!p.sink) return p.y; const k = Math.max(0, Math.min(1, (x - p.x0) / (p.x1 - p.x0))); return p.y + p.sink * k * k; };

  const overGround = (L, x) => { for (const [a, b] of L.ground) if (x >= a - 12 && x <= b + 12) return true; return false; };

  /** The floor he lands on when he goes from height `was` to height `to` at x, or null. stood = he was standing a moment ago. */
  function floorAt(L, x, was, to, stood) {
    let floor = null;
    if (overGround(L, x) && was <= C.GROUND + 14 && to >= C.GROUND) floor = C.GROUND;
    for (const p of L.platforms) {
      if (x < p.x0 - 10 || x > p.x1 + 10) continue;
      const y = surface(p, x), rides = stood && p.sink && Math.abs(was - y) < 4;      // rides = goes down together with the floe, instead of falling after it in tiny hops
      if ((rides || (was <= y + (p.roof || p.hill || p.ledge || p.bridge || p.ice || p.floe || p.lift ? 18 : 6) && to >= y)) && (floor === null || y < floor)) floor = y;
    }
    return floor;
  }
  /** Will he touch down so soon that this tap is really meant for the next jump from the ground, or for a high bounce off an enemy? Then Dancer keeps the twirl. */
  function landsSoon(s) {
    let { x, y, v } = s;
    for (let t = 0; t < C.BUFFER; t += C.STEP) { x += C.SPEED * s.speed * C.STEP; v += C.GRAVITY * C.STEP; const was = y; y += v * C.STEP; if (v >= 0 && (floorAt(s.L, x, was, y, false) !== null || overHead(s, x, y))) return true; }
    return false;
  }
  function overHead(s, x, y) {
    const b = body({ mode: 'run', x, y });
    return s.L.enemies.some((m, i) => { if (!STOMP[m.move] || s.bonked.has(i) || Math.abs(m.x - x) > m.reach) return false; const at = enemyAt(m, x); return at && touches(b, m, x, at) && b.b < at.y - Math.max(...m.boxes.map(q => q[1] + q[3])) * .4; });
  }
  /** Something hit him. Rudolph's lucky nose saves him once per run: from then on nothing can hurt him for a moment. */
  function saved(s, out, by) {
    if (s.x < s.safe) { s.safe = Math.max(s.safe, s.x + 24); return true; }               // never let it run out in the middle of something
    if (!s.luck) return false;
    s.luck--; s.safe = s.x + SKILL.SAFE; out.push({ e: 'lucky', by }); return true;
  }

  /**
   * Advance one fixed step. input: { held, pressed } - pressed is true only on the step the
   * finger goes down, so holding does not make him bounce. Returns things that happened.
   */
  function step(s, input) {
    const out = [], dt = C.STEP, L = s.L;
    if (s.dead || s.won) return out;
    s.time += dt; s.x += C.SPEED * s.speed * dt; s.held = input.held;

    const back = s.x - C.SPEED * s.speed * dt;             // where he was a moment ago. These are only for show and sound:
    for (const p of L.platforms) if (p.ice && s.x >= p.x1 && back < p.x1) out.push({ e: 'crack', x: p.x1, y: p.y });
    if (L.def.chase && s.x >= L.def.chase.from * BEAT_PX && back < L.def.chase.from * BEAT_PX) out.push({ e: 'chase' });
    for (const m of L.enemies) if (m.move === 'race' && s.x >= m.x - m.lead && back < m.x - m.lead) out.push({ e: 'racer' });      // "watch out behind you!"
    for (const q of L.gusts) if (s.x >= q.x0 && back < q.x0) out.push({ e: 'gust' });

    while (s.portal < L.portals.length && s.x >= L.portals[s.portal].x) {
      s.mode = L.portals[s.portal++].mode; s.grounded = false; s.air = 1; s.v *= .4; s.buffer = 0; s.again = false; s.twirl = s.skill === 'twirl'; s.rise = false;
      out.push({ e: 'portal', mode: s.mode });
    }

    while (s.gear < L.speeds.length && s.x >= L.speeds[s.gear].x) {
      const up = L.speeds[s.gear].k > s.speed; s.speed = L.speeds[s.gear++].k; out.push({ e: 'speed', up });
    }

    if (s.mode === 'fly') {
      s.v += (input.held ? -C.FLY_LIFT : C.FLY_FALL) * dt;
      for (const q of L.gusts) if (s.x >= q.x0 && s.x < q.x1) s.v += q.push * dt;
      s.v = Math.max(-C.FLY_MAX, Math.min(C.FLY_MAX, s.v));
      s.y += s.v * dt;
      // Floor and ceiling are safe to slide along: only the ice hurts.
      if (s.y > C.GROUND) { s.y = C.GROUND; s.v = 0; }
      if (s.y < C.CEILING + 86) { s.y = C.CEILING + 86; s.v = Math.max(0, s.v); }
    } else {
      s.buffer = input.pressed ? C.BUFFER : s.buffer - dt; s.since += dt; if (!input.held) s.rise = false;
      if (s.buffer > 0 && (s.grounded || s.air < C.COYOTE || (s.again && s.v >= -C.JUMP))) {        // not while the lucky nose is still shooting him out of a hole: the smaller jump would only slow him down
        const air = !s.grounded && s.again; s.v = -C.JUMP; s.grounded = false; s.air = 1; s.buffer = 0; s.again = false; s.since = 0; s.rise = s.skill === 'spring'; s.from = s.y; out.push({ e: 'jump', air });
      } else if (input.pressed && s.twirl && !s.grounded && s.since > .1 && !landsSoon(s)) {
        s.v = -SKILL.TWIRL; s.air = 1; s.buffer = 0; s.since = 0; s.twirl = false; out.push({ e: 'jump', air: true, twirl: true });
      }
      const was = s.y, stood = s.grounded, floats = s.rise && s.v < 0 && s.since > SKILL.HOLD, drops = s.skill === 'spring' && s.v > 0 && s.y < s.from - SKILL.TOP;
      s.v += C.GRAVITY * (floats ? SKILL.FLOAT : drops ? SKILL.DROP : 1) * dt; s.y += s.v * dt;
      if (s.y < C.CEILING + 28) { s.y = C.CEILING + 28; s.v = Math.max(0, s.v); }           // nobody leaves the top of the screen
      const floor = s.v >= 0 ? floorAt(L, s.x, was, s.y, stood) : null;
      if (floor !== null) {
        if (!s.grounded) out.push({ e: 'land', hard: s.v > 500 });
        s.y = floor; s.v = 0; s.grounded = true; s.air = 0; s.again = false; s.twirl = s.skill === 'twirl';
      } else { s.grounded = false; s.air += dt; }
      // Bouncy gumdrops work by themselves as soon as a hoof touches one, however he gets there
      for (let i = 0; i < L.pads.length; i++) {
        const q = L.pads[i]; if (Math.abs(q.x - s.x) > 34 || s.y < q.y - 26 || s.y > q.y + 12 || s.v < -C.JUMP) continue;
        s.v = -q.v; s.grounded = false; s.air = 1; s.buffer = 0; s.again = false; s.rise = false; s.since = 0; out.push({ e: 'bounce', i, x: q.x, y: q.y });
      }
    }

    const b = body(s);
    for (const h of L.hazards) {
      if (h.x + h.w < b.l) continue;
      if (h.x - h.w > b.r) break;
      if (touches(b, h, s.x) && !saved(s, out, h.t)) { s.dead = true; out.push({ e: 'crash', by: h.t }); return out; }
    }
    for (let i = 0; i < L.enemies.length; i++) {
      const m = L.enemies[i]; if (Math.abs(m.x - s.x) > m.reach) continue;
      if (s.bonked.has(i)) continue;
      const at = enemyAt(m, s.x); if (!at || !touches(b, m, s.x, at)) continue;
      const tall = STOMP[m.move] ? Math.max(...m.boxes.map(q => q[1] + q[3])) : 0;
      if (tall && s.mode === 'run' && s.v > 0 && b.b < at.y - tall * .4) {      // came down on its head
        s.bonked.set(i, s.x); s.v = -(s.held || s.buffer > 0 ? C.JUMP : C.BOUNCE); s.grounded = false; s.air = 1; s.buffer = 0; s.again = true; s.since = 0; s.rise = s.skill === 'spring'; s.from = s.y;
        out.push({ e: 'bonk', i, x: at.x, y: at.y - tall, n: s.bonked.size }); continue;
      }
      if (saved(s, out, m.t)) continue;
      s.dead = true; out.push({ e: 'crash', by: m.t, enemy: i }); return out;
    }
    if (s.y > C.GROUND + (L.def.water ? C.LAKE : C.PIT_DEPTH)) {
      const by = L.def.water ? 'lake' : 'pit';
      if (s.luck) { saved(s, out, by); s.y = C.GROUND; s.v = -C.PAD; s.again = true; s.since = 0; return out; }      // lucky: shot straight back out (from the top of the hole, or a fast fall would count twice), with one more jump to steer with
      s.dead = true; out.push({ e: 'crash', by }); return out;
    }

    const cy = (b.t + b.b) / 2;
    for (const [list, got, e] of [[L.stars, s.stars, 'star'], [L.gifts, s.gifts, 'gift']]) {
      const pull = s.skill === 'magnet' && e === 'star' ? SKILL.MAGNET : 0;
      for (let i = 0; i < list.length; i++) {
        const o = list[i];
        if (o.x < s.x - 90 - pull) continue;
        if (o.x > s.x + 90 + pull) break;
        const dx = Math.abs(o.x - s.x), dy = Math.abs(o.y - cy);
        if (!got.has(i) && dx < o.r + 22 + pull && dy < o.r + 34 + pull) { got.add(i); out.push({ e, i, x: o.x, y: o.y, pulled: dx >= o.r + 22 || dy >= o.r + 34 }); }
      }
    }
    while (s.checkpoint + 1 < L.checkpoints.length && s.x >= L.checkpoints[s.checkpoint + 1]) { s.checkpoint++; out.push({ e: 'checkpoint', i: s.checkpoint }); }
    if (s.x >= L.length) { s.won = true; out.push({ e: 'win' }); }
    return out;
  }

  const copy = s => ({ ...s, stars: new Set(s.stars), gifts: new Set(s.gifts), bonked: new Map(s.bonked) });
  return { C, SKILL, HAZARDS, ENEMIES, STOMP, enemyAt, build, create, placeAt, step, body, hazardY, surface, fallen, LET_GO, FALL, copy, touches };
});
