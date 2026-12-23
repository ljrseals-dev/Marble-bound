# MASTER AUTONOMOUS ENGINEERING WORK ORDER

# MARBLEBOUND-COMPLETE-01 — COMPLETE GAME DELIVERY, ENGINE INTEGRATION, CAMPAIGN CONTENT, RENDERING, TESTING & RELEASE ACCEPTANCE

Primary repository: ljrseals-dev/Marble-bound  
Engine dependency: ljrseals-dev/game-engine-docs  
Pinned engine revision: 8c80bc7e9c814d16d0472199ad10bb3d7d7fb184  
Execution agent: Apple Cider Autonomous Engineering Agent (or explicitly authorized equivalent)  
Execution type: staged full implementation, dependency integration, gameplay expansion, renderer delivery, validation, packaging  
Target: a complete, independently buildable, installable and playable MARBLEBOUND game—not a demo-only source port.

---

## 0. Execution contract

1. Treat Marble-bound/main as the authoritative game baseline. Create a new branch for every execution campaign; never edit main directly.
2. The game repository is the product. game-engine-docs is a pinned engine dependency, not the location where game implementation belongs.
3. Preserve the existing browser game while the native runtime is completed. Do not silently delete or replace either implementation.
4. Initialize the pinned engine submodule before any native build. Never use a floating engine branch.
5. Inspect the full repository and dependency tree before editing. Produce a file-level implementation map and dependency closure report.
6. No fabricated assets, screenshots, playthroughs, performance numbers, CI results, or release claims.
7. Label work WRITTEN, NOT RUN; NOT RUN; BLOCKED; PASS; or FAIL with evidence.
8. Do not merge if any required check is red, missing, skipped without accepted reason, or tied to a different head SHA.
9. No force-push. No unrelated repository edits. Do not alter the pinned engine dependency without a separate dependency-update work order.
10. Keep a durable work log containing base SHA, branch, head SHA, touched paths, commands, exact outputs, CI run IDs, unresolved blockers, and reviewer decisions.
11. A passing compile is not a completed game. A passing unit test is not a complete campaign playthrough.
12. If Apple Cider is unavailable, report that work was not run by Apple Cider.

## 1. Product definition

Deliver MARBLEBOUND as a polished action-adventure campaign with seven connected realms, eight primary relics, distinct guardian encounters, progression abilities, environmental puzzles, persistent world state, responsive controls, coherent art/audio identity, and a real player-facing graphical runtime.

The native game must be independently buildable from this repository after a recursive clone. Game source, content, configuration, tests, and release workflow belong here. Engine modules are consumed from the pinned submodule at vendor/game-engine-docs.

The existing browser version remains a supported playable edition during development. Native and browser builds need explicit feature-parity expectations; intentional differences must be documented.

## 2. Work-order stages

### MB-COMPLETE-00 — Baseline inventory and falsifiable dependency audit

Tasks:
- Record current main SHA and relevant branches/PRs.
- Inventory tracked files and all game entry points.
- Initialize the engine submodule and verify its exact commit.
- Trace every direct/transitive include from native/game.hpp and native/game.cpp.
- Trace every CMake target, alias, helper, compile definition, asset path, and generated file used by the native game.
- Verify engine submodule license and record notices.
- Produce a machine-readable dependency manifest and human-readable dependency map.
- Identify all places where game files are overlaid into the engine workspace.

Acceptance:
- Clean recursive clone succeeds.
- Submodule status equals the pinned SHA.
- Dependency scan finds no unresolved engine includes, CMake targets, scripts, or asset paths.
- A clean CI runner configures the exact pinned workspace without another checkout.
- Every unresolved dependency is a blocker, not a hidden warning.

### MB-COMPLETE-01 — Reproducible native build and integration

Tasks:
- Keep game-owned native source under native/.
- Provide one documented configure/build/test entry point from repository root.
- Build against the pinned engine submodule.
- Remove fragile implicit overlays where practical; if overlay remains, automate it in a checked-in script and validate source hashes.
- Add Debug, Release, ASan, and UBSan build/test jobs.
- Ensure Release tests keep assertions active or use checks unaffected by NDEBUG.
- Add deterministic smoke tests for executable startup, save/load, corrupt-save rejection, and PPM output.
- Produce a build manifest with compiler, CMake version, engine SHA, game SHA, options, and test result.

