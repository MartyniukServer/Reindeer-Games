"""
Pictures for level 7, Thin Ice: penguin, seal, the yeti who pushes ice cubes, breaking ice, floes, the frozen lake.

    python tools/build_thin_ice.py --out assets/game

Reads assets/source/2026-12-17-batch6, and snowball, cube and crystals from batch5. Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
import cut_assets as cut
import build_game_art as art
import build_frostbite_caverns as ice

NEW, OLD = (os.path.join(art.SRC, '2026-12-17-' + b) for b in ('batch6', 'batch5'))
LAKE, SPLASH, LAND, GANG, SHORE, WOOL, BLOCKS = '01-frozen-lake-layers', '02-crack-splash-shatter-ripple', '03-ice-terrain-breaking', '04-penguin-seal-yeti-pusher', '05-lake-scenery', '06-blue-sweater-terrain', '07-cracking-ice-snowballs-blocks'
ice.SHEETS, ice.GANG = NEW, GANG
piece, enemy, sheet = ice.piece, ice.enemy, ice.sheet


def pom(a):
    """The bobble on the hat: it stays put while arms and legs swing."""
    y, x = np.nonzero(a[..., 3] > 90); return x[y < y.min() + 10].mean(), a.shape[0]


def ring(a):
    """Middle of the ice ring around a seal hole."""
    y, x = np.nonzero(a[..., 3] > 90); low = x[y > a.shape[0] * .8]; return (low.min() + low.max()) / 2, a.shape[0]


def raw(name, box, glow=False):
    """Everything in a box, loose drops and splinters included."""
    rgb = sheet(name, box); return cut.matte_glow(rgb) if glow else cut.matte_black(rgb, floor=12, guard=1)


def film(out, name, row, columns, size, floor=None, glow=False):
    """Frames of an effect on one canvas. floor = row of the sheet that must lie at the bottom (else they are centred)."""
    for i, (x0, x1) in enumerate(zip(columns, columns[1:]), 1):
        a = raw(name, (x0, row[0], x1, row[1]), glow); ys, xs = np.nonzero(a[..., 3] > 60); cx = (xs.min() + xs.max()) / 2; y = size[1] - (floor - row[0]) if floor else size[1] / 2 - (ys.min() + ys.max()) / 2
        c = Image.new('RGBA', size); big = Image.new('RGBA', (size[0] + 600, size[1] + 600)); big.alpha_composite(Image.fromarray(a), (round(size[0] / 2 - cx) + 300, round(y) + 300)); c = big.crop((300, 300, 300 + size[0], 300 + size[1])); art.save(c, f'effects/{out}-{i}')
    print('  ', out, size)


def skin(name, src, boxes, k, quiet=.34):
    """Sweater ground from three drawings (left end, middle, right end): the same shape as ground() in build_frostbite_caverns.py."""
    tall = 270
    for side, box in zip(('left', 'mid', 'right'), boxes):
        a = np.asarray(ice.get(src, box))
        if side == 'mid': a = cut.make_seamless(a[:, 14:-14], overlap=range(24, 80))
        im = art.resize(Image.fromarray(a), h=round(a.shape[0] * k)).filter(ImageFilter.UnsharpMask(1.8, 80, 2)); c = Image.new('RGBA', (im.width, tall)); c.paste(im, (0, 20)); low = np.asarray(c).copy(); full = 20 + im.height - 12
        for y in range(full, tall): low[y] = low[full - 30 + (y - full) % 26]
        soft = np.clip((np.arange(tall)[:, None] - 100) / 60, 0, 1) * quiet; low[..., :3] = (low[..., :3] * (1 - soft[..., None])).astype(np.uint8); out = Image.fromarray(low)
        art.save(out if side == 'mid' else art.feather(out, 'right' if side == 'left' else 'left', 40), f'terrain/{name}-{side}'); print('  ', name, side, out.size)


def lake():
    """The painting and its mirror image side by side: both joins match, so it can scroll for ever. The big trees at its edges stay out."""
    two = lambda a: Image.fromarray(np.concatenate([a, a[:, ::-1]], 1))
    im = art.resize(two(sheet(LAKE, (196, 0, 1556, 446))), h=640); art.save(im, 'backgrounds/frozen-lake', 78); print('  frozen-lake', im.size)
    im = art.resize(two(sheet(LAKE, (34, 836, 1638, 932))), h=130).convert('RGBA'); a = np.asarray(im).copy(); a[..., 3] = (np.clip(np.arange(130) / 60, 0, 1)[:, None] * 255).astype(np.uint8); art.save(Image.fromarray(a), 'backgrounds/lake-ice', 78); print('  lake-ice', im.size)


def main():
    print('enemies')
    bird = dict(scale=1.5, canvas=(230, 190), where=ice.body, at=(115, 186))
    enemy('pingu', (0, 138, 1536, 262), {f'walk-{i}': i for i in range(1, 11)}, **bird)
    enemy('pingu', (0, 254, 1536, 400), {'squat': 1, 'up': 2, 'top': 3, 'glide': 4, 'down': 5, 'land': 6, 'rest': 7, 'laugh-1': 9, 'laugh-2': 10}, **bird)
    enemy('seal', (0, 403, 1536, 517), {'low': 1, 'peek': 2, 'up-1': 3, 'up-2': 4, 'up-3': 5, 'laugh': 7, 'dive': 8, 'hole': 10}, scale=1.75, canvas=(280, 206), where=ring, at=(140, 202))
    enemy('slider', (0, 520, 1536, 612), {f'slide-{i}': i for i in range(2, 7)} | {'rest': 1, 'happy': 8}, scale=1.65, canvas=(350, 150), where=ice.body, at=(180, 146))
    yeti = dict(scale=1.9, canvas=(350, 300), at=(180, 296))
    enemy('pusher', (0, 614, 880, 764), {'happy': 1, 'walk-1': 3, 'walk-2': 4, 'walk-3': 5, 'walk-4': 6}, where=pom, **yeti)
    enemy('pusher', (0, 760, 1536, 906), {'laugh-1': 1, 'laugh-2': 2, 'laugh-3': 3, 'idle-1': 9, 'idle-2': 10}, where=pom, **yeti)
    enemy('pusher', (0, 760, 1536, 906), {'shock': 5, 'dizzy': 6, 'sit': 8}, where=ice.body, **yeti)
    enemy('pusher', (876, 614, 1394, 764), {'push-1': 1, 'push-2': 2, 'push-3': 3}, scale=1.9, canvas=(420, 300), where=pom, at=(285, 296))
    print('dangers')
    piece('hazards/cube', LAND, (1190, 480, 1345, 641), h=190); piece('hazards/lake-rock', SHORE, (1335, 518, 1527, 630), h=160)
    art.save(ice.sharper(art.resize(ice.get(GANG, (1426, 668, 1526, 762)), h=142), 1.6).transpose(Image.FLIP_LEFT_RIGHT), 'hazards/slidecube'); piece('hazards/skyfloe', LAND, (421, 446, 711, 664), w=520); piece('hazards/berg', SHORE, (1082, 299, 1296, 474), h=420)
    ice.SHEETS = OLD
    piece('hazards/snowroll', BLOCKS, (1506, 14, 1724, 220), h=300)
    piece('hazards/lake-crystal', BLOCKS, (1322, 478, 1488, 648), h=230); piece('hazards/ice-teeth', BLOCKS, (646, 536, 818, 648), h=160)
    ice.SHEETS = NEW
    print('ice')
    for n, (x0, x1, w) in enumerate(((664, 829, 330), (832, 1091, 500), (1101, 1573, 900)), 1):                     # three lengths, each whole, cracked and broken on the same canvas
        for state, y in enumerate((14, 160, 306), 1):
            a = raw(LAND, (x0, y, x1, y + 132)); art.save(ice.sharper(art.resize(Image.fromarray(a), w=w), 1.4), f'terrain/thin-{n}-{state}')
    for n, box, w in ((1, (724, 447, 919, 576), 384), (2, (421, 446, 711, 664), 580), (3, (25, 448, 411, 685), 760)): piece(f'terrain/floe-{n}', LAND, box, w=w)
    skin('lake', LAND, ((166, 14, 286, 146), (1104, 14, 1570, 146), (536, 14, 656, 146)), 1.9); skin('shore', WOOL, ((187, 6, 300, 130), (190, 6, 475, 130), (364, 6, 477, 130)), 2.05)
    print('scenery'); lake()
    for name, box, h, src in [('fishhut-1', (16, 0, 460, 292), 330, SHORE), ('fishhut-2', (503, 5, 981, 293), 320, SHORE), ('tackle', (1010, 50, 1293, 294), 250, SHORE), ('lantern-post', (1324, 10, 1514, 291), 290, SHORE), ('ice-arch', (10, 299, 393, 479), 290, SHORE),
                              ('ice-peaks', (413, 296, 729, 476), 300, SHORE), ('ice-peaks-2', (1082, 299, 1296, 474), 290, SHORE), ('boulder-1', (7, 485, 324, 640), 200, SHORE), ('boulder-2', (351, 478, 728, 650), 210, SHORE), ('boulder-3', (745, 493, 1017, 642), 200, SHORE),
                              ('reeds-1', (17, 641, 325, 854), 230, SHORE), ('reeds-2', (351, 687, 577, 852), 190, SHORE), ('reeds-3', (623, 655, 857, 852), 230, SHORE), ('berries-1', (1065, 637, 1289, 851), 230, SHORE), ('berries-2', (1331, 671, 1514, 840), 190, SHORE), ('island', (618, 728, 926, 820), 170, LAKE)]:
        piece('scenery/' + name, src, box, h=h, holes=600 if name == 'ice-arch' else False)
    print('effects'); cols = (0, 203, 400, 606, 822, 1066, 1279, 1536)
    film('splash', SPLASH, (222, 392), cols, (236, 176), floor=386); film('crack', SPLASH, (4, 218), (0, 203, 405, 600, 815, 1032, 1272, 1536), (250, 214)); film('shatter', SPLASH, (424, 604), (0, 190, 400, 617, 835, 1066, 1303, 1536), (236, 190)); film('ripple', SPLASH, (628, 748), cols, (220, 112), glow=True)
    print(f'total {art.total / 1e6:.2f} MB')


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main()
