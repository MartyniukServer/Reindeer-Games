"""
Pictures for level 12, Aurora Ascension: the northern lights over the mountains, ground of ice with the aurora inside, floating ice islands,
icy bars, crystals, crystal gates that grow, spinning snowflakes, a swinging ornament, piles of ice blocks with crystal tips (flying gates),
the wisp, the snowy owl and the sleepy star sprite, the aurora curtains in the sky and the aurora portal.

    python tools/build_aurora_ascension.py --out assets/game

Reads assets/source/2026-12-17-batch9. Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image
import build_game_art as art
import build_frostbite_caverns as ice
import build_thin_ice as lake
import build_workshop_mayhem as shop

SHEETS = os.path.join(art.SRC, '2026-12-17-batch9')
SCENE, GROUND, GANG, ICE, ISLES, LIGHTS = ('aurora-01-northern-lights-scene', 'aurora-02-ice-ground-aurora-blocks-ledges', 'aurora-03-wisp-owl-star',
                                          'aurora-04-snowflakes-ornaments-crystal-gate-icicles', 'aurora-05-islands-clouds-stars-crystals-moon', 'aurora-06-aurora-trail-starburst-portal-ribbon')
ice.SHEETS = shop.SHEETS = SHEETS
piece, sheet, cast = ice.piece, ice.sheet, shop.cast


def backdrop():
    """The painting and its mirror image side by side: both joins match, so it can scroll for ever."""
    a = sheet(SCENE, (0, 0, 1672, 941)); im = art.resize(Image.fromarray(np.concatenate([a, a[:, ::-1]], 1)), h=640); art.save(im, 'backgrounds/northern', 78); print('  northern', im.size)


def ends(name, src, box, cut, h):
    """Ground from one drawing with two ends: left end, middle (repeats), right end. Nothing below it: it floats."""
    a = np.asarray(ice.get(src, box)); ys, xs = np.nonzero(a[..., 3] > 60); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; w = a.shape[1]
    for side, b in dict(left=a[:, :cut], mid=lake.cut.make_seamless(a[:, w // 2 - 100:w // 2 + 100], overlap=range(16, 40)), right=a[:, w - cut:]).items():
        im = ice.sharper(art.resize(Image.fromarray(np.ascontiguousarray(b)), h=h), 1.5); c = Image.new('RGBA', (im.width, h + 24)); c.paste(im, (0, 20)); art.save(c, f'terrain/{name}-{side}'); print('  ', name, side, c.size)


def cap():
    """The crystal tips of the flying gates: three small crystals side by side (the middle one taller)."""
    one = ice.get(ICE, (1690, 740, 1758, 845)); c = Image.new('RGBA', (176, 84))
    for x, hh in ((4, 66), (60, 84), (120, 66)):
        im = art.resize(one, h=hh); c.alpha_composite(im, (x + (52 - im.width) // 2, 84 - hh))
    art.save(c, 'hazards/acap'); print('  acap', c.size)


def eyes(a):
    """Middle of the yellow parts (the owl's eyes, the star's body): the wings, scarves and sparkles move, these stay put."""
    r, g, b = (a[..., i].astype(int) for i in range(3)); m = (r > 200) & (g > 140) & (b < 110) & (a[..., 3] > 200); ys, xs = np.nonzero(m)
    return (np.median(xs), np.median(ys)) if len(xs) > 30 else shop_middle(a)


def face(a):
    """Middle of the wisp's pale face: its glowing tail streams about, the face does not."""
    r, g, b = (a[..., i].astype(int) for i in range(3)); m = (r > 200) & (g > 185) & (b > 150) & (a[..., 3] > 200); ys, xs = np.nonzero(m)
    return (np.median(xs), np.median(ys)) if len(xs) > 30 else shop_middle(a)


def shop_middle(a):
    ys, xs = np.nonzero(a[..., 3] > 60); return xs.mean(), (ys.min() + ys.max()) / 2


def portal():
    """The aurora portal turning: each drawing centred on its ring. Two of them touch on the sheet, so each is cut from its own box."""
    for i, box in enumerate([(12, 579, 183, 771), (203, 576, 377, 774), (392, 573, 570, 775), (584, 572, 760, 778), (774, 568, 958, 780), (962, 566, 1152, 782), (1162, 573, 1342, 777), (1353, 574, 1525, 774)], 1):
        im = ice.get(LIGHTS, box); q = np.asarray(im); ys, xs = np.nonzero(q[..., 3] > 200); cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2; k = 1.25
        im = ice.sharper(art.resize(im, w=round(im.width * k)), k); c = Image.new('RGBA', (260, 290)); c.alpha_composite(im, (max(0, round(130 - cx * k)), max(0, round(145 - cy * k))))
        art.save(c, f'effects/aportal-{i}')


