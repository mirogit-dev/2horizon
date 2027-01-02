## 20.8 — pontos famosos viram marcos
- Atrações, mirantes, monumentos, castelos, teatros, cinemas e
  prefeituras do mapa real entram como marcos fixos globais
  (serviço Visitar marco, +15 XP), registrados para todos.

## 20.7 — POIs do mundo compartilhado
- POI real descoberto é registrado no servidor e passa a existir
  para todos os jogadores no mesmo lugar (base para dominar
  regiões). Cliente acumula POIs num raio de 2,5 km (até 80,
  serviços primeiro) e tenta de novo se a busca falhar.

## 20.6 — ponto em uso nunca some
- Nova abordagem: alvo da batalha, destino da caminhada,
  selecionado e ponto em recarga (monstro morto/coletado) são
  intocáveis na regeneração do mundo e no agrupamento do mapa.

## 20.5 — marcador no lugar certo
- Pontos fixos reposicionados a cada atualização do mapa: o
  nascimento carrega depois e o marcador ficava no lugar velho,
  com o cartão mostrando distância de outro ponto (Templo da Lua
  do lado do herói marcando 4.070 m).

## 20.4 — fora o Viajar agora
- Teletransporte instantâneo removido (decisão do Diretor): longe
  é só Caminhar até o objetivo pela metade da energia; perto
  (até 300 m) continua indo direto. Resumo rápido com custo certo.

## 20.3 — HP do monstro acompanha a luta e rota no personagem
- Barrinha de vida do marcador desce golpe a golpe durante a
  batalha (relato do Diretor, 2027-01-02).
- Rota da caminhada nasce onde o herói está e o retrato anda sobre
  a linha; parado, volta para o lado do ponto.

## 20.2 — monstro da luta por cima dos retratos
- Alvo da batalha, selecionado e caveira ganham camada acima do
  herói/esposa; retratos afastados para o trio ficar lado a lado.
  Era o monstro invisível recebendo os efeitos da luta (print do
  Diretor, 2027-01-02).

## 20.1 — Velocidade e atributos não treináveis
- Versão no formato XX.X (regra do Diretor): 20.1, não 0.20.1.
- Novo atributo Velocidade (base 100, +0,4/nível, Freya +10): só
  muda o tempo de caminhar até o objetivo; equipamentos mexerão
  um pouco e montaria, de forma pesada (regra do Diretor).
- Atributos não são treináveis nem distribuíveis: sobem com o
  nível e, no futuro, equipamentos, poções temporárias, esposa e
  pets. Pontos de atributo da 0.20.0 removidos.

## 20 — nível decimal e atributos
- Nível XX.X de 1.0 a 50.0 (regra do Diretor), guardado em décimos;
  XP por décimo crescente, migração sem reset (4 vira 4.0).
- Atributos HP/Ataque/Precisão/Defesa/Crítico/Chance de Crítico/
  Esquiva/Sorte no herói e nos monstros, calculados no servidor;
  batalha com acerto (MISS), crítico (CRIT) e defesa amortecendo.
- Monstros com nível no marcador e perfil por espécie, variação
  fixa por ponto do mapa e variante ⭐ Elite (+5.0, saque x3).
- Ponto de atributo a cada nível inteiro, distribuição e respec
  em Personagem; esposas com bônus nos atributos.
- XP/ouro escalam com o nível do monstro; Sorte dá ouro extra e
  saque dobrado. Limite de construções 4 + nível/5 (máx. 14).

## 0.19.10 — monstro não some e fim do termo expedição nas telas
- Agrupamento de marcadores com prioridade: alvo da batalha,
  selecionado e monstro morto (caveira) nunca são escondidos pelo
  cluster — era o monstro "sumindo" ao derrotar (relato do Diretor
  com prints, 2027-01-02).
- Varredura completa de "expedição" nos textos do jogo (balão de
  ação, botão, Wiki, FAQ, dicas, busca): agora é Caminhar /
  Caminhando até o objetivo; o termo fica para as Masmorras.
- Arte do Portal Gêmeo (place_portal_ruinas.webp) criada e subida.

## 0.19.9 — landing em sincronia com o jogo
- Revisão completa dos textos da landing contra o jogo atual: energia
  até 600 (+1/30s, ração +60), rede de portais, juramento de nação no
  nível 3 e Glacien selada, Casa (não mais Base Principal), artes das
  construções iguais às do jogo, Posto de Fronteira nos cartões,
  Javali e Cogumelo nos monstros, cadastro no presente com código de
  recuperação, Beta também no título e na descrição.

## 0.19.8 — aviso de Beta na landing
- Landing avisa no topo e no rodapé que o jogo está em Beta e que
  resetes de progresso, personagens ou do mundo podem acontecer para
  melhorias e novas funções (decisão do Diretor, 2027-01-02).
