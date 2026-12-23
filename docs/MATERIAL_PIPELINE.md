# MARBLES-MATH material pipeline

## Authoritative generator

The authoritative generator is [ljrseals-dev/procedural-material](https://github.com/ljrseals-dev/procedural-material). This game repository intentionally does not vendor or fork its procedural implementation.

The demo source was introduced in [procedural-material PR #2](https://github.com/ljrseals-dev/procedural-material/pull/2), source head `eacce8ded55f27f616b9bef92fc3e9806fababce`.

## Build the material assets

Clone both repositories as sibling directories:

```text
workspace/
  procedural-material/
  Maarble-bound/
```

From `procedural-material/`:

```bash
python -m pip install -e .
python tools/build_marblebound_assets.py --size 256 --seed 410 --out ../Maarble-bound/game/marblebound/assets/materials
```

The exporter is intentionally run in the generator repository so it imports the actual `marbles_math` package. The output path points into this game repository. Keep generated outputs reproducible by recording the seed and generator revision.

## Runtime contract

The browser demo loads `game/marblebound/assets/materials/<family>/albedo.png`. Missing images trigger fallback palette rendering; they do not prevent the game from starting.

The expected family names are stone, wood, metal, ceramic, leather, fabric, snow and moss. The current runtime consumes albedo only. Additional maps may be retained for future lighting and engine adapters but are not interpreted by this Canvas 2D renderer.

## Integrity

The source export tool writes a JSON manifest with per-map SHA-256 values. Verify generated files against that manifest before treating them as accepted release assets. The asset-generation command has not yet been executed as part of this repository seed.
