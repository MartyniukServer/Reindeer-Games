"""
Pictures for Toy Store Stampede (Christmas Movie Collection, Jingle All the Way): Turbo-Man himself as the player (running, jumping,
flying with his jetpack), the toy store and the street with the parade, shelves, escalators, parade floats, shopping carts, Turbo-Man
boxes, presents, toys, Howard and Myron racing for the last Turbo-Man, a wind-up robot, flying presents, toy rockets, jack-in-the-boxes.

    python tools/build_toy_store.py --out assets/game
    python tools/build_borders.py --out assets/game turbo           then the plain off-white border around Turbo-Man, like the reindeer

Reads assets/source/2026-12-18-batch12 (jingle-2 to jingle-8) and the backdrop 28-jingle-backdrop of 2026-12-17-batch11.
Only ever creates new files (see cut_assets.py for why).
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
BACK = os.path.join(art.SRC, '2026-12-17-batch11', '28-jingle-backdrop.png')
SHOP, LAND, PARADE, GANG, FX, TURBO = ('jingle-2-turboman-boxes-carts-floats-stores', 'jingle-3-toystore-terrain', 'jingle-4-carts-floats-drones-jack',
                                       'jingle-5-howard-myron-turboman-robot', 'jingle-6-rockets-bursts-confetti', 'jingle-8-turboman-jetpack')
ice.SHEETS = shop.SHEETS = roof.SHEETS = SHEETS
piece, sheet = ice.piece, ice.sheet
TREE = 991          # the big Christmas tree in the middle of the painting: both backdrops are cut through it, so the mirror makes it whole


def panel(out, a, b):
    """Columns a to b of the painting, followed by themselves mirrored: both joins are mirror lines, so it repeats without a seam."""
    s = np.asarray(Image.open(BACK).convert('RGB'))[:, a:b]; two = np.concatenate([s[:, ::-1], s], 1)
    im = art.resize(Image.fromarray(np.ascontiguousarray(two)), h=640); art.save(im, 'backgrounds/' + out, 78); print('  ', out, im.size)


def canvas(out, im, size, at):
    c = Image.new('RGBA', size); c.alpha_composite(im, (round(at[0] - im.width / 2), round(at[1] - im.height / 2))); art.save(c, out); print('  ', out, im.size)


def whole(src, region, w=None, h=None, blank=None):
    """Everything in the box, also the parts that do not touch (a statue standing on its display). blank: a corner to leave out (x1, y1)."""
    rgb = sheet(src, region).copy()
    if blank: rgb[:blank[1], :blank[0]] = 0
    rgb = np.pad(rgb, ((6, 6), (6, 6), (0, 0))); im = Image.fromarray(ice.cut.matte_black(rgb, floor=12, guard=1)); im = im.crop(im.getbbox())
    return art.resize(im, w=w, h=h)


def chest(a):
    """Middle of the head and chest from side to side, and the soles of the feet: arms and legs swing, the body stays put."""
    solid = a[..., 3] > 60; rows = np.nonzero(solid.any(1))[0]; top, low = rows[0], rows[-1]
    return np.nonzero(solid[top:top + int((low - top) * .45)])[1].mean(), low + 1


def middle(a):
    solid = a[..., 3] > 60; ys, xs = np.nonzero(solid); return (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2


def turbo():
    """Turbo-Man, facing right like the reindeer, on the same 330x250 canvas with his feet where theirs are, so the rules fit him too.
    The flying drawings (the jetpack) are centred where the reindeer's bodies are when they fly."""
    scale = .92

    def place(box, size, at, where=chest):
        im = ice.get(TURBO, box); a = np.asarray(im); spot = where(a); im = ice.sharper(art.resize(im, w=round(a.shape[1] * scale)), scale)
        x, y = round(at[0] - spot[0] * scale), round(at[1] - spot[1] * scale); out = Image.new('RGBA', size); out.alpha_composite(im, (max(0, x), max(0, y)))
        if x < 0 or y < 0 or x + im.width > size[0] or y + im.height > size[1]: print('    !! does not fit', box, (x, y), im.size)
        return out

    run = [(203, 19, 363, 236), (404, 19, 573, 233), (585, 17, 762, 233), (773, 13, 960, 228), (971, 11, 1147, 232), (1171, 13, 1328, 236), (1340, 17, 1520, 228)]
    for k, box in enumerate(run, 1): art.save(place(box, (330, 250), (165, 214)), f'heroes/turbo/gallop-{k}')
    for k, box in enumerate([(365, 262, 516, 485), (555, 250, 713, 461), (722, 236, 885, 439), (904, 261, 1059, 439)], 1): art.save(place(box, (330, 250), (165, 210)), f'heroes/turbo/jump-{k}')
    fly = [(328, 510, 476, 704), (490, 506, 662, 684), (668, 507, 872, 651), (900, 518, 1081, 647), (1115, 533, 1334, 648), (1338, 546, 1531, 650), (0, 771, 140, 935), (157, 797, 294, 974)]
    for k, box in enumerate(fly, 1): art.save(place(box, (330, 250), (170, 118), middle), f'heroes/turbo/fly-{k}')       # climbing, rising, level (4), coming down (2)
    for k, box in enumerate([(635, 787, 755, 979), (1061, 820, 1221, 977), (1236, 897, 1398, 976)], 1):
        art.save(place(box, (330, 250), (165, 244), lambda a: (a.shape[1] / 2, a.shape[0])), f'heroes/turbo/crash-{k}')      # surprised, dazed, flat on his back
    for k, box in enumerate([(760, 791, 913, 976), (900, 791, 1055, 976), (1401, 788, 1529, 978), (900, 791, 1055, 976)], 1): art.save(place(box, (260, 300), (130, 292)), f'heroes/turbo/victory-{k}')
    art.save(place((35, 11, 162, 238), (173, 260), (86, 250)), 'heroes/turbo/portrait')
    print('  turbo: 7 running, 4 jumping, 8 flying, 3 falling over, 4 cheering')


