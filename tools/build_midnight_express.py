"""
Pictures for level 11, Midnight Express: the moonlit rooftops, knitted roofs and wooden beams, chimneys with smoke, big chimney stacks,
swinging lanterns, falling ornaments, presents with wings, the cat, the owl and the postman elf.

    python tools/build_midnight_express.py --out assets/game

Reads assets/source/2026-12-17-batch9 (and the rooftop sheet in batch8). Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image
import build_game_art as art
import build_frostbite_caverns as ice
import build_thin_ice as lake
import build_workshop_mayhem as shop

SHEETS = os.path.join(art.SRC, '2026-12-17-batch9')
SCENE, ROOF, GANG, SKY, HOUSES = 'midnight-01-rooftops-scene', 'midnight-02-roof-ground-railings-slopes-ledges', 'midnight-03-cat-owl-gift-elf', 'midnight-04-smoke-moon-stars-snow-wind', 'midnight-05-houses-clock-tower-chimneys-dormers'
CHIMNEYS = '../2026-12-17-batch8/rooftops-01-chimneys-lights-lanterns-falling-ornaments-flying-gifts'      # the one sheet for this level that came with the earlier batch
ice.SHEETS = shop.SHEETS = SHEETS
piece, sheet, cast = ice.piece, ice.sheet, shop.cast


def backdrop():
    """The painting and its mirror image side by side: both joins match, so it can scroll for ever.
    It is cut through the middle of the moon (x 1343), so the two halves make one round moon instead of two moons side by side."""
    a = sheet(SCENE, (0, 0, 1343, 941)); im = art.resize(Image.fromarray(np.concatenate([a, a[:, ::-1]], 1)), h=640); art.save(im, 'backgrounds/midnight', 78); print('  midnight', im.size)


def beam(name, box, cut, h):
    """A ledge from a wooden beam: left end, middle (repeats), right end."""
    a = np.asarray(ice.get(ROOF, box)); ys, xs = np.nonzero(a[..., 3] > 60); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; w = a.shape[1]
    for side, b in dict(left=a[:, :cut], mid=lake.cut.make_seamless(a[:, w // 2 - 90:w // 2 + 90], overlap=range(16, 40)), right=a[:, w - cut:]).items():
        im = ice.sharper(art.resize(Image.fromarray(np.ascontiguousarray(b)), h=h), 1.5); c = Image.new('RGBA', (im.width, h + 24)); c.paste(im, (0, 20)); art.save(c, f'terrain/{name}-{side}'); print('  ', name, side, c.size)


def middle(a):
    """Middle of a flying drawing: wings go up and down, the body stays put."""
    ys, xs = np.nonzero(a[..., 3] > 60); return xs.mean(), (ys.min() + ys.max()) / 2


def main():
    print('scenery'); backdrop()
    for name, box, h in [('mhouse-1', (15, 34, 457, 390), 400), ('mhouse-2', (469, 129, 764, 393), 320), ('mclock', (775, 8, 967, 398), 420), ('mhall', (987, 83, 1432, 398), 360), ('mhouse-3', (1444, 56, 1755, 397), 380),
                         ('mturret-1', (1534, 595, 1633, 767), 200), ('mturret-2', (1643, 594, 1748, 775), 200), ('mfence-1', (30, 788, 345, 871), 110), ('mfence-2', (374, 792, 704, 871), 110), ('mlights', (733, 781, 1021, 871), 110),
                         ('mdormer-1', (818, 436, 1014, 597), 170), ('mdormer-2', (1036, 439, 1229, 601), 170), ('mdormer-3', (1252, 430, 1485, 599), 170), ('mdormer-4', (1507, 429, 1734, 588), 170)]:
        piece('scenery/' + name, HOUSES, box, h=h)
    print('ground')
    lake.skin('roof', ROOF, ((1447, 13, 1598, 127), (1228, 18, 1422, 128), (1615, 13, 1769, 126)), 1.9)
    lake.skin('roof2', ROOF, ((1447, 13, 1598, 127), (748, 11, 1204, 129), (1615, 13, 1769, 126)), 1.9)
    beam('beam', (16, 157, 600, 254), 46, 104)
    print('dangers')
    for name, src, box, w in [('chim-1', CHIMNEYS, (41, 135, 219, 318), 120), ('chim-2', CHIMNEYS, (256, 80, 414, 317), 104), ('chim-3', CHIMNEYS, (441, 69, 656, 318), 150), ('chim-brick', HOUSES, (616, 422, 763, 611), 104),
                              ('stack-1', CHIMNEYS, (672, 5, 933, 317), 300), ('stack-2', CHIMNEYS, (954, 50, 1170, 318), 260), ('stack-3', CHIMNEYS, (1210, 41, 1405, 317), 240), ('stack-4', CHIMNEYS, (1442, 3, 1715, 317), 300),
                              ('lantern', CHIMNEYS, (812, 428, 902, 530), 100), ('ornfall-hang', CHIMNEYS, (30, 533, 118, 646), 90), ('ornfall-fall', CHIMNEYS, (293, 529, 379, 681), 90), ('ornfall', CHIMNEYS, (548, 556, 659, 682), 112)]:
        piece('hazards/' + name, src, box, w=w)
    print('effects')
    lake.film('smoke', SKY, (0, 200), (0, 175, 368, 558, 766, 965, 1164, 1358, 1536), (200, 200), floor=194)      # a puff that grows: the small ones are too small for cast()
    print('enemies')
    cast('enemies', 'cat', GANG, (20, 0, 1536, 126), {f'walk-{i}': i for i in range(1, 9)}, 1.25, (220, 160))
    cast('enemies', 'cat', GANG, (20, 120, 1536, 246), {'laugh': 6}, 1.25, (220, 160))
    cast('enemies', 'cat', GANG, (20, 228, 1536, 352), {'dizzy': 6, 'stand': 8}, 1.25, (220, 160))
    cast('enemies', 'owl', GANG, (0, 352, 1536, 462), {f'fly-{i}': i for i in range(1, 8)}, 1.15, (230, 140), where=middle, at=(115, 70))
    cast('enemies', 'owl', GANG, (0, 450, 1536, 562), {f'dive-{i}': i for i in range(1, 8)}, 1.15, (230, 140), where=middle, at=(115, 70))
    cast('enemies', 'owl', GANG, (0, 556, 1536, 664), {'shout': 2, 'dizzy': 4, 'laugh': 5}, 1.15, (230, 140), where=middle, at=(115, 70))
    cast('enemies', 'giftbird', CHIMNEYS, (0, 700, 1774, 870), {f'fly-{i}': i for i in range(1, 8)}, .9, (220, 150), where=middle, at=(110, 75))
    cast('enemies', 'postelf', GANG, (0, 665, 1536, 790), {f'run-{i}': i for i in range(1, 9)}, 1.3, (220, 180))
    cast('enemies', 'postelf', GANG, (0, 780, 1110, 905), {'wind-1': 1, 'wind-2': 2, 'throw': 3}, 1.3, (220, 180))
    cast('enemies', 'postelf', GANG, (0, 903, 1536, 1024), {'idle-1': 1, 'cheer': 2, 'idle-2': 3, 'shock': 4, 'dizzy': 6}, 1.3, (220, 180))
    print(f'total {art.total / 1e6:.2f} MB')


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main()
