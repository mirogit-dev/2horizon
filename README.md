# 2Horizon

**Two worlds. One map.**

2Horizon is a browser map RPG you play from home. A fantasy world lives on top
of the real street map: your hero walks the real streets of any city, gathers
resources, fights monsters, builds on territory and disputes special sites with
other players — with no GPS, no walking obligation and no street danger.
Accessible to everyone, anywhere.

> RPG de mapa para jogar de casa — sem GPS, sem sair de casa.

## The loop

1. **Explore** — move your hero on the real map. Movement costs *journey
   energy*, which regenerates over time (idle).
2. **Gather & fight** — collect wood, stone, herbs, iron and crystal; automatic
   battles against monsters guarding the map.
3. **Build** — craft materials over time and raise buildings on the map that
   other players can see: collection posts, sawmills, mines, towers, sanctuaries.
4. **Claim** — hold special sites (Old Guild, Moon Temple, Fortress, Ancient
   Portal) for ranking points until a rival takes them from you.
5. **Expeditions** — send your hero on idle expeditions to distant points at
   half the energy cost while you manage your guild.

## Principles

- **No GPS, ever.** Your real location is never asked, sent or stored. The hero
  is virtual; the map is real.
- **Simple account.** Just a username and password — no email required. One
  character per account, with a proper delete-character flow so restarting
  never needs a second account.
- **Server decides.** Gathering, fighting, building, claiming and energy are
  validated on the server. The browser only asks.
- **One screen, one job.** Clean, polished, mobile-first. Real values first.
- **Just for fun.** Free, friendly, made with love.

## Status

- **v0.1** — playable prototype: real map, resources, monsters, companions,
  special sites, simulated rivals. (GPS was tested here and removed.)
- **v0.2** — no GPS: journey energy, travel rations, idle expeditions. Approved.
- **v0.3** — accounts + cloud save (Cloudflare D1). Next.
- **v0.4** — shared world: visible buildings, real site disputes, seasons.
- **v0.5** — guilds.

## Stack

- Front: Vite + TypeScript PWA, Leaflet/MapLibre + OpenStreetMap, Cloudflare Pages.
- Back: Cloudflare Workers (API/rules) + D1 (SQLite database).
- i18n priority: pt-BR, English, Español.

## Docs

- [Game design](docs/GDD.md)
- [Roadmap](docs/ROADMAP.md)
- [Backend & accounts](docs/BACKEND.md)
- [Art assets to generate](docs/ART_ASSETS.md)
- [Decisions](docs/DECISIONS.md)
- [Changelog](CHANGELOG.md)
- Database schema: [`db/schema.sql`](db/schema.sql)
