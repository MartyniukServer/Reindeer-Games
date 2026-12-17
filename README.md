# Reindeer Dash — Game Design & Developer Handoff

**Project:** Reindeer Dash (Ugly Christmas Sweater Edition)  
**Repository:** https://github.com/MartyniukServer/Reindeer-Games  
**Playable deployment:** https://martyniukserver.github.io/Reindeer-Games/  
**Document purpose:** authoritative design direction and implementation roadmap for a coding agent.  
**Status:** existing browser prototype plus a substantial collection of generated artwork; production integration and testing remain necessary.

## 1. Vision

Build a genuinely fun, polished, mobile-friendly Christmas rhythm-platformer inspired by the accessibility and precision of Geometry Dash, with original characters, levels, artwork and audio. The entire world should look like a living, dimensional ugly Christmas sweater: knitted yarn, crochet, embroidered snowflakes, Fair Isle patterns, wool snow and colorful festive decorations. It should feel like a premium little game, not a collection of static concept images or a generic endless runner.

The immediate objective is one excellent, complete Rudolph level. Expand only after the core experience is proven. The game should be easy to share with children via a URL, with no installation or account required. Keep the existing Santa mode functional and separate; do not redesign it as part of the Rudolph overhaul without approval.

## 2. Existing project and first steps

The repository has an existing HTML/Canvas/JavaScript prototype, historically concentrated in `index.html`, with SVG assets, running and flying mechanics, course selection, practice and retry logic. Earlier iterations added drawing overrides and cache-busted asset URLs. The current repository may have changed since those iterations; inspect the actual HEAD before editing. Do not assume that the generated PNG artwork is already in the repository or wired into the renderer. The owner will supply/crop/import artwork separately, so coordinate asset filenames with the actual files available.

1. Clone the repository and inspect its current structure, history, deployment configuration and game code.
2. Run the existing game locally through an HTTP server and record baseline behavior. Check console errors, controls, Santa mode and mobile layout.
3. Create a development branch or checkpoint commit. Preserve working behavior and avoid destructive rewrites without a migration path.
4. Inventory supplied artwork and identify missing or mislabeled sheets. Build an asset manifest before changing the renderer.
5. Refactor accumulated overrides into clear systems if necessary. Keep the project static-hostable on GitHub Pages, using relative URLs and no server-side dependency.

A modular vanilla JS/Canvas 2D architecture is a sensible default because it matches the existing project. Phaser is an option if a measured benefit justifies migration; it is not a requirement. Do not introduce a heavy framework merely for its own sake.

## 3. Core gameplay

### Running

- Side-scrolling, landscape-oriented, automatic forward movement. Rudolph remains near the left third of the visible playfield while the world scrolls left.
- One primary input: tap/click or press Space to jump. No directional steering, double jump or manual speed control in the baseline.
- Jump arcs must be predictable, responsive and consistent. Holding should not repeatedly jump by default unless deliberately introduced and documented.
- Obstacles include ice spikes, logs, snowballs, candy canes and rotating snowflakes. Platforms and gaps add variety. Landing on a safe platform is permitted; hitting a hazard or falling into a pit fails the attempt.
- Courses are fixed and learnable, not randomly generated. Repeated attempts must present the same obstacle positions and timing.

### Flying

- A clearly telegraphed knitted wreath portal changes Rudolph from running to flying.
- Hold the primary input to climb; release to descend. Horizontal forward movement remains automatic. Use smooth acceleration, capped vertical velocity and predictable gravity.
- Fly through corridors, gaps between hazards and changing terrain heights. The camera must show enough upcoming space to react.
- A second portal returns Rudolph to running. Design safe transition areas so a player is not forced into an unavoidable collision.
- Use Rudolph's dedicated flight poses and trails; do not replace him with Santa during Rudolph flight.

### Progression and retry

- On collision, show a short, humorous yarn-burst/crash animation, then allow immediate retry; optional automatic retry after a short delay. Avoid lengthy menus or animations between attempts.
- Display attempt count, level progress percentage and collectible count. Save best completion percentage per level, not globally.
- Practice mode uses checkpoints with consistent restored state (position, mode, speed, relevant collectibles and obstacle state). Practice completion must be distinguishable from normal completion.
- Completing a level triggers a victory screen and persistent results. Proposed rating: one star for completion, additional stars for collecting designated optional stars; define exact thresholds in level data and communicate them to players. Do not make optional collectibles mandatory for basic completion.
- Pause/resume, restart and return-to-menu controls must work on touch and desktop. Clear held input on blur, pointer cancellation and pause.
- Store progress/settings locally using versioned localStorage with graceful failure if storage is unavailable.

