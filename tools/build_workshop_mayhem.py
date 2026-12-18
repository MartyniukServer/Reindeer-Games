"""
Pictures for level 9, Workshop Mayhem: the toy factory, metal and crate floors, conveyor belts, presses, hammers, gears,
the nutcracker, the toy robot, the jester elf who throws presents, and the jack-in-the-box.

    python tools/build_workshop_mayhem.py --out assets/game

Reads assets/source/2026-12-17-batch8. Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import build_game_art as art
import build_frostbite_caverns as ice
import build_heroes as heroes
import build_thin_ice as lake

SHEETS = os.path.join(art.SRC, '2026-12-17-batch8')
SCENE, LAND, GANG, MACHINES, PROPS = 'workshop-01-scene', 'workshop-02-crates-metal-blocks-belts-tables-swings', 'workshop-03-nutcracker-robot-elf-jack-in-box', 'workshop-04-gears-press-hammer-ornament-gift-spikes', 'workshop-06-shelves-benches-machines-props'
ice.SHEETS = SHEETS
piece, sheet = ice.piece, ice.sheet


def bottom(a):
    """Middle of the feet, or of the box he stands in: only the lowest rows count, so arms and heads that swing about do not move him."""
    rows = np.nonzero((a[..., 3] > 60).any(1))[0]; low = a[rows[-1] - 24:rows[-1] + 1, :, 3] > 60
    return np.nonzero(low)[1].mean(), rows[-1] + 1


def green_foot(a):
    """The hammer's green stand: the hammer swings about, the stand stays put."""
    r, g, b, al = (a[..., i].astype(int) for i in range(4)); m = (g > r + 18) & (g > b + 8) & (al > 200); ys, xs = np.nonzero(m)
    low = ys > np.percentile(ys, 40); return xs[low].mean(), np.nonzero((a[..., 3] > 60).any(1))[0][-1] + 1


def cast(folder, name, src, region, frames, scale, canvas, where=bottom, at=None, flip=True):
    """Frames on one canvas, with the same point always at the same spot, so nothing jitters. Mirrored: enemies look left."""
    at = at or (canvas[0] / 2, canvas[1] - 4)
    pairs, n = heroes.frames(src, region, list(frames.values()), False, SHEETS); print(f'  {name}: {n} drawings in the row')
    for (pose, _), (solid, _) in zip(frames.items(), pairs):
        im = Image.fromarray(solid); im = im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im; a = np.asarray(im); spot = where(a)
        im = ice.sharper(art.resize(im, w=round(a.shape[1] * scale)), scale); x, y = round(at[0] - spot[0] * scale), round(at[1] - spot[1] * scale)
        big = Image.new('RGBA', (canvas[0] + 400, canvas[1] + 400)); big.alpha_composite(im, (x + 200, y + 200)); out = big.crop((200, 200, 200 + canvas[0], 200 + canvas[1]))
        if (np.asarray(big)[..., 3] > 90).sum() != (np.asarray(out)[..., 3] > 90).sum(): print('    !! does not fit', name, pose, (x, y), im.size)
        art.save(out, f'{folder}/{name}-{pose}')


def backdrop():
    """The painting and its mirror image side by side: both joins match, so it can scroll for ever."""
    a = sheet(SCENE, (0, 0, 1672, 941)); im = art.resize(Image.fromarray(np.concatenate([a, a[:, ::-1]], 1)), h=640); art.save(im, 'backgrounds/workshop', 78); print('  workshop', im.size)


def belt():
    """A small conveyor belt for ledges and for the fast stretches: gear, arrows, gear. The arrows are the part that repeats."""
    a = np.asarray(ice.get(LAND, (622, 380, 812, 460)))
    ys, xs = np.nonzero(a[..., 3] > 60); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; w = a.shape[1]
    parts = dict(left=a[:, :58], mid=a[:, 58:w - 58], right=a[:, w - 58:])
    for side, b in parts.items():
        im = ice.sharper(art.resize(Image.fromarray(np.ascontiguousarray(b)), h=104), 1.5); c = Image.new('RGBA', (im.width, 128)); c.paste(im, (0, 20)); art.save(c, f'terrain/belt-{side}'); print('  belt', side, c.size)