def ring():
    """The island with a ring on it: the black inside the ring is made see-through, so the sky shows through it."""
    from scipy import ndimage as nd
    q = np.asarray(ice.get(ISLES, (948, 20, 1321, 365))).copy(); dark = q[..., :3].astype(int).sum(2) < 40; lab, n = nd.label(dark)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    for i, s in enumerate(nd.sum(dark, lab, range(1, n + 1)), 1):
        if s > 400 and i not in edge: q[lab == i, 3] = 0
    im = Image.fromarray(q); art.save(ice.sharper(art.resize(im, w=280), 280 / im.width), 'scenery/aisle-3')


def main():
    print('scenery'); backdrop()
    for name, box, w in [('aisle-1', (3, 4, 550, 345), 380), ('aisle-2', (570, 42, 925, 354), 260), ('aisle-4', (1344, 45, 1533, 328), 150),
                         ('acloud-1', (16, 345, 484, 547), 330), ('acloud-2', (502, 360, 821, 537), 240), ('acloud-3', (837, 367, 1119, 532), 220), ('acloud-4', (1141, 410, 1331, 523), 150),
                         ('agarland-1', (819, 558, 1062, 707), 200), ('agarland-2', (1088, 552, 1290, 713), 170), ('ahang-1', (747, 727, 834, 937), 70), ('ahang-2', (875, 727, 971, 972), 76),
                         ('amoon', (1303, 719, 1514, 1013), 190)]:
        piece('scenery/' + name, ISLES, box, w=w)
    ring()
    print('ground')
    lake.skin('lights', GROUND, ((16, 171, 147, 331), (371, 173, 568, 331), (796, 172, 920, 332)), 1.25, quiet=.55)      # darker lower down: the aurora inside is bright
    ends('astrip', GROUND, (16, 28, 498, 138), 70, 120)
    ends('icebar', GROUND, (984, 383, 1230, 472), 40, 92)
    print('dangers')
    for name, src, box, w in [('acrystal-1', ISLES, (12, 739, 236, 1010), 140), ('acrystal-2', ISLES, (260, 749, 433, 1006), 110), ('acrystal-3', ISLES, (466, 768, 604, 976), 96),
                              ('aspike', ICE, (1690, 740, 1758, 845), 72), ('aflake', ICE, (101, 1, 313, 232), 196), ('aorn', ICE, (770, 335, 906, 452), 120),
                              ('ablock', GROUND, (739, 34, 858, 138), 148)]:
        piece('hazards/' + name, src, box, w=w)
    cap()
    cast('hazards', 'cgate', ICE, (0, 462, 1774, 664), {str(i): i for i in range(1, 9)}, .94, (210, 186), flip=False)
    print('effects')
    cast('effects', 'aurora', LIGHTS, (0, 0, 1536, 185), {str(i): i for i in range(1, 9)}, 2, (420, 380), where=shop_middle, at=(210, 190), flip=False)
    portal()
    print('enemies')
    W, O, S = dict(where=face, at=(130, 85)), dict(where=shop_middle, at=(130, 80)), dict(where=eyes, at=(130, 75))
    cast('enemies', 'wisp', GANG, (0, 4, 1536, 104), {f'fly-{i}': i for i in range(1, 8)}, 1.2, (340, 170), **W)
    cast('enemies', 'wisp', GANG, (0, 100, 1536, 214), {'wink': 2, 'dive-1': 3, 'dive-2': 4, 'dive-3': 5, 'dive-4': 6, 'happy': 7}, 1.2, (340, 170), **W)
    cast('enemies', 'wisp', GANG, (0, 214, 1536, 316), {'laugh': 1, 'shout': 4}, 1.2, (340, 170), **W)
    cast('enemies', 'snowowl', GANG, (0, 325, 1536, 450), {f'fly-{i}': i for i in range(1, 8)}, 1.2, (260, 160), **O)
    cast('enemies', 'snowowl', GANG, (0, 452, 1536, 556), {'glide': 1, 'dive-1': 3, 'dive-2': 4, 'dive-3': 5, 'shout': 6}, 1.2, (260, 160), **O)
    cast('enemies', 'sprite', GANG, (0, 676, 1536, 781), {f'fly-{i}': i for i in range(1, 8)}, 1.1, (320, 150), **S)
    cast('enemies', 'sprite', GANG, (0, 778, 1536, 890), {'dizzy': 2, 'dive-1': 4, 'dive-2': 5, 'dive-3': 6}, 1.1, (320, 150), **S)
    cast('enemies', 'sprite', GANG, (0, 895, 1536, 1005), {'laugh': 1, 'shout': 4}, 1.1, (320, 150), **S)
    print(f'total {art.total / 1e6:.2f} MB')


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main()
