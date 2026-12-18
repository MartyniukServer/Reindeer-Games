"""
Pictures for Holiday Meltdown (Christmas Movie Collection, National Lampoon's Christmas Vacation): the Griswold house lit up at night,
red roof, wooden deck and snowy sweater floors, gutters with Christmas lights as ledges, the station wagon, the RV, fences and ladders behind him,
Clark, Cousin Eddie, the squirrel, the aunt with the pie and grumpy Art, ladders and Christmas trees that topple over, tangled lights,
a broken wire that sparks, runaway sleds, light strings that blink to the music, and the sled he rides down the hill.
The player is the reindeer you picked, as in the reindeer levels.

    python tools/build_holiday_meltdown.py --out assets/game

Reads assets/source/2026-12-17-batch11 (the .png copies of the sheets). Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image
import build_game_art as art
import build_heroes as heroes
import build_frostbite_caverns as ice
import build_thin_ice as lake
import build_workshop_mayhem as shop

SHEETS = os.path.join(art.SRC, '2026-12-17-batch11')
FX, GANG, TRAPS, GROUND, PROPS, BACK = ('21-vacation-fx', '22-vacation-characters', '23-vacation-hazards', '24-vacation-terrain', '25-vacation-props', '26-vacation-backdrop')
ice.SHEETS = shop.SHEETS = SHEETS
piece, sheet, cast = ice.piece, ice.sheet, shop.cast


def backdrop():
    """The house all lit up, cut through the middle of the moon and mirrored: one moon, and the house on both sides of it."""
    a = sheet(BACK, (0, 0, 1672, 941)); r, g, b = (a[..., i].astype(int) for i in range(3))
    moon = (r > 215) & (g > 205) & (b > 160); moon[160:] = False; moon[:, :1290] = False; moon[:, 1460:] = False
    x = int(np.median(np.nonzero(moon)[1])); a = a[:, :x]
    im = art.resize(Image.fromarray(np.concatenate([a, a[:, ::-1]], 1)), h=640); art.save(im, 'backgrounds/griswold', 78); print('  griswold', im.size, 'moon at', x)


def gutter():
    """The rain gutter with a string of lights under it, as thin ledges."""
    for side, box in (('left', (15, 248, 95, 358)), ('mid', (60, 248, 250, 358)), ('right', (212, 248, 293, 358))):
        a = np.asarray(ice.get(GROUND, box))
        if side == 'mid': a = lake.cut.make_seamless(a[:, 10:-10], overlap=range(20, 60))
        im = ice.sharper(art.resize(Image.fromarray(np.ascontiguousarray(a)), h=96), 1.1); c = Image.new('RGBA', (im.width, 116)); c.paste(im, (0, 16)); art.save(c, f'terrain/vgutter-{side}'); print('  vgutter', side, c.size)


def topple(name, region, n, scale, canvas):
    """Something that tips over towards him (a ladder, a Christmas tree), drawing by drawing, ending as a heap on the floor."""
    cast('hazards', name, TRAPS, region, {k: k for k in range(1, n + 1)}, scale, canvas, where=shop.bottom, at=(canvas[0] / 2, canvas[1] - 4), flip=True)


def main():
    print('scenery'); backdrop()
    for name, sheet_, box, h in [('vwagon', PROPS, (49, 8, 823, 393), 200), ('vrv', PROPS, (865, 9, 1753, 373), 230), ('vladders', PROPS, (734, 381, 1278, 855), 250),
                                 ('vgable', GROUND, (920, 12, 1240, 219), 220), ('vhut', GROUND, (1152, 234, 1362, 393), 170), ('vfence-1', GROUND, (28, 413, 550, 556), 140),
                                 ('vfence-2', GROUND, (556, 413, 876, 555), 140), ('vgate', GROUND, (886, 401, 1131, 553), 150), ('vstairs', GROUND, (1280, 405, 1660, 762), 260),
                                 ('vfallen', PROPS, (15, 379, 811, 860), 230)]:
        piece('scenery/' + name, sheet_, box, h=h)
    print('ground')
    lake.skin('vroof', GROUND, ((535, 38, 615, 215), (590, 38, 860, 215), (830, 38, 910, 215)), 1.0, quiet=.45)
    lake.skin('vdeck', GROUND, ((18, 580, 98, 694), (90, 580, 560, 694), (550, 580, 632, 694)), 1.55, quiet=.45)
    lake.skin('vsnow', GROUND, ((1163, 738, 1243, 913), (1175, 738, 1311, 913), (1243, 738, 1323, 913)), 1.0, quiet=.45)
    gutter()
    print('dangers')
    topple('ladder', (0, 0, 1536, 234), 6, .78, (320, 210))
    topple('xtree', (0, 232, 1536, 490), 6, .62, (320, 200))
    piece('hazards/vtangle-1', TRAPS, (5, 499, 286, 653), w=196)
    piece('hazards/vtangle-2', TRAPS, (902, 515, 1199, 642), w=196)
    piece('hazards/vpost-1', TRAPS, (306, 525, 586, 646), w=184)
    piece('hazards/vpost-2', TRAPS, (596, 492, 893, 653), w=184)
    piece('hazards/vwire', TRAPS, (1224, 537, 1522, 643), w=184)
    piece('hazards/pie', GANG, (976, 668, 1073, 728), w=96)
    lake.film('vspark', TRAPS, (660, 805), [0, 150, 365, 570, 725, 885, 1035, 1225, 1420], (240, 160))
    print('objects')
    piece('objects/vpad-1', FX, (340, 420, 579, 567), w=176)
    piece('objects/vsled', PROPS, (1258, 667, 1761, 845), w=250)
    print('effects')
    lake.film('vlights', FX, (222, 410), [0, 300, 600, 905, 1215, 1536], (330, 200))
    # then redo vlights-3 from rows 222-380 only: a puff of snow from the row below creeps into it (move the first one away, cut it as 'vlights3tmp', rename it)
    lake.film('vspray', FX, (770, 945), [20, 265, 568, 856, 1177, 1530], (360, 180), floor=940)
    print('enemies')
    cast('enemies', 'clark', GANG, (0, 0, 1536, 226), {'stand': 1, 'walk-1': 2, 'walk-2': 3, 'walk-3': 4, 'walk-4': 3, 'tangled': 5, 'shock': 6, 'laugh': 8}, 1.05, (300, 240))
    cast('enemies', 'eddie', GANG, (0, 226, 1536, 458), {'stand': 1, 'walk-1': 2, 'walk-2': 3, 'walk-3': 4, 'walk-4': 3, 'shock': 6, 'laugh': 7}, 1.0, (300, 240))
    cast('enemies', 'squirrel', GANG, (0, 455, 1536, 615), {'sit': 1, 'slide-1': 3, 'slide-2': 4, 'slide-3': 8, 'mad': 5, 'tangled': 6, 'shock': 7}, 1.15, (300, 190))
    cast('enemies', 'aunt', GANG, (0, 615, 1536, 826), {'idle-1': 1, 'idle-2': 2, 'wind-1': 3, 'wind-2': 4, 'throw': 5, 'shock': 6, 'laugh': 7}, 1.05, (280, 230))
    cast('enemies', 'art', GANG, (0, 826, 1536, 1024), {'stand': 1, 'walk-1': 2, 'walk-2': 3, 'walk-3': 4, 'walk-4': 3, 'point': 5, 'slip': 6, 'flat': 7, 'sit': 8}, 1.12, (320, 250))
    for pose, box in (('walk-1', (5, 855, 262, 995)), ('walk-3', (282, 855, 560, 995)), ('crouch', (282, 855, 560, 995)), ('slide-1', (580, 860, 893, 995)),
                      ('slide-2', (900, 835, 1212, 998)), ('slide-3', (1280, 805, 1530, 945))):      # one by one: the heap of snow under the last one is a drawing of its own
        cast('enemies', 'vsled', TRAPS, box, {pose: 1}, .95, (440, 180))


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
