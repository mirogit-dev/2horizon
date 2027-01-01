# Arquitetura do 2Horizon

## Visão geral
- **Cliente**: `public/jogo/` — HTML/CSS/JS puro, MapLibre + OpenFreeMap.
  Sem build: o que está no repo é o que roda.
- **Landing**: `public/index.html`. **Perfil público**: `public/jogador/`.
- **Servidor**: `functions/api/[[route]].js` — Cloudflare Pages Functions + D1.
- **Versão**: `public/version.json` + `GAME_VERSION` em `game.js` +
  cache-bust `?v=` em `public/jogo/index.html`. Ao logar, o cliente
  confere a versão e recarrega sozinho se estiver desatualizado.

## Regras de ouro
1. **Online e competitivo**: sem visitante, sem save no navegador
   (só cache de POIs do mapa). Tudo na nuvem.
2. **IDs únicos**: o cliente envia IDs (`mon_wolf`, `bld_camp`,
   `wife_mage`); números vivem no catálogo do servidor.
3. **Login é secreto**: links públicos usam `publicId`; telas mostram
   nome do personagem, nunca login.
4. **Privacidade**: nenhum dado pessoal em arquivo público. O Diretor
   é citado só como Diretor/Desenvolvedor Mirolune.
5. **Wiki acompanha**: toda mudança de gameplay atualiza a Wiki no jogo.

## Onde fica cada coisa (game.js)
- Catálogos e regras: topo do arquivo (monstros, nações, esposas,
  avatares, edifícios).
- Estado e save na nuvem: `freshState`, `save`, `enterGame`.
- Ações: batalha (relógio único), coleta, construção com círculos de
  segurança, conquista (marcos/chaves/elos/campos/domínio da Casa).
- Telas: funções `sheet*` (menu, resumo, Casa, online, amizades…).
- Mapa: marcadores, presença em tempo real, glow de leitura.
- Timers pausam com a aba oculta.

## Servidor (rotas)
register/login/logout/me/save/character/recover · leaderboard ·
world (edifícios, marcos, presença, online) · presence ·
attack-building · battle (decide pelo catálogo) · profile/favorites ·
admin (claim/stats/users/action/catalog/db).

## Pendências conhecidas
- Paginar varreduras de saves (ranking/mundo) quando houver centenas
  de jogadores.
- Quebrar `game.js` em módulos quando crescer mais.
- Remover `public/mapa-proto/` e `wrangler.toml` residual.
