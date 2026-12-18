"""
Pictures for level 10, Gingerbread Gauntlet: the gingerbread village, cookie floors and icing ledges, cookie blocks that crumble,
springs, gingerbread spikes, rolling peppermints and gumballs, spinning candy saws, the gingerbread man, the marshmallow and the cupcake.

    python tools/build_gingerbread_gauntlet.py --out assets/game

Reads assets/source/2026-12-17-batch8. Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image
import build_game_art as art
import build_frostbite_caverns as ice
import build_thin_ice as lake
import build_workshop_mayhem as shop

SHEETS = os.path.join(art.SRC, '2026-12-17-batch8')
SCENE, LAND, GANG, DANGER, BITS, HOUSES = 'gingerbread-01-village-scene', 'gingerbread-02-ground-slopes-tables-bridges-spring', 'gingerbread-03-gingerbread-man-marshmallow-cupcake', 'gingerbread-04-spikes-rolling-candy-saws-fence', 'gingerbread-05-crumbs-sugar-icing-sparkle', 'gingerbread-06-houses-trees-candy-fences'
ice.SHEETS = shop.SHEETS = SHEETS
piece, sheet, cast = ice.piece, ice.sheet, shop.cast


def backdrop():
    """The painting and its mirror image side by side: both joins match, so it can scroll for ever."""
    a = sheet(SCENE, (0, 0, 1672, 941)); im = art.resize(Image.fromarray(np.concatenate([a, a[:, ::-1]], 1)), h=640); art.save(im, 'backgrounds/gingerbread', 78); print('  gingerbread', im.size)


def band(name, box, cut, h):
    """A ledge from the top of a table: left end, middle (repeats), right end."""
    a = np.asarray(ice.get(LAND, box)); ys, xs = np.nonzero(a[..., 3] > 60); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; w = a.shape[1]
    for side, b in dict(left=a[:, :cut], mid=lake.cut.make_seamless(a[:, w // 2 - 70:w // 2 + 70], overlap=range(16, 40)), right=a[:, w - cut:]).items():
        im = ice.sharper(art.resize(Image.fromarray(np.ascontiguousarray(b)), h=h), 1.5); c = Image.new('RGBA', (im.width, h + 24)); c.paste(im, (0, 20)); art.save(c, f'terrain/{name}-{side}'); print('  ', name, side, c.size)


def round_piece(out, name, box, w):
    """Only the ball itself, so it can roll: everything outside the circle goes."""
    a = np.asarray(lake.raw(name, box)).copy(); ys, xs = np.nonzero(a[..., 3] > 120); cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2; r = min(xs.max() - xs.min(), ys.max() - ys.min()) / 2
    y, x = np.mgrid[:a.shape[0], :a.shape[1]]; a[..., 3] = (a[..., 3] * np.clip(r + .5 - np.hypot(x - cx, y - cy), 0, 1)).astype(np.uint8)
    im = Image.fromarray(a).crop((round(cx - r), round(cy - r), round(cx + r), round(cy + r))); im = ice.sharper(art.resize(im, w=w), w / (2 * r)); art.save(im, out); print('  ', out, im.size)


def main():
    print('scenery'); backdrop()
    for name, box, h in [('ghouse-1', (16, 4, 416, 339), 420), ('ghouse-2', (446, 8, 890, 335), 420), ('ghouse-3', (917, 8, 1333, 338), 420), ('ggate', (1358, 7, 1766, 339), 420),
                         ('gtree-1', (12, 340, 179, 565), 260), ('gtree-2', (184, 357, 343, 565), 240), ('gtree-3', (348, 357, 504, 566), 240), ('gtree-4', (511, 356, 653, 565), 250),
                         ('glolly-1', (670, 343, 808, 556), 240), ('glolly-2', (821, 346, 950, 555), 240), ('glolly-3', (963, 347, 1089, 555), 240), ('glolly-4', (1103, 349, 1231, 555), 240),
                         ('gdrops', (476, 762, 699, 875), 130), ('gmints', (726, 758, 945, 876), 130), ('gfence', (12, 581, 284, 719), 150), ('gwall', (575, 548, 1234, 722), 190),
                         ('glamp', (12, 723, 119, 881), 200), ('gsign', (285, 724, 439, 881), 160), ('grocks', (978, 752, 1244, 875), 130)]:
        piece('scenery/' + name, HOUSES, box, h=h)
    print('ground')
    lake.skin('cookie', LAND, ((1110, 22, 1266, 176), (362, 22, 622, 177), (922, 22, 1090, 177)), 1.6)
    lake.skin('cookie2', LAND, ((636, 210, 773, 371), (389, 211, 623, 371), (636, 210, 773, 371)), 1.55)
    band('icing', (9, 410, 346, 476), 44, 104)
    cast('objects', 'spring', LAND, (0, 596, 700, 812), {'1': 1, '2': 2, '3': 3}, .82, (170, 170), flip=False)
    cast('terrain', 'crumble', BITS, (0, 795, 960, 995), {'1': 1, '2': 2, '3': 4, '4': 5}, 1.56, (330, 300), flip=False)
    print('dangers')
    for name, box, w in [('gspike-1', (24, 92, 105, 173), 104), ('gspike-2', (123, 76, 281, 174), 190), ('gspike-3', (300, 64, 528, 174), 236), ('gspike-big', (552, 24, 843, 173), 300),
                         ('gbox-1', (942, 42, 1042, 174), 116), ('gbox-2', (1104, 31, 1257, 173), 172), ('gbox-3', (1319, 23, 1535, 172), 236),
                         ('mintsaw', (29, 355, 179, 500), 180), ('cookiesaw', (927, 361, 1057, 492), 176), ('pinwheel', (28, 695, 167, 835), 200)]:
        piece('hazards/' + name, DANGER, box, w=w)
    round_piece('hazards/mintroll', DANGER, (28, 209, 144, 324), 184); round_piece('hazards/gumball', DANGER, (914, 202, 1043, 327), 184)
    piece('hazards/gblock', LAND, (8, 834, 188, 999), w=150)      # the flying gates are piles of these
    print('enemies')
    cast('enemies', 'cookieman', GANG, (780, 10, 1536, 152), {f'walk-{i}': i for i in range(1, 8)}, 1.45, (220, 200))
    cast('enemies', 'cookieman', GANG, (250, 160, 1536, 300), {'stand': 1, 'angry': 4, 'laugh': 5, 'dizzy': 8}, 1.45, (220, 200))
    cast('enemies', 'mallow', GANG, (250, 306, 1536, 480), {'sit': 1, 'push': 6, 'up': 8, 'top': 9, 'land': 10, 'rest': 7}, 1.4, (220, 196))
    cast('enemies', 'mallow', GANG, (250, 482, 1536, 640), {'laugh': 5, 'dizzy': 8}, 1.4, (220, 196))
    cast('enemies', 'cupcake', GANG, (250, 650, 1536, 805), {f'walk-{i}': i + 5 for i in range(1, 8)}, 1.4, (230, 210))
    cast('enemies', 'cupcake', GANG, (250, 805, 1536, 965), {'crouch': 1, 'slide-1': 4, 'slide-2': 5, 'chomp': 4, 'dizzy': 8}, 1.4, (230, 210))
    print(f'total {art.total / 1e6:.2f} MB')


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main()