- Texto da landing alinhado ao termo Caminhar/Caminhando até o
  objetivo; versão do rodapé sincronizada.

## 0.17 — presença, domínio da Casa e Instagram
- Presença em tempo real com avatar/esposa, lista de online paginada
  (8 por página), glow suave, perfil público rico, descanso com tempo.
- Domínio da Casa: círculo 250 m (+100 m/nível), elo rival bloqueado,
  sobreposição da mesma nação vale 1,5x por Casa. Chave a cada 2 min.
- Instagram oficial @play2horizon integrado (landing, jogo, perfil).
- Atualização automática ao logar; timers pausam em segundo plano.

## 0.12 — revisão geral
- Auditoria de textos/código, recuperação de senha por código, correções de validação e Wiki.

## 0.11 — contas e mundo online
- Login+senha (D1), fim do visitante, save só na nuvem, validação anti-hack/anti-salto, ranking do servidor, mundo compartilhado, batalhas por IDs únicos.

# Changelog

## Construções no mapa, visíveis e destruíveis — 2027-01-01
- Director's rule: a building stays where it was built, is visible to
  every player and can be destroyed by them. Buildings now store
  position + HP (old saves migrate to the camp), render as map markers
  at their real spot, rival buildings (Kael/Lyra/Bram) show on the map
  and can be destroyed up close for loot, simulated rivals damage
  player buildings over time, repair costs 15 gold. Also fixed the
  expedition camera zoom runaway (no more fitBounds; fixed zoom ease,
  double-tap zoom off) and made buildings visible in camp/build screens.

