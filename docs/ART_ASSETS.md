# 2Horizon — Lista de imagens para gerar (outras IAs)

Pedido do Diretor (31/12/2026): arquivo com todas as imagens que o jogo precisa, para gerar em outras IAs (ChatGPT/Gemini/etc.) sem esquecer nenhuma. A Lume padroniza o que voltar (recorte, tamanho, WebP, nome do slot).

**Atualização 01/01/2027 — refazer no padrão do layout**: o layout do jogo fechou (mapa noturno em tela cheia, marcadores circulares pequenos, cartões de baixo, menu em grade) e a paleta virou noturna. Decisão do Diretor: refazer as imagens otimizadas para esse layout, **estilo anime de Mushoku Tensei em tudo** (referência de estilo apenas — personagens e cenas originais, nada de copiar personagem existente). Arte nova usa o **mesmo nome de slot** e entra no lugar da antiga sem mexer no código, lote a lote. Por enquanto só esta lista foi atualizada; o pacote de prompts por imagem vem quando o Diretor pedir.

Ordem de refazer sugerida: **1)** herói + companheiras (corpo inteiro + retrato), **2)** monstros, **3)** recursos e itens, **4)** locais especiais e construções, **5)** fundos e logo por último (já estão bons). O que ainda falta gerar (heroína, Brenna/Mina/Elowen, emblemas, ícones de menu etc.) já nasce no estilo novo.

## Regras gerais (valem para TODAS)

- **Estilo**: anime no estilo de Mushoku Tensei — traço limpo, sombreamento cel suave, olhos expressivos, fantasia acolhedora. Personagens originais — nada de copiar personagem de anime/jogo existente.
- **Paleta do jogo**: noturna — índigo profundo de fundo, luz quente dourada/âmbar nos destaques. A arte deve destacar sobre o mapa escuro: contorno definido e luz de borda quente, sem neon e sem fundo claro embutido.
- **Otimizada para o layout** (onde cada arte vive na tela):
  - *Marcador no mapa* (monstro, recurso, local): círculo de ~48px no celular — silhueta forte, sujeito grande e centralizado, reconhecível de relance; detalhe fino que some em tamanho pequeno não serve.
  - *Retrato* (herói/companheiras no HUD e no marcador): rosto/busto próprio, enquadrado para recorte circular — nunca depender de zoom sobre o corpo inteiro.
  - *Cartão de entidade e landing*: corpo inteiro / objeto completo, com margem.
  - **Zona segura central**: sujeito no meio com margem ao redor, para o recorte circular nunca cortar cabeça, arma, asa ou ponta importante.
- **Sem texto** dentro da imagem (nome, número, logo escrito): texto é da interface. Exceção: o logo oficial, item 1.
- **Uma imagem por arquivo**, nunca folha com várias juntas (folha chega difícil de recortar e em baixa resolução).
- **Fundo transparente** (PNG) para personagens, monstros, itens, ícones e construções. Fundo completo só onde está marcado "cena".
- **Formato de entrega**: PNG na maior resolução que a IA der; a Lume converte para WebP 80% no tamanho final do slot.
- **Nome do arquivo**: usar exatamente o nome do slot (ex.: `monster_slime.png`). Isso permite encaixar sem caçar arquivo.
- Companheiras: aventureiras de guilda de força fraca/média, roupa simples, prática e gasta de viagem — nada de deusa/rainha/roupa de gala. Classes só do jogo: Básica, Mágica, Física, Abençoada, Renegada. Personagem NÃO tem elemento (elemento é só de monstro).

## Prompt-base (colar antes de cada pedido, em inglês)

> Original anime fantasy game art in the style of Mushoku Tensei, clean lineart, soft cel shading, expressive eyes, deep indigo night palette with warm golden rim light, strong readable silhouette, centered composition with safe margin, no text, no watermark, no logo. [descrição do item]. Transparent background, full subject visible with margin around it.

Para cenas/fundos, trocar o final por: "wide scenic background, no characters in foreground, no text."

---

## Como usar este arquivo (para a IA que vai gerar)

Este arquivo é autossuficiente: pode ser enviado inteiro para outra IA
(ChatGPT, Gemini etc.) junto do pedido do lote. Ao gerar:

1. **Uma imagem por arquivo**, nunca folha com várias juntas.
2. **Nome do arquivo = nome do slot** da tabela (ex.: `monster_slime.png`).
3. **PNG com fundo transparente** na maior resolução possível, exceto cenas
   marcadas como fundo completo. Sem texto, sem marca d'água, sem logo
   desenhado (exceção: logo oficial).
4. Sujeito **centralizado com margem** (zona segura), silhueta forte e
   legível a 48px, luz de borda dourada sobre paleta noturna índigo.
