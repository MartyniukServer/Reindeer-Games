"""
Pictures for Snow Day (Christmas Movie Collection, A Christmas Story): the knitted 1940s neighbourhood, the schoolyard, the department
store window and the living room with the leg lamp; snow forts, sleds, mailboxes, snowmen, the frozen flagpole, the leg lamp that wobbles,
the pink bunny suit; Ralphie, his little brother Randy in his snowsuit, the two bullies throwing snowballs, the neighbours' hounds and the
department store Santa. The picked reindeer plays.

    python tools/build_snow_day.py --out assets/game

Reads assets/source/2026-12-18-batch12 (story-1 to story-6). Names start with 'cs' (Rooftop Rescue already has most 's' names).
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

SHEETS = os.path.join(art.SRC, '2026-12-18-batch12')
BACK, PROPS, LAND, SNOW, GANG, FX = ('story-1-backdrops', 'story-2-leglamp-bunny-sled-fort', 'story-3-town-terrain-stores', 'story-4-snowballs-flagpoles-sleds-lamps',
                                     'story-5-ralphie-bullies-dogs-santa', 'story-6-lights-snow-chimneys-fx')
ice.SHEETS = shop.SHEETS = roof.SHEETS = SHEETS
piece, sheet = ice.piece, ice.sheet


def panel(out, box, a, b):
    """Columns a to b of one of the four paintings (box), followed by themselves mirrored: both joins are mirror lines, so it repeats without a seam."""
    p = np.asarray(Image.open(os.path.join(SHEETS, BACK + '.png')).convert('RGB'))[box[1]:box[3], box[0]:box[2]][:, a:b]
    two = np.concatenate([p[:, ::-1], p], 1); im = art.resize(Image.fromarray(np.ascontiguousarray(two)), h=640); art.save(im, 'backgrounds/' + out, 78); print('  ', out, im.size)


def canvas(out, im, size, at):
    c = Image.new('RGBA', size); c.alpha_composite(im, (round(at[0] - im.width / 2), round(at[1] - im.height / 2))); art.save(c, out); print('  ', out, im.size)


def whole(src, region, w=None, h=None):
    """Everything in the box, also the parts that do not touch (the snow around a fort)."""
    rgb = np.pad(sheet(src, region), ((6, 6), (6, 6), (0, 0))); im = Image.fromarray(ice.cut.matte_black(rgb, floor=12, guard=1)); im = im.crop(im.getbbox())
    return art.resize(im, w=w, h=h)


def middle(a):
    solid = a[..., 3] > 60; ys, xs = np.nonzero(solid); return (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2


def unglow(im):
    """The leg lamp glows on the sheet: the dark orange haze around the shade is taken away (only dark parts joined to the outside, above the shoe)."""
    import scipy.ndimage as nd
    a = np.asarray(im).copy(); h = a.shape[0]; dark = (a[..., :3].max(2) < 80) & (np.arange(h)[:, None] < h * .7); out = a[..., 3] < 30
    lab, _ = nd.label(out | dark); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    gone = np.isin(lab, list(edge)) & dark; a[..., 3][gone] = 0; a[..., 3] = np.minimum(a[..., 3], (nd.uniform_filter((a[..., 3] > 0).astype(float), 3) * 255).astype(np.uint8))
    return Image.fromarray(a)


def main():
    print('backdrops')
    panel('cstory-1', (0, 0, 833, 465), 0, 678)            # the neighbourhood at sunset, cut before the old car so it is not doubled
    panel('cstory-2', (839, 0, 1672, 465), 0, 833)         # the schoolyard with the snow fort
    panel('cstory-3', (0, 471, 833, 941), 175, 505)        # the department store window, cut through the boy seen from behind and through the leg lamp
    panel('cstory-4', (839, 471, 1672, 941), 311, 833)     # the living room, cut through the leg lamp in the window
    print('scenery')
    for name, src, region, h in [('cscabin', PROPS, (11, 704, 336, 1002), 120), ('cscar', PROPS, (336, 716, 776, 1002), 110), ('cslamppost', PROPS, (1371, 617, 1526, 1005), 170),
                                 ('csfence', PROPS, (943, 749, 1375, 992), 90), ('cssnowman', PROPS, (752, 388, 992, 702), 130), ('csfort-1', PROPS, (6, 446, 398, 692), 110),
                                 ('csfort-2', PROPS, (398, 446, 735, 690), 110), ('csflag', PROPS, (521, 4, 724, 419), 190), ('cssuit', PROPS, (274, 4, 527, 445), 120),
                                 ('cspark', LAND, (5, 5, 683, 180), 100), ('cssteps', LAND, (7, 186, 553, 370), 110), ('csfence2', LAND, (8, 381, 420, 517), 80),
                                 ('cssledpile', LAND, (1159, 382, 1410, 515), 80), ('cswindows', LAND, (6, 520, 1149, 749), 150), ('csentry', LAND, (1159, 516, 1493, 750), 150),
                                 ('csawning', LAND, (1497, 524, 1771, 747), 140), ('cscrates', LAND, (980, 389, 1158, 515), 70),
                                 ('cschim-1', FX, (13, 630, 228, 858), 120), ('cschim-2', FX, (237, 645, 440, 860), 120),
                                 ('cswindow', FX, (1058, 834, 1288, 1001), 90), ('cslights', FX, (0, 0, 762, 190), 70)]:
        im = whole(src, region, h=h); art.save(im, 'scenery/' + name); print('  ', name, im.size)
    print('ground')
    lake.skin('cssweat', LAND, ((701, 105, 731, 178), (731, 105, 841, 178), (841, 105, 871, 178)), 1.0, quiet=.5)        # red knit with snow and a band of snowflakes
    lake.skin('csbrick', LAND, ((1646, 768, 1672, 879), (1218, 768, 1351, 879), (1740, 768, 1766, 879)), 1.0, quiet=.5)  # red brick with snow (the school, the store, the roofs)
    roof.GROUND = FX; roof.floating('csledge', ((235, 882, 265, 984), (265, 882, 424, 984), (424, 882, 454, 984)), 50)    # green knit with snow and icicles
    print('portal: a golden star, turning')
    star = ice.get(FX, (173, 350, 335, 484)); star = star.resize((230, round(230 * star.height / star.width)), Image.LANCZOS)
    sq = Image.new('RGBA', (250, 250)); sq.alpha_composite(star, ((250 - star.width) // 2, (250 - star.height) // 2))       # square first, so turning it never cuts off a point
    for i in range(3): canvas(f'effects/csportal-{i + 1}', sq.rotate(-15 * i, resample=Image.BICUBIC), (260, 290), (130, 150))      # 8 points: three turns of 15 degrees make a smooth loop
    print('flying gates: brick chimneys with snow and icicles')
    blk = art.resize(ice.get(LAND, (1222, 832, 1348, 876)), w=148); c = Image.new('RGBA', (148, 130))
    for y in range(0, 130, blk.height - 2): c.alpha_composite(blk, (0, y))
    art.save(c, 'hazards/csblock'); print('   csblock', blk.size)
    cap = art.resize(ice.get(FX, (12, 883, 228, 983)), w=176); c = Image.new('RGBA', (176, cap.height)); c.alpha_composite(cap, (0, 0)); art.save(c, 'hazards/cscap'); print('   cscap', cap.size)
    print('bouncy pads: a red saucer sled, a pile of snowballs')
    for k, (src, box) in enumerate([(PROPS, (1202, 7, 1511, 197)), (PROPS, (1281, 215, 1529, 397))], 1):
        im = ice.get(src, box); im = art.resize(im, w=124) if im.width / im.height > 124 / 108 else art.resize(im, h=108); c = Image.new('RGBA', (132, 116)); c.alpha_composite(im, ((132 - im.width) // 2, 116 - im.height)); art.save(c, f'objects/cspad-{k}')
    print('dangers')
    for name, src, box, w in [('cssled', SNOW, (752, 390, 964, 510), 112), ('csmailbox', PROPS, (771, 719, 936, 1004), 60), ('csradio', PROPS, (1275, 403, 1500, 619), 80),
                              ('cscrate', PROPS, (1000, 464, 1279, 692), 92), ('csbunny', PROPS, (274, 4, 527, 445), 62), ('cspile', PROPS, (1281, 215, 1529, 397), 92),
                              ('cspole', SNOW, (584, 540, 875, 666), 120), ('csman-1', SNOW, (290, 210, 439, 349), 80), ('csman-2', SNOW, (444, 190, 599, 349), 76),
                              ('csman-3', SNOW, (603, 216, 767, 349), 84), ('csgift', FX, (1334, 812, 1514, 993), 80), ('csheap', SNOW, (1088, 542, 1283, 649), 104),
                              ('csroll', SNOW, (390, 11, 570, 183), 184), ('csball', FX, (612, 238, 695, 312), 60), ('csstar', FX, (19, 364, 156, 475), 100)]:
        piece('hazards/' + name, src, box, w=w)
    lamp = unglow(ice.get(SNOW, (53, 672, 229, 1012))); lamp = ice.sharper(art.resize(lamp, w=60), 1)
    for k, turn in enumerate([0, 5, 0, -5], 1):         # the leg lamp wobbles: turned around the middle of its base
        c = Image.new('RGBA', (96, lamp.height + 8)); c.alpha_composite(lamp, (18, 4)); c = c.rotate(turn, resample=Image.BICUBIC, center=(48, lamp.height))
        art.save(c, f'hazards/cslamp-{k}'); print(f'  hazards/cslamp-{k}', c.size)
    print('enemies')
    shop.cast('enemies', 'ralphie', GANG, (0, 0, 1536, 176), {'stand': 1, 'walk-1': 2, 'walk-2': 3, 'walk-3': 4, 'walk-4': 5, 'cheer': 9, 'dizzy': 10}, .92, (220, 170))
    shop.cast('enemies', 'randy', GANG, (0, 176, 1536, 352), {'crouch': 1, 'walk-1': 2, 'walk-2': 3, 'walk-3': 4, 'walk-4': 5, 'flat': 6, 'laugh': 8}, .92, (260, 170))
    shop.cast('enemies', 'farkus', GANG, (0, 352, 1536, 522), {'idle-1': 1, 'idle-2': 2, 'wind-1': 5, 'wind-2': 6, 'throw': 7, 'shock': 8, 'dizzy': 9}, .92, (260, 170))      # the snowball beside him is too small to count
    shop.cast('enemies', 'dill', GANG, (0, 522, 1536, 694), {'idle-1': 1, 'idle-2': 2, 'wind-1': 5, 'wind-2': 6, 'throw': 7, 'shock': 8, 'dizzy': 9}, .92, (260, 170))
    shop.cast('enemies', 'bumpus', GANG, (0, 694, 1536, 816), {'stand': 1, 'run-1': 2, 'run-2': 3, 'run-3': 4, 'bark': 5, 'flat': 6}, .92, (290, 130), flip=False)   # runs the same way as the player
    shop.cast('enemies', 'cssanta', GANG, (0, 816, 1536, 1020), {'stand': 1, 'walk-1': 2, 'walk-2': 3, 'gift': 6, 'shock': 8, 'dizzy': 9}, .9, (220, 190))
    shop.cast('enemies', 'csrun', SNOW, (976, 389, 1256, 508), {'roll-1': 1}, 1.0, (310, 140))                                      # a runaway sled with snow flying behind it
    ball = ice.get(SNOW, (782, 227, 971, 344)).transpose(Image.FLIP_LEFT_RIGHT); ball = ice.sharper(art.resize(ball, w=150), 1)        # a snowball with streaks, flying at you
    for k, turn in enumerate([0, -7, 7], 1): canvas(f'enemies/csfly-fly-{k}', ball.rotate(turn, resample=Image.BICUBIC, expand=True), (190, 140), (95, 70))


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main(); print(f'total {art.total / 1e6:.2f} MB')
