# MARBLEBOUND playable demonstration status

**Scope:** Seven-realm browser demonstration. This is not the finished commercial game.

## Implemented in the current campaign baseline

- Seven named connected realms with boss encounters.
- Eight primary relic definitions distributed across the realms.
- Player movement, melee attacks, dash, health, and damage invulnerability.
- Melee and ranged enemies.
- Realm boss progression, ability unlocks, and exit gates.
- Inventory and world-map panels.
- Keyboard and touch controls.
- Canvas 2D rendering with camera follow and deterministic realm layouts.
- Browser-local save/continue.

## Persistence hardening in this change

- Save schema version 2 stores exact relic IDs rather than inferring collection from a numeric score.
- Re-entered realms hide relics already collected.
- Inventory reports collection by relic ID.
- Save validation rejects duplicate/future relic IDs, invalid realm progression, unsupported versions, invalid health, and out-of-bounds positions.
- Autosave occurs after relic collection, nonlethal damage, boss defeat, and realm transitions.
- Manual save/load shortcuts: K / L.
- Victory requires all eight relics and completion of the World Heart Guardian encounter.

Version 1 saves are not migrated by this change. They are rejected as unsupported rather than guessed into an incorrect relic history.

## Tests

Run:

```bash
node --check game/marblebound/game.js
node --test tests/game-state.test.cjs
```

The Node tests exercise campaign state and persistence using a deterministic DOM/canvas stub. They are not a substitute for browser end-to-end playtesting.

## Known gaps before release

- Unique hand-authored maps and environmental puzzles.
- Fully telegraphed boss choreography and richer AI.
- Full equipment slots, item use, and deeper quest progression.
- Generated material atlases and runtime material texture loading.
- Audio, music, and material-aware footsteps.
- Browser automation through a real browser and a full seven-realm completion playthrough.
- Performance profiling on desktop and mobile hardware.
- Independent falsification review.

## Acceptance status

Do not mark the game release-ready until a real browser playthrough completes all seven realms, collects all eight relics, defeats the final boss, reaches the ending, saves, reloads, and confirms the completed campaign.