Acceptance:
- Fresh recursive clone builds without manual copying.
- Required targets compile with strict warnings.
- CTest passes in Debug and Release.
- ASan/UBSan tests pass.
- Native executable starts and exports a valid PPM image.
- CI tests the exact PR head SHA.

### MB-COMPLETE-02 — Campaign systems and world design

Tasks:
- Retain seven realms and eight relics.
- Replace repeated/template-only layouts with seven authored, navigable realm maps.
- Add world graph, entrances/exits, checkpoints, secrets, and route validation.
- Design realm-specific mechanics, hazards, puzzles, collectibles, and environmental storytelling.
- Ensure relics and required switches are reachable; ensure exits cannot soft-lock progression.
- Implement explicit campaign-state transitions and deterministic reset/retry behavior.
- Implement meaningful enemy archetypes, telegraphed attacks, boss phases, vulnerability windows, and recovery states.
- Add progression abilities useful in combat and traversal.
- Add difficulty tuning and player feedback.

Acceptance:
- Every realm has unique authored content and a realm-specific mechanic.
- Mandatory objectives are reachable under automated map validation.
- Every guardian has deterministic state tests and documented telegraph/response behavior.
- A scripted campaign test reaches the ending without cheats or debug mutation.

### MB-COMPLETE-03 — Native graphical runtime and input

Tasks:
- Deliver a real native application window and presentation backend; terminal rendering and PPM export remain diagnostics only.
- Integrate engine renderer/RHI or a documented supported presentation backend.
- Implement frame timing, resize, focus/lost-focus, fullscreen/windowed mode, frame pacing, and clean shutdown.
- Implement keyboard, mouse, controller/gamepad, and remappable bindings.
- Add pause, settings, inventory, map, objective, dialogue, save/load, victory, and defeat interfaces.
- Add scalable UI, readable text, input prompts, and accessibility options.
- Separate simulation from presentation.

Acceptance:
- Native game launches into a graphical window on declared desktop platforms.
- Input works across keyboard and at least one controller class.
- Resize, focus, pause/resume, and quit are tested.
- No GPU claim unless the backend/device path is exercised.
- Screenshots/video are artifacts of a real graphical test, not mockups.

### MB-COMPLETE-04 — Materials, procedural content, and asset pipeline

Tasks:
- Integrate ljrseals-dev/procedural-material through a pinned, reviewed interface or generated asset import; do not invent APIs.
- Define material IDs/schema/version, color space, dimensions, mip policy, compression, and fallbacks.
- Produce realm-specific albedo, normal, roughness/metallic, emissive, and mask textures where supported.
- Validate dimensions, channels, finite values, color-space correctness, and memory bounds.
- Add asset manifests, hashes, provenance, and license records.
- Add deterministic offline asset builds and cache invalidation.
- Preserve safe fallback materials.

Acceptance:
- Shipped materials have provenance and validation reports.
- Every referenced asset resolves in packaged builds.
- No untrusted model, shader, script, or binary executes during import.
- Material failures are visible and recoverable.
- CI validates manifests and representative renderer output.

### MB-COMPLETE-05 — Audio and feedback

Tasks:
- Implement audio mixing, music state, ambience, combat/UI effects, spatialization where supported, and volume controls.
- Establish licensed/original asset provenance.
- Add audio device loss/recovery and mute controls.
- Synchronize critical cues with gameplay events.

Acceptance:
- All audio assets have provenance and license status.
- Audio can be disabled without breaking gameplay.
- Device loss does not crash or soft-lock the game.

### MB-COMPLETE-06 — Save system and campaign integrity

