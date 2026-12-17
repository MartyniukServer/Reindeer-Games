"""
Pictures for level 4, Elf Village: elves, toy train, snowman in a crate, shops, and the village painting as backdrop.

    python tools/build_elf_village.py --out assets/game

Reads assets/source/2026-12-16-batch3. Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
import cut_assets as cut
import build_game_art as art
import build_heroes as heroes
import build_frosty_forest as forest

SHEETS = forest.SHEETS3
ELF, SPROUT, TOYS, STUFF, SHOPS, WOOD = '02-elf-throw-striped-hat', '01-elf-throw-green-hat', '07-elf-train-crate', '09-chimneys-gifts-wreaths-ornaments', '10-village-buildings', '11-terrain-roofs-bridges'


def enemy(*a, **k): forest.enemy(*a, folder=SHEETS, **k)


def piece(name, sheet, region, w=None, h=None, holes=False):
    """One drawing from a sheet, the biggest thing inside the region."""
    p, _ = heroes.frames(sheet, region, [1], holes, SHEETS); im = art.resize(Image.fromarray(p[0][1 if holes else 0]), w=w, h=h); art.save(im, name); print(f'  {name} {im.size}')


def village():
    """The middle of the painting: hills full of houses, without its sky, moon, and big corner buildings. Mirrored, so it repeats without a seam."""
    a = np.asarray(Image.open(os.path.join(SHEETS, '12-village-scene.png')).convert('RGB')); x0, y0, x1, y1 = 612, 98, 1452, 600
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; a = a.copy(); night = np.median(a[60:100, 740:900].reshape(-1, 3), 0)
    for cx, cy, r in [(1292, 83, 76), (932, 106, 26), (1046, 47, 32)]: a[(xx - cx) ** 2 + (yy - cy) ** 2 < r * r] = night       # moon and big stars
    a[:150, :722] = night                                                                                                      # cloud
    part = a[y0:y1, x0:x1]; p = np.dstack([part, (forest.cut_sky(part, 34) * 255).astype(np.uint8)]); p = np.concatenate([p, p[:, ::-1]], 1)
    im = Image.fromarray(p).filter(ImageFilter.UnsharpMask(1.2, 40, 2)); print('  village', im.size); art.save(im, 'backgrounds/village', 80)


def blue_ground():
    """Level 1's red sweater in midnight blue with red trees."""
    for side in ('left', 'mid', 'right'):
        im = Image.open(os.path.join(art.ROOT, 'assets', 'game', 'terrain', f'ground-{side}.webp')).convert('RGBA'); a = np.asarray(im).astype(np.float32)
        r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx = a[..., :3].max(2); sat = (mx - a[..., :3].min(2)) / np.maximum(mx, 1); k = np.clip((sat - .38) / .25, 0, 1)[..., None]
        new = np.where((g > r)[..., None], np.dstack([g * 1.5 + 20, r * .5, b * .5 + 8]), np.dstack([g * .8 + 8, r * .30 + g * .5 + 6, r * .80 + 14]))
        a[..., :3] = a[..., :3] * (1 - k) + new * k; art.save(Image.fromarray(a.clip(0, 255).astype(np.uint8)), f'terrain/blue-{side}')


def main():
    print('enemies')
    enemy('elf', ELF, (0, 216, 1536, 408), {f'walk-{i}': i for i in range(1, 9)}, .94, (220, 190))
    enemy('elf', ELF, (0, 0, 1536, 206), {'idle-1': 1, 'idle-2': 5}, .84, (220, 190))
    enemy('elf', ELF, (0, 418, 1536, 612), {'wind-1': 5, 'wind-2': 8}, .90, (220, 190))
    enemy('elf', ELF, (0, 612, 1536, 822), {'throw': 5}, .90, (220, 190))
    enemy('elf', ELF, (0, 826, 990, 1010), {'laugh-1': 2, 'laugh-2': 3}, .98, (220, 190))
    enemy('sprout', SPROUT, (0, 152, 1536, 298), {f'walk-{i}': i for i in range(1, 9)}, 1.06, (230, 165))
    enemy('sprout', SPROUT, (0, 590, 1300, 738), {'laugh-1': 2, 'laugh-2': 3}, 1.02, (230, 165))
    enemy('train', TOYS, (0, 584, 1536, 714), {'roll-1': 1, 'roll-2': 2}, 1.42, (330, 170))
    enemy('train', TOYS, (1370, 616, 1536, 714), {'dizzy': 1}, 1.42, (330, 170))
    enemy('crate', TOYS, (0, 760, 1536, 942), {'shut': 1, 'peek': 4, 'up-1': 5, 'up-2': 9, 'scared': 10, 'hat': 11}, 1.12, (190, 210))
    print('things')
    piece('hazards/parcel', ELF, (1280, 870, 1390, 980), h=88); piece('hazards/wreath', STUFF, (66, 520, 204, 648), h=150, holes=120); piece('hazards/candy-cross', STUFF, (1270, 800, 1512, 1000), h=230)
    piece('hazards/mailbox', SHOPS, (810, 768, 934, 996), h=180); piece('hazards/clock', SHOPS, (1250, 0, 1506, 420), h=520)
    piece('terrain/plank', WOOD, (20, 780, 366, 874), w=340)
    for name, region, h in [('house', (20, 0, 418, 418), 400), ('bakery', (428, 0, 812, 418), 390), ('toyshop', (826, 0, 1230, 418), 410), ('cottage-1', (20, 428, 384, 712), 300), ('cottage-2', (384, 428, 756, 712), 300),
                            ('xmas-1', (760, 420, 976, 712), 330), ('xmas-2', (978, 484, 1124, 712), 250), ('lamps', (1232, 706, 1400, 996), 270), ('postbox', (962, 776, 1084, 996), 150)]: piece('scenery/' + name, SHOPS, region, h=h)
    print('backdrop'); village(); blue_ground()
    print(f'total {art.total / 1e6:.2f} MB')


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main()
