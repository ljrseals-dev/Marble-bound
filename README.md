# MARBLEBOUND — Realms of Matter

A browser-playable 2D action-adventure demo driven by the eight procedural material families from **MARBLES-MATH**.

**Live entry point:** open this repository's GitHub Pages URL after Pages is enabled, or serve the repository locally as described below.

## Source and provenance

This demo is seeded from the MARBLEBOUND implementation proposed in:

- Source repository: [ljrseals-dev/procedural-material](https://github.com/ljrseals-dev/procedural-material)
- Source PR: [#2 — Add MARBLEBOUND 2D procedural-material game simulation](https://github.com/ljrseals-dev/procedural-material/pull/2)
- Source commit: `eacce8ded55f27f616b9bef92fc3e9806fababce`

The source PR remains independent; this repository contains a demo copy and its own asset build entry point. The material generator remains authoritative in `procedural-material`; this repository does not duplicate its implementation.

## Play locally

From the repository root:

```bash
python -m http.server 8000
```

Open [http://localhost:8000/](http://localhost:8000/).

To use generated textures, clone `ljrseals-dev/procedural-material` alongside this repository and run the material export command in that project. See [the material pipeline guide](docs/MATERIAL_PIPELINE.md). Without generated files, the game runs with deterministic fallback palettes.

## Controls

- **WASD / arrow keys:** move
- **Space:** melee strike
- **E:** interact with the World Heart
- **P / Pause:** pause
- **K:** save journey to browser storage
- **L:** restore saved journey
- Touch controls appear on narrow screens.

## Included demo systems

- Canvas-based top-down world with camera tracking.
- Eight named material families and generated-albedo loading.
- Deterministic terrain layout and fallback palette.
- Player movement, collision, enemy pursuit, melee strikes and health.
- Eight relic pickups and a World Heart end objective.
- HUD, pause, restart, touch controls and responsive layout.

## Scope

This is a playable browser demo, not the Unrealistic Engine C++ integration described in the broader MARBLEBOUND engine roadmap. The current renderer uses albedo maps as repeating surface patterns; companion normal, roughness, height and AO maps are not yet used for physically based lighting. A versioned browser-local save/load foundation is now included on the campaign development branch. The full campaign, audio system, Unrealistic Engine integration, and browser acceptance run are not yet complete or claimed.

## Validation status

The initial repository seed has not yet been browser-playtested here. Build/export and browser tests must be run and recorded before describing this demo as validated.
