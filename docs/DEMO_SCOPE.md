# Demonstration Scope

## Status: PLAYABLE DEMO — NOT FULL RELEASE

This build expands the original single-room Marble-bound demo into a multi-realm demonstration.

### Implemented in this zip

| System | Level |
|--------|--------|
| Realms (7 themed areas) | Simplified shared layout, distinct colors/names |
| Player controller | Move, attack, dash, HP, i-frames |
| Combat | Melee hit detection, knockback, cooldowns |
| Enemies | Melee + ranged, HP scales lightly with realm |
| Bosses | One per realm, HP + simple phase/ranged behavior |
| Relics | 8 definitions, placed in realms, collectible |
| Progression | Boss clear → ability + next realm unlock |
| Gates / transitions | Open after boss; walk into gate to advance |
| Save / load | localStorage, basic schema |
| UI | Title, pause, inventory, map, HUD, toast, end screens |
| Input | Keyboard + on-screen touch |
| Camera | Follow player, clamped to map |

### Explicitly out of scope for this zip

- Unique hand-crafted level geometry per realm
- Full environmental puzzles and hazards
- Polished boss telegraph choreography
- Inventory equipment slots and item use
- Procedural material texture loading (uses color fallbacks)
- Music / SFX
- Automated unit / e2e tests
- Performance measurement harness
- Independent falsification review evidence
- Release acceptance gates marked PASS

### Honest completion statement

A player can start a new game, travel through seven named realms, fight enemies and a boss in each, collect relics, unlock abilities, save/continue, and reach a victory screen after the final realm.  

This is a **demonstration of direction**, not the finished MARBLEBOUND product described in the master engineering prompt.
