"""
Pictures for level 8, Blizzard Blitz: the storm, the avalanche, rolling wool ball, falling ice, snow that bursts open, rope bridges, stone cliffs.

    python tools/build_blizzard_blitz.py --out assets/game

Reads assets/source/2026-12-17-batch7, and the stone and the bridges from batch6. Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
import cut_assets as cut
import build_game_art as art
import build_frostbite_caverns as ice
import build_thin_ice as lake

NEW, OLD = (os.path.join(art.SRC, '2026-12-17-' + b) for b in ('batch7', 'batch6'))
SCENE, WIND, VILLAGE, SLIDE, WOOL = '01-stormy-mountains-scene', '02-wind-snow-drift-burst', '03-bent-trees-buried-cabins-scenery', '04-snowball-avalanche-falling-ice-terrain', '06-blue-sweater-terrain'
ice.SHEETS = NEW
piece, sheet = ice.piece, ice.sheet


def film(out, name, row, columns, size, floor=None):
    """Like film() of level 7, but slivers of the neighbouring drawing that stick into the box are taken out first."""
    for i, (x0, x1) in enumerate(zip(columns, columns[1:]), 1):
        a = lake.raw(name, (x0, row[0], x1, row[1])).copy(); lab, n = nd.label(a[..., 3] > 8); area = nd.sum(lab > 0, lab, range(1, n + 1)); rim = set(np.unique(np.r_[lab[:, :3].ravel(), lab[:, -3:].ravel(), lab[:3].ravel()])) - {0}
        a[np.isin(lab, [k for k in rim if area[k - 1] < area.max() * .3])] = 0; ys, xs = np.nonzero(a[..., 3] > 60); cx = (xs.min() + xs.max()) / 2; y = size[1] - (floor - row[0]) if floor else size[1] / 2 - (ys.min() + ys.max()) / 2
        big = Image.new('RGBA', (size[0] + 600, size[1] + 600)); big.alpha_composite(Image.fromarray(a), (round(size[0] / 2 - cx) + 300, round(y) + 300)); art.save(big.crop((300, 300, 300 + size[0], 300 + size[1])), f'effects/{out}-{i}')
    print('  ', out, size)


def backdrop():
    """The painting and its mirror image side by side: both joins match, so it can scroll for ever."""
    a = sheet(SCENE, (0, 0, 1672, 941)); im = art.resize(Image.fromarray(np.concatenate([a, a[:, ::-1]], 1)), h=640); art.save(im, 'backgrounds/storm-peaks', 78); print('  storm-peaks', im.size)


def cliff():
    """Snow on dark stone. Extra deep, because on a slope you can see further down."""
    tall = 420
    for side, box in (('left', (14, 348, 120, 560)), ('mid', (218, 348, 492, 560)), ('right', (398, 348, 492, 560))):
        a = np.asarray(ice.get(WOOL, box))
        if side == 'mid': a = cut.make_seamless(a[:, 16:-16], overlap=range(24, 80))
        im = art.resize(Image.fromarray(a), h=round(a.shape[0] * 1.9)).filter(ImageFilter.UnsharpMask(1.8, 80, 2)); c = Image.new('RGBA', (im.width, tall)); c.paste(im, (0, 20)); low = np.asarray(c).copy(); full = min(tall, 20 + im.height - 14)
        for y in range(full, tall): low[y] = low[full - 40 + (y - full) % 36]
        soft = np.clip((np.arange(tall)[:, None] - 90) / 70, 0, 1) * .42; low[..., :3] = (low[..., :3] * (1 - soft[..., None])).astype(np.uint8); out = Image.fromarray(low)
        art.save(out if side == 'mid' else art.feather(out, 'right' if side == 'left' else 'left', 40), f'terrain/stone-{side}'); print('  stone', side, out.size)


def bridges():
    """Rope bridges. Posts and ropes are dimmed: they are behind him, not something to jump over."""
    for n, box, w in ((1, (272, 568, 542, 712), 540), (2, (844, 568, 1214, 712), 760)):
        im = ice.sharper(art.resize(ice.get(WOOL, box, True), w=w), 1.9); a = np.asarray(im).astype(np.float32).copy(); deck = int(im.height * .40)
        k = np.clip((deck + 8 - np.arange(im.height)) / 16, 0, 1)[:, None, None] * .5; a[..., :3] = a[..., :3] * (1 - k) + np.array([30, 34, 84]) * k; art.save(Image.fromarray(a.astype(np.uint8)), f'terrain/rope-{n}'); print('  rope', n, im.size, 'deck', deck)


def ball():
    """Only the ball itself, so it can roll: everything outside the circle goes."""
    a = np.asarray(lake.raw(SLIDE, (1010, 10, 1250, 230))).copy(); cx, cy, r = 1146 - 1010, 123 - 10, 99; y, x = np.mgrid[:a.shape[0], :a.shape[1]]; d = np.hypot(x - cx, y - cy)
    a[..., 3] = (a[..., 3] * np.clip(r + .5 - d, 0, 1)).astype(np.uint8); im = Image.fromarray(a).crop((cx - r, cy - r, cx + r, cy + r)); im = ice.sharper(art.resize(im, w=250), 1.3); art.save(im, 'hazards/woolball'); print('  woolball', im.size)


def main():
    print('land'); backdrop(); ice.SHEETS = OLD; cliff(); bridges(); ice.SHEETS = NEW
    print('dangers'); ball()
    piece('hazards/barrier', SLIDE, (566, 790, 884, 988), w=270, holes=True); piece('hazards/ice-tower', SLIDE, (1248, 750, 1530, 990), h=420); piece('hazards/snowblocks', SLIDE, (304, 770, 558, 986), h=200)
    piece('hazards/ice-shelf', SLIDE, (24, 500, 164, 655), h=360); piece('hazards/wreck', VILLAGE, (1396, 325, 1768, 468), w=260); piece('hazards/storm-flake', WIND, (1376, 140, 1508, 282), h=250)
    piece('hazards/icefall', SLIDE, (1344, 626, 1520, 728), w=230)
    for i, (x0, x1) in enumerate(((24, 164), (196, 336), (368, 508), (546, 684), (736, 868), (932, 1058), (1142, 1256)), 1):                   # the shelf of ice on its own, from whole to nearly gone
        a = lake.raw(SLIDE, (x0, 500, x1, 700)); lab = np.asarray(ice.get(SLIDE, (x0, 500, x1, 655 if i < 4 else 645))); im = art.resize(Image.fromarray(lab), w=round(lab.shape[1] * 1.8)); art.save(ice.sharper(im, 1.8), f'hazards/shelf-{i}'); print('  shelf', i, im.size)
    print('snow that moves')
    film('gale', WIND, (10, 142), (576, 770, 971, 1168, 1352, 1536), (230, 140)); film('snowburst', WIND, (655, 800), (0, 170, 365, 560, 762, 960, 1155, 1345, 1536), (200, 146), floor=798); film('drift', WIND, (464, 642), (0, 178, 365, 558, 756, 953, 1148, 1346, 1536), (206, 190), floor=638)
    film('avalanche', SLIDE, (258, 468), (0, 152, 317, 486, 667, 859, 1057, 1284, 1536), (260, 212), floor=466)
    print('scenery'); V = VILLAGE
    for name, box, h in [('bent-1', (6, 6, 284, 238), 400), ('bent-2', (294, 6, 560, 238), 400), ('bent-3', (572, 6, 852, 238), 400), ('bent-4', (832, 78, 1030, 238), 290), ('firs', (1290, 18, 1768, 238), 380), ('buried-1', (6, 232, 452, 468), 360), ('buried-2', (464, 272, 944, 468), 310), ('buried-3', (956, 326, 1382, 468), 230),
                         ('crag-1', (8, 586, 386, 722), 230), ('crag-2', (402, 590, 638, 722), 230), ('crag-3', (652, 618, 870, 722), 180), ('snowhill-1', (6, 472, 486, 584), 190), ('snowhill-2', (498, 484, 876, 584), 170)]: piece('scenery/' + name, V, box, h=h)
    piece('scenery/flag', WIND, (1048, 828, 1262, 1000), h=300); piece('scenery/cornice', SLIDE, (886, 808, 1244, 988), h=250); piece('scenery/snowcliff', SLIDE, (8, 760, 300, 986), h=290)
    print(f'total {art.total / 1e6:.2f} MB')


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main()
