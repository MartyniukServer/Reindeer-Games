"""
Make the run smooth: 30 drawings for one gallop instead of 7 or 8, so a 60 Hz screen gets a new one every time.

    python tools/build_gallop.py --out assets/game            every reindeer
    python tools/build_gallop.py --out some/folder comet      only one

Reads the original run drawings (assets/game/rudolph and heroes), writes bordered/<name>/gallop-<n>.webp.
Only ever creates new files (see cut_assets.py for why).

How an in-between is made from two neighbouring drawings A and B:
  1. The legs are taken off. What is left (head, scarf, sweater) hardly moves, so ordinary optical flow melts A into B.
  2. Every leg is a noodle of yarn along a curve through hip, knee and hoof. The curve swings from A to B by its angles,
     and one clean leg (yarn = the drawing it comes from) is bent along it, the same one for the whole stride, so nothing flickers. Plain optical flow cannot do this: legs swing too far and turn to smoke.
The far legs are the near leg's yarn, a little darker: their own drawings are half hidden, and would show a cut edge as soon as they move.
Where a drawing does not show a far leg, it slides out from behind the near one.
The time between two drawings follows how far the hooves travel, so no part of the stride is hurried.
"""
import os, sys
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import build_game_art as art
import build_borders as borders

COUNT = 30
# hip, knee, hoof in the 330x250 drawings. F H = front and hind leg on our side, f h = the two on the far side (only where they can be seen).
# The order is the order of a real gallop.
RUNS = {
    'rudolph': dict(order=[4, 8, 7, 6, 2, 3, 5], wide=17, yarn=dict(F=5, H=5), legs={
        4: dict(F=[(195, 160), (226, 150), (257, 159)], H=[(138, 165), (107, 162), (73, 184)]),
        8: dict(F=[(177, 178), (182, 196), (189, 213)], H=[(126, 168), (112, 177), (92, 195)], h=[(143, 174), (146, 188), (147, 203)]),
        7: dict(F=[(191, 172), (197, 190), (207, 210)], H=[(140, 158), (113, 156), (117, 181)], h=[(145, 168), (141, 175), (136, 181)]),
        6: dict(F=[(190, 166), (203, 174), (180, 204)], H=[(133, 160), (118, 170), (146, 187)], h=[(122, 156), (112, 162), (107, 180)]),
        2: dict(F=[(192, 171), (209, 176), (180, 202)], H=[(137, 166), (107, 168), (106, 200)], h=[(128, 176), (125, 188), (125, 202)]),
        3: dict(F=[(190, 163), (206, 168), (182, 194)], H=[(140, 166), (113, 162), (93, 199)]),
        5: dict(F=[(190, 160), (223, 151), (257, 169)], H=[(140, 162), (107, 160), (73, 182)])}),
    'comet': dict(order=[5, 8, 3, 4, 6, 1, 2, 7], wide=15, yarn=dict(F=6, H=3), legs={
        5: dict(F=[(166, 174), (160, 182), (153, 192)], H=[(133, 169), (113, 171), (94, 177)], f=[(187, 174), (184, 185), (177, 198)], h=[(145, 180), (145, 190), (145, 201)]),
        8: dict(F=[(184, 165), (198, 171), (187, 194)], H=[(127, 163), (110, 173), (88, 193)], f=[(180, 181), (172, 185), (165, 191)]),
        3: dict(F=[(192, 159), (214, 154), (217, 180)], H=[(125, 160), (110, 174), (97, 200)], f=[(157, 173), (156, 187), (162, 202)]),
        4: dict(F=[(186, 169), (198, 180), (215, 196)], H=[(130, 156), (110, 158), (88, 167)], f=[(209, 169), (218, 178), (228, 188)]),
        6: dict(F=[(201, 163), (214, 167), (233, 177)], H=[(126, 163), (111, 172), (100, 192)], h=[(112, 160), (100, 162), (88, 166)]),
        1: dict(F=[(183, 174), (186, 185), (189, 200)], H=[(123, 165), (103, 170), (81, 186)], f=[(201, 172), (202, 184), (203, 195)], h=[(131, 178), (129, 190), (125, 203)]),
        2: dict(F=[(181, 175), (180, 186), (178, 197)], H=[(126, 163), (110, 170), (98, 190)], h=[(112, 157), (102, 159), (88, 162)]),
        7: dict(F=[(183, 170), (184, 183), (185, 196)], H=[(126, 160), (120, 177), (118, 195)], f=[(174, 182), (168, 187), (163, 192)], h=[(133, 170), (133, 182), (132, 194)])}),
    'prancer': dict(order=[6, 1, 7, 8, 2, 3, 4, 5], wide=15, yarn=dict(F=4, H=4), legs={
        6: dict(F=[(194, 157), (207, 162), (179, 185)], H=[(140, 166), (118, 170), (138, 202)], f=[(190, 165), (181, 169), (170, 174)], h=[(124, 178), (119, 190), (117, 202)]),
        1: dict(F=[(184, 168), (197, 175), (166, 191)], H=[(131, 165), (110, 180), (126, 210)], h=[(113, 154), (96, 161), (85, 188)]),
        7: dict(F=[(190, 154), (209, 157), (199, 180)], H=[(137, 163), (116, 162), (98, 191)], f=[(192, 168), (183, 175), (171, 185)], h=[(124, 172), (118, 187), (112, 203)]),
        8: dict(F=[(193, 150), (216, 154), (210, 178)], H=[(130, 161), (107, 162), (83, 193)], f=[(203, 160), (197, 168), (184, 180)], h=[(128, 168), (118, 177), (105, 185)]),
        2: dict(F=[(194, 147), (214, 150), (209, 175)], H=[(133, 160), (110, 154), (95, 188)], f=[(199, 165), (194, 176), (174, 185)]),
        3: dict(F=[(202, 147), (223, 149), (242, 161)], H=[(127, 161), (107, 168), (83, 188)], f=[(211, 136), (232, 136), (251, 148)], h=[(112, 149), (94, 152), (74, 166)]),
        4: dict(F=[(199, 163), (215, 172), (233, 187)], H=[(127, 167), (104, 169), (86, 197)], f=[(209, 152), (226, 160), (238, 175)]),
        5: dict(F=[(184, 174), (192, 188), (203, 203)], H=[(131, 165), (108, 169), (92, 196)], f=[(197, 174), (206, 187), (216, 199)], h=[(122, 174), (114, 187), (105, 201)])}),
    'dancer': dict(order=[6, 3, 4, 2, 5, 1, 7], wide=17, yarn=dict(F=1, H=1), legs={
        6: dict(F=[(206, 161), (212, 173), (218, 185)], H=[(143, 163), (131, 180), (144, 195)], f=[(222, 153), (229, 168), (234, 182)], h=[(160, 177), (165, 187), (171, 194)]),
        3: dict(F=[(202, 166), (213, 177), (225, 187)], H=[(108, 156), (88, 152), (63, 170)]),
        4: dict(F=[(212, 160), (225, 169), (239, 177)], H=[(117, 144), (96, 144), (75, 163)], f=[(231, 142), (241, 150), (251, 161)]),
        2: dict(F=[(199, 169), (210, 179), (223, 190)], H=[(101, 160), (80, 162), (56, 187)], f=[(219, 154), (228, 164), (236, 176)]),
        5: dict(F=[(204, 167), (214, 175), (225, 183)], H=[(132, 167), (111, 169), (93, 188)], f=[(226, 147), (234, 156), (242, 166)]),
        1: dict(F=[(201, 172), (212, 184), (222, 197)], H=[(104, 160), (83, 164), (67, 197)]),
        7: dict(F=[(191, 166), (191, 181), (190, 197)], H=[(138, 162), (126, 178), (129, 199)], f=[(212, 164), (216, 179), (220, 194)])}),
    'cupid': dict(order=[6, 7, 2, 3, 4, 5, 1, 8], wide=16, yarn=dict(F=1, H=1), legs={
        6: dict(F=[(181, 165), (182, 177), (181, 189)], H=[(146, 164), (137, 184), (156, 200)], f=[(194, 165), (196, 175), (195, 187)], h=[(161, 180), (166, 194), (173, 204)]),
        7: dict(F=[(189, 156), (206, 161), (198, 176)], H=[(140, 167), (136, 186), (148, 205)], h=[(157, 170), (163, 186), (172, 200)]),
        2: dict(F=[(183, 157), (200, 162), (188, 180)], H=[(134, 166), (125, 183), (122, 205)], h=[(150, 175), (144, 191), (140, 206)]),
        3: dict(F=[(182, 156), (192, 162), (176, 173)], H=[(138, 165), (127, 181), (127, 195)], f=[(204, 152), (211, 161), (201, 174)], h=[(118, 168), (110, 176), (107, 190)]),
        4: dict(F=[(201, 150), (214, 157), (225, 174)], H=[(114, 157), (96, 163), (82, 184)], f=[(221, 146), (232, 156), (238, 168)]),
        5: dict(F=[(201, 150), (214, 154), (227, 170)], H=[(114, 151), (97, 156), (80, 168)], f=[(219, 145), (231, 152), (239, 163)]),
        1: dict(F=[(202, 158), (215, 166), (226, 184)], H=[(114, 163), (95, 173), (83, 196)], f=[(220, 154), (234, 165), (241, 174)]),
        8: dict(F=[(181, 169), (182, 187), (183, 204)], H=[(137, 166), (136, 185), (140, 202)], f=[(196, 169), (198, 186), (199, 203)], h=[(153, 168), (156, 185), (157, 203)])}),
}
H_, W_ = 250, 330
YY, XX = np.mgrid[:H_, :W_].astype(np.float32)
FAR = np.float32([.60, .55, .60])                  # the colour of a leg in the shade of the body
DISC = np.hypot(*np.mgrid[-3:4, -3:4]) <= 3.2
PAST = 24                                          # how far the hoof sticks out past its point


