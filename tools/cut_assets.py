"""
Cut the generated artwork sheets in assets/source into individual transparent PNGs.

    python tools/cut_assets.py                        cut everything into assets/cut
    python tools/cut_assets.py --out some/folder 2 5  only those sheets, into another folder

This NEVER overwrites. Use a new/empty --out folder each time. Acronis Active Protection
(ransomware guard) suspends python.exe when a script rewrites lots of existing images, and
it is right to: so bulk image tools in this project only ever create new files.

Sheet numbers are the position of the file in an alphabetical listing of
assets/source (see SHEETS below). Originals are never modified.

Output: assets/cut/<category>/<name>.png
        assets/cut/_preview/sheet-XX.png   (contact sheet on bright green, to spot bad edges)
"""
import sys, glob, os, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'source')
OUT = os.path.join(ROOT, 'assets', 'cut')


# ---------------------------------------------------------------- background removal

def matte_black(rgb, holes=False, floor=14, guard=0, mouth=44, black=4):
    """Remove only the black that is connected to the outside of the picture.

    Deleting every black pixel would punch holes in Rudolph's sunglasses and dark yarn,
    so we flood in from the border instead. holes=True also clears enclosed pure-black
    areas (inside an arch or a wreath).
    """
    m = rgb.max(2).astype(np.float32)
    dark = m < floor
    # guard: ignore passages thinner than this, so the flood cannot leak along the thin black
    # outline of the sunglasses and hollow them out
    core = nd.binary_erosion(dark, iterations=guard, border_value=1) if guard else dark
    lab, n = nd.label(core)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, edge[edge > 0])
    if guard:
        bg = nd.binary_dilation(bg, iterations=guard + 1, mask=dark)
        lab, n = nd.label(dark)
    if holes and n:
        idx = np.arange(1, n + 1)
        area = nd.sum(dark, lab, idx)
        mean = nd.mean(m, lab, idx)
        pick = (area > (250 if holes is True else holes)) & (mean < black)
        if guard:   # never clear black that touches the blue shine of the sunglasses
            lens = nd.binary_dilation((rgb[..., 2].astype(int) > rgb[..., 0].astype(int) + 22) & (m > 45), iterations=5)
            # ...nor the smile, which sits just below them
            for shift in range(0, mouth, 4):
                lens[shift:] |= lens[:lens.shape[0] - shift]
            pick &= ~(nd.maximum(lens, lab, idx) > 0)
        bg |= np.isin(lab, idx[pick])
    # Edge pixels are art blended with black: turn that darkness back into transparency.
    near = nd.binary_dilation(bg, iterations=2) & ~bg
    ref = np.maximum(nd.maximum_filter(m, size=7) * .55, 30)
    alpha = np.where(bg, 0, 1).astype(np.float32)
    alpha[near] = np.clip((m[near] - 6) / ref[near], 0, 1)
    return unpremultiply(rgb, alpha)


def matte_glow(rgb, core=125):
    """For sparkles and light: brightness becomes opacity, but solid yarn stays solid."""
    m = rgb.max(2).astype(np.float32)
    solid = nd.binary_opening(nd.binary_closing(m > core, iterations=2), iterations=3)
    solid = nd.binary_fill_holes(solid)
    soft = np.clip((m - 8) / 170, 0, 1)
    solid_soft = nd.gaussian_filter(solid.astype(np.float32), 1.2)
    return unpremultiply(rgb, np.maximum(soft, solid_soft * np.clip(m / 40, 0, 1)))


def matte_hybrid(rgb, reach=45):
    """Solid yarn object that also has light around it: soft outside, fully solid inside."""
    m = rgb.max(2).astype(np.float32)
    lab, n = nd.label(m < reach)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    outside = np.isin(lab, edge[edge > 0])
    inside = nd.gaussian_filter((~outside).astype(np.float32), .8)
    return unpremultiply(rgb, np.maximum(np.clip((m - 8) / 170, 0, 1), inside * (~outside)))


def matte_cream(rgb, tol=46):
    """Sheets painted on cream paper: flood in from anything close to the paper colour."""
    small = nd.gaussian_filter(rgb.astype(np.float32), (1, 1, 0))
    paper = np.array([250, 220, 165], np.float32)
    d = np.abs(small - paper).max(2)
    cand = (d < tol) & (small[..., 0] > 205) & (small[..., 0] - small[..., 2] > 45)
    cand = nd.binary_opening(cand, iterations=1)
    lab, n = nd.label(cand)
    area = nd.sum(cand, lab, np.arange(1, n + 1))
    bg = np.isin(lab, 1 + np.where(area > 9000)[0])
    bg = nd.binary_dilation(bg, iterations=1)
    return np.dstack([rgb, (255 * nd.gaussian_filter((~bg).astype(np.float32), .7)).astype(np.uint8)])


