"""
Pictures for level 3, Frosty Forest: three enemies, the Fair Isle hills backdrop and the green sweater ground.

    python tools/build_frosty_forest.py --out assets/game

Reads assets/source/2026-12-16-batch2. Only ever creates new files (see cut_assets.py for why).
Enemies on the sheets look right, but they come at the player, so everything is mirrored to look left.
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
import cut_assets as cut
import build_game_art as art
import build_heroes as heroes

SHEETS, SHEETS3 = heroes.SHEETS, os.path.join(art.SRC, '2026-12-16-batch3')


def enemy(name, sheet, region, frames, scale, canvas, holes=400, folder=SHEETS):
    """Frames share one canvas and stand on the same spot (middle of the feet), so they do not slide about."""
    pairs, n = heroes.frames(sheet, region, list(frames.values()), holes, folder); print(f'  {name}: {n} drawings on the sheet')
    for (move, _), (solid, gaps) in zip(frames.items(), pairs):
        if move == 'dizzy':                                            # see-through gap between the circling stars
            top = gaps[:int(len(gaps) * .3)]; top[top[..., :3].max(2) < 40, 3] = 0
        im = art.resize(Image.fromarray(gaps if holes else solid).transpose(Image.FLIP_LEFT_RIGHT), w=round(solid.shape[1] * scale))
        a = np.asarray(im)[..., 3] > 60; low = a[int(im.height * .86):].any(0); feet = np.where(low)[0]; mid = (feet[0] + feet[-1]) / 2
        c = Image.new('RGBA', (canvas[0] + 200, canvas[1])); c.alpha_composite(im, (max(0, round(canvas[0] / 2 + 100 - mid)), max(0, canvas[1] - im.height)))
        out = c.crop((100, 0, 100 + canvas[0], canvas[1]))
        if im.height > canvas[1] or np.asarray(c)[:, :100, 3].max() > 60 or np.asarray(c)[:, -100:, 3].max() > 60: print('    !! does not fit', name, move, im.size)
        art.save(out, f'enemies/{name}-{move}')


def cut_sky(rgb, slack):
    """Remove the plain knitted sky above a landscape. Works down row by row, so a sky that slowly changes colour is followed."""
    soft = nd.gaussian_filter(rgb.astype(np.float32), (2.5, 2.5, 0)); h, w = soft.shape[:2]
    sky = np.zeros((h, w), bool); sky[:3] = True; colour = np.median(soft[:6].reshape(-1, 3), 0)
    for y in range(3, h):
        close = np.abs(soft[y] - colour).max(1) < slack
        sky[y] = close & nd.binary_dilation(sky[y - 1], iterations=2)
        if sky[y].sum() > w * .04: colour = colour * .9 + np.median(soft[y][sky[y]], 0) * .1
    ground = np.pad(~sky, 8, mode='edge')                                # padded, or the left and right edges would be eaten away and leave a seam
    land = nd.binary_fill_holes(nd.binary_closing(ground, iterations=3))[8:-8, 8:-8] | (np.arange(h) > h - 3)[:, None]
    land = np.pad(land, 8, mode='edge'); lab, n = nd.label(nd.binary_opening(land, iterations=2)); land = lab == 1 + np.argmax(nd.sum(land, lab, range(1, n + 1)))          # one solid piece of land, no floating specks
    land = land[8:-8, 8:-8]
    return nd.gaussian_filter(nd.binary_erosion(land, iterations=1, border_value=1).astype(np.float32), 1.0, mode='nearest')


def backdrop():
    a = np.asarray(Image.open(os.path.join(SHEETS, '04-forest-layers.png')).convert('RGB'))
    for name, (x0, y0, x1, y1), slack, h in [('peaks', (0, 211, 1672, 410), 30, 380), ('fairisle', (232, 420, 1540, 652), 26, 400), ('woods', (470, 662, 1298, 941), 26, 470)]:
        part = a[y0:y1, x0:x1]; piece = np.dstack([part, (cut_sky(part, slack) * 255).astype(np.uint8)])
        # the near woods are simply mirrored: both edges fall between two trees, so the join cannot be seen
        piece = np.concatenate([piece, piece[:, ::-1]], 1) if name == 'woods' else cut.make_seamless(piece)
        out = art.resize(Image.fromarray(piece), h=h).filter(ImageFilter.UnsharpMask(1.6, 60, 2))
        print(f'  {name}: {part.shape[1]}x{part.shape[0]} -> {out.size}'); art.save(out, f'backgrounds/{name}', 80)


def green_ground():
    """Level 1's red sweater, reknitted in forest green with red trees: the two yarn colours trade places."""
    for side in ('left', 'mid', 'right'):
        im = Image.open(os.path.join(art.ROOT, 'assets', 'game', 'terrain', f'ground-{side}.webp')).convert('RGBA'); a = np.asarray(im).astype(np.float32)
        r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx = a[..., :3].max(2); sat = (mx - a[..., :3].min(2)) / np.maximum(mx, 1); k = np.clip((sat - .38) / .25, 0, 1)[..., None]
        swap = np.dstack([g * .95 + 6, r * .62 + 4, b * .9 + r * .12]); greens = (g > r)[..., None]
        swap = np.where(greens, np.dstack([g * 1.5 + 20, r * .5, b * .5 + 8]), swap)
        a[..., :3] = a[..., :3] * (1 - k) + swap * k; art.save(Image.fromarray(a.clip(0, 255).astype(np.uint8)), f'terrain/green-{side}')
    for i in range(1, 5):
        im = Image.open(os.path.join(art.ROOT, 'assets', 'game', 'terrain', f'platform-{i}.webp')).convert('RGBA'); a = np.asarray(im).astype(np.float32)
        r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx = a[..., :3].max(2); sat = (mx - a[..., :3].min(2)) / np.maximum(mx, 1); k = np.clip((sat - .38) / .25, 0, 1)[..., None]
        a[..., :3] = a[..., :3] * (1 - k) + np.dstack([g * .95 + 6, r * .62 + 4, b * .9 + r * .12]) * k; art.save(Image.fromarray(a.clip(0, 255).astype(np.uint8)), f'terrain/green-platform-{i}')


