# 2Horizon — Banco de dados e cadastro (plano)

## DECISÃO FINAL (Diretor, 31/12/2026): Cloudflare D1 + registro simples

Depois de comparar Supabase e Firebase, o Diretor escolheu **tudo na Cloudflare**:
Pages (jogo) + Workers (API/regras) + **D1** (banco SQLite). Registro bem simples
e **boas opções de deletar o personagem**, para não estimular muitas contas do
mesmo usuário. Esquema inicial em [`db/schema.sql`](../db/schema.sql).

### Registro simples (sem fricção, sem descuido)
- Criar conta = **só login + senha, sem pedir e-mail** (Diretor, 31/12/2026:
  "é só um jogo para se divertir"). Login único, escolhido pelo jogador.
- Sem e-mail não há "esqueci minha senha" por e-mail — então o jogo gera um
  **código de recuperação** mostrado uma única vez no cadastro (guardar print),
  e oferece **e-mail de recuperação opcional** nas configurações, para quem
  quiser. A tela de cadastro avisa em uma frase: sem código e sem e-mail,
  senha esquecida = conta perdida.
- O nome do personagem pode ser o próprio login ou outro nome único.
- Senha guardada só como hash PBKDF2-SHA256 com salt (WebCrypto do Worker).
- Sessão por cookie HttpOnly; no banco fica só o hash do token.
- Limite de tentativas de login/cadastro + Cloudflare Turnstile (anti-robô
  invisível) para não virar fábrica de contas.
- **Um personagem por conta** — regra no banco (UNIQUE), não só na tela.
- Jogar como visitante continua possível; ao criar conta, o progresso migra.

### Deletar personagem (o antídoto contra multiconta)
Quem quer recomeçar não precisa de outra conta — deleta e cria de novo na mesma:
- Botão claro em Personagem → **Deletar personagem**, sem esconder em submenu.
- Tela de consequências em valores reais: nível, itens, construções, pontos da
  temporada e edifícios especiais que serão perdidos/liberados.
- Confirmação digitando o nome do personagem + senha.
- **Carência de 7 dias** para cancelar (arrependimento/clique errado), com o
  personagem congelado; depois, purga completa (inventário, construções,
  expedições, pontos) e os especiais voltam a ficar livres no mapa.
- Nome liberado fica reservado por 30 dias (ninguém rouba a identidade).
- Se for líder de guilda: transferir liderança ou dissolver antes de deletar.
- **Deletar a conta** também existe (LGPD): apaga conta, personagem e sessões.
- Recomeçar na mesma conta mantém conquistas de conta (quando existirem) —
  recomeçar é recompensado, multiconta não.

### Anti-multiconta sem punir família
- Um personagem por conta + deletar/recomeçar fácil tiram o motivo da 2ª conta.
- Nada de banir por IP (família/colegas no mesmo Wi-Fi jogam juntos).
- Sinais de abuso (contas que só alimentam outra) entram como revisão manual,
  nunca punição automática.

## Arquitetura escolhida

- **Front**: Vite + TypeScript (PWA) no Cloudflare Pages.
- **API e regras**: Cloudflare Workers. Toda ação que muda o jogo passa pelo
  Worker; o navegador só pede.
- **Banco**: Cloudflare D1 (SQLite). Esquema inicial em
  [`db/schema.sql`](../db/schema.sql).
- **Sem GPS**: a posição gravada é a posição virtual do herói no mapa. A
  localização real do jogador nunca é pedida, enviada ou armazenada.

## Cadastro (fluxo)

1. Tela inicial: **Entrar** / **Criar conta** / **Jogar como visitante**
   (visitante joga local; ao criar conta, o progresso migra).
2. Criar conta: **login + senha**, sem e-mail obrigatório e sem login social.
   O jogo mostra uma única vez o código de recuperação.
3. Criação do herói: nome único, classe
   (Básica/Mágica/Física/Abençoada/Renegada) e cidade inicial no mapa.
4. Recuperação de senha pelo código de recuperação ou pelo e-mail opcional
   cadastrado depois nas configurações. Excluir personagem e excluir conta
   ficam acessíveis nas configurações.
