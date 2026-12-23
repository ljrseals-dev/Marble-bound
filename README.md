# MARBLEBOUND — Demonstration Build

A **playable multi-area demonstration** expanded from the original single-room browser demo.

This is **not** a complete commercial seven-realm release. It demonstrates core systems moving toward the full campaign design.

## What this demo includes

- **7 connected realms** (simplified maps, shared layout template, distinct themes)
- **Player**: move, melee attack, dash, health, invulnerability frames
- **Enemies**: melee chasers + ranged shooters (more in later realms)
- **Boss** per realm with simple multi-phase behavior
- **8 relics** distributed across realms
- **Ability unlocks** when a realm boss is defeated
- **Realm progression**: defeat boss → gate opens → next realm unlocks
- **Inventory & world map** panels
- **Validated save / Continue** with versioned `localStorage` data and exact relic IDs
- Autosave after relic pickup, damage, boss defeat, realm transition, and campaign victory
- Manual save (`K`) and load (`L`) controls
- **Title, pause, victory/defeat** screens
- **Keyboard + touch** controls
- **Canvas 2D** renderer with camera follow

## What is still simplified / missing vs. the full vision

- Maps are small and template-based (not unique hand-authored levels)
- No full puzzle design, secret rooms, or environmental hazards per biome
- Boss AI is basic phase logic, not fully telegraphed multi-stage fights
- Material pipeline uses color fallbacks (no generated albedo atlases shipped)
- No audio
- Browser end-to-end playthrough and performance harness are not yet available
- Audio and advanced puzzle/hazard design remain unimplemented
- Not a polished release candidate

## How to play

### Option A — open locally

```bash
cd game/marblebound
# any static server, e.g.
python -m http.server 8080
# then open http://localhost:8080
```

Or simply open `game/marblebound/index.html` in a modern browser (some browsers restrict modules/localStorage from `file://`; a tiny server is preferred).

### Controls

| Input | Action |
|-------|--------|
| WASD / Arrows | Move |
| Space | Melee attack |
| Shift | Dash |
| E | Interact / examine |
| P | Pause |
| I | Inventory |
| K | Save game |
| L | Load game |
| Touch buttons | Same on mobile |

### Goal

1. Start in **Mossbound Ruins**
2. Collect local relics, fight enemies
3. Defeat the **Guardian** → gate opens, ability unlocks, next realm unlocks
4. Proceed through all seven realms
5. Collect all **8 relics** and finish at the **World Heart**

## Project layout

```
Marblebound-demo/
  README.md
  LICENSE
  docs/
    MATERIAL_PIPELINE.md
    DEMO_SCOPE.md
  game/marblebound/
    index.html
    style.css
    game.js          # self-contained demonstration
    assets/          # reserved for material textures
```

## Material note

The original MARBLES-MATH / procedural-material generator remains authoritative. This demo uses deterministic **fallback color palettes** per realm so it runs offline without generated PNGs. See `docs/MATERIAL_PIPELINE.md`.

## Provenance

Seeded from the public Marble-bound demo structure. Expanded for demonstration purposes only.

## Tests

Run the deterministic game-state and persistence tests with Node.js:

```bash
node --test tests/game-state.test.cjs
```

These tests cover campaign state restoration and save validation. They do not replace a full browser playthrough; browser end-to-end validation remains a separate release gate.


## Native C++ campaign

The repository also contains the native C++ campaign implementation under `native/`, alongside the browser build under `game/marblebound/`. The native source includes the seven-realm campaign, eight relics, guardian progression, validated MBND3 save/load, terminal runner, and CPU-rendered PPM export.

The native implementation uses the ECS, physics, and sprite modules from `ljrseals-dev/game-engine-docs`, pinned by the native CI workflow. See [native/README.md](native/README.md) for the reproducible build procedure and runtime limitations. The native runner is terminal-driven; a desktop window/GPU presentation backend and a full interactive campaign playthrough remain release gates.


## Native engine dependency

The native campaign depends on the Engine Workspace modules. That dependency is pinned as a Git submodule at vendor/game-engine-docs. Clone the repository recursively:

```bash
git clone --recurse-submodules https://github.com/ljrseals-dev/Marble-bound.git
cd Marble-bound
git submodule status --recursive
```

See [docs/ENGINE_DEPENDENCY_MAP.md](docs/ENGINE_DEPENDENCY_MAP.md) for the exact include/CMake dependency map and [docs/WORK_ORDER_COMPLETED_GAME.md](docs/WORK_ORDER_COMPLETED_GAME.md) for the staged full-game implementation and release acceptance contract.

The current product is still a demonstration: the browser edition is a simplified campaign and the native edition is terminal/CPU-PPM. The complete graphical game, unique realm content, full asset pipeline, audio, full playthrough evidence, and release packaging remain work-order stages—not completed features.
