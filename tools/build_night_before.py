"""
Pictures for level 14, The Night Before Christmas (the finale): the North Pole at night, three sweater grounds, presents to stand on,
toys to jump, saws, spiked balls, springs, the lantern, the fairy, the finish gate, the sunrise and Santa's sleigh.
The enemies of the earlier levels come back here with their own pictures (see PACKS in render.js), so they are not cut again.

    python tools/build_night_before.py --out assets/game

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
SCENE, GROUND, GANG, DANGER, SKY, PROPS, TOYS = ('finale-01-north-pole-scene', 'finale-02-ground-bridges-gift-blocks-finish-gate', 'finale-03-nutcracker-fairy-elf-yeti',
                                                  'finale-04-mixed-dangers-springs-balloons-lanterns', 'finale-05-fireworks-parachute-swirl-confetti-sunrise',
                                                  'finale-06-santas-workshop-sleigh-tree-snowman-props', 'finale-07-stocking-bells-ornaments-toys-gifts')
ice.SHEETS = shop.SHEETS = SHEETS
piece, sheet, cast = ice.piece, ice.sheet, shop.cast


def backdrop():
    """The North Pole: cut through the middle of the moon and through the middle of the workshop's gear door, then mirrored:
    one moon and one workshop. The big tree at the right edge stays out."""
    a = sheet(SCENE, (0, 0, 1672, 941)); r, g, b = (a[..., i].astype(int) for i in range(3))
    moon = (r > 200) & (g > 185) & (b < 205) & (r - b > 35); moon[260:] = False; moon[:, 450:] = False
    x = int(np.median(np.nonzero(moon)[1])); a = a[:, x:1376]
    im = art.resize(Image.fromarray(np.concatenate([a, a[:, ::-1]], 1)), h=640); art.save(im, 'backgrounds/npole', 78); print('  npole', im.size, 'moon at', x)


def ledge():
    """Thin blue sweater ledges, the same way as in Sweater Overload."""
    for side, box in (('left', (6, 720, 96, 808)), ('mid', (110, 720, 300, 808)), ('right', (239, 720, 329, 808))):
        a = np.asarray(ice.get(GROUND, box))
        if side == 'mid': a = lake.cut.make_seamless(a[:, 14:-14], overlap=range(24, 70))
        im = ice.sharper(art.resize(Image.fromarray(np.ascontiguousarray(a)), h=80), 1.2); c = Image.new('RGBA', (im.width, 104)); c.paste(im, (0, 20)); art.save(c, f'terrain/fledge-{side}'); print('  fledge', side, c.size)


def squash(name, src, box, size):
    im = ice.get(src, box).resize(size, Image.LANCZOS); art.save(im, name); print(' ', name, im.size)


def sunrise():
    """Three moments of the sun coming up behind knitted clouds (the sheet has eight)."""
    for i, k in enumerate((3, 5, 7), 1): piece(f'effects/sun-{i}', SKY, (7 + 192 * k - 8, 838, min(1536, 7 + 192 * (k + 1)), 1012), w=380)


def main():
    print('scenery'); backdrop()
    for name, src, box, w in [('fworkshop', PROPS, (2, 0, 951, 418), 520), ('fgazebo', PROPS, (10, 428, 345, 690), 260), ('ffountain', PROPS, (354, 431, 635, 690), 240),
                              ('fbench', PROPS, (645, 554, 852, 689), 170), ('fsnowman', PROPS, (845, 437, 1028, 689), 150), ('ftree', PROPS, (1014, 215, 1349, 684), 280),
                              ('fpine-1', PROPS, (1271, 226, 1450, 436), 150), ('fpine-2', PROPS, (1453, 221, 1570, 409), 110), ('fpine-3', PROPS, (1561, 316, 1644, 423), 80),
                              ('ffence-1', PROPS, (914, 722, 1233, 859), 230), ('fmound', PROPS, (1485, 720, 1770, 857), 220), ('frocks', TOYS, (473, 667, 838, 878), 240),
                              ('flights', TOYS, (1324, 699, 1761, 877), 300), ('fballoon-1', DANGER, (10, 787, 138, 1002), 120), ('fballoon-2', DANGER, (149, 787, 274, 1002), 120),
                              ('fballoon-3', DANGER, (284, 787, 405, 1001), 120)]:
        piece('scenery/' + name, src, box, w=w)
    print('ground')
    lake.skin('fg-red', GROUND, ((12, 12, 112, 136), (100, 12, 330, 136), (242, 12, 342, 136)), 1.6, quiet=.45)
    lake.skin('fg-green', GROUND, ((10, 155, 110, 271), (272, 155, 499, 271), (552, 155, 652, 271)), 1.7, quiet=.45)
    lake.skin('fg-blue', GROUND, ((6, 720, 106, 808), (110, 720, 300, 808), (229, 720, 329, 808)), 2.2, quiet=.45)
    ledge()
    for i, box in enumerate([(740, 586, 848, 702), (873, 593, 985, 701), (1004, 593, 1092, 702)], 1): piece(f'terrain/fblock-{i}', GROUND, box, w=124)
    print('dangers')
    piece('hazards/fblock', GROUND, (873, 593, 985, 701), w=148)
    squash('hazards/fcap', DANGER, (279, 36, 435, 194), (176, 84))
    for i, box in enumerate([(937, 13, 1130, 204), (1140, 13, 1328, 203), (1337, 13, 1523, 201)], 1): piece(f'hazards/fsaw-{i}', DANGER, box, w=170)
    for i, box in enumerate([(18, 617, 168, 771), (173, 618, 318, 771), (322, 619, 469, 771)], 1): piece(f'hazards/fmine-{i}', DANGER, box, w=150)
    for i, box in enumerate([(250, 476, 418, 649), (423, 475, 591, 652), (596, 470, 771, 652)], 1): piece(f'hazards/fgift-{i}', TOYS, box, w=124)
    piece('hazards/fdrum', TOYS, (1529, 467, 1753, 694), w=130)
    piece('hazards/fhorse', TOYS, (771, 428, 1049, 683), w=150)
    piece('hazards/flamp', DANGER, (890, 858, 987, 1013), w=100)
    print('objects')
    for i, box in enumerate([(1076, 218, 1219, 397), (1240, 218, 1378, 397), (1399, 219, 1528, 396)], 1): piece(f'objects/fspring-{i}', DANGER, box, w=132)
    piece('objects/fgate', GROUND, (1068, 680, 1536, 1012), w=600)
    piece('objects/santa', PROPS, (845, 5, 1757, 237), w=760)
    print('effects'); sunrise()
    print('enemies')
    cast('enemies', 'fairy', GANG, (240, 288, 1536, 362), {f'fly-{i}': i for i in range(1, 8)}, 2, (320, 160), where=sky.face, at=(150, 70))
    cast('enemies', 'fairy', GANG, (240, 418, 1536, 486), {'happy': 1, 'laugh': 3, 'shout': 4}, 2, (320, 160), where=sky.face, at=(150, 70))
    print(f'total {art.total / 1e6:.2f} MB')


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main()
