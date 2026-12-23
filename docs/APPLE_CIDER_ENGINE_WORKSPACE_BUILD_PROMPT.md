# APPLE CIDER EXECUTION PROMPT — MARBLEBOUND ENGINE WORKSPACE BUILD

**Work order:** `MARBLEBOUND-AC-ENGINE-01`  
**Product repository:** `ljrseals-dev/Marble-bound`  
**Engine workspace:** `ljrseals-dev/game-engine-docs`  
**Engine revision:** `8c80bc7e9c814d16d0472199ad10bb3d7d7fb184`  
**Execution agent:** Apple Cider conductor with Research, Builder, Critic, and independent falsification / blind-replay reviewers  
**Execution mode:** `--execute` only after the workspace and model runner are configured  
**Target branch:** `feat/marblebound-apple-cider-engine-workspace-build`  
**Base:** `main`  
**Main is immutable during this work order.**

---

## 1. User's requirement

The game repository must have access to and actually build against the **complete Engine Workspace**, not merely contain a dependency note, a list of headers, or an uninitialized submodule pointer.

The complete engine workspace is the repository `ljrseals-dev/game-engine-docs` at the exact pinned revision above. Initialize the existing `vendor/game-engine-docs` submodule recursively and verify that it contains the complete tracked workspace: root CMake project and presets, all eight engine modules, public headers, tests, samples, documentation, build scripts, and agent instructions.

Do not replace the submodule with a partial hand-copied set of headers. Do not silently float to engine `main`. Do not modify `game-engine-docs` in this work order. If the pinned revision is missing a required engine capability, report it as a separate engine dependency blocker and propose a separate, reviewed engine PR.

A recursive clone of Marble-bound must be sufficient to obtain the complete pinned workspace.

## 2. Required reading before edits

Read and preserve the contracts in the following engine files before touching integration code:

- `vendor/game-engine-docs/AGENTS.md`
- `vendor/game-engine-docs/llms.txt`
- `vendor/game-engine-docs/docs/ARCHITECTURE.md`
- `vendor/game-engine-docs/docs/HEURISTICS.md`
- `vendor/game-engine-docs/docs/IMPLEMENTATION_STATUS.md`
- `vendor/game-engine-docs/CMakeLists.txt`
- `vendor/game-engine-docs/CMakePresets.json`
- `vendor/game-engine-docs/README.md`
- The public headers and tests for every module used by MARBLEBOUND.

Engine invariants to preserve:

- C++20 engine workspace; game-owned C++ must follow its declared language standard and target contract.
- Right-handed, Y-up coordinates; column-major matrices; depth range [0, 1].
- No telemetry, analytics SDKs, runtime network dependencies, or required online services.
- No stubs, placeholder functions, or TODO implementations.
- Strict compiler warnings; no unapproved heavy dependencies.
- The current RHI is the deterministic Null backend. It is not GPU execution or visible presentation.
- The renderer submits headlessly. Do not claim a visible window or GPU rendering from a headless test.
- Asset serialization is not a glTF/OBJ importer; editor state is not a graphical editor.
- Tests and implementation status are evidence, not aspirational documentation.

## 3. Repository inventory and workspace proof

Before editing:

1. Record the exact starting `main` SHA, current PR #5 merge commit, branch name, and working-tree status.
2. Confirm `.gitmodules` URL and submodule path.
3. Run `git submodule update --init --recursive`.
4. Record `git submodule status --recursive`; it must resolve to the pinned SHA exactly.
5. Produce a tracked-file inventory of `vendor/game-engine-docs` and compare its root structure with the upstream pinned commit.
6. Verify the workspace contains the eight compiled modules:
   - `engine-core`
   - `engine-ecs`
   - `engine-rhi`
   - `engine-renderer`
   - `engine-physics`
   - `engine-assets`
   - `engine-editor`
   - `engine-sprites`
7. Trace every include, CMake target, compile definition, helper script, asset path, and generated output consumed by the native game.
8. Create a machine-readable dependency/build manifest containing engine SHA, game SHA, compiler, CMake, options, and exact build/test outcomes.

If the submodule does not materialize the complete tracked workspace, stop and report the exact missing paths. Do not manufacture an inventory or claim completeness.

## 4. Build the complete engine workspace first

From the initialized engine workspace, run the documented supported build sequence:

```bash
cmake --preset debug
cmake --build --preset debug --parallel
ctest --preset debug
cmake --preset release
cmake --build --preset release --parallel
ctest --preset release
```

Also run the documented Debug ASan/UBSan preset and tests when the host compiler supports them. Record exact commands and exit codes. Do not weaken tests or disable warnings to get a green build.

If a preset or command is unavailable, capture the exact error and report it as BLOCKED or NOT RUN. Do not substitute an unverified command and report the documented gate as passed.

