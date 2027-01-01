# Changelog

## Público no Cloudflare Pages — 2027-01-01
- Landing page at https://2horizon.pages.dev/ (hero, how it works, showcase
  with the real art, guest CTA). Visitors without a session see the landing;
  a future session marker (`2horizon-session`) will send players straight to
  the game (`?landing=1` forces the landing). No fake login: accounts are
  marked "coming soon" (login + password, no e-mail).
- Playable guest game at https://2horizon.pages.dev/jogo/ — real street map
  of Campos dos Goytacazes (Leaflet + OpenStreetMap, NO GPS), journey energy
  240 (1/10 m, idle regen, travel ration +60), idle expeditions beyond 300 m
  at half energy with timer/cancel, gather/craft/build, 4 monsters, 4 special
  sites with boss guardians, companions, missions, simulated rivals/ranking
  and compendium. Guest save stays in the browser (localStorage) until
  accounts + D1 cloud save land; it will migrate to the account.
- First-access spawn (Pablo's design, 2027-01-01): the hero is born where the
  player chooses — optional one-time real location, tap on the map / pick a
  city, or Campos dos Goytacazes by default. Exact coordinates are never
  stored or shown: spawn is snapped to a coarse ~1 km grid, no tracking, and
  movement stays simulated. Re-choose spawn in settings (Mochila).
- Teleport to other maps documented as planned (destination selected on the
  map, cooldown + requirements to balance) in GDD/ROADMAP — not implemented.
- Approved by Pablo ("Vamos em frente").

## v0.2 — 2026-12-31
- Removed GPS entirely: the virtual hero on the real map is the game.
- Journey energy (240, 1 per 10 m, idle regen), cost shown before walking,
  travel ration (+60).
- Idle expeditions beyond 300 m at half energy, timer, cancel, auto-resolve.
- Positioning: "RPG de mapa para jogar de casa — sem GPS, sem sair de casa."
- Approved by Pablo.

## v0.1 — 2026-12-31
- First playable prototype: real street map, simulated hero in Campos dos
  Goytacazes, resources, monsters, companions (Brenna/Mina/Elowen), 4 special
  sites, buildings/crafting, missions, rankings with simulated rivals
  (Kael/Lyra/Bram), compendium. Real GPS button tested in this version.
