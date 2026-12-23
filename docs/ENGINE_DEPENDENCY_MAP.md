# MARBLEBOUND engine dependency map

Game repository: ljrseals-dev/Marble-bound  
Engine repository: ljrseals-dev/game-engine-docs  
Pinned engine commit: 8c80bc7e9c814d16d0472199ad10bb3d7d7fb184  
Integration: Git submodule at vendor/game-engine-docs.

## Why this dependency exists

The native game is not standalone. It directly includes engine headers and links engine CMake targets. The previous workflow fetched the engine as a separate checkout at build time. That made CI possible, but did not make the dependency visible in the game's own checkout.

This change records the engine as an explicit submodule. Clone with --recurse-submodules, or run git submodule update --init --recursive, before native builds.

## Direct source dependencies

| MARBLEBOUND use | Engine Workspace path | Build target |
|---|---|---|
| engine/ecs/registry.hpp | engine-ecs/include/engine/ecs/registry.hpp | engine-ecs |
| engine/physics/physics.hpp | engine-physics/include/engine/physics/physics.hpp | engine-physics |
| engine/sprites/sprite.hpp | engine-sprites/include/engine/sprites/sprite.hpp | engine-sprites |
| Compile settings | cmake/EngineOptions.cmake | engine_options |
| Warnings and sanitizers | cmake/CompilerWarnings.cmake, cmake/Sanitizers.cmake | CMake helpers |
| Shared base utilities | engine-core/ | engine-core |

The ECS registry has a transitive dependency on ECS entity definitions. Physics and sprite modules also have transitive includes and implementation files. The complete pinned engine checkout is retained rather than guessing at a smaller file-copy closure.

## Full workspace files required by the current integration

The native workflow configures the Engine Workspace root, not a miniature CMake project. That root references:
- CMakeLists.txt and CMakePresets.json
- cmake/CompilerWarnings.cmake, cmake/EngineOptions.cmake, cmake/Sanitizers.cmake
- engine-core, engine-ecs, engine-rhi, engine-renderer, engine-physics, engine-assets, engine-editor, engine-sprites
- games/marblebound/CMakeLists.txt
- samples/CMakeLists.txt
- tests/CMakeLists.txt and engine test sources

Game-owned versions of the five MARBLEBOUND source/build files are overlaid into matching engine workspace locations during build. The source of truth for those five files remains this repository's native/ directory.

## Pin/update policy

1. Never use a floating engine branch or tag.
2. Engine updates are separate reviewed changes.
3. Record old/new engine SHAs and the reason for the update.
4. Run native Debug, Release, ASan, and UBSan gates after updates.
5. Re-audit includes, CMake targets, compile options, and license compatibility.
6. Do not copy engine files into native/ as unmanaged snapshots. The submodule is the dependency boundary.

## Developer setup

git clone --recurse-submodules https://github.com/ljrseals-dev/Marble-bound.git
cd Marble-bound
git submodule status --recursive

For an existing clone:
git submodule update --init --recursive

The submodule must resolve to the exact commit recorded by the parent repository. CI fails otherwise.
