"""
Pictures for Runaway Railway (Christmas Movie Collection, The Polar Express): the station, the dining car, the roofs of the train, the mountains,
the bridges, the frozen lake under the northern lights, and the North Pole station. The conductor walks the train, the hobo races along the roofs,
waiters toss mugs of hot chocolate, a runaway locomotive charges at you, golden tickets flutter through the sky, bells swing. The player is the
reindeer you picked; the fly and run portals are a big glowing sleigh bell.

    python tools/build_polar_express.py --out assets/game

Reads assets/source/2026-12-18-batch12 (polar-1 to polar-6). Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image
import build_game_art as art
import build_frostbite_caverns as ice
import build_thin_ice as lake
import build_workshop_mayhem as shop
import build_rooftop_rescue as roof
import build_nightmare_noel as night

SHEETS = os.path.join(art.SRC, '2026-12-18-batch12')
BACK, TRAIN, TILES, TRAPS, GANG, FX = ('polar-1-backdrops', 'polar-2-train-cocoa-bells-signals', 'polar-3-train-roofs-bridges-tracks',
                                       'polar-4-tunnels-signals-suitcases-cars-ice', 'polar-5-conductor-train-hobo-waiter', 'polar-6-steam-tickets-sparks-bells')
ice.SHEETS = shop.SHEETS = roof.SHEETS = night.SHEETS = SHEETS
piece, sheet, cast, middle = ice.piece, ice.sheet, shop.cast, night.middle


def panel(out, box, a, b):
    """One painting of the backdrop sheet (the sheet has a big one on top and eight small ones), from column a to b, followed by itself mirrored:
    both seams are mirror lines, so it repeats without a join. The station and the dining car are cut through their middle, so they stay whole."""
    s = sheet(BACK, box)[:, a:b]; two = np.concatenate([s[:, ::-1], s], 1)
    im = art.resize(Image.fromarray(np.ascontiguousarray(two)), h=640); art.save(im, 'backgrounds/' + out, 78); print('  ', out, im.size)


def canvas(out, im, size, at):
    """A picture on a fixed canvas, its middle at 'at' (frames of one animation, or pictures the game draws at a fixed shape)."""
    c = Image.new('RGBA', size); c.alpha_composite(im, (round(at[0] - im.width / 2), round(at[1] - im.height / 2))); art.save(c, out); print('  ', out, im.size)


def main():
    print('backdrops')
    panel('polar-1', (0, 0, 1672, 461), 640, 1672)          # the train on the bridge, the lake and the North Pole far off
    panel('polar-2', (420, 465, 834, 689), 0, 414)          # the frozen lake under the northern lights
    panel('polar-3', (839, 465, 1252, 689), 0, 413)         # snowy forest and mountains
    panel('polar-4', (1258, 465, 1672, 689), 206, 414)      # the North Pole station, cut through its dome
    panel('polar-5', (839, 693, 1252, 941), 206, 413)       # the dining car, cut through its aisle
    print('scenery')
    for name, src, box, h in [('plamp', TRAIN, (893, 574, 1043, 880), 210), ('plamp2', TRAIN, (1115, 618, 1345, 878), 190), ('pbench', TRAIN, (1390, 661, 1712, 872), 100),
                              ('pcross', TRAIN, (77, 573, 252, 878), 190), ('plight', TRAIN, (359, 587, 512, 877), 160), ('psema', TRAIN, (586, 580, 839, 877), 160),
                              ('pengine', TRAIN, (3, 3, 785, 323), 190), ('pcarriage', TRAIN, (789, 97, 1283, 318), 130),
                              ('ptunnel-1', TRAPS, (25, 5, 461, 271), 230), ('ptunnel-2', TRAPS, (477, 1, 836, 271), 230), ('ptunnel-3', TRAPS, (856, 2, 1220, 271), 230)]:
        piece('scenery/' + name, src, box, h=h)
    print('ground')
    lake.skin('pcar', TILES, ((214, 163, 300, 334), (300, 163, 620, 334), (620, 163, 704, 334)), .9, quiet=.5)        # the roof of a carriage, windows lit
    lake.skin('pbridge', TILES, ((24, 362, 130, 509), (130, 362, 430, 509), (620, 362, 711, 509)), 1.0, quiet=.5)     # a red bridge with stone piers
    roof.GROUND = TILES; roof.floating('pledge', ((14, 623, 70, 719), (70, 623, 330, 719), (330, 623, 391, 719)), 80)      # a floating slab of ice with icicles
    print('cracking ice')
    for i, box in enumerate(((39, 749, 366, 873), (726, 752, 1034, 875), (1061, 751, 1376, 878), (1404, 742, 1725, 878)), 1):
        im = art.resize(ice.get(TRAPS, box), w=322); canvas(f'terrain/pcrack-{i}', im, (346, 190), (169, 13 + im.height / 2))
    print('portal: the sleigh bell')
    for i, box in enumerate(((237, 800, 420, 971), (437, 794, 654, 989), (661, 782, 888, 1007), (893, 784, 1106, 995)), 1):
        im = ice.get(FX, box); k = 210 / 227; im = art.resize(im, w=round(im.width * k)); canvas(f'effects/pportal-{i}', im, (260, 290), (130, 120))
    print('flying gates: a red bridge pier, crowned with ice')
    pier = sheet(TILES, (1379, 395, 1526, 459)); blk = art.resize(Image.fromarray(lake.cut.matte_black(pier, floor=12, guard=1)), w=148); c = Image.new('RGBA', (148, 130))
    for y in (0, blk.height - 2): c.alpha_composite(blk, (0, min(y, 130 - blk.height)))
    art.save(c, 'hazards/pblock'); print('   pblock', blk.size)
    cap = Image.new('RGBA', (176, 84))
    for x, box in ((12, (1556, 625, 1629, 709)), (60, (1446, 625, 1521, 709)), (110, (1664, 625, 1744, 721))):
        sp = ice.get(TILES, box).transpose(Image.FLIP_TOP_BOTTOM); sp = art.resize(sp, h=80); cap.alpha_composite(sp, (x, 84 - sp.height))
    art.save(cap, 'hazards/pcap')
    print('dangers')
    for name, box, w in [('pcase-1', (84, 290, 300, 482), 132), ('pcase-2', (389, 296, 591, 473), 130), ('pcase-3', (688, 301, 906, 477), 136), ('pcase-4', (1219, 320, 1433, 483), 140),
                         ('pbox', (980, 298, 1145, 461), 110), ('pgift', (1489, 321, 1636, 466), 100)]:
        piece('hazards/' + name, TRAPS, box, w=w)
    piece('hazards/pmug-1', TRAIN, (44, 336, 268, 563), w=112); piece('hazards/pmug-2', TRAIN, (300, 343, 531, 561), w=112)
    piece('hazards/pcocoa', TRAIN, (300, 343, 531, 561), w=88)          # the mug a waiter throws
    piece('hazards/pbell', TRAIN, (1560, 330, 1731, 570), w=108)        # a jingle bell swinging on its rope
    print('enemies')
    cast('enemies', 'conductor', GANG, (0, 0, 1536, 245), {'stand': 1, 'walk-1': 3, 'walk-2': 4, 'walk-3': 5, 'whistle': 6, 'point': 7, 'shock': 9}, .96, (280, 236))
    cast('enemies', 'hobo', GANG, (0, 480, 1536, 712), {'stand': 1, 'run-1': 2, 'run-2': 3, 'run-3': 4, 'ski': 5, 'dizzy': 7}, .9, (300, 216))
    cast('enemies', 'waiter', GANG, (0, 740, 1536, 1010), {'idle-1': 1, 'idle-2': 2, 'wind-1': 3, 'wind-2': 6, 'throw': 7, 'shock': 8, 'laugh': 6}, .86, (300, 230))
    cast('enemies', 'ploco', GANG, (0, 265, 1536, 470), {'roll-1': 1, 'roll-2': 2, 'roll-3': 3}, .78, (340, 200))
    cast('enemies', 'pticket', FX, (0, 365, 1536, 505), {f'fly-{i}': i for i in range(1, 8)}, .8, (176, 120), where=middle, at=(88, 60), flip=False)


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
