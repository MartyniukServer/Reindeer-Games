"""
Put a plain off-white border around every drawing of every playable reindeer, so he stands out on any background.
It looks like the rim around the enemies (outline() in src/render.js): a thin dark line first, then the light band.

    python tools/build_borders.py --out assets/game            every reindeer (then run build_gallop.py for the running drawings)
    python tools/build_borders.py --out some/folder comet      only one

Reads assets/game/rudolph and assets/game/heroes, writes assets/game/bordered/<name>/<drawing>.webp.
Each picture is PAD pixels bigger on every side than the one it came from (render.js knows this number).
Only ever creates new files (see cut_assets.py for why).
"""
import glob, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import build_game_art as art

PAD = 26                                      # keep the same as PAD in src/render.js
LINE, BAND = 4, 5.5                           # how wide the dark line and the light band are (pixels at 2x)
DARK, LIGHT = (42, 7, 20), (252, 244, 228)


def bordered(im):
    a = np.pad(np.asarray(im.convert('RGBA')), ((PAD, PAD), (PAD, PAD), (0, 0)))
    solid = nd.gaussian_filter(a[..., 3].astype(np.float32), 1.2) > 110
    lab, n = nd.label(solid); size = nd.sum(solid, lab, range(1, n + 1)); solid = np.isin(lab, 1 + np.where(size > 260)[0])       # loose specks get no border of their own
    disc = np.hypot(*np.mgrid[-6:7, -6:7]) <= 6; solid = nd.binary_closing(solid, disc)                                           # straight across tiny gaps
    holes = nd.label(~solid)[0]; area = nd.sum(~solid, holes, range(1, holes.max() + 1)); solid |= np.isin(holes, 1 + np.where(area < 1100)[0])
    away = nd.gaussian_filter(nd.distance_transform_edt(~solid), 1.0)
    out = np.zeros_like(a); light = np.clip(away - LINE + .5, 0, 1)[..., None]
    out[..., :3] = np.array(DARK) * (1 - light) + np.array(LIGHT) * light; out[..., 3] = np.clip(LINE + BAND + .5 - away, 0, 1) * 255
    out = Image.fromarray(out); out.alpha_composite(Image.fromarray(a)); return out


if __name__ == '__main__':
    args = sys.argv[1:]
    if '--out' in args: i = args.index('--out'); art.OUT = os.path.abspath(args[i + 1]); del args[i:i + 2]
    home = os.path.join(art.ROOT, 'assets', 'game')
    for name in args or ['rudolph', 'comet', 'prancer', 'dancer', 'cupid']:
        files = sorted(glob.glob(os.path.join(home, 'rudolph', '*.webp')) if name == 'rudolph' else []) + sorted(glob.glob(os.path.join(home, 'heroes', name, '*.webp')))
        for f in files: art.save(bordered(Image.open(f)), f'bordered/{name}/{os.path.basename(f)[:-5]}')
        print(f'  {name}: {len(files)} drawings')
    print(f'total {art.total / 1e6:.2f} MB')
