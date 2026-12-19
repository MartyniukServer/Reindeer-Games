"""
Pictures for Midnight Mischief (Christmas Movie Collection, Gremlins): the snowy small town at night with the cinema and the toy shop,
the living room, cinema seats, popcorn, televisions that flicker, presents, a clock for midnight; Gizmo running along, green gremlins,
gremlins popping out of popcorn buckets, runaway wagons, Christmas baubles rolling and flying. The picked reindeer plays.

    python tools/build_midnight_mischief.py --out assets/game

Reads assets/source/2026-12-18-batch12 (gremlins-1 to gremlins-4). Names start with 'g' (gizmo, gremlin, gm...).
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
CAST, STREET, TOWN, PROPS = 'gremlins-1-collection', 'gremlins-2-street', 'gremlins-3-town-night', 'gremlins-4-theater-props-terrain'
ice.SHEETS = shop.SHEETS = roof.SHEETS = SHEETS
piece, sheet = ice.piece, ice.sheet


def panel(out, src, a, b):
    """Columns a to b of a painting, followed by themselves mirrored: both joins are mirror lines, so it repeats without a seam."""
    p = np.asarray(Image.open(os.path.join(SHEETS, src + '.png')).convert('RGB'))[:, a:b]
    two = np.concatenate([p[:, ::-1], p], 1); im = art.resize(Image.fromarray(np.ascontiguousarray(two)), h=640); art.save(im, 'backgrounds/' + out, 78); print('  ', out, im.size)


def canvas(out, im, size, at):
    c = Image.new('RGBA', size); c.alpha_composite(im, (round(at[0] - im.width / 2), round(at[1] - im.height / 2))); art.save(c, out); print('  ', out, im.size)


def whole(src, region, w=None, h=None):
    """Everything in the box, also the parts that do not touch."""
    rgb = np.pad(sheet(src, region), ((6, 6), (6, 6), (0, 0))); im = Image.fromarray(ice.cut.matte_black(rgb, floor=12, guard=1)); im = im.crop(im.getbbox())
    return art.resize(im, w=w, h=h)


def biggest(src, region, w=None, h=None):
    """Only the largest drawing in the box: leaves out bits of the neighbours."""
    import build_heroes as heroes
    p, _ = heroes.frames(src, region, [1], False, SHEETS); a = max((d[0] for d in p), key=lambda d: (d[..., 3] > 60).sum())
    return art.resize(Image.fromarray(a), w=w, h=h)


def middle(a):
    solid = a[..., 3] > 60; ys, xs = np.nonzero(solid); return (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2


def main():
    print('backdrops')
    roof.backdrop(STREET, 'gremlins-1')         # the street with the living room, the cinema and the toy shop: cut through the moon
    panel('gremlins-2', TOWN, 730, 1672)        # the town square at night, cut through the middle of the cinema: one cinema
    print('scenery')
    for name, src, region, h in [('gseats', PROPS, (418, 15, 673, 206), 80), ('gshelf-1', PROPS, (619, 237, 840, 435), 120),
                                 ('gshelf-2', PROPS, (860, 228, 1064, 440), 120), ('gmachine', PROPS, (1096, 215, 1247, 447), 130),
                                 ('gchimney', PROPS, (537, 442, 725, 603), 90), ('gmhouse-1', PROPS, (745, 443, 980, 598), 100),
                                 ('gmhouse-2', PROPS, (988, 451, 1239, 605), 100), ('grope', PROPS, (23, 466, 305, 583), 60), ('gvent', PROPS, (1250, 465, 1400, 592), 70),
                                 ('gtree', CAST, (3, 180, 122, 412), 150), ('ggifts', CAST, (123, 187, 395, 407), 90)]:
        im = whole(src, region, h=h); art.save(im, 'scenery/' + name); print('  ', name, im.size)
    for name, src, region, h in [('gtvset', PROPS, (1034, 9, 1247, 220), 90)]:      # the cinema and the two trees beside it touch on the sheet: not used
        im = biggest(src, region, h=h); art.save(im, 'scenery/' + name); print('  ', name, im.size)
    print('ground')
    lake.skin('gstone', PROPS, ((13, 616, 43, 706), (43, 616, 523, 706), (523, 616, 553, 706)), 1.0, quiet=.5)       # grey stone with snow: the street
    lake.skin('gbrick', PROPS, ((10, 714, 40, 818), (40, 714, 279, 818), (279, 714, 309, 818)), 1.0, quiet=.5)       # red brick with icicles: the shop, the roofs
    lake.skin('gcarpet', PROPS, ((697, 838, 724, 919), (724, 838, 891, 919), (891, 838, 918, 919)), 1.0, quiet=.5)   # red carpet with lights: the cinema and the living room
    roof.GROUND = PROPS; roof.floating('gledge', ((739, 714, 769, 809), (769, 714, 973, 809), (973, 714, 1003, 809)), 52)    # snow, icicles and Christmas lights
    print('portal: a teal swirl of magic')
    for k, box in enumerate([(1236, 738, 1336, 815), (1335, 738, 1435, 815), (1432, 738, 1534, 815)], 1):
        im = ice.get(CAST, box); im = im.resize((236, round(236 * im.height / im.width * 1.7)), Image.LANCZOS); canvas(f'effects/gportal-{k}', im, (260, 290), (130, 150))
    print('flying gates: grey stone with a comic burst on top')
    blk = ice.get(PROPS, (567, 640, 711, 704)).resize((148, 130), Image.LANCZOS); art.save(blk, 'hazards/gmblock')
    cap = art.resize(ice.get(CAST, (1345, 820, 1434, 906)), h=84); c = Image.new('RGBA', (176, 84)); c.alpha_composite(cap, ((176 - cap.width) // 2, 0)); art.save(c, 'hazards/gmcap')
    print('dangers')
    for name, src, box, w in [('ggift-1', PROPS, (5, 255, 155, 423), 70), ('ggift-2', PROPS, (158, 280, 292, 423), 66), ('ggift-3', PROPS, (296, 272, 424, 414), 64),
                              ('ggift-4', PROPS, (430, 267, 609, 425), 84), ('gpopcorn', PROPS, (33, 8, 206, 190), 62), ('gspill', PROPS, (188, 46, 407, 216), 92),
                              ('gseat', PROPS, (679, 19, 826, 207), 64), ('gprojector', PROPS, (317, 423, 455, 609), 72), ('gvhs', CAST, (576, 327, 691, 406), 72),
                              ('gcup', CAST, (500, 312, 552, 402), 40), ('gball', CAST, (759, 550, 839, 624), 150)]:
        piece('hazards/' + name, src, box, w=w)
    clock = biggest(CAST, (905, 872, 1006, 985), w=84); m = Image.new('L', clock.size); from PIL import ImageDraw
    ImageDraw.Draw(m).ellipse((3, 3, clock.width - 4, clock.height - 4), fill=255); clock.putalpha(Image.fromarray(np.minimum(np.asarray(clock)[..., 3], np.asarray(m))))
    art.save(clock, 'hazards/gclock'); print('   gclock', clock.size)          # round: the magic swirl around it stays on the sheet
    for k, box in enumerate([(19, 858, 119, 983), (128, 858, 227, 983), (231, 858, 331, 983), (338, 858, 439, 983), (447, 858, 549, 983), (558, 858, 659, 983)], 1):
        piece(f'hazards/gtv-{k}', CAST, box, w=72)                       # a television that flickers
    for k, box in enumerate([(1216, 480, 1289, 525), (1271, 435, 1391, 525), (1393, 430, 1526, 525)], 1):
        im = ice.get(CAST, box); im = art.resize(im, w=round(92 * im.width / 133)); c = Image.new('RGBA', (96, 72)); c.alpha_composite(im, ((96 - im.width) // 2, 72 - im.height)); art.save(c, f'hazards/gsplash-{k}')   # water splashing up
    print('enemies')
    shop.cast('enemies', 'gizmo', CAST, (0, 410, 1210, 545), {'stand': 1, 'run-1': 5, 'run-2': 6, 'run-3': 7, 'run-4': 8, 'shock': 2, 'cheer': 4}, 1.0, (200, 130), flip=False)   # runs the same way as the player
    shop.cast('enemies', 'gremlin', CAST, (0, 530, 740, 682), {'walk-1': 1, 'walk-2': 2, 'walk-3': 3, 'walk-4': 4, 'walk-5': 5, 'walk-6': 6}, .9, (190, 140))
    shop.cast('enemies', 'billy', CAST, (0, 680, 700, 852), {'walk-1': 1, 'walk-2': 2, 'walk-3': 3, 'walk-4': 4, 'walk-5': 5, 'walk-6': 6}, .8, (160, 150))
    shop.cast('enemies', 'gpop', CAST, (700, 700, 1240, 866), {'peek': 2, 'up-1': 1, 'up-2': 3, 'hat': 1, 'scared': 2}, .9, (130, 150), flip=False)
    bucket = ice.sharper(art.resize(ice.get(PROPS, (33, 8, 206, 190)), w=96), 1); c = Image.new('RGBA', (130, 150)); c.alpha_composite(bucket, ((130 - bucket.width) // 2, 146 - bucket.height)); art.save(c, 'enemies/gpop-shut')   # only popcorn: the gremlin is hiding
    shop.cast('enemies', 'gwagon', CAST, (715, 620, 1220, 708), {'roll-1': 2, 'roll-2': 3}, 1.0, (260, 100))                         # a runaway wagon (the first drawing is two wagons)
    shop.cast('enemies', 'gornfly', CAST, (860, 540, 1200, 626), {'fly-1': 2, 'fly-2': 3, 'fly-3': 4}, 1.3, (130, 120), middle, (65, 60), flip=False)   # a bauble spinning through the air


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