### Rhythm and level design

Use original arrangements of public-domain Christmas melodies or appropriately licensed audio. Design obstacle spacing around a stable musical beat, with audio/visual synchronization and repeatable restarts. Music should enhance timing but not be mandatory for success. Do not copy Geometry Dash levels, assets, music or branding.

## 4. First level: Snowflake Summit

Target an approachable but engaging 60–90 second course, subject to playtesting. Proposed sequence:

| Section | Gameplay | Environment |
|---|---|---|
| 1. Snowy forest | Teach single jumps, generous spacing | Night sky, pines, rolling hills |
| 2. Mountain foothills | Platforms, gaps, optional stars | Layered snow-covered mountains |
| 3. Christmas village | Rhythmic obstacle combinations | Cabins, lights, decorated trees |
| 4. Flight transition | Safe portal, introduce hold/release | Open mountain skyline |
| 5. Frozen canyon | Gradually tighter flight corridors | Ice cliffs and hanging icicles |
| 6. Final sprint | Return to running, satisfying final sequence | Festive finish arch |

Start with a shorter vertical slice containing running, a flight portal, a flight corridor, return portal and finish. Prove the mechanics before extending to the full course. Every obstacle sequence must have a valid solution at the intended speed and physics settings. Teach mechanics before testing them. Avoid blind jumps, deceptive hitboxes, decorative objects that look hazardous, and sudden speed changes without warning.

Define courses as data rather than hardcoded rendering logic. Example (illustrative schema, not existing API):

```json
{
  "id": "snowflake-summit",
  "name": "Snowflake Summit",
  "bpm": 120,
  "speed": 300,
  "length": 18000,
  "events": [
    {"x": 650, "type": "hazard", "asset": "ice-spike-single"},
    {"x": 1200, "type": "collectible", "asset": "gold-star", "y": 220},
    {"x": 2200, "type": "portal", "mode": "fly"},
    {"x": 4200, "type": "portal", "mode": "run"}
  ]
}
```

Coordinates, speed, BPM and duration are proposed starting values, not locked tuning. Provide a debug overlay showing hitboxes, coordinates, current mode, FPS and beat position; ideally support a developer-only checkpoint/seek function for testing.

## 5. Visual identity

Rudolph is the signature character: brown dimensional knitted reindeer, red nose, red snowflake Christmas sweater and cool sunglasses. Preserve the established reference character, proportions, clothing and silhouette across animations. Use side-facing/right-facing gameplay sprites. Other characters should have distinct personalities; sunglasses are Rudolph's signature, not a universal accessory.

All artwork should look physically knitted, crocheted or embroidered with visible individual stitches, rich shading, thick wool and festive patterns. Keep lighting consistent, ideally upper-left. Avoid flat vector art as the final visual style, generic plastic 3D, or ordinary Christmas clip art. Palette: cranberry `#B51D30`, evergreen `#174E32`, cream `#F5E7C8`, gold `#DCA12C`, blue `#183D72`, ice `#80C7E8`, brown `#A96A32`, navy `#152039`.

Isolated source sprites use pure black backgrounds for extraction, not black rectangles in the game. Full-screen compositions and sky layers can have their own scenic backgrounds. Keep decorative texture from obscuring gameplay silhouettes or UI readability.

## 6. Artwork processing pipeline

The generated sheets are source artwork, not guaranteed production-ready sprite atlases. The owner intends to crop/import them; the coding agent should support this process and integrate the resulting files. Do not claim an asset is integrated merely because a source sheet exists.

