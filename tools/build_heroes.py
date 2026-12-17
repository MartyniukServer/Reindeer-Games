"""
Cut the playable reindeer out of their sheets and line the frames up for the game.

    python tools/build_heroes.py --out assets/game            every reindeer
    python tools/build_heroes.py --out some/folder comet      only one

Reads assets/source/2026-12-16-batch2, writes heroes/<name>/<move>-<n>.webp.
Only ever creates new files (see cut_assets.py for why).

Every run, jump and fly frame is 330x250 with the HEAD in the same spot, so swapping frames
never jitters. Heads are found by matching a patch from the first run frame, and the same
match tells us how much bigger or smaller the drawing is on each sheet.
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import cut_assets as cut
import build_game_art as art

SHEETS = os.path.join(art.SRC, '2026-12-16-batch2')
STAR = dict(run=(780, 8, 1528, 332), jump=(10, 350, 760, 674), fly=(780, 350, 1528, 674), cheer=(10, 840, 760, 1016), crash=(780, 692, 1528, 1016))

# move: (sheet, region or None for the whole sheet, frame numbers in reading order, options)
HEROES = {
    'comet': dict(head=(84, 20, 62, 46), moves=dict(
        run=('06-star-actions', STAR['run'], [1, 2, 3, 4, 5, 6, 7, 8], {}),
        jump=('06-star-actions', STAR['jump'], [2, 3, 4, 5, 9], {}),
        fly=('06-star-actions', STAR['fly'], [1, 2, 3, 4, 5, 6, 7, 8], {}),
        crash=('06-star-actions', STAR['crash'], [2, 3, 4, 5, 6, 7, 8], dict(size=1)),
        victory=('06-star-actions', STAR['cheer'], [2, 3, 4, 5], dict(size=1))), portrait=('05-star-turnaround', 2)),
    'prancer': dict(head=(210, 70, 135, 95), moves=dict(
        run=('07-purple-run', None, [1, 2, 3, 4, 5, 6, 7, 8], {}),
        jump=('08-purple-jump-crash', None, [3, 4, 5, 6, 7], dict(size=.68)),
        fly=('11-purple-fly', None, [1, 2, 3, 4, 5, 6, 7, 8], dict(red_nose=True)),
        crash=('09-purple-tumble', None, [5, 6, 7, 8, 9, 10], dict(size=.83)),
        victory=('10-purple-idle-cheer', None, [10, 11, 12, 13, 14, 15], dict(size=.73))), portrait=('12-purple-turnaround', 2)),
    'dancer': dict(head=(84, 20, 72, 52), moves=dict(
        run=('14-girl-actions', (0, 228, 1536, 378), [1, 2, 3, 4, 5, 6, 7, 8, 9], {}),
        jump=('14-girl-actions', (0, 372, 1536, 564), [2, 3, 4, 5, 6], dict(size=1)),
        fly=('14-girl-actions', (0, 556, 1536, 676), [1, 2, 3, 4, 5, 6, 7], {}),
        crash=('14-girl-actions', (716, 680, 1536, 828), [1, 2, 3, 4, 6], dict(size=1, cut_above={6: 47})),
        victory=('14-girl-actions', (0, 834, 1536, 1016), [3, 4, 5, 6, 7], dict(size=1))), portrait=('14-girl-actions', 1)),
    'cupid': dict(head=(130, 60, 112, 70), moves=dict(
        run=('15-girl-run', None, [1, 2, 3, 4, 5, 6, 7, 8], dict(nose_glow=True)),
        jump=('15-girl-run', None, [2, 3, 4, 5, 1], dict(nose_glow=True)),
        fly=('16-girl-fly', None, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], dict(size=.95, nose_glow=True)),
        crash=('17-girl-crash', None, [3, 6, 7, 10, 11, 12], dict(size=1, nose_glow=True)),
        victory=('18-girl-idle-cheer', None, [10, 11, 12, 13, 14, 15], dict(size=1, nose_glow=True))), portrait=('18-girl-idle-cheer', 2)),
}
CANVAS, FEET, MID = (330, 250), 221, 170           # feet line and body centre match the original Rudolph frames
BIG = dict(crash=(310, 250), victory=(260, 330))


def frames(sheet, region, wanted, holes, folder=SHEETS):
    """The wanted drawings from a sheet, counted in reading order. Loose bits (stars, puffs, cheer marks) are left out.
    Each comes as two versions: solid, and with the gaps between the legs opened up."""
    rgb = np.asarray(Image.open(os.path.join(folder, sheet + '.png')).convert('RGB'))
    if region:
        rgb = rgb[region[1]:region[3], region[0]:region[2]]
    rgb = np.pad(rgb, ((6, 6), (6, 6), (0, 0)))
    solid = cut.matte_black(rgb, floor=12, guard=1); open_ = cut.matte_black(rgb, floor=12, guard=1, holes=50 if holes is True else holes, mouth=60, black=4 if holes is True else 13) if holes else solid
    ink = solid[..., 3] > 60
    lab, n = nd.label(nd.binary_dilation(ink, iterations=1))
    idx = np.arange(1, n + 1); area = nd.sum(ink, lab, idx)
    main = idx[area > area.max() * .33]; spots = nd.find_objects(lab); box = {i: spots[i - 1] for i in main}
    mid = {i: ((b[0].start + b[0].stop) / 2, (b[1].start + b[1].stop) / 2) for i, b in box.items()}
    tall, rows = np.median([b[0].stop - b[0].start for b in box.values()]), []
    for i in sorted(main, key=lambda i: mid[i][0]):
        if rows and mid[i][0] - np.mean([mid[j][0] for j in rows[-1]]) < tall * .62: rows[-1].append(i)
        else: rows.append([i])
    seq = [i for r in rows for i in sorted(r, key=lambda j: mid[j][1])]
    out = []
    for k in wanted:
        b = tuple(slice(max(0, s.start - 4), s.stop + 4) for s in box[seq[k - 1]]); keep = nd.binary_dilation(lab[b] == seq[k - 1], iterations=2)
        pair = []
        for v in (solid, open_):
            q = v[b].copy(); q[..., 3] = np.where(keep, q[..., 3], 0); pair.append(q)
        out.append(pair)
    return out, len(seq)


def grey(im):
    a = np.asarray(im).astype(np.float32); return (a[..., :3] * a[..., 3:] / 255).mean(2)


def paint_nose(im):
    """One sheet forgot the red nose: the dark blob at the far right of the face becomes red yarn."""
    a = np.asarray(im).astype(np.float32).copy(); h, w = a.shape[:2]
    dark = (a[..., 3] > 120) & (a[..., :3].max(2) < 95); dark[int(h * .62):] = False; dark[:, :int(w * .72)] = False
    lab, n = nd.label(nd.binary_opening(dark, iterations=2)); ob = nd.find_objects(lab)
    best = max(range(n), key=lambda i: (ob[i][1].stop > w * .8) * (lab == i + 1).sum() * (ob[i][1].stop / w) ** 12)
    m = nd.gaussian_filter(nd.binary_dilation(lab == best + 1, iterations=4).astype(np.float32), 1.2)[..., None]
    v = a[..., :3].max(2, keepdims=True); red = np.concatenate([np.clip(v * 2.6 + 78, 0, 255), v * .55 + 8, v * .5 + 14], 2)
    a[..., :3] = a[..., :3] * (1 - m) + red * m
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def trim_glow(im):
    """Where a shining red nose fades into the black paper it leaves a dark ring. Take the ring off."""
    a = np.asarray(im).copy(); h, w = a.shape[:2]; r, g, b, al = (a[..., i].astype(int) for i in range(4))
    nose = nd.binary_opening((r > 190) & (g < 80) & (b < 80) & (al > 200), iterations=3); nose[:, :int(w * .6)] = False
    lab, n = nd.label(nose)
    if not n: return im
    last = max(range(1, n + 1), key=lambda i: nd.find_objects(lab)[i - 1][1].stop)          # the nose is the red spot furthest right
    ring = (r < 170) & (g < 34) & (b < 42) & nd.binary_dilation(lab == last, iterations=24)
    out = al < 40; reach = nd.binary_dilation(out, iterations=16)
    grown = nd.binary_dilation(out, iterations=16, mask=out | (ring & reach))
    soft = nd.gaussian_filter((~(grown & ~out)).astype(np.float32), .8); a[..., 3] = np.minimum(al, np.where(grown & ~out, 0, al * np.where(nd.binary_dilation(grown & ~out, iterations=2), soft, 1))).astype(np.uint8)
    return Image.fromarray(a)


def head_in(im, t, move):
    """Look for the head only where a head can be: the upper right of a running or flying reindeer."""
    if move in BIG: return 0, 0, 0      # these stand on their feet, the head does not matter
    x0, y1 = int(im.width * .34), min(im.height, max(t.shape[0] + 2, int(im.height * .72)))
    x0 = min(x0, im.width - t.shape[1] - 1)
    if x0 < 0: return art.find_head(im, t)
    x, y, s = art.find_head(im.crop((x0, 0, im.width, y1)), t); return x + x0, y, s


def build(name):
    spec = HEROES[name]; x, y, w, h = spec['head']; patch = None; base = None
    for move, (sheet, region, wanted, opt) in spec['moves'].items():
        pairs, found = frames(sheet, region, wanted, move not in BIG); pics = [Image.fromarray(a) for a, _ in pairs]
        for i, n in enumerate(wanted):
            if n in opt.get('cut_above', {}):
                q = np.asarray(pics[i]).copy(); q[:opt['cut_above'][n]] = 0; pics[i] = Image.fromarray(cut.trim(q))
        if opt.get('nose_glow'): pics = [trim_glow(p) for p in pics]
        if opt.get('red_nose'): pics = [paint_nose(p) for p in pics]
        if patch is None: patch = grey(pics[0])[y:y + h, x:x + w]
        # how big is the head on this sheet, compared with the run sheet?
        if move == 'run': size = 1.0
        else:
            best = (0, 1.0)
            for r in np.arange(.6, 1.5, .03):
                t = np.asarray(Image.fromarray(patch).resize((max(8, round(w * r)), max(8, round(h * r))), Image.BILINEAR))
                got = [head_in(p, t, move)[2] for p in pics[:4] if p.width > t.shape[1] and p.height > t.shape[0]]
                if got and np.mean(got) > best[0]: best = (np.mean(got), r)
            size = opt.get('size', best[1])
        t = np.asarray(Image.fromarray(patch).resize((round(w * size), round(h * size)), Image.BILINEAR))
        at = [head_in(p, t, move) for p in pics]
        # gaps between the legs are opened everywhere except around the face: sunglasses and eyes are black too
        for i, ((_, gaps), a) in enumerate(zip(pairs, at)):
            if move in BIG: break
            q = np.asarray(pics[i]).copy(); al = gaps[..., 3].copy(); m = round(14 * size); y0, y1, x0, x1 = max(0, a[1] - m), a[1] + t.shape[0] + m, max(0, a[0] - m), a[0] + t.shape[1] + m
            al[y0:y1, x0:x1] = 255; q[..., 3] = np.minimum(q[..., 3], al); pics[i] = Image.fromarray(q)
        if base is None:
            base = 207 / (max(p.height - a[1] for p, a in zip(pics, at)) + max(a[1] for a in at))
        k = base / size
        print(f'  {name} {move}: {found} drawings on the sheet, head x{size:.2f}, scale {k:.2f}, match ' + ' '.join(f'{a[2]:.2f}' for a in at))
        small = [art.resize(p, w=round(p.width * k)) for p in pics]
        if move in BIG:
            cw, ch = BIG[move]
            for i, p in enumerate(small, 1):
                if p.width > cw or p.height > ch: print('    !! too big', move, i, p.size)
                c = Image.new('RGBA', (cw, ch)); c.alpha_composite(p.crop((0, 0, min(p.width, cw), min(p.height, ch))), (max(0, (cw - p.width) // 2), max(0, ch - p.height))); art.save(c, f'heroes/{name}/{move}-{i}')
            continue
        hx = [a[0] * k for a in at]; hy = [a[1] * k for a in at]                         # head position inside each small picture
        cx = np.mean([p.width / 2 - x0 for p, x0 in zip(small, hx)])
        ox = MID - cx
        oy = 108 - np.mean([p.height / 2 - y0 for p, y0 in zip(small, hy)]) if move == 'fly' else FEET - max(p.height - y0 for p, y0 in zip(small, hy)) if move == 'run' else runy
        if move == 'run': runy = oy
        for i, (p, x0, y0) in enumerate(zip(small, hx, hy), 1):
            c = Image.new('RGBA', CANVAS); px, py = round(ox - x0), round(oy - y0)
            if px < 0 or py < 0 or px + p.width > CANVAS[0] or py + p.height > CANVAS[1]: print('    !! does not fit', move, i, px, py, p.size)
            big = Image.new('RGBA', (CANVAS[0] + 200, CANVAS[1] + 200)); big.alpha_composite(p, (px + 100, py + 100)); c = big.crop((100, 100, 100 + CANVAS[0], 100 + CANVAS[1]))
            art.save(c, f'heroes/{name}/{move}-{i}')

    sheet, n = spec['portrait']
    pair, _ = frames(sheet, (0, 0, 1536, 226) if name == 'dancer' else None, [n], False)
    art.save(art.resize(trim_glow(Image.fromarray(pair[0][0])) if name == 'cupid' else Image.fromarray(pair[0][0]), h=260), f'heroes/{name}/portrait')


if __name__ == '__main__':
    args = sys.argv[1:]
    if '--out' in args:
        i = args.index('--out'); art.OUT = os.path.abspath(args[i + 1]); del args[i:i + 2]
    for hero in args or HEROES: build(hero)
    print(f'total {art.total / 1e6:.2f} MB')