5. Sessão persistente no PWA; sair da conta sem perder o save (o save é do
   servidor).

## Tabelas principais (D1/SQLite)

- `users` — conta: login único, hash da senha + salt, hash do código de
  recuperação e e-mail de recuperação opcional.
- `sessions` — hash do token de sessão e validade.
- `heroes` — um personagem por conta: nome único, classe, nível, XP, HP/MP,
  energia de jornada + timestamp de regeneração, posição virtual e estado da
  exclusão programada.
- `reserved_names` — nomes recém-liberados, reservados temporariamente.
- `inventory` — itens/recursos por herói.
- `buildings` — construções no mapa: dono, tipo, posição virtual, nível, HP e
  última coleta.
- `special_sites` — edifícios especiais: tipo, posição virtual, dono atual e
  desde quando ele detém o local.
- `guilds` — guildas e liderança; membros entram pela referência no herói na
  fase de guildas.
- `expeditions` — expedições idle: destino, saída, chegada, estado e alvo.
- `scores` — pontos por herói e temporada.
- `events` — log do mundo (conquistas, ataques, retomadas) para feed e
  classificações.
- `auth_attempts` — tentativas de login/cadastro/reset para limite anti-abuso,
  sem guardar IP puro.

## Regras de segurança (desde o dia 1)

- **Servidor manda**: coletar, lutar, construir, conquistar e gastar energia
  são validados no Worker e gravados no D1. Nada de confiar no cliente para
  XP, item, energia ou ponto.
- Energia e produção idle são calculadas por timestamps do servidor, sem
  depender do relógio do celular.
- Senha nunca é gravada em texto puro: só hash PBKDF2-SHA256 com salt.
- Token de sessão fica em cookie HttpOnly; o D1 guarda apenas o hash.
- Limite de tentativas e Turnstile protegem cadastro, login e recuperação.
- Segredos e credenciais de infraestrutura nunca vão para o navegador nem
  para o repositório.

## Fases

1. **v0.2 (protótipo)**: sem GPS, energia de jornada e expedições — local,
   para julgar a diversão. Aprovado em 31/12/2026.
2. **v0.3 (conta + save)**: cadastro só com login/senha, herói salvo no D1,
   inventário e construções persistentes. Um jogador, mundo ainda simulado.
3. **v0.4 (mundo compartilhado)**: construções visíveis para todos, especiais
   disputados de verdade, ranking da temporada e eventos do mundo.
4. **v0.5 (guildas)**: guilda, membros, território e eventos.

## Pendente de decisão

- [x] Banco: Cloudflare D1 (decisão do Diretor, 31/12/2026)
- [x] Cadastro: só login + senha, sem e-mail obrigatório (31/12/2026)
- [ ] Mesmo universo do Brave Isekai (Brenna/Mina/Elowen) ou mundo novo
- [ ] Licença do código

## Histórico da comparação (não é a arquitetura atual)

Supabase e Firebase foram comparados antes da decisão final. O Supabase tinha
sido a recomendação inicial da Lume por entregar autenticação pronta e Postgres;
o Firebase tinha tempo real mais maduro, mas exigiria plano pago para código de
servidor. Diretor preferiu manter tudo na Cloudflare, com registro simples feito
sob medida no Workers + D1. Esta nota fica só como registro da decisão — nenhuma
parte do jogo deve ser implementada em Supabase ou Firebase sem uma nova decisão
explícita.

## IDs únicos e catálogo do servidor (2027-01-01)

Regra do Diretor: tudo tem ID único com prefixo, e só fica no
navegador o que não é passível de trapaça. O cliente envia IDs;
números (HP, dano, XP, ouro, bônus) moram no catálogo do servidor
(`functions/api/[[route]].js`).

- `mon_*` monstros · `boss_*` chefes de local · `bld_*` construções
- `wife_*` esposas · `guardian_marco` guardião de marco (escala pelo nível no save)
- Nações, crafts, missões e itens seguem o mesmo padrão de prefixo
  conforme migram para o servidor.
