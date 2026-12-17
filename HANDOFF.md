# Reindeer Games: Handoff Notes

*Written 17 December 2026. Hand this file to a new Claude chat so it knows everything about this project.*

---

## For you (the owner): how to use this file

1. Put this file in your new folder.
2. Start the new chat in that folder.
3. Type: **"Read HANDOFF.md first, then help me add my new artwork to the game."**

---

## For the next Claude: start here

### How to work with this person
- Explain things **simply**, in **short numbered steps**.
- Be ready to **repeat** information without making them feel bad about it.
- Ask **one question at a time**.
- They are not a programmer. Do the technical work yourself and explain only what they need to do.

### What we're doing right now (the next task)
The owner has **new artwork images** for the game. They came from a zip file:
`C:\Users\Zach\Downloads\Reindeer_Dash_Artwork.zip`, which they have **already unzipped** (look in `C:\Users\Zach\Downloads\Reindeer_Dash_Artwork\` or nearby in Downloads).

**The images need to be cut apart and resized before the game can use them.** Several pictures are probably on one image sheet.

Steps:
1. **Find the unzipped images** and look at each one.
2. **Cut out each separate picture.** Remove the empty background around it. Make the background transparent if it isn't already.
3. **Resize** each one to fit the game (sizes are in the table below). Save it as a **PNG** at **2× the size the game draws it**, so it looks sharp on phones.
4. **Save** the files into the game's `assets/` folders. Use clear names such as `reindeer-run-1.png` or `snowman.png`.
5. **Connect them in the code:** update `spritePaths` in `index.html` (see "How the code works" below). Keep the old `.svg` files as backups.
6. **Check it in a browser.** Take screenshots and confirm it actually looks right. The previous helper (ChatGPT) never checked visually.
7. **Show the owner** the result, then save the work to GitHub.

A simple way to cut images apart is Python with the Pillow library. Find the separate non-background areas, crop each one, trim it and resize it. Show the owner each cut-out picture with a proposed name before you wire it in, so they can confirm which picture is which.

---

## The project in one paragraph

**"Bad Sweaters • Holiday Run"** is a Christmas browser game. It's a mix of **Geometry Dash** (auto-running, jumping over obstacles) and **Flappy Bird** (hold to fly through gaps). It's one web page (`index.html`) plus picture files in `assets/`. It's hosted for free on **GitHub Pages**, so anyone can play it in a browser and on phones.

- **GitHub repository:** https://github.com/MartyniukServer/Reindeer-Games (public, main branch is `main`)
- **Play it online:** GitHub Pages is turned on, so the game should be at **https://martyniukserver.github.io/Reindeer-Games/**. This address hasn't been checked.
- **To get a copy of the code:** `git clone https://github.com/MartyniukServer/Reindeer-Games.git`

## The look (art direction): very important

> **"The whole world should look like an ugly Christmas sweater brought to life,** not just a Christmas game with a reindeer wearing a sweater."

- **Shaded vector-style art** (depth, gradients, highlights) that is still **knitted and handmade**.
- Visible **yarn stitches** (V-shaped knit texture), **embroidered snowflakes**, **ribbed sweater cuffs**, **felt antlers**, **woolen snowballs**, **fabric-covered ground**, **stitched (dashed) borders**, **Fair Isle patterns**.
- Colors: deep navy and teal background, Christmas red (`#c83248`, `#772a3d`), forest green, cream stitching (`#f0d7ad`), gold (`#ffd36c`).
- The owner said plain shaded vectors look nice but are **"not on theme"** unless they're knitted too.

## Game modes

### 🦌 Reindeer Dash (the main mode)
- The reindeer runs automatically. **Tap to jump** over obstacles: snowman, ice spikes, log.
- Going through a **wreath portal marked FLY** switches to flying. **Hold to rise and let go to fall**, Flappy Bird style, through **knitted fabric tunnels** (gaps). A **RUN** portal switches back to running.
- **3 courses:** 1 · Snowy Sprint, 2 · Candy Cane Canyon, 3 · Midnight Blizzard. They have different spacing and smaller gaps on the harder courses.
- A course is **4 sections × 3600 px = 14,400 px = 100%**, at 300 px/sec, which is about 48 seconds. In each section, flying happens from 2150 to 3500 px.
- **Attempt counter**, **progress bar (%)** and **best % per course**, saved in the browser.
- **Practice mode:** respawn at checkpoints.
- **Auto-retry** shortly after crashing. A **rhythm beat** plays while running.
- Collect **golden stars**. They're drawn with the star picture, but the code still calls them "coin".

### 🎅 Santa Delivery (second mode)
- Hold to fly Santa up and let go to go down. **Drop gifts (X key or 🎁 button) down chimneys.** Deliver 10 to win.
- It has hearts (3 lives), power-ups (♥ extra life, ◆ shield, U magnet, ⚡ speed boost) and combo score multipliers.
- It still uses the **older, simpler scenery** on purpose. Only Dash got the knitted makeover.

### Other features
- Sweater color picker: Classic red, Christmas green, Ice blue, Purple chaos.
- Sound on/off, pause button, keyboard controls (Space or ↑ to jump/fly, X to drop, P to pause).
- Works on phones: touch controls, and it fits landscape screens.

## Files

```
index.html                         the entire game (HTML + CSS + JavaScript in one file, ~23 KB)
assets/
  backgrounds/sweater-landscape.svg   full-screen knitted sky/mountains background (960×440)
  characters/reindeer.svg             reindeer in red sweater with sunglasses
  collectibles/star.svg               golden embroidered star (used for "coin" pickups in Dash)
  collectibles/ornament.svg           ornament (older "coin" picture)
  obstacles/snowman.svg
  obstacles/ice-spikes.svg
  obstacles/log.svg
  obstacles/candy-cane.svg            loaded but not used in a course yet
  portals/wreath.svg                  FLY/RUN portal
  terrain/snow-tile.svg               red knitted ground with snow on top (also used for fly tunnels)
```
All current art is **hand-written SVG**, made by ChatGPT. The new artwork from the zip should replace or upgrade these.

## How the code works (for Claude)

- One `<canvas>`, **960 × 440** game pixels, scaled to fit the screen.
- Pictures are loaded in `spritePaths` (search `const spritePaths=`):
  ```js
  const spritePaths={deer:'characters/reindeer.svg',ice:'obstacles/ice-spikes.svg',snowman:'obstacles/snowman.svg',log:'obstacles/log.svg',coin:'collectibles/ornament.svg',tile:'terrain/snow-tile.svg',portal:'portals/wreath.svg',candy:'obstacles/candy-cane.svg',star:'collectibles/star.svg'}
  ```
  Paths have `?v=4` added to stop browsers from using old cached copies. **Raise this number** when you replace pictures.
- The background is loaded separately: `landscape.src='assets/backgrounds/sweater-landscape.svg?v=4'`.
- `sprite(key, x, y, w, h)` draws a picture. If the picture hasn't loaded, it falls back to the old shapes drawn in code.
- **The code is layered** (ChatGPT kept adding on top). `start`, `update`, `draw` and `jump` are each **replaced several times** further down the file (`originalDraw` → `assetDraw` → `previousDraw` → the final `draw`). **The last `draw=function` at the bottom of the file is the one that draws Reindeer Dash.** Santa mode uses the older chain. Read the whole file before editing. Tidying this up would be a good future task.

### Sizes the game draws each picture at (in game pixels)
Make new PNGs at **2× these sizes** for sharpness. Keep the same proportions, or update the numbers in the code.

| Picture | Key | Drawn size (w × h) | Notes |
|---|---|---|---|
| Reindeer | `deer` | 112 × 110 | Tilts when flying, bobs when running |
| Snowman / Ice spikes / Log | `snowman` / `ice` / `log` | 76 × 78 | Sit on the ground (ground top is at y = 360) |
| Star pickup | `star` | 36 × 36 | |
| Ground tile | `tile` | 160 × 80 | Repeats sideways. **Must tile seamlessly.** Also cut into 48 × 48 squares for fly tunnels |
| Portal (wreath) | `portal` | 96 × 235 | Tall oval. "FLY"/"RUN" text drawn above it |
| Background | `landscape` | 960 × 440 | Full screen, behind everything |
| Trees | (drawn in code) | — | `stitchedTree()`. Could be replaced with a tree picture |
| Top score bar (HUD) | (drawn in code) | 960 × 48 | Red knitted bar |

## History so far (all on 16 Dec 2026, with ChatGPT)
1. Built the basic game, then added platforms, difficulty levels and combos.
2. Created Reindeer Dash: fixed course, flight portals, attempts, practice mode, 3 courses, auto-retry, beat sounds.
3. Added SVG pictures for each object, then upgraded them with shading and knitted texture.
4. Replaced the whole Dash scene with a knitted landscape and a stitched score bar.
5. Improved course spacing, portal placement and separate best scores for each course.

## Known to-do list
- [ ] **Add the new artwork from the zip** (cut, resize, wire in). **This is the current task.**
- [ ] **Reindeer animation:** real running legs and a flying pose. Right now it's one still picture that bobs and tilts. If the new artwork has several reindeer poses, use them as animation frames.
- [ ] **Golden star:** give it its own collecting effect or reward (sparkle, sound, counter). Right now stars are just renamed "coins".
- [ ] Use the **candy cane** obstacle (it's loaded but not placed in any course).
- [ ] Optionally give **Santa Delivery** the knitted look too.
- [ ] Optionally clean up the layered code.

## Already checked (17 Dec 2026, by Claude in the cloud)
- The game **loads and runs with no errors** in a browser (Chromium).
- Screenshots confirmed the knitted landscape, stitched trees, red knitted ground, reindeer with sunglasses, snowman, log, ice spikes, gold stars and the red stitched score bar all **show up correctly**.