5. Estilo anime de Mushoku Tensei como **referência de estilo** — personagens
   e cenas originais, sem copiar personagem existente.
6. Entregar em zip com manifest simples listando os arquivos do lote.

### Modelos de prompt por categoria (colar + descrição do slot)

- **Personagem (corpo inteiro)**: prompt-base + "full body, standing pose,
  practical worn adventurer gear, transparent background".
- **Retrato**: prompt-base + "head and shoulders portrait, face centered,
  framed for a circular crop, transparent background".
- **Monstro**: prompt-base + "full body monster, clear readable pose at small
  size, transparent background".
- **Recurso/item/ícone**: prompt-base + "single centered game icon, bold
  silhouette, readable at 48px, transparent background".
- **Construção/local**: prompt-base + "slight isometric three-quarter view,
  sits on a map, transparent background, no ground patch larger than the
  building footprint".
- **Cena/fundo**: prompt-base trocando o final por "wide scenic background,
  no characters in foreground, no text".

## Mapa de slots — refazer, gerar ou manter

**Refazer no estilo novo (mesmo nome, entra no lugar):**
`hero_m01`, `companion_knight`, `companion_mage`, `companion_archer`;
monstros `monster_slime`, `monster_bat`, `monster_goblin`, `monster_wolf`,
`monster_skeleton`, `monster_spider`, `monster_flame_elemental`,
`monster_golem`; chefes `boss_dragon`, `boss_moon_lich`, `boss_war_troll`,
`boss_crystal_sentinel`; recursos `res_wood`, `res_stone`, `res_herb`,
`res_iron`, `res_crystal`; itens `item_planks`, `item_bricks`, `item_ingot`,
`item_potion_hp`, `item_travel_ration`, `item_arcane_crystal`, `item_chest`;
locais `site_old_guild`, `site_moon_temple`, `site_fortress`,
`site_ancient_portal`; construções `build_base`, `build_collection_post`,
`build_sawmill`, `build_mine`, `build_tower`, `build_sanctuary`, `build_ruin`;
cenários `scenery_campfire`, `scenery_oak`, `scenery_pines`,
`scenery_ruin_arch`, `scenery_signpost`, `scenery_tent`; equipamentos
`equip_sword`, `equip_bow`, `equip_staff`, `equip_shield`, `equip_armor`;
interface `ui_battle`, `ui_energy`, `ui_map_compass`, `guild_trophy`,
`marker_player_flag`, `marker_rival_flag`.

**Gerar (ainda não existem):** `companion_brenna`, `companion_mina`,
`companion_elowen` (+ retratos das três), `class_basica`, `class_magica`,
`class_fisica`, `class_abencoada`, `class_renegada`, `monster_dragon_whelp`,
`item_potion_mp`, `item_gold`, `item_gem`, `item_key`, `item_scroll_mission`,
`bg_loading`, `marker_dead` (ícone de monstro morto aguardando spawn),
ícones do menu `ui_menu_character`, `ui_menu_inventory`, `ui_menu_build`,
`ui_menu_missions`, `ui_menu_ranking`, `ui_menu_compendium`, `ui_menu_guild`,
`ui_menu_shop`, `ui_menu_friends`, `ui_menu_settings`, `ui_menu_wiki`
(livro/guia da Wiki do menu), ícones de serviço POI `poi_hospital`,
`poi_school`, `poi_library`, `poi_police`, `poi_hotel`, `poi_gym`,
`poi_market`, `poi_forge` (marcador circular ~48px, paleta noturna;
enquanto não chegam, o jogo reaproveita artes existentes), brasões
`guild_emblem_01` a `guild_emblem_08`, `empty_state`.

**Manter por enquanto (refazer por último):** `logo_2horizon`,
`logo_2horizon_icon`, `bg_login`, `bg_login_mobile`.

---

## Lote 1 — Identidade (v0.2/v0.3, prioridade máxima)

| Slot | O que é | Tamanho final |
|---|---|---|
| `logo_2horizon` | Logo oficial: número 2 desenhado como caminho/rua sinuosa levando a um nascer do sol no horizonte, dourado sobre verde profundo; pode ter o nome 2Horizon | 1024×1024 |
| `logo_2horizon_icon` | Só o símbolo (o 2-caminho com sol), sem nome — ícone do app/PWA | 1024×1024 |
| `bg_login` | Cena: cidadezinha de fantasia sobre mapa de ruas ao entardecer, aventureiros pequenos, céu âmbar | 1600×900 |
| `bg_login_mobile` | Mesma cena em pé, para tela de celular | 900×1600 |
| `bg_loading` | Cena simples: caminho no mapa com marcos de fantasia, espaço livre no centro | 1600×900 |

