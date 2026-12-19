"""
Pictures for Frosty's Frozen Adventure (Christmas Movie Collection, Frosty the Snowman): the snowy town by the bridge, the forest by
the waterfall, the railway station, the warm greenhouse; hopping snowmen, a snowman sliding at you, a magic top hat that flies,
swinging brooms, snow blocks that melt away under him, a Christmas wreath as the portal. The picked reindeer plays.

    python tools/build_frozen_adventure.py --out assets/game

Reads assets/source/2026-12-18-batch12 (frosty-1 to frosty-6). There is no sheet of characters or dangers for this movie: the
snowmen, hats, brooms and presents of frosty-5 are made into enemies and dangers, and the walking snowman of Frosty Forest is
borrowed (enemies/frosty-walk). Names start with 'fz': Frosty Forest already has 'frosty', 'frosted', 'frocks', 'frozen-lake'.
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
import build_heroes as heroes

SHEETS = os.path.join(art.SRC, '2026-12-18-batch12')
TOWN, FOREST, STATION, GREEN, PROPS, LAND = ('frosty-1-village-bridge', 'frosty-2-forest-waterfall', 'frosty-3-train-station', 'frosty-4-greenhouse',
                                            'frosty-5-snowmen-hats-brooms', 'frosty-6-terrain')
ice.SHEETS = shop.SHEETS = roof.SHEETS = SHEETS


def panel(out, src, a, b):
    """Columns a to b of a painting, followed by themselves mirrored: both joins are mirror lines, so it repeats without a seam."""
    p = np.asarray(Image.open(os.path.join(SHEETS, src + '.png')).convert('RGB'))[:, a:b]
    two = np.concatenate([p[:, ::-1], p], 1); im = art.resize(Image.fromarray(np.ascontiguousarray(two)), h=640); art.save(im, 'backgrounds/' + out, 78); print('  ', out, im.size)


def biggest(src, region):
    """Only the largest drawing in the box: leaves out bits of the neighbours."""
    p, _ = heroes.frames(src, region, [1], False, SHEETS)
    im = Image.fromarray(max((d[0] for d in p), key=lambda d: (d[..., 3] > 60).sum())); return im.crop(im.getbbox())


def sized(im, w=None, h=None):
    k = (w / im.width) if w else (h / im.height); return ice.sharper(art.resize(im, w=w, h=h), k)


def place(out, im, size, bottom=True):
    c = Image.new('RGBA', size); c.alpha_composite(im, ((size[0] - im.width) // 2, size[1] - im.height if bottom else (size[1] - im.height) // 2)); art.save(c, out)


def hopper(name, region, h):
    """A snowman that hops: one drawing, squashed and stretched for each moment of the hop, standing on the bottom of the canvas."""
    im = sized(biggest(PROPS, region), h=h); size = (round(im.width * 1.3) + 8, round(h * 1.12) + 6)
    for pose, (sx, sy) in {'sit': (1.05, .93), 'push': (1.12, .84), 'up': (.92, 1.1), 'top': (1, 1), 'land': (1.1, .87), 'rest': (1, 1), 'laugh': (1, 1), 'flat': (1.28, .46)}.items():
        place(f'enemies/{name}-{pose}', im.resize((round(im.width * sx), round(im.height * sy)), Image.LANCZOS), size)
    print('  ', name, im.size, size)


def main():
    print('backdrops')
    panel('fzback-1', TOWN, 0, 1213)        # the snowy town, cut through the middle of the stone bridge
    panel('fzback-2', FOREST, 0, 1208)      # the forest, cut through the waterfall
    panel('fzback-3', STATION, 0, 1592)     # the railway station, cut through the lamp post
    panel('fzback-4', GREEN, 208, 1672)     # the greenhouse, cut through the fountain
    print('scenery')
    for name, src, region, h in [('fzfrosty', PROPS, (92, 263, 371, 533), 150), ('fzpine', PROPS, (833, 664, 1044, 930), 150), ('fzpresents', PROPS, (1073, 716, 1460, 914), 80),
                                 ('fzcandy', PROPS, (1487, 706, 1657, 930), 100), ('fzsweep', PROPS, (1442, 10, 1653, 265), 110), ('fzbridge', LAND, (238, 372, 585, 522), 90),
                                 ('fzdome', LAND, (10, 535, 226, 748), 140), ('fzwindow', LAND, (1188, 547, 1330, 740), 120), ('fzwindow2', LAND, (1370, 573, 1503, 724), 100)]:
        im = art.resize(biggest(src, region), h=h); art.save(im, 'scenery/' + name); print('  ', name, im.size)
    print('ground')
    lake.skin('fzsnow', LAND, ((12, 25, 42, 175), (260, 25, 556, 175), (1126, 25, 1156, 175)), 1.0, quiet=.5)       # red knit with snowflakes and trees, deep snow on top
    lake.skin('fzbrick', LAND, ((12, 775, 42, 905), (42, 775, 216, 905), (216, 775, 246, 905)), 1.0, quiet=.5)      # brick with snow: the station and the greenhouse
    lake.skin('fzglass', LAND, ((236, 535, 266, 748), (266, 535, 906, 748), (906, 535, 936, 748)), .8, quiet=.5)     # greenhouse windows on brick: the roofs
    roof.GROUND = LAND; roof.floating('fzledge', ((1195, 387, 1225, 510), (1225, 387, 1355, 510), (1355, 387, 1385, 510)), 70)   # floating ice with icicles
    print('melting snow blocks (drawn for the ice slabs)')
    for i, box in enumerate(((10, 775, 246, 908), (252, 775, 488, 908), (496, 775, 728, 908), (738, 785, 966, 908)), 1):
        im = art.resize(biggest(LAND, box), w=322); c = Image.new('RGBA', (346, 190)); c.alpha_composite(im, (169 - im.width // 2, 13)); art.save(c, f'terrain/fzmelt-{i}')
    print('   fzmelt 4')
    print('portal: a Christmas wreath, turning')
    wreath = biggest(PROPS, (10, 700, 250, 930)); wreath = art.resize(wreath, w=210)
    for k in range(3):
        im = wreath.rotate(-12 * k, resample=Image.BICUBIC, expand=True); c = Image.new('RGBA', (260, 290)); c.alpha_composite(im, ((260 - im.width) // 2, (290 - im.height) // 2)); art.save(c, f'effects/fzportal-{k + 1}')
    print('   fzportal 3')
    print('flying gates: a snow block, icicles')
    art.save(biggest(LAND, (1198, 25, 1316, 175)).resize((148, 130), Image.LANCZOS), 'hazards/fzblock')
    cap = art.resize(biggest(LAND, (1192, 387, 1388, 510)).transpose(Image.FLIP_TOP_BOTTOM), w=176); art.save(cap, 'hazards/fzcap'); print('   fzcap', cap.size)
    print('dangers')
    for name, src, box, w, h in [('fzlump-1', LAND, (1198, 25, 1316, 175), None, 80), ('fzlump-2', LAND, (1366, 52, 1466, 172), None, 72), ('fzlump-3', LAND, (1517, 75, 1655, 170), 96, None),
                                 ('fzgifts', PROPS, (1073, 716, 1460, 914), 110, None), ('fzcane', PROPS, (1487, 706, 1657, 930), None, 84), ('fztree', PROPS, (833, 664, 1044, 930), None, 90),
                                 ('fzhat2', PROPS, (715, 27, 970, 258), 96, None)]:
        im = sized(biggest(src, box), w=w, h=h); art.save(im, 'hazards/' + name); print('  ', name, im.size)
    for name, box in [('fzbroom', (997, 10, 1203, 265)), ('fzbroom2', (1224, 10, 1427, 265))]:      # a broom hanging from its handle, swinging
        im = biggest(PROPS, box); im = im.rotate(31, resample=Image.BICUBIC, expand=True); im = sized(im.crop(im.getbbox()), h=124); art.save(im, 'hazards/' + name); print('  ', name, im.size)
    print('enemies')
    hopper('fzhop', (439, 280, 670, 533), 128)      # red bobble hat, green scarf
    hopper('fzmuff', (725, 295, 971, 533), 128)     # purple earmuffs
    hopper('fzwave', (1290, 280, 1593, 535), 128)   # green hat, red mittens
    sl = sized(biggest(PROPS, (1020, 277, 1255, 531)), h=134); size = (sl.width + 30, 150)
    for pose, (sx, sy) in {'roll-1': (1, 1), 'flat': (1.28, .46), 'laugh': (1, 1)}.items():
        place(f'enemies/fzslide-{pose}', sl.resize((round(sl.width * sx), round(sl.height * sy)), Image.LANCZOS), size)
    print('   fzslide', sl.size, size)
    hats = [sized(biggest(PROPS, b), w=150) for b in [(35, 20, 383, 258), (417, 22, 705, 260)]]
    for k, im in enumerate([hats[0], hats[1], hats[0].rotate(8, resample=Image.BICUBIC, expand=True)], 1):
        c = Image.new('RGBA', (180, 150)); c.alpha_composite(im, ((180 - im.width) // 2, (150 - im.height) // 2)); art.save(c, f'enemies/fzhat-fly-{k}')
    print('   fzhat 3')


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
