"""
Pictures for Christmas Past, Present & Future (Christmas Movie Collection, A Christmas Carol): Victorian London at night with
ghosts in the sky, the warm parlour, gas lamps, clocks, carriages, a stone bridge, floating ghostly ledges, clock-face portals;
Scrooge, Bob Cratchit, Fred throwing snowballs, the three ghosts and Marley. The picked reindeer plays.

    python tools/build_christmas_carol.py --out assets/game

Reads assets/source/2026-12-18-batch12 (carol-1 to carol-6). Names start with 'c' (and are checked against older ones: Snow Day
has 'cs...'). Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image
import build_game_art as art
import build_frostbite_caverns as ice
import build_thin_ice as lake
import build_workshop_mayhem as shop
import build_rooftop_rescue as roof
import build_heroes as heroes

SHEETS = os.path.join(art.SRC, '2026-12-18-batch12')
LONDON, PROPS, LAND, CAST, GHOSTS, PARLOUR = ('carol-1-ghostly-streets', 'carol-2-victorian-props', 'carol-3-terrain', 'carol-4-characters',
                                              'carol-5-ghosts-clocks-portals', 'carol-6-parlor')
ice.SHEETS = shop.SHEETS = roof.SHEETS = SHEETS
piece, sheet = ice.piece, ice.sheet


def panel(out, src, a, b):
    """Columns a to b of a painting, followed by themselves mirrored: both joins are mirror lines, so it repeats without a seam."""
    p = np.asarray(Image.open(os.path.join(SHEETS, src + '.png')).convert('RGB'))[:, a:b]
    two = np.concatenate([p[:, ::-1], p], 1); im = art.resize(Image.fromarray(np.ascontiguousarray(two)), h=640); art.save(im, 'backgrounds/' + out, 78); print('  ', out, im.size)


def biggest(src, region):
    """Only the largest drawing in the box: leaves out bits of the neighbours."""
    p, _ = heroes.frames(src, region, [1], False, SHEETS)
    return Image.fromarray(max((d[0] for d in p), key=lambda d: (d[..., 3] > 60).sum()))


def whole(src, region, w=None, h=None):
    """Everything in the box, also the parts that do not touch."""
    rgb = np.pad(sheet(src, region), ((6, 6), (6, 6), (0, 0))); im = Image.fromarray(ice.cut.matte_black(rgb, floor=12, guard=1)); im = im.crop(im.getbbox())
    return art.resize(im, w=w, h=h)


def middle(a):
    solid = a[..., 3] > 60; ys, xs = np.nonzero(solid); return (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2


def boxcast(name, src, poses, scale, canvas, flip=True, where=shop.bottom, at=None):
    """Like shop.cast, but each drawing from its own box: the ghosts glow, and their glow joins the drawings of a row into one."""
    at = at or (canvas[0] / 2, canvas[1] - 4)
    for pose, box in poses.items():
        im = biggest(src, box); im = im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im; a = np.asarray(im); spot = where(a)
        im = ice.sharper(art.resize(im, w=round(a.shape[1] * scale)), scale); x, y = round(at[0] - spot[0] * scale), round(at[1] - spot[1] * scale)
        big = Image.new('RGBA', (canvas[0] + 400, canvas[1] + 400)); big.alpha_composite(im, (x + 200, y + 200)); out = big.crop((200, 200, 200 + canvas[0], 200 + canvas[1]))
        if (np.asarray(big)[..., 3] > 90).sum() != (np.asarray(out)[..., 3] > 90).sum(): print('    !! does not fit', name, pose, (x, y), im.size)
        art.save(out, f'enemies/{name}-{pose}')
    print(f'  {name}: {len(poses)} drawings')


def main():
    print('backdrops')
    panel('carol-1', LONDON, 0, 1024)        # the toy shop, the gas lamp, the street to the bridge, ghosts in the sky: cut through the dome, one dome
    panel('carol-2', PARLOUR, 0, 880)        # the parlour: the fireplace, the clock, the tree, cut through the middle of the tree
    print('scenery')
    for name, src, region, h in [('clamp-1', PROPS, (40, 5, 145, 238), 170), ('clamp-2', PROPS, (200, 5, 373, 238), 170), 
                                 ('cgclock', PROPS, (835, 5, 945, 232), 140), ('cshop', PROPS, (878, 238, 1138, 445), 130),
                                 ('ccarriage', PROPS, (25, 248, 522, 440), 110), ('cfire', PROPS, (25, 440, 330, 636), 110), ('cwindow', PROPS, (335, 445, 505, 636), 110),
                                 ('cblue', PROPS, (548, 243, 830, 442), 100), ('cshop2', PROPS, (1176, 243, 1388, 453), 130), ('cdoor', PROPS, (1418, 202, 1648, 453), 140),
                                 ('cbridge', LAND, (8, 343, 526, 577), 120),
                                 ('cfence', LAND, (1272, 405, 1505, 535), 60), ('cchim-1', LAND, (1262, 197, 1352, 335), 90), ('cchim-2', LAND, (1523, 150, 1652, 335), 110)]:      # the wall lamp, the hanging signs, the wreath and the banners hang on walls: not used
        im = art.resize(biggest(src, region), h=h); art.save(im, 'scenery/' + name); print('  ', name, im.size)
    print('ground')
    lake.skin('cstone', LAND, ((140, 55, 170, 160), (170, 55, 470, 160), (470, 55, 500, 160)), 1.0, quiet=.5)      # cobbles with a gold garland: London
    lake.skin('cwall', PROPS, ((14, 643, 44, 740), (44, 643, 254, 740), (254, 643, 284, 740)), 1.0, quiet=.5)       # grey stone: Christmas yet to come
    lake.skin('croof', LAND, ((465, 175, 495, 335), (495, 175, 612, 335), (790, 175, 820, 335)), 1.0, quiet=.5)     # snowy roof over red brick
    roof.GROUND = LAND; roof.floating('cledge', ((14, 610, 60, 735), (60, 610, 385, 735), (385, 610, 430, 735)), 56)   # a ghostly ledge of teal ice
    print('portal: a clock face lighting up')
    for k, box in enumerate([(695, 500, 850, 662), (850, 500, 1025, 665), (1025, 478, 1224, 680)], 1):
        im = biggest(GHOSTS, box); im = im.resize((236, round(236 * im.height / im.width)), Image.LANCZOS)
        c = Image.new('RGBA', (260, 290)); c.alpha_composite(im, ((260 - im.width) // 2, (290 - im.height) // 2)); art.save(c, f'effects/cportal-{k}'); print('   cportal', k, im.size)
    print('flying gates: stone with a gold garland, icicles')
    blk = biggest(LAND, (8, 55, 112, 160)).resize((148, 130), Image.LANCZOS); art.save(blk, 'hazards/cblock')
    cap = art.resize(ice.get(PROPS, (1415, 640, 1660, 740)).transpose(Image.FLIP_TOP_BOTTOM), w=176); art.save(cap, 'hazards/ccap'); print('   ccap', cap.size)
    print('dangers')
    for name, src, box, w in [('ccrate', PROPS, (1163, 505, 1285, 623), 72), ('cbarrel', PROPS, (1311, 488, 1422, 623), 66), ('cgifts', PROPS, (1440, 492, 1655, 620), 100),
                              ('cpile', LAND, (1505, 825, 1662, 905), 96), ('cgear', PROPS, (1203, 20, 1385, 198), 120), ('cgear2', PROPS, (1530, 50, 1648, 168), 100),
                              ('cghost-1', PROPS, (665, 757, 810, 912), 78), ('cghost-2', PROPS, (825, 760, 998, 908), 88), ('cmace', PROPS, (25, 745, 135, 930), 70),
                              ('cwatch', GHOSTS, (970, 5, 1090, 152), 76)]:
        im = biggest(src, box); im = ice.sharper(art.resize(im, w=w), w / im.width); art.save(im, 'hazards/' + name); print('  ', name, im.size)
    print('enemies')
    shop.cast('enemies', 'scrooge', CAST, (0, 0, 1536, 138), {'stand': 1, 'walk-1': 4, 'walk-2': 5, 'walk-3': 6, 'walk-4': 7, 'walk-5': 8, 'cane': 10, 'shock': 15, 'flat': 16}, .9, (200, 150))
    shop.cast('enemies', 'cbob', CAST, (0, 470, 1536, 572), {'stand': 1, 'walk-1': 4, 'walk-2': 5, 'walk-3': 6, 'walk-4': 7, 'walk-5': 8, 'cheer': 15}, .95, (170, 120))
    shop.cast('enemies', 'cfred', CAST, (0, 785, 1536, 892), {'idle-1': 1, 'idle-2': 2, 'wind-1': 11, 'wind-2': 6, 'throw': 8, 'shock': 14, 'laugh': 13}, .9, (230, 130))
    shop.cast('enemies', 'cpresent', CAST, (0, 240, 1536, 358), {'stand': 1, 'run-1': 4, 'run-2': 5, 'run-3': 6, 'shock': 11, 'cheer': 13}, .95, (200, 140), flip=False)
    boxcast('cfuture', CAST, {'crouch': (5, 365, 92, 470), 'walk-1': (290, 365, 388, 470), 'slide-1': (388, 368, 478, 470), 'walk-3': (478, 368, 568, 470),
                              'slide-2': (568, 375, 668, 470), 'slide-3': (668, 370, 768, 470), 'flat': (1132, 368, 1212, 470), 'laugh': (1318, 368, 1420, 470)}, 1.0, (200, 130))
    shop.cast('enemies', 'marley', GHOSTS, (0, 5, 900, 125), {'fly-1': 5, 'fly-2': 6, 'fly-3': 7}, .9, (200, 150), middle, (100, 75))
    shop.cast('enemies', 'cpastg', GHOSTS, (0, 128, 905, 248), {'fly-1': 5, 'fly-2': 6, 'fly-3': 7}, .9, (200, 150), middle, (100, 75))


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
