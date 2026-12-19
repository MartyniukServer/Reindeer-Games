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
    'thin-ice': [
      ...from('backgrounds', 'frozen-lake', 'lake-ice'), ...from('terrain', 'lake-left', 'lake-mid', 'lake-right', 'shore-left', 'shore-mid', 'shore-right'), ...seq('terrain/floe', 3), ...[1, 2, 3].flatMap(n => seq('terrain/thin-' + n, 3)),
      ...from('hazards', 'cube', 'lake-rock', 'lake-crystal', 'ice-teeth', 'snowroll', 'slidecube', 'berg', 'skyfloe'), ...seq('effects/splash', 7), ...seq('effects/ripple', 7), ...seq('effects/crack', 7), ...seq('effects/shatter', 7), 'effects/gust-1', 'effects/gust-2',
      ...from('scenery', 'fishhut-1', 'fishhut-2', 'tackle', 'lantern-post', 'ice-arch', 'ice-peaks', 'ice-peaks-2', 'boulder-1', 'boulder-2', 'boulder-3', 'reeds-1', 'reeds-2', 'reeds-3', 'berries-1', 'berries-2', 'island'),
      ...seq('enemies/pingu-walk', 10), ...seq('enemies/pingu-laugh', 2), ...from('enemies', 'pingu-squat', 'pingu-up', 'pingu-glide', 'pingu-down', 'pingu-land', 'pingu-rest', 'slider-rest', 'slider-happy', ...[2, 3, 4, 5, 6].map(n => 'slider-slide-' + n)),
      ...from('enemies', 'seal-hole', 'seal-low', 'seal-peek', 'seal-up-1', 'seal-up-2', 'seal-up-3', 'seal-laugh', 'seal-dive'), ...seq('enemies/pusher-idle', 2), ...seq('enemies/pusher-push', 3), ...seq('enemies/pusher-laugh', 3), 'enemies/pusher-shock', 'enemies/pusher-dizzy',
    ],
    'blizzard-blitz': [
      ...from('backgrounds', 'storm-peaks', 'peaks'), ...from('terrain', 'stone-left', 'stone-mid', 'stone-right', 'rope-1', 'rope-2'), ...from('hazards', 'barrier', 'wreck', 'snowblocks', 'icefall', 'ice-tower', 'ice-shelf', 'storm-flake', 'woolball', 'iceball'), ...seq('hazards/shelf', 7),
      ...seq('effects/gale', 5), ...seq('effects/snowburst', 8), ...[2, 5, 6, 7].map(n => 'effects/drift-' + n), ...[4, 5, 6, 7, 8].map(n => 'effects/avalanche-' + n), ...from('effects', 'shard-1', 'shard-2'),
      ...from('scenery', 'bent-1', 'bent-2', 'bent-3', 'bent-4', 'firs', 'buried-1', 'buried-2', 'buried-3', 'crag-1', 'crag-2', 'crag-3', 'snowhill-1', 'snowhill-2', 'flag', 'cornice', 'snowcliff'),
      ...seq('enemies/penguin-slide', 3), 'enemies/penguin-dizzy', ...seq('enemies/snowman-idle', 2), ...from('enemies', 'snowman-laugh', 'snowman-shock'), ...seq('enemies/yeti-idle', 2), ...seq('enemies/yeti-wind', 2), ...seq('enemies/yeti-laugh', 2), 'enemies/yeti-throw', 'enemies/yeti-shock',
    ],
    'workshop-mayhem': [
      'backgrounds/workshop', ...['metal', 'crate', 'belt'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')), 'objects/giftpad-1', ...seq('hazards/press', 8), ...seq('hazards/hammer', 8),
      ...from('hazards', 'woodbox', 'toolbox', 'toolbox-red', 'spool', 'spikes', 'spikes-down', 'gear', 'bauble', 'present', 'block'),
      ...from('scenery', 'shelves-1', 'shelves-2', 'shelves-3', 'workbench', 'sewing', 'giftbelt-1', 'giftbelt-2', 'machine-1', 'machine-2', 'machine-3', 'gifts-1', 'gifts-2', 'barrel', 'sack', 'toybox', 'lantern', 'gear-tower', 'gear-arch'),
      ...seq('enemies/nutcracker-walk', 4), ...seq('enemies/robot-walk', 4), ...from('enemies', 'nutcracker-stand', 'nutcracker-toot', 'nutcracker-dizzy', 'robot-stand', 'robot-crouch', 'robot-laugh', 'robot-dizzy'),
      ...from('enemies', 'jester-idle-1', 'jester-idle-2', 'jester-laugh-1', 'jester-laugh-2', 'jester-wind-1', 'jester-wind-2', 'jester-throw', 'jester-shock', 'jester-cheer', 'jack-shut', 'jack-peek', 'jack-hat', 'jack-scared', 'jack-up-1', 'jack-up-2'),
    ],
    'gingerbread-gauntlet': [
      'backgrounds/gingerbread', ...['cookie', 'cookie2', 'icing'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')), ...seq('objects/spring', 3), ...seq('terrain/crumble', 4),
      ...from('hazards', 'gspike-1', 'gspike-2', 'gspike-3', 'gbox-1', 'gbox-2', 'mintsaw', 'cookiesaw', 'pinwheel', 'mintroll', 'gumball', 'gblock'),
      ...from('scenery', 'ghouse-1', 'ghouse-2', 'ghouse-3', 'ggate', 'gtree-1', 'gtree-2', 'gtree-3', 'gtree-4', 'glolly-1', 'glolly-2', 'glolly-3', 'glolly-4', 'gdrops', 'gmints', 'gfence', 'gwall', 'glamp', 'gsign', 'grocks'),
      ...seq('enemies/cookieman-walk', 7), ...seq('enemies/cupcake-walk', 7), ...from('enemies', 'cookieman-stand', 'cookieman-angry', 'cookieman-laugh', 'cookieman-dizzy', 'cupcake-crouch', 'cupcake-slide-1', 'cupcake-slide-2', 'cupcake-chomp', 'cupcake-dizzy'),
      ...from('enemies', 'mallow-sit', 'mallow-push', 'mallow-up', 'mallow-top', 'mallow-land', 'mallow-rest', 'mallow-laugh', 'mallow-dizzy'),
    ],
    'midnight-express': [
      'backgrounds/midnight', ...['roof', 'roof2', 'beam'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')), ...seq('effects/smoke', 8),
      ...from('hazards', 'chim-1', 'chim-2', 'chim-brick', 'stack-1', 'stack-2', 'stack-3', 'stack-4', 'lantern', 'ornfall', 'ornfall-hang', 'ornfall-fall', 'present'),
      ...from('scenery', 'mhouse-1', 'mhouse-2', 'mhouse-3', 'mclock', 'mhall', 'mturret-1', 'mturret-2', 'mfence-1', 'mfence-2', 'mlights', 'mdormer-1', 'mdormer-2', 'mdormer-3', 'mdormer-4'),
      ...seq('enemies/cat-walk', 8), ...from('enemies', 'cat-stand', 'cat-laugh', 'cat-dizzy'), ...seq('enemies/owl-fly', 7), ...seq('enemies/owl-dive', 7), ...from('enemies', 'owl-shout', 'owl-dizzy', 'owl-laugh'), ...seq('enemies/giftbird-fly', 7),
      ...seq('enemies/postelf-run', 8), ...from('enemies', 'postelf-idle-1', 'postelf-idle-2', 'postelf-wind-1', 'postelf-wind-2', 'postelf-throw', 'postelf-shock', 'postelf-cheer', 'postelf-dizzy'),
    ],
    'aurora-ascension': [
      'backgrounds/northern', ...['lights', 'astrip', 'icebar'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')), ...seq('effects/aurora', 8), ...seq('effects/aportal', 8),
      ...from('hazards', 'acrystal-1', 'acrystal-2', 'acrystal-3', 'aspike', 'aflake', 'aorn', 'ablock', 'acap'), ...seq('hazards/cgate', 8),
      ...from('scenery', 'aisle-1', 'aisle-2', 'aisle-3', 'aisle-4', 'acloud-1', 'acloud-2', 'acloud-3', 'acloud-4', 'agarland-1', 'agarland-2', 'ahang-1', 'ahang-2', 'amoon'),
      ...seq('enemies/wisp-fly', 7), ...seq('enemies/wisp-dive', 4), ...from('enemies', 'wisp-wink', 'wisp-happy', 'wisp-laugh', 'wisp-shout'),
      ...seq('enemies/snowowl-fly', 7), ...seq('enemies/snowowl-dive', 3), ...from('enemies', 'snowowl-glide', 'snowowl-shout'),
      ...seq('enemies/sprite-fly', 7), ...seq('enemies/sprite-dive', 3), ...from('enemies', 'sprite-dizzy', 'sprite-laugh', 'sprite-shout'),
    ],
    'sweater-overload': [
      ...from('backgrounds', 'sw-red', 'sw-purple', 'sw-blue', 'sw-green'), ...['swg-red', 'swg-green', 'swg-blue', 'swg-purple', 'swg-cream', 'swg-cane', 'swledge'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')),
      ...seq('effects/arrows', 5), ...seq('effects/fw', 5), ...seq('hazards/swspike', 5), ...seq('hazards/zap', 3), ...from('hazards', 'swsaw', 'swmine', 'swblock', 'swcap', 'gorn'),
      ...from('scenery', 'swcloud-1', 'swcloud-2', 'swcloud-3', 'swcloud-4', 'swtrees-1', 'swtrees-2', 'swtrees-3'),
      ...seq('enemies/monster-walk', 8), ...from('enemies', 'monster-laugh', 'monster-slide-1', 'monster-slide-2', 'monster-crouch', 'monster-stand', 'monster-dizzy'),
      ...seq('enemies/octopus-walk', 7), ...from('enemies', 'octopus-laugh', 'octopus-angry', 'octopus-dizzy'), ...from('enemies', 'rorn-sit', 'rorn-rest', 'rorn-push', 'rorn-up', 'rorn-top', 'rorn-land'),
    ],
    'night-before': [
      'backgrounds/npole', ...['fg-red', 'fg-green', 'fg-blue', 'fledge'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')), ...seq('terrain/fblock', 3),
      ...seq('hazards/fgift', 3), ...seq('hazards/fsaw', 3), ...seq('hazards/fmine', 3), ...from('hazards', 'fdrum', 'fhorse', 'flamp', 'fblock', 'fcap'),
      ...seq('objects/fspring', 3), ...from('objects', 'fgate', 'santa'), ...seq('effects/sun', 3),
      ...from('scenery', 'fworkshop', 'fgazebo', 'ffountain', 'fbench', 'fsnowman', 'ftree', 'fpine-1', 'fpine-2', 'fpine-3', 'ffence-1', 'fmound', 'frocks', 'flights', 'fballoon-1', 'fballoon-2', 'fballoon-3'),
      ...seq('enemies/fairy-fly', 7), ...from('enemies', 'fairy-happy', 'fairy-laugh', 'fairy-shout'),
    ],
    'booby-trap': [
      'backgrounds/house', ...['ground', 'hwood', 'hred', 'hstone', 'hroof', 'hshelf'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')),
      ...seq('hazards/hpaint', 4), ...seq('hazards/htoy', 3), ...seq('hazards/hball', 4), ...seq('hazards/bshelf', 9), ...from('hazards', 'pcan', 'iron-hang', 'iron-fall'),
      'objects/hpad-1', ...seq('effects/feather', 8),
      ...from('scenery', 'htree-1', 'htree-2', 'htree-3', 'hstairs', 'hfire', 'hwindow', 'hlamp', 'hchair', 'hsofa', 'hside', 'hpoinsettia', 'hbooks', 'hclock', 'hpicture', 'hwreath',
        'hfridge', 'hoven', 'hsink', 'hisland', 'hpans', 'htable', 'fpine-1', 'fpine-2', 'fpine-3', 'fsnowman', 'ftree', 'ffence-1'),
      ...seq('enemies/harry-walk', 4), ...from('enemies', 'harry-shock', 'harry-slip'), ...seq('enemies/marv-walk', 3), ...seq('enemies/marv-slide', 3), ...from('enemies', 'marv-crouch', 'marv-shock', 'marv-slip'),
      ...from('enemies', 'spider-rest', 'spider-sit', 'spider-push', 'spider-up', 'spider-top', 'spider-land'),
    ],
    'holiday-meltdown': [
      'backgrounds/griswold', ...['ground', 'vsnow', 'vdeck', 'vroof', 'vgutter'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')),
      ...seq('hazards/ladder', 6), ...seq('hazards/xtree', 6), ...from('hazards', 'vtangle-1', 'vtangle-2', 'vpost-1', 'vpost-2', 'vwire', 'pie'),
      'objects/vpad-1', 'objects/vsled', ...seq('effects/vlights', 5), ...seq('effects/vspark', 8), ...seq('effects/vspray', 5), ...seq('effects/fw', 5),
      ...from('scenery', 'vwagon', 'vrv', 'vladders', 'vgable', 'vhut', 'vfence-1', 'vfence-2', 'vgate', 'vstairs', 'vfallen', 'fpine-1', 'fpine-2', 'fpine-3', 'fsnowman', 'ftree',
        'htree-1', 'hfire', 'hsofa', 'hlamp', 'hchair', 'hside', 'hwindow', 'hclock'),
      ...['clark', 'eddie', 'art'].flatMap(k => seq('enemies/' + k + '-walk', 4)), ...seq('enemies/squirrel-slide', 3), ...seq('enemies/vsled-slide', 3),
      ...from('enemies', 'clark-laugh', 'clark-shock', 'eddie-laugh', 'eddie-shock', 'art-point', 'art-slip', 'aunt-idle-1', 'aunt-idle-2', 'aunt-wind-1', 'aunt-wind-2', 'aunt-throw',
        'aunt-shock', 'aunt-laugh', 'squirrel-mad', 'squirrel-shock', 'vsled-walk-1', 'vsled-walk-3', 'vsled-crouch'),
    ],
    'rooftop-rescue': [
      ...from('backgrounds', 'santa-1', 'santa-2', 'santa-3'), ...['ground', 'sroof', 'swork', 'sfloat'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')), ...seq('objects/sportal', 2),
      ...from('hazards', 'chim-s1', 'chim-s2', 'chim-s3', 'sdish-1', 'sdish-2', 'sramp', 'giftfall', 'giftfall-hang', 'sball', 'sgift'), ...seq('hazards/sorn', 3), ...seq('hazards/sfan', 3), ...seq('hazards/spress', 4),
      ...from('town', 'chimney', 'chimney-snow', 'wreath'), 'sky/sleigh', ...seq('effects/smoke', 8), ...seq('effects/fw', 5),
      ...from('scenery', 'ssuit', 'sglobe', 'ssleigh', 'ssack', 'sbox', 'schimney', 'svane', 'spots', 'smachine', 'smail', 'sscope', 'sorbit', 'slamp', 'sgears', 'sbelt', 'scrane'),
      ...from('enemies', 'bernard-stand', 'bernard-talk', 'bernard-point', 'bernard-shock', 'bernard-dizzy'), ...seq('enemies/bernard-walk', 4), ...seq('enemies/bear-walk', 8),
      ...from('enemies', 'gelf-idle-1', 'gelf-idle-2', 'gelf-wind-1', 'gelf-wind-2', 'gelf-throw', 'gelf-shock', 'gelf-laugh', 'gelfgirl-cheer', 'gelfgirl-dizzy'), ...seq('enemies/gelfgirl-run', 4),
      ...seq('enemies/srobot-walk', 5), ...seq('enemies/strain-roll', 3), ...seq('enemies/giftbird-fly', 7),
    ],
    'nightmare-noel': [
      ...from('backgrounds', 'nightmare-1', 'nightmare-2'), ...['ground', 'nknit', 'nroof', 'nledge'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')), ...seq('effects/nportal', 3), ...seq('effects/fw', 5),
      ...seq('hazards/ntomb', 4), ...seq('hazards/npkn', 3), ...seq('hazards/ngift', 3), ...seq('hazards/nbones', 4), ...from('hazards', 'nspin', 'npump'), ...from('town', 'chimney', 'chimney-snow', 'wreath'),
      ...from('scenery', 'ntree', 'ntreel', 'nlamp', 'nlamp2', 'nlant-1', 'nlant-2', 'nlant-3', 'nfence', 'ngate', 'nsally', 'nmound', 'ncane', 'nwave', 'nlolly', 'nspiral', 'nfog', 'house', 'bakery', 'toyshop', 'cottage-1', 'xmas-1', 'xmas-2', 'lamps'),
      ...seq('enemies/nghost-walk', 3), ...seq('enemies/zero-fly', 5), ...seq('enemies/jackfly-fly', 3), ...seq('enemies/nbat-fly', 3), ...from('enemies', 'nchomp-shut', 'nchomp-peek', 'nchomp-up-1', 'nchomp-up-2', 'nchomp-hat', 'nchomp-scared'),
    ],
    'polar-express': [
      ...from('backgrounds', 'polar-1', 'polar-2', 'polar-3', 'polar-4', 'polar-5'), ...['ground', 'pcar', 'pbridge', 'pledge', 'hwood', 'lake'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')),
      ...seq('terrain/pcrack', 4), ...seq('effects/pportal', 4), ...seq('effects/fw', 5),
      ...seq('hazards/pcase', 4), ...seq('hazards/pmug', 2), ...from('hazards', 'pbox', 'pgift', 'pcocoa', 'pbell', 'pblock', 'pcap'),
      ...from('scenery', 'plamp', 'plamp2', 'pbench', 'pcross', 'plight', 'psema', 'pengine', 'pcarriage', 'ptunnel-1', 'ptunnel-2', 'ptunnel-3'),
      ...from('enemies', 'conductor-stand', 'conductor-whistle', 'conductor-point', 'conductor-shock'), ...seq('enemies/conductor-walk', 3),
      ...from('enemies', 'hobo-stand', 'hobo-ski', 'hobo-dizzy'), ...seq('enemies/hobo-run', 3), ...seq('enemies/ploco-roll', 3), ...seq('enemies/pticket-fly', 7),
      ...from('enemies', 'waiter-idle-1', 'waiter-idle-2', 'waiter-wind-1', 'waiter-wind-2', 'waiter-throw', 'waiter-shock', 'waiter-laugh'),
    ],
    'gift-heist': [
      ...from('backgrounds', 'grinch-1', 'grinch-2'), ...['grwho', 'grrock', 'grroof1', 'grroof2', 'grroof3', 'grledge', 'vsnow'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')),
      ...seq('effects/grportal', 6), ...seq('effects/vlights', 5), ...seq('effects/vspray', 5), 'objects/grsled',
      ...from('hazards', 'grbox', 'grorn', 'grsock', 'grvac', 'grbell', 'grstar', 'grwreath', 'grslide', 'grroll', 'grblock', 'grcap'), ...seq('hazards/grsack', 3), ...seq('hazards/grpile', 4),
      ...from('scenery', 'grhouse-1', 'grhouse-2', 'grhouse-3', 'grtree', 'grcane', 'grarch', 'grlamp', 'grsleigh', 'grmound-1', 'grmound-2', 'grmound-3', 'grcrag-1', 'grcrag-2', 'grroofy-1', 'grroofy-2'),
      ...from('enemies', 'grinch-idle-1', 'grinch-idle-2', 'grinch-walk-1', 'grinch-wind-1', 'grinch-wind-2', 'grinch-laugh', 'grinch-throw', 'grinch-shock', 'grinch-dizzy', 'max-bark', 'max-dizzy'),
      ...from('enemies', 'grchomp-crouch', 'grchomp-walk-1', 'grchomp-walk-3', ...['sit', 'up', 'top', 'land', 'push', 'rest', 'shock', 'laugh'].map(k => 'grspring-' + k)),
      ...seq('enemies/max-run', 9), ...seq('enemies/grwalk-walk', 7), ...seq('enemies/grchomp-slide', 3), ...seq('enemies/grfly-fly', 3),
    ],
    'big-city': [
      ...from('backgrounds', 'elf-1', 'elf-2', 'elf-3'), ...['ebeam', 'enorth', 'ebrick', 'esweat', 'eroof', 'ecane'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')),
      ...seq('effects/eportal', 3), ...seq('effects/vlights', 5), ...seq('objects/epad', 2), 'enemies/etaxi-roll-1', ...from('terrain', 'belt-left', 'belt-mid', 'belt-right'),
      ...from('hazards', 'esyrup', 'ecookie', 'epancake', 'egum', 'enews', 'email', 'etrash', 'egift', 'egifts', 'ebar', 'elamp', 'estar', 'eorn', 'esnow', 'esball', 'eblock', 'ecap'), ...seq('hazards/etree', 3),
      ...from('scenery', 'eshop', 'estore', 'emailroom', 'ekiosk', 'elamppost', 'epine-1', 'epine-2', 'ebench', 'elolly', 'ecanes', 'ecab', 'ebelt', 'esacks', 'egarland', 'ebigcane'),
    ],
    'toy-store': [
      ...from('backgrounds', 'jingle-1', 'jingle-2'), ...['jred', 'jstone', 'jshelf', 'jledge'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')),
      ...seq('effects/jportal', 3), ...seq('effects/fw', 5), ...seq('effects/arrows', 5), ...seq('hazards/jcarousel', 4), ...seq('hazards/jbox', 3), ...seq('hazards/jgift', 3),
      ...from('hazards', 'jbear', 'jtoy', 'jhorse', 'jtbox', 'jblock', 'jcap'),
      ...from('scenery', 'jstore', 'jstore2', 'jdisplay', 'jshelf-1', 'jshelf-2', 'jshelf-3', 'jcart', 'jcart2', 'jcart3', 'jescal'), ...seq('scenery/jfloat', 7),
      ...from('enemies', 'howard-stand', 'howard-cheer', 'howard-shock', 'howard-dizzy', 'myron-idle-1', 'myron-idle-2', 'myron-throw', 'myron-wind-1', 'myron-wind-2', 'myron-laugh', 'myron-shock'),
      ...from('enemies', 'jrobot-stand', 'jrobot-zap', 'jrobot-shock', 'jrobot-dizzy', 'jcart-crouch', 'jjack-shut', 'jjack-peek', 'jjack-up-1', 'jjack-up-2', 'jjack-hat', 'jjack-scared'),
      ...seq('enemies/howard-run', 4), ...seq('enemies/myron-run', 3), ...seq('enemies/jrobot-walk', 4), ...seq('enemies/jcart-roll', 3), ...seq('enemies/jdrone-fly', 4), ...seq('enemies/jrocket-fly', 3),
    ],
    'snow-day': [
      ...from('backgrounds', 'cstory-1', 'cstory-2', 'cstory-3', 'cstory-4'), ...['cssweat', 'csbrick', 'csledge'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')),
      ...seq('effects/csportal', 3), ...seq('objects/cspad', 2), ...seq('hazards/cslamp', 4), ...seq('hazards/csman', 3),
      ...from('hazards', 'cssled', 'csmailbox', 'csradio', 'cscrate', 'csbunny', 'cspile', 'cspole', 'csgift', 'csheap', 'csroll', 'csball', 'csstar', 'csblock', 'cscap'),
      ...from('scenery', 'cscabin', 'cscar', 'cslamppost', 'csfence', 'cssnowman', 'csfort-1', 'csfort-2', 'csflag', 'cssuit', 'cspark', 'cssteps', 'csfence2', 'cssledpile',
        'cswindows', 'csentry', 'csawning', 'cscrates', 'cschim-1', 'cschim-2', 'cswindow', 'cslights'),
      ...from('enemies', 'ralphie-stand', 'ralphie-cheer', 'ralphie-dizzy', 'randy-crouch', 'randy-flat', 'randy-laugh', 'bumpus-stand', 'bumpus-bark', 'bumpus-flat',
        'cssanta-stand', 'cssanta-gift', 'cssanta-shock', 'cssanta-dizzy', 'csrun-roll-1'),
      ...['farkus', 'dill'].flatMap(k => from('enemies', ...['idle-1', 'idle-2', 'wind-1', 'wind-2', 'throw', 'shock', 'dizzy'].map(p => k + '-' + p))),
      ...seq('enemies/ralphie-walk', 4), ...seq('enemies/randy-walk', 4), ...seq('enemies/bumpus-run', 3), ...seq('enemies/cssanta-walk', 2), ...seq('enemies/csfly-fly', 3),
    ],
    'forgotten-village': [
      ...from('backgrounds', 'klaus-1', 'klaus-2'), ...['kred', 'kwood', 'krock', 'kroof', 'kledge'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')),
      ...seq('effects/kportal', 3), ...seq('effects/vlights', 5), ...seq('effects/vspray', 5), 'objects/ksled', ...seq('hazards/kmail', 3),
      ...from('hazards', 'ksack', 'kcrate', 'kgifts', 'klantern', 'khorse', 'kdrum', 'kblocks', 'kbear', 'khollow', 'ksnow', 'kgift', 'klamp', 'kblock', 'kcap'),
      ...from('scenery', 'khouse-1', 'khouse-2', 'khouse-3', 'kworkshop', 'klamppost', 'kbanner', 'ksleigh', 'kcabin', 'kcabin2', 'kmill', 'kbell', 'ktrees', 'ktrain', 'kscaffold', 'kcart', 'klogpile'),
      ...from('enemies', 'jesper-stand', 'jesper-shock', 'jesper-cheer', 'kgrump-stand', 'kgrump-shout', 'kgrump-dizzy', 'kfox-walk-1', 'kfox-walk-3', 'kfox-crouch', 'kfox-flat', 'kfox-laugh',
        'krabbit-rest', 'krabbit-sit', 'krabbit-push', 'krabbit-up', 'krabbit-top', 'krabbit-land', 'krabbit-flat', 'krabbit-laugh', 'ksoldier-toot', 'ksoldier-flat', 'ksoldier-dizzy'),
      ...['klaus', 'kmum'].flatMap(k => from('enemies', ...['idle-1', 'idle-2', 'wind-1', 'wind-2', 'throw', 'shock', 'laugh'].map(p => k + '-' + p))),
      ...seq('enemies/jesper-run', 3), ...seq('enemies/kgrump-walk', 3), ...seq('enemies/kfox-slide', 3), ...seq('enemies/ksoldier-walk', 4), ...seq('enemies/ksled-roll', 2),
      ...seq('enemies/klog-roll', 3), ...seq('enemies/kbird-fly', 3), ...seq('enemies/kletter-fly', 3),
    ],
    'midnight-mischief': [
      ...from('backgrounds', 'gremlins-1', 'gremlins-2'), ...['gstone', 'gbrick', 'gcarpet', 'gledge'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')),
      ...seq('effects/gportal', 3), ...seq('effects/arrows', 5), ...seq('effects/vlights', 5), ...seq('hazards/ggift', 4), ...seq('hazards/gtv', 6), ...seq('hazards/gsplash', 3),
      ...from('hazards', 'gpopcorn', 'gspill', 'gseat', 'gprojector', 'gvhs', 'gclock', 'gball', 'gmblock', 'gmcap'),
      ...from('scenery', 'gchimney', 'gmhouse-1', 'gmhouse-2', 'gmachine', 'grope', 'gseats', 'gshelf-1', 'gshelf-2', 'gtree', 'ggifts', 'gtvset', 'gvent'),
      ...from('enemies', 'gizmo-stand', 'gizmo-shock', 'gizmo-cheer', 'gpop-shut', 'gpop-peek', 'gpop-hat', 'gpop-scared'),
      ...seq('enemies/gizmo-run', 4), ...seq('enemies/gremlin-walk', 6), ...seq('enemies/billy-walk', 6), ...seq('enemies/gpop-up', 2), ...seq('enemies/gwagon-roll', 2),
      ...seq('enemies/gornfly-fly', 3),
    ],
    'christmas-carol': [
      ...from('backgrounds', 'carol-1', 'carol-2'), ...['cstone', 'cwall', 'croof', 'cledge'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')),
      ...seq('effects/cportal', 3), ...seq('effects/sun', 3), ...seq('hazards/cghost', 2),
      ...from('hazards', 'ccrate', 'cbarrel', 'cgifts', 'cpile', 'cgear', 'cgear2', 'cmace', 'cwatch', 'csball', 'cblock', 'ccap'),
      ...from('scenery', 'clamp-1', 'clamp-2', 'cgclock', 'cshop', 'ccarriage', 'cfire', 'cwindow', 'cblue', 'cshop2', 'cdoor', 'cbridge', 'cfence', 'cchim-1', 'cchim-2'),
      ...from('enemies', 'scrooge-stand', 'scrooge-cane', 'scrooge-shock', 'scrooge-flat', 'cbob-stand', 'cbob-cheer', 'cpresent-stand', 'cpresent-shock', 'cpresent-cheer',
        'cfuture-crouch', 'cfuture-walk-1', 'cfuture-walk-3', 'cfuture-flat', 'cfuture-laugh', ...['idle-1', 'idle-2', 'wind-1', 'wind-2', 'throw', 'shock', 'laugh'].map(p => 'cfred-' + p)),
      ...seq('enemies/scrooge-walk', 5), ...seq('enemies/cbob-walk', 5), ...seq('enemies/cpresent-run', 3), ...seq('enemies/cfuture-slide', 3), ...seq('enemies/marley-fly', 3),
      ...seq('enemies/cpastg-fly', 3),
    ],
    'toy-soldiers': [
      ...from('backgrounds', 'nuback-1', 'nuback-2', 'nuback-3', 'nuback-4'), ...['nucarpet', 'nubridge', 'nutoys', 'nunote'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')),
      ...seq('effects/nuportal', 3), ...seq('effects/vlights', 5), 'objects/nupad-1',
      ...from('hazards', 'nublock', 'nucap', 'nushoes', 'nuhorse', 'nucar', 'nucube', 'nuflake', 'nucrown', 'nutiara'), ...seq('hazards/nudrum', 3), ...seq('hazards/nugift', 3),
      ...from('scenery', 'nutree', 'nubanner', 'nubanner2', 'nuarch', 'nuwindow', 'nusleigh', 'nurocker', 'nututu', 'nututu2'),
      ...from('enemies', ...['sit', 'push', 'up', 'top', 'land', 'rest', 'laugh', 'flat'].map(p => 'nuballet-' + p)),
      ...['nured', 'nudrummer', 'nutrump', 'nutrain'].flatMap(k => from('enemies', k + '-roll-1', k + '-flat', k + '-laugh')), ...seq('enemies/nustar-fly', 3), ...seq('enemies/nuswan-fly', 3),
      ...seq('enemies/nutcracker-walk', 4), ...from('enemies', 'nutcracker-stand', 'nutcracker-toot', 'nutcracker-dizzy'),      // borrowed: Workshop Mayhem's marching nutcracker
    ],
    'frozen-adventure': [
      ...from('backgrounds', 'fzback-1', 'fzback-2', 'fzback-3', 'fzback-4'), ...['fzsnow', 'fzbrick', 'fzglass', 'fzledge'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')),
      ...seq('terrain/fzmelt', 4), ...seq('effects/fzportal', 3), ...seq('effects/vlights', 5),
      ...from('hazards', 'fzblock', 'fzcap', 'fzgifts', 'fzcane', 'fztree', 'fzhat2', 'fzbroom', 'fzbroom2', 'csroll'), ...seq('hazards/fzlump', 3),
      ...from('scenery', 'fzfrosty', 'fzpine', 'fzpresents', 'fzcandy', 'fzsweep', 'fzbridge', 'fzdome', 'fzwindow', 'fzwindow2'),
      ...['fzhop', 'fzmuff', 'fzwave'].flatMap(k => from('enemies', ...['sit', 'push', 'up', 'top', 'land', 'rest', 'laugh', 'flat'].map(p => k + '-' + p))),
      ...from('enemies', 'fzslide-roll-1', 'fzslide-flat', 'fzslide-laugh'), ...seq('enemies/fzhat-fly', 3),
      ...seq('enemies/frosty-walk', 8), ...seq('enemies/frosty-laugh', 2), ...seq('enemies/csfly-fly', 3),      // borrowed: Frosty Forest's walking snowman, Snow Day's flying snowball
    ],
    'fire-ice': [
      ...from('backgrounds', 'fireice-1', 'fireice-2', 'fireice-3'), ...['fisnow', 'fiflame', 'filava', 'fisroof', 'fifroof', 'filedge'].flatMap(k => from('terrain', k + '-left', k + '-mid', k + '-right')),
      ...seq('effects/fiportal', 3), ...seq('effects/vlights', 5), ...seq('hazards/fiice', 4), ...seq('hazards/fiburn', 4), ...seq('hazards/fiheat', 5),
      ...from('hazards', 'ficrystal', 'ficube', 'fipot', 'fivolc', 'fistar', 'fisun', 'fiflake', 'fifire', 'firoll', 'fiblock', 'ficap'),
      ...from('scenery', 'ficastle', 'fiarch', 'fivolcano', 'fivolcano2', 'ficrystals', 'ficrystals2', 'filamp', 'filamp2', 'fitree-1', 'fitree-2', 'fitree-3', 'fisnowman-1',
        'fisnowman-2', 'fisnowman-3', 'fisleigh', 'figifts', 'fifence', 'fifountain', 'fibrazier', 'ficane'),
      ...['smiser', 'hmiser'].flatMap(k => from('enemies', ...['idle-1', 'idle-2', 'wind-1', 'wind-2', 'throw', 'shock', 'laugh', 'flat'].map(p => k + '-' + p))),
      ...from('enemies', 'sminion-stand', 'hminion-stand', 'hminion-flat', 'hminion-cheer', 'fipush-flat', 'fipush-laugh'), ...seq('enemies/sminion-walk', 6), ...seq('enemies/hminion-walk', 6),
      ...seq('enemies/fipush-push', 3), ...seq('enemies/fisnowfly-fly', 3), ...seq('enemies/fiblaze-fly', 3),
    ],
  };
  // Christmas in the Big City has no sheet of characters: the elves, the wind-up robot, the toy bear and the winged presents come from Rooftop Rescue
  PACKS['big-city'].push(...PACKS['rooftop-rescue'].filter(n => /^enemies\/(gelf|gelfgirl|srobot|bear|giftbird)-/.test(n)));
  /** Levels whose dangers and enemies all get the wide warm rim (the older levels list theirs by name in polish()). */
  const WIDE = new Set(['polar-express', 'gift-heist', 'big-city', 'toy-store', 'snow-day', 'forgotten-village', 'midnight-mischief', 'christmas-carol', 'fire-ice', 'frozen-adventure', 'toy-soldiers'].flatMap(id => PACKS[id]).filter(n => /^(hazards|enemies)\//.test(n)));
  // The finale: the enemies and dangers of the earlier levels come back, with their own pictures
  PACKS['night-before'].push(...new Set(Object.values(PACKS).flat().filter(n => /^enemies\/(walker|penguin|bunny|gumdrop|nutcracker|jack|cookieman|mallow|crystal|pingu|yeti|owl|sprite|wisp|snowowl|monster|cat|rorn|cupcake)-|^hazards\/(ornfall|acrystal-|gspike-|swspike-|mintsaw|cookiesaw)|^objects\/arch-|^effects\/fw-/.test(n))));

  /*
   * The reindeer you can play as. gallop = one stride in 30 drawings (tools/build_gallop.py), leap = the moment in it when he is stretched
   * out (0 to 1). air = which drawing to show up to which falling speed. All run, jump and fly drawings share one size with the head in the same place.
   */
  const AIR = [[-450, 'jump-1'], [-150, 'jump-2'], [180, 'jump-3'], [480, 'jump-4'], [1e9, 'jump-5']];
  const HEROES = {
    rudolph: { name: 'Rudolph', skill: 'lucky', icon: '🔴', power: 'Lucky Nose', short: 'One free bump', does: 'His glowing nose saves him from one bump in every run!', tip: 'Your lucky nose saves you once!', dir: 'bordered/rudolph/', count: { gallop: 30, run: 8, fly: 8, crash: 8, victory: 7 }, leap: 0, air: [[-250, 'run-4'], [260, 'run-5'], [560, 'run-7'], [1e9, 'run-8']], fly: { climb: [2], up: [7], level: [3, 4, 5], down: [6] }, dizzy: [7, 8] },
    comet:   { name: 'Comet', skill: 'speedy', icon: '💨', power: 'Super Speed', short: 'Fastest of all', does: 'Runs faster than everyone, and the music speeds up too!', tip: 'Hold on tight, Comet is FAST!', head: 30, tall: 66,   dir: 'bordered/comet/',   count: { gallop: 30, jump: 5, fly: 8, crash: 7, victory: 4 }, leap: .5, air: AIR, fly: { climb: [6], up: [6], level: [2, 3, 4, 7], down: [8, 5] } },
    prancer: { name: 'Prancer', skill: 'spring', icon: '⬆️', power: 'High Jump', short: 'Hold for higher', does: 'A quick tap is a normal jump. Keep holding to go much higher!', tip: 'HOLD to jump higher!', head: 30, tall: 66, dir: 'bordered/prancer/', count: { gallop: 30, jump: 5, fly: 8, crash: 6, victory: 6 }, leap: .6, air: AIR, fly: { climb: [1], up: [2], level: [3, 4, 5, 6], down: [7, 8] } },
    dancer:  { name: 'Dancer', skill: 'twirl', icon: '🌀', power: 'Air Twirl', short: 'Jumps twice', does: 'Tap again while in the air to twirl into a second jump!', tip: 'Tap again in the air to TWIRL!', head: 30, tall: 66,  dir: 'bordered/dancer/',  count: { gallop: 30, jump: 5, fly: 7, crash: 5, victory: 5 }, leap: .42, air: AIR, fly: { climb: [1], up: [1], level: [2, 3, 4, 5, 6], down: [7] } },
    cupid:   { name: 'Cupid', skill: 'magnet', icon: '🧲', power: 'Star Magnet', short: 'Pulls in stars', does: 'Stars that are close by fly over all by themselves!', tip: 'Stars fly to you!', head: 30, tall: 66,   dir: 'bordered/cupid/',   count: { gallop: 30, jump: 5, fly: 10, crash: 6, victory: 6 }, leap: .58, air: AIR, fly: { climb: [6, 7], up: [8], level: [1, 2, 3, 4, 5], down: [9, 10] } },
    // Kevin plays Booby Trap Blitz (and only that level: 'only'). Four running drawings, so his stride is one beat long; no skill, so a tap does what it does for everybody
    // Turbo-Man plays Toy Store Stampede: seven running drawings, a jetpack for the flights
    turbo:   { name: 'Turbo-Man', only: 'toy-store', icon: '🚀', power: 'Jetpack', short: 'His own level', does: 'Turbo-Man races through the toy store and flies with his jetpack!', tip: 'It\'s Turbo Time! Jump and fly!', head: -45, tall: 34, dir: 'bordered/turbo/', count: { gallop: 7, jump: 4, fly: 8, crash: 3, victory: 4 }, leap: .5, air: [[-300, 'jump-1'], [-60, 'jump-2'], [200, 'jump-3'], [1e9, 'jump-4']], fly: { climb: [1], up: [2], level: [3, 4, 5, 6], down: [7, 8] } },
    kevin:   { name: 'Kevin', only: 'booby-trap', icon: '🏠', power: 'Home Alone', short: 'His own level', does: 'Kevin runs through his house, jumping over his own traps!', tip: 'Kevin is home alone! Jump the traps!', head: -43, tall: 30, dir: 'bordered/kevin/', count: { gallop: 4, crash: 4, victory: 4 }, leap: .5, air: [[-60, 'gallop-2'], [1e9, 'gallop-4']], fly: { climb: [1], up: [1], level: [1], down: [1] } },
  };
  let hero = HEROES.rudolph;
  const drawings = h => Object.entries(h.count).flatMap(([move, n]) => seq(h.dir + move, n));

  const asked = {};
  /** Load one picture, once. GitHub sometimes answers 503 for a moment, so a failed picture is asked for twice more before it is
   *  skipped (never fatal; it is tried again next time). */
  const picture = name => asked[name] = asked[name] || new Promise(res => {
    const im = new Image(); let tries = 0;
    im.onload = async () => {
      // Unpack it now: otherwise the phone does that the first time it is drawn, and the game hiccups
      if (im.decode) await Promise.race([im.decode().catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
      img[name] = im; polish(name, im); res();
    };
    im.onerror = () => {
      if (++tries < 3) { setTimeout(() => { im.src = ART + name + '.webp' + VERSION + '&again=' + tries; }, 700 * tries); return; }
      console.warn('Missing picture:', name); delete asked[name]; res();
    };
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
   * rim: warm for dangers, gold for things that are good to touch. The player has an off-white rim that is part of his pictures (tools/build_borders.py).
   */
  function outline(im, rim, dark = 5, light = 3) {
    if (!im) return null;
    const P = 26, w = im.width + P * 2, h = im.height + P * 2, layer = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const ring = (r, colour) => { const c = layer(), q = c.getContext('2d'); for (let a = 0; a < 20; a++) q.drawImage(im, P + Math.cos(a * Math.PI / 10) * r, P + Math.sin(a * Math.PI / 10) * r); q.globalCompositeOperation = 'source-in'; q.fillStyle = colour; q.fillRect(0, 0, w, h); return c; };
    const c = layer(), g = c.getContext('2d'); g.shadowColor = 'rgba(14,4,34,.85)'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.drawImage(ring(dark + light, rim || '#ffd9a8'), 0, 0);
    g.shadowColor = 'transparent'; if (dark) g.drawImage(ring(dark, '#2a0714'), 0, 0); g.drawImage(im, P, P);
    return { c, kx: P / im.width, ky: P / im.height };
  }
  /** Reindeer pictures come with PAD pixels of border on every side already: only the shadow is added here. */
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
    const top = x => Math.min(C.GROUND, ...L.platforms.filter(p => (p.roof || p.hill || p.ledge || p.bridge || p.ice || p.floe || p.lift) && p.x0 <= x && p.x1 >= x).map(p => p.y));
    for (const p of L.portals) p.base = top(p.x);
    L.signs = L.checkpoints.map(top);
    // The ground in pieces, each with what you run on there. With def.floors a piece also ends where a new scene has another floor (metal blocks that turn into crates)
    L.floor = [];
    for (const [a, b] of L.ground) {
      let from = a, skin = SCENES[sceneAt(L, Math.max(0, a / C.BEAT_PX))].ground, joined = false;
      for (const sc of L.def.scenes) { const x = sc.b * C.BEAT_PX, next = SCENES[sc.name].ground; if (L.def.floors && x > from + 200 && x < b - 200 && next !== skin) { L.floor.push({ a: from, b: x, skin, joined, more: true }); from = x; skin = next; joined = true; } }
      L.floor.push({ a: from, b, skin, joined, more: false });
    }
    let k = 0;
    for (const h of L.hazards) {
      h.on = L.platforms.find(q => q.thin && h.x > q.x0 && h.x < q.x1 && h.y0 === q.y);          // goes down together with the ice it stands on
      if (h.t.startsWith('ornament')) h.pic = L.def.baubles ? L.def.baubles[k++ % L.def.baubles.length] : 'town/ornament-' + (1 + k++ % 4);      // baubles: a level's own ornaments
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
    peaks: ['#14245a', .30, true], fairisle: ['#16306b', .36], woods: [NAVY, .46], village: ['#1a1450', .50], canyon: ['#6a55b4', .40], 'ice-cave': ['#17104a', .46], 'frozen-lake': ['#241560', .40], 'lake-ice': ['#16104e', .42], 'storm-peaks': ['#1a1650', .42], workshop: ['#1a1050', .56], gingerbread: ['#2a1048', .50], midnight: ['#0a0a36', .40], northern: ['#120c44', .47], 'sw-red': ['#2a0a24', .50], 'sw-purple': ['#1a0a3c', .46], 'sw-blue': ['#0a1040', .46], 'sw-green': ['#08201a', .50], npole: ['#140c44', .40], house: ['#140a3c', .40], griswold: ['#140a3c', .30], 'santa-1': ['#140a3c', .34], 'santa-2': ['#140a3c', .36], 'santa-3': ['#140a3c', .34], 'nightmare-1': ['#140a3c', .32], 'nightmare-2': ['#140a3c', .30],
    'nuback-1': ['#1a0a3a', .5], 'nuback-2': ['#1a0a3a', .5], 'nuback-3': ['#1a0a3a', .5], 'nuback-4': ['#1a0a3a', .5],
    'fzback-1': ['#1a0a3a', .5], 'fzback-2': ['#1a0a3a', .5], 'fzback-3': ['#1a0a3a', .5], 'fzback-4': ['#22082e', .5],
    'fireice-1': ['#1a0a3a', .52], 'fireice-2': ['#22082e', .5], 'fireice-3': ['#1a0a3a', .52],
    'carol-1': ['#1a0a3a', .45], 'carol-2': ['#1a0a3a', .5],
    'gremlins-1': ['#1a0a3a', .5], 'gremlins-2': ['#1a0a3a', .5],
    'klaus-1': ['#1a0a3a', .45], 'klaus-2': ['#1a0a3a', .42],
    'cstory-1': ['#1a0a3a', .5], 'cstory-2': ['#1a0a3a', .52], 'cstory-3': ['#1a0a3a', .42], 'cstory-4': ['#1a0a3a', .42],
    'polar-1': ['#140a3c', .30], 'polar-2': ['#140a3c', .30], 'polar-3': ['#140a3c', .32], 'polar-4': ['#140a3c', .30], 'polar-5': ['#1a0a30', .40], 'grinch-1': ['#22082e', .56], 'grinch-2': ['#22082e', .5], 'elf-1': ['#1a0a3a', .42], 'elf-2': ['#1a0a3a', .4], 'elf-3': ['#2a0a20', .45], 'jingle-1': ['#1a0a3a', .57], 'jingle-2': ['#1a0a3a', .53],
  };
  /** Get a freshly loaded picture ready for its job: scenery gets darker, dangers get their edge. */
  function polish(name, im) {
    const [dir, n] = name.split('/');
    if (dir === 'scenery' && /^(canes|lolly|gumdrops|ginger|candy)/.test(n)) far[name] = tint(im, '#54429c', .42);          // candy country: hazy violet, so red and white things in front stand out
    else if (dir === 'scenery' && /^(glow|crystal|mound|pillar|ruin|stack|cave|stalag|hang)/.test(n)) far[name] = tint(im, '#1d1458', n === 'glow-lit' ? .25 : .56);      // deep in the cave: dark violet, so bright ice in front stands out
    else if (dir === 'scenery' && /^(shelves|workbench|sewing|giftbelt|machine|gifts|barrel|sack|toybox|lantern|gear-)/.test(n)) far[name] = tint(im, '#211550', n === 'lantern' ? .34 : .52);      // the toy factory is red and gold like the toys in front: so everything at the back goes dark
    else if (dir === 'scenery' && /^g(house|gate|tree|lolly|drops|mints|fence|wall|lamp|sign|rocks)/.test(n)) far[name] = tint(im, '#2e1452', n === 'glamp' ? .30 : .48);      // the gingerbread village is as brown and red as the cookies in front: so the back goes dark
    else if (dir === 'scenery' && /^m(house|clock|hall|turret|fence|lights|dormer)/.test(n)) far[name] = tint(im, '#120e42', n === 'mlights' ? .30 : .46);      // the town at midnight: red roofs at the back go dark, so the red chimneys in front stand out
    else if (dir === 'scenery' && /^f(workshop|gazebo|fountain|bench|snowman|tree|pine|fence|mound|rocks|lights|balloon)/.test(n)) far[name] = tint(im, '#18104a', .40);      // the North Pole, behind him
    else if (dir === 'scenery' && /^h(tree|stairs|fire|window|lamp|chair|sofa|side|poinsettia|books|clock|picture|wreath|fridge|oven|sink|island|pans|table)/.test(n)) far[name] = tint(im, '#241038', .42);      // the furniture, behind him in the house
    else if (dir === 'scenery' && /^v(wagon|rv|ladders|gable|hut|fence|gate|stairs|fallen)/.test(n)) far[name] = tint(im, '#1c1046', .42);      // the Griswolds' street, behind him
    else if (dir === 'scenery' && /^s(suit|globe|sleigh|sack|box|chimney|vane|pots|machine|mail|scope|orbit|lamp|gears|belt|crane)$/.test(n)) far[name] = tint(im, '#1c1046', n === 'slamp' ? .32 : .44);      // Santa's rooftops and workshop, behind him
    else if (dir === 'scenery' && /^n(tree|treel|lamp|lamp2|lant-\d|fence|gate|sally|mound|cane|wave|lolly|spiral|fog)$/.test(n)) far[name] = tint(im, '#1c1046', /^nlant|^nlamp/.test(n) ? .3 : .44);      // Nightmare Noel's graveyard, town and forest
    else if (dir === 'scenery' && /^sw(cloud|trees)/.test(n)) far[name] = tint(im, '#1c1450', .42);      // knitted clouds and trees, behind the sweater
    else if (dir === 'scenery' && /^a(isle|cloud|garland|hang|moon)/.test(n)) far[name] = tint(im, '#1a1052', /^a(garland|moon)/.test(n) ? .30 : .42);      // far off in the sky: floating islands, clouds, the moon
    else if (dir === 'scenery') far[name] = tint(im, NAVY, /^buried/.test(n) ? .30 : /^(house|bakery|toyshop|cottage)/.test(n) ? .40 : /cabin|work|lamp|hut/.test(n) ? .22 : .42);
    if (dir === 'scenery') far[name] = soften(far[name], 3.2);
    if (dir === 'backgrounds') far[n] = soften(TINT[n] ? tint(im, ...TINT[n]) : im, /^(sky|aurora)/.test(n) ? 1.8 : 4);
    if (dir === 'hazards' || dir === 'enemies' || /^town.orn|^scenery.pine/.test(name)) edge[name] = /bat-|ice|crystal|stalag|cube|snowroll|berg|floe|lake-|pingu|seal|slider|pusher|shelf|snowblocks|storm|barrier|wreck|woolball|press|hammer|gear|spikes|woodbox|toolbox|spool|bauble|present|block|nutcracker|robot|jester|jack|gspike|gbox|saw|pinwheel|mintroll|gumball|cookieman|mallow|cupcake|chim|stack|lantern|ornfall|cat-|owl|giftbird|postelf|aspike|cgate|aflake|acap|aorn|wisp|sprite|swspike|swsaw|swmine|swcap|zap|monster|rorn|gorn|octopus|fgift|fdrum|fhorse|fsaw|fmine|fcap|flamp|fairy|hpaint|htoy|hball|iron|bshelf|pcan|harry|marv|spider|ladder|xtree|vtangle|vpost|vwire|pie|clark|eddie|art-|aunt|squirrel|vsled|sdish|sramp|giftfall|sorn|sball|sfan|spress|sgift|bernard|gelf|srobot|bear-|strain|ntomb|npkn|ngift|nspin|npump|nbones|nghost|zero|nchomp|jackfly|nbat/.test(n) || WIDE.has(name) ? outline(im, '#ffc58c', 5, 5) : outline(im);          // ice in front of ice, toys in front of toys: the warm rim is a little wider there
    if (/^objects.(gumdrop|giftpad|f?spring|hpad|vpad|epad|cspad|nupad)/.test(name)) edge[name] = outline(im, '#ffe27a');               // gold rim = good to touch
    if (dir === 'bordered') edge[name] = shadow(im);
    if (name === 'effects/drift-2') edge[name] = outline(im, '#ffc58c', 5, 5);            // the heap of snow with a snowman in it
    if (/^effects.drift-[567]/.test(name)) far[name] = tint(im, '#20265c', .62);          // the same heaps upside down and dark: storm clouds
    if (dir === 'items') edge[name] = outline(im, '#4a1440', 0, 4);
  }

  // Repeatable randomness: the scenery is the same on every attempt
  const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  const NIGHT = { sky: 1, moon: 1, clouds: 1, mountains: 1, hills: 1 }, DUSK = { dusk: 1, crescent: 1, near: 1, townFar: 1 }, FROST = { sky: 1, moon: 1, peaks: 1, ground: 'green' }, EVE = { dusk: 1, crescent: 1, village: 1, ground: 'blue' }, CANDY = { canyon: 1, ground: 'candy' }, CAVE = { cave: 1, ground: 'cave' }, LAKE = { lake: 1, ground: 'lake' }, STORM = { storm: 1, blizzard: .6, ground: 'stone' }, SHOP = { shop: 1, ground: 'metal' }, GINGER = { ginger: 1, ground: 'cookie' }, MIDNIGHT = { midnight: 1, ground: 'roof' }, NORTH = { northern: 1, ground: 'lights' }, LIVING = ['htree-1', 'hfire', 'hsofa', 'hclock', 'hwindow', 'hchair', 'hlamp', 'htree-3', 'hpicture', 'hbooks', 'hside', 'hwreath', 'hpoinsettia', 'hstairs'], KITCHEN = ['hfridge', 'hoven', 'hsink', 'hpans', 'hisland', 'htable', 'hwindow', 'hclock'], YARD = ['fpine-1', 'fsnowman', 'fpine-2', 'ftree', 'ffence-1', 'fpine-3', 'htree-2'], VILLAGE = ['ftree', 'fpine-1', 'fsnowman', 'fpine-2', 'fgazebo', 'fpine-3', 'fbench', 'fpine-1', 'ffountain', 'fmound', 'flights'], TOYLAND = ['fpine-1', 'ffence-1', 'fpine-2', 'fmound', 'fpine-3', 'frocks'], BALLOONS = ['fballoon-1', 'fpine-1', 'fballoon-2', 'fmound', 'fballoon-3', 'fpine-2'], KNIT = ['swtrees-1', 'swcloud-1', 'swtrees-2', 'swcloud-3', 'swtrees-3', 'swcloud-2', 'swcloud-4'];
  const STREET = ['vwagon', 'fpine-1', 'vfence-1', 'vgable', 'vgate', 'fpine-2', 'vrv', 'vfence-2', 'vhut'], WOODS = ['fpine-1', 'fpine-2', 'vfallen', 'fpine-3', 'ftree', 'fsnowman', 'fpine-2'],
    GRAVEYARD = ['ntree', 'nlant-1', 'nfence', 'nlamp', 'ngate', 'nlant-3', 'ntreel', 'nmound', 'nfence'], SPOOKY = ['nlamp', 'nlant-2', 'nsally', 'nlamp2', 'nfence', 'nlant-3', 'ntreel', 'nlant-1'],
    ROOFTOP = ['schimney', 'slamp', 'spots', 'ssack', 'svane', 'sbox', 'slamp', 'ssleigh'], TOYSHOP = ['smachine', 'sscope', 'sorbit', 'slamp', 'smail', 'ssuit', 'sgears', 'sglobe', 'scrane', 'sbelt'],
    GRISWOLD = ['vladders', 'vfence-1', 'vstairs', 'vgate', 'vgable', 'vfence-2', 'vwagon'], DEN = ['htree-1', 'hfire', 'hsofa', 'hwindow', 'hlamp', 'hchair', 'hclock', 'hside'];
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
    // Level 7, on the frozen lake from sunset to night. ground 'shore' = snow and fir trees, 'lake' = ice
    lakeshore: { ...LAKE, ground: 'shore', props: ['fishhut-1', 'reeds-1', 'lantern-post', 'boulder-1', 'berries-1', 'tackle', 'reeds-3'] },
    openlake:  { ...LAKE, props: ['ice-peaks', 'reeds-2', 'boulder-2', 'island', 'ice-peaks-2', 'reeds-1'] },
    lakesky:   { ...LAKE, late: .18, wind: 1, props: [] },
    fishtown:  { ...LAKE, ground: 'shore', late: .34, lamps: 1, props: ['fishhut-2', 'berries-2', 'tackle', 'fishhut-1', 'lantern-post', 'boulder-3'] },
    moonlake:  { ...LAKE, late: .5, violet: .5, props: ['ice-arch', 'boulder-2', 'ice-peaks', 'reeds-2', 'ice-peaks-2'] },
    lakeparty: { ...LAKE, ground: 'shore', late: .42, lamps: 1, props: ['fishhut-1', 'ice-arch', 'fishhut-2', 'lantern-post', 'berries-1'] },
    // Level 8, over the mountain in a snowstorm. blizzard = how hard it snows. After the avalanche the sky clears
    stormfoot: { ...STORM, props: ['bent-1', 'crag-1', 'bent-4', 'snowhill-2', 'bent-2', 'crag-3'] },
    downhill:  { ...STORM, blizzard: .85, wind: .6, props: ['bent-2', 'crag-2', 'firs', 'bent-3', 'snowhill-1', 'bent-1'] },
    whiteout:  { ...STORM, blizzard: 1, wind: 1, late: .12, props: [] },
    buried:    { ...STORM, blizzard: .5, late: .22, props: ['buried-1', 'bent-4', 'buried-2', 'cornice', 'buried-3', 'firs'] },
    avalanche: { ...STORM, blizzard: .9, wind: .5, late: .3, violet: .4, props: ['bent-3', 'crag-2', 'bent-1', 'snowcliff', 'bent-2', 'crag-1'] },
    aftermath: { sky: 1, aurora: 1, peaks: 1, ground: 'stone', lamps: 1, props: ['buried-1', 'firs', 'snowhill-1', 'buried-2', 'cornice'] },
    // Level 9, inside Santa's toy factory. shop = the painted hall. ground: metal blocks, or red crates
    toyroom:   { ...SHOP, ground: 'crate', props: ['shelves-1', 'toybox', 'shelves-2', 'lantern', 'shelves-3', 'gifts-1', 'barrel'] },
    assembly:  { ...SHOP, props: ['machine-1', 'giftbelt-1', 'machine-2', 'gear-tower', 'machine-3', 'giftbelt-2'] },
    rafters:   { ...SHOP, violet: .3, props: [] },
    packing:   { ...SHOP, ground: 'crate', props: ['gifts-1', 'sack', 'giftbelt-2', 'gifts-2', 'toybox', 'sack', 'lantern'] },
    express:   { ...SHOP, aqua: .22, props: ['gear-arch', 'machine-3', 'giftbelt-1', 'machine-1', 'gear-tower', 'machine-2'] },
    tinker:    { ...SHOP, ground: 'crate', props: ['workbench', 'sewing', 'shelves-3', 'lantern', 'workbench', 'gifts-2'] },
    // Level 10, the gingerbread village. ginger = the painted village. ground: cookie with red zigzags, or with green ones
    gvillage:  { ...GINGER, props: ['ghouse-1', 'gtree-1', 'glolly-1', 'ghouse-2', 'gtree-2', 'gdrops', 'ghouse-3', 'gtree-4'] },
    gbridges:  { ...GINGER, ground: 'cookie2', props: ['gfence', 'gtree-3', 'glolly-2', 'gwall', 'gmints', 'glamp', 'gtree-1'] },
    gsky:      { ...GINGER, violet: .25, props: [] },
    gcastle:   { ...GINGER, props: ['ggate', 'gtree-2', 'glolly-3', 'ghouse-1', 'gsign', 'gtree-4', 'grocks'] },
    gfinale:   { ...GINGER, ground: 'cookie2', aqua: .15, props: ['ghouse-2', 'glolly-4', 'gtree-3', 'glamp', 'ghouse-3', 'gdrops', 'gtree-1'] },
    // Level 11, over the roofs at midnight. midnight = the painted town under the moon. ground: knitted roofs
    mtown:     { ...MIDNIGHT, props: ['mdormer-1', 'mturret-1', 'mfence-1', 'mdormer-2', 'mlights', 'mdormer-3'] },
    mroofs:    { ...MIDNIGHT, ground: 'roof2', props: ['mhouse-2', 'mdormer-4', 'mturret-2', 'mfence-2', 'mdormer-1'] },
    msky:      { ...MIDNIGHT, violet: .2, props: ['mhouse-1', 'mclock', 'mhall', 'mhouse-3'] },
    mexpress:  { ...MIDNIGHT, aqua: .15, props: ['mdormer-2', 'mlights', 'mturret-1', 'mdormer-3', 'mfence-1'] },
    mclocks:   { ...MIDNIGHT, ground: 'roof2', props: ['mclock', 'mdormer-4', 'mhall', 'mturret-2', 'mdormer-1'] },
    mhome:     { ...MIDNIGHT, late: .12, props: ['mhouse-3', 'mfence-2', 'mdormer-2', 'mlights', 'mhouse-1'] },
    // Level 12. curtain: the northern lights rippling across the sky
    anorth:    { ...NORTH, props: ['aisle-2', 'acloud-2', 'aisle-4', 'acloud-3', 'agarland-1'] },
    asky:      { ...NORTH, curtain: 1, props: ['acloud-1', 'aisle-1', 'ahang-1', 'acloud-4', 'aisle-3', 'agarland-2'] },
    aisles:    { ...NORTH, curtain: .5, props: ['aisle-4', 'acloud-2', 'aisle-2', 'ahang-2', 'acloud-3'] },
    ahigh:     { ...NORTH, curtain: 1, violet: .15, props: ['amoon', 'acloud-1', 'aisle-3', 'agarland-1', 'acloud-4', 'aisle-1'] },
    acrown:    { ...NORTH, curtain: .6, props: ['aisle-2', 'ahang-1', 'acloud-3', 'aisle-4'] },
    // Level 13: the sweater keeps changing. fireworks: bursts in the sky
    sred:      { swred: 1, ground: 'swg-red', props: KNIT },
    spurple:   { swpurple: 1, ground: 'swg-purple', props: KNIT },
    sblue:     { swblue: 1, ground: 'swg-blue', props: KNIT },
    sgreen:    { swgreen: 1, ground: 'swg-green', props: KNIT },
    scream:    { swred: 1, ground: 'swg-cream', props: KNIT },
    scane:     { swpurple: 1, fireworks: 1, ground: 'swg-cane', props: KNIT },
    // Level 14, the finale: the North Pole at night, then sunrise. dawn: warm light and the sun coming up
    fvillage:  { npole: 1, ground: 'fg-red', props: VILLAGE },
    ftoys:     { npole: 1, ground: 'fg-green', props: TOYLAND },
    fice:      { npole: 1, aqua: .35, ground: 'fg-blue', props: TOYLAND },
    fsky:      { npole: 1, violet: .3, ground: 'fg-red', props: BALLOONS },
    fdawn:     { npole: 1, dawn: 1, fireworks: 1, ground: 'fg-red', props: VILLAGE },
    hstreet:   { house: 1, ground: 'hred', props: YARD },                 // Booby Trap Blitz: in front of the house, inside it (room: the backdrop dims), the cellar, the roof, the yard
    hliving:   { house: 1, room: 1, ground: 'hwood', props: LIVING },
    hkitchen:  { house: 1, room: 1, ground: 'hwood', props: KITCHEN },
    hcellar:   { house: 1, room: 1, cellar: 1, ground: 'hstone', props: [] },
    hroof:     { house: 1, ground: 'hroof', props: [] },
    hyard:     { house: 1, ground: 'ground', props: YARD },
    // Holiday Meltdown: the Griswolds' street while the lights are still off (unlit), the woods for a tree, the yard, the roof, the living room, the sledding hill.
    // garland: strings of lights across the sky that blink to the music. vlit: at the very end the whole street lights up
    vstreet:   { griswold: 1, unlit: 1, garland: 1, ground: 'vsnow', props: STREET },
    vwoods:    { griswold: 1, unlit: 1, ground: 'ground', props: WOODS },
    vyard:     { griswold: 1, unlit: .7, garland: 1, ground: 'vsnow', props: GRISWOLD },
    vroof:     { griswold: 1, unlit: .7, garland: 1, ground: 'vroof', props: [] },
    vliving:   { griswold: 1, room: 1, ground: 'vdeck', props: DEN },
    vhill:     { griswold: 1, unlit: .8, ground: 'ground', props: WOODS },
    vlit:      { griswold: 1, garland: 1, fireworks: 1, ground: 'ground', props: STREET },
    // Rooftop Rescue: the town's roofs on Christmas Eve (santa1, santa2), up the chimney into the night, the magic passage, the North Pole workshop (santa3), and the flight with Santa
    sroofs:    { santa1: 1, ground: 'sroof', props: ROOFTOP },
    ssky:      { santa1: 1, sleigh: 1, violet: .2, ground: 'sroof', props: [] },
    scity:     { santa2: 1, ground: 'sroof', props: ROOFTOP },
    spass:     { santa2: 1, aqua: .25, ground: 'sroof', props: [] },
    sshop:     { santa3: 1, ground: 'swork', props: TOYSHOP },
    seve:      { santa3: 1, sleigh: 1, violet: .15, ground: 'swork', props: [] },
    shome:     { santa1: 1, fireworks: 1, ground: 'sroof', props: ROOFTOP },
    // Nightmare Noel: the graveyard, the spiral hill, Halloween Town, its sky, the toy workshop, the haunted forest, and Christmas Town
    ngrave:    { nightmare1: 1, ground: 'nknit', props: GRAVEYARD },
    nsky:      { nightmare1: 1, violet: .3, ground: 'nknit', props: [] },
    nhill:     { nightmare1: 1, violet: .15, ground: 'nknit', props: ['nspiral', 'nwave', 'ntree', 'nlamp2', 'nwave', 'nfog'] },
    ntown:     { nightmare1: 1, ground: 'nroof', props: SPOOKY },
    nshop:     { nightmare1: 1, violet: .25, ground: 'nknit', props: ['nsally', 'nlant-2', 'nlamp', 'nfence', 'nlant-1', 'nlamp2'] },
    nforest:   { nightmare1: 1, violet: .45, ground: 'nknit', props: ['ntree', 'nfog', 'ntreel', 'nmound', 'ntree', 'nlant-3'] },
    nxmas:     { nightmare2: 1, ground: 'ground', props: ['house', 'ncane', 'xmas-1', 'nlolly', 'bakery', 'lamps', 'cottage-1', 'xmas-2', 'toyshop'] },
    nend:      { nightmare2: 1, fireworks: 1, ground: 'ground', props: ['xmas-1', 'nlolly', 'house', 'ncane', 'xmas-2', 'lamps'] },
    // Runaway Railway: the station, the dining car, the roofs of the train, the mountains (and the sky over them), the bridges, the frozen lake, the North Pole.
    // '@name' = that backdrop (backgrounds/name), crossfading like the other layers
    pstation:  { '@polar-1': 1, ground: 'ground', props: ['plamp', 'pbench', 'pcross', 'plamp2', 'pengine', 'plight', 'pbench'] },
    pdining:   { '@polar-5': 1, ground: 'hwood', props: [] },
    proofs:    { '@polar-1': 1, ground: 'pcar', props: [] },
    psky:      { '@polar-3': 1, violet: .2, ground: 'ground', props: [] },
    pmount:    { '@polar-3': 1, ground: 'ground', props: ['ptunnel-1', 'psema', 'plight', 'ptunnel-3', 'pcross'] },
    pbridges:  { '@polar-1': 1, ground: 'pbridge', props: ['ptunnel-2', 'plight', 'psema', 'pcross'] },
    plake:     { '@polar-2': 1, ground: 'lake', props: [] },
    paurora:   { '@polar-2': 1, violet: .15, ground: 'lake', props: [] },
    pnorth:    { '@polar-4': 1, ground: 'ground', props: ['plamp', 'pbench', 'pcarriage', 'plamp2', 'pcross', 'pengine'] },
    pend:      { '@polar-4': 1, fireworks: 1, ground: 'ground', props: ['plamp', 'pcarriage', 'pbench', 'plamp2'] },
    // The Great Gift Heist: Whoville, its crooked roofs, the sky over it, the square, up Mt. Crumpit, the Grinch's cave, the sleigh ride down, Christmas morning
    grwho:     { '@grinch-1': 1, ground: 'grwho', props: ['grhouse-1', 'grlamp', 'grcane', 'grhouse-2', 'grtree', 'grarch', 'grhouse-3', 'grmound-1'] },
    grroofs:   { '@grinch-1': 1, ground: 'grwho', props: ['grroofy-1', 'grlamp', 'grroofy-2', 'grcane'] },
    grsky:     { '@grinch-1': 1, violet: .25, ground: 'grwho', props: [] },
    grsquare:  { '@grinch-1': 1, ground: 'grwho', props: ['grtree', 'grlamp', 'grhouse-2', 'grarch', 'grcane', 'grhouse-3'] },
    grclimb:   { '@grinch-2': 1, violet: .2, ground: 'grrock', props: [] },
    grcave:    { '@grinch-2': 1, violet: .35, ground: 'grrock', props: ['grcrag-1', 'grsleigh', 'grcrag-2', 'grmound-2'] },
    grsled:    { '@grinch-2': 1, ground: 'vsnow', props: ['grcrag-2', 'grmound-1', 'grcrag-1', 'grmound-3'] },
    grdawn:    { '@grinch-1': 1, garland: 1, ground: 'grwho', props: ['grhouse-1', 'grlamp', 'grtree', 'grhouse-2', 'grcane', 'grhouse-3'] },
    grend:     { '@grinch-1': 1, garland: 1, ground: 'grwho', props: ['grtree', 'grhouse-3', 'grlamp', 'grhouse-1', 'grarch'] },
    // Christmas in the Big City (Elf): the North Pole workshop, then New York: streets, the mailroom, the department store, Central Park
    eshop:     { '@elf-1': 1, room: .3, ground: 'ebeam', props: ['ebelt', 'esacks', 'emailroom', 'ebelt', 'ecanes'] },
    enorth:    { '@elf-1': 1, ground: 'enorth', props: ['epine-1', 'elolly', 'ecanes', 'epine-2', 'ebigcane'] },
    esky:      { '@elf-1': 1, violet: .2, ground: 'enorth', props: [] },
    ecity:     { '@elf-2': 1, ground: 'ebrick', props: ['elamppost', 'eshop', 'ecab', 'ekiosk', 'elamppost', 'ebench'] },
    eroofs:    { '@elf-2': 1, ground: 'eroof', props: ['elamppost', 'egarland', 'ecab'] },
    email:     { '@elf-2': 1, room: .25, ground: 'ebeam', props: ['emailroom', 'esacks', 'ebelt', 'emailroom'] },
    estore:    { '@elf-3': 1, ground: 'esweat', props: ['estore', 'epine-1', 'ekiosk', 'elolly', 'epine-2', 'ebigcane'] },
    epark:     { '@elf-2': 1, ground: 'ebrick', props: ['ebench', 'epine-1', 'elamppost', 'ebench', 'epine-2'] },
    eskyline:  { '@elf-2': 1, violet: .15, ground: 'ebrick', props: [] },
    eend:      { '@elf-2': 1, garland: 1, ground: 'ebrick', props: ['estore', 'elamppost', 'epine-1', 'eshop', 'elamppost'] },
    // Toy Store Stampede (Jingle All the Way): in front of the toy store, inside it, over the city, the street, the parade
    jmall:     { '@jingle-1': 1, ground: 'jred', props: ['jstore', 'jcart', 'jdisplay', 'jstore2', 'jcart2'] },
    jtoys:     { '@jingle-1': 1, room: .35, ground: 'jred', props: ['jshelf-1', 'jescal', 'jshelf-2', 'jdisplay', 'jshelf-3', 'jcart3'] },
    jsky:      { '@jingle-2': 1, violet: .2, ground: 'jstone', props: [] },
    jstreet:   { '@jingle-2': 1, ground: 'jstone', props: ['jstore2', 'jcart', 'jfloat-3', 'jstore', 'jcart2'] },
    jparade:   { '@jingle-2': 1, ground: 'jstone', props: ['jfloat-4', 'jfloat-1', 'jfloat-5', 'jfloat-2', 'jfloat-6', 'jfloat-7'] },
    jflight:   { '@jingle-2': 1, violet: .12, fireworks: 1, ground: 'jstone', props: [] },
    jend:      { '@jingle-2': 1, fireworks: 1, ground: 'jstone', props: ['jfloat-6', 'jdisplay', 'jfloat-1', 'jstore2'] },
    // Snow Day (A Christmas Story): the street at home, over the town, the schoolyard, the slippery playground, the department store, home at night, the living room
    cshome:    { '@cstory-1': 1, ground: 'cssweat', props: ['cscabin', 'csfence', 'cslamppost', 'cscar', 'cssnowman', 'cspark'] },
    cssky:     { '@cstory-1': 1, violet: .2, ground: 'cssweat', props: [] },
    csschool:  { '@cstory-2': 1, ground: 'csbrick', props: ['csfort-1', 'csflag', 'cssteps', 'csfort-2', 'csfence2', 'cssledpile'] },
    csstore:   { '@cstory-3': 1, room: .3, ground: 'csbrick', props: ['cswindows', 'csawning', 'cscrates', 'csentry', 'cssuit'] },
    csnight:   { '@cstory-1': 1, violet: .3, ground: 'cssweat', props: [] },
    cshouse:   { '@cstory-4': 1, room: .3, ground: 'cssweat', props: ['cswindow', 'cschim-1', 'cslights', 'cscrates'] },
    // The Forgotten Village (Klaus): the gloomy village slowly lights up. unlit goes from 1 to 0 along the level; the lights come on at the end
    ktop:      { '@klaus-1': 1, unlit: .8, ground: 'kred', props: ['kcabin', 'ktrees', 'kmill', 'kcabin2', 'ktrees'] },
    kvillage:  { '@klaus-2': 1, unlit: 1, ground: 'kwood', props: ['khouse-2', 'klamppost', 'kcabin', 'kbanner', 'khouse-1', 'kcart'] },
    kfjord:    { '@klaus-2': 1, unlit: .7, violet: .1, ground: 'kwood', props: [] },
    kforest:   { '@klaus-1': 1, unlit: .5, ground: 'krock', props: ['ktrees', 'klogpile', 'kscaffold', 'ktrees', 'kcabin'] },
    kshop:     { '@klaus-1': 1, unlit: .2, ground: 'kwood', props: ['kworkshop', 'ksleigh', 'ktrain', 'kmill', 'klogpile'] },
    klit:      { '@klaus-1': 1, garland: 1, ground: 'kred', props: ['khouse-1', 'klamppost', 'khouse-3', 'kbanner', 'kbell', 'khouse-2'] },
    // Midnight Mischief (Gremlins): the living room, the street, the dash down the street, the roofs, the sky at midnight, the cinema, the square
    gliving:   { '@gremlins-1': 1, room: .3, ground: 'gcarpet', props: ['gtree', 'gtvset', 'ggifts', 'gshelf-1', 'gseats'] },
    gstreet:   { '@gremlins-1': 1, ground: 'gstone', props: ['gmhouse-1', 'gtree', 'gmhouse-2', 'gchimney'] },
    gdash:     { '@gremlins-2': 1, ground: 'gstone', props: ['gtree', 'gmhouse-2'] },
    groofs:    { '@gremlins-2': 1, violet: .2, ground: 'gbrick', props: ['gchimney', 'gvent', 'gmhouse-1', 'gchimney'] },
    gmsky:     { '@gremlins-2': 1, violet: .3, ground: 'gstone', props: [] },
    gcinema:   { '@gremlins-1': 1, room: .45, ground: 'gcarpet', props: ['gseats', 'gmachine', 'grope', 'gshelf-2', 'gseats', 'grope'] },
    // Christmas Past, Present & Future (A Christmas Carol): London at night, the parlour of Christmas past, the busy streets of Christmas present,
    // the dark of Christmas yet to come, and Christmas morning
    clondon:   { '@carol-1': 1, unlit: .5, ground: 'cstone', props: ['clamp-1', 'cshop', 'cblue', 'clamp-2', 'cdoor'] },
    cghosts:   { '@carol-1': 1, unlit: .3, violet: .15, ground: 'cstone', props: [] },
    cpast:     { '@carol-2': 1, room: .25, ground: 'cstone', props: ['cfire', 'cgclock', 'cwindow', 'cgclock'] },
    cpresent:  { '@carol-1': 1, ground: 'cstone', props: ['cshop2', 'clamp-2', 'ccarriage', 'cshop', 'clamp-1'] },
    croofs:    { '@carol-1': 1, violet: .15, ground: 'croof', props: ['cchim-1', 'cchim-2', 'cchim-1'] },
    cfuture:   { '@carol-1': 1, unlit: 1, violet: .35, ground: 'cwall', props: ['cfence', 'cbridge', 'clamp-1', 'cfence'] },
    cmorning:  { '@carol-1': 1, dawn: 1, ground: 'cstone', props: ['cdoor', 'cshop', 'ccarriage', 'clamp-1', 'cshop2'] },
    // Fire & Ice (The Year Without a Santa Claus): Snow Miser's kingdom, the village between, Heat Miser's land, and both together at the end
    // Frosty's Frozen Adventure (Frosty the Snowman): the town, the forest, the railway station, the greenhouse, the town lit up
    // March of the Toy Soldiers (The Nutcracker): the ballroom, the toy kingdom, the castle, the candy palace
    nuball:    { '@nuback-1': 1, ground: 'nucarpet', props: ['nutree', 'nubanner', 'nututu', 'nuwindow', 'nututu2', 'nubanner2'] },
    nusky:     { '@nuback-2': 1, violet: .1, ground: 'nubridge', props: [] },
    nutoy:     { '@nuback-2': 1, ground: 'nubridge', props: ['nurocker', 'nutree', 'nusleigh', 'nubanner', 'nurocker'] },
    nucastle:  { '@nuback-3': 1, ground: 'nubridge', props: ['nubanner', 'nutree', 'nubanner2', 'nusleigh'] },
    nusky2:    { '@nuback-4': 1, violet: .1, ground: 'nucarpet', props: [] },
    nucandy:   { '@nuback-4': 1, garland: 1, ground: 'nucarpet', props: ['nuarch', 'nututu2', 'nutree', 'nusleigh', 'nututu'] },
    fztown:    { '@fzback-1': 1, ground: 'fzsnow', props: ['fzpine', 'fzcandy', 'fzpresents', 'fzsweep', 'fzpine', 'fzbridge'] },
    fzsky:     { '@fzback-1': 1, violet: .1, ground: 'fzsnow', props: [] },
    fzforest:  { '@fzback-2': 1, ground: 'fzsnow', props: ['fzpine', 'fzbridge', 'fzsweep', 'fzpine', 'fzcandy'] },
    fzsky2:    { '@fzback-2': 1, violet: .1, ground: 'fzsnow', props: [] },
    fzstation: { '@fzback-3': 1, ground: 'fzbrick', props: ['fzpresents', 'fzwindow', 'fzpine', 'fzcandy', 'fzwindow2'] },
    fzgreen:   { '@fzback-4': 1, ground: 'fzbrick', props: ['fzdome', 'fzwindow', 'fzpresents', 'fzwindow2', 'fzpine'] },
    fzfinale:  { '@fzback-1': 1, garland: 1, ground: 'fzsnow', props: ['fzfrosty', 'fzpine', 'fzpresents', 'fzcandy', 'fzpine', 'fzsweep'] },
    fiwinter:  { '@fireice-1': 1, ground: 'fisnow', props: ['fitree-1', 'fisnowman-1', 'filamp2', 'fitree-3', 'fiarch', 'fisnowman-3'] },
    fisky:     { '@fireice-1': 1, violet: .1, ground: 'fisnow', props: [] },
    ficastle:  { '@fireice-1': 1, ground: 'fisnow', props: ['ficastle', 'ficrystals', 'fifountain', 'fisnowman-2', 'filamp2', 'fitree-3'] },
    fivillage: { '@fireice-3': 1, ground: 'fisnow', props: ['filamp', 'fitree-2', 'figifts', 'fifence', 'fisleigh', 'ficane'] },
    fiheat:    { '@fireice-2': 1, ground: 'fiflame', props: ['fivolcano2', 'ficrystals2', 'fibrazier', 'fivolcano', 'ficrystals2'] },
    filava:    { '@fireice-2': 1, ground: 'filava', props: ['fivolcano', 'fibrazier', 'ficrystals2', 'fivolcano2'] },
    fiskyhot:  { '@fireice-2': 1, violet: .1, ground: 'filava', props: [] },
    fifinale:  { '@fireice-3': 1, garland: 1, ground: 'fisnow', props: ['filamp', 'fitree-2', 'figifts', 'ficane', 'filamp2', 'fisnowman-2'] },
    gsquare:   { '@gremlins-2': 1, garland: 1, ground: 'gstone', props: ['gtree', 'gmhouse-2', 'ggifts', 'gmhouse-1'] },
    apeak:     { ...NORTH, curtain: 1, aqua: .15, props: ['acloud-1', 'aisle-1', 'agarland-2', 'acloud-2', 'aisle-3', 'ahang-2'] },
    // Level 3
    woods:      { ...FROST, woods: 1, aurora: .35, props: ['bush-1', 'fence-2', 'bush-2', 'bush-3', 'fence-1'] },
    frosthills: { ...FROST, fair: 1, clouds: 1, props: ['bush-2', 'pine-3', 'fence-1', 'pine-4', 'bush-1'] },
    snowmen:    { ...FROST, woods: 1, aurora: .8, props: ['hut', 'bush-3', 'fence-1', 'bush-1', 'hut', 'fence-2'] },
    treetops:   { ...FROST, fair: 1, aurora: 1, wind: 1, props: [] },
    grove:      { ...FROST, fair: 1, aurora: .7, lamps: 1, props: ['tree-1', 'bush-1', 'tree-2', 'hut', 'tree-3', 'bush-3'] },
  };
  const SIZE = { ntree: 150, ntreel: 150, nlamp: 120, nlamp2: 118, 'nlant-1': 64, 'nlant-2': 70, 'nlant-3': 64, nfence: 64, ngate: 104, nsally: 92, nmound: 50, ncane: 92, nwave: 110, nlolly: 88, nspiral: 150, nfog: 70, ssuit: 120, sglobe: 118, ssleigh: 86, ssack: 80, sbox: 66, schimney: 110, svane: 128, spots: 80, smachine: 150, smail: 92, sscope: 110, sorbit: 112, slamp: 116, sgears: 100, sbelt: 84, scrane: 118, vwagon: 100, vrv: 130, vladders: 130, vgable: 150, vhut: 110, 'vfence-1': 52, 'vfence-2': 52, vgate: 62, vstairs: 120, vfallen: 90, 'htree-1': 170, 'htree-2': 140, 'htree-3': 140, hstairs: 160, hfire: 140, hwindow: 110, hlamp: 115, hchair: 80, hsofa: 75, hside: 80, hpoinsettia: 70, hbooks: 90, hclock: 140, hpicture: 80, hwreath: 80, hfridge: 130, hoven: 100, hsink: 120, hisland: 95, hpans: 90, htable: 100, 'mhouse-1': 200, 'mhouse-2': 150, 'mhouse-3': 190, mclock: 230, mhall: 170, 'mturret-1': 110, 'mturret-2': 110, 'mfence-1': 50, 'mfence-2': 50, mlights: 50, 'mdormer-1': 84, 'mdormer-2': 84, 'mdormer-3': 84, 'mdormer-4': 84, 'ghouse-1': 190, 'ghouse-2': 190, 'ghouse-3': 186, ggate: 196, 'gtree-1': 150, 'gtree-2': 136, 'gtree-3': 136, 'gtree-4': 140, 'glolly-1': 126, 'glolly-2': 126, 'glolly-3': 122, 'glolly-4': 126, gdrops: 58, gmints: 58, gfence: 66, gwall: 84, glamp: 104, gsign: 76, grocks: 58, 'shelves-1': 168, 'shelves-2': 160, 'shelves-3': 164, workbench: 146, sewing: 136, 'giftbelt-1': 100, 'giftbelt-2': 116, 'machine-1': 150, 'machine-2': 116, 'machine-3': 160, 'gifts-1': 96, 'gifts-2': 90, barrel: 84, sack: 90, toybox: 84, lantern: 96, 'gear-tower': 172, 'gear-arch': 128, 'bent-1': 190, 'bent-2': 186, 'bent-3': 182, 'bent-4': 136, firs: 170, 'buried-1': 158, 'buried-2': 136, 'buried-3': 104, 'crag-1': 104, 'crag-2': 112, 'crag-3': 88, 'snowhill-1': 84, 'snowhill-2': 78, cornice: 116, snowcliff: 132, 'fishhut-1': 140, 'fishhut-2': 136, tackle: 92, 'lantern-post': 122, 'ice-arch': 150, 'ice-peaks': 170, 'ice-peaks-2': 160, 'boulder-1': 78, 'boulder-2': 84, 'boulder-3': 80, 'reeds-1': 88, 'reeds-2': 76, 'reeds-3': 92, 'berries-1': 92, 'berries-2': 78, island: 84, glow: 150, 'crystals-1': 180, 'crystals-2': 165, 'mound-1': 100, 'mound-2': 80, 'pillar-1': 190, 'pillar-2': 190, ruin: 130, 'stack-1': 140, 'stack-2': 180, 'cave-arch': 215, 'cave-arch-2': 190, 'crystal-rock': 150, stalagmites: 150, cabin: 120, 'cabin-trees': 108, workshop: 112, igloo: 78, lamp: 112, snowman: 80, gifts: 52, 'tree-1': 190, 'tree-2': 180, 'tree-3': 186, 'pine-1': 190, 'pine-2': 160, 'pine-3': 165, 'pine-4': 150, rock: 58, 'bush-1': 58, 'bush-2': 60, 'bush-3': 62, 'fence-1': 70, 'fence-2': 66, hut: 112, house: 196, bakery: 188, toyshop: 204, 'cottage-1': 150, 'cottage-2': 150, 'xmas-1': 176, 'xmas-2': 128, lamps: 136, postbox: 70, 'canes-1': 190, 'canes-2': 190, 'lolly-1': 165, 'lolly-2': 160, 'gumdrops-1': 92, 'gumdrops-2': 72, gingerbread: 165, 'candy-tree': 165,
    'aisle-1': 120, 'aisle-2': 105, 'aisle-3': 110, 'aisle-4': 100, 'acloud-1': 70, 'acloud-2': 62, 'acloud-3': 58, 'acloud-4': 45, 'agarland-1': 60, 'agarland-2': 64, 'ahang-1': 80, 'ahang-2': 88, amoon: 120,
    'swtrees-1': 52, 'swtrees-2': 66, 'swtrees-3': 48, 'swcloud-1': 40, 'swcloud-2': 38, 'swcloud-3': 42, 'swcloud-4': 36,
    fworkshop: 150, fgazebo: 100, ffountain: 92, fbench: 52, fsnowman: 86, ftree: 150, 'fpine-1': 104, 'fpine-2': 90, 'fpine-3': 62, 'ffence-1': 46, fmound: 44, frocks: 60, flights: 52, 'fballoon-1': 96, 'fballoon-2': 96, 'fballoon-3': 96,
    plamp: 118, plamp2: 110, pbench: 52, pcross: 100, plight: 92, psema: 92, pengine: 100, pcarriage: 70, 'ptunnel-1': 130, 'ptunnel-2': 130, 'ptunnel-3': 130,
    'grhouse-1': 170, 'grhouse-2': 160, 'grhouse-3': 165, grtree: 190, grcane: 90, grarch: 80, grlamp: 112, grsleigh: 70, 'grmound-1': 30, 'grmound-2': 22, 'grmound-3': 26, 'grcrag-1': 110, 'grcrag-2': 70, 'grroofy-1': 100, 'grroofy-2': 100,
    eshop: 150, estore: 160, emailroom: 120, ekiosk: 120, elamppost: 120, 'epine-1': 110, 'epine-2': 90, ebench: 55, elolly: 100, ecanes: 100, ecab: 70, ebelt: 70, esacks: 60, egarland: 60, ebigcane: 120,
    nutree: 190, nubanner: 130, nubanner2: 130, nuarch: 170, nuwindow: 150, nusleigh: 80, nurocker: 100, nututu: 100, nututu2: 100,
    fzfrosty: 150, fzpine: 150, fzpresents: 80, fzcandy: 100, fzsweep: 110, fzbridge: 90, fzdome: 140, fzwindow: 120, fzwindow2: 100,
    ficastle: 200, fiarch: 170, fivolcano: 170, fivolcano2: 120, ficrystals: 70, ficrystals2: 70, filamp: 140, filamp2: 140, 'fitree-1': 150, 'fitree-2': 140, 'fitree-3': 100,
    'fisnowman-1': 100, 'fisnowman-2': 90, 'fisnowman-3': 80, fisleigh: 70, figifts: 80, fifence: 70, fifountain: 100, fibrazier: 80, ficane: 90,
    'clamp-1': 170, 'clamp-2': 170, cgclock: 140, cshop: 130, ccarriage: 110, cfire: 110, cwindow: 110, cblue: 100, cshop2: 130, cdoor: 140, cbridge: 120, cfence: 60,
    'cchim-1': 90, 'cchim-2': 110,
    gchimney: 90, 'gmhouse-1': 100, 'gmhouse-2': 100, gmachine: 120, grope: 50, gseats: 70, 'gshelf-1': 100, 'gshelf-2': 100, gtree: 140, ggifts: 70, gtvset: 80, gvent: 60,
    'khouse-1': 150, 'khouse-2': 170, 'khouse-3': 160, kworkshop: 180, klamppost: 150, kbanner: 150, ksleigh: 80, kcabin: 130, kcabin2: 130, kmill: 140, kbell: 150, ktrees: 140,
    ktrain: 50, kscaffold: 90, kcart: 70, klogpile: 60,
    cscabin: 120, cscar: 110, cslamppost: 170, csfence: 90, cssnowman: 130, 'csfort-1': 110, 'csfort-2': 110, csflag: 190, cssuit: 120, cspark: 100, cssteps: 110, csfence2: 80,
    cssledpile: 80, cswindows: 150, csentry: 150, csawning: 140, cscrates: 70, 'cschim-1': 120, 'cschim-2': 120, cswindow: 90, cslights: 70,
    jstore: 150, jstore2: 150, jdisplay: 170, 'jshelf-1': 120, 'jshelf-2': 120, 'jshelf-3': 120, 'jfloat-1': 110, 'jfloat-2': 110, 'jfloat-3': 100, 'jfloat-4': 110, 'jfloat-5': 105, 'jfloat-6': 115, 'jfloat-7': 105, jcart: 70, jcart2: 75, jcart3: 80, jescal: 100 };
  /** Scenery that floats: how far above the ground it hangs */
  const LIFT = { nfog: 150, hwindow: 90, hpicture: 110, hwreath: 120, hpans: 120, 'aisle-1': 170, 'aisle-2': 210, 'aisle-3': 150, 'aisle-4': 240, 'acloud-1': 250, 'acloud-2': 290, 'acloud-3': 200, 'acloud-4': 310, 'agarland-1': 300, 'agarland-2': 280, 'ahang-1': 260, 'ahang-2': 250, amoon: 260, 'swcloud-1': 240, 'swcloud-2': 290, 'swcloud-3': 200, 'swcloud-4': 320, 'fballoon-1': 230, 'fballoon-2': 300, 'fballoon-3': 260 };

  let cv, g, W = 960, scale = 1, reduced = false;
  let parts = [], flakes = [], shake = 0, mix = {}, crashAt = 0, foe = -1, now = 0, padHit = {}, twirlAt = -9, luckyAt = -9, puff = 0;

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
    if (ev.twirl) twirlAt = now;
    if (ev.e === 'lucky') {                                              // Rudolph's nose saves him: a red flash, and the glow is gone
      luckyAt = now; shake = reduced ? 0 : .5; spark({ seq: 'burst', n: 8, x: s.x + 34, y: Math.min(s.y, G) - 46, size: 170, life: .45 });
      for (let i = 0; i < 16; i++) spark({ im: 'items/star', x: s.x + 40, y: Math.min(s.y, G) - 60, vx: Math.cos(i * .393) * 340 + 200, vy: Math.sin(i * .393) * 340, size: 24, life: .6, vr: 6 });
    }
    if (ev.pulled) spark({ im: 'items/star', x: ev.x, y: ev.y, to: true, size: 40, life: .22 });       // Cupid: the star flies over
    if (ev.e === 'jump' && ev.air) for (let i = 0; i < 6; i++) spark({ im: 'items/star', x: s.x, y: s.y - 10, vx: Math.cos(i / 6 * 6.28) * 150, vy: Math.sin(i / 6 * 6.28) * 110, size: 20, life: .35 });      // second jump after a bonk
    if (ev.e === 'jump') spark({ seq: 'dust', n: 8, x: s.x - 20, y: s.y - 12, size: 46, life: .38 });
    if (ev.e === 'land') spark({ seq: 'dust', n: 8, x: s.x - 6, y: s.y - 12, size: ev.hard ? 62 : 44, life: .36 });
    if (ev.e === 'star' || ev.e === 'gift') {
      if (!ev.pulled) spark({ seq: 'star', n: 7, x: ev.x, y: ev.y, size: ev.e === 'gift' ? 120 : 54, life: .34, alpha: .8 });
      if (ev.e === 'gift') for (let i = 0; i < 14; i++) spark({ im: 'items/star', x: ev.x, y: ev.y, vx: (rnd(i) - .5) * 520, vy: -rnd(i + 5) * 420, g: 900, size: 20, life: .9, vr: 6 });
    }
    if (ev.e === 'bounce') { padHit[ev.i] = now; spark({ seq: 'star', n: 7, x: ev.x, y: ev.y - 40, size: 96, life: .34, alpha: .9 }); }
    if (ev.e === 'bonk') {
      spark({ seq: 'dust', n: 8, x: ev.x - 34, y: ev.y + 34, size: 50, life: .3 }); spark({ seq: 'dust', n: 8, x: ev.x + 34, y: ev.y + 34, size: 50, life: .3 });      // no big bang: it would hide the squashed face
      for (let i = 0; i < 6; i++) spark({ im: 'items/star', x: ev.x, y: ev.y, vx: Math.cos(i * 1.05) * 260 + 160, vy: Math.sin(i * 1.05) * 200 - 120, g: 700, size: 18, life: .6, vr: 6 });
    }
    if (ev.e === 'speed') for (let i = 0; i < 14; i++) spark({ im: i % 2 ? 'items/star' : 'effects/yarn', x: s.x, y: s.y - 50, vx: Math.cos(i * .45) * 320 + 260, vy: Math.sin(i * .45) * 320, size: 22, life: .6, vr: 5 });
    if (ev.e === 'portal') for (let i = 0; i < 16; i++) spark({ im: i % 2 ? 'effects/flake-1' : 'effects/flake-2', x: s.x, y: s.y - 50, vx: Math.cos(i * .39) * 300 + 160, vy: Math.sin(i * .39) * 300, size: 24, life: .6, vr: 5 });
    if (ev.e === 'crash' && ev.by === 'lake') {
      spark({ seq: 'splash', n: 7, x: s.x, y: G - 22, size: 230, life: .62 });
      for (let i = 0; i < 12; i++) spark({ im: 'effects/shatter-7', x: s.x, y: G + 10, vx: (rnd(i + 3) - .5) * 460, vy: -220 - rnd(i + 9) * 380, g: 1300, size: 40, life: 1, vr: 4 });
      crashAt = now; foe = -1; shake = reduced ? 0 : .6;
    } else if (ev.e === 'crash') {
      crashAt = now; foe = ev.enemy === undefined ? -1 : ev.enemy; shake = reduced ? 0 : 1;
      spark({ seq: 'burst', n: 8, x: s.x + 34, y: s.y - 46, size: 190, life: .5 });
      for (let i = 0; i < 12; i++) spark({ im: i % 3 ? 'effects/yarn' : 'effects/flake-2', x: s.x, y: s.y - 46, vx: (rnd(i + 3) - .35) * 620, vy: -120 - rnd(i + 9) * 460, g: 1300, size: 34, life: 1.1, vr: 9 * (rnd(i) - .5) });
    }
    if (ev.e === 'win') for (let i = 0; i < 40; i++) spark({ im: ['items/star', 'effects/flake-1', 'items/gift', 'effects/yarn'][i % 4], x: s.x + (rnd(i) - .4) * 500, y: G - 360 - rnd(i + 4) * 160, vx: (rnd(i + 7) - .5) * 160, vy: rnd(i + 8) * 120, g: 260, size: 30, life: 2.4, vr: 5 });
  }

  function sceneAt(L, b) { let cur = L.def.scenes[0]; for (const s of L.def.scenes) if (b >= s.b) cur = s; return cur.name; }

  /**
   * Running up or down a mountain. The rules know nothing about it: the level stays flat and the whole picture is turned around the player's feet (a slope's deg: > 0 goes down).
   * Like everything else it depends only on how far he has come, so every attempt looks the same.
   */
  function lean(L, b) {
    if (!L.def.slopes || reduced) return 0; const ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
    return L.def.slopes.reduce((sum, q) => sum + q.deg * ease((b - q.from) / 2) * ease((q.to - b) / 2), 0) * Math.PI / 180;
  }
  let tilted = 0;                                                       // the slope of this moment
  /** Where the top of the screen is at x, however much the picture is tilted: things that hang from the clouds hang there. */
  const skyAt = x => G - (G + (x - playerX()) * Math.sin(tilted)) / Math.cos(tilted);
  const turn = a => { if (a) { g.translate(playerX(), G); g.rotate(a); g.translate(-playerX(), -G); } };

  const LAYERS = ['sky', 'dusk', 'day', 'canyon', 'cave', 'lake', 'storm', 'shop', 'ginger', 'midnight', 'northern', 'curtain', 'swred', 'swpurple', 'swblue', 'swgreen', 'fireworks', 'npole', 'dawn', 'house', 'room', 'cellar', 'griswold', 'santa1', 'santa2', 'santa3', 'nightmare1', 'nightmare2', 'unlit', 'garland', 'blizzard', 'violet', 'aqua', 'hang', 'late', 'aurora', 'moon', 'crescent', 'clouds', 'sleigh', 'mountains', 'near', 'peaks', 'forest', 'hills', 'village', 'townFar', 'fair', 'woods', 'townNear', 'lamps', 'wind'];
  /** Newer levels name their backdrop in the scene itself ('@polar-1': 1 = backgrounds/polar-1): each becomes a layer of its own, drawn down to the bottom of the screen. */
  const BACKS = [...new Set(Object.values(SCENES).flatMap(s => Object.keys(s).filter(k => k[0] === '@')))]; LAYERS.push(...BACKS);
  function background(L, cam, time, dt, beat, slope) {
    const b = (cam + W * .5) / C.BEAT_PX, sc = SCENES[sceneAt(L, b)];
    for (const k of LAYERS) { const want = sc[k] || 0; mix[k] = mix[k] === undefined ? want : Math.abs(want - mix[k]) < .01 ? want : mix[k] + (want - mix[k]) * Math.min(1, dt * 1.6); }
    const fade = (k, draw) => { if (mix[k] > .02) { g.globalAlpha = mix[k]; draw(); g.globalAlpha = 1; } };
    g.fillStyle = '#0d2350'; g.fillRect(0, 0, W, H);
    if (mix.dusk < .98 && mix.cave < .98 && mix.lake < .98 && mix.storm < .98 && mix.shop < .98 && mix.ginger < .98 && mix.midnight < .98 && mix.northern < .98 && mix.swred + mix.swpurple + mix.swblue + mix.swgreen < .98 && mix.npole < .98 && mix.house < .98 && mix.griswold < .98 && mix.santa1 + mix.santa2 + mix.santa3 + mix.nightmare1 + mix.nightmare2 + BACKS.reduce((t, k) => t + mix[k], 0) < .98) strip(far.sky, .02, cam, 0, 340);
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
    fade('lake', () => strip(far['frozen-lake'], .16, cam, -14, G + 34));                      // sky, mountains and ice in one painting
    fade('storm', () => strip(far['storm-peaks'], .16, cam, -8, H + 16));                    // reaches down to the bottom, because on a slope you can see below the path
    fade('shop', () => strip(far.workshop, .16, cam, -6, G + 40));
    fade('ginger', () => strip(far.gingerbread, .16, cam, -6, G + 40));
    fade('midnight', () => strip(far.midnight, .16, cam, -6, G + 40));
    fade('northern', () => strip(far.northern, .16, cam, -6, H + 16));      // down to the bottom: below the floating islands you see the valley
    for (const [k, n] of [['swred', 'sw-red'], ['swpurple', 'sw-purple'], ['swblue', 'sw-blue'], ['swgreen', 'sw-green']]) fade(k, () => strip(far[n], .16, cam, -6, H + 16));      // the four sweaters take turns, down to the bottom: you see them through the gaps
    fade('npole', () => strip(far.npole, .16, cam, -6, H + 16));      // the North Pole, down to the bottom of the screen
    fade('house', () => strip(far.house, .16, cam, -6, H + 16));      // Booby Trap Blitz: the house at night
    fade('griswold', () => strip(far.griswold, .16, cam, -6, H + 16));      // Holiday Meltdown: the Griswolds' house
    for (const k of [1, 2, 3]) fade('santa' + k, () => strip(far['santa-' + k], .16, cam, -6, H + 16));      // Rooftop Rescue: the roofs, the town, the North Pole
    for (const k of [1, 2]) fade('nightmare' + k, () => strip(far['nightmare-' + k], .16, cam, -6, H + 16));      // Nightmare Noel: Halloween Town, Christmas Town
    for (const k of BACKS) fade(k, () => strip(far[k.slice(1)], .16, cam, -6, H + 16));
    if (mix.unlit > .02) { g.globalAlpha = mix.unlit * .42; g.fillStyle = '#070a26'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }      // the lights are not on yet: the street stays dark until the very end
    if (mix.garland > .02) {                                            // strings of lights across the sky, blinking to the music; once the street is lit up they sparkle
      const step = 240, left = cam * .55, lit = mix.unlit < .1;
      for (let i = Math.floor((left - 280) / step); i * step < left + W + 280; i++) {
        const on = (Math.floor(beat) + i) % 2 === 0, im = img['effects/vlights-' + (reduced ? 4 : lit ? (on ? 5 : 4) : on ? 4 : 2)]; if (!im) continue;
        g.globalAlpha = mix.garland * .9; put(im, i * step - left - 12, -44 + Math.abs(i % 2) * 10, 264, 160);
      }
      g.globalAlpha = 1;
    }
    if (mix.room > .02) { g.globalAlpha = Math.min(.7, mix.room * .42 + (mix.cellar || 0) * .2); g.fillStyle = '#1e0c0a'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }      // inside, the house behind him goes dim (darker still in the cellar)
    if (mix.dawn > .02) {                                               // sunrise: warm light low in the sky, and the sun comes up as he nears the end
      const k = Math.max(0, Math.min(1, ((cam + W * .3) / L.length - .82) / .18)), sun = img['effects/sun-' + (1 + Math.min(2, Math.floor(k * 3)))];
      const warm = g.createLinearGradient(0, 30, 0, G); warm.addColorStop(0, 'rgba(255,170,120,0)'); warm.addColorStop(1, 'rgba(255,150,90,.30)');
      g.globalAlpha = mix.dawn * (.4 + .6 * k); g.fillStyle = warm; g.fillRect(0, 0, W, G + 20);
      if (sun) { const z = 240, h = z * sun.height / sun.width; g.globalCompositeOperation = 'screen'; put(sun, W * .66 - z / 2, G - 60 - k * 130 - h, z, h); g.globalCompositeOperation = 'source-over'; }      // screen: its dark paper melts into the sky
      g.globalAlpha = 1;
    }
    if (mix.fireworks > .02 && !reduced) for (let i = 0; i < 3; i++) {      // fireworks: a new burst every other beat, each in its own spot
      const n = Math.floor(beat / 2) - i, k = (beat / 2 - n) / 3, im = img['effects/fw-' + (1 + ((n % 5) + 5) % 5)]; if (k > 1 || !im) continue;
      const z = 120 + 260 * Math.sqrt(k), cx = 120 + rnd(n + 3) * (W - 240), cy = 70 + rnd(n + 9) * 140;
      g.globalAlpha = mix.fireworks * .5 * (1 - k); put(im, cx - z / 2, cy - z * .32, z, z * .64); g.globalAlpha = 1;
    }
    if (mix.curtain > .02) for (let i = 0; i < 3; i++) {                // the northern lights ripple across the sky
      const im = img['effects/aurora-' + (reduced ? 1 + i : 1 + (Math.floor(time * 5) + i * 3) % 8)], span = W + 760, x = span - (cam * .06 + i * 560) % span - 380; if (!im) continue;
      g.globalAlpha = mix.curtain * .22; put(im, x - 260, -40 + (i % 2) * 36, 520, 470); g.globalAlpha = 1;
    }
    if (mix.hang > .02) {                                                // rocks and icicles far up on the ceiling, a little nearer than the cave wall
      const gap = 260, left = cam * .34; g.globalAlpha = mix.hang;
      for (let i = Math.floor((left - 300) / gap); i * gap < left + W + 300; i++) { const im = far['scenery/hang-' + (1 + Math.floor(rnd(i + 70) * 4))]; if (!im) continue; const h = 120 + rnd(i + 5) * 60, w = h * im.width / im.height; put(im, i * gap - left - w / 2 + rnd(i + 8) * 60, 34, w, h); }
      g.globalAlpha = 1;
    }
    for (const [k, colour] of [['violet', 'rgba(74,22,132,.34)'], ['aqua', 'rgba(6,58,104,.40)']]) fade(k, () => { g.fillStyle = colour; g.fillRect(0, 0, W, mix.storm > .02 ? H : G + 20); });
    if (mix.blizzard > .02) storm(cam, time);
    g.save(); turn(slope);
    const deep = g.createLinearGradient(0, G - 12, 0, G + 40); deep.addColorStop(0, 'rgba(9,20,52,0)'); deep.addColorStop(1, '#091434'); g.fillStyle = deep; g.fillRect(-200, G - 12, W + 400, H);
    if (mix.canyon > .02) { const syrup = g.createLinearGradient(0, G - 12, 0, G + 50); syrup.addColorStop(0, 'rgba(74,12,62,0)'); syrup.addColorStop(1, '#3d0a36'); fade('canyon', () => { g.fillStyle = syrup; g.fillRect(0, G - 12, W, H); }); }
    if (mix.cave > .02) { const lake = g.createLinearGradient(0, G - 12, 0, H); lake.addColorStop(0, 'rgba(8,40,96,0)'); lake.addColorStop(.35, '#0a3f86'); lake.addColorStop(1, '#04163f'); fade('cave', () => { g.fillStyle = lake; g.fillRect(0, G - 12, W, H); }); }
    fade('lake', () => strip(far['lake-ice'], .5, cam, G - 46, 66));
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
      const im = img[(mix.storm > .5 ? 'effects/gale-' : mix.cave > .5 || mix.lake > .5 ? 'effects/gust-' : 'effects/wind-') + (1 + i % 2)], span = W + 460, x = span - (cam * .3 + time * (150 + i * 35) + i * 370) % span - 230; if (!im) continue;
      g.globalAlpha = mix.wind * .4; g.save(); g.translate(x, 110 + (i * 83) % 250); g.scale(-1, 1); put(im, -85, -36, 170, 170 * im.height / im.width); g.restore(); g.globalAlpha = 1;
    }
    // Trees and houses, half speed
    const P = .5, gap = 205, left = cam * P;
    for (let i = Math.floor((left - 220) / gap); i * gap < left + W + 220; i++) {
      const worldB = (i * gap / P + W * .3) / C.BEAT_PX; if (worldB < 0) continue;
      const list = SCENES[sceneAt(L, worldB)].props; if (!list.length) continue;
      const n = list[mix.cave > .5 || mix.lake > .5 || L.def.slopes ? i % list.length : Math.floor(rnd(i) * list.length)], im = far['scenery/' + n];
      if (!im) continue;
      const h = SIZE[n] * (.88 + rnd(i + 50) * .24), w = h * im.width / im.height, up = (LIFT[n] || 0) * (.85 + rnd(i + 70) * .3);
      const x = i * gap + (rnd(i + 20) - .5) * 80 - left - w / 2, sway = /^bent/.test(n) && !reduced ? Math.sin(time * 5 + i * 2) * .03 + Math.sin(time * 13 + i) * .012 : 0;
      if (sway) { g.save(); g.translate(x + w * .42, G + 8); g.transform(1, 0, -sway * 2, 1, 0, 0); put(im, -w * .42, -h, w, h); g.restore(); } else put(im, x, G + 8 - h - up, w, h);      // trees shake in the storm
      const lit = n === 'glow' && far['scenery/glow-lit']; if (lit) { g.globalAlpha = reduced ? .3 : .6 * Math.pow(1 - (beat / 2 - Math.floor(beat / 2)), 1.5); put(lit, x, G + 8 - h, w, h); g.globalAlpha = 1; }      // crystals light up with the music
    }
    const veil = g.createLinearGradient(0, G - 330, 0, G); veil.addColorStop(0, 'rgba(18,12,62,0)'); veil.addColorStop(.45, 'rgba(18,12,62,.22)'); veil.addColorStop(1, 'rgba(18,12,62,.34)'); g.fillStyle = veil; g.fillRect(-200, G - 330, W + 400, 340);      // quieter scenery where the action is
    g.restore();
    if (mix.late > .02) { g.globalAlpha = mix.late * .62; g.fillStyle = '#1b0f45'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }          // evening falls over everything behind the player
  }

  /** Driving snow, behind everything you can touch. */
  function storm(cam, time) {
    g.strokeStyle = '#e6efff'; g.lineCap = 'round'; const groups = 10, count = 130 * mix.blizzard;        // ten brushes for all flakes: much faster than one each
    for (let k = 0; k < groups; k++) {
      const near = .5 + (k + .5) / groups; g.globalAlpha = (.24 + .36 * rnd(k + 9)) * (.5 + .5 * mix.blizzard); g.lineWidth = 1.8 + near * 2.6; g.beginPath();
      for (let i = k; i < count; i += groups) {
        const q = .5 + (k + rnd(i + 400)) / groups, v = 330 * q, x = W + 60 - (cam * .35 * q + time * v + rnd(i) * 4000) % (W + 120), y = (rnd(i + 60) * 700 + time * v * .42) % (H + 40) - 20, len = reduced ? .1 : 15 * q;
        g.moveTo(x, y); g.lineTo(x + len, y - len * .42);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  /** The front of a house or terrace from x0 to x1, its snowy roof at y, with lights along the gutter. */
  const wallAt = (c, sx, sw, x, y, h) => { const im = img['town/wall-' + c]; if (im && sw > 0) g.drawImage(im, sx * 2, 0, sw * 2, Math.min(im.height, h * 2), x, y, sw + .6, Math.min(im.height / 2, h)); };
  /** Midnight Express: a higher roof. Knitted roof on top, the house below it in the dark. */
  function rooftop(q, cam, kind) {
    const x0 = q.x0 - cam, x1 = q.x1 - cam, own = Array.isArray(kind); if (x1 < -80 || x0 > W + 80) return;      // kind: a list of floor pictures to take turns (Booby Trap Blitz), else the roofs of Midnight Express
    const f = g.createLinearGradient(0, q.y + 40, 0, H); f.addColorStop(0, own ? '#2e1410' : '#2c0f2e'); f.addColorStop(1, own ? '#100604' : '#0d0724'); g.fillStyle = f; g.fillRect(x0 + 8, q.y + 40, x1 - x0 - 16, H - q.y);
    slab(x0, x1, q.y, false, own ? kind[q.roof % kind.length] : q.roof % 2 ? 'roof2' : 'roof', true);
  }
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
  function slab(x0, x1, y, flip, skin, deep, shift, bare) {
    const name = 'terrain/' + (skin || 'ground'), mid = img[name + '-mid'], l = bare & 1 ? null : img[name + '-left'], r = bare & 2 ? null : img[name + '-right']; if (!mid) return;      // bare: 1 = no end on the left, 2 = none on the right (it goes on as another floor)
    const w = mid.width / 2, capL = l ? l.width / 2 : 0, capR = r ? r.width / 2 : 0, a = Math.max(l ? x0 + capL - 24 : x0, -w), b = Math.min(r ? x1 - capR + 24 : x1, W + 60);
    g.save(); if (flip) { g.translate(0, y); g.scale(1, -1); g.translate(0, -y); }
    for (const [from, to] of deep ? [[112, y + 37 + 72], [0, y - 19]] : [[0, y - 19]]) {
      const tall = mid.height - from, row = (im, x, w) => g.drawImage(im, 0, from, im.width, tall, x, to, w, tall / 2);
      if (b > a) {
        g.save(); g.beginPath(); g.rect(a, y - 40, b - a, 260); g.clip();
        let x = x0 + capL - 24 + (shift || 0); x += Math.floor((a - x) / w) * w;           // shift: a conveyor belt moves its pattern along
        for (; x < b; x += w) row(mid, x, w + .6);
        g.restore();
      }
      if (l && x0 > -30 - capL) row(l, x0 - 6, capL);
      if (r && x1 < W + 30 + capR) row(r, x1 + 6 - capR, capR);
    }
    g.restore();
  }

  /** The drawing for an enemy that has just been landed on, and the one for an enemy that has just stopped the player. */
  const FLAT = { nured: 'flat', nudrummer: 'flat', nutrump: 'flat', nutrain: 'flat', nuballet: 'flat', nustar: 'fly-1', nuswan: 'fly-1', fzhop: 'flat', fzmuff: 'flat', fzwave: 'flat', fzslide: 'flat', fzhat: 'fly-1', smiser: 'flat', hmiser: 'flat', sminion: 'stand', hminion: 'flat', fipush: 'flat', fisnowfly: 'fly-1', fiblaze: 'fly-1', scrooge: 'flat', cbob: 'stand', cfred: 'shock', cpresent: 'shock', cfuture: 'flat', marley: 'fly-1', cpastg: 'fly-1', gizmo: 'shock', gremlin: 'walk-3', billy: 'walk-1', gpop: 'shut', gwagon: 'roll-1', gornfly: 'fly-1', jesper: 'shock', klaus: 'shock', kmum: 'shock', kgrump: 'dizzy', kfox: 'flat', krabbit: 'flat', ksoldier: 'flat', ksled: 'roll-1', klog: 'roll-1', kbird: 'fly-1', kletter: 'fly-1', ralphie: 'dizzy', randy: 'flat', farkus: 'dizzy', dill: 'dizzy', bumpus: 'flat', cssanta: 'dizzy', csrun: 'roll-1', csfly: 'fly-1', howard: 'dizzy', myron: 'shock', jrobot: 'dizzy', jcart: 'roll-1', jdrone: 'fly-1', jjack: 'shut', jrocket: 'fly-1', eelf: 'shock', etaxi: 'roll-1', nghost: 'walk-2', zero: 'fly-1', nchomp: 'shut', jackfly: 'fly-1', nbat: 'fly-2', bernard: 'dizzy', bear: 'walk-1', gelf: 'shock', gelfgirl: 'dizzy', srobot: 'walk-1', strain: 'roll-1', clark: 'shock', eddie: 'shock', art: 'slip', aunt: 'shock', squirrel: 'shock', vsled: 'walk-1', harry: 'slip', marv: 'slip', spider: 'sit', walker: 'dizzy', bunny: 'dizzy', penguin: 'dizzy', train: 'dizzy', gumdrop: 'dizzy', frosted: 'dizzy', crystal: 'dizzy', hopper: 'dizzy', bat: 'shout', yeti: 'shock', bigfoot: 'shock', snowman: 'shock', crate: 'scared', mint: 'laugh', pingu: 'land', waddler: 'land', slider: 'happy', pusher: 'dizzy', racer: 'dizzy', digger: 'shock', nutcracker: 'dizzy', robot: 'dizzy', jester: 'shock', jack: 'scared', cookieman: 'dizzy', mallow: 'dizzy', cupcake: 'dizzy', cat: 'dizzy', owl: 'dizzy', giftbird: 'fly-5', postelf: 'shock', dashelf: 'dizzy', wisp: 'happy', snowowl: 'shout', sprite: 'dizzy', monster: 'dizzy', octopus: 'dizzy', rorn: 'push', fairy: 'shout', conductor: 'shock', hobo: 'dizzy', waiter: 'shock', ploco: 'roll-1', pticket: 'fly-4', grinch: 'dizzy', max: 'dizzy', grwalk: 'walk-1', grchomp: 'walk-1', grspring: 'shock', grfly: 'fly-1' };
  const GLAD = { nured: 'laugh', nudrummer: 'laugh', nutrump: 'laugh', nutrain: 'laugh', nuballet: 'laugh', nustar: 'fly-2', nuswan: 'fly-2', fzhop: 'laugh', fzmuff: 'laugh', fzwave: 'laugh', fzslide: 'laugh', fzhat: 'fly-2', smiser: 'laugh', hmiser: 'laugh', sminion: 'walk-1', hminion: 'cheer', fipush: 'laugh', fisnowfly: 'fly-2', fiblaze: 'fly-2', scrooge: 'cane', cbob: 'cheer', cfred: 'laugh', cpresent: 'cheer', cfuture: 'laugh', marley: 'fly-2', cpastg: 'fly-2', gizmo: 'cheer', gremlin: 'walk-1', billy: 'walk-2', gpop: 'up-1', gwagon: 'roll-1', gornfly: 'fly-2', jesper: 'cheer', klaus: 'laugh', kmum: 'laugh', kgrump: 'shout', kfox: 'laugh', krabbit: 'laugh', ksoldier: 'toot', ksled: 'roll-1', klog: 'roll-1', kbird: 'fly-2', kletter: 'fly-2', ralphie: 'cheer', randy: 'laugh', farkus: 'shock', dill: 'shock', bumpus: 'bark', cssanta: 'gift', csrun: 'roll-1', csfly: 'fly-2', howard: 'cheer', myron: 'laugh', jrobot: 'zap', jcart: 'roll-1', jdrone: 'fly-2', jjack: 'up-1', jrocket: 'fly-2', eelf: 'laugh', etaxi: 'roll-1', nghost: 'walk-3', zero: 'fly-2', nchomp: 'up-1', jackfly: 'fly-3', nbat: 'fly-1', bernard: 'point', bear: 'walk-8', gelf: 'laugh', gelfgirl: 'cheer', srobot: 'walk-3', strain: 'roll-1', clark: 'laugh', eddie: 'laugh', art: 'point', aunt: 'laugh', squirrel: 'mad', vsled: 'walk-1', harry: 'walk-1', marv: 'walk-1', spider: 'push', walker: 'dizzy', bunny: 'dizzy', penguin: 'dizzy', train: 'dizzy', gumdrop: 'dizzy', frosted: 'dizzy', crystal: 'dizzy', hopper: 'dizzy', bat: 'laugh', snowman: 'laugh', crate: 'up-2', mint: 'laugh', runner: 'walk-4', seal: 'laugh', slider: 'happy', racer: 'dizzy', digger: 'laugh', nutcracker: 'toot', robot: 'laugh', jester: 'cheer', jack: 'up-2', cookieman: 'laugh', mallow: 'laugh', cupcake: 'chomp', cat: 'laugh', owl: 'laugh', giftbird: 'fly-1', postelf: 'cheer', dashelf: 'cheer', wisp: 'laugh', snowowl: 'glide', sprite: 'laugh', monster: 'laugh', octopus: 'laugh', rorn: 'up', fairy: 'laugh', conductor: 'point', hobo: 'stand', waiter: 'laugh', ploco: 'roll-1', pticket: 'fly-1', grinch: 'laugh', max: 'bark', grwalk: 'walk-4', grchomp: 'slide-1', grspring: 'laugh', grfly: 'fly-2' };
  const LOOK = { eelf: 'gelf', dashelf: 'postelf', waddler: 'pingu', thrower: 'elf', hopper: 'crystal', bigfoot: 'yeti', racer: 'penguin', digger: 'snowman' }, look = m => `enemies/${LOOK[m.t] || m.t}-`;      // enemies that share their drawings with another one
  const BALL = { ball: 'snowball-thrown' };
  const STEPS = { nghost: 3, bernard: 4, clark: 4, eddie: 4, art: 4, harry: 4, walker: 7, runner: 7, gumdrop: 6, crystal: 7, waddler: 10, nutcracker: 4, cookieman: 7, octopus: 7, conductor: 3, grwalk: 7, jrobot: 4, ralphie: 4, cssanta: 2, kgrump: 3, ksoldier: 4, gremlin: 6, billy: 6, scrooge: 5, cbob: 5, sminion: 6, hminion: 6 };            // walking drawings (the rest have 8)
  const FLAP3 = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].flatMap(i => [['fly-' + i, 'fly-' + (1 + (i - 1) % 3)], ['dive-' + i, 'fly-' + (1 + (i - 1) % 3)]]).concat([['shout', 'fly-1']]));      // three drawings for every pose of a swooping enemy
  const FLAP4 = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].flatMap(i => [['fly-' + i, 'fly-' + (1 + (i - 1) % 4)], ['dive-' + i, 'fly-' + (1 + (i - 1) % 4)]]).concat([['shout', 'fly-1']]));      // four drawings (the flying presents of Toy Store Stampede)
  const HOP = { nustar: FLAP3, nuswan: FLAP3, fzhat: FLAP3, fisnowfly: FLAP3, fiblaze: FLAP3, marley: FLAP3, cpastg: FLAP3, gornfly: FLAP3, kbird: FLAP3, kletter: FLAP3, csfly: FLAP3, jrocket: FLAP3, jdrone: FLAP4, jackfly: FLAP3, nbat: FLAP3, grfly: FLAP3, pticket: { ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(i => ['dive-' + i, 'fly-' + i])), shout: 'fly-4' }, ploco: { crouch: 'roll-1', 'walk-1': 'roll-1', 'walk-3': 'roll-2' }, etaxi: { crouch: 'roll-1', 'walk-1': 'roll-1', 'walk-3': 'roll-1' }, srobot: { crouch: 'walk-1' }, strain: { crouch: 'roll-1', 'walk-1': 'roll-1', 'walk-3': 'roll-2' }, monster: { 'slide-3': 'slide-1' }, fairy: { 'dive-1': 'fly-3', 'dive-2': 'fly-4', 'dive-3': 'fly-5', 'dive-4': 'fly-4', 'dive-5': 'fly-3', 'dive-6': 'fly-2', 'dive-7': 'fly-1' }, wisp: { 'dive-5': 'dive-1', 'dive-6': 'dive-2', 'dive-7': 'dive-3' }, snowowl: { 'dive-4': 'dive-1', 'dive-5': 'dive-2', 'dive-6': 'dive-3', 'dive-7': 'glide' }, sprite: { 'dive-4': 'dive-1', 'dive-5': 'dive-2', 'dive-6': 'dive-3', 'dive-7': 'dive-2' }, giftbird: { 'dive-1': 'fly-1', 'dive-2': 'fly-2', 'dive-3': 'fly-3', 'dive-4': 'fly-4', 'dive-5': 'fly-5', 'dive-6': 'fly-6', 'dive-7': 'fly-7', shout: 'fly-4' }, frosted: { push: 'sit', up: 'up', top: 'up', land: 'rest', rest: 'rest', sit: 'sit' }, pingu: { push: 'squat', up: 'up', top: 'glide', land: 'down', rest: 'land', sit: 'rest' } };      // hoppers with their own set of drawings
  const SEAL = { shut: 'hole', peek: 'low', hat: 'peek', scared: 'laugh' };                   // the pop-up crate's poses, done by a seal

  /** Landed on: squashed flat for a moment, then he tumbles off the screen. */
  function flattened(m, t, cam) {
    if (m.t === 'seal') {                                                // he has the best trick: ducks under, and only a splash is left
      const x = m.x - cam, n = t < .16 ? 'dive' : 'hole', d = img['effects/splash-' + (1 + Math.floor((t - .12) / .5 * 7))]; if (x < -200) return;
      bold('enemies/seal-' + n, x - m.w / 2, m.y + 5 - m.h, m.w, m.h); if (d && t > .12) put(d, x - 62, m.y - 112, 124, 92); return;
    }
    if (m.t === 'digger') heap(m.x - cam, m.y);
    const at = Sim.enemyAt(m, m.bonkedAt), x = at.x - cam, name = look(m) + (FLAT[m.t] || 'walk-1'); if (x < -200 || t > 1.6) return;
    const squash = t < .2, k = Math.max(0, t - .2), y = at.y + 5 - 330 * k + 1150 * k * k; if (y > H + 160) return;
    g.save(); g.translate(x + k * 130, y); if (!squash) { g.translate(0, -m.h * .3); g.rotate(k * 7); g.translate(0, m.h * .3); }
    const sy = squash ? .38 : Math.min(.85, .38 + k * 3); g.scale(1.45 - sy * .45, sy); bold(name, -m.w / 2, -m.h, m.w, m.h); g.restore();
    if ((m.t === 'harry' || m.t === 'marv') && t < .9) { const f = img['effects/feather-' + (1 + Math.min(7, Math.floor(t / .9 * 8)))]; if (f) put(f, x - 90, at.y - m.h - 30, 180, 138); }      // Booby Trap Blitz: a burst of feathers
    if (t < .5) for (let i = 0; i < 3; i++) { const a = t * 14 + i * 2.1, z = 16; put(img['items/star'], x + k * 130 + Math.cos(a) * 34 - z / 2, y - m.h * .55 + Math.sin(a) * 8 - z / 2, z, z); }
  }

  /** The heap of snow the snowman hides in. */
  const heap = (x, y) => bold('effects/drift-2', x - 72, y + 7 - 133, 144, 133);
  /** Something is coming from behind, where you cannot see it yet. */
  function warning(x, y, time) {
    const k = reduced ? 1 : 1 + Math.sin(time * 16) * .12; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#a51c2e'; g.strokeStyle = '#f5e7c8'; g.lineWidth = 3.5; g.beginPath(); g.arc(0, 0, 23, 0, 7); g.fill(); g.setLineDash([7, 4]); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#fff6df'; g.beginPath(); g.moveTo(-4.5, -14); g.lineTo(4.5, -14); g.lineTo(3, 4); g.lineTo(-3, 4); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 10.5, 3.8, 0, 7); g.fill(); g.restore(); chevron(x + 38, y, 11, 0, .5 + .5 * Math.sin(time * 16));
  }

  /** Draw one enemy. Where it is comes from the rules (Sim.enemyAt); here we only choose the drawing that fits. */
  function enemy(L, i, s, p, cam, time) {
    const m = L.enemies[i]; if (s.bonked.has(i)) { m.bonkedAt = s.bonked.get(i); return flattened(m, (p - m.bonkedAt) / C.SPEED, cam); }
    const at = Sim.enemyAt(m, p); if (!at) return;
    const x = at.x - cam; if (m.move === 'race' && !s.dead && x < -30 && p > m.x - m.lead) warning(36, G - 78, time);
    if (x < -150 || x > W + 150) return;
    if (m.move === 'swing') {                                           // on its rope, up into the sky
      const top = at.y - m.h + 8; g.strokeStyle = '#2a0714'; g.lineWidth = 7; g.beginPath(); g.moveTo(m.x - cam, -20); g.lineTo(x, top); g.stroke(); g.strokeStyle = '#e0a63c'; g.lineWidth = 4; g.setLineDash([8, 3]); g.stroke(); g.setLineDash([]);
      g.save(); g.translate(x, top); g.rotate(at.tilt * .3); bold(m.t === 'hangcane' ? 'hazards/hook-cane' : m.t === 'bauble' || m.t === 'lantern' || m.t === 'fzbroom' || m.t === 'fzbroom2' || m.t === 'nucrown' || m.t === 'nutiara' || m.t === 'aorn' || m.t === 'gorn' || m.t === 'flamp' || m.t === 'pcan' || m.t === 'npump' || m.t === 'pbell' || m.t === 'grbell' || m.t === 'grstar' || m.t === 'grwreath' || m.t === 'elamp' || m.t === 'estar' || m.t === 'eorn' || m.t === 'csstar' || m.t === 'klamp' || m.t === 'cmace' || m.t === 'cwatch' ? 'hazards/' + m.t : m.t === 'sorn' ? 'hazards/sorn-' + (1 + Math.floor(m.x / C.BEAT_PX) % 3) : 'hazards/wreath', -m.w / 2, -6, m.w, m.h); g.restore(); return;
    }
    if (m.move === 'roll') {                                            // rolls along in a spray of snow
      const z = m.w * at.k, d = img['effects/dust-' + (2 + Math.floor(time * 14) % 5)]; g.globalAlpha = .22; g.fillStyle = '#0b1638'; g.beginPath(); g.ellipse(x, at.y + 3, z * .42, 6, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      if (d && !s.dead) { g.globalAlpha = .85; put(d, x + z * .2, at.y - z * .5, z * .75, z * .75 * d.height / d.width); g.globalAlpha = 1; }
      g.save(); g.translate(x, at.y + 4 - z * .46); g.rotate(-at.step / (z * .46)); if (m.t === 'woolball' || m.t === 'mintroll' || m.t === 'gumball' || m.t === 'sball' || m.t === 'grroll' || m.t === 'esnow' || m.t === 'csroll' || m.t === 'gball' || m.t === 'firoll') bold('hazards/' + m.t, -z / 2, -z / 2, z, z); else bold('hazards/snowroll', -z / 2, -z * .46, z, z * .923); g.restore(); return;
    }
    if (m.slides) {                                                     // an ice cube: never turns, only leaves a little snow behind
      const d = img['effects/dust-' + (2 + Math.floor(time * 14) % 5)]; if (d && !s.dead) { g.globalAlpha = .7; put(d, x + 22, at.y - 28, 44, 44 * d.height / d.width); g.globalAlpha = 1; }
      bold('hazards/' + m.t, x - m.w / 2, at.y + 5 - m.h, m.w, m.h); return;
    }
    if (m.move === 'ball') {
      g.save(); g.translate(x, at.y - m.up); if (m.t === 'present' || m.t === 'pie' || m.t === 'jtbox' || m.t === 'kgift' || m.t === 'sgift' || m.t === 'pcocoa') { g.scale(-1, 1); g.rotate(Math.sin(at.step * 18) * .25); } else g.rotate(-at.step * 11); bold('hazards/' + (BALL[m.t] || m.t), -m.w / 2, -m.h / 2, m.w, m.h); g.restore(); return;      // a present flies flat, with its streaks behind it
    }
    if (m.t === 'digger') {                                             // only his hat sticks out, until you are close: then he jumps up in a shower of snow
      const away = p - m.x, caught = s.dead && i === foe, k = caught ? 1 : Math.max(0, Math.min(1, (away + 440) / 70)), up = .30 + .70 * k * (2 - k), shiver = away > -640 && away < -440 && !reduced ? Math.sin(time * 50) * 1.8 : 0, hop = caught ? Math.abs(Math.sin(time * 11)) * 6 : 0;
      g.save(); g.beginPath(); g.rect(x - 110, -60, 220, at.y + 52); g.clip(); bold('enemies/snowman-' + (caught || away > -120 ? 'laugh' : 'idle-' + (1 + Math.floor(p / C.BEAT_PX) % 2)), x - m.w / 2 + shiver, at.y - hop + 10 - m.h * up, m.w, m.h); g.restore(); heap(x, at.y);
      const b = away > -450 && away < -210 && img['effects/snowburst-' + (1 + Math.floor((away + 450) / 30))]; if (b) put(b, x - 95, at.y + 8 - 139, 190, 139); return;
    }
    const hit = s.dead && (i === foe || (L.enemies[foe] && L.enemies[foe].by === m)), beat = p / C.BEAT_PX;
    let pose, w = m.w, h = m.h, tilt = 0, bounce = 0, smoke = 0, dir = at.dir;
    if (m.move === 'walk') {
      const n = STEPS[m.t] || 8, gone = at.step * 4 * m.range / m.every * (n === 8 ? .8 : 1), turning = Math.abs(at.x - m.x) > m.range * .94;
      pose = turning && m.t === 'walker' ? 'stand' : 'walk-' + (1 + Math.floor(gone / 11) % n);
      if (m.t === 'nghost') { pose = 'walk-' + (1 + Math.floor(time * 5) % 3); bounce = 8 + (reduced ? 0 : Math.sin(time * 3.4) * 6); }      // the ghost floats and wavers
    } else if (m.t === 'seal') pose = at.pose === 'up' ? 'up-' + (1 + Math.floor(beat * 2) % 3) : SEAL[at.pose];
    else if (m.move === 'pop') pose = at.pose === 'up' ? 'up-' + (1 + Math.floor(beat * 2) % 2) : at.pose;
    else if (m.t === 'slider') {                                        // the seal on its belly
      pose = at.pose === 'slide' ? 'slide-' + (2 + Math.floor(at.step / 34) % 5) : at.pose === 'crouch' ? 'happy' : 'rest'; tilt = at.pose === 'slide' ? Math.sin(at.step / 40) * .04 : 0;
      const d = img['effects/dust-' + (2 + Math.floor(time * 14) % 5)]; if (d && at.pose === 'slide' && !s.dead) { g.globalAlpha = .8; put(d, x + 44, at.y - 32, 52, 52 * d.height / d.width); g.globalAlpha = 1; }
    }
    else if (m.t === 'jcart') { pose = at.pose === 'slide' ? 'roll-' + (1 + Math.floor(time * 12) % 3) : 'crouch'; bounce = Math.abs(Math.sin(time * 15)) * 2; }      // Toy Store Stampede: a runaway shopping cart
    else if (m.t === 'etaxi' || m.t === 'csrun' || m.t === 'fzslide' || m.t === 'nured' || m.t === 'nudrummer' || m.t === 'nutrump' || m.t === 'nutrain') { pose = 'roll-1'; bounce = Math.abs(Math.sin(time * 11)) * 2; smoke = at.pose === 'slide' ? 1 : .5; }      // Christmas in the Big City: a taxi charges at you
    else if (m.t === 'strain' || m.t === 'ploco' || m.t === 'klog') { pose = 'roll-' + (1 + Math.floor(time * 9) % 3); bounce = Math.abs(Math.sin(time * 13)) * 2.5; smoke = at.pose === 'slide' ? 1 : .5; }      // Rooftop Rescue: the toy train
    else if (m.t === 'train' || m.t === 'ksled' || m.t === 'gwagon') { pose = 'roll-' + (1 + Math.floor(time * 8) % 2); bounce = Math.abs(Math.sin(time * 13)) * 2.5; smoke = at.pose === 'slide' ? 1 : .5; }
    else if (m.move === 'slide') {
      pose = at.pose === 'walk' ? 'walk-' + (Math.floor(beat * 2) % 2 ? 1 : 3) : at.pose === 'crouch' ? 'crouch' : 'slide-' + (1 + Math.floor(at.step / 42) % 3);
      if (m.t === 'robot' && at.pose === 'slide') pose = 'walk-' + (1 + Math.floor(at.step / 18) % 4);
      if (m.t === 'srobot' && at.pose === 'slide') pose = 'walk-' + (1 + Math.floor(at.step / 16) % 5);      // the wind-up robot marches at you      // the robot has no slide: he marches at you, very fast
      if (m.t === 'cupcake' && at.pose === 'slide') pose = 'walk-' + (1 + Math.floor(at.step / 15) % 7);      // so does the cupcake, on its little legs
      if (m.t === 'randy' && at.pose === 'slide') pose = 'walk-' + (1 + Math.floor(at.step / 16) % 4);      // Randy waddles at you in his snowsuit
      if (m.t === 'fipush') pose = at.pose === 'slide' ? 'push-' + (1 + Math.floor(at.step / 16) % 3) : 'push-1';      // the snow helper pushes his snowball at you
      if (at.pose === 'slide' && !s.dead) { const d = img['effects/dust-' + (2 + Math.floor(time * 14) % 5)]; if (d) { g.globalAlpha = .8; put(d, x + 26, at.y - 34, 52, 52 * d.height / d.width); g.globalAlpha = 1; } }
      if (m.t === 'mint' && at.pose === 'slide' && !hit) {              // the peppermint tucks in its feet and rolls
        g.save(); g.translate(x, at.y + 4 - m.h * .46); g.rotate(-at.step / (m.h * .46)); bold('hazards/wheel', -m.h * .46, -m.h * .46, m.h * .92, m.h * .92); g.restore(); return;
      }
    } else if (m.move === 'race') {                                     // hops over whatever is in his way, as long as he is not next to you
      pose = m.t === 'dashelf' ? 'run-' + (1 + Math.floor(time * 14) % 8) : m.t === 'gelfgirl' ? 'run-' + (1 + Math.floor(time * 11) % 4) : m.t === 'hobo' ? 'run-' + (1 + Math.floor(time * 10) % 3) : m.t === 'max' ? 'run-' + (1 + Math.floor(time * 16) % 9) : m.t === 'howard' ? 'run-' + (1 + Math.floor(time * 10) % 4) : m.t === 'bumpus' ? 'run-' + (1 + Math.floor(time * 12) % 3) : m.t === 'jesper' ? 'run-' + (1 + Math.floor(time * 10) % 3) : m.t === 'gizmo' ? 'run-' + (1 + Math.floor(time * 12) % 4) : m.t === 'cpresent' ? 'run-' + (1 + Math.floor(time * 9) % 3) : m.t === 'zero' ? 'fly-' + (3 + Math.floor(time * 10) % 3) : 'slide-' + (1 + Math.floor(time * 12) % 3); const d = img['effects/dust-' + (2 + Math.floor(time * 14) % 5)]; if (d && !s.dead) { g.globalAlpha = .8; put(d, x - 84, at.y - 36, 56, 56 * d.height / d.width); g.globalAlpha = 1; }
      if (Math.abs(p - m.x) > 130) { for (const h of L.hazards) { const q = Math.abs(h.x - at.x); if (q < 120 && !h.dir) bounce = Math.max(bounce, (1 - q * q / 14400) * (h.h + 26)); } for (const [a, z] of L.gaps) { const q = (at.x - a + 40) / (z - a + 80); if (q > 0 && q < 1 && !L.platforms.some(v => v.x0 - 20 < at.x && v.x1 + 20 > at.x)) bounce = Math.max(bounce, 4 * q * (1 - q) * 120); } }
    } else if (m.move === 'swoop') {                                    // flaps while he is high up, stretches out to dive, and screams just before you meet
      const near = Math.abs(at.k); pose = near > .8 ? 'fly-' + (1 + Math.floor(time * 14) % 7) : at.k > -.3 && at.k < -.1 ? 'shout' : 'dive-' + (1 + Math.floor(time * 12) % 7); tilt = at.k * -.35 * Math.sign(m.high);      // from below it leans the other way; straight at you it does not lean
    } else if (m.move === 'hop') pose = at.pose === 'air' ? (at.k < .12 ? 'push' : at.k < .36 ? 'up' : at.k < .68 ? 'top' : 'land') : at.k < .2 ? 'rest' : at.k > .78 ? 'push' : 'sit';
    else {
      pose = 'idle-' + (1 + Math.floor(beat) % 2);
      for (const b of m.balls || []) { const d = p - (b.x - (b.from - b.x) / b.speed); if (d > -200 && d < 120) pose = m.t === 'pusher' ? (d < 0 ? 'push-' + (1 + Math.floor((d + 200) / 22) % 3) : 'laugh-3') : d < -90 ? 'wind-1' : d < 0 ? 'wind-2' : 'throw'; }
      if (p > m.x - 70) pose = m.t === 'thrower' ? 'idle-2' : 'shock';
    }
    if (hit) {                                                          // snowmen find it funny, small animals see stars
      const jolly = GLAD[m.t] !== 'dizzy'; smoke = 0; pose = GLAD[m.t] || 'laugh-' + (1 + Math.floor(time * 7) % 2); dir = -1;
      if (jolly && m.move !== 'swoop') bounce = Math.abs(Math.sin(time * 11)) * 5; if (m.t === 'frosty') { w = 120; h = 100; }
    }
    if (HOP[m.t] && HOP[m.t][pose]) pose = HOP[m.t][pose];
    if (!s.dead || hit) { g.globalAlpha = .2; g.fillStyle = '#0b1638'; g.beginPath(); g.ellipse(x, (m.move === 'swoop' ? G : m.y) + 3, w * .34, 6, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (smoke && !s.dead) for (let i = 0; i < 4; i++) {                 // puffs from the train's funnel
      const k = (time * 1.5 + i / 4) % 1, d = img['effects/dust-3'], z = 20 + k * 30; if (d) { g.globalAlpha = (1 - k) * .75 * smoke; put(d, x - 46 + k * 80 - z / 2, at.y - 72 - k * 46 - z / 2, z, z * d.height / d.width); g.globalAlpha = 1; }
    }
    g.save(); g.translate(x, at.y + 5 - bounce); if (dir > 0) g.scale(-1, 1); if (tilt && !hit) { g.translate(0, -h / 2); g.rotate(tilt); g.translate(0, h / 2); } if (pose.startsWith('push-')) bold(look(m) + pose, -w * .815, -h, w * 1.2, h); else bold(look(m) + pose, -w / 2, -h, w, h); g.restore();      // while he pushes, the picture is wider: the ice cube is in it
  }

  /** A fat gold arrowhead: this way! */
  function chevron(x, y, r, turn, alpha) {
    g.save(); g.translate(x, y); g.rotate(turn); g.globalAlpha = alpha; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-r * .5, -r); g.lineTo(r * .5, 0); g.lineTo(-r * .5, r); g.strokeStyle = '#5a1230'; g.lineWidth = r * .95; g.stroke(); g.strokeStyle = '#ffd54a'; g.lineWidth = r * .55; g.stroke(); g.restore(); g.globalAlpha = 1;
  }

  /** A bridge of ice blocks. Each cracks when he is on it and drops into the lake when he has passed. */
  function cracking(q, cam, p, cookie, cracks) {
    const n = Math.max(1, Math.round((q.x1 - q.x0) / 118)), w = (q.x1 - q.x0) / n, k = w / 252, z = w / 119;
    for (let i = 0; i < n; i++) {
      const x0 = q.x0 + i * w, gone = p - x0 - w - 26, on = p > x0 - 14, drop = Math.max(0, gone) / C.SPEED, fall = 60 * drop + 900 * drop * drop, y = q.y - (cookie ? 48 * z : 33 * k) + fall; if (y > H + 20) continue;
      const f = gone > 34 ? 4 : gone > 0 ? 3 : on ? 2 : 1, shake = on && gone <= 0 && !reduced ? Math.sin(p * .5) * 1.2 : 0;
      if (cookie) put(img['terrain/crumble-' + f], x0 + w / 2 - cam - 87 * z + shake, y, 165 * z, 150 * z);      // gingerbread: crumbles into pieces instead
      else put(img[(cracks || 'terrain/crack-') + f], x0 - cam - 4 * k + shake, y, 266 * k, 146 * k);
    }
  }
  /** Open water between two pieces of ground. front = false: the dark lake itself. front = true: a see-through layer over everything that is floating or falling in. */
  function water(L, cam, time, front) {
    for (const [a, b] of L.gaps) {
      const x0 = Math.max(-10, a - cam - 14), x1 = Math.min(W + 10, b - cam + 14), y = G + (front ? 38 : 10); if (x1 < 0 || x0 > W) continue;
      const wave = x => y + Math.sin((x + cam) * .035 + time * 2.2) * 3 + Math.sin((x + cam) * .013 - time * 1.3) * 3, f = g.createLinearGradient(0, y - 6, 0, H);
      if (front) { f.addColorStop(0, 'rgba(38,120,190,.55)'); f.addColorStop(1, 'rgba(8,30,90,.90)'); } else { f.addColorStop(0, '#2c7fc0'); f.addColorStop(.3, '#14478f'); f.addColorStop(1, '#071a4a'); }
      g.beginPath(); g.moveTo(x0, H); for (let x = x0; x < x1; x += 14) g.lineTo(x, wave(x)); g.lineTo(x1, wave(x1)); g.lineTo(x1, H); g.closePath(); g.fillStyle = f; g.fill();
      g.beginPath(); for (let x = x0; x < x1; x += 14) g.lineTo(x, wave(x)); g.lineTo(x1, wave(x1)); g.strokeStyle = front ? 'rgba(225,248,255,.75)' : 'rgba(160,220,255,.55)'; g.lineWidth = front ? 3 : 2.5; g.stroke();
    }
  }
  /** Something heavy has gone into the lake at x, t seconds ago. */
  function splash(x, t, size) {
    if (t < 0 || t > .9) return; const a = img['effects/splash-' + (1 + Math.floor(t / .55 * 7))], r = img['effects/ripple-' + (1 + Math.floor(t / .9 * 7))];
    if (r) put(r, x - size * .55, G + 38 - size * .28, size * 1.1, size * .56); if (a) put(a, x - size / 2, G + 44 - size * .746, size, size * .746);
  }
  /** How far a broken sheet of ice has gone down, and whatever stood on it. */
  const sunk = (q, p) => { const t = Math.max(0, p - q.x1 - 12) / C.SPEED; return 50 * t + 820 * t * t; };
  /** One long sheet of ice: cracks when he steps on it, breaks and goes under when he has left. */
  function thinIce(q, cam, p) {
    const w = q.x1 - q.x0, n = w < 200 ? 1 : w < 345 ? 2 : 3, on = p > q.x0 - 14, gone = p - q.x1 - 12, t = Math.max(0, gone) / C.SPEED, y = q.y - 11 + sunk(q, p), x = q.x0 - cam - 5;
    const im = img[`terrain/thin-${n}-${gone > 0 ? 3 : on ? 2 : 1}`], shake = on && gone <= 0 && !reduced ? Math.sin(p * .5) * 1.1 : 0, h = Math.min(132, (w + 10) * (im ? im.height / im.width : .5)); if (y < H + 10) put(im, x + shake, y, w + 10, h);
    if (on && gone < -20) for (let i = 1; i * 70 < w - 20; i++) {          // little stars of broken ice under his hooves
      const cx = q.x0 + i * 70, k = p - cx, c = k > 0 && img['effects/crack-' + Math.min(7, 1 + Math.floor(k / 16))]; if (c) put(c, cx - cam - 31 + shake, q.y - 14, 62, 26);
    }
    if (gone > 0) { const hit = Math.sqrt(Math.max(0, G + 8 - q.y) / 820) + .08, m = Math.max(1, Math.round(w / 170)); for (let i = 0; i < m; i++) splash(q.x0 + (i + .5) * w / m - cam, t - hit - i * .05, 150); }
  }
  /** An ice floe: rocks on the water, goes down while he is on it, and rolls under once he has gone. */
  function floe(q, cam, p, time) {
    const w = q.x1 - q.x0, im = img['terrain/floe-' + (w < 235 ? 1 : w < 330 ? 2 : 3)]; if (!im) return;
    const gone = Math.max(0, p - q.x1 - 12) / C.SPEED, near = Math.min(1, Math.max(0, q.x0 - p) / 260), y = Sim.surface(q, p) - 12 + Math.sin(time * 2 + q.x0) * 4 * near + 420 * gone * gone, h = (w + 16) * im.height / im.width; if (y > H + 10) return;
    g.save(); g.translate(q.x0 + w / 2 - cam, y + 14); g.rotate(Math.sin(time * 1.4 + q.x0) * .02 * near - gone * .3); put(im, -w / 2 - 8, -14, w + 16, h); g.restore();
    splash(q.x0 + w / 2 - cam, gone - .12, 170);
  }
  /** A rope bridge: bounces under his hooves. With an avalanche behind him it is torn away as soon as he is across. */
  function ropeBridge(L, q, cam, p, time) {
    const n = Math.max(1, Math.round((q.x1 - q.x0) / 370)), w = (q.x1 - q.x0) / n, im = img['terrain/rope-' + (w < 310 ? 1 : 2)]; if (!im) return; const h = (w + 14) * im.height / im.width, lost = L.def.chase && q.x0 > L.def.chase.from * C.BEAT_PX;
    for (let i = 0; i < n; i++) {
      const x0 = q.x0 + i * w, on = p > x0 - 10 && p < x0 + w + 10, t = lost ? Math.max(0, p - x0 - w - 60) / C.SPEED : 0, y = q.y - h * .425 + (on && !reduced ? 1.5 + Math.sin(time * 24) * 1.5 : 0) + 60 * t + 820 * t * t; if (y > H + 60) continue;
      g.save(); g.translate(x0 + w / 2 - cam, y + h / 2); g.rotate(t * -.5); put(im, -w / 2 - 7, -h / 2, w + 14, h); g.restore();
    }
  }
  /** Fast stretches (def.belts): the floor there is a conveyor belt that carries him along. */
  function conveyors(L, cam, time) {
    for (let i = 0; i < L.speeds.length; i++) {
      const q = L.speeds[i], end = (L.speeds[i + 1] || { x: L.length }).x; if (q.k <= 1 || end < cam - 100 || q.x > cam + W + 100) continue;
      for (const [a, b] of L.ground) { const x0 = Math.max(a, q.x), x1 = Math.min(b, end); if (x1 - x0 > 60 && x1 > cam - 100 && x0 < cam + W + 100) slab(x0 - cam, x1 - cam, G, false, 'belt', false, reduced ? 0 : time * 150); }
      for (let k = 0; k < 3; k++) chevron(q.x - cam + 40 + k * 30, G - 66, 16, 0, .25 + .75 * Math.max(0, Math.sin(time * 9 - k * 1.1)));
    }
  }
  /** A conveyor belt hanging on two ropes from the rafters. It goes up while he rides it (Sim.surface). */
  function lift(q, cam, p, time) {
    const y = Sim.surface(q, p), a = q.x0 - cam, b = q.x1 - cam;
    for (const x of [a + 34, b - 34]) { g.strokeStyle = '#2a0714'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, -20); g.lineTo(x, y); g.stroke(); g.strokeStyle = '#e0a63c'; g.lineWidth = 4; g.setLineDash([8, 3]); g.stroke(); g.setLineDash([]); }
    slab(a, b, y, false, 'belt', false, reduced ? 0 : time * 90);
    if (p < q.x0 - 30) for (let k = 0; k < 2; k++) chevron((a + b) / 2, y - 40 - k * 17 - Math.sin(time * 6) * 4, 11, -Math.PI / 2, .35 + .65 * Math.max(0, Math.sin(time * 8 - k * 1.2)));      // up arrows: this one goes up
  }

  /** Wind you can see: curls racing up or down a column, with arrows. Inside it he is pushed that way. */
  function gusts(L, cam, time) {
    for (const q of L.gusts) {
      const a = q.x0 - cam, b = q.x1 - cam, w = b - a, up = q.push < 0; if (b < -60 || a > W + 60) continue;
      const f = g.createLinearGradient(a - 30, 0, b + 30, 0); f.addColorStop(0, 'rgba(190,228,255,0)'); f.addColorStop(.18, 'rgba(190,228,255,.24)'); f.addColorStop(.82, 'rgba(190,228,255,.24)'); f.addColorStop(1, 'rgba(190,228,255,0)'); g.fillStyle = f; g.fillRect(a - 30, 0, w + 60, G);
      const n = Math.max(2, Math.round(w / 62));
      for (let i = 0; i < n * 2; i++) {
        const im = img['effects/gale-' + (1 + (i + Math.floor(time * 8)) % 5)], k = (time * (.75 + rnd(i + 3) * .35) + rnd(i + 30)) % 1, y = up ? G - 10 - k * 380 : 60 + k * 380; if (!im) continue;
        g.globalAlpha = Math.min(1, k * 5, (1 - k) * 5) * .8; g.save(); g.translate(a + (i % n + .5) * w / n, y); g.rotate(up ? -Math.PI / 2 : Math.PI / 2); if (i % 2) g.scale(1, -1); put(im, -62, -38, 124, 75); g.restore(); g.globalAlpha = 1;
      }
      for (let i = 0; i < 3; i++) chevron((a + b) / 2, up ? 330 - i * 62 : 190 + i * 62, 18, up ? -Math.PI / 2 : Math.PI / 2, .35 + .65 * Math.max(0, Math.sin(time * 9 - i * 1.1)));
    }
  }
  const cloud = (i, x, y, w) => { const im = far['effects/drift-' + (5 + ((i % 3) + 3) % 3)]; if (im) { g.save(); g.translate(x, y); g.scale(1, -1); put(im, -w / 2, 0, w, w * .92); g.restore(); } };      // upside down: the bulges hang from the sky
  /** An avalanche rolls down the mountain after him (def.chase with avalanche: true). Only to look at: it stays behind him and pours into the crevasse at chase.to. If he bumps into something it buries him up to the neck. */
  function avalanche(L, cam, p, s, time) {
    const c = L.def.chase, from = c.from * C.BEAT_PX, end = c.to * C.BEAT_PX, k = p - from; if (k < 0) return;
    const want = p - 760 + 640 * Math.min(1, k / 700) + Math.sin(p / 190) * 12 + (s.dead ? Math.min(150, (now - crashAt) * 330) : 0), over = Math.max(0, want - end), front = Math.min(want, end + 6) - cam, calm = Math.max(0, 1 - over / 500); if (front < -60) return;
    const rise = Math.min(1, .45 + k / 1500), top = d => G + 10 - Math.min(330, 46 + d * .95) * rise;
    const deep = g.createLinearGradient(0, G - 260, 0, G); deep.addColorStop(0, '#dfe9fb'); deep.addColorStop(1, '#8dadda'); g.fillStyle = deep; g.beginPath(); g.moveTo(front - 30, G + 12); for (let d = 30; d < front + 260; d += 40) g.lineTo(front - d, top(d * .72)); g.lineTo(-240, G + 12); g.closePath(); g.fill();
    for (let i = 33; i >= 0; i--) {                                      // from the back to the front: heaps of snow tumbling over each other
      const d = 24 + i * 15 + rnd(i) * 20, high = rnd(i + 11) * (i % 3 ? 1 : .2), x = front - d, y = G + 22 - (G + 10 - top(d)) * high + (reduced ? 0 : Math.sin(time * (8 + rnd(i) * 5) + i * 2) * 9 * calm), z = (108 + rnd(i + 21) * 92) * (.7 + .3 * rise), kind = i % 4; if (x + z * .6 < -50) continue;      // out of sight, also when the picture leans
      const im = img[kind === 3 ? 'effects/avalanche-' + (5 + i % 4) : 'effects/drift-' + (5 + i % 3)]; if (im) { g.save(); g.translate(x, y); g.rotate(Math.sin(time * 5 + i) * .16 * calm); put(im, -z / 2, -z * .86, z, z * im.height / im.width); g.restore(); }
    }
    const lead = img['effects/avalanche-' + (7 + Math.floor(time * 6) % 2)]; if (lead) put(lead, front - 206, G + 10 - 196 * (.55 + .45 * rise), 236, 196 * (.55 + .45 * rise));
    for (let i = 0; i < 7; i++) {                                        // clods flying out in front, or down into the crevasse
      const t = (time * (1.5 + rnd(i) * .6) + i / 7) % 1, z = 20 + rnd(i + 4) * 24, im = img['effects/flake-' + (1 + i % 2)], ball = img['effects/dust-' + (2 + i % 4)], x = front - 40 + t * (over ? 60 : 120), y = over ? G - 30 + t * t * 260 : G - 70 - rnd(i + 8) * 90 - Math.sin(t * 3.14) * 46 + t * 70;
      g.globalAlpha = (1 - t) * (over ? calm : 1); put(i % 2 ? ball : im, x, y, z, z); g.globalAlpha = 1;
    }
  }

  /** RUN! A giant snowball comes after him (def.chase). It can never catch him: it is only there to look at, and it ends with a big splash where the ice ends. */
  function chaser(L, cam, p, s, time) {
    const c = L.def.chase; if (!c) return; if (c.avalanche) return avalanche(L, cam, p, s, time); const from = c.from * C.BEAT_PX, edge = L.gaps.find(q => q[0] > from)[0], k = p - from; if (k < 0) return;
    const r = 104, want = p - 520 + 330 * Math.min(1, k / 420) + Math.sin(p / 170) * 10 * Math.min(1, k / 420), over = Math.max(0, want - edge), t = over / C.SPEED, x = want - over * .45, y = G + 6 - r + 620 * t * t; if (t > 1.6) return;
    const d = img['effects/dust-' + (2 + Math.floor(now * 14) % 5)]; if (d && !t) for (let i = 0; i < 3; i++) put(d, x - cam - 150 + i * 62, G - 62 + (i % 2) * 14, 104, 104 * d.height / d.width);
    if (y < H + r) { g.save(); g.translate(x - cam, y); g.rotate(x / r); bold('hazards/snowroll', -r, -r * .923, r * 2, r * 1.846); g.restore(); }
    splash(x - cam, t - .34, 330);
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

  /** An ornament hangs on its string above the roof, the string breaks, it falls and lies there in a puff of snow. A dark spot shows where it will land. */
  /** The finale's platforms: a row of presents, each one whole (never cut off), side by side. */
  function presents(p, cam) {
    const n = Math.max(1, Math.round((p.x1 - p.x0) / 58)), w = (p.x1 - p.x0) / n;
    for (let i = 0; i < n; i++) { const im = img['terrain/fblock-' + (1 + (i + Math.round(p.x0 / 58)) % 3)]; if (im) put(im, p.x0 - cam + i * w - 2, p.y - 8, w + 4, (w + 4) * im.height / im.width); }
  }

  function ornfall(h, x, y, p, time) {
    const k = Sim.fallen(h, p), soon = p - h.x + Sim.LET_GO, since = soon - Sim.FALL;
    if (since < 0 && soon > -260) { const z = Math.min(1, (soon + 260) / 400); g.globalAlpha = .34 * z; g.fillStyle = '#060b2a'; g.beginPath(); g.ellipse(x, h.y0 + 4, 10 + 20 * z, 3 + 4 * z, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (since >= 0) {
      bold('hazards/ornfall', x - h.w / 2, h.y0 + 6 - h.h, h.w, h.h);
      const d = since < 150 && img['effects/dust-' + (1 + Math.floor(since / 150 * 8))]; if (d) put(d, x - 46, h.y0 - 40, 92, 92 * d.height / d.width); return;
    }
    const top = y - h.h + 6;
    if (k === 0) {                                                      // still on its string: it swings a little, and trembles when he is near
      const turn = reduced ? 0 : Math.sin(time * 2.4 + h.x) * .1 + (soon > -190 ? Math.sin(time * 60) * .05 : 0);
      g.strokeStyle = '#e0a63c'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, -20); g.lineTo(x, top + 4); g.stroke();
      g.save(); g.translate(x, top); g.rotate(turn); bold('hazards/ornfall-hang', -h.w * .43, 0, h.w * .86, h.w * 1.1); g.restore(); return;
    }
    bold('hazards/ornfall-fall', x - h.w * .43, top - 22, h.w * .86, h.w * 1.49);
  }

  /** Booby Trap Blitz: an iron hangs on its cord, falls when he comes, and stands where it lands. A dark spot shows where. */
  function iron(h, x, y, p, time) {
    const k = Sim.fallen(h, p), soon = p - h.x + Sim.LET_GO, since = soon - Sim.FALL, im = img['hazards/iron-hang'], w = h.w, tall = im ? w * im.height / im.width : h.h;
    if (since < 0 && soon > -260) { const z = Math.min(1, (soon + 260) / 400); g.globalAlpha = .34 * z; g.fillStyle = '#060b2a'; g.beginPath(); g.ellipse(x, h.y0 + 4, 12 + 22 * z, 3 + 4 * z, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (since >= 0) {
      bold('hazards/iron-hang', x - w / 2, h.y0 + 6 - tall, w, tall);
      const d = since < 150 && img['effects/dust-' + (1 + Math.floor(since / 150 * 8))]; if (d) put(d, x - 50, h.y0 - 44, 100, 100 * d.height / d.width); return;
    }
    if (k === 0) {                                                      // still on its cord: it sways a little, and trembles when he is near
      const top = y + 6 - tall, turn = reduced ? 0 : Math.sin(time * 2.4 + h.x) * .08 + (soon > -190 ? Math.sin(time * 60) * .05 : 0);
      g.strokeStyle = '#2f6b2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - w * .22, -20); g.lineTo(x - w * .22, top + 6); g.stroke();
      g.save(); g.translate(x - w * .22, top); g.rotate(turn); bold('hazards/iron-hang', -w * .28, 0, w, tall); g.restore(); return;
    }
    const f = img['hazards/iron-fall'], fh = f ? w * .9 * f.height / f.width : h.h; bold('hazards/iron-fall', x - w * .45, y + 6 - fh, w * .9, fh);
  }

  /** Rooftop Rescue: a present falls out of the sky with streaks behind it, and lands in a puff of snow. A dark spot shows where. */
  function giftfall(h, x, y, p) {
    const k = Sim.fallen(h, p), soon = p - h.x + Sim.LET_GO, since = soon - Sim.FALL;
    if (since < 0 && soon > -260) { const z = Math.min(1, (soon + 260) / 400); g.globalAlpha = .34 * z; g.fillStyle = '#060b2a'; g.beginPath(); g.ellipse(x, h.y0 + 4, 12 + 22 * z, 3 + 4 * z, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (since >= 0) { bold('hazards/giftfall', x - h.w / 2, h.y0 + 7 - h.h, h.w, h.h); return; }
    if (k > 0) { g.globalAlpha = Math.min(1, k * 6); bold('hazards/giftfall-hang', x - 40, y + 6 - 77, 66, 77); g.globalAlpha = 1; }      // it comes out of the night sky
  }

  /** Ice breaks off high in the clouds, falls, and lies there as a heap with a spike in it. A dark spot shows where it will land. */
  function icefall(h, x, y, p, time, i) {
    const k = Sim.fallen(h, p), soon = p - h.x + Sim.LET_GO, since = soon - Sim.FALL, shiver = k === 0 && soon > -240 && !reduced ? Math.sin(time * 70) * 2.4 : 0;
    const n = since > 0 ? 7 : k > 0 ? 4 + Math.floor(k * 3) : soon > -120 ? 3 : soon > -240 ? 2 : 1, sky = skyAt(x), shelf = img['hazards/shelf-' + n]; if (shelf) bold('hazards/shelf-' + n, x - shelf.width * .31 + shiver, sky - 14, shelf.width * .62, shelf.height * .62);
    cloud(i, x - 46, sky + 34, 130); cloud(i + 1, x + 46, sky + 30, 120); cloud(i + 2, x, sky + 20, 120);
    if (since < 0 && soon > -260) { const z = Math.min(1, (soon + 260) / 400); g.globalAlpha = .4 * z; g.fillStyle = '#060b2a'; g.beginPath(); g.ellipse(x, h.y0 + 4, 14 + 34 * z, 3 + 5 * z, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (k > 0 && k < 1) for (const [ox, up, z, v] of [[-30, 46, 38, 5], [32, 66, 32, -6], [0, 22, 60, 4]]) { g.save(); g.translate(x + ox * (.5 + k * .5), y - up); g.rotate(k * v); bold('hazards/iceball', -z / 2, -z / 2, z, z); g.restore(); }
    if (since < 0) return;
    const grow = Math.min(1, .4 + since / 70); bold('hazards/icefall', x - h.w / 2, h.y0 + 6 - h.h * grow, h.w, h.h * grow);
    const b = since < 200 && img['effects/snowburst-' + (1 + Math.floor(since / 25))]; if (b) put(b, x - 95, h.y0 + 8 - 139, 190, 139);
  }

  function world(L, s, cam, time, opt, beat, p) {
    const here = p;
    const skinAt = x => SCENES[sceneAt(L, x / C.BEAT_PX)].ground;
    if (L.def.water) water(L, cam, time, false);
    for (const f of L.floor) if (f.b - cam > -60 && f.a - cam < W + 60) f.skin === 'houses' ? house(f.a - cam, f.b - cam, G, 0, beat, f.a) : slab(f.a - cam, f.b - cam, G, false, f.skin, false, 0, (f.joined ? 1 : 0) + (f.more ? 2 : 0));
    gusts(L, cam, time);
    if (L.def.belts) conveyors(L, cam, time);
    // Knitted ceiling over the flying section
    if (L.def.cave) slab(-400 - cam, L.length + 3000 - cam, C.CEILING, true, 'cave');       // under the mountain there is a ceiling all the way
    else for (const fly of L.portals.filter(p => p.mode === 'fly')) { const run = L.portals.find(p => p.mode === 'run' && p.x > fly.x); if (!run) continue; const a = fly.x + 200 - cam, b = run.x - 120 - cam; if (b > -60 && a < W + 60) {      // over every flight (Aurora Ascension has three)
      const skin = skinAt(fly.x + 640);
      if (skin === 'stone') for (let i = Math.floor(Math.max(0, -60 - a) / 92); a + i * 92 < Math.min(b, W + 160); i++) cloud(i, a + i * 92, 58 + rnd(i + 2) * 12 + Math.sin(time + i) * 3, 190 + rnd(i) * 50);      // over the mountain it is the storm clouds themselves
      else if (skin !== 'houses' && !L.def.water) slab(a, b, C.CEILING, true, skin);
      else for (let x = a, i = 0; x < b; x += 160, i++) if (x > -170 && x < W + 10) lights(x, 52, x + 160, 52, 10, 5, i * 5, beat, 38);     // over the town and the lake the ceiling is a string of lights
    } }

    for (const p of L.platforms) {
      if (p.x1 < cam - (p.ice || p.floe || p.bridge ? 300 : 40) || p.x0 > cam + W + 40) continue;
      if (p.bridge) { ropeBridge(L, p, cam, here, time); continue; }
      if (p.lift) { lift(p, cam, here, time); continue; }
      if (p.ledge) { slab(p.x0 - cam, p.x1 - cam, p.y, false, L.def.ledge || 'stripe', false, L.def.ledge === 'belt' && !reduced ? time * 90 : 0); continue; }
      if (p.hill) { slab(p.x0 - cam, p.x1 - cam, p.y, false, skinAt(p.x0), true); continue; }
      if (p.floe) { floe(p, cam, here, time); continue; }
      if (p.ice) { if (p.thin) thinIce(p, cam, here); else cracking(p, cam, here, L.def.crumble, L.def.cracks); continue; }
      if (p.plank) { const im = img['terrain/plank'], n = Math.max(1, Math.round((p.x1 - p.x0) / 170)), w = (p.x1 - p.x0) / n; for (let i = 0; i < n; i++) put(im, p.x0 - cam + i * w - 2, p.y - 8, w + 4, 47); continue; }
      if (p.roof) { if (L.def.gifts) presents(p, cam); else if (L.def.islands) slab(p.x0 - cam, p.x1 - cam, p.y, false, 'astrip'); else if (L.def.roofs) rooftop(p, cam, L.def.roofs); else house(p.x0 - cam, p.x1 - cam, p.y, p.roof, beat, p.x0); continue; }
      put(img['terrain/platform-' + p.size], p.x0 - cam, p.y - 9, p.x1 - p.x0, 62);
    }
    if (opt.practice) L.checkpoints.forEach((x, i) => { if (i && x > cam - 60 && x < cam + W + 60) { g.globalAlpha = i <= s.checkpoint ? 1 : .75; put(img['objects/sign'], x - cam - 42, L.signs[i] - 90, 84, 95); g.globalAlpha = 1; } });

    const pulse = 1 + Math.sin(time * Math.PI * 2 * C.BPM / 60) * .05;
    for (const [list, got, pic, size] of [[L.stars, s.stars, 'items/star', 44], [L.gifts, s.gifts, 'items/gift', 60]]) for (let i = 0; i < list.length; i++) {
      const o = list[i]; if (o.x < cam - 60 || got.has(i)) continue; if (o.x > cam + W + 60) break;
      const im = img[pic], w = size * pulse, bob = Math.sin(time * 3 + o.x * .01) * 4;
      if (im) { if (size === 60) { g.globalAlpha = .35; put(img['effects/star-5'], o.x - cam - 62, o.y - 62 + bob, 124, 124); g.globalAlpha = 1; } bold(pic, o.x - cam - w / 2, o.y - w / 2 + bob, w, w * im.height / im.width); }
    }
    if (L.def.arrows) L.speeds.forEach((q, i) => {                      // Sweater Overload: neon arrows on the floor all along a fast stretch
      if (q.k <= 1) return; const end = (L.speeds[i + 1] || { x: L.length }).x;
      for (let x = q.x; x < end - 60; x += 320) {
        const sx = x - cam, im = img['effects/arrows-' + (1 + Math.floor((x - q.x) / 320) % 5)]; if (!im || sx < -120 || sx > W + 120 || L.gaps.some(([a, b]) => x > a - 40 && x < b + 40)) continue;      // not over a hole
        g.globalAlpha = reduced ? .8 : .6 + .4 * Math.abs(Math.sin(time * 6.3)); put(im, sx - 30, G + 4, 60, 60 * im.height / im.width); g.globalAlpha = 1;
      }
    });
    else if (L.def.slick) L.speeds.forEach((q, i) => {                 // Booby Trap Blitz: the floor is iced over all along a fast stretch, and glints
      if (q.k <= 1) return; const end = (L.speeds[i + 1] || { x: L.length }).x, a = Math.max(q.x, cam - 20), b = Math.min(end, cam + W + 20); if (b <= a) return;
      const ice = g.createLinearGradient(0, G - 22, 0, G + 16); ice.addColorStop(0, 'rgba(225,245,255,.62)'); ice.addColorStop(1, 'rgba(150,205,255,0)'); g.fillStyle = ice;
      for (let x = a; x < b; x += 16) if (!L.gaps.some(([u, v]) => x + 16 > u && x < v)) g.fillRect(x - cam, G - 22, 16.5, 38);
      for (let x = Math.ceil(a / 110) * 110; x < b; x += 110) {
        if (L.gaps.some(([u, v]) => x > u - 10 && x < v + 10)) continue; const tw = reduced ? .6 : Math.max(0, Math.sin(time * 5 + x * .37));
        g.globalAlpha = tw; put(img['items/star'], x - cam - 7, G - 20 + (x % 3) * 4, 14, 14); g.globalAlpha = 1;
      }
      if (q.x > cam - 60 && q.x < cam + W + 60) for (let j = 0; j < 3; j++) chevron(q.x - cam - 24 + j * 32, G - 66, 18, 0, .25 + .75 * Math.max(0, Math.sin(time * 9 - j * 1.1)));
    });
    else if (L.def.sled) L.speeds.forEach(q => {                      // Holiday Meltdown: the sledding hill. He gets on his sled there, so only arrows show where it starts
      if (q.k > 1 && q.x > cam - 60 && q.x < cam + W + 60) for (let j = 0; j < 3; j++) chevron(q.x - cam - 24 + j * 32, G - 66, 18, 0, .25 + .75 * Math.max(0, Math.sin(time * 9 - j * 1.1)));
    });
    else if (L.def.flags) L.speeds.forEach(q => {                             // two flags, like the start of a ski run
      const im = img['scenery/flag'], x = q.x - cam; if (!im || x < -260 || x > W + 260) return;
      for (const [ox, h] of [[-96, 150], [44, 172]]) { g.save(); g.translate(x + ox, G + 10); g.transform(1, reduced ? 0 : Math.sin(time * 7 + ox) * .05, 0, 1, 0, 0); put(im, 0, -h, h * im.width / im.height, h); g.restore(); }
      if (q.k > 1) for (let i = 0; i < 3; i++) chevron(x - 24 + i * 32, G - 66, 18, 0, .25 + .75 * Math.max(0, Math.sin(time * 9 - i * 1.1)));
    });
    else if (!L.def.belts) L.speeds.forEach(q => {                       // candy arches that change your speed
      const im = img['objects/arch-' + (q.k > 1 ? 'fast' : 'slow')]; if (!im || q.x < cam - 220 || q.x > cam + W + 220) return;
      const h = q.k > 1 ? 262 : 220, w = h * im.width / im.height; put(im, q.x - cam - w / 2, G + 9 - h, w, h);
      if (q.k > 1) for (let i = 0; i < 3; i++) chevron(q.x - cam - 34 + i * 30, G - 92, 17, 0, .25 + .75 * Math.max(0, Math.sin(time * 9 - i * 1.1)));
    });
    L.pads.forEach((q, i) => {
      const x = q.x - cam; if (x < -80 || x > W + 80) return;
      const t = now - (padHit[i] ?? -9), sq = 1 - .5 * Math.exp(-t * 7) * Math.cos(t * 26) + Math.sin(time * Math.PI * 4 + i) * .03, w = 66 * (1.5 - sq * .5), h = 58 * sq;
      if (L.def.springs) bold('objects/spring-' + (t < .06 ? 1 : t < .5 ? 3 : 2), x - 42, q.y + 4 - 84, 84, 84);      // a spring: squashed for a moment, then it shoots up
      else bold((L.def.pads || 'objects/gumdrop-') + q.c, x - w / 2, q.y + 5 - h, w, h);
      if (t > .6) for (let k = 0; k < 2; k++) chevron(x, q.y - 76 - k * 17 - Math.sin(time * 6) * 4, 11, -Math.PI / 2, .35 + .65 * Math.max(0, Math.sin(time * 8 - k * 1.2)));
    });
    for (const [i, h] of L.hazards.entries()) {
      if (h.x < cam - 160) continue; if (h.x > cam + W + 160) break;
      const y = Sim.hazardY(h, p) + (h.on ? sunk(h.on, p) : 0), x = h.x - cam; if (y > H + 120) continue;
      if (h.t === 'tall') { g.save(); g.translate(x, y + h.dir * 8); g.scale(1, h.dir); if (h.pic) { g.scale(1, -1); bold('hazards/' + h.pic, -h.w / 2, -16, h.w, h.h + 18); } else bold('hazards/spike-tall', -h.w / 2, -h.h - 8, h.w, h.h + 8); g.restore(); }
      else if (h.t === 'icefall') icefall(h, x, y, p, time, i);
      else if (h.t === 'ornfall') ornfall(h, x, y, p, time);
      else if (h.t === 'iron') iron(h, x, y, p, time);
      else if (h.drop) icicle(h, x, y, p, time);
      else if (h.t === 'tower') bold('hazards/ice-tower', x - h.w / 2, G + 8 - h.h, h.w, h.h);
      else if (h.t === 'hail') { bold('hazards/ice-shelf', x - h.w / 2, h.y, h.w, h.h + 2); cloud(i, x - h.w * .34, 26 + h.h * .16, h.w * .8); cloud(i + 1, x + h.w * .34, 22 + h.h * .16, h.w * .8); cloud(i + 2, x, 18 + h.h * .12, h.w * .8); }
      else if (h.t === 'ice-spikes') { const k = Math.max(0, Math.min(.999, (p - h.x + 5.2 * C.BEAT_PX) / (2.6 * C.BEAT_PX))), n = 'hazards/ice-spikes-' + (1 + Math.floor(k * 5)), im = img[n]; if (im) bold(n, x - im.width / 4, y + 7 - im.height / 2, im.width / 2, im.height / 2); }
      else if (h.t === 'stalagmite') bold('hazards/stalagmite', x - h.w / 2, G + 8 - h.h, h.w, h.h);
      else if (h.t === 'stack') bold(h.pic, x - h.art.width / 4, G + 10 - h.art.height / 2, h.art.width / 2, h.art.height / 2);
      else if (h.t === 'berg') bold('hazards/berg', x - h.w / 2, y - h.h, h.w, h.h);
      else if (h.t === 'skyfloe') bold('hazards/skyfloe', x - h.w / 2, y - 6, h.w, h.h + 4);
      else if (h.t === 'lolly') bold(h.pink ? 'hazards/lolly-pink' : 'hazards/lolly', x - h.w / 2, G + 8 - h.h, h.w, h.h + 2);
      else if (h.t === 'clock') bold('hazards/clock', x - h.w / 2, G + 8 - h.h, h.w, h.h + 2);
      else if (h.t === 'pine') { const im = img[h.pic]; if (im) { const w = h.h * im.width / im.height; bold(h.pic, x - w / 2, G + 8 - h.h, w, h.h + 2); } }
      else if (h.up) {                                                  // ornament on its string, swaying a little
        const top = y - h.h + 6; g.save(); g.translate(x, 0); g.rotate(Math.sin(time * 1.6 + h.x) * .012);
        g.strokeStyle = '#2a0714'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -20); g.lineTo(0, top); g.stroke(); g.strokeStyle = '#f2bd45'; g.lineWidth = 3; g.setLineDash([7, 3]); g.stroke(); g.setLineDash([]);
        bold(h.pic, -h.w / 2, y - h.h, h.w, h.h); g.restore();
      }
      else if (h.t === 'bshelf' || h.t === 'ladder' || h.t === 'xtree') {      // the bookshelf (ladder, Christmas tree) tips over in front of him; by the time he gets there it is a heap on the floor, and the heap is its box
        const n = h.t === 'bshelf' ? 9 : 6, d = (p - h.x) / C.BEAT_PX, f = reduced || d > -1.5 ? n : d < -3.5 ? 1 : 2 + Math.floor((d + 3.5) / 2 * (n - 2));
        bold('hazards/' + h.t + '-' + f, x - h.w / 2, y - h.h + 6, h.w, h.h);
      }
      else if (h.t === 'vwire') {                                       // the broken wire spits sparks
        bold('hazards/vwire', x - h.w / 2, y - h.h + 6, h.w, h.h);
        const sp = img['effects/vspark-' + (1 + (Math.floor(time * 14) + i) % 8)]; if (sp && !reduced) { g.globalAlpha = .6 + .4 * Math.abs(Math.sin(time * 23)); put(sp, x - 34, y - h.h - 22, 68, 45); g.globalAlpha = 1; }
      }
      else if (h.t === 'press' || h.t === 'hammer') {                 // they pound away on the beat; when he gets there the press is shut and the hammer lies on the floor
        const d = (p - h.x) / C.BEAT_PX, f = reduced || (d > -1.5 && d < .6) ? 5 : 1 + (Math.floor(beat * 8) % 8 + 8) % 8;
        if (h.t === 'press') bold('hazards/press-' + f, x - h.w / 2, y - h.h + 6, h.w, h.h); else bold('hazards/hammer-' + f, x - 103, y - h.h + 4, h.w, h.h);      // 103: where the hammer's stand is in its picture
      }
      else if (h.t === 'column') {                                     // metal blocks piled up with spikes at the end: from the floor up, or from the ceiling down
        const up = h.dir > 0, body = h.h - 24, bh = 64, from = up ? y - body : y;
        g.save(); g.beginPath(); g.rect(x - 70, from, 140, body); g.clip();
        const [block, cap] = L.def.column || ['hazards/block', 'hazards/spikes'];      // gingerbread: cookie blocks with cookie spikes
        for (let k = 0; k * bh < body + bh; k++) bold(block, x - 37, up ? y - body + k * bh - 4 : y + body - (k + 1) * bh + 4, 74, bh);
        g.restore();
        if (up) bold(cap, x - 44, y - h.h - 2, 88, 34 + (L.def.column ? 8 : 0));
        else if (L.def.column) { g.save(); g.translate(0, 2 * (y + body + 13)); g.scale(1, -1); bold(cap, x - 44, y + body - 8, 88, 42); g.restore(); }      // the same spikes upside down
        else bold('hazards/spikes-down', x - 44, y + body - 8, 88, 36);
      }
      else if (h.t === 'sdish') { const k = reduced ? 1 : 1 + Math.floor(beat) % 2, im = img['hazards/sdish-' + k], f = h.w / 150; if (im) bold('hazards/sdish-' + k, x - h.w / 2, y + 6 - im.height * f, im.width * f, im.height * f); }      // the dish sends out its signal on every other beat
      else if (h.t === 'sfan') bold('hazards/sfan-' + (reduced ? 1 : 1 + Math.floor(time * 14) % 3), x - h.w / 2, y - h.h + 6, h.w, h.h);      // the fan spins
      else if (h.t === 'spress') { const d = (p - h.x) / C.BEAT_PX, f = reduced || (d > -1.5 && d < .6) ? 3 : 1 + (Math.floor(beat * 2) % 4 + 4) % 4; bold('hazards/spress-' + f, x - h.w / 2, y - h.h + 6, h.w, h.h); }      // pounds to the music; shut when he gets there
      else if (h.t === 'giftfall') giftfall(h, x, y, p);
      else if (h.t === 'nbones') {                                     // a heap of bones that builds itself into a fence as he comes, and falls apart again behind him (the rules see the whole fence)
        const d = (p - h.x) / C.BEAT_PX, f = reduced ? 1 : d < -4 ? 4 : d < -3 ? 3 : d < -2.2 ? 2 : d < .9 ? 1 : d < 1.7 ? 3 : 4;
        bold('hazards/nbones-' + f, x - h.w / 2, y - h.h + 6, h.w, h.h);
      }
      else if (h.t === 'cslamp') bold('hazards/cslamp-' + (reduced ? 1 : 1 + Math.floor(time * 6) % 4), x - h.w / 2, y - h.h + 6, h.w, h.h);      // the leg lamp wobbles
      else if (h.t === 'fiice' || h.t === 'fiburn') bold('hazards/' + h.t + '-' + (reduced ? 1 : 1 + Math.floor(time * 8) % 4), x - h.w / 2, y - h.h + 6, h.w, h.h);      // a spiky roller turning on the spot
      else if (h.t === 'fiheat') bold('hazards/fiheat-' + (reduced ? 3 : [1, 2, 3, 4, 5, 4, 3, 2][Math.floor(time * 6) % 8]), x - h.w / 2, y - h.h + 6, h.w, h.h);      // the heat panel glows hotter and cooler
      else if (h.t === 'cghost') bold('hazards/cghost-' + (reduced ? 1 : 1 + Math.floor(time * 3) % 2), x - h.w / 2, y - h.h + 6 - (reduced ? 0 : Math.sin(time * 4) * 3), h.w, h.h);      // a ghost hovering
      else if (h.t === 'gtv') bold('hazards/gtv-' + (reduced ? 1 : 1 + Math.floor(time * 8) % 6), x - h.w / 2, y - h.h + 6, h.w, h.h);      // the television flickers
      else if (h.t === 'gsplash') bold('hazards/gsplash-' + (reduced ? 3 : 1 + Math.floor(time * 6) % 3), x - h.w / 2, y - h.h + 6, h.w, h.h);      // water splashing up
      else if (h.t === 'jcarousel') bold('hazards/jcarousel-' + (reduced ? 1 : 1 + Math.floor(time * 5) % 4), x - h.w / 2, y - h.h + 6, h.w, h.h);      // the toy display turns
      else if (h.t === 'zap') bold('hazards/zap-' + (reduced ? 2 : 1 + Math.floor(time * 14) % 3), x - h.w / 2, y - h.h + 6, h.w, h.h);      // the lightning flickers
      else if (h.t === 'cgate') {                                      // the crystal grows out of the snow as he comes, and sinks back once he is over it (only drawn: the rules see it full size)
        const d = (p - h.x) / C.BEAT_PX, f = reduced ? 6 : d < -4 ? 1 : d < -1.5 ? 1 + Math.floor((d + 4) / 2.5 * 5) : d < .8 ? 6 : d < 1.6 ? 7 : 8;
        bold('hazards/cgate-' + f, x - h.w / 2, y - h.h + 6, h.w, h.h);
      }
      else if (h.r) { g.save(); g.translate(x, y - h.h / 2); g.rotate(time * h.spin); bold('hazards/' + (h.pic || h.t), -h.w / 2, -h.h / 2, h.w, h.h); g.restore(); }
      else bold('hazards/' + h.t, x - h.w / 2, y - h.h + 6, h.w, h.h);
      if (/^chim/.test(h.t) && !reduced) for (let j = 0; j < 2; j++) {    // smoke from the chimney, rising and growing
        const k = (time * .45 + j * .5 + h.x * .0007) % 1, im = img['effects/smoke-' + (1 + Math.floor(k * 8))], z = 46 + 40 * k;
        if (im) { g.globalAlpha = .7 * (1 - k * k); put(im, x - z * .35 + k * 24, y - h.h - z * .8 - k * 46, z, z); g.globalAlpha = 1; }
      }
    }
    for (let i = 0; i < L.enemies.length; i++) if (Math.abs(L.enemies[i].x - cam - W / 2) < W / 2 + 700) enemy(L, i, s, p, cam, time);
    for (const p of L.portals) if (p.x > cam - 200 && p.x < cam + W + 200) {
      if (L.def.portal) { const n = L.def.portals || 8, im = img[L.def.portal + (1 + Math.floor(time * (n > 2 ? 9 : 4)) % n)], z = (n > 2 ? 200 : 170) * (1 + Math.sin(time * 4) * .02), k = n > 2 ? 1.115 : im ? im.height / im.width : 1; if (im) put(im, p.x - cam - z / 2 + 20, p.base + (n > 2 ? -8 : 8) - z * k, z, z * k); continue; }      // Aurora Ascension: a turning ring of northern lights. Rooftop Rescue: a magic fireplace (portals: 2 drawings)
      const im = img['objects/portal-' + p.mode], k = 1 + Math.sin(time * 4) * .015, w = 262 * k, h = 256 * k;
      put(im, p.x - cam - w / 2 + 20, p.base + 8 - h, w, h);
    }
    const f = img[L.def.finish || 'objects/finish']; if (f && L.length < cam + W + 400) { const w = 330; put(f, L.length - cam - w / 2 + 40, G + 10 - w * f.height / f.width, w, w * f.height / f.width); }
    if (L.def.sleigh) {                                                 // Santa's sleigh: ahead of him over the last beats, slower than he runs, so he catches it at the finish
      const im = img['objects/santa'], d = Math.max(0, (L.length - p) / C.BEAT_PX), sx = L.length + 150 - d * .55 * C.BEAT_PX - cam, sy = G - 268 - Math.min(d, 14) * 6 + (reduced ? 0 : Math.sin(time * 2.2) * 7);
      if (im && d < 18 && sx < W + 420) { const w = 400, h = w * im.height / im.width; put(im, sx - w / 2, sy, w, h); const t = img['effects/trail']; if (t && !reduced) { g.globalAlpha = .7; put(t, sx - w / 2 - 130, sy + h * .3, 160, 60); g.globalAlpha = 1; } }
    }
  }

  /** The player, as whichever reindeer was picked. */
  function reindeer(s, px, time) {
    const beat = s.x / C.BEAT_PX, pic = n => img[hero.dir + n];
    if (s.dead) {
      const t = now - crashAt, last = hero.count.crash, step = 1 + Math.floor(t * 12), spin = hero.dizzy;
      const n = 'crash-' + (spin && t >= .5 ? spin[Math.floor(t * 5) % 2] : Math.min(spin ? 6 : last, step)), im = pic(n); if (!im) return;
      const hop = t < .5 ? Math.sin(t / .5 * Math.PI) * 70 : 0, wet = s.L.def.water && s.y > G + 20, floor = wet ? G + 22 + Math.sin(time * 3) * 2 : s.y > G + 20 ? G + 26 : s.mode === 'fly' ? Math.min(G, s.y + t * t * 900) : s.y, w = im.width / 2 - PAD, h = im.height / 2 - PAD;
      if (wet) for (let i = 0; i < 2; i++) { const k = (t * .8 + i * .5) % 1, r = img['effects/ripple-' + (1 + Math.floor(k * 7))], z = 150 + k * 90; if (r) put(r, px - z / 2, G + 34 - z * .255, z, z * .51); }      // he bobs in the lake, with his head above the water
      bold(hero.dir + n, px - 5 - w / 2, floor + 2 - h - hop, w, h);
      if (!spin && t > .5) for (let i = 0; i < 4; i++) {                // stars going round and round
        const a = time * 4.5 + i * Math.PI / 2, z = 15 + Math.sin(a) * 4; put(img['items/star'], px + hero.head + Math.cos(a) * 34 - z / 2, floor - hero.tall + Math.sin(a) * 9 - z / 2, z, z);
      }
      return;
    }
    if (s.won) { const n = 'victory-' + (1 + Math.floor(time * 7) % hero.count.victory), im = pic(n), w = im && im.width / 2 - PAD, h = im && im.height / 2 - PAD; if (im) bold(hero.dir + n, px + 1 - w / 2, G + 8 - h, w, h); return; }
    let n, tilt = 0, lift = 0; const flying = s.mode === 'fly', sled = s.L.def.sled, riding = sled && !flying && beat > sled.from && beat < sled.to, pick = list => list[Math.floor(time * 8) % list.length];
    if (flying) { const f = hero.fly; n = 'fly-' + pick(s.v < -190 ? f.climb : s.v < -90 ? f.up : s.v > 150 ? f.down : f.level); tilt = s.v / 900; }
    else if (riding && s.grounded) { n = 'gallop-' + (1 + Math.floor(hero.leap * hero.count.gallop) % hero.count.gallop); lift = 12; }      // on the sled he holds still, stretched out
    else if (s.grounded) {                                              // the body rocks along with the stride: nose up before the leap, down after it
      const k = beat * 1.02 % 1, a = (k - hero.leap) * Math.PI * 2; n = 'gallop-' + (1 + Math.floor(k * hero.count.gallop)); if (!reduced) { lift = 2.2 * (1 + Math.cos(a)); tilt = .032 * Math.sin(a); }
    }
    else { n = hero.air.find(([v]) => s.v < v)[1]; tilt = Math.max(-.2, Math.min(.16, s.v / 3600)); }
    const im = pic(n); if (!im) { g.fillStyle = '#b51d30'; g.fillRect(px - 25, s.y - 80, 50, 80); return; }
    if (flying || ((s.speed > 1 || s.skill === 'speedy') && s.mode === 'run')) { const t = img['effects/trail']; if (t) { g.globalAlpha = .85; g.save(); g.translate(px - 34, s.y - 44); g.rotate(tilt * .6 + .28); put(t, -104, -26 + Math.sin(time * 20) * 2, 118, 60); g.restore(); g.globalAlpha = 1; } }
    let under = null; for (const [a, b] of s.L.ground) if (s.x >= a && s.x <= b) under = G;
    for (const p of s.L.platforms) { const y = Sim.surface(p, s.x); if (s.x >= p.x0 && s.x <= p.x1 && s.y <= y + 4 && (under === null || y < under)) under = y; }
    if (s.mode === 'run' && under !== null) { g.globalAlpha = .22; g.fillStyle = '#0b1638'; g.beginPath(); g.ellipse(px + 4, under + 3, 46 * Math.max(.4, 1 - (under - s.y) / 260), 7, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    const turn = (now - twirlAt) / .42; if (turn < 1 && !s.grounded && !reduced) tilt += Math.PI * 2 * turn * (2 - turn);        // Dancer: once all the way round
    if (s.rise && s.v < 0 && s.since > Sim.SKILL.HOLD && now - puff > .035) { puff = now; spark({ im: 'items/star', x: s.x - 14 + rnd(now * 60) * 28, y: s.y - 8, vy: 150, vx: 60, size: 17, life: .4, vr: 5 }); }      // Prancer: sparks while holding lifts him
    const spray = riding && s.grounded && !reduced && img['effects/vspray-' + (2 + Math.floor(time * 12) % 4)];      // snow flying up behind the sled
    if (spray) { g.save(); g.translate(px - 64, s.y + 6); g.scale(-1, 1); put(spray, -10, -52, 110, 55); g.restore(); }
    const blink = s.x < s.safe && !reduced && Math.sin(time * 38) > .2;
    g.save(); g.translate(px, s.y - 48 - lift); g.rotate(tilt); if (blink) g.globalAlpha = .45; bold(hero.dir + n, -82, -62, 165, 125); g.globalAlpha = 1;
    if (riding) { const sl = img[sled.pic || 'objects/vsled']; if (sl) { const h = 148 * sl.height / sl.width; g.save(); g.scale(-1, 1); put(sl, -74, 14 + lift + 53 - h, 148, h); g.restore(); } }      // Holiday Meltdown: he rides a sled down the hill (sled.pic: another sled, drawn at its own shape)
    if (s.luck) {                                                       // the lucky nose glows for as long as it still works
      const x = flying ? 63.5 : 50, y = flying ? -11 : -15.5, r = 30 + Math.sin(time * 5) * 5, glow = g.createRadialGradient(x, y, 2, x, y, r);
      glow.addColorStop(0, 'rgba(255,214,170,1)'); glow.addColorStop(.16, 'rgba(255,60,34,.95)'); glow.addColorStop(.42, 'rgba(255,30,18,.62)'); glow.addColorStop(1, 'rgba(255,24,14,0)'); g.fillStyle = glow; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    g.restore();
  }

  function particles(cam, dt, s) {
    for (const p of parts) {
      if (p.to) { const k = Math.min(1, dt / Math.max(dt, p.life - p.t)); p.x += (s.x + 10 - p.x) * k; p.y += (s.y - 45 - p.y) * k; }       // flies to the reindeer, wherever he has got to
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
      const blow = mix.blizzard || 0, x = (((f.x * W * 1.3 - cam * .25 * f.s - (blow > 0 ? time * 300 * f.s : 0) + Math.sin(time + f.d * 6) * 14) % (W + 20)) + W + 20) % (W + 20) - 10, y = (f.y * H + time * (blow > 0 ? 130 : 46) * f.s) % H;
      g.globalAlpha = .35 + f.s * .35; g.beginPath(); g.arc(x, y, 1.3 + f.s * 1.3, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  }

  function hint(L, s, tip) {
    if (s.dead || s.won) return;
    const b = s.x / C.BEAT_PX, h = L.def.hints.find(q => b >= q.from && b < q.to), own = tip && b > .4 && b < 5.4 ? { from: .4, to: 5.4, text: tip } : null;
    // Levels that take off at once need their own sign then: the reindeer's skill goes underneath it, not away
    if (h) sign(h, b, 118);
    if (own) sign(own, b, h ? 182 : 118);
  }

  function sign(h, b, y) {
    const a = Math.min(1, (b - h.from) * 1.5, (h.to - b) * 1.5);
    g.globalAlpha = Math.max(0, a); g.font = '800 27px "Arial Rounded MT Bold", ui-rounded, "Trebuchet MS", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(h.text).width + 56, x = W / 2;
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
    if (L.def.chase && !reduced && !s.dead) { const k = s.x / C.BEAT_PX; if (k > L.def.chase.from && k < L.def.chase.to) g.translate(0, Math.sin(time * 46) * 1.3); }      // the ground trembles
    if (shake > 0) { shake -= dt * 3; g.translate(Math.sin(time * 90) * 7 * shake, Math.cos(time * 70) * 5 * shake); }
    const beat = x / C.BEAT_PX, slope = tilted = lean(L, beat); background(L, cam, time, dt, beat, slope);
    g.save(); turn(slope); world(L, s, cam, time, opt, beat, x); chaser(L, cam, x, s, time); reindeer(s, px, time); if (L.def.water) water(L, cam, time, true); particles(cam, dt, s); rush(s, cam); if (opt.debug) debug(L, s, cam, fps); g.restore(); snow(cam, time); if (opt.hints) hint(L, s, opt.tip);
  }
  /*
   * The little stage on the character screen: the real game, on a short course made to show off one skill.
   * [beat, how long the screen is held in beats] = the taps. Runs round and round.
   */
  const SHOW = {
    lucky:  { beats: 13, taps: [], events: [{ b: 6.5, t: 'spike-double' }], stars: [[9, 60], [9.6, 60], [10.2, 60]] },
    speedy: { beats: 14, taps: [[4.9, .1], [8.4, .1]], events: [{ b: 5.6, t: 'spike-medium' }, { b: 9.1, t: 'spike-medium' }], stars: [[5, 125], [5.6, 165], [6.2, 125], [8.5, 125], [9.1, 165], [9.7, 125]] },
    spring: { beats: 14, taps: [[4, .1], [7.6, 1]], events: [], stars: [[4.65, 160], [8.2, 180], [8.45, 222], [8.7, 180]] },
    twirl:  { beats: 14, taps: [[4.8, .1], [5.75, .1]], events: [{ t: 'gap', b: 5.1, w: 2 }], stars: [[5.4, 160], [6.1, 190], [6.5, 190], [6.9, 160]] },
    magnet: { beats: 14, taps: [], events: [], stars: [[5, 140], [5.5, 165], [6, 140], [7.5, 150], [8, 170], [8.5, 150]] },
  };
  let stage = null;
  /** What the stage needs on top of the shared pictures. */
  const needDemo = id => Promise.all([need(null, id), ...['terrain/ground-left', 'terrain/ground-mid', 'terrain/ground-right', 'backgrounds/forest'].map(picture)]);
  function demo(canvas, id, dt) {
    const h = HEROES[id], show = SHOW[h.skill], old = [cv, g, W, scale, hero]; if (!img['terrain/ground-mid'] || !img[h.dir + 'gallop-30']) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * ratio), tall = Math.round(canvas.clientHeight * ratio); if (!w || !tall) return;
    if (canvas.width !== w || canvas.height !== tall) { canvas.width = w; canvas.height = tall; }
    if (!stage || stage.id !== id) { const L = Sim.build({ beats: show.beats + 12, checkpoints: [0], scenes: [{ b: 0, name: 'forest' }], hints: [], events: [...show.events, ...show.stars.map(([b, h]) => ({ t: 'star', b, h }))] }); stage = { id, L, s: null, acc: 0, time: stage ? stage.time : 0, tap: 0 }; }
    const q = stage; q.time += dt; q.acc += dt * (h.skill === 'speedy' ? Sim.SKILL.ZIP : 1);
    cv = canvas; g = canvas.getContext('2d', { alpha: false }); now = q.time; hero = h;
    const VIEW = 330; scale = tall / VIEW; W = w / scale;                  // shows the lowest part of the world, where everything happens
    if (!q.s || q.s.x > show.beats * C.BEAT_PX) { q.s = Sim.create(q.L, h.skill); q.s.x = 2.4 * C.BEAT_PX; q.acc = 0; parts = []; twirlAt = luckyAt = -9; puff = 0; ready(q.L, id); }
    const s = q.s;
    while (q.acc >= C.STEP) { q.acc -= C.STEP; const b = s.x / C.BEAT_PX, back = b - C.SPEED * C.STEP / C.BEAT_PX, on = show.taps.find(([t, len]) => b >= t && b < t + len); if (on) q.tap = q.time; for (const ev of Sim.step(s, { held: !!on, pressed: !!on && back < on[0] })) happened(ev, s); }
    const x = s.x + q.acc * C.SPEED, px = W * .3, cam = x - px; tilted = 0;
    g.setTransform(scale, 0, 0, scale, 0, 0); const sky = g.createLinearGradient(0, 0, 0, VIEW); sky.addColorStop(0, '#16265f'); sky.addColorStop(1, '#4b4f9a'); g.fillStyle = sky; g.fillRect(0, 0, W, VIEW);
    if (shake > 0) shake = 0;
    g.save(); g.translate(0, VIEW - 478);
    if (far.forest) strip(far.forest, .35, cam, G - 190, 220);
    world(q.L, s, cam, q.time, {}, x / C.BEAT_PX, x); reindeer(s, px, q.time); particles(cam, dt, s); snow(cam, q.time); g.restore();
    [cv, g, W, scale, hero] = old; return { tap: q.time - q.tap < .12 };
  }

  window.View = { HEROES, need, ready, init, resize, frame, happened, needDemo, demo, newDemo() { stage = null; }, clear() { parts = []; shake = 0; foe = -1; padHit = {}; twirlAt = luckyAt = -9; puff = 0; }, get fps() { return fps; } };
})();
