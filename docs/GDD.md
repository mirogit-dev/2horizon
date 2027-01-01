# 2Horizon — Game Design Document

## Concept

A map RPG played from home. A fantasy world overlays the real street map.
The hero is virtual — no real-movement gameplay, no obligation to walk.
In the spirit of location games, without street dangers. Accessibility first.

## Spawn (first access)

- On first entry the player chooses where the hero is born on the map:
  (1) optional one-time use of the player's real position, (2) tap a point
  on the map / pick a city, or (3) start in Campos dos Goytacazes (default).
  Location is OPTIONAL and never blocks play; denial falls back to 2/3.
- Privacy: the exact real coordinates are NEVER stored or displayed. The
  spawn is snapped to a coarse ~500 m–1 km grid before saving, so a future
  shared world cannot reveal where the player lives. No continuous tracking;
  after spawn, movement is purely simulated (journey energy).
- This is the only use of real location in the game. Spawn can be re-chosen
  in settings (testing); with accounts it becomes part of the character.

Tagline: **Two worlds. One map.**

## Core loop

Explore (journey energy) → gather & fight → craft (idle timers) → build on
territory → claim special sites → ranking points → rivals dispute everything.

## Movement: journey energy

- Energy pool (prototype: 240), walking costs 1 per 10 m.
- Regenerates over time (idle), including while away (server timestamps).
- Cost is always shown before confirming a walk. No energy = clear message:
  how much is missing, when it regenerates, and the travel ration option (+60).
- Reach radius to interact: 70 m.

## Teleport (planned — not implemented yet)

- Future ability to relocate to other maps/areas: the player selects a
  destination on the map and the hero teleports there.
- Must have a cooldown and requirements, to be balanced later (candidates:
  journey-energy cost, arcane crystal, minimum level, building/site held).
- Until then, spawn choice at first access is how a player starts elsewhere.

## Expeditions (idle)

- Targets beyond 300 m can receive an expedition at half the energy cost.
- Hero travels over time (timer, cancellable); menu/crafting/building keep
  working; on arrival the action resolves automatically with a summary.

## World

- Real street map (OpenStreetMap), fantasy green/cream styling, streets readable.
- Nodes: wood, stone, herbs, iron, crystal — cooldown/respawn after gathering.
- Monsters guard points (only monsters have elements): Slime, Bat, Goblin,
  Flame Elemental, Wolf, Skeleton, Spider, Stone Golem, Dragon Whelp.
- Automatic battles with turn log; companion intervention; defeat leaves low HP
  with rest/potion recovery.
- Companions (NPC guild adventurers, weak-to-medium, practical worn gear,
  classes only — never elements): Brenna (Física), Mina (Renegada),
  Elowen (Abençoada). Missions and affinity.
- Classes: Básica, Mágica, Física, Abençoada, Renegada. Character level is
  global (max 100); there is no profession level.

## Building & territory

- Idle crafting: planks, bricks, ingots.
- Buildings on the map, visible to other players: base (indestructible),
  collection post, sawmill, mine, tower, sanctuary. Production of resources
  and points; HP, damage, repair, ruin.
- Special sites pre-exist and can be claimed: Old Guild, Moon Temple, Fortress,
  Ancient Portal. Holding one yields accelerated ranking points until taken.

## Ranking & seasons

- Points from territory, buildings and special sites; seasonal ranking for
  heroes and guilds; world event log (conquests, attacks, retakes).

## Accounts

- Username + password only. No email required.
- One character per account (enforced in the database).
- Delete character done properly (consequences screen, confirm with name +
  password, 7-day cancel grace, 30-day name reservation) so restarting never
  needs a second account. Delete account available (LGPD).
- Recovery: one-time recovery code shown at signup; optional recovery email
  in settings.

## UI principles

- Mobile-first, full-screen map, one screen one job, no dead buttons.
- Real values first (true damage, exact costs), formulas secondary.
- Names always shown in full, never truncated.
- pt-BR first, then English, then Español.
