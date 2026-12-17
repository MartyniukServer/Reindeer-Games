"""
Pictures for level 6, Frostbite Caverns: bat, crystal critter, yeti, icicles, growing spikes, cracking ice, and the painted ice cave.

    python tools/build_frostbite_caverns.py --out assets/game

Reads assets/source/2026-12-17-batch5. Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
import cut_assets as cut
import build_game_art as art
import build_heroes as heroes

SHEETS = os.path.join(art.SRC, '2026-12-17-batch5')
SCENE, GANG, LAND, GLOW, ROCKS, ICE, BLOCKS = '01-ice-cave-scene', '02-bat-crystal-yeti', '03-cave-terrain', '04-crystal-wind-shards-mist', '05-cave-scenery', '06-icicles-flakes-spikes-gate', '07-cracking-ice-snowballs-blocks'


def sheet(name, region):
    x0, y0, x1, y1 = region; return np.asarray(Image.open(os.path.join(SHEETS, name + '.png')).convert('RGB'))[y0:y1, x0:x1]


def sharper(im, grown):
    """Small drawings are enlarged, so they get sharpened again."""
    return im.filter(ImageFilter.UnsharpMask(1.6, 70, 2)) if grown > 1.15 else im


def get(name, region, holes=False):
    p, _ = heroes.frames(name, region, [1], holes, SHEETS); return Image.fromarray(p[0][1 if holes else 0])


def piece(out, name, region, w=None, h=None, holes=False, q=84):
    im = get(name, region, holes); k = h / im.height if h else w / im.width; im = sharper(art.resize(im, w=w, h=h), k); art.save(im, out, q); print(f'  {out} {im.size}')


def mouth(a):
    """Middle of the red tongue: the one part of a bat that never flaps."""
    r, g, b = (a[..., i].astype(int) for i in range(3)); m = (r > 95) & (r > g + 45) & (r > b + 25) & (a[..., 3] > 200); y, x = np.nonzero(m); return (np.median(x), np.median(y)) if len(x) > 2 else None


def body(a):
    """Middle of the whole drawing from side to side: steadier than the feet for someone round."""
    return np.nonzero(a[..., 3] > 60)[1].mean(), a.shape[0]


def enemy(name, region, frames, scale, canvas, where, at, holes=False):
    """Frames share one canvas with the same point (where) always at the same spot (at), so nobody jitters. Mirrored: enemies look left."""
    pairs, n = heroes.frames(GANG, region, list(frames.values()), holes, SHEETS); print(f'  {name}: {n} drawings on the sheet')
    for (pose, _), (solid, gaps) in zip(frames.items(), pairs):
        a = np.asarray(Image.fromarray(gaps if holes else solid).transpose(Image.FLIP_LEFT_RIGHT)); spot = where(a)
        if spot is None: print('    !! no mouth', pose); spot = (a.shape[1] * .4, a.shape[0] * .6)
        im = sharper(art.resize(Image.fromarray(a), w=round(a.shape[1] * scale)), scale); x, y = round(at[0] - spot[0] * scale), round(at[1] - spot[1] * scale)
        big = Image.new('RGBA', (canvas[0] + 400, canvas[1] + 400)); big.alpha_composite(im, (x + 200, y + 200)); out = big.crop((200, 200, 200 + canvas[0], 200 + canvas[1]))
        if (np.asarray(big)[..., 3] > 90).sum() != (np.asarray(out)[..., 3] > 90).sum(): print('    !! does not fit', name, pose, (x, y), im.size)
        art.save(out, f'enemies/{name}-{pose}')


def cave():
    """The painting and its mirror image side by side: both joins match, so it can scroll forever."""
    a = np.asarray(Image.open(os.path.join(SHEETS, SCENE + '.png')).convert('RGB'))[:900]
    im = art.resize(Image.fromarray(np.concatenate([a, a[:, ::-1]], 1)), h=620); art.save(im, 'backgrounds/ice-cave', 78); print('  ice-cave', im.size)


def ground():
    """His snowflake sweater with snow on top. Ends are cut so they sit 6 units outside the ground, like the other levels' ground."""
    k = 1.9; tall = 270
    def strip(a, out, fade=None):
        im = art.resize(Image.fromarray(a), h=round(a.shape[0] * k)).filter(ImageFilter.UnsharpMask(1.8, 80, 2)); c = Image.new('RGBA', (im.width, tall)); c.paste(im, (0, 20))
        low = np.asarray(c).copy(); full = 20 + im.height - 8                                      # below the pattern: carry on with the last dark rows
        for y in range(full, tall): low[y] = low[full - 34 + (y - full) % 30]
        row = np.arange(tall)[:, None]; soft = np.clip((row - 110) / 60, 0, 1) * .34      # the pattern is quieter than what runs on top of it
        low[..., :3] = (low[..., :3] * (1 - soft[..., None])).astype(np.uint8); out_ = Image.fromarray(low); art.save(art.feather(out_, fade, 40) if fade else out_, out); print('  ', out, im.size)
    mid = np.asarray(get(LAND, (722, 4, 1046, 150))); strip(cut.make_seamless(mid[:, 14:-14], overlap=range(30, 90)), 'terrain/cave-mid')
    for side, box in (('left', (24, 4, 158, 150)), ('right', (1616, 4, 1750, 150))): strip(np.asarray(get(LAND, box)), f'terrain/cave-{side}', 'right' if side == 'left' else 'left')


