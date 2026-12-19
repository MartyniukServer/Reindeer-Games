"""
Pictures for Fire & Ice (Christmas Movie Collection, The Year Without a Santa Claus): Snow Miser's ice kingdom, Heat Miser's
volcanoes, the village between them; Snow Miser and Heat Miser throwing snowflakes and fireballs, their little helpers, spiky rollers
of ice and of fire, glowing heat panels, a rolling snowball, spinning snowflake and sun wheels, rings of fire and ice as portals.
The picked reindeer plays.

    python tools/build_fire_ice.py --out assets/game

Reads assets/source/2026-12-18-batch12 (fireice-1 to fireice-9). Names start with 'fi' (The Night Before Christmas has most 'f'
names), the two Misers and their helpers have their own. Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
import build_game_art as art
import build_frostbite_caverns as ice
import build_thin_ice as lake
import build_workshop_mayhem as shop
import build_rooftop_rescue as roof
import build_heroes as heroes

SHEETS = os.path.join(art.SRC, '2026-12-18-batch12')
WONDER, VOLCANO, VILLAGE, PROPS, LAND, HAZ, CAST, FX = ('fireice-1-wonderland', 'fireice-2-volcano-glacier', 'fireice-3-village-bridge', 'fireice-5-props',
                                                        'fireice-6-terrain', 'fireice-7-hazards', 'fireice-8-misers', 'fireice-9-fx')
ice.SHEETS = shop.SHEETS = roof.SHEETS = SHEETS


def panel(out, src, a, b):
    """Columns a to b of a painting, followed by themselves mirrored: both joins are mirror lines, so it repeats without a seam."""
    p = np.asarray(Image.open(os.path.join(SHEETS, src + '.png')).convert('RGB'))[:, a:b]
    two = np.concatenate([p[:, ::-1], p], 1); im = art.resize(Image.fromarray(np.ascontiguousarray(two)), h=640); art.save(im, 'backgrounds/' + out, 78); print('  ', out, im.size)


def biggest(src, region):
    """Only the largest drawing in the box: leaves out bits of the neighbours."""
    p, _ = heroes.frames(src, region, [1], False, SHEETS)
    return Image.fromarray(max((d[0] for d in p), key=lambda d: (d[..., 3] > 60).sum()))


def sized(im, w=None, h=None):
    k = (w / im.width) if w else (h / im.height); return ice.sharper(art.resize(im, w=w, h=h), k)


def onto(out, ims, size, bottom=True):
    """Several drawings on canvases of one size, scaled alike: frames of one animation."""
    for k, im in enumerate(ims, 1):
        c = Image.new('RGBA', size); c.alpha_composite(im, ((size[0] - im.width) // 2, size[1] - im.height if bottom else (size[1] - im.height) // 2)); art.save(c, f'{out}-{k}')
    print('  ', out, len(ims), size)


def middle(a):
    solid = a[..., 3] > 60; ys, xs = np.nonzero(solid); return (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2


def main():
    print('backdrops')
    panel('fireice-1', WONDER, 0, 760)       # Snow Miser's kingdom: the ice castle, the bridge, the snowy village
    panel('fireice-2', VOLCANO, 0, 663)      # Heat Miser's land: the volcano, cut through the middle of the sun: one sun
    panel('fireice-3', VILLAGE, 0, 1273)     # the village, half ice and half fire, cut through the sun
    print('scenery')
    for name, src, region, h in [('ficastle', PROPS, (2, 2, 428, 330), 200), ('fiarch', PROPS, (435, 20, 745, 328), 170), ('fivolcano', PROPS, (748, 5, 1138, 312), 170),
                                 ('fivolcano2', PROPS, (1128, 68, 1368, 312), 120), ('ficrystals', PROPS, (386, 342, 533, 507), 70), ('ficrystals2', PROPS, (548, 342, 703, 507), 70),
                                 ('filamp', PROPS, (717, 320, 808, 527), 140), ('filamp2', PROPS, (851, 318, 958, 540), 140), ('fitree-1', PROPS, (2, 503, 180, 735), 150),
                                 ('fitree-2', PROPS, (180, 495, 332, 730), 140), ('fitree-3', PROPS, (343, 555, 470, 706), 100), ('fisnowman-1', PROPS, (490, 505, 688, 706), 100),
                                 ('fisnowman-2', PROPS, (705, 532, 895, 710), 90), ('fisnowman-3', PROPS, (905, 545, 1057, 706), 80), ('fisleigh', PROPS, (1074, 558, 1330, 708), 70),
                                 ('figifts', PROPS, (1348, 507, 1650, 715), 80), ('fifence', PROPS, (20, 742, 315, 927), 70), ('fifountain', PROPS, (340, 706, 585, 927), 100),
                                 ('fibrazier', PROPS, (605, 706, 758, 925), 80), ('ficane', PROPS, (987, 708, 1106, 927), 90)]:     # the bell, the sun and the snowflakes hang: not used
        im = art.resize(biggest(src, region), h=h); art.save(im, 'scenery/' + name); print('  ', name, im.size)
    print('ground')
    lake.skin('fisnow', LAND, ((12, 10, 42, 160), (42, 10, 535, 160), (535, 10, 565, 160)), 1.0, quiet=.5)          # snowflake knit: Snow Miser's land
    lake.skin('fiflame', LAND, ((10, 512, 40, 640), (40, 512, 530, 640), (530, 512, 560, 640)), 1.0, quiet=.5)       # flame knit: Heat Miser's land
    lake.skin('filava', LAND, ((928, 808, 958, 922), (958, 808, 1098, 922), (1098, 808, 1128, 922)), 1.0, quiet=.5)  # glowing lava stones
    lake.skin('fisroof', LAND, ((588, 12, 618, 160), (618, 12, 822, 160), (822, 12, 852, 160)), 1.0, quiet=.5)       # snowflake knit block: roofs in the cold
    lake.skin('fifroof', LAND, ((583, 512, 613, 642), (613, 512, 848, 642), (848, 512, 878, 642)), 1.0, quiet=.5)    # flame knit block: roofs in the heat
    roof.GROUND = LAND; roof.floating('filedge', ((1058, 45, 1088, 152), (1088, 45, 1200, 152), (1200, 45, 1230, 152)), 52)   # a floating ledge of ice
    print('portal: rings of fire, of fire and ice, of ice')
    for k, box in enumerate([(1118, 686, 1292, 882), (1290, 686, 1476, 882), (1474, 686, 1665, 882)], 1):
        im = biggest(FX, box); im = im.resize((236, round(236 * im.height / im.width)), Image.LANCZOS)
        c = Image.new('RGBA', (260, 290)); c.alpha_composite(im, ((260 - im.width) // 2, (290 - im.height) // 2)); art.save(c, f'effects/fiportal-{k}'); print('   fiportal', k, im.size)
    print('flying gates: a block of ice, icicles')
    art.save(biggest(LAND, (14, 808, 195, 922)).resize((148, 130), Image.LANCZOS), 'hazards/fiblock')
    cap = art.resize(biggest(HAZ, (918, 325, 1048, 425)).transpose(Image.FLIP_TOP_BOTTOM), w=176); art.save(cap, 'hazards/ficap'); print('   ficap', cap.size)
    print('dangers')
    for name, src, box, w in [('fistar', HAZ, (52, 640, 200, 785), 110), ('fisun', HAZ, (885, 640, 1053, 790), 116), ('ficube', HAZ, (20, 333, 210, 462), 96),
                              ('fipot', HAZ, (465, 320, 655, 455), 96), ('ficrystal', HAZ, (390, 472, 558, 620), 84), ('fivolc', HAZ, (1062, 468, 1230, 620), 100),
                              ('fiflake', PROPS, (22, 340, 182, 500), 60), ('fifire', FX, (45, 440, 107, 494), 60)]:
        art.save(sized(biggest(src, box), w=w), 'hazards/' + name); print('  ', name)
    ball = biggest(HAZ, (718, 174, 852, 306)); ball = ball.crop(ball.getbbox()); m = Image.new('L', ball.size); ImageDraw.Draw(m).ellipse((ball.width - ball.height + 2, 2, ball.width - 3, ball.height - 3), fill=255)
    ball.putalpha(Image.fromarray(np.minimum(np.asarray(ball)[..., 3], np.asarray(m)))); ball = ball.crop(ball.getbbox()); art.save(sized(ball, w=150), 'hazards/firoll'); print('   firoll (the snowball without its spray)')
    onto('hazards/fiice', [sized(biggest(HAZ, b), w=104) for b in [(22, 808, 220, 922), (228, 808, 422, 922), (430, 808, 618, 922), (626, 808, 818, 922)]], (108, 64))     # a spiky roller of ice, turning
    onto('hazards/fiburn', [sized(biggest(HAZ, b), w=104) for b in [(863, 808, 1058, 922), (1064, 808, 1258, 922), (1267, 808, 1460, 922), (1468, 808, 1662, 922)]], (108, 64))   # and of fire
    heat = [biggest(HAZ, b) for b in [(970, 12, 1100, 162), (1110, 12, 1240, 162), (1250, 12, 1380, 162), (1390, 12, 1520, 162), (1528, 12, 1660, 162)]]
    onto('hazards/fiheat', [sized(im, w=72) for im in heat], (76, 86))     # a knitted heat panel glowing hotter and cooler
    print('enemies')
    shop.cast('enemies', 'smiser', CAST, (0, 265, 1536, 366), {'idle-1': 1, 'idle-2': 2, 'wind-1': 4, 'wind-2': 5, 'throw': 6, 'shock': 8, 'laugh': 9, 'flat': 11}, 1.4, (340, 175))
    shop.cast('enemies', 'hmiser', CAST, (0, 632, 1536, 740), {'idle-1': 1, 'idle-2': 2, 'wind-1': 4, 'wind-2': 5, 'throw': 6, 'shock': 9, 'laugh': 8, 'flat': 11}, 1.4, (340, 175))
    shop.cast('enemies', 'sminion', CAST, (0, 862, 670, 942), {f'walk-{k}': k + 1 for k in range(1, 7)} | {'stand': 1}, 1.1, (150, 100))
    shop.cast('enemies', 'hminion', CAST, (780, 858, 1420, 940), {'walk-1': 1, 'walk-2': 2, 'walk-3': 4, 'walk-4': 5, 'walk-5': 6, 'walk-6': 7}, 1.1, (150, 105))
    shop.cast('enemies', 'hminion', CAST, (780, 935, 1536, 1024), {'stand': 1, 'flat': 7, 'cheer': 2}, 1.1, (150, 105))
    shop.cast('enemies', 'fipush', CAST, (0, 942, 760, 1024), {'push-1': 5, 'push-2': 6, 'push-3': 4, 'flat': 7, 'laugh': 1}, 1.1, (200, 110))
    fly = [sized(biggest(FX, b), w=w) for b, w in [((1138, 218, 1245, 330), 76), ((1276, 193, 1442, 342), 92), ((1448, 162, 1652, 352), 106)]]
    for k, im in enumerate(fly, 1):
        im = im.rotate(-12 * k, resample=Image.BICUBIC, expand=True); c = Image.new('RGBA', (130, 120)); c.alpha_composite(im, ((130 - im.width) // 2, (120 - im.height) // 2)); art.save(c, f'enemies/fisnowfly-fly-{k}')
    print('   fisnowfly 3')
    blaze = [sized(biggest(FX, b), w=w) for b, w in [((172, 395, 288, 497), 80), ((338, 368, 489, 497), 92), ((527, 340, 727, 497), 104)]]
    for k, im in enumerate(blaze, 1):
        c = Image.new('RGBA', (130, 120)); c.alpha_composite(im, ((130 - im.width) // 2, (120 - im.height) // 2)); art.save(c, f'enemies/fiblaze-fly-{k}')
    print('   fiblaze 3')


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
