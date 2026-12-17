"""
Pictures for level 5, Candy Cane Canyon: gumdrop, candy cane and peppermint enemies, bouncy gumdrops, the speed arch, and the pink canyon.

    python tools/build_candy_canyon.py --out assets/game

Reads assets/source/2026-12-17-batch4. Only ever creates new files (see cut_assets.py for why).
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
import cut_assets as cut
import build_game_art as art
import build_heroes as heroes
import build_frosty_forest as forest

SHEETS = os.path.join(art.SRC, '2026-12-17-batch4')
ICED, THINGS, LAND, WALK = '01-gumdrops-canes-wheels', '02-mints-arch-gumdrops', '03-canyon-backdrop-terrain', '04-gumdrop-cane-mint-walk'


def enemy(*a, **k): forest.enemy(*a, folder=SHEETS, **k)


def get(sheet, region, holes=False):
    p, _ = heroes.frames(sheet, region, [1], holes, SHEETS); return Image.fromarray(p[0][1 if holes else 0])


def piece(name, sheet, region, w=None, h=None, holes=False):
    """One drawing from a sheet, the biggest thing inside the region. Small ones are enlarged, so they get sharpened again."""
    im = get(sheet, region, holes); big = (h / im.height if h else w / im.width) > 1.15; im = art.resize(im, w=w, h=h)
    if big: im = im.filter(ImageFilter.UnsharpMask(1.6, 70, 2))
    art.save(im, name); print(f'  {name} {im.size}')


def green_dizzy():
    """The only dizzy frosted gumdrop is pink. Its friends in the game are green, so the pink yarn is dyed."""
    path = os.path.join(art.OUT, 'enemies', 'frosted-dizzy.webp'); im = Image.open(path).convert('RGBA'); a = np.asarray(im).copy(); os.remove(path)
    hsv = np.asarray(Image.fromarray(a[..., :3]).convert('HSV')).astype(np.int32).copy(); pink = ((hsv[..., 0] > 212) | (hsv[..., 0] < 4)) & (hsv[..., 1] > 95)
    hsv[..., 0] = 70; hsv[..., 2] = np.clip(hsv[..., 2] * .86, 0, 255); green = np.asarray(Image.fromarray(hsv.astype(np.uint8), 'HSV').convert('RGB'))
    soft = nd.gaussian_filter(pink.astype(np.float32), .8)[..., None]; a[..., :3] = a[..., :3] * (1 - soft) + green * soft; art.save(Image.fromarray(a), 'enemies/frosted-dizzy')


def canyon():
    """The long painting without its sky, so the sky can change from day to sunset to night behind it."""
    a = np.asarray(Image.open(os.path.join(SHEETS, LAND + '.png')).convert('RGB'))[19:246, 20:1516]
    land = forest.cut_sky(a, 34); land[118:, 700:790] = 1                   # the waterfall is as blue as the sky, but it stays
    p = cut.make_seamless(np.dstack([a, (land * 255).astype(np.uint8)])); im = art.resize(Image.fromarray(p), h=500).filter(ImageFilter.UnsharpMask(1.8, 70, 2))
    print('  canyon', im.size); art.save(im, 'backgrounds/canyon', 80)


CANE = ['.cqqc..', 'cc..qq.', 'cc..cc.', '....cc.', '....qq.', '....cc.', '....cc.', '....qq.', '....cc.']
HEART = ['.......', '.cc.cc.', 'ccccccc', 'ccqcqcc', '.ccccc.', '..ccc..', '...c...', '.......', '.......']
SWIRL = ['..eee..', '.eccce.', 'ececece', 'eccecce', 'ececece', '.eccce.', '..eee..', '.......', '.......']


def candy_ground():
    """A raspberry sweater of our own, knitted stitch by stitch: candy canes, hearts and mints, with the snow from level 1 on top."""
    art.YARN.update({'y': (164, 26, 72), 'Y': (122, 16, 54), 'q': (236, 104, 148), 'e': (74, 158, 92)}); keep = art.SW, art.SH; art.SW, art.SH = 10, 9
    W, H = 80, 25; g = [['y'] * W for _ in range(H)]
    for x in range(W):
        z = [0, 1, 2, 1][x % 4]; g[4 + z][x] = 'q'; g[5 + z][x] = 'c'; g[18 + z][x] = 'c'
        for y in range(22, H): g[y][x] = 'c' if (x + y) % 8 < 3 else 'Y'
    for i, art_ in enumerate([CANE, HEART, CANE, SWIRL] * 2):
        for j, row in enumerate(art_):
            for k, ch in enumerate(row):
                if ch != '.': g[9 + j][i * 10 + 1 + k] = ch
    body = np.asarray(art.knit([''.join(r) for r in g], 12)).copy(); art.SW, art.SH = keep
    for side, width, shift in (('left', 104, 68), ('mid', 800, 0), ('right', 104, 0)):
        old = Image.open(os.path.join(art.ROOT, 'assets', 'game', 'terrain', f'ground-{side}.webp')).convert('RGBA').resize((width, 270), Image.LANCZOS); o = np.asarray(old)
        cols = (np.arange(width) - shift) % 800; b = np.zeros((270, width, 4), np.uint8); b[46:46 + body.shape[0]] = body[:270 - 46, cols]
        y0 = np.arange(270)[:, None]; b[..., 3] = np.where(y0 >= 46, o[..., 3], 0)
        d = nd.gaussian_filter(np.asarray(art.snow_of(old, 100))[..., 3].astype(np.float32), 5); shade = np.zeros((270, width)); shade[8:108] = d / 255; b[..., :3] = b[..., :3] * (1 - .5 * shade[..., None])      # soft shadow under the snow
        out = Image.fromarray(b); top = Image.new('RGBA', out.size); top.paste(art.snow_of(old, 100), (0, 0)); out.alpha_composite(top); art.save(out, f'terrain/candy-{side}', 82)


def striped_ledge():
    """The striped block with icing, as a left end, a middle that repeats, and a right end. 22 clear rows on top so it sits like the ground does."""
    a = np.asarray(get(ICED, (548, 724, 812, 866))); k = 1.3; full = art.resize(Image.fromarray(a), w=round(a.shape[1] * k)).filter(ImageFilter.UnsharpMask(1.4, 60, 2))
    mid = art.resize(Image.fromarray(cut.make_seamless(a[:, 24:-24], overlap=range(36, 110))), h=full.height).filter(ImageFilter.UnsharpMask(1.4, 60, 2)); cap = 92
    for name, im in (('left', art.feather(full.crop((0, 0, cap, full.height)), 'right', 40)), ('mid', mid), ('right', art.feather(full.crop((full.width - cap, 0, full.width, full.height)), 'left', 40))):
        c = Image.new('RGBA', (im.width, im.height + 22)); c.paste(im, (0, 22)); art.save(c, f'terrain/stripe-{name}'); print('  stripe', name, c.size)


def main():
    print('enemies')
    enemy('gumdrop', WALK, (0, 20, 1545, 240), {f'walk-{i}': i for i in range(1, 7)}, .76, (200, 170))
    enemy('gumdrop', WALK, (1545, 20, 1774, 240), {'dizzy': 1}, .76, (200, 190), holes=90)
    enemy('runner', WALK, (0, 255, 1774, 590), {f'walk-{i}': i for i in range(1, 8)}, .64, (200, 210))
    enemy('mint', WALK, (0, 620, 1774, 860), {'walk-1': 1, 'walk-2': 2, 'walk-3': 4, 'walk-4': 6, 'crouch': 3, 'laugh': 5}, .84, (230, 194), holes=False)
    enemy('frosted', ICED, (0, 10, 1774, 232), {'sit': 2, 'up': 4, 'rest': 7}, .80, (240, 180), holes=False)
    enemy('frosted', ICED, (1540, 20, 1774, 232), {'dizzy': 1}, .80, (240, 180), holes=90); green_dizzy()
    print('things')
    piece('hazards/wheel', ICED, (44, 492, 222, 664), h=190); piece('hazards/wheel-spiked', LAND, (340, 558, 480, 706), h=216)
    piece('hazards/cone', THINGS, (1050, 460, 1146, 580), h=150); piece('hazards/cones', THINGS, (1518, 460, 1756, 580), h=150); piece('hazards/cones-tall', ICED, (4, 700, 272, 862), h=170, holes=30)
    piece('hazards/lolly', THINGS, (408, 596, 560, 872), h=470); piece('hazards/lolly-pink', THINGS, (1618, 592, 1768, 872), h=470)
    art.save(art.resize(art.load('collectibles/candy-cane').rotate(27, Image.BICUBIC, True), h=250), 'hazards/hook-cane')
    piece('objects/arch-fast', THINGS, (8, 580, 384, 876), h=520, holes=400); piece('objects/arch-slow', ICED, (812, 686, 1080, 868), h=420, holes=400)
    for i, x in enumerate((1068, 1174, 1271, 1372), 1): piece(f'objects/gumdrop-{i}', THINGS, (x, 748, x + 98, 860), h=110)
    for name, sheet, region, h in [('canes-1', THINGS, (584, 616, 790, 872), 400), ('canes-2', THINGS, (802, 616, 1006, 872), 400), ('lolly-1', ICED, (1310, 690, 1430, 868), 330), ('lolly-2', ICED, (1456, 690, 1568, 868), 330),
                                   ('gumdrops-1', ICED, (276, 700, 546, 862), 190), ('gumdrops-2', ICED, (1576, 736, 1770, 862), 150), ('gingerbread', LAND, (1246, 268, 1412, 442), 320), ('candy-tree', LAND, (452, 270, 584, 444), 330)]: piece('scenery/' + name, sheet, region, h=h)
    print('places'); canyon(); candy_ground(); striped_ledge()
    art.save(art.gradient_sky([(0, (44, 112, 188)), (.45, (104, 172, 222)), (.75, (214, 206, 232)), (1, (255, 214, 214))], 0), 'backgrounds/sky-day', 74)
    print(f'total {art.total / 1e6:.2f} MB')


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main()
