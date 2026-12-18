"""
Pictures for Nightmare Noel (Christmas Movie Collection, The Nightmare Before Christmas): a snowy graveyard, Halloween Town with its gothic
roofs, the spiral hill, a strange toy workshop, a haunted forest, and at the end Christmas Town. Swirling portals, ghosts, Zero the ghost dog
(racing up from behind), flying jack-o'-lanterns, bats, presents that snap their jaws, pumpkins swinging on ropes, a fence of bones that
builds itself up as you come, a spinning bat, tombstones, jack-o'-lanterns and spooky presents. The player is the reindeer you picked.
There is no sheet of bad guys for this movie yet (no Oogie Boogie, no Lock, Shock and Barrel): they all come from the danger and effects sheets.

    python tools/build_nightmare_noel.py --out assets/game

Reads assets/source/2026-12-17-batch11 (the .png copies of the sheets). Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image
import build_game_art as art
import build_frostbite_caverns as ice
import build_thin_ice as lake
import build_workshop_mayhem as shop
import build_rooftop_rescue as roof

SHEETS = os.path.join(art.SRC, '2026-12-17-batch11')
BACK, FX, TRAPS, GROUND, PROPS = ('16-nightmare-backdrop', '17-nightmare-fx', '18-nightmare-hazards', '19-nightmare-terrain', '20-nightmare-scenery')
ice.SHEETS = shop.SHEETS = roof.SHEETS = SHEETS
piece, sheet, cast = ice.piece, ice.sheet, shop.cast


def mirrored(out, a, b):
    """The stretch of the backdrop from x = a to x = b, followed by itself mirrored. Both seams are mirror lines, so it repeats without a join.
    Cut through the moon (Halloween Town) and through the big Christmas tree (Christmas Town), so they stay whole."""
    s = sheet(BACK, (0, 0, 1672, 941))[:, a:b]; two = np.concatenate([s[:, ::-1], s], 1)
    im = art.resize(Image.fromarray(np.ascontiguousarray(two)), h=640); art.save(im, 'backgrounds/' + out, 78); print('  ', out, im.size)


def middle(a):
    """Middle of the whole drawing: for a bat, which has no feet to stand on."""
    y, x = np.nonzero(a[..., 3] > 60); return x.mean(), y.mean()


def glow(lo, hi):
    """Middle of the brightly glowing part between these colours (Zero's nose, the jack-o'-lantern): it stays put while the trail behind it changes."""
    def find(a):
        m = np.all((a[..., :3] >= lo) & (a[..., :3] <= hi), -1) & (a[..., 3] > 200); y, x = np.nonzero(m); return (np.median(x), np.median(y)) if len(x) > 8 else middle(a)
    return find


def portal(i, box):
    """A swirl of purple and orange that turns: on a 260 x 290 canvas like Aurora Ascension's ring, high up, so it floats above the snow."""
    im = ice.get(FX, box); im = ice.sharper(art.resize(im, w=236), 236 / im.width); c = Image.new('RGBA', (260, 290)); c.alpha_composite(im, ((260 - im.width) // 2, max(0, 120 - im.height // 2)))
    art.save(c, f'effects/nportal-{i}'); print('   portal', i, im.size)


def main():
    print('scenery')
    mirrored('nightmare-1', 277, 1010); mirrored('nightmare-2', 1095, 1542)
    for name, sheet_, box, h in [('ntree', PROPS, (968, 11, 1422, 242), 230), ('ntreel', PROPS, (1440, 7, 1761, 242), 230), ('nlamp', PROPS, (16, 473, 169, 680), 210), ('nlamp2', PROPS, (203, 477, 412, 681), 210),
                                 ('nlant-1', PROPS, (436, 475, 566, 672), 120), ('nlant-2', PROPS, (600, 468, 724, 681), 130), ('nlant-3', PROPS, (751, 475, 878, 676), 120), ('nfence', PROPS, (887, 506, 1171, 680), 120),
                                 ('ngate', PROPS, (1187, 469, 1756, 680), 190), ('nsally', PROPS, (1157, 248, 1415, 478), 170), ('nmound', PROPS, (619, 762, 831, 877), 90), ('ncane', PROPS, (827, 689, 939, 877), 170),
                                 ('nwave', PROPS, (1130, 688, 1519, 877), 190), ('nlolly', PROPS, (1532, 699, 1766, 877), 160), ('nspiral', FX, (912, 749, 1179, 979), 250), ('nfog', FX, (1311, 10, 1530, 208), 120)]:
        piece('scenery/' + name, sheet_, box, h=h, holes=name in ('nfence', 'ngate'))      # see through between the bars
    print('ground')
    lake.skin('nknit', GROUND, ((1582, 366, 1628, 454), (1598, 366, 1748, 454), (1716, 366, 1762, 454)), 1.25, quiet=.45)
    lake.skin('nroof', GROUND, ((1371, 541, 1421, 662), (1620, 557, 1754, 660), (1712, 557, 1762, 660)), 1.0, quiet=.45)
    roof.GROUND = GROUND; roof.floating('nledge', ((1291, 782, 1331, 882), (1321, 782, 1461, 882), (1450, 782, 1490, 882)), 86)
    print('portals')
    for i, box in enumerate(((2, 780, 178, 952), (183, 764, 362, 973), (362, 764, 545, 973)), 1): portal(i, box)
    print('dangers')
    for i, (box, w) in enumerate((((11, 685, 186, 877), 128), ((198, 685, 326, 877), 96), ((339, 697, 492, 878), 116), ((493, 704, 623, 877), 104)), 1): piece(f'hazards/ntomb-{i}', PROPS, box, w=w)
    for i, (box, w) in enumerate((((5, 8, 264, 242), 152), ((279, 77, 441, 242), 116), ((456, 25, 589, 242), 88)), 1): piece(f'hazards/npkn-{i}', PROPS, box, w=w)
    for i, (box, w) in enumerate((((267, 265, 486, 465), 128), ((498, 258, 683, 465), 112), ((697, 317, 869, 464), 118)), 1): piece(f'hazards/ngift-{i}', PROPS, box, w=w)
    piece('hazards/nspin', TRAPS, (2, 680, 272, 890), w=240)                     # the bat on a cross: the game turns it
    piece('hazards/npump', TRAPS, (255, 330, 395, 466), w=108)                   # the pumpkin on its rope: the game swings it
    cast('hazards', 'nbones', TRAPS, (0, 480, 1420, 660), {1: 1, 2: 2, 3: 3, 4: 4}, .76, (264, 136))      # whole, whole, falling apart, a heap
    print('enemies')
    cast('enemies', 'nchomp', TRAPS, (0, 0, 1400, 230), {'shut': 1, 'peek': 2, 'up-1': 3, 'hat': 4, 'up-2': 5, 'scared': 6}, .78, (176, 180), flip=False)
    cast('enemies', 'nghost', FX, (0, 0, 815, 215), {'walk-1': 1, 'walk-2': 2, 'walk-3': 3}, .8, (270, 170), where=middle, at=(135, 85))
    cast('enemies', 'zero', FX, (0, 580, 1536, 740), {f'fly-{i}': i for i in range(1, 6)}, .86, (330, 158), where=glow((225, 140, 0), (255, 235, 140)), at=(24, 46))      # his nose stays put
    cast('enemies', 'jackfly', FX, (0, 210, 815, 395), {'fly-1': 1, 'fly-2': 2, 'fly-3': 3}, .86, (280, 190), where=glow((230, 150, 0), (255, 240, 120)), at=(112, 114), flip=False)      # the face stays put
    cast('enemies', 'nbat', TRAPS, (1410, 690, 1665, 870), {'fly-1': 1, 'fly-2': 2, 'fly-3': 3}, 1.15, (214, 112), where=middle, at=(107, 56))


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