def main():
    print('enemies')
    enemy('snowman', '02-snowman-throw', (0, 0, 2172, 460), {'idle-1': 1, 'idle-2': 2, 'wind-1': 4, 'wind-2': 5, 'throw': 6, 'laugh': 7, 'shock': 8}, .55, (200, 210))
    enemy('bunny', '01-bunny-penguin', (0, 286, 1536, 512), {'sit': 1, 'push': 2, 'up': 3, 'top': 4, 'land': 5, 'rest': 6}, .72, (200, 170))
    enemy('bunny', '01-bunny-penguin', (1200, 300, 1536, 512), {'dizzy': 1}, .72, (200, 170), holes=90)
    enemy('penguin', '01-bunny-penguin', (0, 566, 1536, 1024), {'walk-1': 1, 'walk-2': 3, 'walk-3': 4, 'walk-4': 5, 'crouch': 6, 'slide-1': 8, 'slide-2': 9, 'slide-3': 10}, .80, (240, 180))
    enemy('penguin', '01-bunny-penguin', (1334, 800, 1536, 1000), {'dizzy': 1}, .80, (240, 180), holes=90)
    enemy('walker', '05-penguin-blue-walk-slide', (0, 184, 1536, 356), {f'walk-{i}': i for i in range(1, 8)}, .98, (200, 170), folder=SHEETS3)
    enemy('walker', '05-penguin-blue-walk-slide', (0, 0, 1536, 176), {'stand': 1}, .98, (200, 170), folder=SHEETS3)
    enemy('walker', '04-penguin-blue-full', (1016, 826, 1210, 1012), {'dizzy': 1}, .90, (200, 170), folder=SHEETS3)
    enemy('frosty', '03-snowman-red-hat-walk-throw', (0, 240, 1536, 450), {f'walk-{i}': i for i in range(1, 9)}, .92, (220, 190), folder=SHEETS3)
    enemy('frosty', '03-snowman-red-hat-walk-throw', (0, 726, 1280, 960), {'laugh-1': 2, 'laugh-2': 3}, .86, (240, 200), folder=SHEETS3)
    ball, _ = heroes.frames('02-snowman-throw', (1660, 540, 1800, 660), [1], False); art.save(art.resize(Image.fromarray(ball[0][0]), h=84), 'hazards/snowball-thrown')
    big, _ = heroes.frames('03-snow-enemies-sheet', (1010, 325, 1140, 435), [1], False); art.save(art.resize(Image.fromarray(big[0][0]), h=176), 'hazards/snowball-giant')
    print('scenery')
    sheet = '03-snow-enemies-sheet'
    p, _ = heroes.frames('03-snow-enemies-sheet', (440, 135, 590, 280), [1], False); art.save(art.resize(Image.fromarray(p[0][0]), h=230), 'scenery/hut')
    for nm, region in [('bush-1', (18, 884, 200, 1000)), ('bush-2', (226, 884, 404, 1000)), ('bush-3', (468, 876, 676, 1000)), ('fence-1', (18, 738, 316, 868)), ('fence-2', (340, 744, 576, 868))]:
        p, _ = heroes.frames('10-village-buildings', region, [1], False, SHEETS3); art.save(art.resize(Image.fromarray(p[0][0]), w=round(p[0][0].shape[1] * 1.1)), 'scenery/' + nm)
    for i, (x0, y0, x1, y1) in enumerate([(262, 868, 385, 932), (368, 868, 520, 938)], 1):
        rgb = np.asarray(Image.open(os.path.join(SHEETS, sheet + '.png')).convert('RGB'))[y0:y1, x0:x1]; art.save(art.resize(Image.fromarray(cut.trim(cut.matte_glow(rgb))), h=90), f'effects/wind-{i}')
    print('backdrop'); backdrop(); green_ground()
    art.save(art.resize(art.load('rudolph/victory-01'), h=260), 'heroes/rudolph/portrait')
    print(f'total {art.total / 1e6:.2f} MB')


if __name__ == '__main__':
    if '--out' in sys.argv: art.OUT = os.path.abspath(sys.argv[sys.argv.index('--out') + 1])
    main()