def matte_alpha(rgba, lo=40, hi=235):
    """Sheets that already have transparency, but with a faint haze left everywhere."""
    a = rgba[..., 3].astype(np.float32)
    out = rgba.copy()
    out[..., 3] = (255 * np.clip((a - lo) / (hi - lo), 0, 1)).astype(np.uint8)
    return out


def unpremultiply(rgb, alpha):
    a = np.maximum(alpha, .02)[..., None]
    col = np.where(alpha[..., None] < 1, np.clip(rgb / a, 0, 255), rgb)
    return np.dstack([col, alpha * 255]).astype(np.uint8)


# ---------------------------------------------------------------- finding each picture

def split_gaps(profile, n):
    """Cut a 1-D 'is there ink here' profile into n runs at its n-1 widest empty gaps."""
    ink = np.where(profile)[0]
    if len(ink) == 0:
        return []
    lo, hi = ink[0], ink[-1] + 1
    gaps, start = [], None
    for i in range(lo, hi):
        if not profile[i]:
            start = i if start is None else start
        elif start is not None:
            gaps.append((i - start, start, i)); start = None
    gaps = sorted(sorted(gaps, reverse=True)[:n - 1], key=lambda g: g[1])
    cuts = [lo] + [(a + b) // 2 for _, a, b in gaps] + [hi]
    return list(zip(cuts[:-1], cuts[1:]))


def find_by_gaps(ink, rows, region, cols_at=None):
    x0, y0, x1, y1 = region
    sub = ink[y0:y1, x0:x1]
    bands = split_gaps(sub.any(1), len(rows))
    boxes = []
    for (a, b), names in zip(bands, rows):
        if cols_at:
            edges = [0] + [c - x0 for c in cols_at] + [x1 - x0]
            cols = list(zip(edges[:-1], edges[1:]))
        else:
            cols = split_gaps(sub[a:b].any(0), len(names))
        if len(cols) != len(names):
            print(f'    !! wanted {len(names)} in row, found {len(cols)}')
        boxes += [((x0 + c, y0 + a, x0 + d, y0 + b), nm) for (c, d), nm in zip(cols, names)]
    return boxes


def find_by_blobs(ink, rows, region, join):
    """Group connected blobs. Used where pictures sit too close for a straight cut."""
    x0, y0, x1, y1 = region
    sub = ink[y0:y1, x0:x1]
    # scipy treats iterations=0 as 'repeat forever', so skip the call when join is 0
    lab, n = nd.label(nd.binary_dilation(sub, iterations=join) if join else sub)
    total = sum(len(r) for r in rows)
    area = nd.sum(sub, lab, np.arange(1, n + 1))
    big = np.argsort(area)[::-1][:total]
    cen = np.array(nd.center_of_mass(sub, lab, big + 1))
    order = np.argsort(cen[:, 0])
    out, k = [], 0
    for names in rows:
        row = order[k:k + len(names)]; k += len(names)
        row = row[np.argsort(cen[row, 1])]
        for j, nm in zip(row, names):
            out.append(((lab == big[j] + 1) & sub, nm))
    return out, (x0, y0)


def trim(img, pad=4):
    a = img[..., 3] > 18
    if not a.any():
        return None
    ys, xs = np.where(a.any(1))[0], np.where(a.any(0))[0]
    img = img[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
    return np.pad(img, ((pad, pad), (pad, pad), (0, 0)))


# ---------------------------------------------------------------- seamless scenery strips

def seam_cost(img, overlap):
    W = img.shape[1]
    right, left = img[:, W - overlap:].astype(np.float32), img[:, :overlap].astype(np.float32)
    acc = nd.gaussian_filter(np.abs(right - left).sum(2), 1.5)
    for y in range(1, len(acc)):
        p = np.pad(acc[y - 1], 1, constant_values=1e9)
        acc[y] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
    return acc, right, left


def make_seamless(img, feather=7, overlap=None):
    """Wrap a strip onto itself so it can scroll forever: try many overlaps, keep the one
    whose two ends match best, and join them along the least visible path."""
    W = img.shape[1]
    if overlap is None:
        small = img[::4, ::4]
        best = min(range(25, 190, 3), key=lambda o: seam_cost(small, o)[0][-1].min()) * 4
        overlap = range(best - 6, best + 7, 2)
    overlap = min(overlap, key=lambda o: seam_cost(img, o)[0][-1].min())
    acc, right, left = seam_cost(img, overlap)
    x = int(np.argmin(acc[-1, 12:-12])) + 12
    path = [x]
    for y in range(len(acc) - 2, -1, -1):
        lo = max(0, x - 1)
        x = lo + int(np.argmin(acc[y, lo:x + 2])); path.append(x)
    path = np.array(path[::-1])[:, None]
    w = np.clip((np.arange(overlap)[None] - path) / feather + .5, 0, 1)[..., None]
    joined = right * (1 - w) + left * w
    return np.concatenate([joined, img[:, overlap:W - overlap].astype(np.float32)], 1).astype(np.uint8)


# ---------------------------------------------------------------- what is on each sheet

def seq(prefix, n, start=1):
    return [f'{prefix}-{i:02d}' for i in range(start, start + n)]

R = 'rudolph/'
SHEETS = {
    0: dict(rows=[['sky/moon-full', 'sky/moon-crescent', 'sky/sun', 'sky/sparkle-gold-large', 'sky/sparkle-ice-large', 'sky/sparkle-gold-small', 'sky/sparkle-ice-small'],
                  ['collectibles/star-gold', 'collectibles/star-cream', 'collectibles/star-ice', 'collectibles/star-red', 'collectibles/star-green',
                   'sky/mini-star-gold', 'sky/mini-star-cream', 'sky/mini-star-ice', 'sky/mini-star-red', 'sky/mini-star-green']]),
    1: dict(rows=[seq('hazards/icicle-row', 6), seq('hazards/icicle-fall', 7)]),
    2: dict(guard=2, floor=10, holes=30, mouth=90, rows=[seq(R + 'run', 4), seq(R + 'run', 4, 5)]),
    3: dict(rows=[seq('scenery/rock', 4), ['scenery/rock-arch'] + seq('scenery/rock', 3, 5)], holes=True),
    4: dict(rows=[seq('scenery/shrub', 5), seq('scenery/shrub', 5, 6), seq('scenery/shrub', 5, 11)], blobs=3),
    5: dict(guard=1, floor=8, holes=30, parts=[dict(region=(330, 0, 2172, 204), rows=[seq(R + 'jump', 8)]),
                   dict(region=(330, 244, 2172, 446), rows=[seq(R + 'fly', 8)]),
                   dict(region=(330, 482, 2172, 676), rows=[seq(R + 'dive', 8)])]),
    6: dict(rows=[seq('scenery/pine', 8)], blobs=0),
    7: dict(rows=[seq('terrain/platform-red', 4), seq('terrain/platform-hanging', 4), seq('terrain/platform-icicle', 4)]),
    8: dict(parts=[
        dict(region=(0, 0, 1774, 334), rows=[['collectibles/medal-star-gold', 'collectibles/medal-star-silver', 'collectibles/medal-star-bronze', 'collectibles/medal-star-festive', 'collectibles/medal-star-ice']], blobs=1),
        dict(mode='glow', region=(0, 334, 1774, 552), rows=[seq('effects/star-collect', 7)]),
        dict(region=(0, 552, 1774, 887), rows=[['ui/badge-wreath-gold', 'ui/badge-wreath-silver', 'ui/badge-wreath-bronze', 'effects/shooting-star']])]),
    9: dict(mode='alpha', parts=[
        dict(region=(0, 0, 1536, 178), rows=[seq('alt-rudolph/boost', 9)], blobs=3),
        dict(region=(0, 178, 1536, 340), rows=[seq('alt-rudolph/head', 6) + ['alt-rudolph/santa-hat', 'alt-rudolph/pilot', 'alt-rudolph/jetpack', 'alt-rudolph/gift-sack']], blobs=3),
        dict(region=(0, 340, 1536, 482), rows=[['collectibles/gift-px-green', 'collectibles/gift-px-red', 'collectibles/gift-px-blue', 'collectibles/gift-px-purple', 'collectibles/star-px-gold', 'collectibles/star-px-ice',
                                                'effects/snowflake-px-01', 'effects/snowflake-px-02', 'scenery/wreath-bells', 'collectibles/bells-px', 'collectibles/ornament-px-red', 'collectibles/candy-cane-bow']]),
        dict(region=(0, 482, 1536, 610), rows=[['terrain/px-ground-red', 'hazards/px-icicles', 'terrain/px-ice-block', 'terrain/px-crate-snowflake', 'terrain/px-crate-festive', 'hazards/px-ice-crystals', 'terrain/px-ice-pillar',
                                                'interactive/px-boost-up', 'interactive/px-boost-right', 'interactive/px-spring']], blobs=1),
        dict(region=(0, 712, 1536, 868), rows=[['scenery/px-pines-three', 'scenery/px-pines-snowbank', 'characters/px-snowman', 'scenery/px-lamp', 'scenery/px-fence', 'village/px-cabin', 'scenery/px-pine-rocks']], blobs=0),
    ]),
    12: dict(rows=[['interactive/finish-gate']], blobs=0, holes=True),
    13: dict(strip='backgrounds/mountains-purple'),
    14: dict(mode='cream', parts=[
        dict(region=(1168, 88, 1512, 424), rows=[['ui/icon-play', 'ui/icon-pause', 'ui/icon-retry'], ['ui/icon-home', 'ui/icon-settings', 'ui/icon-sound'], ['ui/icon-music', 'ui/icon-trophy', 'ui/icon-crown']], blobs=0),
        dict(boxes={'ui/medal-bronze': (744, 384, 873, 540), 'ui/medal-silver': (874, 384, 1014, 540), 'ui/medal-gold': (1015, 384, 1166, 540), 'ui/panel-green': (8, 466, 468, 588),
                    'ui/arrow-left': (8, 625, 72, 720), 'ui/level-1': (74, 592, 189, 744), 'ui/level-2': (190, 592, 300, 744), 'ui/level-3': (301, 592, 411, 744), 'ui/level-4': (412, 592, 523, 744),
                    'ui/level-5': (524, 592, 635, 744), 'ui/level-locked': (637, 592, 752, 744), 'ui/arrow-right': (756, 625, 816, 720),
                    'ui/power-wing': (387, 752, 492, 868), 'ui/power-speed': (495, 752, 599, 868), 'ui/power-magnet': (602, 752, 706, 868), 'ui/power-shield': (709, 752, 813, 868),
                    'ui/power-double': (816, 752, 920, 868), 'ui/power-time': (924, 752, 1026, 868)})]),
    18: dict(mode='cream', parts=[
        dict(region=(40, 395, 1500, 560), rows=[['characters/santa', 'characters/santa-sack', 'characters/santa-sleigh', 'characters/elf', 'characters/gingerbread-full', 'characters/snowman-waving', 'characters/polar-bear', 'characters/penguin', 'characters/owl', 'characters/cardinal']], blobs=0),
        dict(region=(40, 566, 1500, 692), rows=[['ui/medal-ribbon-bronze', 'ui/medal-ribbon-silver', 'ui/medal-laurel', 'ui/star-wings', 'ui/trophy-silver', 'ui/trophy-gold', 'ui/trophy-ice', 'ui/crown', 'ui/star-laurel', 'ui/star-burst']], blobs=0)]),
    15: dict(mode='alpha', lo=90, parts=[
        dict(boxes={'screens/panel-level-select': (0, 0, 513, 378), 'screens/panel-pause': (524, 0, 820, 378), 'screens/panel-victory': (831, 0, 1171, 378), 'screens/panel-crash': (1182, 0, 1536, 378),
                    'ui/frame-red': (2, 384, 302, 560), 'ui/frame-cream': (306, 384, 552, 562), 'ui/ribbon-red': (766, 388, 1000, 468), 'ui/ribbon-cream-green': (766, 468, 1000, 562),
                    'ui/plank-01': (1010, 474, 1180, 572), 'ui/plank-02': (1190, 474, 1360, 572), 'interactive/candy-cane-gate': (1368, 474, 1536, 572)}),
        dict(region=(0, 568, 1536, 658), rows=[['ui/btn-play', 'ui/btn-pause', 'ui/btn-retry', 'ui/btn-home', 'ui/btn-left', 'ui/btn-right', 'ui/btn-sound', 'ui/btn-settings', 'ui/btn-trophy', 'ui/btn-star', 'ui/btn-gift', 'ui/btn-crown', 'ui/btn-stats', 'ui/btn-info', 'ui/btn-help']]),
    ]),
    19: dict(mode='alpha', parts=[
        dict(region=(0, 0, 1536, 198), rows=[['characters/head-reindeer-santa-hat', 'characters/head-reindeer-earmuffs', 'characters/head-reindeer-toque', 'characters/head-reindeer-hearts', 'characters/head-snowman-and-gingerbread', 'characters/head-santa', 'characters/head-yeti']], blobs=0),
        dict(region=(0, 198, 1536, 362), rows=[['collectibles/gift-emb-red', 'collectibles/gift-emb-green', 'collectibles/gift-emb-blue', 'collectibles/stocking-red', 'collectibles/stocking-green', 'collectibles/stocking-blue', 'collectibles/candy-cane-emb', 'collectibles/bells-emb', 'scenery/wreath-emb', 'collectibles/star-emb', 'effects/snowflake-emb']], blobs=0),
        dict(region=(0, 372, 1536, 510), rows=[['terrain/emb-ground-red', 'terrain/emb-ground-green', 'terrain/emb-ground-blue', 'hazards/emb-icicles', 'terrain/emb-crate-snowflake', 'terrain/emb-crate-tree', 'interactive/emb-boost-green', 'interactive/emb-boost-red']]),
    ]),
    20: dict(rows=[seq('collectibles/gift', 4), seq('collectibles/gift', 4, 5)]),
    21: dict(rows=[seq('hazards/snowflake-spin', 6), seq('hazards/snowflake-spin', 6, 7)]),
    22: dict(rows=[['hazards/crate', 'hazards/crate-stack', 'hazards/barrel', 'hazards/barrels', 'hazards/boulder', 'hazards/boulders'],
                   ['hazards/log', 'hazards/log-pile', 'hazards/stump', 'hazards/ice-blocks', 'hazards/ice-block-wide', 'hazards/stone-blocks']], blobs=4),
    23: dict(guard=2, floor=8, rows=[[R + 'turn-front', R + 'turn-front-right', R + 'turn-right', R + 'turn-back-right', R + 'turn-back']], blobs=0),
    24: dict(rows=[['interactive/portal-swirl']], blobs=2),
    25: dict(parts=[dict(boxes={'collectibles/bell-ring-01': (0, 0, 500, 724), 'collectibles/bell-ring-03': (1060, 0, 1590, 724)}),
                    dict(mode='hybrid', boxes={'collectibles/bell-ring-02': (500, 0, 1060, 724), 'collectibles/bell-ring-04': (1600, 0, 2172, 724)})]),
    26: dict(parts=[dict(region=(0, 0, 2172, 328), rows=[['ui/heart-snowflake', 'ui/heart-full', 'ui/heart-full-b', 'ui/heart-broken', 'ui/heart-empty', 'ui/hearts-panel']]),
                    dict(mode='glow', boxes={'collectibles/star-shine': (20, 336, 368, 700)}),
                    dict(region=(370, 328, 2172, 724), rows=[['collectibles/star-plain', 'collectibles/coin-front', 'collectibles/coin-side', 'collectibles/candy-cane', 'collectibles/bell', 'collectibles/gift-big']])]),
    27: dict(mode='hybrid', rows=[['scenery/sign-right', 'scenery/sign-left', 'scenery/sign-two-way', 'scenery/sign-three-way', 'scenery/sign-blank', 'scenery/sign-blank-arch'],
                   ['scenery/sign-right-lights', 'scenery/sign-left-lights', 'scenery/sign-two-way-lights', 'scenery/sign-three-way-lights', 'scenery/sign-blank-lights', 'scenery/sign-blank-arch-lights']]),
    28: dict(rows=[['interactive/spring-pad']]),
    29: dict(guard=3, floor=8, holes=700, rows=[[R + 'face-smile', R + 'face-laugh', R + 'face-grit', R + 'face-surprised'], [R + 'face-scared', R + 'face-dizzy', R + 'face-cheer', R + 'face-angry']]),
    30: dict(mode='hybrid', parts=[
        dict(region=(0, 0, 2172, 380), rows=[seq('collectibles/gift-open', 6) + ['effects/_gift-burst-dark']], blobs=5),
        dict(mode='glow', boxes={'effects/gift-burst': (1850, 30, 2172, 380)}),
        dict(mode='black', region=(0, 380, 980, 724), rows=[['collectibles/gift-small-red', 'collectibles/gift-small-green', 'collectibles/gift-small-blue', 'collectibles/gift-small-purple']]),
        dict(mode='glow', region=(980, 380, 1690, 724), rows=[seq('effects/sparkle-burst', 4)])]),
    31: dict(rows=[seq('collectibles/ornament', 5), seq('collectibles/ornament', 5, 6)]),
    32: dict(rows=[seq('sky/cloud', 3), seq('sky/cloud', 3, 4), seq('sky/cloud', 4, 7)], blobs=0),
    33: dict(parts=[dict(region=(0, 0, 1774, 240), rows=[seq('effects/snowflake', 6)]),
                    dict(region=(0, 240, 820, 385), rows=[seq('effects/snowflake-small', 5)]),
                    dict(region=(0, 385, 1480, 612), rows=[seq('effects/snow-puff', 5)]),
                    dict(region=(0, 625, 1774, 887), rows=[['effects/wind-swirl', 'effects/wind-gust', 'effects/snow-splash']])]),
    34: dict(rows=[['terrain/edge-left', 'terrain/block-narrow', 'terrain/block-small', 'terrain/block', 'terrain/corner-step-left', 'terrain/corner-a', 'terrain/corner-b', 'terrain/edge-right'],
                   ['terrain/slope-up-long', 'terrain/slope-down', 'terrain/slope-up-short', 'terrain/slope-up-steep', 'terrain/slope-down-long'],
                   seq('terrain/piece', 7)]),
    35: dict(parts=[dict(region=(0, 0, 1774, 272), rows=[seq('effects/poof', 5)]),
                    dict(region=(0, 272, 1774, 474), rows=[seq('effects/yarn', 6)]),
                    dict(region=(0, 474, 1774, 668), rows=[['effects/star-pop-01', 'effects/star-pop-02', 'effects/star-pop-03', 'effects/star-pop-04', 'effects/star-ribbon']]),
                    dict(region=(0, 668, 1774, 887), rows=[seq('effects/ice-shatter', 6)])]),
    36: dict(mode='glow', parts=[dict(region=(0, 0, 2172, 370), rows=[seq('collectibles/star-glow', 5) + ['effects/star-dash-01']]),
                                 dict(region=(0, 390, 2172, 724), rows=[seq('effects/star-dash', 6, 2)], cols=[545, 920, 1290, 1620, 1890])]),
    37: dict(mode='glow', core=90, parts=[dict(region=(0, y0, 1774, y1), rows=[seq('effects/trail-' + nm, 7)], cols=[226, 461, 755, 1098, 1362, 1576])
                                for nm, y0, y1 in (('ice', 0, 236), ('gold', 236, 428), ('rainbow', 428, 638), ('festive', 638, 887))]),
    39: dict(rows=[['interactive/portal-fly']], blobs=2),
    40: dict(rows=[seq('hazards/sign-break', 6)]),
    41: dict(parts=[dict(region=(770, 212, 1536, 342), rows=[['village/cabin', 'village/workshop-and-barn', 'village/igloo']], blobs=0),
                    dict(region=(770, 389, 1536, 500), rows=[['scenery/fence', 'scenery/sign-small', 'scenery/candy-cane-and-lamp', 'scenery/wreath-post', 'scenery/gift-pile', 'scenery/sled', 'characters/snowman']], blobs=0)]),
    43: dict(mode='alpha', parts=[
        dict(region=(0, 0, 1536, 130), rows=[seq('alt-rudolph/dash', 9)], blobs=3),
        dict(region=(0, 172, 1536, 272), rows=[['collectibles/star-pxg', 'collectibles/coin-pxg', 'ui/heart-pxg', 'effects/snowflake-pxg', 'collectibles/diamond-pxg', 'collectibles/ornament-pxg-red', 'collectibles/ornament-pxg-green', 'collectibles/candy-cane-pxg', 'collectibles/gift-pxg-red', 'collectibles/gift-pxg-green', 'scenery/lantern', 'scenery/holly', 'collectibles/bell-pxg', 'scenery/wreath-pxg', 'hazards/ice-crystals-pxg']]),
        dict(region=(0, 276, 1536, 368), rows=[['terrain/pxg-ground-red', 'terrain/pxg-ground-green', 'terrain/pxg-ground-ice', 'hazards/pxg-icicles-01', 'terrain/pxg-ground-stone', 'hazards/pxg-icicles-02', 'hazards/pxg-spikes', 'hazards/pxg-crystal', 'scenery/pxg-snowbank', 'terrain/pxg-chimney', 'terrain/rope-bridge']]),
        dict(boxes={'scenery/pxg-lamp': (352, 372, 416, 508), 'scenery/pxg-signpost': (420, 376, 516, 508), 'scenery/pxg-fence': (520, 410, 644, 508), 'characters/pxg-snowman': (836, 376, 918, 508),
                    'village/pxg-igloo': (920, 392, 1064, 508), 'village/ice-cave': (1062, 370, 1284, 508), 'village/mine-entrance': (1290, 370, 1526, 508)}),
        dict(boxes={'backgrounds/strip-aurora-forest': (14, 517, 1522, 634), 'backgrounds/strip-ice-cave': (14, 643, 1522, 743), 'backgrounds/strip-village': (14, 750, 1522, 892)}, raw=True),
        dict(region=(0, 900, 1112, 1012), rows=[['hazards/pxg-spike-row', 'hazards/sawblade-ice', 'hazards/sawblade-peppermint', 'hazards/sawblade-red', 'hazards/pxg-icicles-03', 'hazards/snowball', 'effects/snowflake-pxg-02',
                                                 'interactive/pad-jump-green', 'interactive/pad-boost-blue', 'interactive/pad-boost-purple']], blobs=1),
        dict(boxes={'interactive/portal-gold': (1118, 903, 1206, 1010), 'interactive/portal-blue': (1216, 903, 1314, 1010), 'interactive/portal-purple': (1317, 903, 1416, 1010), 'interactive/portal-green': (1419, 903, 1526, 1010)}),
    ]),
    44: dict(strip='backgrounds/sky-midnight', opaque=True),
    49: dict(mode='alpha', parts=[
        dict(boxes={'ui/logo-reindeer-dash': (8, 6, 420, 320), 'alt-rudolph/hero': (430, 4, 742, 338)}),
        dict(region=(1280, 4, 1536, 306), rows=[['characters/sweater-red', 'characters/sweater-green'], ['characters/sweater-blue', 'characters/sweater-cream']], blobs=0),
        dict(region=(0, 336, 1536, 454), rows=[['terrain/v-ground-red', 'hazards/v-icicles-01', 'terrain/v-ground-green', 'terrain/v-ground-zigzag', 'terrain/v-mantel', 'terrain/v-crate-wreath', 'hazards/v-icicles-02', 'hazards/v-ice-spikes', 'hazards/v-gnome-spike']]),
        dict(region=(0, 454, 1536, 600), rows=[['collectibles/v-star', 'collectibles/v-gift', 'effects/v-snowflake', 'collectibles/v-ornament', 'collectibles/v-candy-cane', 'characters/v-snowman', 'scenery/v-tree', 'interactive/v-portal-green', 'interactive/v-portal-purple', 'interactive/v-portal-blue', 'interactive/v-portal-gold']], blobs=0),
        dict(region=(0, 600, 1020, 712), rows=[['interactive/v-pad-jump', 'interactive/v-pad-speed', 'interactive/v-pad-star', 'effects/v-snowflake-02', 'hazards/v-saw-ice', 'hazards/v-saw-star', 'hazards/v-saw-peppermint', 'hazards/v-icicle-hook']], blobs=3),
        dict(region=(0, 888, 1536, 1006), rows=[['ui/v-btn-play', 'ui/v-btn-stats', 'ui/v-btn-settings', 'ui/v-btn-trophy', 'ui/v-btn-star', 'ui/v-btn-sweater', 'ui/v-progress-bar', 'ui/v-score-panel', 'ui/v-btn-pause']]),
    ]),
    50: dict(guard=1, floor=8, holes=30, parts=[
        dict(region=(195, 0, 1000, 224), rows=[seq(R + 'idle', 6)], blobs=0), dict(region=(1215, 0, 2172, 224), rows=[seq(R + 'look', 7)], blobs=0),
        dict(region=(195, 232, 1000, 456), rows=[seq(R + 'glasses', 6)], blobs=0), dict(region=(1215, 232, 2172, 456), rows=[seq(R + 'dance', 7)], blobs=0),
        dict(region=(165, 462, 1000, 700), rows=[seq(R + 'fistpump', 6)], blobs=0), dict(region=(1190, 462, 2172, 700), rows=[seq(R + 'victory', 7)], blobs=0)]),
    51: dict(rows=[seq('scenery/tree-decorated', 6)], blobs=0),
    52: dict(mode='glow', core=70, rows=[['collectibles/gem-star', 'collectibles/gem-ruby', 'collectibles/gem-emerald', 'collectibles/gem-sapphire', 'collectibles/gem-amethyst', 'collectibles/gem-heart'],
                                         ['collectibles/gem-star-shine', 'collectibles/gem-ruby-shine', 'collectibles/gem-emerald-shine', 'collectibles/gem-sapphire-shine', 'collectibles/gem-amethyst-shine', 'collectibles/gem-heart-shine']]),
    53: dict(strip='backgrounds/forest'),
    54: dict(rows=[['terrain/ground-long']]),
    55: dict(strip='backgrounds/hills'),
    56: dict(strip='backgrounds/mountains-blue'),
    57: dict(holes=True, parts=[dict(region=(0, 0, 2172, 288), rows=[seq('effects/crash-burst', 8)], cols=[159, 341, 596, 956, 1348, 1644, 1940]),
                    dict(region=(0, 288, 2172, 496), rows=[seq('effects/dust', 8)], cols=[114, 241, 478, 801, 1248, 1621, 1917]),
                    dict(region=(0, 496, 2172, 724), rows=[['effects/dizzy-01', 'effects/dizzy-02', 'effects/dizzy-03', 'effects/stars-scatter-01', 'effects/stars-scatter-02', 'effects/stars-blue', 'effects/stars-red']])]),
    58: dict(rows=[seq('hazards/ice-spike', 8), seq('hazards/icicles', 4)]),
    59: dict(strip='backgrounds/sky-aurora', opaque=True),
    60: dict(guard=2, floor=8, holes=2500, parts=[dict(region=(0, 0, 2172, 360), rows=[seq(R + 'crash', 8)]),
                    dict(region=(0, 380, 2172, 724), rows=[seq(R + 'crash', 8, 9)], cols=[257, 526, 811, 1092, 1360, 1622, 1910])]),
}


# ---------------------------------------------------------------- main

def cut(num, files):
    spec = SHEETS[num]
    im = Image.open(files[num])
    raw = np.asarray(im.convert('RGBA')) if im.mode == 'RGBA' else np.asarray(im.convert('RGB'))
    done = []

    if 'strip' in spec:
        rgba = np.dstack([raw[..., :3], np.full(raw.shape[:2], 255, np.uint8)]) if spec.get('opaque') else matte_black(raw[..., :3])
        rows = np.where((rgba[..., 3] > 30).any(1))[0]
        strip = rgba[rows[0]:rows[-1] + 1]
        wrap = np.abs(strip[:, 0].astype(int) - strip[:, -1]).mean()
        usual = np.abs(strip[:, 1:].astype(int) - strip[:, :-1]).mean()
        print(f'    edge mismatch {wrap:.0f} vs normal {usual:.0f}')
        done.append((spec['strip'], strip if wrap < usual * 1.8 else make_seamless(strip)))
    else:
        cache = {}

        def matte(part):
            opt = {**spec, **part}
            key = (opt.get('mode', 'black'), opt.get('core'), opt.get('lo'), opt.get('holes'), opt.get('guard'), opt.get('floor'))
            if key not in cache:
                mode, rgb = key[0], raw[..., :3]
                if mode == 'glow':     rgba = matte_glow(rgb, opt.get('core', 125))
                elif mode == 'hybrid': rgba = matte_hybrid(rgb)
                elif mode == 'alpha':  rgba = matte_alpha(raw, opt.get('lo', 40))
                elif mode == 'cream':  rgba = matte_cream(rgb)
                else:                  rgba = matte_black(rgb, opt.get('holes', False), opt.get('floor', 14), opt.get('guard', 0), opt.get('mouth', 44))
                # opening ignores single-pixel dust when looking for gaps
                cache[key] = rgba, nd.binary_opening(rgba[..., 3] > 60, iterations=1)
            return cache[key]

        H, W = raw.shape[:2]
        for part in spec.get('parts', [spec]):
            region = part.get('region', (0, 0, W, H))
            rgba, ink = matte(part)
            if 'boxes' in part:
                for name, (a, b, c, d) in part['boxes'].items():
                    piece = raw[b:d, a:c].copy() if part.get('raw') else rgba[b:d, a:c].copy()
                    if part.get('raw'):
                        piece[..., 3] = 255
                        done.append((name, piece))
                    else:
                        done.append((name, trim(piece)))
            elif 'blobs' in part:
                masks, (x0, y0) = find_by_blobs(ink, part['rows'], region, part['blobs'])
                for m, name in masks:
                    keep = nd.binary_dilation(m, iterations=4)
                    piece = rgba[region[1]:region[3], region[0]:region[2]].copy()
                    piece[..., 3] = np.where(keep, piece[..., 3], 0)
                    done.append((name, trim(piece)))
            else:
                for (a, b, c, d), name in find_by_gaps(ink, part['rows'], region, part.get('cols')):
                    done.append((name, trim(rgba[b:d, a:c].copy())))

    out = []
    for name, piece in done:
        if piece is None:
            print('    !! empty', name); continue
        path = os.path.join(OUT, name + '.png')
        os.makedirs(os.path.dirname(path), exist_ok=True)
        if os.path.exists(path):
            sys.exit(f'{path} already exists. Nothing is overwritten: pick a new --out folder.')
        Image.fromarray(piece).save(path)
        out.append((name, piece.shape[1], piece.shape[0]))
    preview(num, out)
    print(f'#{num:02d} {len(out)} pieces')
    return out


def preview(num, items):
    if not items:
        return
    cols = min(8, max(1, len(items))); cell = 230 if len(items) > 1 else 900
    rows = -(-len(items) // cols)
    sheet = Image.new('RGB', (cols * cell, rows * (cell + 18)), (60, 190, 120))
    d = ImageDraw.Draw(sheet)
    for i, (name, _, _) in enumerate(items):
        im = Image.open(os.path.join(OUT, name + '.png')); im.thumbnail((cell - 8, cell - 8))
        x, y = (i % cols) * cell, (i // cols) * (cell + 18)
        sheet.paste(im, (x + 4, y + 18), im); d.text((x + 4, y + 2), name.split('/')[1], fill='black')
    os.makedirs(os.path.join(OUT, '_preview'), exist_ok=True)
    sheet.save(os.path.join(OUT, '_preview', f'sheet-{num:02d}.png'))


if __name__ == '__main__':
    files = sorted(glob.glob(os.path.join(SRC, '*.png')))
    assert len(files) == 61, f'expected 61 source sheets, found {len(files)} - SHEETS numbers depend on the list'
    args = sys.argv[1:]
    if '--out' in args:
        i = args.index('--out'); OUT = os.path.abspath(args[i + 1]); del args[i:i + 2]
    wanted = [int(a) for a in args] or sorted(SHEETS)
    total = sum(len(cut(n, files)) for n in wanted)
    print('total pieces:', total)
