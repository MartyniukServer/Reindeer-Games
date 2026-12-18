"""
Pictures for level 13, Sweater Overload: four knitted scenes (red, purple, blue, green) that keep taking turns, six sweater grounds,
knitted spikes, peppermint saws, zappers, spiky snowflake mines, blocks with spikes for the flying gates, neon speed arrows, fireworks,
the sweater monster, the angry ornaments and the yarn octopus.

    python tools/build_sweater_overload.py --out assets/game

Reads assets/source/2026-12-17-batch9. Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image
import build_game_art as art
import build_frostbite_caverns as ice
import build_thin_ice as lake
import build_workshop_mayhem as shop
import build_aurora_ascension as sky

SHEETS = os.path.join(art.SRC, '2026-12-17-batch9')
SCENES, GROUND, GANG, DANGER, SPARKLE = ('sweater-01-four-sweater-scenes-and-layers', 'sweater-02-sweater-ground-six-patterns', 'sweater-03-sweater-monster-ornaments-yarn-octopus',
                                         'sweater-04-spikes-saws-sliders-crushers-zappers-arrows', 'sweater-05-fireworks-lights-comet-yarnburst-wind')
ice.SHEETS = shop.SHEETS = SHEETS
piece, sheet, cast = ice.piece, ice.sheet, shop.cast


def backdrops():
    """The four knitted scenes on the first sheet (white lines between them), each with its mirror image beside it so it scrolls for ever."""
    for name, box in [('sw-red', (0, 0, 832, 275)), ('sw-purple', (841, 0, 1672, 275)), ('sw-blue', (0, 285, 832, 555)), ('sw-green', (841, 285, 1672, 555))]:
        a = sheet(SCENES, box); im = art.resize(Image.fromarray(np.concatenate([a, a[:, ::-1]], 1)), h=440); art.save(im, 'backgrounds/' + name, 78); print(' ', name, im.size)


def grounds():
    """Six sweater grounds from the long strips: left end, two repeats of the pattern from the middle, right end. They keep knitting downwards."""
    for name, (x0, y0, x1, y1) in [('swg-red', (12, 9, 787, 131)), ('swg-green', (8, 141, 791, 266)), ('swg-blue', (8, 273, 794, 399)),
                                   ('swg-purple', (6, 412, 797, 535)), ('swg-cream', (5, 540, 797, 667)), ('swg-cane', (6, 677, 792, 803))]:
        lake.skin(name, GROUND, ((x0, y0, x0 + 110, y1), (x0 + 129, y0, x0 + 129 + 286, y1), (x1 - 110, y0, x1, y1)), 1.6, quiet=.45)


def ledge():
    """Thin blue sweater ledges: the ends and two repeats of the blue ground strip, pressed flat. Nothing below: they float."""
    for side, box in (('left', (8, 273, 98, 399)), ('mid', (137, 273, 423, 399)), ('right', (704, 273, 794, 399))):
        a = np.asarray(ice.get(GROUND, box))
        if side == 'mid': a = lake.cut.make_seamless(a[:, 14:-14], overlap=range(24, 80))
        im = ice.sharper(art.resize(Image.fromarray(np.ascontiguousarray(a)), h=80), 1.2); c = Image.new('RGBA', (im.width, 104)); c.paste(im, (0, 20)); art.save(c, f'terrain/swledge-{side}'); print('  swledge', side, c.size)


def squash(name, src, box, size):
    """A picture pressed into a box of its own size (the spikes on top of a flying gate are lower than on the sheet)."""
    im = ice.get(src, box).resize(size, Image.LANCZOS); art.save(im, name); print(' ', name, im.size)


def arrows():
    """The neon arrows: one strip on the sheet with five colours. Their glow joins them, so the strip is cut in five equal parts."""
    a = np.asarray(ice.get(DANGER, (515, 731, 1181, 834))); w = a.shape[1] / 5
    for k in range(5):
        part = a[:, round(k * w):round((k + 1) * w)]; ys = np.nonzero((part[..., 3] > 40).any(1))[0]; part = part[ys[0]:ys[-1] + 1]
        im = art.resize(Image.fromarray(np.ascontiguousarray(part)), w=round(part.shape[1] * 1.3)); art.save(im, f'effects/arrows-{k + 1}'); print('  arrows', k + 1, im.size)


def red(a):
    """Middle of the red ornament's body: its shadow and the little lines when it lands stay out of it."""
    r, g, b = (a[..., i].astype(int) for i in range(3)); m = (r > 120) & (g < 70) & (b < 70) & (a[..., 3] > 200); ys, xs = np.nonzero(m); return np.median(xs), ys.max()


def main():
    print('scenery'); backdrops()
    for name, box, w in [('swcloud-1', (28, 651, 214, 711), 190), ('swcloud-2', (449, 653, 630, 711), 180), ('swcloud-3', (840, 651, 1061, 714), 210), ('swcloud-4', (1485, 653, 1645, 710), 160),
                         ('swtrees-1', (438, 799, 613, 865), 200), ('swtrees-2', (614, 794, 819, 865), 220), ('swtrees-3', (1409, 793, 1663, 865), 260)]:
        piece('scenery/' + name, SCENES, box, w=w)
    print('ground'); grounds()
    ledge()
    print('dangers')
    for i, box in enumerate([(16, 14, 183, 127), (191, 14, 359, 127), (367, 12, 536, 127), (544, 8, 716, 127), (721, 14, 889, 127)], 1): piece(f'hazards/swspike-{i}', DANGER, box, w=124)
    for name, box, w in [('swsaw', (17, 146, 192, 320), 170), ('swmine', (1204, 705, 1330, 831), 150), ('swblock', (1083, 823, 1192, 931), 148)]:
        piece('hazards/' + name, DANGER if name != 'swblock' else GROUND, box, w=w)
    squash('hazards/swcap', DANGER, (16, 14, 183, 127), (176, 84))
    piece('hazards/gorn', GANG, (1319, 558, 1448, 705), w=124)
    cast('hazards', 'zap', DANGER, (20, 724, 486, 840), {'1': 1, '2': 2, '3': 3}, 1.05, (170, 120), flip=False)
    print('effects'); arrows()
    for i, box in enumerate([(24, 14, 307, 173), (323, 12, 586, 174), (604, 13, 863, 174), (880, 12, 1135, 174), (1146, 12, 1397, 177)], 1): piece(f'effects/fw-{i}', SPARKLE, box, w=300)
    print('enemies')
    cast('enemies', 'monster', GANG, (0, 0, 1536, 190), {f'walk-{i}': i for i in range(1, 9)}, .95, (280, 200))
    cast('enemies', 'monster', GANG, (0, 190, 1536, 385), {'laugh': 1, 'slide-1': 3, 'slide-2': 4, 'crouch': 5, 'stand': 6, 'dizzy': 7}, .95, (280, 200))
    cast('enemies', 'rorn', GANG, (0, 385, 1536, 556), {'sit': 1, 'rest': 2, 'push': 3, 'up': 4, 'top': 5, 'land': 6}, .95, (150, 160), where=red, at=(75, 140))
    cast('enemies', 'octopus', GANG, (0, 710, 1536, 850), {f'walk-{i}': i for i in range(1, 8)}, 1, (300, 180))
    cast('enemies', 'octopus', GANG, (0, 850, 1536, 1024), {'laugh': 1, 'angry': 2, 'dizzy': 5}, 1, (300, 180))
    print(f'total {art.total / 1e6:.2f} MB')


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main()
