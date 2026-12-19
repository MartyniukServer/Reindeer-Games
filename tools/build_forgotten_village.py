"""
Pictures for The Forgotten Village (Christmas Movie Collection, Klaus): the gloomy village by the fjord and the mountain village with
the workshop, knitted houses, mailboxes, letters, lanterns, handmade toys, sleds, rolling logs; Jesper the postman racing with his bag,
Klaus throwing presents, the villager with the basket of snowballs, the grump with the shovel, a fox, a rabbit, bluebirds, a wind-up
toy soldier and letters flying on the wind. The picked reindeer plays.

    python tools/build_forgotten_village.py --out assets/game

Reads assets/source/2026-12-18-batch12 (klaus-1 to klaus-8). Names start with 'k'.
Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image
import build_game_art as art
import build_frostbite_caverns as ice
import build_thin_ice as lake
import build_workshop_mayhem as shop
import build_rooftop_rescue as roof

SHEETS = os.path.join(art.SRC, '2026-12-18-batch12')
DUSK, FJORD, VILLAGE, HOUSES, LAND, LOGS, CAST, FX = ('klaus-1-village-dusk', 'klaus-2-fjord-sunset', 'klaus-3-village-sheet', 'klaus-4-houses-mailboxes-props',
                                                     'klaus-5-platforms', 'klaus-6-logs-sleds-icicles-bridges', 'klaus-7-characters', 'klaus-8-letters-lanterns-fx')
ice.SHEETS = shop.SHEETS = roof.SHEETS = SHEETS
piece, sheet = ice.piece, ice.sheet


def panel(out, src, a, b):
    """Columns a to b of a painting, followed by themselves mirrored: both joins are mirror lines, so it repeats without a seam."""
    p = np.asarray(Image.open(os.path.join(SHEETS, src + '.png')).convert('RGB'))[:, a:b]
    two = np.concatenate([p[:, ::-1], p], 1); im = art.resize(Image.fromarray(np.ascontiguousarray(two)), h=640); art.save(im, 'backgrounds/' + out, 78); print('  ', out, im.size)


def canvas(out, im, size, at):
    c = Image.new('RGBA', size); c.alpha_composite(im, (round(at[0] - im.width / 2), round(at[1] - im.height / 2))); art.save(c, out); print('  ', out, im.size)


def whole(src, region, w=None, h=None):
    """Everything in the box, also the parts that do not touch (the snow around a house)."""
    rgb = np.pad(sheet(src, region), ((6, 6), (6, 6), (0, 0))); im = Image.fromarray(ice.cut.matte_black(rgb, floor=12, guard=1)); im = im.crop(im.getbbox())
    return art.resize(im, w=w, h=h)


def middle(a):
    solid = a[..., 3] > 60; ys, xs = np.nonzero(solid); return (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2


def main():
    print('backdrops')
    panel('klaus-1', DUSK, 345, 1672)       # the mountain village at dusk with the workshop, cut just past the big mailbox so it is not doubled
    panel('klaus-2', FJORD, 400, 1672)      # the village by the fjord, cut just past the lantern
    print('scenery')
    for name, src, region, h in [('khouse-1', HOUSES, (11, 62, 359, 398), 150), ('khouse-2', HOUSES, (368, 27, 737, 398), 170), ('khouse-3', HOUSES, (747, 28, 1121, 399), 160),
                                 ('kworkshop', HOUSES, (1125, 1, 1764, 398), 180), ('klamppost', HOUSES, (1130, 417, 1304, 652), 150), ('kbanner', HOUSES, (1583, 405, 1771, 656), 150),
                                 ('ksleigh', HOUSES, (6, 681, 345, 850), 80), ('kcabin', VILLAGE, (8, 2, 253, 204), 130), ('kcabin2', VILLAGE, (255, 2, 467, 204), 130),
                                 ('kmill', VILLAGE, (904, 2, 1090, 202), 140), ('kbell', VILLAGE, (1091, 6, 1203, 202), 150), ('ktrees', VILLAGE, (1207, 8, 1444, 200), 140),
                                 ('ktrain', VILLAGE, (1247, 213, 1396, 297), 50), ('kscaffold', LAND, (11, 199, 355, 361), 90),
                                 ('kcart', LAND, (754, 877, 893, 1001), 70), ('klogpile', LAND, (916, 890, 1046, 992), 60),]:
        im = whole(src, region, h=h); art.save(im, 'scenery/' + name); print('  ', name, im.size)
    print('ground')
    lake.skin('kred', VILLAGE, ((3, 316, 33, 399), (33, 316, 246, 399), (246, 316, 276, 399)), 1.0, quiet=.5)          # red knit with snowflakes under the snow: the village
    lake.skin('kwood', LAND, ((21, 43, 56, 156), (56, 43, 435, 156), (435, 43, 470, 156)), 1.0, quiet=.5)             # a wooden scaffold with snow: the harbour and the workshop
    lake.skin('krock', LAND, ((332, 366, 362, 506), (362, 366, 592, 506), (592, 366, 622, 506)), 1.0, quiet=.5)       # grey stones with snow: the forest and the mountain
    lake.skin('kroof', LAND, ((408, 725, 438, 858), (438, 725, 670, 858), (670, 725, 700, 858)), 1.0, quiet=.5)       # blue knitted roof tiles (roofs)
    roof.GROUND = LAND; roof.floating('kledge', ((1058, 907, 1085, 982), (1085, 907, 1207, 982), (1207, 907, 1234, 982)), 48)    # a log with snow
    print('portal: a swirl of snow, turning')
    swirl = ice.get(FX, (817, 493, 1097, 663)); swirl = art.resize(swirl, w=236)
    sq = Image.new('RGBA', (250, 250)); sq.alpha_composite(swirl, ((250 - swirl.width) // 2, (250 - swirl.height) // 2))
    for i in range(3): canvas(f'effects/kportal-{i + 1}', sq.rotate(-120 * i, resample=Image.BICUBIC), (260, 290), (130, 150))
    print('flying gates: grey stones with icicles')
    blk = ice.get(LAND, (1230, 420, 1346, 498)).resize((148, 130), Image.LANCZOS); art.save(blk, 'hazards/kblock'); print('   kblock', blk.size)     # one piece of stone wall, stretched: tiles left dark seams
    cap = art.resize(ice.get(LOGS, (1006, 445, 1213, 553)).transpose(Image.FLIP_TOP_BOTTOM), w=176); art.save(cap, 'hazards/kcap'); print('   kcap', cap.size)   # icicles: they point down where the gate hangs
    print('dangers')
    for name, src, box, w in [('kmail-1', HOUSES, (26, 425, 187, 661), 62), ('kmail-2', HOUSES, (211, 427, 363, 661), 60), ('kmail-3', HOUSES, (382, 426, 540, 661), 62),
                              ('ksack', HOUSES, (540, 428, 761, 660), 84), ('kcrate', HOUSES, (778, 489, 932, 654), 80), ('kgifts', HOUSES, (955, 457, 1114, 656), 70),
                              ('klantern', HOUSES, (1465, 448, 1576, 632), 52), ('khorse', HOUSES, (1141, 673, 1338, 851), 104), ('kdrum', HOUSES, (1355, 731, 1484, 845), 72),
                              ('kblocks', HOUSES, (1498, 681, 1608, 851), 58), ('kbear', HOUSES, (1622, 679, 1761, 851), 74), ('khollow', LAND, (1376, 882, 1526, 994), 92),
                              ('ksnow', FX, (758, 413, 819, 471), 60), ('kgift', CAST, (1098, 187, 1157, 242), 60), ('klamp', HOUSES, (1328, 448, 1447, 627), 84)]:
        piece('hazards/' + name, src, box, w=w)
    piece('objects/ksled', LOGS, (33, 196, 330, 380), w=280)        # the sled full of presents he rides down the mountain
    print('enemies')
    shop.cast('enemies', 'jesper', CAST, (0, 0, 1536, 152), {'stand': 1, 'run-1': 3, 'run-2': 4, 'run-3': 5, 'shock': 10, 'cheer': 11}, .86, (220, 140), flip=False)   # runs the same way as the player
    shop.cast('enemies', 'klaus', CAST, (0, 156, 1536, 312), {'idle-1': 1, 'idle-2': 2, 'wind-1': 6, 'wind-2': 7, 'throw': 8, 'laugh': 10, 'shock': 10}, 1.05, (250, 172))
    shop.cast('enemies', 'kmum', CAST, (0, 314, 1536, 444), {'idle-1': 1, 'idle-2': 2, 'wind-1': 6, 'wind-2': 7, 'throw': 8, 'laugh': 9, 'shock': 10}, .9, (190, 128))
    shop.cast('enemies', 'kgrump', CAST, (0, 446, 1536, 579), {'stand': 1, 'walk-1': 2, 'walk-2': 3, 'walk-3': 4, 'shout': 10, 'dizzy': 11}, .9, (220, 132))
    shop.cast('enemies', 'kfox', CAST, (0, 688, 1536, 781), {'walk-1': 1, 'walk-3': 2, 'slide-1': 3, 'slide-2': 4, 'slide-3': 5, 'crouch': 7, 'flat': 8, 'laugh': 11}, .95, (170, 100))
    shop.cast('enemies', 'krabbit', CAST, (0, 775, 1536, 872), {'rest': 1, 'sit': 2, 'push': 3, 'up': 4, 'top': 5, 'land': 6, 'flat': 8, 'laugh': 11}, .95, (150, 110))
    shop.cast('enemies', 'ksoldier', CAST, (0, 866, 1536, 1016), {'walk-1': 2, 'walk-2': 3, 'walk-3': 4, 'walk-4': 5, 'toot': 6, 'flat': 9, 'dizzy': 11}, .8, (180, 130))
    shop.cast('enemies', 'ksled', LOGS, (400, 180, 1700, 400), {'roll-1': 1, 'roll-2': 2}, .5, (260, 120))                                  # a runaway sled full of presents (the third drawing tips downhill)
    shop.cast('enemies', 'klog', LOGS, (700, 0, 1774, 186), {'roll-1': 1, 'roll-2': 2, 'roll-3': 3}, .5, (170, 100), flip=False)            # a log rolling down in a spray of snow
    shop.cast('enemies', 'kbird', VILLAGE, (1176, 850, 1536, 922), {'fly-1': 3, 'fly-2': 4, 'fly-3': 5}, 1.7, (170, 130), middle, (85, 65))   # bluebirds
    letter = ice.get(FX, (472, 17, 707, 147)).transpose(Image.FLIP_LEFT_RIGHT); letter = ice.sharper(art.resize(letter, w=150), 1)       # a letter on the wind, flying at you
    for k, turn in enumerate([0, -8, 8], 1): canvas(f'enemies/kletter-fly-{k}', letter.rotate(turn, resample=Image.BICUBIC, expand=True), (190, 130), (95, 65))


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