## Lote 2 — Herói e companheiras (v0.3)

| Slot | O que é | Tamanho final |
|---|---|---|
| `hero_m01` | Herói jovem, visual isekai luminoso, barba feita, olhos expressivos, roupa de aventureiro iniciante, corpo inteiro | 768×1024 |
| `hero_f01` | Heroína jovem, mesma energia, roupa prática de aventureira iniciante, corpo inteiro | 768×1024 |
| `hero_m01_portrait` / `hero_f01_portrait` | Rosto/busto dos dois, para HUD circular | 512×512 |
| `companion_brenna` | Brenna — classe Física: guerreira de guilda, espada e escudo gastos, armadura leve prática | 768×1024 |
| `companion_mina` | Mina — classe Renegada: ladina ágil, adagas, capuz, roupa escura de viagem | 768×1024 |
| `companion_elowen` | Elowen — classe Abençoada: curandeira, cajado simples, manto claro gasto | 768×1024 |
| `companion_*_portrait` | Rosto/busto das três, para marcadores no mapa e diálogo | 512×512 |
| `class_basica/magica/fisica/abencoada/renegada` | Emblema/ícone de cada classe (5), estilo medalhão dourado | 256×256 |

> Se o 2Horizon for mundo novo (decisão pendente), os nomes Brenna/Mina/Elowen trocam — gerar mesmo assim, o slot renomeia.

## Lote 3 — Monstros (v0.2/v0.3)

Corpo inteiro, fundo transparente, pose clara legível em tamanho pequeno no mapa. Só monstros têm elemento.

| Slot | Monstro | Tamanho final |
|---|---|---|
| `monster_slime` | Slime azul gelatinoso simpático | 512×512 |
| `monster_bat` | Morcego de caverna | 512×512 |
| `monster_goblin` | Goblin com adaga e saco de pilhagem | 512×512 |
| `monster_flame_elemental` | Elemental de chamas | 512×512 |
| `monster_wolf` | Lobo da floresta | 512×512 |
| `monster_skeleton` | Esqueleto guerreiro | 512×512 |
| `monster_spider` | Aranha gigante da mata | 512×512 |
| `monster_golem` | Golem de pedra (mini-chefe) | 768×768 |
| `monster_dragon_whelp` | Filhote de dragão (chefe de região) | 768×768 |

## Lote 4 — Recursos e itens (v0.2/v0.3)

Ícone único centralizado, fundo transparente, legível a 48px.

| Slot | Item | Tamanho final |
|---|---|---|
| `res_wood` / `res_stone` / `res_herb` / `res_iron` / `res_crystal` | Madeira, pedra, ervas, minério de ferro, cristal | 256×256 |
| `item_planks` / `item_bricks` / `item_ingot` | Tábuas, tijolos, lingote (crafting) | 256×256 |
| `item_potion_hp` / `item_potion_mp` | Poção de vida (vermelha) e de mana (azul) | 256×256 |
| `item_travel_ration` | Ração de viagem (recupera energia de jornada) | 256×256 |
| `item_gold` / `item_gem` | Moeda de ouro, gema premium | 256×256 |
| `item_scroll_mission` | Pergaminho de missão | 256×256 |
| `item_key` / `item_chest` | Chave antiga, baú de tesouro | 256×256 |

## Lote 5 — Construções e lugares (v0.3/v0.4)

Vista isométrica leve (3/4 de cima), fundo transparente, para assentar no mapa.

| Slot | Construção | Tamanho final |
|---|---|---|
| `build_base` | Base principal do jogador (casinha de guilda acolhedora) | 512×512 |
| `build_collection_post` | Posto de Coleta | 512×512 |
| `build_sawmill` | Serraria | 512×512 |
| `build_mine` | Mina | 512×512 |
| `build_tower` | Torre de vigia | 512×512 |
| `build_sanctuary` | Santuário | 512×512 |
| `build_ruin` | Construção em ruína (destruída por rival) | 512×512 |
| `site_old_guild` | Guilda Antiga (especial) | 640×640 |
| `site_moon_temple` | Templo da Lua (especial) | 640×640 |
| `site_fortress` | Fortaleza (especial) | 640×640 |
| `site_ancient_portal` | Portal Ancestral (especial) | 640×640 |

## Lote 6 — Interface e marcadores (v0.3)