1. Preserve original sheets unchanged in a source folder (or external archive if repository size is a concern). Name by asset ID and version.
2. Inspect each sheet visually. Some generations contain extra items, inconsistent frame spacing, near-touching effects, or wrong subjects. Do not assume an equal grid or that the filename identifies its contents correctly.
3. Crop individual sprites using actual bounds with padding. Remove the connected black background with edge-aware masking; do not globally delete every black pixel (Rudolph's sunglasses and dark yarn must remain intact). For glowing particles, preserve soft alpha edges; consider additive rendering for light-only effects.
4. Normalize character frames to a common canvas, scale and pivot. Align hooves to a baseline for running and use a stable body pivot for flying. Do not independently stretch each frame to fill its canvas. Correct inconsistent anatomy or omit bad frames rather than accepting jitter.
5. Preview animations at intended playback speeds. Generated poses are not necessarily a coherent frame-by-frame cycle. Reorder or select usable frames, and regenerate missing transitions if necessary.
6. For terrain, align the visual snow surface with collision geometry. Make repeating textures genuinely seamless; inspect both ends of parallax strips and repair seams or use overlap/crossfade where appropriate.
7. Export lossless PNG or alpha-capable WebP, optimize sizes, and build a manifest with paths, frame bounds, pivots, timing and collision metadata. Use texture atlases where helpful, with padding/extrusion to prevent texture bleeding.
8. Load assets before gameplay, show loading progress, handle failures gracefully and verify actual use in the browser. Keep fallback artwork for missing optional assets.

Target dimensions (not guaranteed source dimensions): sky/parallax strips 2048–4096 px wide; character frames and trees 256–512 px; buildings 512–1024 px; terrain 256–512 px; hazards, collectibles and UI icons 128–256 px; full screens 1920×1080 or larger. Optimize for actual display size and device memory. Do not upscale low-detail crops and assume detail has improved.

Suggested structure (adapt to repository):

```text
assets/
  source/          # original sheets, if practical
  characters/rudolph/
  backgrounds/
  scenery/
  terrain/
  hazards/
  interactive/
  collectibles/
  effects/
  ui/
  screens/
  audio/
  manifests/
levels/
src/               # input, physics, rendering, audio, UI, persistence
index.html
README.md
```

Example manifest entry (illustrative):

```json
{
  "rudolph.run": {
    "frames": ["assets/characters/rudolph/run-01.webp", "assets/characters/rudolph/run-02.webp"],
    "fps": 12,
    "loop": true,
    "pivot": [0.5, 0.9]
  }
}
```

## 7. Master artwork inventory

Status is deliberately conservative: prior generated sheets exist in the conversation, but their files and exact contents have not been audited for this handoff. The most recent K and L requests produced off-target artwork, so those UI/screen assets remain outstanding. Inspect all earlier batches as well. IDs are permanent references, not filenames mandated by the engine.

| Group | Asset IDs and contents |
|---|---|
| A — Rudolph | A01 turnaround; A02 running cycle; A03 expressions; A04 jump/fly/land; A05 idle/celebration; A06 crash/tumble. Generated reference sheets exist; extract and validate. |
| B — Atmosphere | B01 midnight sky; B02 aurora; B03 sunset; B04 daytime; B05 clouds; B06 moon/sun/stars; B07 birds; B08 weather. |
| C — Landscape | C01 distant mountains; C02 detailed mountains; C03 snowy hills; C04 distant forest; C05 midground forest; C06 frozen lake; C07 frozen canyon; C08 ice cave. |
| D — Scenery | D01 snowy pines; D02 decorated trees; D03 bare trees; D04 shrubs; D05 rocks; D06 logs/stumps; D07 snowbanks. |
| E — Village | E01 cabins; E02 cottages; E03 Santa workshop; E04 village shops/clock tower; E05 winter structures; E06 fences/lanterns/signs; E07 lights/wreaths/garlands/gifts. |
| F — Terrain | F01 red Fair Isle ground; F02 green ground; F03 blue ground; F04 rock/ice; F05 floating platforms; F06 edges/endcaps; F07 slopes/stairs; F08 bridges; F09 ceilings. |
| G — Hazards | G01 ice spikes; G02 icicles; G03 barriers; G04 rotating snowflakes; G05 peppermint wheels; G06 snowballs; G07 candy cane barriers; G08 moving hazards; G09 snowmen. |
| H — Interactive | H01 blue flight portal; H02 green running portal; H03 speed portals; H04 jump pads; H05 boost arrows; H06 checkpoints; H07 start/finish gates; H08 moving platforms. |
| I — Rewards | I01 stars; I02 presents; I03 ornaments; I04 candy; I05 bells/rare snowflakes/crowns; I06 medals/trophies. |
| J — Effects | J01 snow particles; J02 loose yarn/unraveling; J03 impacts/dizzy effects; J04 flight trails; J05 portal effects; J06 collectible effects; J07 celebration effects. |
| K — UI | K01 play/pause/retry/home/settings icons; K02 secondary icons; K03 blank colored buttons; K04 empty panels; K05 ribbons; K06 progress bars; K07 level tiles; K08 HUD; K09 badges; K10 knitted alphabet. |
| L — Screens | L01 title; L02 menu; L03 level selection; L04 character selection; L05 pause; L06 failure; L07 victory; L08 loading; L09 tutorial. |
| M — Expansion | M01 Dasher; M02 Dancer; M03 Prancer; M04 Vixen; M05 Comet; M06 Cupid; M07 Donner; M08 Blitzen; M09 Santa; M10 Frosty; M11 Gingerbread Man; M12 Yeti. Deferred. |

### Original production chunks and status

| Chunk | IDs | Status / action |
|---|---|---|
| 01 | B01 B02 B05 B06 | Requested/generated batch; audit files |
| 02 | C01–C04 | Requested/generated batch; audit files |
| 03 | D01 D02 D04 D05 | Requested/generated batch; audit files |
| 04 | F01 F05 F06 | Requested/generated batch; audit files |
| 05 | G01–G04 | Requested/generated batch; audit files |
| 06 | H01 H02 H04 H07 | Requested/generated batch; audit files |
| 07 | I01–I03 | Star and gift sheets confirmed in conversation; verify ornaments |
| 08 | J01–J04 | Four effects sheets generated, some mixed categories; sort by contents |
| 09 | K01 K03 K04 K06 | Off-target gems, hearts, bells and gifts; regenerate UI or implement temporary CSS/Canvas UI |
| 10 | L01 L06 L07 | Off-target star boost and sign sheets; regenerate title/failure/victory artwork |
| 11 | E01 E02 E06 E07 | Village artwork priority after vertical slice |
| 12–16 | Remaining B–L | Expand only as required by levels/features |
| 17+ | M01–M12 | Deferred characters |

Extra off-target artwork is not necessarily wasted: gems, hearts, bells, gift-opening animations, star boosts and breakable signs can be archived for later use. Do not invent new mechanics just to use every image.

### Animation targets

| State | Suggested frames | Behavior |
|---|---:|---|
| Idle | 4–6 | Loop |
| Run | 8 | Loop, cadence matched to movement |
| Jump | 5–8 | Select based on vertical velocity and phase |
| Flight | 6–8 | Loop; pitch and pose respond to climb/descent |
| Landing | 3–4 | Short transition |
| Crash | 6–12 | Once, then retry |
| Dizzy | 4 | Optional failure-screen loop |
| Victory | 6–8 | Loop or short sequence |

These are targets, not a requirement to fabricate missing frames. Use a state machine with priority for crash/victory over movement. Add snow puffs on footsteps/landing, yarn fragments on crash, glowing nose and flight trails, and pickup sparkles. Keep effects subordinate to gameplay clarity.

## 8. Parallax and rendering

Draw from back to front. Use world position and a separate parallax multiplier for each layer; repeat horizontally where appropriate.

| Layer | Suggested relative scroll speed |
|---|---:|
| Sky / moon / stars | 0 |
| Aurora / clouds | 0.05–0.10 |
| Distant mountains | 0.15 |
| Hills / distant forest | 0.30 |
| Midground trees / buildings | 0.50 |
| Foreground shrubs / fences | 0.80 |
| Playable terrain / hazards | 1.00 |

Render character, effects and HUD in appropriate layers. Foreground decoration must never conceal an upcoming hazard. Use deterministic scenery placement or seeded decoration, cull offscreen objects, cache repeated textures and avoid per-frame image allocation. Use requestAnimationFrame with a fixed or bounded physics timestep, not frame-count-based movement. Keep logical game coordinates independent of device pixel ratio and screen size. Preserve the designed field of view across devices; avoid cropping upcoming hazards on narrow screens. Prefer landscape gameplay with a usable rotate prompt in portrait if necessary. Support safe areas and prevent page scrolling while interacting with the game.

## 9. Interface and audio

Required screens: title/main menu, level selection, gameplay HUD, pause, failure/retry, victory/results and a concise first-run tutorial. Use knitted frames, blank buttons with dynamic text, readable high-contrast labels, large touch targets and consistent iconography. Do not bake changing scores, percentages or button text into artwork. The title artwork may contain the game logo. Provide sound/music toggles and reduced effects if needed. Use DOM controls where practical for accessibility.

Audio: original or properly licensed Christmas arrangements, sleigh bells, jump/landing, portal, collectible, crash and victory cues. Start audio only after user interaction (mobile autoplay restrictions). Pause and restart audio consistently with game state. Provide independent volume/mute settings. Avoid excessive flashing and loud repetitive effects.

## 10. Development roadmap and acceptance criteria

### Milestone 0 — Baseline and asset audit
- Run current build, inspect code and assets, record issues, preserve Santa mode.
- Produce a real asset inventory with statuses: generated, extracted, validated, integrated, tested.

### Milestone 1 — Playable vertical slice
- Reliable run/jump/flight/return/finish sequence, fixed course, instant retry and practice.
- Accurate collision boxes, safe transitions and responsive touch/keyboard controls.
- No uncaught errors or missing required assets. Verify that a human can complete the course.

### Milestone 2 — Production artwork integration
- Replace static SVG Rudolph with validated sprite animations.
- Implement layered knitted environment, modular terrain, hazards, portals, collectibles and effects.
- Confirm no black sprite rectangles, obvious animation jitter, repeating seams or collision/art mismatch.

### Milestone 3 — Complete Snowflake Summit
- Expand the vertical slice into a full fixed course with fair difficulty progression and rhythm.
- Add menus, tutorial, results, saved progress, checkpoints and audio.
- Use temporary functional UI until correct K/L artwork is available; then replace without altering behavior.

### Milestone 4 — Polish and release
- Test on desktop Chrome/Edge and real Android/iOS browsers where available; emulation alone is not sufficient to claim real-device verification.
- Test touch hold/release, rapid taps, pointer cancellation, orientation changes, pause/resume, reload, practice checkpoints, repeated retries and storage persistence.
- Measure performance; target stable 60 FPS on capable phones, with reduced particles/resolution on slower devices. Optimize initial payload and avoid loading future character art unnecessarily.
- Verify GitHub Pages deployment, relative asset paths, case-sensitive filenames, audio behavior and cache invalidation. Confirm existing Santa mode still works.

### Milestone 5 — Expansion
- Additional genuinely distinct fixed levels, alternate skies/environments, speed portals, jump pads and moving platforms where they improve gameplay.
- Unlockable sweaters, trails, achievements and additional characters. Keep the same core controls; cosmetic unlocks should not undermine level fairness.
- Each character receives its own validated side-view animations and personality. Do not start all twelve expansion characters before Rudolph is complete.

## 11. Working instructions for the coding agent

Work autonomously in small, verifiable iterations rather than stopping after every cosmetic change. For each iteration: inspect current state, select the highest-impact issue, implement, run checks, playtest or simulate, inspect screenshots/performance where possible, fix regressions, commit and record what changed. Continue to the next logical task without requiring routine approval when the environment permits. Stop and ask only for genuinely blocking decisions, missing required assets/credentials or destructive changes. Do not promise unattended work if the environment cannot perform it.

Use meaningful version-control commits, clear module-level comments, and maintain a development log with actual test results and remaining issues. Do not report successful visual integration, deployment or mobile testing without evidence. Do not substitute generated concept boards for functional game implementation. If a tool cannot generate or access an asset, use a clearly identified temporary fallback and keep the missing asset on the checklist.

The owner wants to hand off coding and will handle image cropping/importing. Provide exact expected filenames, dimensions/pivots and a manifest format so their artwork can be dropped into the project without requiring engine edits for every image. Keep source art separate from optimized runtime assets.

**Definition of done for the first release:** a child can open the shared URL on a phone, understand the controls immediately, play a complete attractive knitted Rudolph course, fail and retry quickly, transition smoothly between running and flying, finish, see results and replay. The game must look and feel cohesive, with no dependency on the owner manually explaining how to play.

## 12. Open decisions / limitations

- Current repository HEAD and supplied image files were not inspected while writing this handoff; the first development task is to verify them.
- Exact physics constants, difficulty curve, BPM, star thresholds, level duration and final file naming are implementation decisions to tune through testing. Proposed values in this document are not established requirements.
- Correct K01/K03/K04/K06 and L01/L06/L07 artwork is still needed. Verify other sheets, especially ornaments and coherent animation sequences, before treating them as complete.
- No soundtrack has been selected or licensed in this handoff. Use original/public-domain arrangements or verified licenses.
- No claim is made that existing generated art is extracted, uploaded, integrated or tested. This document describes the target and a practical path to reach it.
