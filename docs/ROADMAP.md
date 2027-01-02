# 2Horizon — Roadmap

- [x] **v0.1** — Prototype: real map, gather, monsters, companions, special
  sites, simulated rivals, full menu. (Real GPS tested, then removed.)
- [x] **v0.2** — No GPS: journey energy, travel rations, idle expeditions.
  Approved by the Director on 2026-12-31.
- [x] **Public guest build** (2027-01-01) — landing page at
  https://2horizon.pages.dev/ leading to the playable prototype at `/jogo/`
  (guest play, local save, real map, simulated movement). Landing shows when
  logged out; a session marker will skip it once accounts exist.
  First-access spawn choice: optional one-time location (snapped to a coarse
  ~1 km grid, exact coordinates never stored), choose on the map / pick a
  city, or start in Campos dos Goytacazes. No tracking, no walking.
- [x] **Monster rarity + POI spawns + on-screen list** (2027-01-01) —
  rarity tiers Comum/Incomum/Raro/Épico/Chefe with spawn times
  60 s/2/4/8 min, dead monster stays as a skull marker with countdown;
  spawns anchored to real OSM places (bar, church, pharmacy, park,
  workshop, cemetery, school, market) via Overpass around the rounded
  spawn, cached on-device, fixed world as offline fallback; discreet
  button listing by category everything in the current viewport.
- [x] **POI services** (2027-01-01) — real map points used much more, at
  The Director's direction: hospital/clinic heal, school/university train,
  library/museum study, police patrol, stadium/gym heavy training,
  hotel rest, market buy ration, workshop forge (same node as its iron
  spawn), each with real cost/effect/per-point cooldown; cap raised to
  ~18 POI nodes, cache version bumped, on-screen list gained a Serviços
  group, Wiki POI article rewritten with both tables. Future layers
  (events by schedule, place collection, reputation) documented in the
  GDD, not implemented.
- [x] **Vector map: OpenFreeMap + MapLibre** (2027-01-01) — game map
  migrated from Leaflet + Esri raster to OpenFreeMap vector tiles with
  the custom 2Horizon Night style (indigo/gold, no basemap POIs, street
  labels at zoom 16+, maxZoom 18); MapLibre GL JS 4.7.1 vendored
  locally. Pins, expedition route, on-screen list, spawn tap and
  north-up feel preserved; friendly fallback if WebGL/tiles fail.
  Live gate widened by the Director ("pode fazer tudo ao vivo"): map
  work ships straight to main and is judged on the phone after.
- [ ] **Teleport** (planned) — select a destination on the map to relocate
  to other maps/areas, with cooldown and requirements to be balanced
  (energy/crystal/level candidates). Strategic use: reposition between
  known POI spawn spots. Documented in the GDD, not implemented.
- [ ] **v0.3** — Accounts + cloud save (NEXT): username/password signup (no
  e-mail), one hero per account, delete character/account, persistent
  hero/inventory/buildings on Cloudflare D1, server-validated actions, guest
  progress migrates to the account. World still simulated.
- [ ] **v0.4** — Shared world: buildings visible to everyone, special sites
  disputed for real, seasonal ranking, world events. Rivals become players.
- [ ] **v0.5** — Guilds: members, roles, guild territory and points.
- [ ] **Later** — skins, pets, new biomes/monsters, market, friends, events;
  evaluate native app only if a real need appears (background GPS is NOT one).

## Working rules

- Prototype first for visual/UI changes; the Director judges on his phone.
- Approval-gated: branch/PR first, merge only with the Director's authorization.
- Every pushed change documented (CHANGELOG + this roadmap when scope moves).

## Futuro
- **Montaria**: pets de montaria para acelerar o deslocamento pelo mapa (não ativado ainda).
- **Expedição** fica reservado para as **Masmorras**; deslocamento no mapa é **Caminhar/Caminhando**.
