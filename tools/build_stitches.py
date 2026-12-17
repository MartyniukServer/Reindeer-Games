"""
Sew a border of white yarn stitches around every drawing of every playable reindeer, so he stands out on any background.

    python tools/build_stitches.py --out assets/game            every reindeer
    python tools/build_stitches.py --out some/folder comet      only one

Reads assets/game/rudolph and assets/game/heroes, writes assets/game/stitched/<name>/<drawing>.webp.
Each picture is PAD pixels bigger on every side than the one it came from (render.js knows this number).
Only ever creates new files (see cut_assets.py for why).
"""
import glob, os, sys
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import build_game_art as art

PAD = 26                                      # keep the same as P in outline() in src/render.js
CLOTH, MIDDLE = 6.8, 3.6                      # how wide the dark cloth is, and where on it the stitches run (pixels at 2x)
LONG, GAP, THICK = 7, 5.4, 3.6                # one stitch: as fine as the knitting in the sweaters (the owner asked for that)
DARK, YARN, SHADE, SHINE = (44, 10, 34), (250, 241, 222), (196, 170, 160), (255, 255, 250)
FINE = 4                                      # drawn four times bigger, then shrunk, for smooth edges


def stitched(im):
    a = np.pad(np.asarray(im.convert('RGBA')), ((PAD, PAD), (PAD, PAD), (0, 0))); h, w = a.shape[:2]
    solid = nd.gaussian_filter(a[..., 3].astype(np.float32), 1.2) > 110
    lab, n = nd.label(solid); size = nd.sum(solid, lab, range(1, n + 1)); solid = np.isin(lab, 1 + np.where(size > 260)[0])       # loose specks get no border of their own
    disc = np.hypot(*np.mgrid[-6:7, -6:7]) <= 6; solid = nd.binary_closing(solid, disc)                                           # sew across tiny gaps
    holes = nd.label(~solid)[0]; area = nd.sum(~solid, holes, range(1, holes.max() + 1)); solid |= np.isin(holes, 1 + np.where(area < 1100)[0])
    away = nd.gaussian_filter(nd.distance_transform_edt(~solid), 1.0)
    out = np.zeros_like(a); out[..., :3] = DARK; out[..., 3] = np.clip(CLOTH + .5 - away, 0, 1) * 255
    thread = np.zeros((h * FINE, w * FINE, 4), np.float32)
    line = cv2.resize((MIDDLE - away).astype(np.float32), None, fx=FINE, fy=FINE, interpolation=cv2.INTER_LINEAR)
    for c in cv2.findContours((line > 0).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)[0]:
        p = nd.gaussian_filter1d(c[:, 0].astype(np.float32), 3 * FINE, axis=0, mode='wrap'); step = np.hypot(*(np.roll(p, -1, 0) - p).T); total = step.sum() / FINE
        if total < 90: continue
        p = np.roll(p, -int(np.argmax(p[:, 0])), 0); step = np.hypot(*(np.roll(p, -1, 0) - p).T); along = np.concatenate([[0], np.cumsum(step)[:-1]]) / FINE       # start at the nose: his head keeps still, so the stitches there do too
        n = max(4, round(total / (LONG + GAP))); one = total / n
        for i in range(n):
            at = np.linspace(i * one + GAP / 2, (i + 1) * one - GAP / 2, 9); q = np.stack([np.interp(at, along, p[:, k], period=None) for k in (0, 1)], 1)
            for colour, dx, dy, thick in ((SHADE, .5, 1.1, THICK), (YARN, 0, 0, THICK - .6), (SHINE, -.5, -1.1, THICK * .36)):
                cv2.polylines(thread, [np.round((q + [dx * FINE, dy * FINE])).astype(np.int32)], False, (*colour, 255), round(thick * FINE), cv2.LINE_AA)
    al = thread[..., 3:] / 255; small = cv2.resize(np.dstack([thread[..., :3] * al, thread[..., 3]]), (w, h), interpolation=cv2.INTER_AREA); al = small[..., 3:] / 255
    out = out.astype(np.float32); out[..., :3] = out[..., :3] * (1 - al) + small[..., :3]
    out = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)); out.alpha_composite(Image.fromarray(a)); return out


if __name__ == '__main__':
    args = sys.argv[1:]
    if '--out' in args: i = args.index('--out'); art.OUT = os.path.abspath(args[i + 1]); del args[i:i + 2]
    home = os.path.join(art.ROOT, 'assets', 'game')
    for name in args or ['rudolph', 'comet', 'prancer', 'dancer', 'cupid']:
        files = sorted(glob.glob(os.path.join(home, 'rudolph', '*.webp')) if name == 'rudolph' else []) + sorted(glob.glob(os.path.join(home, 'heroes', name, '*.webp')))
        for f in files: art.save(stitched(Image.open(f)), f'stitched/{name}/{os.path.basename(f)[:-5]}')
        print(f'  {name}: {len(files)} drawings')
    print(f'total {art.total / 1e6:.2f} MB')
