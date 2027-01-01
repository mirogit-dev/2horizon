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
- Strategic layer (the Director, 2027-01-01): because POI spawns are fixed known
  places (below), teleport becomes strategic repositioning between known
  spawn spots — jump near the church for crystal before it respawns, or
  near the cemetery when the skeleton is due — not just fast travel.
- Until then, spawn choice at first access is how a player starts elsewhere.

## Monsters: rarity, kind, death and spawn time

- Every monster has a species, a kind (**Monstro** or **Semi-humano** —
  goblin and skeleton are semi-human) and a rarity: **Comum, Incomum,
  Raro, Épico, Chefe** (site guardians are Chefe, one-time claims).
- Spawn (respawn) time scales with rarity: Comum 60 s, Incomum 2 min,
  Raro 4 min, Épico 8 min. The card always states rarity, kind and spawn
  time in real values.
- A defeated monster stays on the map as a dead marker (greyed art, skull
  badge, empty HP bar). Tapping it shows species/kind/rarity and the exact
  respawn countdown; it cannot be farmed before another one appears.
- Current assignments: slime/bat Comum; goblin/wolf Incomum;
  skeleton/spider Raro; flame elemental/stone golem Épico.

## POI spawns and services: fixed places on the real map

- Real map elements anchor game points (the Director, 2027-01-01): the category
  of a real place decides what happens there, always at that same spot,
  so attentive players learn strategic places (and future teleport gains
  meaning between them). The Director's direction: use map points (school,
  hospital, church...) a lot and make it really good — POIs are a core
  system, not decoration.
- Source: OpenStreetMap POIs via the Overpass API, queried around the
  rounded spawn center (~1 km grid; only that rounded center leaves the
  device), radius ~1,200 m, capped at ~18 nodes (max 3 per category,
  90 m spacing), deterministic selection by OSM id, cached on-device per
  spawn area (cache version bumped when categories change so existing
  players re-fetch). Offline/Overpass failure: the fixed world stays
  fully playable. POI nodes show the real place name and obey the same
  distance/energy/expedition rules as fixed nodes.
- **Spawn layer:** bar/restaurant/café → travel ration or goblin
  (semi-human); bakery/grocery → travel ration; church/temple → arcane
  crystal; pharmacy → herbs; park/square → herbs or wood;
  workshop/smithy → iron; cemetery → skeleton.
- **Services layer** (2027-01-01): a place can also be a service with a
  real cost, effect and per-point cooldown shown on the card before
  confirming — hospital/clinic heal to full (25 gold, 20 min);
  school/university train +25 XP (20 energy, 30 min); library/museum
  study +20 XP (10 energy, 1 h); police station patrol +35 gold/+15 XP
  (30 energy, 1 h); stadium/gym heavy training +40 XP (40 energy, 1 h);
  hotel/hostel rest to full energy (50 gold, 4 h); market/mall buy a
  travel ration (20 gold, no cooldown); workshop forge an ingot
  (2 iron + 10 gold, +4 XP, no cooldown) on the same node as its iron
  spawn. School stopped spawning crystal (training instead); big
  markets stopped spawning rations (selling instead). The point is a
  daily routine — patrol pays for the hotel, school and gym become XP.
- **Safety/privacy:** everything is simulated from home; the game never
  asks the player to go to the real place (especially school/hospital).
  Only the rounded center is queried; exact position never leaves the
  device.
- **Future layers** (discussed, not implemented): events by schedule
  (market fair days, stronger church blessing on Sunday, goblin at the
  bar at night), collection album of visited places, reputation/affinity
  per category, guilds disputing city points.

## On-screen list

- A small discreet list button shows, grouped by category (Monstros,
  Recursos, Serviços, Locais especiais), everything inside the current map viewport,
  sorted by distance, with rarity/status (dead countdown, recovering,
  owned). Tapping a row focuses the map on that node and opens its card.

## Expeditions (idle)

- Targets beyond 300 m can receive an expedition at half the energy cost.
- Hero travels over time (timer, cancellable); menu/crafting/building keep
  working; on arrival the action resolves automatically with a summary.

## World

- Real street map (OpenStreetMap data) rendered as **vector tiles by
  MapLibre GL JS from OpenFreeMap** (free, no API key, no view limits,
  commercial use allowed), with our own **2Horizon Night** style
  (`public/jogo/map-style.json`): deep indigo, gold-tinted major roads,
  building silhouettes, no basemap POIs (game spawns are the map's
  information), street-name labels only at zoom 16+. The map is the
  heart of the game (the Director, 2027-01-01) and gets that level of
  care: identity, phone legibility, game points first, zoom designed
  for play, light on modest phones, no key/quota/license dependency.
  Attribution stays visible on the map (OpenFreeMap © OpenMapTiles ·
  Data © OpenStreetMap contributors). Chosen over Esri raster
  (generalized, maxZoom 16, licensing gray) and CARTO/Stadia (keys,
  quotas).
- Nodes: wood, stone, herbs, iron, crystal — cooldown/respawn after gathering.
- Monsters guard points (only monsters have elements): Slime, Bat, Goblin,
  Flame Elemental, Wolf, Skeleton, Spider, Stone Golem, Dragon Whelp.
  Rarity/kind/death/spawn-time and POI-anchored spawns: see sections below.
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

## Wiki (in-game guides)

- The menu has a **Wiki**: short guides grouped by category (getting
  started, exploring, battles, territory, account/future, tips/FAQ) with
  text search, written to answer doubts without leaving the game. Not
  deep — concise, real values, future features marked "em breve", never
  presented as available.
- **Standing rule (the Director, 2027-01-01): every gameplay change updates the
  Wiki in the same change.** If a number, rule or system changes and the
  Wiki would become wrong or incomplete, fixing the Wiki is part of that
  change, not a follow-up.


## Nations and territory conquest (2027-01-01)

- One nation per real continent: **Tawara** (América), **Eldana**
  (Europa), **Hikaria** (Ásia), **Zahara** (África), **Pelagia**
  (Oceania); **Glacien** (Antártida) is sealed for a future event.
  Levels 1-2 are learning; the player chooses a nation at **level 3**.
  Nation bonuses are lateral, never raw power.
- Competitive map control inspired by Ingress: important real places
  and special sites are **marcos** owned by nations; players dominate
  marcos, collect keys, link marcos and close triangular **fields**
  claimed for their nation, painted on the map. Marcos decay without
  care. **No seasons** — the world is continuous and ranking is live.
- Exploration is rewarded: points are discovered by exploring (from
  ~500 m), first visits pay a discovery bonus, remote places matter.
  Not everything spawns around the player.

- Buildings stay where they are built, are visible to every player on
  the map, and can be destroyed by other players (Director's rule,
  2027-01-01). Each has its own HP and can be repaired; rival
  buildings can be attacked up close for loot. Simulated rivals attack
  player buildings until the shared world (D1) makes it real players.