def main():
    print('scenery'); backdrop()
    for name, box, h in [('shelves-1', (16, 5, 437, 293), 330), ('shelves-2', (458, 6, 706, 293), 330), ('shelves-3', (726, 5, 968, 293), 330), ('workbench', (997, 4, 1380, 281), 300), ('sewing', (1409, 19, 1756, 281), 280),
                         ('giftbelt-1', (16, 335, 472, 520), 210), ('giftbelt-2', (504, 309, 891, 520), 240), ('machine-1', (919, 287, 1287, 524), 300), ('machine-2', (1313, 337, 1460, 524), 230), ('machine-3', (1473, 287, 1761, 524), 300),
                         ('gifts-1', (25, 537, 306, 708), 190), ('gifts-2', (344, 545, 569, 707), 180), ('barrel', (819, 556, 968, 708), 170), ('sack', (991, 542, 1169, 711), 180), ('toybox', (1197, 543, 1417, 708), 170), ('lantern', (1424, 720, 1520, 875), 190)]:
        piece('scenery/' + name, PROPS, box, h=h)
    for name, box, h in [('gear-tower', (1409, 14, 1650, 291), 320), ('gear-arch', (1405, 295, 1649, 474), 250)]: piece('scenery/' + name, MACHINES, box, h=h)
    print('ground'); lake.skin('metal', LAND, ((19, 201, 122, 337), (294, 201, 453, 338), (931, 202, 1031, 338)), 1.9); lake.skin('crate', LAND, ((25, 35, 125, 170), (283, 37, 438, 171), (915, 38, 1008, 170)), 1.9); belt()
    print('dangers')
    for name, box, h in [('woodbox', (609, 556, 789, 707), 140), ('toolbox', (924, 740, 1067, 858), 128), ('toolbox-red', (1104, 748, 1243, 856), 128), ('spool', (1449, 575, 1590, 703), 124)]: piece('hazards/' + name, PROPS, box, h=h)
    piece('hazards/gear', MACHINES, (31, 8, 196, 172), w=190); piece('hazards/spikes', MACHINES, (1389, 485, 1656, 585), w=230); piece('hazards/spikes-down', MACHINES, (1382, 605, 1660, 732), w=230)
    piece('hazards/bauble', MACHINES, (42, 640, 174, 734), h=150); piece('hazards/present', GANG, (1290, 516, 1378, 580), w=96); piece('hazards/block', LAND, (294, 201, 453, 338), w=150)
    piece('objects/giftpad-1', MACHINES, (47, 803, 170, 914), w=140)
    cast('hazards', 'press', MACHINES, (0, 176, 1400, 360), {str(i): i for i in range(1, 9)}, 1.14, (230, 212), flip=False)
    cast('hazards', 'hammer', MACHINES, (0, 356, 1395, 540), {str(i): i for i in range(1, 9)}, 1.2, (330, 236), where=green_foot, at=(206, 232))
    print('enemies')
    cast('enemies', 'nutcracker', GANG, (200, 25, 1536, 205), {'stand': 1, 'walk-1': 4, 'walk-2': 5, 'walk-3': 6, 'walk-4': 7, 'toot': 10, 'dizzy': 14}, 1.6, (240, 262))
    cast('enemies', 'robot', GANG, (200, 270, 1536, 420), {'stand': 1, 'walk-1': 4, 'walk-2': 5, 'walk-3': 6, 'walk-4': 7, 'crouch': 8, 'laugh': 10, 'dizzy': 14}, 1.55, (230, 222))
    cast('enemies', 'jester', GANG, (200, 495, 1536, 680), {'idle-1': 1, 'idle-2': 2, 'laugh-1': 3, 'laugh-2': 1, 'wind-1': 7, 'wind-2': 9, 'throw': 10, 'shock': 6}, 1.5, (270, 230))
    cast('enemies', 'jester', GANG, (200, 495, 1536, 680), {'cheer': 11}, 1.5, (270, 230), at=(118, 226))
    cast('enemies', 'jack', GANG, (200, 700, 1536, 850), {'shut': 1, 'peek': 4, 'hat': 5, 'scared': 10}, 1.5, (200, 262))
    cast('enemies', 'jack', GANG, (200, 850, 1536, 1002), {'up-1': 7, 'up-2': 8}, 1.5, (200, 262))
    print(f'total {art.total / 1e6:.2f} MB')


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main()