## 5. Integrate and build MARBLEBOUND

- Preserve `game/marblebound/` browser edition and all current game behavior.
- Preserve game-owned native source under `native/`.
- Make the root-level build path initialize and use the complete pinned workspace reproducibly.
- Remove fragile source overlays where practical. If an overlay remains necessary, implement a checked-in script that validates source hashes and fails on missing or unexpected files.
- Build the native MARBLEBOUND target against the complete pinned engine workspace.
- Run all engine tests and game tests.
- Exercise startup, save/load, invalid-save rejection, and CPU PPM export with deterministic checks.
- Validate PPM dimensions, header, and payload size; do not merely check that a file exists.
- Produce a build manifest and attach logs/artifacts to the PR.

Do not describe terminal/PPM output as a graphical desktop game.

## 6. Full graphical game: capability gate, not a false claim

The current engine README says there is no native window creation or GPU backend; only the Null RHI is implemented. Therefore:

1. Determine whether the pinned workspace can support a real native window/presentation path without changing the engine repository.
2. If it cannot, do not fake a graphical runtime with terminal output, PPM screenshots, mockups, or a browser canvas.
3. Write a precise capability gap report identifying the required platform/window layer, presentation backend, input path, renderer changes, and platform dependencies.
4. If a real backend can be implemented entirely in Marble-bound with a justified, licensed, offline-capable dependency, propose it as a separate stage and include build/test evidence.
5. If the engine itself needs changes, stop at a clean integration boundary and open a separate proposed engine work order; do not edit the pinned engine submodule or upstream repository here.

The seven realms, authored levels, puzzles, boss behavior, material pipeline, audio, saves, packaging, and full playthrough remain separate acceptance gates. Implement only what the available evidence and work-order scope permit; never mark them complete by assertion.

## 7. Apple Cider orchestration protocol

Use Apple Cider as the actual conductor; do not treat this file or a GitHub Actions workflow as proof that Apple Cider executed.

- Research specialist: inspect repository and engine contracts; return file-level findings and source references.
- Builder specialist: implement in an isolated Git worktree; no direct writes to `main`.
- Critic specialist: inspect the exact Builder worktree/patch read-only; check integration and test quality.
- Review falsifier: actively attempt to disprove the claimed workspace completeness and build success.
- Blind replay reviewer: independently repeat the documented build/test path from a clean recursive checkout.
- Only authorized review roles may mark Apple Cider work orders VERIFIED.
- Both independent falsification gates must PASS before verification.
- Evidence is append-only and content-addressed (SHA-256).
- Do not auto-apply an unreviewed Builder patch, force-push, or merge.
- Require explicit user authorization before any scope expansion beyond this work order.

Apple Cider's local runner is not an OS security boundary. Run it in a disposable container/VM with a clean workspace. Never expose API keys to child commands.

## 8. Required outputs

Commit these real artifacts in the work branch:

- `docs/ENGINE_WORKSPACE_INTEGRATION_REPORT.md`
- `docs/ENGINE_DEPENDENCY_MAP.md` (updated from actual traced dependencies)
- `docs/ACCEPTANCE_MATRIX.md`
- `build/BUILD_MANIFEST.json` or a generated CI artifact (do not commit machine-specific build products)
- reproducible build scripts/workflows as required
- tests for every new behavior
- work log with base/head SHA, branch, changed paths, commands, exact outputs, CI run IDs, blockers, and review decisions

The integration report must distinguish:

- `PASS`: executed and evidenced
- `WRITTEN, NOT RUN`: code or documentation exists but was not executed
- `NOT RUN`: no execution evidence
- `BLOCKED`: a concrete dependency or environment prevents execution
- `FAIL`: an executed gate failed

## 9. Pull request and merge gate

Open or update one coherent PR targeting `main`. The PR must state:

- exact base and head SHA;
- exact engine submodule SHA;
- complete workspace inventory result;
- exact build/test commands and outcomes;
- CI run IDs tied to the exact PR head SHA;
- Apple Cider trace/evidence references;
- Critic, falsifier, and blind-replay outcomes;
- all remaining limitations.

Do not merge. Do not force-push. Do not claim the complete game is finished unless every required campaign, graphical runtime, asset/audio, playthrough, packaging, and release acceptance gate has independently passed.

## 10. Completion response

Return a concise evidence report with the branch, PR, base/head SHA, exact engine pin, workspace inventory result, commands actually run, test output/CI run IDs, Apple Cider execution status, reviewer gate outcomes, and blockers. If Apple Cider could not be launched, explicitly say **APPLE CIDER NOT RUN** and identify the missing execution capability; never imply that GitHub connector edits are an Apple Cider run.