## Nações e conquista de territórios + packs de arte — 2027-01-01
- **Nations** (Director's design): one nation per real continent —
  **Tawara** (América), **Eldana** (Europa), **Hikaria** (Ásia),
  **Zahara** (África), **Pelagia** (Oceania) and sealed **Glacien**
  (Antártida, future event). Levels 1-2 are learning; at **level 3**
  the player swears loyalty (Menu → Nações) with crest, color, motto,
  lore and a lateral bonus per nation.
- **Territory conquest** (Ingress-inspired, own identity, competitive):
  real important places and special sites are **marcos** owned by a
  nation (simulated rivals for now), with level and decay; dominate by
  defeating the guardian, collect **keys** at your marcos, create
  **links** between them, and three linked marcos close a **field**
  painted on the map in the nation's color, worth points. **No
  seasons** (Director's call): the world is continuous, ranking is
  live. Exploration discovery bonus on first visit.
- **Art packs** delivered by the Director (UI, items, buildings/places,
  monsters, characters), audited (real transparency), standardized to
  WebP in `public/art/` and applied: new monster/ companion art, menu
  icons, POI place art, nation crests. Wiki updated with nations,
  conquest and exploration guides.

## Arte lote 1 refeita — herói, heroína e companheiras — 2027-01-01
- New Mushoku-style character art delivered by the Director as variant
  sheets; the circular navy-framed portrait sheet was chosen as the single
  source for identity consistency. Segmented per character (baked white
  background removed with fringe decontamination), standardized to WebP:
  full bodies 768×1024 (`hero_m01`, new `hero_f01`, `companion_knight`,
  `companion_mage`, `companion_archer`) and framed portraits 512×512
  (`hero_m01_portrait`, `hero_f01_portrait`, `companion_*_portrait`).
- Applied: HUD avatar, map hero/companion markers, menu Personagem icon
  and ranking use the framed portraits (no more CSS zoom-crop of the full
  body); companion card and Personagem show full bodies; landing picks up
  the new bodies via the same slot names.
- New hero appearance choice (Menu → Personagem → Aparência):
  Masculino/Feminino, saved in the guest save (`hero`, default masculino,
  old saves compatible), switching art, portrait and label
  (Herói/Heroína visitante). Wiki "Como começar" mentions it.

## Mapa vetorial OpenFreeMap + MapLibre — 2027-01-01
- The Director's call ("pode fazer tudo ao vivo"): the game map migrates
  from Leaflet + Esri raster tiles to **OpenFreeMap vector tiles rendered
  by MapLibre GL JS 4.7.1** (vendored locally, BSD license included; no
  API key, no view limits, commercial use allowed). The heart of the
  game now has its own base: **2Horizon Night** style
  (`public/jogo/map-style.json`, derived from the OpenFreeMap dark
  style) — deep indigo background, gold-tinted major roads, building
  silhouettes, no basemap POIs competing with game spawns, street-name
  labels only at zoom 16+. Sharper at every zoom (max 18, was 16) and
  no licensing gray area. Attribution on the map: OpenFreeMap ©
  OpenMapTiles · Data © OpenStreetMap contributors.
- Everything gameplay-facing preserved: HTML pins (dead skull, service
  seals, status dots, HP bars), hero/companion flanking the point,
  expedition route (gold dotted remaining, green travelled, destination
  ring) now GeoJSON layers updated per tick, on-screen list bounds,
  tap-to-focus, recenter, battle focus, spawn choice by map tap,
  north-up (rotation disabled). If WebGL/style/tiles fail, a friendly
  message with retry shows and sheets/menu keep working; save untouched.
- Leaflet files stay in `public/jogo/vendor/` unreferenced for now
  (removal is a separate cleanup). Wiki "Como começar" gained the
  street-names-at-high-zoom tip.
- Privacy scrub: public files no longer carry the Director's personal
  name — he is "o Diretor" / "the Director" in repo text from now on.

## POIs com serviços — 2027-01-01
- the Director's call ("Expandir os POIs com serviços agora"): real map points
  (escola, hospital, igreja...) become a core system. New OSM categories
  are **services** with real cost/effect/per-point cooldown on the card:
  hospital/clinic heal to full (25 gold, 20 min), school/university
  train +25 XP (20⚡, 30 min), library/museum study +20 XP (10⚡, 1 h),
  police patrol +35 gold/+15 XP (30⚡, 1 h), stadium/gym heavy training
  +40 XP (40⚡, 1 h), hotel/hostel rest to full energy (50 gold, 4 h),
  market/mall buy travel ration (20 gold, no cooldown), workshop forge
  ingot (2 iron + 10 gold, +4 XP) on the same node as its iron spawn.
  School no longer spawns crystal (church keeps it); big markets sell
  rations instead of spawning them (bakery/grocery keep the spawn).
- POI cap raised 12 → ~18 (max 3 per category, 90 m spacing kept),
  cache prefix bumped to v2 so existing players re-fetch and get the new
  categories; service pins are teal with an emoji badge and ready dot;
  "Na tela agora" gained a Serviços group; disabled service buttons state
  the exact reason (gold/energy/iron missing, full HP/energy, cooldown
  countdown). Cooldowns persist in the guest save; old saves compatible.
- Wiki POI article rewritten (spawn table + services table, real
  numbers, simulated-from-home safety copy), FAQ/dicas/energia updated;
  GDD POI section expanded with the services layer and future layers
  (events, collection, reputation); art slots poi_hospital/school/
  library/police/hotel/gym/market/forge registered in ART_ASSETS
  (existing art reused meanwhile, no 404s).

## Wiki no menu — 2027-01-01
- the Director's request: the menu now has a **Wiki** with short guides grouped by
  category (Começando, Explorando o mapa, Batalhas, Território, Sua conta
  e o futuro, Dicas e dúvidas) and text search — spawn/birth, journey
  energy, travel vs expedition, collecting, monster rarity/kind/spawn
  times (table), dead monsters, POI spawn table, special sites/bosses,
  craft/build costs, companions, missions/ranking, on-screen list, guest
  save and coming accounts, teleport marked "em breve", FAQ and quick
  tips. Real values matching the game, concise by design.
- Standing rule recorded in the GDD: **every gameplay change updates the
  Wiki in the same change.**
- Menu grid now has 9 items (Wiki reuses the signpost art until the
  `ui_menu_wiki.webp` slot art arrives; slot registered in ART_ASSETS).

## Monstro morto, raridade, spawns em lugares reais e lista na tela — 2027-01-01
- the Director's three ideas, implemented together:
  - **Dead monster + rarity + spawn time:** monsters now have species,
    kind (Monstro/Semi-humano; goblin and skeleton are semi-human) and
    rarity — Comum 60 s, Incomum 2 min, Raro 4 min, Épico 8 min spawn
    time, Chefe for site guardians (one-time claim). Slime/bat Comum,
    goblin/wolf Incomum, skeleton/spider Raro, flame elemental/golem
    Épico. A defeated monster stays on the map greyed with a skull badge
    and empty HP bar; its card shows species/kind/rarity/spawn time and
    the exact respawn countdown, fight disabled until another appears.
    Gold/XP rewards unchanged (rarity already reflected in their values).
  - **POI spawns:** real OpenStreetMap places around the rounded spawn
    (~1,200 m, Overpass, only the rounded center leaves the device)
    anchor fixed spawns — bar/restaurant/café → ration or goblin,
    market/bakery → ration, church/temple → arcane crystal, pharmacy →
    herbs, park → herbs/wood, workshop → iron, cemetery → skeleton,
    school/library → crystal. Real place name shown, ~12 nodes spread
    across categories, deterministic by OSM id, cached on-device per
    spawn area; Overpass failure keeps the fixed world playable with no
    error shown. Same energy/expedition/cooldown/rarity rules.
  - **On-screen list:** small discreet list button in the left stack
    opens everything inside the current viewport grouped by category
    (Monstros/Recursos/Locais especiais), sorted by distance, with
    rarity/status; tapping a row focuses the map and opens the card.
- GDD/ROADMAP document POI spawns as fixed strategic places and future
  teleport as strategic repositioning between known spawn spots.

## Recarga dos monstros — 2027-01-01
- the Director's field report: a defeated monster stayed on the map and could be
  farmed click after click. Monsters now respawn on a 60s cooldown like
  resource points: on victory the pin goes grey with an empty HP bar and
  grey dot, the fight button disables with the countdown, and fighting
  again is blocked until another one appears. Losing leaves the monster
  in place, as it should.

## Visual noturno — 2027-01-01
- the Director's call: no night-mode toggle — the game's one palette becomes
  night, replacing the light brown outright. Deep indigo surfaces,
  moonlight text, warm gold kept for the menu button and highlights,
  green/red/blue semantics preserved. Base map switched to the dark
  label-free counterpart (Esri World Dark Gray Base, indigo-tinted) so
  streets stay clean with no labels/POIs; expedition route now gold
  dotted / bright green travelled, popping on the dark map. HUD, pills,
  toasts, markers, bottom sheets, menu grid, all screens and the spawn
  modal followed; gameplay, spawn and guest save untouched.

## Chegada da expedição — 2027-01-01
- the Director's field report: on arrival the hero icon sat on top of the place,
  hiding it, and nothing happened. Fixed both: standing at a place, hero
  and companion now flank the node (northwest/northeast) so its icon stays
  visible and tappable — on the route they still walk the line — and
  arriving by expedition opens the place's card immediately.

## Rota da expedição no mapa — 2027-01-01
- Sending an expedition now draws its route on the map (the Director's idea):
  orange dotted line to the destination with a highlight ring, the
  travelled stretch turns solid green, and hero + companion walk along
  the line at the exact pace of the expedition timer — position derives
  from the timestamps, so reloading mid-route resumes at the right spot.
  Starting an expedition closes the sheet and frames the whole route;
  cancelling sends the hero back to the start (energy still spent).

## Mapa mais nítido e limpo — 2027-01-01
- Base map switched from standard OpenStreetMap tiles (labels, POIs and
  clutter baked in, washed out by a sepia filter) to a clean light base
  with no labels at all (Esri World Light Gray Base): only streets, blocks,
  water and green, so game entities are the map's information. The Director's
  call: the tone should be whichever is sharpest and most pleasant to play,
  and unnecessary map information stays out. Warm tint kept very light,
  contrast raised; max zoom 16 (the base's native limit).

## Layout limpo + artes lotes 1/3/5 — 2027-01-01
- Game layout overhauled to a clean, organized, practical style inspired by
  Layer2 (the Director's verdict: previous layout was far from what he envisioned;
  inspired, not identical, no copied assets/text): light beige full-screen
  map, avatar + "Nv. X" badge + HP/XP bars, small circular entity markers,
  big round yellow menu button, white bottom-sheet cards and 4-column menu
  grid, gain toasts. All gameplay, spawn choice and guest save unchanged.
- New art package (lots 1/3/5, 10 sprites, standardized WebP): official logo
  + icon (favicon/brand/menu/login modal), login backgrounds (landing hero),
  slime/bat/flame elemental/spider as new monsters on the map, main base as
  the camp, ruin sprite for future destroyed buildings. Lot 5 complete;
  lot 1 still missing bg_loading, lot 3 still missing dragon whelp.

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
- First-access spawn (the Director's design, 2027-01-01): the hero is born where the
  player chooses — optional one-time real location, tap on the map / pick a
  city, or Campos dos Goytacazes by default. Exact coordinates are never
  stored or shown: spawn is snapped to a coarse ~1 km grid, no tracking, and
  movement stays simulated. Re-choose spawn in settings (Mochila).
- Teleport to other maps documented as planned (destination selected on the
  map, cooldown + requirements to balance) in GDD/ROADMAP — not implemented.
- Approved by the Director ("Vamos em frente").

## v0.2 — 2026-12-31
- Removed GPS entirely: the virtual hero on the real map is the game.
- Journey energy (240, 1 per 10 m, idle regen), cost shown before walking,
  travel ration (+60).
- Idle expeditions beyond 300 m at half energy, timer, cancel, auto-resolve.
- Positioning: "RPG de mapa para jogar de casa — sem GPS, sem sair de casa."
- Approved by the Director.

## v0.1 — 2026-12-31
- First playable prototype: real street map, simulated hero in Campos dos
  Goytacazes, resources, monsters, companions (Brenna/Mina/Elowen), 4 special
  sites, buildings/crafting, missions, rankings with simulated rivals
  (Kael/Lyra/Bram), compendium. Real GPS button tested in this version.
