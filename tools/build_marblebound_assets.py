#!/usr/bin/env python3
"""Export deterministic MARBLES-MATH textures for the MARBLEBOUND demo.

Run from the procedural-material repository. The default output path targets
a sibling Maarble-bound checkout.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path

from marbles_math import FAMILIES, generate_family
from marbles_math.export import export_maps


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--out",
        default="../Maarble-bound/game/marblebound/assets/materials",
        help="output directory (default: sibling Maarble-bound checkout)",
    )
    parser.add_argument("--size", type=int, default=256)
    parser.add_argument("--seed", type=int, default=410)
    args = parser.parse_args()

    if args.size < 16:
        parser.error("--size must be >= 16")

    root = Path(args.out)
    root.mkdir(parents=True, exist_ok=True)
    manifest = {
        "generator": "marbles_math",
        "version": "0.4.0",
        "seed": args.seed,
        "size": args.size,
        "tileable": True,
        "families": {},
    }

    for index, name in enumerate(sorted(FAMILIES)):
        family_seed = args.seed + index * 101
        target = root / name
        target.mkdir(parents=True, exist_ok=True)
        maps = generate_family(
            name, size=args.size, seed=family_seed, tileable=True
        )
        paths = export_maps(maps, target, fmt="png")
        manifest["families"][name] = {
            "seed": family_seed,
            "maps": {
                path.stem: {
                    "file": path.name,
                    "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
                }
                for path in sorted(paths)
            },
        }
        print(f"PASS {name}: {len(paths)} maps -> {target}")

    output = root / "manifest.json"
    output.write_text(
        json.dumps(manifest, indent=2, sort_keys=True) + "\n",
        encoding="utf-8",
    )
    print(f"PASS manifest -> {output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