def main():
    print('backdrops')
    panel('jingle-1', 0, TREE)          # the toy store, its doors and windows full of toys
    panel('jingle-2', TREE, 1672)       # the street with the parade and the Turbo-Man balloon
    print('scenery')
    for name, region, h in [('jstore', (12, 657, 564, 927), 150), ('jstore2', (1212, 651, 1661, 925), 150), ('jdisplay', (1334, 3, 1636, 424), 170),
                            ('jshelf-1', (593, 683, 774, 923), 120), ('jshelf-2', (802, 682, 978, 923), 120), ('jshelf-3', (1004, 676, 1193, 922), 120),
                            ('jfloat-1', (691, 411, 1017, 654), 110), ('jfloat-2', (1044, 406, 1329, 650), 110), ('jfloat-3', (1357, 429, 1650, 651), 100),
                            ('jcart', (20, 459, 225, 655), 70), ('jcart2', (240, 440, 450, 655), 75), ('jcart3', (457, 416, 661, 655), 80)]:
        im = whole(SHOP, region, h=h, blank=(90, 188) if name == 'jdisplay' else None); art.save(im, 'scenery/' + name); print('  ', name, im.size)      # the display: without the cape of the flying Turbo-Man next to it
    for name, region, h in [('jfloat-4', (15, 450, 413, 700), 110), ('jfloat-5', (441, 465, 813, 700), 105), ('jfloat-6', (847, 430, 1225, 696), 115), ('jfloat-7', (1247, 469, 1633, 697), 105)]:
        im = whole(PARADE, region, h=h); art.save(im, 'scenery/' + name); print('  ', name, im.size)
    im = whole(LAND, (144, 278, 502, 434), h=100); art.save(im, 'scenery/jescal'); print('   jescal', im.size)
    print('ground')
    lake.skin('jred', LAND, ((359, 10, 400, 119), (400, 10, 666, 119), (666, 10, 707, 119)), 1.0, quiet=.5)        # red knit wall with a garland: the store
    lake.skin('jstone', LAND, ((285, 460, 320, 546), (320, 460, 436, 546), (436, 460, 471, 546)), 1.0, quiet=.5)     # the sidewalk
    lake.skin('jshelf', LAND, ((716, 138, 750, 269), (750, 138, 1030, 269), (1030, 138, 1064, 269)), 1.0, quiet=.5)  # toy shelves (roofs)
    roof.GROUND = LAND; roof.floating('jledge', ((935, 796, 965, 867), (965, 796, 1115, 867), (1115, 796, 1145, 867)), 50)      # small girders with lights
    print('portal: a ring of golden sparks, turning')
    ring = ice.get(FX, (1003, 183, 1226, 390)); ring = ring.resize((236, 236), Image.LANCZOS)
    for i in range(3): canvas(f'effects/jportal-{i + 1}', ring.rotate(-120 * i, resample=Image.BICUBIC), (260, 290), (130, 150))
    print('flying gates: stacks of toy crates with a comic burst on top')
    blk = art.resize(ice.get(LAND, (420, 797, 516, 877)), w=148); c = Image.new('RGBA', (148, 130))
    for y in range(0, 130, blk.height - 2): c.alpha_composite(blk, (0, y))
    art.save(c, 'hazards/jblock'); print('   jblock', blk.size)
    cap = art.resize(ice.get(FX, (6, 178, 225, 387)), h=84); c = Image.new('RGBA', (176, 84)); c.alpha_composite(cap, ((176 - cap.width) // 2, 0)); art.save(c, 'hazards/jcap')
    print('dangers')
    for name, src, box, w in [('jbox-1', SHOP, (45, 222, 226, 436), 86), ('jbox-2', SHOP, (263, 224, 438, 431), 84), ('jbox-3', SHOP, (473, 234, 648, 422), 84),
                              ('jgift-1', SHOP, (692, 244, 887, 393), 104), ('jgift-2', SHOP, (908, 256, 1095, 394), 100), ('jgift-3', SHOP, (1107, 222, 1286, 380), 92),
                              ('jbear', PARADE, (1187, 48, 1285, 160), 92), ('jtoy', PARADE, (1297, 35, 1388, 162), 74), ('jhorse', PARADE, (1403, 21, 1548, 169), 124),
                              ('jtbox', SHOP, (263, 224, 438, 431), 72)]:
        piece('hazards/' + name, src, box, w=w)
    shop.cast('hazards', 'jcarousel', PARADE, (30, 195, 980, 440), {'1': 1, '2': 2, '3': 3, '4': 4}, .64, (140, 156), flip=False)      # the turning toy display
    print('enemies')
    shop.cast('enemies', 'howard', GANG, (0, 0, 1672, 238), {'stand': 1, 'run-1': 2, 'run-2': 3, 'run-3': 4, 'run-4': 5, 'cheer': 6, 'shock': 7, 'dizzy': 8}, .8, (300, 190), flip=False)   # runs the same way as the player
    shop.cast('enemies', 'myron', GANG, (0, 240, 1672, 460), {'idle-1': 1, 'run-1': 2, 'run-2': 3, 'run-3': 4, 'throw': 5, 'wind-1': 6, 'laugh': 7, 'shock': 8}, .8, (320, 190))
    shop.cast('enemies', 'myron', GANG, (0, 240, 1672, 460), {'idle-2': 7, 'wind-2': 6}, .8, (320, 190))
    shop.cast('enemies', 'jrobot', GANG, (0, 688, 1672, 928), {'stand': 1, 'walk-1': 2, 'walk-2': 3, 'walk-3': 4, 'walk-4': 5, 'zap': 6, 'shock': 7, 'dizzy': 8}, .78, (230, 190))
    shop.cast('enemies', 'jcart', PARADE, (0, 10, 1066, 196), {'crouch': 1, 'roll-1': 2, 'roll-2': 3, 'roll-3': 4}, 1.0, (360, 206))
    shop.cast('enemies', 'jdrone', PARADE, (30, 740, 890, 918), {'fly-1': 1, 'fly-2': 2, 'fly-3': 3, 'fly-4': 4}, 1.0, (230, 190), flip=False)
    shop.cast('enemies', 'jjack', PARADE, (930, 700, 1610, 920), {'shut': 1, 'peek': 2, 'up-1': 3, 'up-2': 4}, 1.08, (190, 246), flip=False)
    shop.cast('enemies', 'jjack', PARADE, (930, 700, 1610, 920), {'hat': 4, 'scared': 2}, 1.08, (190, 246), flip=False)
    shop.cast('enemies', 'jrocket', FX, (0, 0, 1010, 166), {'fly-1': 1, 'fly-2': 2, 'fly-3': 3}, .66, (250, 110), middle, (125, 55))
    print('Turbo-Man'); turbo()


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