| Slot | O que é | Tamanho final |
|---|---|---|
| `ui_energy` | Ícone da energia de jornada (bota com asa ou raio âmbar) | 256×256 |
| `ui_xp` / `ui_levelup` | Estrela de XP, selo de level up | 256×256 |
| `ui_menu_character/inventory/build/missions/ranking/compendium/guild/shop/friends/settings/wiki` | Ícones do menu (11), mesmo estilo medalhão; `wiki` = livro/guia aberto | 256×256 |
| `marker_hero` | Marcador do herói no mapa (anel dourado com seta) | 256×256 |
| `poi_hospital/school/library/police/hotel/gym/market/forge` | Ícones dos serviços de lugares reais (hospital, escola, biblioteca, delegacia, hotel, ginásio, mercado, forja); silhueta forte a 48px, fundo transparente | 256×256 |
| `marker_expedition` | Bandeirinha de destino de expedição | 256×256 |
| `guild_emblem_01..08` | 8 brasões de guilda genéricos para escolher | 256×256 |
| `empty_state` | Ilustração fofa de "nada aqui ainda" (slime dormindo) | 512×512 |

## Lote 7 — Depois (v0.4+)

- Skins das companheiras (mesma personagem, roupa nova) 768×1024.
- Novos monstros por região/bioma (neve, deserto, pântano, costa).
- Mascotes (pets) corpo inteiro 512×512.
- Artes de evento/temporada e de loja.
- Banners de perfil dos jogadores 1200×400.

## Controle

Entregue no estilo antigo (60 artes em `public/art/`); refazer no estilo novo
segue a ordem da atualização de 01/01/2027, lote a lote, mesmo nome de slot.

- [ ] Lote 1 — Identidade (entregue, falta `bg_loading`; refazer por último)
- [x] Lote 2 — Herói e companheiras refeito no estilo novo (01/01/2027): herói, heroína e 3 companheiras corpo inteiro + 5 retratos circulares emoldurados aplicados; faltam Brenna/Mina/Elowen e emblemas
- [ ] Lote 3 — Monstros (8 entregues; falta filhote de dragão)
- [ ] Lote 4 — Recursos e itens (entregue em parte; faltam poção de mana, ouro, gema, chave, pergaminho)
- [x] Lote 5 — Construções e lugares (completo)
- [ ] Lote 6 — Interface e marcadores (faltam ícones do menu e brasões; novo: `marker_dead` — ícone de monstro morto aguardando spawn, 256×256)
- [ ] Lote 7 — Depois

Quando gerar um lote, mandar os arquivos para a Lume com o nome do slot; ela recorta, redimensiona, converte para WebP e marca o lote como entregue aqui.

## Entregue — pacote Gemini (01/01/2027)

50 imagens WebP com transparência real, estilo coeso, padronizadas pela Lume
em `public/art/` com nomes de slot (1,1 MB no total): 5 recursos, 5 construções,
4 locais especiais, herói + 3 companheiros genéricos, 4 monstros, 4 chefes,
6 itens de craft/viagem, 6 marcadores/jornada, 6 cenários de mapa e
6 equipamentos/guilda.

Ainda faltam da lista: fundo de loading, heroína e retratos, Brenna/Mina/Elowen
nomeadas, emblemas das 5 classes, filhote de dragão, poção de mana,
ouro/gema/chave/pergaminho, ícones do menu e brasões de guilda.

## Entregue — lotes 1/3/5 (01/01/2027)

10 imagens WebP padronizadas pela Lume em `public/art/` (973 KB): logo oficial
e ícone (lote 1), fundos de login desktop/mobile (lote 1), slime, morcego,
elemental de chamas e aranha (lote 3 — só falta o filhote de dragão), base
principal e construção em ruína (lote 5 completo). Aplicadas: logo/ícone no
favicon, marca, menu e modal de contas; fundos no hero da landing; os 4
monstros novos como nós no mapa; base principal como acampamento. Do lote 1
ainda falta `bg_loading`. Próximo pacote prometido no manifest: poção de mana,
ouro, gema, chave, pergaminho e os 5 emblemas de classe.

## Entregue — refazer lote 1: personagens (01/01/2027)

Folhas de variantes enviadas pelo Diretor; fonte escolhida: a folha dos
retratos circulares navy (identidade consistente entre corpo inteiro e
retrato). Recorte por personagem com remoção do fundo branco embutido e
limpeza de halo, padronizado em WebP: corpos 768×1024 (`hero_m01`,
`hero_f01`, `companion_knight`, `companion_mage`, `companion_archer`) e
retratos 512×512 (`hero_m01_portrait`, `hero_f01_portrait`,
`companion_knight_portrait`, `companion_mage_portrait`,
`companion_archer_portrait`). Aplicados em HUD, marcadores, menu, cartões
e landing; escolha de aparência herói/heroína em Menu → Personagem.
Próximos lotes do refazer: monstros, recursos/itens, locais/construções,
fundos/logo por último.
