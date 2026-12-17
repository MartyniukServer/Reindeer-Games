"""
Turn the full-size pieces in assets/cut into the small WebP files the game loads.

    python tools/build_game_art.py --out assets/game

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
    main()
