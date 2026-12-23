# MARBLEBOUND native C++ campaign

This directory contains the native C++ implementation of the seven-realm MARBLEBOUND campaign. It is kept alongside the browser demonstration in `game/marblebound/`; neither implementation replaces the other.

## Included source

- `game.hpp` / `game.cpp`: campaign state, seven realms, eight relics, guardian encounters, combat, progression, validated MBND3 save/load, ECS/physics integration, and CPU sprite-frame export.
- `marblebound.cpp`: interactive terminal runner and PPM frame-export entry point.
- `test_marblebound.cpp`: deterministic movement, persistence, corrupt-save, and frame-export tests.
- `CMakeLists.txt`: native game library, runner, and test targets for the Engine Workspace build.

## Engine dependency and reproducible build

The native implementation uses the Engine Workspace ECS, physics, and sprite modules. The integration workflow pins that dependency to:

`ljrseals-dev/game-engine-docs@8c80bc7e9c814d16d0472199ad10bb3d7d7fb184`

The repository workflow checks out that exact engine revision, overlays these repository-owned native source files into the workspace's MARBLEBOUND target, then configures, builds, and runs CTest. This ensures the tested game source is the copy stored here.

To reproduce locally:

```bash
git clone https://github.com/ljrseals-dev/Marble-bound.git
git clone https://github.com/ljrseals-dev/game-engine-docs.git engine-workspace
git -C engine-workspace checkout 8c80bc7e9c814d16d0472199ad10bb3d7d7fb184
cp native/game.hpp engine-workspace/games/marblebound/game.hpp
cp native/game.cpp engine-workspace/games/marblebound/game.cpp
cp native/CMakeLists.txt engine-workspace/games/marblebound/CMakeLists.txt
cp native/marblebound.cpp engine-workspace/samples/marblebound.cpp
cp native/test_marblebound.cpp engine-workspace/tests/test_marblebound.cpp
cmake -S engine-workspace -B engine-workspace/build -DCMAKE_BUILD_TYPE=Debug
cmake --build engine-workspace/build --parallel
ctest --test-dir engine-workspace/build --output-on-failure
```

## Honest runtime scope

The native runner is keyboard/terminal driven and can export a CPU-rendered PPM frame. It is not yet a native desktop-window or GPU-presented game. The browser version remains the directly playable browser build. A real interactive full-campaign playthrough is still a separate acceptance gate.