def main():
    print('enemies')
    bat = dict(scale=1.45, canvas=(320, 200), where=mouth, at=(140, 128))
    enemy('bat', (380, 6, 1480, 95), {f'fly-{i}': i for i in range(1, 8)}, **bat)
    enemy('bat', (380, 103, 1480, 192), {f'dive-{i}': i for i in range(1, 8)}, **bat)
    enemy('bat', (380, 202, 1480, 290), {'laugh': 7, 'shout': 4}, **bat)
    crystal = dict(scale=1.62, canvas=(220, 184), where=body, at=(110, 180))
    enemy('crystal', (380, 310, 1480, 408), {f'walk-{i}': i for i in range(1, 8)}, **crystal)
    enemy('crystal', (380, 415, 1480, 527), {'push': 1, 'up': 2, 'top': 3, 'land': 5, 'rest': 6, 'sit': 7}, **crystal)
    enemy('crystal', (380, 530, 1480, 632), {'ouch': 2, 'dizzy': 4}, **crystal)
    yeti = dict(scale=1.95, canvas=(270, 266), where=body, at=(135, 262))
    enemy('yeti', (380, 644, 1300, 743), {f'walk-{i}': i for i in range(1, 9)}, **yeti)
    enemy('yeti', (380, 749, 1230, 877), {'idle-1': 1, 'wind-1': 2, 'wind-2': 4, 'throw': 6}, **yeti)
    enemy('yeti', (380, 884, 1310, 1004), {'idle-2': 1, 'laugh-1': 4, 'laugh-2': 5, 'shock': 2}, **yeti)
    print('dangers')
    piece('hazards/iceball', GANG, (1236, 785, 1300, 840), h=92)
    piece('hazards/icicle', ICE, (14, 12, 168, 262), h=250); piece('hazards/icicle-cracked', ICE, (168, 12, 316, 262), h=230)
    piece('hazards/ice-flake', ICE, (1472, 32, 1674, 252), h=250)
    for i, box in enumerate([(30, 400, 260, 512), (260, 385, 460, 512), (462, 352, 668, 512), (668, 332, 905, 512), (905, 306, 1170, 512)], 1): piece(f'hazards/ice-spikes-{i}', ICE, box, w=round((box[2] - box[0]) * .84))
    piece('hazards/stalagmite', ROCKS, (1360, 660, 1554, 876), h=420); piece('hazards/stalagmite-thin', ROCKS, (1676, 752, 1768, 876), h=230)
    piece('hazards/ice-saw', BLOCKS, (1542, 652, 1769, 874), h=230)
    for i, (x0, x1) in enumerate(((14, 272), (272, 523), (523, 776), (775, 1040)), 1):          # all four on the same canvas, so the block cracks where it stands
        a = cut.matte_black(sheet(BLOCKS, (x0, 66, x1, 212)), floor=12, guard=1); c = Image.new('RGBA', (266, 146)); c.paste(Image.fromarray(a), (0, 0)); art.save(sharper(art.resize(c, w=346), 1.3), f'terrain/crack-{i}')
    print('land'); ground()
    for i, box, w in [(1, (186, 326, 316, 412), 150), (2, (356, 318, 512, 428), 246), (3, (548, 310, 776, 432), 334), (4, (1108, 292, 1412, 432), 522)]: piece(f'terrain/ice-{i}', LAND, box, w=w)
    print('scenery'); cave()
    piece('scenery/glow', GLOW, (14, 30, 232, 222), h=300); rgb = sheet(GLOW, (704, 22, 922, 222)); art.save(art.resize(Image.fromarray(cut.matte_glow(rgb)), w=round(218 * 300 / 180)), 'scenery/glow-lit')
    for name, box, h in [('crystals-1', (8, 196, 306, 444), 360), ('crystals-2', (314, 232, 540, 444), 330), ('mound-1', (1050, 286, 1356, 446), 200), ('mound-2', (1364, 318, 1602, 444), 160), ('pillar-1', (20, 446, 170, 650), 330), ('pillar-2', (490, 446, 592, 650), 330),
                         ('ruin', (610, 478, 760, 650), 250), ('stack-1', (944, 494, 1098, 650), 260), ('stack-2', (1110, 456, 1340, 650), 330), ('cave-arch', (6, 650, 490, 878), 400), ('cave-arch-2', (494, 682, 812, 876), 330), ('crystal-rock', (818, 694, 1115, 876), 280), ('stalagmites', (1118, 700, 1350, 876), 280)]:
        piece('scenery/' + name, ROCKS, box, h=h, holes=600 if 'arch' in name else False)
    for i, box, h in [(1, (6, 2, 468, 232), 330), (2, (496, 6, 754, 244), 340), (3, (780, 10, 1012, 256), 360), (4, (1034, 10, 1210, 216), 300)]: piece(f'scenery/hang-{i}', ROCKS, box, h=h)
    print('effects')
    for i, box in enumerate([(1150, 280, 1370, 420), (700, 284, 918, 418)], 1): art.save(art.resize(Image.fromarray(cut.trim(cut.matte_glow(sheet(GLOW, box)))), h=170), f'effects/gust-{i}')
    for i, box in enumerate([(672, 174, 714, 256), (550, 180, 580, 242)], 1): piece(f'effects/shard-{i}', ICE, box, h=90)
    print(f'total {art.total / 1e6:.2f} MB')


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main()
