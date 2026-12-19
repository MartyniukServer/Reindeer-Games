"""
Pictures for The Great Gift Heist (Christmas Movie Collection, How the Grinch Stole Christmas): Whoville and Mt. Crumpit, the crooked houses,
the Grinch, Max with his antler, presents that walk, bite and bounce on springs, rolling presents, piles and sacks of stolen presents, the
vacuum, decorations that swing, a green swirl for the portals, and the Grinch's sleigh for the ride down the mountain.

    python tools/build_gift_heist.py --out assets/game

Reads assets/source/2026-12-18-batch12 (grinch-1 to grinch-6). Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image
import build_game_art as art
import build_frostbite_caverns as ice
import build_thin_ice as lake
import build_workshop_mayhem as shop
import build_rooftop_rescue as roof
import build_nightmare_noel as night

SHEETS = os.path.join(art.SRC, '2026-12-18-batch12')
BACK, TOWN, LAND, TRAPS, GANG, FX = ('grinch-1-backdrop', 'grinch-2-whoville-houses-props', 'grinch-3-terrain', 'grinch-4-rolling-gifts-ornaments-vacuum',
                                     'grinch-5-grinch-max-gifts', 'grinch-6-swirls-hearts-gifts')
ice.SHEETS = shop.SHEETS = roof.SHEETS = night.SHEETS = SHEETS
piece, sheet, cast, middle = ice.piece, ice.sheet, shop.cast, night.middle
MOON = 705          # the middle of the lime-green moon: both backdrops are cut through it, so the mirror makes one whole moon


def panel(out, a, b):
    """Columns a to b of the painting, followed by themselves mirrored: both joins are mirror lines, so it repeats without a seam."""
    s = sheet(BACK, (a, 0, b, 941)); two = np.concatenate([s[:, ::-1], s], 1)
    im = art.resize(Image.fromarray(np.ascontiguousarray(two)), h=640); art.save(im, 'backgrounds/' + out, 78); print('  ', out, im.size)


def canvas(out, im, size, at):
    """A picture on a fixed canvas, its middle at 'at'."""
    c = Image.new('RGBA', size); c.alpha_composite(im, (round(at[0] - im.width / 2), round(at[1] - im.height / 2))); art.save(c, out); print('  ', out, im.size)


def flipped(out, src, box, w):
    """Drawn moving right on the sheet; the game wants everything that comes at him facing left."""
    im = art.resize(ice.get(src, box).transpose(Image.FLIP_LEFT_RIGHT), w=w); art.save(im, out); print('  ', out, im.size)


def main():
    print('backdrops')
    panel('grinch-1', 0, MOON)            # Whoville: the crooked houses
    panel('grinch-2', MOON, 1672)         # the road up Mt. Crumpit to the Grinch's cave
    print('scenery')
    for name, box, h in [('grhouse-1', (1, 3, 417, 399), 190), ('grhouse-2', (424, 14, 817, 396), 180), ('grhouse-3', (837, 14, 1218, 402), 186),
                         ('grtree', (1250, 12, 1668, 685), 220), ('grcane', (0, 407, 257, 682), 110), ('grarch', (743, 434, 990, 681), 100), ('grlamp', (1142, 402, 1248, 681), 130),
                         ('grsleigh', (10, 683, 463, 932), 90), ('grmound-1', (1276, 745, 1517, 824), 40), ('grmound-2', (1291, 842, 1441, 897), 30), ('grmound-3', (1468, 822, 1658, 897), 36)]:
        piece('scenery/' + name, TOWN, box, h=h)
    for name, box, h in [('grcrag-1', (12, 252, 462, 482), 120), ('grcrag-2', (473, 316, 695, 481), 80), ('grroofy-1', (32, 0, 523, 243), 120), ('grroofy-2', (1190, 9, 1514, 243), 116)]:
        piece('scenery/' + name, LAND, box, h=h)
    print('ground')
    lake.skin('grwho', LAND, ((20, 678, 92, 828), (92, 678, 404, 828), (404, 678, 478, 828)), 1.0, quiet=.5)          # red knit with reindeer, snow on top
    lake.skin('grrock', LAND, ((716, 300, 800, 481), (800, 300, 1000, 481), (1100, 300, 1211, 481)), 1.0, quiet=.5)    # Mt. Crumpit's purple rock
    for i, (a, b) in enumerate(((513, 736), (760, 989), (1015, 1245)), 1):                                             # flat-topped crooked blocks: the roofs to jump along
        lake.skin(f'grroof{i}', LAND, ((a, 688, a + 34, 821), (a + 34, 688, b - 34, 821), (b - 34, 688, b, 821)), 1.0, quiet=.5)
    roof.GROUND = LAND; roof.floating('grledge', ((435, 862, 482, 1010), (482, 862, 690, 1010), (690, 862, 739, 1010)), 90)      # a ledge with pompoms hanging below
    print('portal: the green swirl, turning')
    swirl = art.resize(ice.get(FX, (1051, 6, 1504, 264)), w=236).resize((236, 236), Image.LANCZOS)
    for i in range(6): canvas(f'effects/grportal-{i + 1}', swirl.rotate(-60 * i, resample=Image.BICUBIC, expand=True), (260, 290), (130, 120))
    print('flying gates: rock pillars of Mt. Crumpit')
    blk = art.resize(ice.get(LAND, (1245, 330, 1388, 470)), w=148); c = Image.new('RGBA', (148, 130)); c.alpha_composite(blk.crop((0, 0, 148, min(130, blk.height))), (0, 0)); art.save(c, 'hazards/grblock'); print('   grblock', blk.size)
    cap = art.resize(ice.get(LAND, (1393, 361, 1505, 477)), h=80); c = Image.new('RGBA', (176, 84)); c.alpha_composite(cap, ((176 - cap.width) // 2, 84 - cap.height)); art.save(c, 'hazards/grcap')
    print('dangers')
    for name, src, box, w in [('grbox', TOWN, (475, 422, 740, 684), 112), ('grorn', TOWN, (264, 436, 469, 684), 104), ('grsock', TOWN, (1000, 488, 1147, 678), 92),
                              ('grsack-1', TOWN, (475, 732, 757, 925), 132), ('grsack-2', TOWN, (762, 729, 1024, 916), 124), ('grsack-3', TOWN, (1023, 734, 1253, 904), 112),
                              ('grpile-1', TRAPS, (10, 728, 375, 1019), 144), ('grpile-2', TRAPS, (384, 745, 735, 1019), 140), ('grpile-3', TRAPS, (739, 808, 1119, 1013), 152),
                              ('grpile-4', TRAPS, (1127, 896, 1525, 1013), 160), ('grvac', TRAPS, (27, 533, 515, 738), 210)]:
        piece('hazards/' + name, src, box, w=w)
    for name, box, w in [('grbell', (524, 318, 772, 544), 116), ('grstar', (895, 326, 1110, 544), 108), ('grwreath', (1239, 318, 1455, 565), 116)]:
        piece('hazards/' + name, TRAPS, box, w=w)            # cut below the garland they hung from: the game gives them their own rope
    flipped('hazards/grslide', TRAPS, (81, 62, 378, 261), 140)          # a present the Grinch shoves along the snow, its streaks behind it
    piece('hazards/grroll', TRAPS, (852, 14, 1108, 272), w=184)        # the round red present that rolls
    flipped('objects/grsled', TOWN, (10, 683, 463, 932), 296)           # the Grinch's sleigh, for the ride down the mountain
    print('enemies')
    cast('enemies', 'grinch', GANG, (0, 0, 1536, 196), {'idle-1': 1, 'idle-2': 3, 'walk-1': 8}, 1.25, (300, 250))
    cast('enemies', 'grinch', GANG, (0, 200, 1536, 356), {'wind-1': 1, 'wind-2': 2, 'laugh': 9}, 1.25, (300, 250))
    cast('enemies', 'grinch', GANG, (0, 356, 1536, 515), {'throw': 8, 'shock': 9, 'dizzy': 11}, 1.25, (300, 250))
    cast('enemies', 'max', GANG, (600, 528, 1536, 640), {f'run-{i}': i for i in range(1, 10)}, 1.5, (320, 210))
    cast('enemies', 'max', GANG, (0, 640, 1536, 765), {'bark': 9, 'dizzy': 14}, 1.5, (320, 210))
    cast('enemies', 'grwalk', GANG, (0, 775, 580, 885), {f'walk-{i}': i for i in range(1, 8)}, 1.5, (220, 210))
    cast('enemies', 'grchomp', GANG, (580, 770, 1536, 885), {'crouch': 1, 'slide-1': 2, 'slide-2': 3, 'slide-3': 4, 'walk-1': 5, 'walk-3': 7}, 1.5, (280, 210))
    cast('enemies', 'grspring', GANG, (585, 880, 1536, 1015), {'sit': 1, 'up': 2, 'top': 3, 'land': 4, 'push': 5, 'rest': 6, 'shock': 7, 'laugh': 8}, 1.6, (200, 240))
    for i, box in enumerate(((308, 627, 606, 776), (634, 583, 1020, 804), (1033, 552, 1525, 830)), 1):     # presents flying through the sky, getting bigger: all one size here
        im = art.resize(ice.get(FX, box).transpose(Image.FLIP_LEFT_RIGHT), w=210); canvas(f'enemies/grfly-fly-{i}', im, (220, 150), (110, 75))


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