def load(name, i):
    a = np.asarray(Image.open(os.path.join(art.ROOT, 'assets', 'game', 'rudolph' if name == 'rudolph' else f'heroes/{name}', f'run-{i}.webp')).convert('RGBA')).astype(np.float32)
    a[..., :3] *= a[..., 3:] / 255; return a


def curve(p, n=56):
    """Points and directions along a smooth line through hip, knee and hoof, the same number on both sides of the knee."""
    a, k, b = (np.float32(q) for q in p); u = np.linspace(0, 1, n, dtype=np.float32)
    way = (b - a) * .5; way = way / (np.hypot(*way) + 1e-6); la, lb = np.hypot(*(k - a)), np.hypot(*(b - k))
    def part(p0, p1, m0, m1, t): t = t[:, None]; return (2 * t**3 - 3 * t**2 + 1) * p0 + (t**3 - 2 * t**2 + t) * m0 + (-2 * t**3 + 3 * t**2) * p1 + (t**3 - t**2) * m1
    first, last = part(a, k, (k - a), way * la, u[u <= .5] * 2), part(k, b, way * lb, (b - k), u[u > .5] * 2 - 1)
    pts = np.concatenate([first, last]); d = np.gradient(pts, axis=0); size = np.hypot(d[:, 0], d[:, 1]); step = np.hypot(*np.diff(pts, axis=0).T)
    return pts, d / (size[:, None] + 1e-6), np.concatenate([np.cumsum(step[::-1])[::-1], [0]]).astype(np.float32)          # the last one: how many pixels still to go to the hoof