Tasks:
- Version the save schema and document migrations.
- Persist campaign progress, relics, abilities, defeated guardians, puzzle state, options, checkpoints, and completion state.
- Write atomically where supported; preserve last valid save on interrupted writes.
- Validate loaded values and reject malformed, impossible, future, or incompatible states without corrupting active campaign.
- Add multiple save slots and clear new-game/continue semantics.
- Never infer progress from timestamps or scores.

Acceptance:
- Round-trip tests cover every persisted field.
- Corrupt/truncated saves are rejected safely.
- Migration tests cover supported prior schemas.
- Partial-write simulation preserves a valid old or new save.
- Completed-campaign restore returns to the correct ending state.

### MB-COMPLETE-07 — QA, balance, and full-playthrough evidence

Tasks:
- Expand unit/integration tests for movement, collision, AI, boss phases, puzzles, relics, unlocks, checkpoints, saves, and game-over states.
- Add browser automation for browser edition and graphical automation/manual protocol for native builds.
- Run a full seven-realm playthrough from a clean save.
- Test keyboard/controller, resize, pause/resume, restart, save/load, and invalid-data recovery.
- Profile startup, frame time, memory, asset load time, and saves on named hardware.
- Fuzz save parsing and content/asset validation.
- Conduct independent falsification review: attempt progression bypass, soft-lock, state corruption, and resource leak.

Acceptance:
- Full campaign reaches true ending from a clean profile.
- All eight relics are collected and accounted for.
- All seven guardians are defeated through normal gameplay.
- Save, quit, relaunch, and continue preserve exact campaign.
- No unresolved critical/high gameplay or security defect.
- Performance claims include hardware, build, command, and raw output.
- Manual tests record operator/date/build SHA/evidence; unrun tests are NOT RUN.

### MB-COMPLETE-08 — Packaging, distribution, and release

Tasks:
- Define supported OS/CPU targets and minimum requirements.
- Produce versioned native packages and browser distribution.
- Include license notices, credits, asset manifest, engine pin, build manifest, and release notes.
- Test install, launch, update, uninstall, save preservation, and clean-machine startup.
- Add reproducible release builds and artifact checksums.
- Publish only after release gate is green.

Acceptance:
- Clean-machine install and launch passes on each declared target.
- Packages include required runtime assets and notices.
- SHA-256 values are published.
- Release notes separate verified features from known limitations.
- No release-ready claim before all required gates pass.

## 3. Target repository layout

Marble-bound/
  .github/workflows/
    game-tests.yml
    native-marblebound.yml
    completed-game.yml
    release-acceptance.yml
  .gitmodules
  vendor/game-engine-docs/          [pinned submodule]
  native/                            [game-owned C++ source]
  game/marblebound/                  [browser edition]
  assets/materials, audio, ui/
  content/realms, enemies, bosses, puzzles, items/
  config/
  scripts/
  tests/native, browser, integration, fixtures/
  docs/ENGINE_DEPENDENCY_MAP.md
  docs/WORK_ORDER_COMPLETED_GAME.md
  docs/ACCEPTANCE_MATRIX.md
  docs/RELEASE_STATUS.md

Do not create empty placeholder directories as evidence. Add directories when their first real asset/source is delivered.

## 4. Branch and workflow protocol

- Branch prefix: feat/marblebound-<stage>-<scope>.
- One PR per coherent stage; do not bundle content, renderer, dependency, and release work into an opaque PR.
- Every work order lists target files, dependencies, commands, acceptance tests, rollback, and evidence outputs.
- CI runs on PRs and pushes to main. Release acceptance is manually dispatched and bound to an exact SHA.
- Record CI run IDs and exact head SHA.
- No merge with red or missing required CI.

## 5. Definition of done

MARBLEBOUND is complete only when MB-COMPLETE-00 through MB-COMPLETE-08 pass, the native graphical application and browser edition meet their declared feature sets, the full seven-realm playthrough is evidenced, clean-clone builds are reproducible, required CI is green on the exact release candidate, and package/install acceptance is complete.

Current truthful baseline: the repository contains a simplified browser campaign and a terminal/CPU-PPM native campaign. It is not yet the complete graphical game described here. This work order is an execution contract, not a completion certificate.
