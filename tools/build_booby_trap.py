"""
Pictures for Booby Trap Blitz (the first Christmas movie level, Home Alone): the house at night, wooden, red, stone and roof floors,
bookshelf ledges, furniture, paint cans, toy cars, glass ornaments, the swinging paint can, the falling iron (it lands standing, as it hung), the bookshelf that tips over,
Harry, Marv, the tarantula, feathers, and Kevin, who is the player in this level (a running boy instead of a reindeer).

    python tools/build_booby_trap.py --out assets/game
    python tools/build_borders.py --out assets/game kevin          then the plain off-white border around Kevin, like the reindeer

Reads assets/source/2026-12-17-batch10. Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image
import build_game_art as art
import build_heroes as heroes
import build_frostbite_caverns as ice
import build_thin_ice as lake
import build_workshop_mayhem as shop

SHEETS = os.path.join(art.SRC, '2026-12-17-batch10')
GROUND, BACK, FX, PROPS, GANG, TRAPS = ('movie-01-house-ground-stairs-roofs-shelves-basement', 'movie-02-house-at-night-backdrop', 'movie-03-feathers-paint-splash-ornament-crash-bonk-snow',
                                        'movie-04-house-props-furniture-toys-spider', 'movie-05-burglars-kid-spider', 'movie-06-traps-paint-cans-iron-icy-stairs-toy-car-bookshelf')
ice.SHEETS = shop.SHEETS = SHEETS
piece, sheet, cast = ice.piece, ice.sheet, shop.cast


def backdrop():
    """The house at night, cut through the middle of the moon and mirrored: one moon between two houses."""
    a = sheet(BACK, (0, 0, 1672, 941)); r, g, b = (a[..., i].astype(int) for i in range(3))
    moon = (r > 185) & (g > 185) & (b > 185); moon[150:] = False; moon[:, :1100] = False; moon[:, 1360:] = False
    x = int(np.median(np.nonzero(moon)[1])); a = a[:, :x]
    im = art.resize(Image.fromarray(np.concatenate([a, a[:, ::-1]], 1)), h=640); art.save(im, 'backgrounds/house', 78); print('  house', im.size, 'moon at', x)


def ledge():
    """Bookshelves full of books, as thin ledges."""
    for side, box in (('left', (23, 545, 90, 643)), ('mid', (80, 545, 230, 643)), ('right', (215, 545, 282, 643))):
        a = np.asarray(ice.get(GROUND, box))
        if side == 'mid': a = lake.cut.make_seamless(a[:, 10:-10], overlap=range(20, 60))
        im = ice.sharper(art.resize(Image.fromarray(np.ascontiguousarray(a)), h=84), 1.2); c = Image.new('RGBA', (im.width, 104)); c.paste(im, (0, 16)); art.save(c, f'terrain/hshelf-{side}'); print('  hshelf', side, c.size)


def several(names, src, region, w):
    """Several drawings that sit close together in one box (the paint cans, the ornaments), in reading order."""
    pairs, n = heroes.frames(src, region, list(range(1, len(names) + 1)), False, SHEETS)
    for name, (solid, _) in zip(names, pairs):
        im = Image.fromarray(solid); k = w / im.width; im = ice.sharper(art.resize(im, w=w), k); art.save(im, name); print(' ', name, im.size)


def lower(a, wide=34):
    """The paint can without its long rope: from the first row that is wider than the rope (the handle)."""
    rows = (a[..., 3] > 90).sum(1); top = np.nonzero(rows > wide)[0][0]; return a[max(0, top - 10):]


def chest(a):
    """Middle of the head and chest from side to side, and the soles of the feet: arms and legs swing, the body stays put."""
    solid = a[..., 3] > 60; rows = np.nonzero(solid.any(1))[0]; top, low = rows[0], rows[-1]
    return np.nonzero(solid[top:top + int((low - top) * .45)])[1].mean(), low + 1


def kevin():
    """The boy, facing right like the reindeer, on the same 330x250 canvas with his feet where theirs are, so the rules fit him too.
    He has running, cheering and slingshot drawings, but none of falling over: those are his standing drawing tipped over backwards."""
    region, scale = (30, 600, 1774, 770), 1.24
    pairs, n = heroes.frames(GANG, region, list(range(1, 13)), False, SHEETS); print(f'  kevin: {n} drawings in the row')
    pic = {i + 1: Image.fromarray(s) for i, (s, _) in enumerate(pairs)}

    def place(im, canvas, at, where=chest):
        a = np.asarray(im); spot = where(a); im = ice.sharper(art.resize(im, w=round(a.shape[1] * scale)), scale)
        x, y = round(at[0] - spot[0] * scale), round(at[1] - spot[1] * scale); out = Image.new('RGBA', canvas); out.alpha_composite(im, (max(0, x), max(0, y)))
        if x < 0 or y < 0 or x + im.width > canvas[0] or y + im.height > canvas[1]: print('    !! does not fit', (x, y), im.size)
        return out

    for k, i in enumerate((3, 4, 5, 6), 1): art.save(place(pic[i], (330, 250), (165, 214)), f'heroes/kevin/gallop-{k}')
    for k, i in enumerate((12, 11, 12, 10), 1): art.save(place(pic[i], (260, 300), (130, 292)), f'heroes/kevin/victory-{k}')
    stand = pic[2]
    for k, turn in enumerate((16, 42, 70, 90), 1):                      # tips over backwards, and ends up on his back
        im = stand.rotate(turn, expand=True, resample=Image.BICUBIC); im = im.crop(im.getbbox())
        a = np.asarray(im); art.save(place(im, (330, 250), (165, 244), lambda a: (a.shape[1] / 2, a.shape[0])), f'heroes/kevin/crash-{k}')
    art.save(place(pic[1], (173, 260), (86, 250)), 'heroes/kevin/portrait')
    print('  kevin: 4 running, 4 cheering, 4 falling over')


def feathers():
    """A burst of feathers, for a burglar who has been landed on."""
    lake.film('feather', FX, (0, 182), [40, 230, 440, 670, 900, 1135, 1380, 1590, 1774], (260, 200))


def main():
    print('scenery'); backdrop()
    for name, box, h in [('htree-1', (6, 6, 253, 315), 360), ('htree-2', (257, 29, 566, 315), 300), ('htree-3', (567, 27, 707, 315), 300), ('hstairs', (722, 0, 1085, 315), 330),
                         ('hfire', (1094, 4, 1419, 315), 300), ('hwindow', (1425, 34, 1655, 303), 230), ('hlamp', (1651, 54, 1770, 311), 250), ('hchair', (8, 324, 210, 510), 170),
                         ('hsofa', (209, 337, 552, 505), 160), ('hside', (565, 326, 723, 505), 170), ('hpoinsettia', (731, 341, 875, 503), 150), ('hbooks', (891, 323, 1109, 512), 190),
                         ('hclock', (1149, 317, 1256, 526), 290), ('hpicture', (1319, 312, 1540, 505), 170), ('hwreath', (1579, 321, 1758, 509), 170), ('hfridge', (12, 513, 157, 736), 280),
                         ('hoven', (170, 571, 312, 736), 220), ('hsink', (319, 514, 658, 735), 260), ('hisland', (665, 547, 867, 723), 200), ('hpans', (875, 514, 1053, 702), 190),
                         ('htable', (1067, 538, 1393, 722), 220)]:
        piece('scenery/' + name, PROPS, box, h=h)
    print('ground')
    lake.skin('hwood', GROUND, ((11, 13, 111, 133), (100, 13, 330, 133), (242, 13, 342, 133)), 1.6, quiet=.45)
    lake.skin('hred', GROUND, ((408, 145, 488, 266), (440, 145, 600, 266), (550, 145, 630, 266)), 1.6, quiet=.45)
    lake.skin('hstone', GROUND, ((23, 656, 113, 771), (95, 656, 270, 771), (198, 656, 288, 771)), 1.6, quiet=.45)
    lake.skin('hroof', GROUND, ((12, 423, 92, 534), (70, 423, 215, 534), (165, 423, 245, 534)), 1.6, quiet=.45)
    ledge()
    print('dangers')
    several([f'hazards/hpaint-{i}' for i in range(1, 5)], PROPS, (20, 744, 540, 878), 112)
    piece('hazards/htoy-1', PROPS, (675, 744, 902, 866), w=190)
    piece('hazards/htoy-2', PROPS, (917, 735, 1131, 862), w=190)
    piece('hazards/htoy-3', PROPS, (1145, 743, 1342, 856), w=190)
    several([f'hazards/hball-{i}' for i in range(1, 5)], PROPS, (1415, 518, 1770, 654), 96)
    a = lower(np.asarray(ice.get(TRAPS, (25, 0, 122, 205)))); im = ice.sharper(art.resize(Image.fromarray(np.ascontiguousarray(a)), w=116), 1.2); art.save(im, 'hazards/pcan'); print('  hazards/pcan', im.size)
    piece('hazards/iron-hang', TRAPS, (53, 224, 173, 340), w=124)
    piece('hazards/iron-fall', TRAPS, (526, 238, 637, 395), w=110)
    for k, box in enumerate([(10, 670, 187, 876), (203, 669, 382, 875), (396, 671, 579, 875), (581, 669, 774, 875), (759, 670, 965, 875), (945, 671, 1157, 875),
                             (1198, 671, 1363, 822), (1346, 726, 1559, 871), (1557, 776, 1770, 873)], 1):
        cast('hazards', 'bshelf', TRAPS, box, {k: 1}, 1.3, (360, 290), where=shop.bottom, at=(180, 286), flip=True)
    print('objects')
    piece('objects/hpad-1', PROPS, (8, 324, 210, 510), w=170)
    print('effects'); feathers()
    print('enemies')
    cast('enemies', 'harry', GANG, (0, 0, 1774, 166), {'walk-1': 1, 'walk-2': 2, 'walk-3': 3, 'walk-4': 2, 'run-1': 4, 'run-2': 6, 'shock': 9}, 1.32, (300, 220))
    cast('enemies', 'harry', GANG, (0, 160, 1774, 320), {'slip': 2}, 1.32, (300, 220), at=(130, 216))
    cast('enemies', 'marv', GANG, (20, 320, 1774, 472), {'walk-1': 1, 'walk-2': 2, 'walk-3': 3, 'slide-1': 5, 'slide-2': 6, 'slide-3': 7, 'crouch': 8, 'shock': 9}, 1.55, (300, 240))
    cast('enemies', 'marv', GANG, (20, 462, 1774, 606), {'slip': 2}, 1.55, (300, 240))
    cast('enemies', 'spider', GANG, (20, 758, 1774, 882), {'rest': 1, 'sit': 3, 'push': 6, 'up': 7, 'top': 8, 'land': 9}, 1.15, (290, 160))
    print('the boy'); kevin()


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