def where(c):
    """For every pixel: the nearest point of the noodle, how far beside it, and how far before its start (-) or past its end (+)."""
    pts, d = c[:2]; dx, dy = XX[..., None] - pts[:, 0], YY[..., None] - pts[:, 1]; i = np.argmin(dx * dx + dy * dy, -1)
    ox, oy = np.take_along_axis(dx, i[..., None], -1)[..., 0], np.take_along_axis(dy, i[..., None], -1)[..., 0]; t = d[i]
    along, side = ox * t[..., 0] + oy * t[..., 1], -ox * t[..., 1] + oy * t[..., 0]
    return i, side, np.where((i == 0) | (i == len(pts) - 1), along, 0)


def mine(c, wide):
    """Which pixels belong to this leg (0..1), and how far they are from its middle. Soft at the hip, so no seam shows there."""
    i, side, past = where(c); d = np.hypot(side, np.maximum(0, past) * (i > 0)); left = c[2][i]; r = wide - 2 + 4 * np.clip((24 - left) / 6, 0, 1)
    return np.clip(r - np.abs(side) + .5, 0, 1) * np.where(i == 0, 0, np.clip((c[2][0] - left) / 6, 0, 1)) * np.clip(PAST - past, 0, 1), d


def swing(p, q, t):
    """The leg in between: the hip slides, both bones turn the short way and change length."""
    out = [np.float32(p[0]) * (1 - t) + np.float32(q[0]) * t]
    for i in (1, 2):
        a, b = np.subtract(p[i], p[i - 1]), np.subtract(q[i], q[i - 1]); ta, tb = np.arctan2(a[1], a[0]), np.arctan2(b[1], b[0]); turn = (tb - ta + np.pi) % (2 * np.pi) - np.pi
        r = np.hypot(*a) * (1 - t) + np.hypot(*b) * t; out.append(out[-1] + np.float32([np.cos(ta + turn * t), np.sin(ta + turn * t)]) * r)
    return out


