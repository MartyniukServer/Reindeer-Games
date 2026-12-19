"""
Pictures for Christmas in the Big City (Christmas Movie Collection, Elf): the North Pole and New York, the workshop floor, sidewalks, brick
walls and roofs, taxis, revolving doors, candy, syrup, snowballs, the mailroom, Central Park. There is no sheet of characters for this movie:
the elves, the wind-up robot and the toy bear come from Rooftop Rescue (src/render.js adds their pictures to this level's pack).

    python tools/build_big_city.py --out assets/game

Reads assets/source/2026-12-18-batch12 (elf-1 to elf-5). Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image
import build_game_art as art
import build_frostbite_caverns as ice
import build_thin_ice as lake
import build_workshop_mayhem as shop
import build_rooftop_rescue as roof

SHEETS = os.path.join(art.SRC, '2026-12-18-batch12')
BACK, CITY, LAND, STREET, FX = ('elf-1-northpole-newyork-backdrop', 'elf-2-city-props-candy-mail', 'elf-3-terrain-escalators', 'elf-4-taxis-doors-snowballs-gifts', 'elf-5-snowballs-candy-syrup-fx')
ice.SHEETS = shop.SHEETS = roof.SHEETS = SHEETS
piece, sheet = ice.piece, ice.sheet
TOWER = 1216        # the Empire State Building's spire: the city backdrops are cut through it, so the mirror makes it whole


def panel(out, a, b):
    """Columns a to b of the painting, followed by themselves mirrored: both joins are mirror lines, so it repeats without a seam."""
    s = sheet(BACK, (a, 0, b, 941)); two = np.concatenate([s[:, ::-1], s], 1)
    im = art.resize(Image.fromarray(np.ascontiguousarray(two)), h=640); art.save(im, 'backgrounds/' + out, 78); print('  ', out, im.size)


def canvas(out, im, size, at):
    c = Image.new('RGBA', size); c.alpha_composite(im, (round(at[0] - im.width / 2), round(at[1] - im.height / 2))); art.save(c, out); print('  ', out, im.size)


def flipped(out, src, box, w):
    """Drawn facing right on the sheet; the game wants what comes at him facing left."""
    im = art.resize(ice.get(src, box).transpose(Image.FLIP_LEFT_RIGHT), w=w); art.save(im, out); print('  ', out, im.size)


def main():
    print('backdrops')
    panel('elf-1', 0, 700)              # the North Pole: Santa's village and the mountain
    panel('elf-2', 640, TOWER)          # Central Park, the skyline and the Empire State Building
    panel('elf-3', TOWER, 1672)         # the department store
    print('scenery')
    for name, box, h in [('eshop', (405, 6, 909, 281), 150), ('estore', (932, 0, 1266, 281), 160), ('emailroom', (1283, 12, 1774, 289), 120), ('ekiosk', (11, 496, 365, 740), 120),
                         ('elamppost', (404, 476, 490, 737), 120), ('epine-1', (555, 468, 703, 720), 110), ('epine-2', (704, 518, 816, 720), 90), ('ebench', (864, 534, 1152, 701), 55),
                         ('elolly', (16, 277, 195, 506), 100), ('ecanes', (200, 279, 378, 495), 100), ('ecab', (4, 31, 389, 258), 70), ('ebelt', (478, 719, 945, 881), 70), ('esacks', (1357, 725, 1757, 879), 60)]:
        piece('scenery/' + name, CITY, box, h=h)
    piece('scenery/egarland', STREET, (16, 510, 673, 693), h=60)
    piece('scenery/ebigcane', STREET, (1286, 490, 1479, 759), h=120)
    print('ground')
    lake.skin('ebeam', LAND, ((11, 775, 60, 897), (60, 775, 288, 897), (288, 775, 336, 897)), 1.0, quiet=.5)          # the workshop floor: beams and a gear
    lake.skin('enorth', LAND, ((10, 14, 56, 135), (56, 14, 290, 135), (290, 14, 330, 135)), 1.0, quiet=.5)            # green North Pole wall with garland
    lake.skin('ebrick', LAND, ((350, 157, 392, 288), (392, 157, 576, 288), (576, 157, 617, 288)), 1.0, quiet=.5)      # New York: red brick with a lit window
    lake.skin('esweat', LAND, ((186, 907, 220, 1017), (220, 907, 360, 1017), (360, 907, 393, 1017)), 1.0, quiet=.5)   # the store floor: red knit with snowflakes
    lake.skin('eroof', LAND, ((398, 490, 430, 627), (430, 490, 584, 627), (584, 490, 616, 627)), 1.0, quiet=.5)       # green shingled roofs
    roof.GROUND = LAND; roof.floating('ecane', ((1231, 649, 1262, 705), (1262, 649, 1381, 705), (1381, 649, 1412, 705)), 56)      # small candy-cane ledges
    print('portal: the revolving door, turning (he goes through it into the sky and back)')
    for i, box in enumerate(((1178, 35, 1359, 237), (1379, 34, 1559, 237), (1578, 34, 1758, 237)), 1):
        im = art.resize(ice.get(STREET, box), w=236); canvas(f'effects/eportal-{i}', im, (260, 290), (130, 286 - im.height / 2))
    print('flying gates: candy-cane pillars crowned with icicles')
    blk = art.resize(ice.get(LAND, (570, 690, 665, 755)), w=148); c = Image.new('RGBA', (148, 130))
    for y in range(0, 130, blk.height - 2): c.alpha_composite(blk, (0, y))
    art.save(c, 'hazards/eblock'); print('   eblock', blk.size)
    cap = art.resize(ice.get(STREET, (1341, 767, 1503, 869)).transpose(Image.FLIP_TOP_BOTTOM), h=80); c = Image.new('RGBA', (176, 84)); c.alpha_composite(cap, ((176 - cap.width) // 2, 84 - cap.height)); art.save(c, 'hazards/ecap')
    print('dangers')
    for name, src, box, w in [('esyrup', CITY, (891, 288, 1051, 497), 80), ('ecookie', CITY, (1292, 335, 1517, 471), 112), ('epancake', CITY, (1533, 303, 1768, 474), 112),
                              ('egum', CITY, (638, 343, 863, 473), 112), ('enews', CITY, (1377, 484, 1542, 720), 84), ('email', CITY, (1583, 502, 1739, 719), 84),
                              ('etrash', CITY, (1190, 517, 1328, 700), 76), ('egift', CITY, (54, 742, 218, 881), 100), ('egifts', CITY, (230, 763, 438, 881), 120),
                              ('ebar', STREET, (15, 709, 359, 871), 140), ('etree-1', STREET, (382, 660, 549, 873), 100), ('etree-2', STREET, (589, 693, 743, 873), 92), ('etree-3', STREET, (778, 719, 912, 873), 82),
                              ('elamp', STREET, (699, 487, 860, 647), 116), ('estar', STREET, (1409, 258, 1582, 480), 100), ('eorn', STREET, (1611, 258, 1751, 483), 90),
                              ('esnow', FX, (33, 89, 151, 208), 184), ('esball', FX, (33, 89, 151, 208), 60)]:
        piece('hazards/' + name, src, box, w=w)
    for i, (src, box) in enumerate(((STREET, (1525, 516, 1751, 762)), (FX, (18, 611, 165, 671))), 1):      # bouncy: an elf shoe on a spring, a puddle of maple syrup
        im = ice.get(src, box); k = min(128 / im.width, 112 / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        canvas(f'objects/epad-{i}', im, (132, 116), (66, 114 - im.height / 2))      # every pad is drawn 66 x 58, so each sits on a canvas of that shape
    print('enemies')
    flipped('enemies/etaxi-roll-1', STREET, (23, 7, 424, 248), 300)     # a taxi that charges at you


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
