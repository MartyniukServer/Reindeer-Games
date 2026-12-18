"""
Pictures for Rooftop Rescue (Christmas Movie Collection, The Santa Clause): snowy rooftops on Christmas Eve, magic fireplaces that are the
portals, chimneys, satellite dishes, presents that fall out of the sky, icy ramps, the North Pole workshop with its presses and spinning fans,
Bernard the head elf, an elf throwing presents, an elf girl racing up from behind, a wind-up robot, a drummer bear and a toy train.
The player is the reindeer you picked, as in the reindeer levels.

    python tools/build_rooftop_rescue.py --out assets/game

Reads assets/source/2026-12-17-batch11 (the .png copies of the sheets). Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import build_game_art as art
import build_frostbite_caverns as ice
import build_thin_ice as lake
import build_workshop_mayhem as shop

SHEETS = os.path.join(art.SRC, '2026-12-17-batch11')
PROPS, BACK1, BACK2, BACK3, GROUND, GANG, TRAPS = ('11-santa-props', '12-santa-backdrop-1', '14-santa-backdrop-2', '15-santa-backdrop-3', '27-santa-terrain', '29-santa-characters', '30-santa-hazards')
ice.SHEETS = shop.SHEETS = SHEETS
piece, sheet, cast = ice.piece, ice.sheet, shop.cast


def backdrop(src, out, cut=None, keep=None):
    """Cut through the middle of the moon and mirrored: one moon, and the town on both sides of it. Works whichever side the moon is on.
    cut, keep: where to cut and which side to keep, for a pale moon the bright spots do not find (keep the side Santa flies off to)."""
    a = sheet(src, (0, 0, 1672, 941)); r, g, b = (a[..., i].astype(int) for i in range(3))
    moon = (r > 215) & (g > 200) & (b > 140); moon[220:] = False
    lab, k = nd.label(nd.binary_closing(moon, iterations=4)); big = 1 + int(np.argmax(nd.sum(moon, lab, range(1, k + 1)))); xs = np.nonzero(lab == big)[1]; x = cut or int((xs.min() + xs.max()) / 2)      # the middle of the biggest bright spot: glitter around the moon does not pull the cut aside
    two = np.concatenate([a[:, :x], a[:, :x][:, ::-1]], 1) if (keep or ('left' if x > a.shape[1] / 2 else 'right')) == 'left' else np.concatenate([a[:, x:][:, ::-1], a[:, x:]], 1)
    im = art.resize(Image.fromarray(np.ascontiguousarray(two)), h=640); art.save(im, 'backgrounds/' + out, 78); print('  ', out, im.size, 'moon at', x)


def floating(name, boxes, h):
    """A floating ledge with lights under it: left end, middle (repeats), right end, like the gutters of Holiday Meltdown."""
    for side, box in zip(('left', 'mid', 'right'), boxes):
        a = np.asarray(ice.get(GROUND, box))
        if side == 'mid': a = lake.cut.make_seamless(a[:, 10:-10], overlap=range(20, 50))
        im = ice.sharper(art.resize(Image.fromarray(np.ascontiguousarray(a)), h=h), 1.1); c = Image.new('RGBA', (im.width, h + 20)); c.paste(im, (0, 16)); art.save(c, f'terrain/{name}-{side}'); print('  ', name, side, c.size)


def main():
    print('scenery')
    backdrop(BACK1, 'santa-1'); backdrop(BACK2, 'santa-2', 1050, 'left'); backdrop(BACK3, 'santa-3')
    for name, sheet_, box, h in [('ssuit', PROPS, (14, 4, 316, 391), 220), ('sglobe', PROPS, (320, 7, 634, 373), 220), ('ssleigh', PROPS, (643, 19, 1152, 307), 200), ('ssack', PROPS, (1168, 8, 1409, 306), 150),
                                 ('sbox', PROPS, (1416, 42, 1660, 303), 140), ('schimney', PROPS, (5, 394, 228, 649), 180), ('svane', PROPS, (420, 378, 595, 668), 220), ('spots', PROPS, (227, 457, 406, 645), 150),
                                 ('smachine', PROPS, (602, 315, 1659, 924), 300), ('smail', PROPS, (12, 660, 592, 926), 200), ('sscope', PROPS, (591, 648, 894, 927), 220), ('sorbit', PROPS, (1242, 651, 1467, 926), 220),
                                 ('slamp', PROPS, (1488, 643, 1658, 926), 220), ('sgears', TRAPS, (20, 483, 426, 705), 200), ('sbelt', TRAPS, (446, 506, 877, 707), 180), ('scrane', TRAPS, (1374, 463, 1604, 692), 220)]:
        piece('scenery/' + name, sheet_, box, h=h)
    print('ground')
    lake.skin('sroof', GROUND, ((4, 62, 44, 162), (548, 62, 662, 162), (802, 62, 866, 162)), 1.1, quiet=.42)
    lake.skin('swork', GROUND, ((5, 776, 66, 928), (60, 776, 330, 928), (330, 776, 390, 928)), .95, quiet=.45)
    floating('sfloat', ((957, 477, 1030, 599), (1030, 477, 1175, 599), (1175, 477, 1247, 599)), 92)
    print('portals')
    for i, box in enumerate(((6, 174, 235, 362), (240, 179, 442, 364)), 1): piece(f'objects/sportal-{i}', GROUND, box, w=300)
    print('dangers')
    for name, box, w in [('chim-s1', (447, 171, 642, 357), 132), ('chim-s2', (1021, 179, 1178, 353), 116), ('chim-s3', (1365, 177, 1510, 353), 104)]: piece('hazards/' + name, GROUND, box, w=w)
    piece('hazards/sdish-1', TRAPS, (37, 15, 230, 254), w=150)
    piece('hazards/sdish-2', TRAPS, (237, 0, 452, 254), w=167)
    piece('hazards/sramp', TRAPS, (726, 117, 929, 226), w=200)
    piece('hazards/giftfall-hang', TRAPS, (339, 282, 502, 470), w=132)        # falling, with streaks
    piece('hazards/giftfall', TRAPS, (508, 288, 716, 477), w=168)             # landed, in a puff of snow
    for i, x in enumerate((764, 920, 1079), 1): piece(f'hazards/sorn-{i}', TRAPS, (x, 300, x + 148, 470), w=120)
    piece('hazards/sball', TRAPS, (318, 742, 488, 907), w=184)
    for i, box in enumerate(((517, 742, 690, 912), (694, 741, 865, 912), (870, 742, 1042, 912)), 1): piece(f'hazards/sfan-{i}', TRAPS, box, w=140)
    cast('hazards', 'spress', TRAPS, (1080, 690, 1672, 915), {1: 1, 2: 2, 3: 3, 4: 4}, .74, (124, 160))
    piece('hazards/sgift', GANG, (1277, 394, 1417, 462), w=100)
    print('enemies')
    cast('enemies', 'bernard', GANG, (0, 185, 1536, 356), {'stand': 1, 'walk-1': 2, 'walk-2': 1, 'walk-3': 3, 'walk-4': 1, 'talk': 5, 'point': 6, 'shock': 7, 'dizzy': 9}, 1.25, (280, 230))
    cast('enemies', 'gelf', GANG, (0, 355, 1270, 494), {'idle-1': 1, 'idle-2': 2, 'wind-1': 5, 'wind-2': 6, 'throw': 7, 'shock': 8, 'laugh': 8}, 1.32, (360, 206))
    cast('enemies', 'gelfgirl', GANG, (0, 494, 1310, 625), {'stand': 1, 'run-1': 2, 'run-2': 3, 'run-3': 4, 'run-4': 5, 'cheer': 7, 'dizzy': 8}, 1.36, (300, 206))
    cast('enemies', 'srobot', GANG, (0, 625, 1100, 746), {'walk-1': 1, 'walk-2': 2, 'walk-3': 3, 'walk-4': 4, 'walk-5': 6}, 1.6, (300, 214))
    cast('enemies', 'bear', GANG, (0, 746, 1270, 872), {f'walk-{i}': i for i in range(1, 9)}, 1.45, (270, 200))
    cast('enemies', 'strain', GANG, (0, 872, 1110, 1012), {f'roll-{i}': i for i in range(1, 4)}, 1.12, (340, 180))


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