def bend(leg, to):
    """Bend the clean leg along another curve, measured from the hoof up, so hoof and cuff keep their size. Longer than the drawing: its upper half is repeated."""
    yarn, (pts, d, left) = leg; i, side, past = where(to); s = to[2][i] + np.maximum(0, -past) * (i == 0); whole = left[0] - 5; low = whole * .62; extra = np.maximum(0, s - whole); span = whole - low
    k = extra % (2 * span); s = np.where(extra > 0, np.where(k < span, whole - k, low + k - span), s); up, at = left[::-1], lambda v: np.interp(s, up, v[::-1])
    ox, oy, tx, ty = at(pts[:, 0]), at(pts[:, 1]), at(d[:, 0]), at(d[:, 1]); out_ = np.maximum(0, past) * (i > 0); x = ox - ty * side + tx * out_; y = oy + tx * side + ty * out_
    out = cv2.remap(yarn, x.astype(np.float32), y.astype(np.float32), cv2.INTER_CUBIC); out[(i == 0) & (past < -6)] = 0; out[np.abs(side) > 24] = 0; return np.clip(out, 0, 255)


def sweater(a):
    """1 where the yarn is red, green, purple, blue or white: the hem stays with the body when the front leg is taken off."""
    soft = cv2.GaussianBlur(a, (0, 0), 1.6); r, g, b, al = (soft[..., i] for i in range(4)); r = np.maximum(r, 1)
    return cv2.GaussianBlur(((al > 90) & ((g / r < .3) | (g / r > .8) | (b > g * 1.05))).astype(np.float32), (0, 0), 1)


def far_leg(near, hoof, bones, front):
    """The whole pose of a far leg from the place of its hoof: the shoulder is hidden behind the body, the knee bends like the near one."""
    root = np.float32(near[0]) + [5, -4]; d = np.float32(hoof) - root; far = np.hypot(*d); la, lb = np.array(bones) * max(1, far / (sum(bones) * .985))
    x = (la * la - lb * lb + far * far) / (2 * far); y = np.sqrt(max(0, la * la - x * x)); d = d / far; n = np.float32([d[1], -d[0]]) * (1 if front else -1); return [root, root + d * x + n * y, np.float32(hoof)]


def biggest(a):
    """Keep the main piece of a layer, sweep up the crumbs."""
    ink = a[..., 3] > 70; lab, n = nd.label(ink)
    if n < 2: return a
    return a * nd.binary_dilation(lab == 1 + np.argmax(nd.sum(ink, lab, range(1, n + 1))), iterations=2)[..., None]


def apart(a, legs, wide):
    """Take a drawing apart: the body without legs, and the two near legs by themselves."""
    c = {k: curve(p) for k, p in legs.items()}; m = {k: mine(c[k], wide) for k in legs}; taken = np.zeros((H_, W_), np.float32); out = {}; hem = sweater(a)
    for k in legs:
        w = m[k][0].copy()
        if k == 'F': w *= np.maximum(1 - hem, c[k][2][where(c[k])[0]] < c[k][2][0] * .55)          # only looked at near the shoulder: cuffs and hooves are white and black
        taken = np.maximum(taken, w)
        for o in legs:
            if o != k: side = m[o][1] + (2 if k in 'FH' else 0) < m[k][1]; w[side] *= 1 - m[o][0][side]                   # two legs side by side: each pixel goes to the nearest
        out[k] = biggest(a * w[..., None]), c[k]
    return biggest(a * (1 - taken)[..., None]), 1 - taken, out


