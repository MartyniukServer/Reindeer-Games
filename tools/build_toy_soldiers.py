"""
Pictures for March of the Toy Soldiers (Christmas Movie Collection, The Nutcracker): the grand ballroom, the toy kingdom, the
castle, the candy palace; nutcracker soldiers, a drummer and a trumpeter marching at you, a toy train, a dancing ballerina, a flying
swan, a falling star, swinging crowns, drums, presents, a drum to bounce on, a snowflake turning as the portal. The picked reindeer
plays.

    python tools/build_toy_soldiers.py --out assets/game

Reads assets/source/2026-12-18-batch12 (nut-1 to nut-6). There is no sheet of characters for this movie: the toys of nut-5 are each
one drawing, made into enemies here (the walking nutcracker of Workshop Mayhem is borrowed too). Names start with 'nu': Nightmare
Noel has most 'n' names. Only ever creates new files (see cut_assets.py for why).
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
BALL, KINGDOM, CASTLE, CANDY, TOYS, LAND = 'nut-1-ballroom', 'nut-2-toy-kingdom', 'nut-3-toy-castle', 'nut-4-candy-palace', 'nut-5-toys-props', 'nut-6-castle-terrain'
ice.SHEETS = shop.SHEETS = roof.SHEETS = SHEETS


def panel(out, src, a, b):
    """Columns a to b of a painting, followed by themselves mirrored: both joins are mirror lines, so it repeats without a seam."""
    p = np.asarray(Image.open(os.path.join(SHEETS, src + '.png')).convert('RGB'))[:, a:b]
    two = np.concatenate([p[:, ::-1], p], 1); im = art.resize(Image.fromarray(np.ascontiguousarray(two)), h=640); art.save(im, 'backgrounds/' + out, 78); print('  ', out, im.size)


def biggest(src, region):
    """Only the largest drawing in the box: leaves out bits of the neighbours."""
    p, _ = heroes.frames(src, region, [1], False, SHEETS)
    im = Image.fromarray(max((d[0] for d in p), key=lambda d: (d[..., 3] > 60).sum())); return im.crop(im.getbbox())


def unhole(im):
    """Black left inside a drawing (under the rocking horse, between the candles) that the cutting kept because it does not touch the edge."""
    a = np.asarray(im).copy(); dark = a[..., :3].max(2) < 30; a[dark, 3] = 0; return Image.fromarray(a)


def sized(im, w=None, h=None):
    k = (w / im.width) if w else (h / im.height); return ice.sharper(art.resize(im, w=w, h=h), k)


def place(out, im, size, bottom=True):
    c = Image.new('RGBA', size); c.alpha_composite(im, ((size[0] - im.width) // 2, size[1] - im.height if bottom else (size[1] - im.height) // 2)); art.save(c, out)


def marcher(name, region, h=None, w=None, flip=False):
    """A toy that marches or rolls at you: one drawing (the game bobs it to the beat), squashed flat when he lands on it."""
    im = sized(biggest(TOYS, region), w=w, h=h)
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)      # enemy art faces left, towards him
    size = (round(im.width * 1.3) + 8, im.height + 16)
    for pose, (sx, sy) in {'roll-1': (1, 1), 'flat': (1.28, .46), 'laugh': (1, 1)}.items():
        place(f'enemies/{name}-{pose}', im.resize((round(im.width * sx), round(im.height * sy)), Image.LANCZOS), size)
    print('  ', name, im.size, size)


def hopper(name, region, h):
    """Hops: one drawing, a little squashed and stretched for each moment of the hop (gently: she is a ballerina)."""
    im = sized(biggest(TOYS, region), h=h); size = (round(im.width * 1.3) + 8, round(h * 1.1) + 6)
    for pose, (sx, sy) in {'sit': (1.03, .95), 'push': (1.07, .9), 'up': (.95, 1.07), 'top': (1, 1), 'land': (1.06, .92), 'rest': (1, 1), 'laugh': (1, 1), 'flat': (1.28, .46)}.items():
        place(f'enemies/{name}-{pose}', im.resize((round(im.width * sx), round(im.height * sy)), Image.LANCZOS), size)
    print('  ', name, im.size, size)


def flyer(name, region, w, turns, size):
    im = sized(biggest(TOYS, region), w=w)
    for k, a in enumerate(turns, 1):
        r = im.rotate(a, resample=Image.BICUBIC, expand=True); c = Image.new('RGBA', size); c.alpha_composite(r, ((size[0] - r.width) // 2, (size[1] - r.height) // 2)); art.save(c, f'enemies/{name}-fly-{k}')
    print('  ', name, len(turns))


def main():
    print('backdrops')
    panel('nuback-1', BALL, 0, 933)         # the grand ballroom, cut through the chandelier
    panel('nuback-2', KINGDOM, 560, 1163)   # the toy kingdom, cut through the castle (left of 560 is a giant nutcracker head)
    panel('nuback-3', CASTLE, 330, 1275)    # the castle, cut through its gate (left of 330 is a big tree and a drum)
    panel('nuback-4', CANDY, 560, 1208)     # the candy palace, cut through its gate (left of 560 is a giant nutcracker head)
    print('scenery')
    for name, region, h in [('nutree', (571, 2, 957, 359), 190), ('nubanner', (1105, 507, 1263, 680), 130),
                            ('nubanner2', (1296, 507, 1453, 680), 130), ('nuarch', (1008, 690, 1268, 912), 170), ('nuwindow', (1285, 688, 1415, 912), 150),
                            ('nusleigh', (262, 735, 522, 915), 80), ('nurocker', (1375, 40, 1670, 350), 100), ('nututu', (686, 522, 864, 715), 100), ('nututu2', (876, 524, 1050, 715), 100)]:
        im = art.resize(unhole(biggest(TOYS, region)), h=h); art.save(im, 'scenery/' + name); print('  ', name, im.size)
    print('ground')
    lake.skin('nucarpet', LAND, ((18, 15, 48, 143), (48, 15, 665, 143), (665, 15, 695, 143)), 1.0, quiet=.5)     # burgundy knit with golden tassels: the ballroom
    lake.skin('nubridge', LAND, ((18, 165, 48, 346), (48, 165, 600, 346), (600, 165, 630, 346)), .85, quiet=.5)  # the blue castle bridge on stone arches
    lake.skin('nutoys', LAND, ((18, 368, 48, 503), (48, 368, 547, 503), (547, 368, 577, 503)), 1.0, quiet=.5)     # toy blocks: the roofs
    roof.GROUND = LAND; roof.floating('nunote', ((686, 540, 716, 655), (716, 540, 1090, 655), (1093, 540, 1123, 655)), 60)   # a floating stave of music
    print('portal: a snowflake, turning')
    flake = art.resize(biggest(TOYS, (1369, 366, 1495, 503)), w=210)
    for k in range(3):
        im = flake.rotate(-20 * k, resample=Image.BICUBIC, expand=True); c = Image.new('RGBA', (260, 290)); c.alpha_composite(im, ((260 - im.width) // 2, (290 - im.height) // 2)); art.save(c, f'effects/nuportal-{k + 1}')
    print('   nuportal 3')
    print('bouncy pad: a drum')
    im = sized(biggest(LAND, (271, 533, 463, 655)), w=128); c = Image.new('RGBA', (132, 116)); c.alpha_composite(im, (66 - im.width // 2, 114 - im.height)); art.save(c, 'objects/nupad-1')
    print('flying gates: a toy block, a drum on top')
    art.save(biggest(LAND, (872, 368, 1002, 500)).resize((148, 130), Image.LANCZOS), 'hazards/nublock')
    cap = sized(biggest(LAND, (498, 543, 640, 645)), w=176); art.save(cap, 'hazards/nucap'); print('   nucap', cap.size)
    print('dangers')
    for name, src, box, w, h in [('nudrum-1', TOYS, (36, 358, 242, 523), 90, None), ('nudrum-2', TOYS, (284, 385, 427, 530), 76, None), ('nudrum-3', TOYS, (459, 381, 551, 508), None, 64),
                                 ('nugift-1', TOYS, (27, 533, 213, 698), 84, None), ('nugift-2', TOYS, (230, 563, 363, 700), 66, None), ('nugift-3', TOYS, (379, 593, 486, 700), 56, None),
                                 ('nushoes', TOYS, (514, 535, 667, 715), None, 70), ('nuhorse', TOYS, (1375, 40, 1670, 350), 104, None), ('nucar', TOYS, (762, 778, 876, 910), 70, None),
                                 ('nucube', LAND, (872, 368, 1002, 500), 68, None), ('nuflake', TOYS, (1210, 366, 1337, 503), 100, None),
                                 ('nucrown', TOYS, (577, 365, 777, 522), 90, None), ('nutiara', TOYS, (1006, 382, 1179, 500), 86, None)]:
        im = sized(unhole(biggest(src, box)) if name == 'nuhorse' else biggest(src, box), w=w, h=h); art.save(im, 'hazards/' + name); print('  ', name, im.size)
    print('enemies')
    marcher('nured', (14, 3, 160, 352), h=150)              # the red nutcracker
    marcher('nudrummer', (1178, 5, 1356, 352), h=150)       # the drummer
    marcher('nutrump', (939, 38, 1158, 352), h=146, flip=True)   # the trumpeter
    marcher('nutrain', (526, 736, 754, 912), w=170)         # the toy train
    hopper('nuballet', (347, 28, 583, 350), 150)            # the ballerina
    flyer('nustar', (1525, 365, 1652, 495), 100, (0, -15, -30), (150, 150))      # a golden star falling at him, turning
    flyer('nuswan', (24, 707, 250, 915), 140, (0, -6, 4), (190, 160))            # the swan, gliding


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
