"""
Turn the full-size pieces in assets/cut into the small WebP files the game loads.

    python tools/build_game_art.py --out assets/game             everything for the menus and level 1
    python tools/build_game_art.py --out assets/game --tinsel-town   pictures for level 2
    python tools/build_game_art.py --out some/folder --caverns       pictures for level 4, ready for when it is built

Like cut_assets.py this only ever creates new files, so give it an empty folder.
Sprites are saved at 2x the size the game draws them, so they stay sharp on phones.
To swap a picture by hand: save a .webp with the same name and proportions over the old one.
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.signal import fftconvolve

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUT, SRC = os.path.join(ROOT, 'assets', 'cut'), os.path.join(ROOT, 'assets', 'source')
OUT = os.path.join(ROOT, 'assets', 'game')
total = 0


def load(name):
    return Image.open(os.path.join(CUT, name + '.png')).convert('RGBA')


def save(im, name, q=84):
    global total
    path = os.path.join(OUT, name + '.webp')
    if os.path.exists(path):
        sys.exit(f'{path} already exists. Nothing is overwritten: pick a new --out folder.')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, quality=q, method=6, alpha_quality=90)
    total += os.path.getsize(path)


def resize(im, w=None, h=None):
    """Resize without dark fringes (premultiplied alpha)."""
    s = (w / im.width) if w else (h / im.height)
    size = (max(1, round(im.width * s)), max(1, round(im.height * s)))
    if im.mode != 'RGBA':
        return im.resize(size, Image.LANCZOS)
    a = np.asarray(im).astype(np.float32); al = a[..., 3:] / 255
    pre = [Image.fromarray(ch).resize(size, Image.LANCZOS) for ch in np.moveaxis(np.dstack([a[..., :3] * al, a[..., 3]]), 2, 0)]
    p = np.stack([np.asarray(c) for c in pre], 2); al = np.clip(p[..., 3:], 0, 255)
    rgb = np.where(al > 1, p[..., :3] * 255 / np.maximum(al, 1), 0)
    return Image.fromarray(np.clip(np.dstack([rgb, al]), 0, 255).astype(np.uint8))


# ---------------------------------------------------------------- Rudolph

def find_head(frame, template):
    """Where the sunglasses-and-nose patch sits in this frame (normalised correlation)."""
    f = np.asarray(frame).astype(np.float32); f = (f[..., :3] * f[..., 3:] / 255).mean(2)
    t = template - template.mean()
    num = fftconvolve(f, t[::-1, ::-1], mode='valid')
    n = t.size
    s1 = fftconvolve(f, np.ones_like(t), mode='valid'); s2 = fftconvolve(f * f, np.ones_like(t), mode='valid')
    score = num / np.sqrt(np.maximum(s2 - s1 * s1 / n, 1) * (t ** 2).sum())
    y, x = np.unravel_index(np.argmax(score), score.shape)
    return x, y, score.max()


def animate_by_head(prefix, n, out, scale, patch, canvas, head_at):
    """Put every frame on the same canvas with the head locked in place: no jitter."""
    frames = [load(f'rudolph/{prefix}-{i:02d}') for i in range(1, n + 1)]
    x, y, w, h = patch
    ref = np.asarray(frames[0 if prefix == 'run' else 3]).astype(np.float32)
    ref = (ref[..., :3] * ref[..., 3:] / 255).mean(2)[y:y + h, x:x + w]
    for i, fr in enumerate(frames, 1):
        hx, hy, sc = find_head(fr, ref)
        big = Image.new('RGBA', (round(canvas[0] / scale), round(canvas[1] / scale)))
        big.alpha_composite(fr, (max(0, round(head_at[0] / scale - hx)), max(0, round(head_at[1] / scale - hy))))
        print(f'  {prefix}-{i}: head {hx},{hy} match {sc:.2f}')
        save(resize(big, w=canvas[0]), f'rudolph/{out}-{i}')


def animate_by_feet(names, out, scale, canvas):
    for i, nm in enumerate(names, 1):
        fr = load('rudolph/' + nm)
        fr = resize(fr, w=round(fr.width * scale))
        c = Image.new('RGBA', canvas)
        c.alpha_composite(fr, (max(0, (canvas[0] - fr.width) // 2), max(0, canvas[1] - fr.height)))
        save(c, f'rudolph/{out}-{i}')


# ---------------------------------------------------------------- scenery and terrain

def feather(im, side, px):
    a = np.asarray(im).copy().astype(np.float32)
    ramp = np.clip(np.arange(a.shape[1]) / px, 0, 1)
    a[..., 3] *= (ramp if side == 'left' else ramp[::-1])[None]
    return Image.fromarray(a.astype(np.uint8))


def ground():
    """One long knitted slab becomes: a seamless middle plus rounded left and right ends."""
    sys.path.insert(0, os.path.join(ROOT, 'tools'))
    import cut_assets as c
    g = np.asarray(load('terrain/ground-long'))
    k = 270 / g.shape[0]                                # 135 px tall in game, drawn at 2x
    # The tree-snowflake-reindeer motif repeats about every 492 px: overlap by whole motifs.
    mid = c.make_seamless(g[:, 150:2010], overlap=range(360, 412, 2))
    # Start the repeating part where the left end finishes, so the pattern lines up.
    save(resize(Image.fromarray(mid), h=270), 'terrain/ground-mid')
    save(resize(feather(Image.fromarray(g[:, :190]), 'right', 45), h=270), 'terrain/ground-left')
    save(resize(feather(Image.fromarray(g[:, -190:]), 'left', 60), h=270), 'terrain/ground-right')
    print('  ground scale', round(k, 3), 'mid width', mid.shape[1])


def recolour_portal():
    """The return-to-running portal: same wreath, blue swirl shifted to green."""
    im = load('interactive/portal-fly')
    a = np.asarray(im).copy()
    hsv = np.asarray(Image.fromarray(a[..., :3]).convert('HSV')).astype(np.int32).copy()
    blue = (hsv[..., 0] > 125) & (hsv[..., 0] < 185) & (hsv[..., 1] > 45)
    soft = nd.gaussian_filter(blue.astype(np.float32), 1.5)[..., None]
    g = hsv.copy(); g[..., 0] = (hsv[..., 0] - 68) % 256
    green = np.asarray(Image.fromarray(g.astype(np.uint8), 'HSV').convert('RGB'))
    a[..., :3] = (a[..., :3] * (1 - soft) + green * soft).astype(np.uint8)
    return Image.fromarray(a)


# ---------------------------------------------------------------- Level 4: Frostbite Caverns (made early, not used by the game yet)

def gradient_sky(stops, keep_stars):
    """The midnight knit re-dyed from top to bottom. stops: [(height 0-1, (r, g, b)), ...]"""
    a = np.asarray(resize(load('backgrounds/sky-midnight').convert('RGB'), h=620)).astype(np.float32)
    lum = a.mean(2); knit = nd.gaussian_filter(lum, .6) - nd.gaussian_filter(np.minimum(lum, 70), 14)   # stitches and stars only
    y = np.linspace(0, 1, a.shape[0]); col = np.stack([np.interp(y, [s[0] for s in stops], [s[1][c] for s in stops]) for c in range(3)], 1)
    star = np.clip((lum - 95) / 90, 0, 1) * np.interp(y, [0, keep_stars, keep_stars + .25, 1], [1, 1, 0, 0])[:, None]
    stitch = np.clip(knit, -26, 26)[..., None] / 26
    out = col[:, None] * (1 + stitch * .30)
    return Image.fromarray(np.clip(out * (1 - star[..., None]) + np.array([255, 248, 226]) * star[..., None], 0, 255).astype(np.uint8))


def cave_wall(x0, x1, dye):
    """The ice-cave strip is tiny, so it becomes a soft far-away glow with crisp knitting laid over it."""
    import cut_assets as c
    s = np.asarray(load('backgrounds/strip-ice-cave').convert('RGB'))[4:96, x0:x1]
    h = 460; im = Image.fromarray(s).resize((round(s.shape[1] * h / s.shape[0]), h), Image.BICUBIC)
    a = nd.gaussian_filter(np.asarray(im).astype(np.float32), (7, 7, 0))
    k = np.asarray(resize(load('backgrounds/sky-midnight').convert('RGB'), h=460)).astype(np.float32).mean(2)
    k = np.minimum(k, 62); k = k - nd.gaussian_filter(k, 12); reps = -(-a.shape[1] // k.shape[1]); k = np.tile(k, (1, reps))[:, :a.shape[1]]
    a = a * .62 * np.array(dye) * (1 + np.clip(k / 24, -1, 1)[..., None] * .42)
    rgba = np.dstack([np.clip(a, 0, 255), np.full(a.shape[:2], 255)]).astype(np.uint8)
    return Image.fromarray(c.make_seamless(rgba, overlap=range(240, 420, 12))).convert('RGB')


def dye(im, colour, amount):
    a = np.asarray(im).astype(np.float32).copy(); l = a[..., :3].mean(2, keepdims=True) / 255
    a[..., :3] = a[..., :3] * (1 - amount) + np.array(colour) * (.25 + l * 1.15) * amount
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def wrap_row(width, height, pieces, bottom):
    """Lay pieces side by side on a strip whose right edge continues at its left edge."""
    row = Image.new('RGBA', (width, height))
    for name, x, h, flip in pieces:
        im = resize(load(name), h=h); im = im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
        y = height - h if bottom else 0
        for dx in (0, -width):
            layer = Image.new('RGBA', row.size)
            if x + dx + im.width > 0 and x + dx < width:
                layer.paste(im, (x + dx, y)); row.alpha_composite(layer)
    return row


def blue_ground():
    """Same knitted ground in ice blue: only the red yarn changes colour."""
    for part in ('left', 'mid', 'right'):
        im = Image.open(os.path.join(ROOT, 'assets', 'game', 'terrain', f'ground-{part}.webp')).convert('RGBA'); a = np.asarray(im).copy()
        hsv = np.asarray(Image.fromarray(a[..., :3]).convert('HSV')).astype(np.int32).copy()
        red = ((hsv[..., 0] > 232) | (hsv[..., 0] < 12)) & (hsv[..., 1] > 90)
        soft = nd.gaussian_filter(red.astype(np.float32), .8)[..., None]
        hsv[..., 0] = 152; hsv[..., 1] = np.clip(hsv[..., 1] * .92, 0, 255); hsv[..., 2] = np.clip(hsv[..., 2] * 1.02, 0, 255)
        blue = np.asarray(Image.fromarray(hsv.astype(np.uint8), 'HSV').convert('RGB'))
        a[..., :3] = (a[..., :3] * (1 - soft) + blue * soft).astype(np.uint8)
        save(Image.fromarray(a), f'terrain/ice-ground-{part}')


def caverns():
    sys.path.insert(0, os.path.join(ROOT, 'tools'))
    print('frostbite caverns')
    save(gradient_sky([(0, (44, 92, 168)), (.35, (122, 140, 200)), (.6, (244, 164, 160)), (.82, (255, 200, 130)), (1, (255, 226, 160))], .06), 'backgrounds/sky-dawn', 74)
    save(cave_wall(380, 1000, (.62, .86, 1.0)), 'backgrounds/cave', 70)
    save(cave_wall(900, 1500, (1.0, .80, 1.12)), 'backgrounds/cave-crystal', 70)
    roof = wrap_row(1700, 300, [('hazards/icicle-row-01', 0, 270, 0), ('hazards/icicles-04', 440, 210, 0), ('hazards/icicles-03', 880, 290, 1), ('hazards/icicle-row-01', 1330, 220, 1)], False)
    save(dye(roof, (34, 62, 132), .62), 'backgrounds/cave-roof', 78)
    floor = wrap_row(1900, 380, [('scenery/rock-03', 0, 350, 0), ('hazards/boulders', 380, 200, 0), ('scenery/rock-arch', 720, 330, 0), ('scenery/rock-05', 1160, 240, 1), ('hazards/boulder', 1440, 170, 0), ('scenery/rock-03', 1600, 280, 1)], True)
    save(dye(floor, (44, 60, 138), .55), 'backgrounds/cave-floor', 78)
    blue_ground()
    for i in (2, 3, 4):
        save(resize(load(f'terrain/platform-hanging-{i:02d}'), w={2: 240, 3: 328, 4: 516}[i]), f'terrain/float-{i}')
    for out, (src, h) in {
        'hazards/barrel': ('hazards/barrel', 150), 'hazards/saw': ('hazards/sawblade-peppermint', 150),
        'objects/spring': ('interactive/spring-pad', 170), 'sky/crescent': ('sky/moon-crescent', 180), 'sky/sun': ('sky/sun', 300),
        'scenery/crag': ('scenery/rock-03', 360), 'scenery/rock-purple': ('scenery/rock-05', 190), 'scenery/arch': ('scenery/rock-arch', 330),
        'scenery/pines': ('scenery/px-pines-snowbank', 220), 'scenery/lantern': ('scenery/lantern', 150),
        'scenery/penguin': ('characters/penguin', 170), 'scenery/polar-bear': ('characters/polar-bear', 190), 'scenery/owl': ('characters/owl', 150),
        'objects/mine': ('village/mine-entrance', 230),
    }.items():
        im = load(src); save(resize(im, h=min(h, round(im.height * 1.6))), out)
    print(f'caverns total {total / 1e6:.2f} MB')


# ---------------------------------------------------------------- Level 2: Tinsel Town
# There was no rooftop artwork, so the houses are knitted here, one stitch at a time, from little letter patterns.

SW, SH = 16, 14                      # one stitch in pixels (drawn at half size)
YARN = {'r': (168, 30, 46), 'R': (122, 18, 34), 'g': (30, 104, 66), 'G': (16, 68, 44), 'b': (40, 74, 150), 'B': (24, 46, 104), 'm': (214, 150, 52), 'M': (160, 98, 30),
        'c': (244, 230, 200), 'w': (255, 206, 96), 'W': (255, 232, 150), 'k': (96, 54, 34), 'K': (64, 34, 24), 'x': (150, 62, 48), 'X': (120, 44, 38), 'n': (30, 30, 78), 'N': (22, 22, 60), 'p': (52, 32, 92), 'P': (38, 24, 72)}


def stitch():
    """Light and shade of a single V-shaped stitch."""
    y, x = np.mgrid[0:SH * 4, 0:SW * 4].astype(np.float32); x = (x + .5) / (SW * 4); y = (y + .5) / (SH * 4)
    side = np.where(x < .5, x, 1 - x) * 2                               # 0 outer edge, 1 centre
    best = np.zeros_like(x)
    for k in (-1, 0, 1):                                               # neighbours above and below overlap a little
        along = y - k - .02 - side * .42; d = (along - .30) / .40
        lobe = np.clip(1 - d * d, 0, 1) * np.clip(1 - ((side - .5) / .56) ** 2, 0, 1); best = np.maximum(best, lobe)
    im = Image.fromarray((np.sqrt(best) * 255).astype(np.uint8)).resize((SW, SH), Image.LANCZOS)
    return np.asarray(im).astype(np.float32) / 255


def knit(rows, seed=1):
    """Turn rows of yarn letters into a knitted picture. '.' is see-through."""
    h, w = len(rows), len(rows[0]); assert all(len(r) == w for r in rows), [len(r) for r in rows]
    shade = np.tile(stitch(), (h, w)); rng = np.random.default_rng(seed)
    cell = np.array([[YARN.get(ch, (0, 0, 0)) for ch in r] for r in rows], np.float32) * rng.uniform(.93, 1.07, (h, w, 1))
    alpha = np.array([[0 if ch == '.' else 255 for ch in r] for r in rows], np.float32)
    glow = np.array([[ch in 'wW' for ch in r] for r in rows], np.float32)
    big = lambda a: np.repeat(np.repeat(a, SH, 0), SW, 1)
    g = big(glow); light = (.50 + .62 * shade) * (1 - g) + (.80 + .30 * shade) * g      # lit windows have softer shadows
    rgb = big(cell) * light[..., None]
    halo = nd.gaussian_filter(np.pad(g, 60, mode='wrap'), 22)[60:-60, 60:-60][..., None] * .55 * (1 - g[..., None])
    rgb = rgb + np.array([255, 170, 70]) * halo
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), big(alpha)]).astype(np.uint8))


WINDOW = ['ccccccccc', 'cwWwkwWwc', 'cWWWkWWWc', 'cwWwkwWwc', 'ckkkkkkkc', 'cwWwkwWwc', 'cWWWkWWWc', 'cwWwkwWwc', 'ccccccccc']


def wall(main_yarn, dark, accent, seed):
    """One beat of house: 20 stitches wide so rows of houses line up with the music."""
    W, H = 20, 34
    rows = [[main_yarn] * W for _ in range(H)]
    def put(y, x, art):
        for j, line in enumerate(art):
            for i, ch in enumerate(line):
                if ch != ' ' and 0 <= y + j < H: rows[y + j][(x + i) % W] = ch
    zig = lambda y, c: [rows[y + [0, 1, 2, 1][x % 4]].__setitem__(x, c) for x in range(W)]
    for x in range(W): rows[8][x] = rows[22][x] = dark
    zig(9, accent)
    put(12, 5, WINDOW)
    for x in (1, 17): put(15, x - 1, [' c ', 'ccc', ' c '])
    zig(24, accent); put(29, 5, WINDOW)
    for x in (1, 17): put(31, x - 1, [' c ', 'ccc', ' c '])
    return knit([''.join(r) for r in rows], seed)


def snow_of(im, depth):
    """Lift just the snow off the top of a piece: the pale yarn that is joined to the top edge."""
    a = np.asarray(im.convert('RGBA')).astype(np.float32); rgb, al = a[..., :3], a[..., 3]
    pale = (rgb.min(2) > 92) & ((rgb.max(2) - rgb.min(2)) < 88) & (al > 60); pale[depth:] = False
    pale = nd.binary_closing(np.pad(pale, 8), iterations=5)[8:-8, 8:-8] & (al > 20); pale[depth:] = False
    lab, n = nd.label(pale); keep = np.isin(lab, np.unique(lab[:max(6, depth // 3)])) & (lab > 0)
    keep = nd.binary_fill_holes(keep)
    yarn = (rgb.max(2) - rgb.min(2) > 96) | (rgb.min(2) < 40)                     # leftover red or dark specks
    keep &= ~nd.binary_dilation(yarn & (np.arange(len(a))[:, None] > depth * .5), iterations=1)
    a[..., 3] = al * np.clip(nd.gaussian_filter(keep.astype(np.float32), 1.1) * 1.5 - .25, 0, 1)
    return Image.fromarray(a.astype(np.uint8)).crop((0, 0, im.width, depth))


def house_row(width, height, seed):
    """Far-away street of peaked knitted houses with their lights on. The right edge continues at the left."""
    rng = np.random.default_rng(seed); cols, rows_n = width // SW, height // SH
    grid = [['.'] * cols for _ in range(rows_n)]; x = 0
    sizes = []
    while sum(sizes) < cols: sizes.append(int(rng.choice([11, 13, 15, 17])))
    sizes[-1] -= sum(sizes) - cols
    if sizes[-1] < 9: sizes[-2] += sizes.pop()
    for i, w in enumerate(sizes):
        body = 'npNP'[i % 4]; tall = int(rng.integers(8, rows_n - w // 2 - 3)); top = rows_n - tall
        for y in range(top, rows_n):
            for c in range(x, x + w): grid[y][c] = body
        for k in range(w // 2 + 1):                                    # snowy peak
            for c in range(x + k, x + w - k):
                y = top - 1 - k
                if 0 <= y: grid[y][c] = 'c' if k > w // 2 - 3 or c in (x + k, x + k + 1, x + w - k - 1, x + w - k - 2) else body
        for wy in range(top + 1, rows_n - 3, 5):                       # windows
            for wx in range(x + 2, x + w - 3, 4):
                if rng.random() < .72:
                    for j in range(3):
                        for c in range(2): grid[wy + j][wx + c] = 'w' if j else 'W'
        x += w
    return knit([''.join(r) for r in grid], seed)


def tinsel_town():
    print('tinsel town')
    save(gradient_sky([(0, (26, 18, 66)), (.35, (70, 34, 108)), (.62, (168, 62, 118)), (.85, (240, 128, 96)), (1, (255, 176, 110))], .42), 'backgrounds/sky-dusk', 74)
    for n, (a, b, c) in enumerate([('r', 'R', 'c'), ('g', 'G', 'm'), ('b', 'B', 'c'), ('m', 'M', 'r')], 1):
        save(wall(a, b, c, n), f'town/wall-{n}', 82)
    for part in ('left', 'mid', 'right'):
        g = Image.open(os.path.join(ROOT, 'assets', 'game', 'terrain', f'ground-{part}.webp')); save(snow_of(g, 92), f'town/snow-{part}')
    brick = [''.join('c' if (y % 3 == 2 or (x + (0 if (y // 3) % 2 else 3)) % 5 == 4) else ('x' if (x * 7 + y // 3 * 5) % 3 else 'X') for x in range(10)) for y in range(30)]
    save(knit(brick, 9), 'town/chimney', 82)
    save(snow_of(load('hazards/barrel'), 84), 'town/chimney-snow')
    for i, k in enumerate((1, 2, 4, 8), 1): save(resize(load(f'collectibles/ornament-{k:02d}'), h=260), f'town/ornament-{i}')
    save(resize(load('scenery/wreath-emb'), h=120), 'town/wreath'); save(resize(load('hazards/barrel'), h=150), 'hazards/barrel')
    save(resize(load('sky/moon-crescent'), h=180), 'sky/crescent'); save(resize(load('characters/santa-sleigh'), h=159), 'sky/sleigh')
    save(house_row(1920, 406, 5), 'backgrounds/town-far', 74)
    near = wrap_row(1800, 300, [('scenery/tree-decorated-01', 0, 270, 0), ('village/px-cabin', 190, 220, 0), ('village/cabin', 520, 200, 0), ('scenery/tree-decorated-05', 900, 250, 0), ('village/workshop-and-barn', 1090, 190, 0), ('scenery/pine-03', 1640, 230, 0)], True)
    save(near, 'backgrounds/town-near', 78)
    print(f'tinsel town total {total / 1e6:.2f} MB')


def main():
    print('rudolph')
    animate_by_head('run', 8, 'run', .64, (228, 70, 140, 100), (330, 250), (190, 62))
    animate_by_head('fly', 8, 'fly', 1.12, (92, 32, 72, 56), (330, 250), (190, 62))
    animate_by_feet(['crash-06', 'crash-07', 'crash-08', 'crash-09', 'crash-10', 'crash-11', 'crash-12', 'crash-13'], 'crash', .68, (220, 230))
    animate_by_feet([f'victory-{i:02d}' for i in range(1, 8)], 'victory', 1.3, (230, 310))

    print('terrain'); ground()
    for i in range(1, 5):
        im = load(f'terrain/platform-red-{i:02d}'); save(resize(im, h=124), f'terrain/platform-{i}')
    save(resize(load('terrain/block'), h=160), 'terrain/block')

    print('backgrounds')
    sky = load('backgrounds/sky-midnight').convert('RGB'); save(resize(sky, h=620), 'backgrounds/sky', 72)
    au = np.asarray(load('backgrounds/sky-aurora'))[:470].copy()
    ramp = np.clip((470 - np.arange(470)) / 190, 0, 1); au[..., 3] = (255 * ramp)[:, None]
    save(resize(Image.fromarray(au), h=400), 'backgrounds/aurora', 74)
    save(resize(load('backgrounds/mountains-blue'), h=440), 'backgrounds/mountains', 78)
    save(resize(load('backgrounds/mountains-purple'), h=520), 'backgrounds/mountains-near', 78)
    save(resize(load('backgrounds/hills'), h=300), 'backgrounds/hills', 78)
    save(resize(load('backgrounds/forest'), h=380), 'backgrounds/forest', 78)

    print('objects')
    by_height = {
        'hazards/spike-small': ('hazards/ice-spike-01', 110), 'hazards/spike-medium': ('hazards/ice-spike-02', 150), 'hazards/spike-tall': ('hazards/ice-spike-04', 480),
        'hazards/spike-double': ('hazards/ice-spike-05', 120), 'hazards/spike-triple': ('hazards/ice-spike-07', 140),
        'hazards/icicles-small': ('hazards/icicles-01', 150), 'hazards/icicles-wide': ('hazards/icicles-03', 220),
        'hazards/log': ('hazards/log', 110), 'hazards/log-pile': ('hazards/log-pile', 150), 'hazards/stump': ('hazards/stump', 130),
        'hazards/boulder': ('hazards/boulder', 130), 'hazards/snowflake': ('hazards/snowflake-spin-01', 180), 'hazards/peppermint': ('hazards/v-saw-peppermint', 110),
        'hazards/candy-cane': ('collectibles/candy-cane', 190), 'hazards/snowball': ('hazards/snowball', 80),
        'items/star': ('collectibles/star-gold', 92), 'items/gift': ('collectibles/gift-07', 130),
        'objects/portal-fly': ('interactive/portal-fly', 480), 'objects/finish': ('interactive/finish-gate', 640), 'objects/sign': ('scenery/sign-right-lights', 190),
        'sky/moon': ('sky/moon-full', 170), 'sky/cloud-1': ('sky/cloud-02', 110), 'sky/cloud-2': ('sky/cloud-05', 130),
        'scenery/cabin': ('village/px-cabin', 300), 'scenery/cabin-trees': ('village/cabin', 260), 'scenery/workshop': ('village/workshop-and-barn', 280), 'scenery/igloo': ('village/igloo', 170),
        'scenery/lamp': ('scenery/px-lamp', 230), 'scenery/fence': ('scenery/px-fence', 130), 'scenery/snowman': ('characters/px-snowman', 170), 'scenery/gifts': ('scenery/gift-pile', 120),
        'scenery/tree-1': ('scenery/tree-decorated-01', 420), 'scenery/tree-2': ('scenery/tree-decorated-03', 420), 'scenery/tree-3': ('scenery/tree-decorated-05', 420),
        'scenery/pine-1': ('scenery/pine-01', 400), 'scenery/pine-2': ('scenery/pine-03', 360), 'scenery/pine-3': ('scenery/pine-06', 360), 'scenery/pine-4': ('scenery/pine-08', 360),
        'scenery/shrub-1': ('scenery/shrub-03', 110), 'scenery/shrub-2': ('scenery/shrub-10', 100), 'scenery/shrub-3': ('scenery/shrub-15', 100), 'scenery/rock': ('scenery/rock-02', 120),
        'effects/yarn': ('effects/yarn-02', 50), 'effects/flake-1': ('effects/snowflake-small-01', 44), 'effects/flake-2': ('effects/snowflake-05', 44), 'effects/ice': ('effects/ice-shatter-05', 60),
        'effects/trail': ('effects/trail-gold-04', 120), 'effects/trail-rainbow': ('effects/trail-rainbow-04', 120),
        'ui/logo': ('ui/logo-reindeer-dash', 312), 'ui/play': ('ui/v-btn-play', 110), 'ui/pause': ('ui/v-btn-pause', 92), 'ui/retry': ('ui/btn-retry', 78), 'ui/home': ('ui/btn-home', 78),
        'ui/sound': ('ui/btn-sound', 76), 'ui/medal-gold': ('ui/medal-gold', 150), 'ui/medal-silver': ('ui/medal-silver', 150), 'ui/medal-bronze': ('ui/medal-bronze', 150),
        'ui/trophy': ('ui/trophy-gold', 104),
    }
    for out, (src, h) in by_height.items():
        im = load(src); save(resize(im, h=min(h, round(im.height * 1.6))), out)
    save(resize(recolour_portal(), h=480), 'objects/portal-run')

    print('effects')
    for i in range(1, 9):
        save(resize(load(f'effects/dust-{i:02d}'), w=round(load(f'effects/dust-{i:02d}').width * .5)), f'effects/dust-{i}')
        save(resize(load(f'effects/crash-burst-{i:02d}'), w=round(load(f'effects/crash-burst-{i:02d}').width * .85)), f'effects/burst-{i}')
    for i in range(1, 8):
        im = load(f'effects/star-collect-{i:02d}'); save(resize(im, w=round(im.width * .75)), f'effects/star-{i}')

    print('screens')
    import glob
    title = sorted(glob.glob(SRC + '/*.png'))[46]
    save(Image.open(title).convert('RGB').resize((1600, 900), Image.LANCZOS), 'screens/title', 80)
    share = Image.open(title).convert('RGB').resize((1200, 675), Image.LANCZOS).crop((0, 0, 1200, 630))
    share.save(os.path.join(OUT, 'screens', 'share.jpg'), quality=82)   # preview picture when the link is texted
    f = load('ui/frame-red'); save(f.convert('RGB').crop((40, 50, 168, 140)), 'ui/knit-red', 85)
    print(f'total {total / 1e6:.1f} MB')


if __name__ == '__main__':
    if '--out' in sys.argv:
        OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    (caverns if '--caverns' in sys.argv else tinsel_town if '--tinsel-town' in sys.argv else main)()