def grey(a):
    return cv2.cvtColor(np.clip(a[..., :3] + (255 - a[..., 3:]) * np.float32([.35, .75, .35]), 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY)


def flow(a, b):
    d = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setFinestScale(0); d.setPatchSize(12); d.setPatchStride(3); d.setVariationalRefinementIterations(8); return d.calc(grey(a), grey(b), None)


warp = lambda a, f: cv2.remap(a, (XX + f[..., 0]).astype(np.float32), (YY + f[..., 1]).astype(np.float32), cv2.INTER_LINEAR)
over = lambda top, low: top + low * (1 - top[..., 3:] / 255)


class Pair:
    """Everything needed to draw any moment between two drawings."""
    def __init__(s, a, b, la, lb, yarn):
        (s.a, s.va), (s.b, s.vb) = a, b; s.la, s.lb, s.yarn = la, lb, yarn; s.fab, s.fba = flow(s.a, s.b), flow(s.b, s.a)

    def at(s, t):
        t = float(t); w = np.clip((t - .2) / .6, 0, 1); w = w * w * (3 - 2 * w)                        # change from A's sweater to B's sweater around the middle
        fa, fb = -t * warp(s.fab, -t * s.fab), -(1 - t) * warp(s.fba, -(1 - t) * s.fba); va, vb = warp(s.va, fa), warp(s.vb, fb); wa, wb = (va * (1 - w) + 1e-4)[..., None], (vb * w + 1e-4)[..., None]
        body = (warp(s.a, fa) / np.maximum(va, .3)[..., None] * wa + warp(s.b, fb) / np.maximum(vb, .3)[..., None] * wb) / (wa + wb) * np.clip(np.maximum(va, vb), 0, 1)[..., None]      # a leg was here in both drawings: leave the hole, the leg covers it
        out = np.zeros_like(s.a)
        for k in 'hfHF':
            K = k.upper()
            if k not in s.la and k not in s.lb: continue
            leg = bend(s.yarn[K], curve(swing(s.la.get(k, s.la[K]), s.lb.get(k, s.lb[K]), t)))
            if k != K: leg[..., :3] *= FAR
            out = over(leg, out)
        out = over(np.clip(body, 0, 255), out); al = out[..., 3:] / 255; rgb = np.where(al > .02, out[..., :3] / np.maximum(al, .02), 0)
        al = np.clip((al[..., 0] - .2) / .6, 0, 1); solid = al > .5; tidy = nd.binary_opening(solid, DISC); lab, n = nd.label(tidy)                      # no loose threads between the legs
        if n > 1: tidy &= lab == 1 + np.argmax(nd.sum(tidy, lab, range(1, n + 1)))
        soft = nd.gaussian_filter(nd.binary_dilation(tidy, iterations=1).astype(np.float32), .7); al = np.where(YY > 138, np.minimum(al, soft), al)
        return np.dstack([np.clip(rgb, 0, 255), al * 255]).astype(np.uint8)


def stride(run):
    """How long each pair lasts: by how far the hooves travel, but never less than a quarter of an even share."""
    o, legs = run['order'], run['legs']; far = []
    for i, k in enumerate(o): a, b = legs[k], legs[o[(i + 1) % len(o)]]; far.append(max(np.hypot(*np.subtract(a[l][2], b[l][2])) for l in 'FH'))
    far = np.array(far); share = far / far.sum() * .75 + .25 / len(far); return np.concatenate([[0], np.cumsum(share)])


def build(name, count=COUNT):
    run = RUNS[name]; o = run['order']; legs = run['legs']; cuts = stride(run); parts = {i: apart(load(name, i), legs[i], run['wide']) for i in o}; pairs = {}; out = []
    yarn = {k: parts[i][2][k] for k, i in run['yarn'].items()}
    bones = {k: [np.median([np.hypot(*np.subtract(l[k][j + 1], l[k][j])) for l in legs.values()]) for j in (0, 1)] for k in 'FH'}
    pose = {i: {k: far_leg(l[k.upper()], p[2], bones[k.upper()], k == 'f') if k in 'fh' else p for k, p in l.items()} for i, l in legs.items()}
    for n in range(count):
        u = n / count; i = min(len(o) - 1, int(np.searchsorted(cuts, u, 'right')) - 1); t = (u - cuts[i]) / (cuts[i + 1] - cuts[i]); a, b = o[i], o[(i + 1) % len(o)]
        if i not in pairs: pairs[i] = Pair(parts[a][:2], parts[b][:2], pose[a], pose[b], yarn)
        out.append(Image.fromarray(pairs[i].at(t)))
    return out, cuts


if __name__ == '__main__':
    args = sys.argv[1:]
    if '--out' in args: i = args.index('--out'); art.OUT = os.path.abspath(args[i + 1]); del args[i:i + 2]
    for name in args or RUNS:
        pics, cuts = build(name)
        for i, p in enumerate(pics, 1): art.save(borders.bordered(p), f'bordered/{name}/gallop-{i}')
        print(f'  {name}: {len(pics)} drawings, the originals are at ' + ' '.join(f'{c:.2f}' for c in cuts))
    print(f'total {art.total / 1e6:.2f} MB')
