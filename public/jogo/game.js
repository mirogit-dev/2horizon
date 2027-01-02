// 2Horizon — RPG de mapa online e competitivo, para jogar de casa (sem GPS).
// Contas login+senha (D1), save só na nuvem, servidor valida e decide batalhas por IDs.
// Mapa real do mundo inteiro: qualquer lugar vira palco.
(function () {
  window.addEventListener('error', function (e) {
    try { console.warn('2Horizon', e.message); } catch (x) {}
  });
  'use strict';
  var ART = '../art/';
  var SAVE_KEY = '2horizon-guest-v1';
  var CENTER = [-21.7545, -41.3244]; // Campos dos Goytacazes
  var GAME_VERSION = '20.8';
  var ENERGY_MAX = 600, REGEN_MS = 30000; // +1 de energia a cada 30s parado

  var RES = {
    wood:   { name: 'Madeira',        img: 'res_wood.webp' },
    stone:  { name: 'Pedra',          img: 'res_stone.webp' },
    iron:   { name: 'Ferro',          img: 'res_iron.webp' },
    herb:   { name: 'Ervas',          img: 'res_herb.webp' },
    crystal:{ name: 'Cristal Arcano', img: 'item_arcane_crystal.webp' },
    planks: { name: 'Tábuas',         img: 'item_planks.webp' },
    bricks: { name: 'Tijolos',        img: 'item_bricks.webp' },
    ingot:  { name: 'Lingote',        img: 'item_ingot.webp' },
    potion: { name: 'Poção de Vida',  img: 'item_potion_hp.webp' },
    ration: { name: 'Ração de Viagem',img: 'item_travel_ration.webp' }
  };

  // Pontos do mundo (lat/lng reais ao redor do centro de Campos).
  var NODES = [
    { id:'camp', type:'camp', name:'Casa', img:'build_base.webp',
      lat:-21.7545, lng:-41.3244, desc:'Seu ponto de partida. Descanse, fabrique e construa aqui.' },
    { id:'wood1', type:'res', res:'wood', name:'Bosque de Pinheiros', img:'scenery_pines.webp',
      lat:-21.7531, lng:-41.3218, desc:'Madeira boa para tábuas e construções.' },
    { id:'stone1', type:'res', res:'stone', name:'Pedreira Antiga', img:'res_stone.webp',
      lat:-21.7568, lng:-41.3271, desc:'Pedra para tijolos e muralhas.' },
    { id:'iron1', type:'res', res:'iron', name:'Veio de Ferro', img:'res_iron.webp',
      lat:-21.7512, lng:-41.3289, desc:'Ferro bruto para lingotes e equipamentos.' },
    { id:'herb1', type:'res', res:'herb', name:'Clareira de Ervas', img:'res_herb.webp',
      lat:-21.7579, lng:-41.3202, desc:'Ervas medicinais para poções.' },
    { id:'crystal1', type:'res', res:'crystal', name:'Veio de Cristal', img:'res_crystal.webp',
      lat:-21.7489, lng:-41.3187, desc:'Cristais arcanos raros e valiosos.' },
    { id:'goblin', type:'monster', name:'Goblin Saqueador', species:'Goblin Saqueador', kind:'Semi-humano', rarity:'incomum', img:'monster_goblin.webp',
      lat:-21.7559, lng:-41.3226, hp:34, atk:6, xp:18, gold:14, loot:['wood','herb'],
      desc:'Rouba viajantes distraídos. Fraco, mas rápido.' },
    { id:'wolf', type:'monster', name:'Lobo Sombrio', species:'Lobo Sombrio', kind:'Monstro', rarity:'incomum', img:'monster_wolf.webp',
      lat:-21.7501, lng:-41.3258, hp:48, atk:9, xp:26, gold:20, loot:['herb','wood'],
      desc:'Olhos brilhando entre as árvores.' },
    { id:'skeleton', type:'monster', name:'Esqueleto Guerreiro', species:'Esqueleto Guerreiro', kind:'Semi-humano', rarity:'raro', img:'monster_skeleton.webp',
      lat:-21.7593, lng:-41.3263, hp:66, atk:12, xp:38, gold:32, loot:['iron','stone'],
      desc:'Um guarda antigo que nunca abandonou o posto.' },
    { id:'golem', type:'monster', name:'Golem de Pedra', species:'Golem de Pedra', kind:'Monstro', rarity:'epico', img:'monster_golem.webp',
      lat:-21.7468, lng:-41.3301, hp:110, atk:15, xp:60, gold:55, loot:['stone','crystal'],
      desc:'Lento, enorme e feito de pedra viva.' },
    { id:'slime', type:'monster', name:'Slime Azul', species:'Slime Azul', kind:'Monstro', rarity:'comum', img:'monster_slime.webp',
      lat:-21.7529, lng:-41.3196, hp:24, atk:4, xp:12, gold:8, loot:['herb'],
      desc:'Gelatinoso e simpático — até você chegar perto.' },
    { id:'bat', type:'monster', name:'Morcego da Mata', species:'Morcego da Mata', kind:'Monstro', rarity:'comum', img:'monster_bat.webp',
      lat:-21.7497, lng:-41.3235, hp:30, atk:7, xp:16, gold:12, loot:['wood'],
      desc:'Voa em círculos sobre as trilhas ao entardecer.' },
    { id:'spider', type:'monster', name:'Aranha da Mata', species:'Aranha da Mata', kind:'Monstro', rarity:'raro', img:'monster_spider.webp',
      lat:-21.7586, lng:-41.3308, hp:58, atk:11, xp:34, gold:28, loot:['herb','wood'],
      desc:'Teias entre as árvores e paciência de predadora.' },
    { id:'boar', type:'monster', name:'Javali Selvagem', species:'Javali Selvagem', kind:'Monstro', rarity:'comum', img:'monster_boar.webp',
      lat:-21.7508, lng:-41.3212, hp:38, atk:8, xp:16, gold:10, loot:['herb'],
      desc:'Territorial e de mau humor.' },
    { id:'mushroom', type:'monster', name:'Cogumelo Andante', species:'Cogumelo Andante', kind:'Monstro', rarity:'comum', img:'monster_mushroom.webp',
      lat:-21.7561, lng:-41.3190, hp:28, atk:5, xp:14, gold:9, loot:['herb'],
      desc:'Solta esporos que fazem espirrar.' },
    { id:'flame', type:'monster', name:'Elemental de Chamas', species:'Elemental de Chamas', kind:'Monstro', rarity:'epico', img:'monster_flame_elemental.webp',
      lat:-21.7475, lng:-41.3208, hp:82, atk:14, xp:48, gold:45, loot:['crystal','herb'],
      desc:'Uma chama viva que guarda o veio de cristal.' },
    { id:'guild', type:'site', name:'Guilda Antiga', img:'site_old_guild.webp',
      lat:-21.7524, lng:-41.3179, points:120,
      boss:{ name:'Troll de Guerra', kind:'Semi-humano', rarity:'chefe', img:'boss_war_troll.webp', hp:130, atk:16, xp:90, gold:120 },
      desc:'O salão dos aventureiros de outrora. Quem detém a Guilda, detém respeito.' },
    { id:'temple', type:'site', name:'Templo da Lua', img:'site_moon_temple.webp',
      lat:-21.7618, lng:-41.3195, points:150,
      boss:{ name:'Lich Lunar', kind:'Semi-humano', rarity:'chefe', img:'boss_moon_lich.webp', hp:160, atk:19, xp:120, gold:160 },
      desc:'Magia antiga dorme sob a cúpula prateada.' },
    { id:'fortress', type:'site', name:'Fortaleza', img:'site_fortress.webp',
      lat:-21.7446, lng:-41.3221, points:200,
      boss:{ name:'Dragão', kind:'Monstro', rarity:'chefe', img:'boss_dragon.webp', hp:230, atk:24, xp:180, gold:260 },
      desc:'Muralhas que nenhum exército tomou. Ainda.' },
    { id:'portal', type:'site', name:'Portal Ancestral', img:'site_ancient_portal.webp',
      lat:-21.7639, lng:-41.3338, points:180,
      boss:{ name:'Sentinela de Cristal', kind:'Monstro', rarity:'chefe', img:'boss_crystal_sentinel.webp', hp:195, atk:21, xp:150, gold:200 },
      desc:'Um arco de pedra que humilha o segundo horizonte.' }
  ];

  /* Raridade manda no tempo de spawn: quanto mais raro, mais demora
     para outro aparecer no mesmo ponto. Chefe é conquista única. */
  var RARITY = {
    comum:   { label:'Comum',   respawn:60 },
    incomum: { label:'Incomum', respawn:120 },
    raro:    { label:'Raro',    respawn:240 },
    epico:   { label:'Épico',   respawn:480 },
    chefe:   { label:'Chefe',   respawn:0 }
  };
  function rarityOf(n) { return RARITY[n.rarity] || RARITY.comum; }
  function fmtSecs(secs) {
    secs = Math.max(0, Math.ceil(secs));
    if (secs < 60) return secs + 's';
    var m = Math.floor(secs / 60), r = secs % 60;
    return r ? m + ' min ' + r + 's' : m + ' min';
  }
  function fmtCountdown(secs) {
    secs = Math.max(0, Math.ceil(secs));
    if (secs < 60) return secs + 's';
    var m = Math.floor(secs / 60), r = secs % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  /* Spawns ancorados em lugares reais do mapa (POIs do OpenStreetMap):
     bar/restaurante, igreja, farmácia etc. viram pontos fixos de recurso
     ou monstro — quem aprende os lugares joga com estratégia. */
  var POI_NODES = [];
  var WORLD_NODES = []; // spawns do mundo ao redor do herói (raio de 500 m+)
  var TRAVEL_NODE = null; // destino marcado pressionando o mapa
  var POI_CACHE_PREFIX = '2horizon-poi-v2:';

  /* Serviços de lugares reais: o ponto deixa de ser só coleta e vira
     rotina de cidade de RPG (curar, treinar, descansar...). Valores
     reais no cartão antes de confirmar; recarga própria por ponto,
     guardada no save como cooldowns[id + ':service']. */
  var SERVICES = {
    heal:   { label:'Curar',          emoji:'🏥', gold:25, cd:20 * 60,
              effect:'restaura toda a vida', desc:'Atendimento completo: sua vida volta ao máximo.' },
    train:  { label:'Treinar',        emoji:'🎓', energy:20, xp:25, cd:30 * 60,
              effect:'+25 XP', desc:'Aula e treino guiado para o herói evoluir.' },
    study:  { label:'Estudar',        emoji:'📚', energy:10, xp:20, cd:60 * 60,
              effect:'+20 XP', desc:'Estudo calmo entre livros e relíquias: conhecimento vira experiência.' },
    patrol: { label:'Fazer patrulha', emoji:'🚓', energy:30, goldReward:35, xp:15, cd:60 * 60,
              effect:'+35 de ouro e +15 XP', desc:'Uma ronda ajudando a cidade — e a cidade retribui.' },
    rest:   { label:'Descansar',      emoji:'🛏️', gold:50, cd:4 * 60 * 60,
              effect:'energia de jornada cheia (600⚡)', desc:'Uma noite de sono de verdade: acorda com a energia cheia.' },
    gym:    { label:'Treino pesado',  emoji:'🏋️', energy:40, xp:40, cd:60 * 60,
              effect:'+40 XP', desc:'Treino puxado, daqueles que rendem — mas cansa.' },
    market: { label:'Comprar ração',  emoji:'🛒', gold:20, cd:0,
              effect:'+1 Ração de Viagem (+60⚡ ao usar)', desc:'Prateleiras cheias: compre ração para a jornada.' },
    forge:  { label:'Forjar lingote', emoji:'⚒️', gold:10, iron:2, xp:4, cd:0,
              effect:'+1 Lingote e +4 XP', desc:'A forja transforma seu ferro bruto em lingote, sem gastar madeira.' },
    visit:  { label:'Visitar marco',  emoji:'🏛️', energy:10, xp:15, cd:2 * 60 * 60,
              effect:'+15 XP', desc:'Um ponto famoso do mapa real. Visitar rende experiência — e quem domina o marco manda na região.' }
  };
  function serviceOf(n) { return n && n.service ? SERVICES[n.service] : null; }
  function serviceCdLeft(n) {
    return Math.ceil(((S.cooldowns[n.id + ':service'] || 0) - Date.now()) / 1000);
  }
  function serviceBlock(n) {
    var sv = serviceOf(n);
    if (!sv) return 'Serviço indisponível.';
    var cd = serviceCdLeft(n);
    if (cd > 0) return 'Em recarga — volta em ' + fmtCountdown(cd) + '.';
    if (n.service === 'heal' && S.hp >= maxHp()) return 'Sua vida já está cheia.';
    if (n.service === 'rest' && S.energy >= ENERGY_MAX) return 'Sua energia já está cheia.';
    if (sv.gold && S.gold < sv.gold) return 'Ouro insuficiente (precisa de ' + sv.gold + ', você tem ' + S.gold + ').';
    if (sv.energy && S.energy < sv.energy) return 'Energia insuficiente (precisa de ' + sv.energy + '⚡, você tem ' + S.energy + '⚡).';
    if (sv.iron && (S.inv.iron || 0) < sv.iron) return 'Ferro insuficiente (precisa de ' + sv.iron + '× Ferro, você tem ' + (S.inv.iron || 0) + ').';
    return null;
  }
  function serviceCostText(sv) {
    var parts = [];
    if (sv.gold) parts.push(sv.gold + ' de ouro');
    if (sv.energy) parts.push(sv.energy + '⚡');
    if (sv.iron) parts.push(sv.iron + '× Ferro');
    return parts.length ? parts.join(' + ') : 'grátis';
  }
  function allNodes() { var a = NODES.concat(POI_NODES, WORLD_NODES); if (TRAVEL_NODE) a.push(TRAVEL_NODE); return a; }

  /* Nações-continente (escolha no nível 3; 1-2 são aprendizado).
     Glacien é selada: evento futuro, ninguém jura nela ainda. */
  var NATIONS = [
    { id:'tawara', name:'Tawara', continent:'América', color:'#3fae5a', crest:'ui_brasoes_arvore.webp',
      motto:'O horizonte se conquista andando.', bonus:'+50% no bônus de descoberta',
      lore:'Exploradores que cruzaram o segundo horizonte primeiro — e ficaram. Mapa em branco aqui é convite, não medo.' },
    { id:'eldana', name:'Eldana', continent:'Europa', color:'#4a7dd4', crest:'ui_brasoes_espadas.webp',
      motto:'Juramento feito, juramento guardado.', bonus:'Marcos e campos decaem 2× mais devagar',
      lore:'As velhas guildas guardam as rotas, os sinos e os juramentos. Difícil de tomar, mais difícil de fazer cair.' },
    { id:'hikaria', name:'Hikaria', continent:'Ásia', color:'#d44a4a', crest:'ui_brasoes_dragao.webp',
      motto:'Disciplina é a primeira vitória.', bonus:'+50% de XP em treino e estudo',
      lore:'Impérios do sol nascente. Não corre: aperfeiçoa. Campos poucos, geométricos, quase inquebráveis.' },
    { id:'zahara', name:'Zahara', continent:'África', color:'#e0a33e', crest:'ui_brasoes_leao.webp',
      motto:'A terra lembra quem a respeita.', bonus:'+1 recurso em coletas da natureza',
      lore:'Reis e rainhas da savana, caravanas guiadas pelas estrelas. Conhece cada fonte, sombra e atalho.' },
    { id:'pelagia', name:'Pelagia', continent:'Oceania', color:'#2fb3a8', crest:'ui_brasoes_estrela.webp',
      motto:'O mar liga o que a terra separa.', bonus:'Caminhadas custam metade da energia',
      lore:'Povos do mar aberto que leem o céu como livro. Seus elos cruzam águas que ninguém ousa ligar.' },
    { id:'glacien', name:'Glacien', continent:'Antártida', color:'#cfe6f5', crest:'ui_brasoes_lua.webp', sealed:true,
      motto:'O silêncio guarda o fim do mundo.', bonus:'Nação selada',
      lore:'Nenhum juramento é aceito em Glacien — ainda. Sob o gelo dorme o primeiro portal.' }
  ];
  function nation(id) { return NATIONS.filter(function (n) { return n.id === id; })[0] || null; }
  function myNation() { return nation(S.nation); }
  /* Marcos: lugares reais importantes + locais especiais, disputados
     entre nações. Estado em S.marcos[id] = {owner, level, decayAt};
     chaves em S.keys[id]; elos em S.links = [[a,b],...]. Sem
     temporadas: o mundo é contínuo (decisão do Diretor). */
  function isMarco(n) { return !!n && (n.type === 'site' || !!n.service); }
  function marcoState(n) {
    if (!S.marcos[n.id]) {
      var owners = [null,'tawara','eldana','hikaria','zahara','pelagia'];
      var h = 0; for (var i = 0; i < n.id.length; i++) h = ((h << 5) - h + n.id.charCodeAt(i)) | 0;
      S.marcos[n.id] = { owner: n.type === 'site' ? null : owners[Math.abs(h) % owners.length],
        level: 1 + (Math.abs(h) % 3), decayAt: Date.now() + 3 * 24 * 3600 * 1000 };
    }
    var m = S.marcos[n.id];
    if (m.owner && m.decayAt < Date.now()) { m.owner = null; m.level = 1; }
    return m;
  }
  function marcoPoints(n) { var m = marcoState(n); return (n.points || 40) + m.level * 10; }
  function fieldList() {
    var fields = [], ids = {};
    S.links.forEach(function (l) { ids[l[0]] = 1; ids[l[1]] = 1; });
    var list = Object.keys(ids);
    function linked(a, b) { return S.links.some(function (l) {
      return (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a); }); }
    for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++)
      for (var k = j + 1; k < list.length; k++) {
        var a = list[i], b = list[j], c = list[k];
        if (linked(a,b) && linked(b,c) && linked(a,c)) fields.push([a,b,c]);
      }
    return fields;
  }
  function anchorPos(id) {
    var n = node(id); if (n) return nodePos(n);
    var built = S.buildings.filter(function (x) { return x.uid === id; })[0];
    return built ? { lat:built.lat, lng:built.lng } : null;
  }
  function anchorName(id) {
    var n = node(id); if (n) return n.name;
    var built = S.buildings.filter(function (x) { return x.uid === id; })[0];
    return built ? 'Posto de Fronteira (' + (built.place || '') + ')' : id;
  }
  function fieldAreaKm2(f) {
    var pts = f.map(anchorPos); if (pts.some(function (p) { return !p; })) return 0;
    var lat0 = pts[0].lat * Math.PI / 180, R = 6371;
    var xy = pts.map(function (p) { return [p.lng * Math.PI / 180 * R * Math.cos(lat0), p.lat * Math.PI / 180 * R]; });
    var area = 0;
    for (var i = 0; i < xy.length; i++) { var j = (i + 1) % xy.length;
      area += xy[i][0] * xy[j][1] - xy[j][0] * xy[i][1]; }
    return Math.abs(area / 2);
  }
  /* Regra do Diretor: região fechada vale 2 pontos por km² para a nação.
     Sobrepor o domínio de Casa da mesma nação: 1,5x por Casa sobreposta.
     Só Casa gera bônus; o resto pode sobrepor sem bônus. */
  function pointInField(p, f) {
    var pts = f.map(anchorPos); if (pts.some(function (x) { return !x; })) return false;
    var inside = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i].lng, yi = pts[i].lat, xj = pts[j].lng, yj = pts[j].lat;
      if (((yi > p.lat) !== (yj > p.lat)) &&
          (p.lng < (xj - xi) * (p.lat - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function fieldCasas(f) {
    if (!S.nation) return 0;
    var count = 0;
    (S.buildings || []).filter(function (x) { return x.id === 'camp'; }).forEach(function (c) {
      if (pointInField(c, f)) count++;
    });
    (S.rivalBuildings || []).filter(function (x) {
      return x.id === 'camp' && x.nation === S.nation;
    }).forEach(function (c) { if (pointInField(c, f)) count++; });
    return count;
  }
  function fieldPoints(f) {
    var mult = Math.pow(1.5, fieldCasas(f));
    return Math.round(fieldAreaKm2(f) * 2 * mult);
  }
  function conquestPoints() {
    var p = 0;
    Object.keys(S.marcos).forEach(function (id) {
      if (S.marcos[id].owner === S.nation && S.nation) { var n = node(id); if (n) p += marcoPoints(n); }
    });
    fieldList().forEach(function (f) { p += fieldPoints(f); });
    return p;
  }

  /* Esposas (regra do Diretor): cada uma com nome e lore própria. */
  var COMPANIONS = [
    { id:'knight', name:'Valéria', role:'Bárbara', img:'companion_knight.webp', portrait:'companion_knight_portrait.webp',
      bonus:'+15% HP e +20% Defesa', def:0.25, atk:3,
      lore:'Bárbara das fronteiras geladas, machado maior que o medo. Largou o clã para proteger uma pessoa só: você. Nenhum monstro passa por ela.' },
    { id:'mage', name:'Luna', role:'Sacerdotisa', img:'companion_mage.webp', portrait:'companion_mage_portrait.webp',
      bonus:'+15% Ataque e +25% dano crítico', def:0, atk:7,
      lore:'Sacerdotisa dos templos de Hikaria que trocou o altar pela estrada. Diz que o mapa inteiro é uma oração esperando ser caminhada.' },
    { id:'archer', name:'Freya', role:'Exploradora', img:'companion_archer.webp', portrait:'companion_archer_portrait.webp',
      bonus:'+8 Precisão, +8 Esquiva, +5% crítico, +10 Velocidade', def:0.10, atk:5,
      lore:'Exploradora das florestas de Zahara, já mapeou lugares que nem nome têm. Escolheu você como o único destino que não quer deixar para trás.' }
  ];

  /* Aparência do herói (lote de arte 1): corpo inteiro para cartões e
     landing, retrato circular emoldurado para HUD/marcadores/menu. */
  var HEROES = {
    m01: { cat:'inicial', label:'Masculino', name:'Herói',  img:'hero_m01.webp', portrait:'hero_m01_portrait.webp' },
    f01: { cat:'inicial', label:'Feminino',  name:'Heroína', img:'hero_f01.webp', portrait:'hero_f01_portrait.webp' },
    m02: { cat:'inicial', label:'Masculino', name:'Herói',  img:'hero_m02.webp', portrait:'hero_m02_portrait.webp' },
    f02: { cat:'inicial', label:'Feminino',  name:'Heroína', img:'hero_f02.webp', portrait:'hero_f02_portrait.webp' },
    m03: { cat:'inicial', label:'Masculino', name:'Herói',  img:'hero_m03.webp', portrait:'hero_m03_portrait.webp' },
    f03: { cat:'inicial', label:'Feminino', name:'Heroína', img:'hero_f03.webp', portrait:'hero_f03_portrait.webp' },
    cos_m01: { cat:'cosplay', label:'Pirata do Chapéu de Palha', name:'Cosplay', img:'cos_m01.webp', portrait:'cos_m01_portrait.webp' },
    cos_f01: { cat:'cosplay', label:'Pirata da Bandana', name:'Cosplay', img:'cos_f01.webp', portrait:'cos_f01_portrait.webp' },
    cos_m02: { cat:'cosplay', label:'Feiticeiro do Cachecol', name:'Cosplay', img:'cos_m02.webp', portrait:'cos_m02_portrait.webp' },
    cos_f02: { cat:'cosplay', label:'Feiticeira do Rabo de Cavalo', name:'Cosplay', img:'cos_f02.webp', portrait:'cos_f02_portrait.webp' },
    cos_m03: { cat:'cosplay', label:'Mago da Faixa', name:'Cosplay', img:'cos_m03.webp', portrait:'cos_m03_portrait.webp' },
    cos_f03: { cat:'cosplay', label:'Maga das Tranças', name:'Cosplay', img:'cos_f03.webp', portrait:'cos_f03_portrait.webp' }
  };

  var CRAFTS = [
    { id:'planks', out:'planks', cost:{ wood:2 },        name:'Serrar Tábuas' },
    { id:'bricks', out:'bricks', cost:{ stone:2 },       name:'Moldar Tijolos' },
    { id:'ingot',  out:'ingot',  cost:{ iron:2, wood:1 },name:'Fundir Lingote' },
    { id:'potion', out:'potion', cost:{ herb:2 },        name:'Preparar Poção de Vida' },
    { id:'ration', out:'ration', cost:{ herb:1, wood:1 },name:'Preparar Ração de Viagem (+60 de energia)' }
  ];

  var BUILDINGS = [
    { id:'camp', name:'Casa', hp:500, img:'build_base.webp', cost:{ planks:10, bricks:8, ingot:4 },
      points:50, produces:null, hidden:true,
      desc:'Sua base. É o edifício mais fortificável do jogo: atacar um acampamento é luta longa e mortal. Se cair, reconstruir custa caro.' },
    { id:'sawmill', name:'Serraria', hp:120, img:'place_moinho_vento.webp', cost:{ planks:4, stone:2 },
      points:60, produces:'wood', desc:'Produz madeira com o tempo.' },
    { id:'mine', name:'Mina', hp:160, img:'place_mina_cristais.webp', cost:{ planks:3, bricks:3 },
      points:80, produces:'iron', desc:'Produz ferro com o tempo.' },
    { id:'sanctuary', name:'Santuário', hp:140, img:'place_igreja_capela.webp', cost:{ bricks:4, crystal:1 },
      points:100, produces:'herb', desc:'Produz ervas e acalma o espírito.' },
    { id:'post', name:'Posto de Coleta', hp:140, img:'place_barraca_mercado.webp', cost:{ planks:5, ingot:1 },
      points:90, produces:'stone', desc:'Coleta pedra automaticamente.' },
    { id:'frontier', name:'Posto de Fronteira', hp:260, img:'place_torre_vigia.webp', cost:{ planks:6, bricks:4, ingot:1 },
      points:80, produces:null, max:2,
      desc:'Âncora de conquista: ligue até 2 postos a um monumento para fechar a região para sua nação (2 pts por km²).' },
    { id:'tower', name:'Torre de Vigia', hp:220, img:'place_torre_vigia.webp', cost:{ bricks:6, ingot:2 },
      points:140, produces:'crystal', desc:'Vigia o território e atrai cristais.' },
    { id:'portal', name:'Portal Gêmeo', hp:300, img:'place_portal_ruinas.webp', cost:{ bricks:6, crystal:3, ingot:2 },
      points:160, produces:null, max:2,
      desc:'Entre e escolha onde sair: a rede liga os portais de todos os jogadores pelo mundo. Custo em energia pela distância.' }
  ];

  var MISSIONS = [
    { id:'collect5', name:'Primeiras coletas', desc:'Colete recursos 5 vezes.', goal:5, reward:{ gold:30 } },
    { id:'win3', name:'Caçador de monstros', desc:'Vença 3 batalhas.', goal:3, reward:{ gold:50, ration:1 } },
    { id:'build1', name:'Fundador', desc:'Construa sua primeira construção.', goal:1, reward:{ gold:60 } },
    { id:'site1', name:'Senhor de um local', desc:'Reivindique 1 local especial.', goal:1, reward:{ gold:150, ration:2 } }
  ];

  function freshState() {
    return {
      level:1, xp:0, hp:100, gold:40, attrAlloc:{}, energy:ENERGY_MAX, energyTs:Date.now(),
      pos:'camp', companion:'knight', hero:'m', spawn:null,
      inv:{ wood:0, stone:0, iron:0, herb:0, crystal:0, planks:0, bricks:0, ingot:0, potion:1, ration:2 },
      buildings:[], sites:[], cooldowns:{}, progress:{ collect5:0, win3:0, build1:0, site1:0 },
      claimedMissions:[], rivals:{ Kael:180, Lyra:240, Bram:130 }, rivalTs:Date.now(),
      nation:null, marcos:{}, keys:{}, links:[], discovered:{},
      produceTs:Date.now(), expedition:null, log:[]
    };
  }
  /* Sem visitante e sem save no navegador (regra do Diretor):
     tudo vive na nuvem, para evitar hack. */
  var S = freshState();
  

  var rivalSel = null, selectedId = S.pos, sheet = null, map = null, heroMarker = null, companionMarker = null, nodeMarkers = {}, choosingSpawn = false;
  if (!S.cooldowns) S.cooldowns = {};
  if (!S.progress) S.progress = { collect5:0, win3:0, build1:0, site1:0 };
  if (!S.sites) S.sites = [];
  if (!S.buildings) S.buildings = [];
  /* Construção fica onde foi construída, é visível para todos e pode
     ser destruída (regra do Diretor). Saves antigos: ids viram objetos
     no Acampamento. */
  S.buildings = S.buildings.map(function (b, i) {
    if (typeof b === 'string') {
      var tpl = BUILDINGS.filter(function (x) { return x.id === b; })[0];
      return { id:b, lat:CENTER[0] + 0.0016 * (i % 2 ? -1 : 1), lng:CENTER[1] + 0.0012,
        hp: tpl ? tpl.hp : 100, place:'Acampamento' };
    }
    return b;
  });
  if (!S.stats) S.stats = { buildingsDestroyed:0, marcosDominated:0 };
  if (!S.rivalBuildings) {
    S.rivalBuildings = [
      { id:'tower', owner:'Kael', nation:'eldana', lat:CENTER[0]+0.004, lng:CENTER[1]-0.003, hp:220, place:'perto da Fortaleza' },
      { id:'mine', owner:'Lyra', nation:'hikaria', lat:CENTER[0]-0.004, lng:CENTER[1]+0.004, hp:160, place:'perto do Templo da Lua' },
      { id:'sawmill', owner:'Bram', nation:'zahara', lat:CENTER[0]+0.003, lng:CENTER[1]+0.005, hp:120, place:'perto da Guilda Antiga' },
      { id:'post', owner:'Kael', nation:'eldana', lat:CENTER[0]-0.005, lng:CENTER[1]-0.004, hp:140, place:'perto do Portal Ancestral' }
    ];
  }
  if (!S.claimedMissions) S.claimedMissions = [];
  if (!S.log) S.log = [];
  if (!S.marcos) S.marcos = {};
  if (!S.keys) S.keys = {};
  if (!S.links) S.links = [];
  if (!S.discovered) S.discovered = {};
  if (!HEROES[S.hero]) S.hero = S.hero === 'f' ? 'f01' : 'm01';
  var mapReady = false; // estilo do mapa carregado (fontes da rota prontas)

  var account = null, cloudTimer = null, serverPlayers = null, serverNations = null;
  var onlineCount = 1;
  var portalFrom = null;
  function save() {
    if (account) {
      clearTimeout(cloudTimer);
      cloudTimer = setTimeout(function () {
        var payload = Object.assign({}, S); delete payload.rivalBuildings;
        fetch('/api/save', { method:'PUT', credentials:'same-origin',
          headers:{ 'content-type':'application/json' },
          body: JSON.stringify({ state:payload }) })
          .then(function (r) {
            if (!r.ok) return r.json().then(function (d) {
              toast('⚠️ ' + (d.error || 'O servidor recusou o save.'));
            });
          }).catch(function () {});
      }, 1500);
    }
  }
  function api(path, opts) {
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
    return fetch('/api/' + path, Object.assign({ credentials:'same-origin',
      signal: ctrl ? ctrl.signal : undefined,
      headers:{ 'content-type':'application/json' } }, opts || {}))
      .then(function (r) { if (timer) clearTimeout(timer); return r; },
            function (e) { if (timer) clearTimeout(timer);
              throw new Error('Sem resposta do servidor. Confira a conexão e tente de novo.'); })
      .then(function (r) { return r.json().then(function (d) {
        if (!r.ok) throw new Error(d.error || 'Erro. Tente de novo.');
        return d;
      }); });
  }
  function showGate(show) {
    var gate = document.getElementById('login-gate');
    if (gate) gate.hidden = !show;
  }
  function checkVersion() {
    fetch('/version.json?t=' + Date.now(), { cache:'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.version && d.version !== GAME_VERSION) {
          toast('🔄 Nova versão ' + d.version + ' disponível. Feche e abra o jogo para atualizar.');
        }
      }).catch(function () {});
  }
  function enterGame(username, cloudSave) {
    checkVersion();
    account = { username: username };
    if (cloudSave && cloudSave.state && cloudSave.state.level) {
      S = Object.assign(freshState(), cloudSave.state);
      addLog('☁️ Save da nuvem carregado. Bem-vindo de volta, <b>' + esc(username) + '</b>!');
    } else {
      S = freshState();
      addLog('☁️ Bem-vindo ao 2Horizon, <b>' + esc(username) + '</b>! Seu personagem vive na nuvem.');
      save();
    }
    S.level = levelTenths() / 10;
    if (!S.attrAlloc) S.attrAlloc = {};
    gainXp(0);
    S.hp = Math.min(S.hp || maxHp(), maxHp());
    selectedId = S.pos || 'camp';
    if (!S.heroName) {
      var cm = document.getElementById('create-modal');
      if (cm) cm.hidden = false;
    }
    showGate(false);
    document.body.classList.add('entered');
    refreshWorld(); initSpawn(); render(); loadWorld();
    if (map && S.spawn) { var hp = heroPos(); map.jumpTo({ center:[hp.lng, hp.lat], zoom:15 }); }
    if (S.spawn) fetchPois();
  }
  function loadAccount() {
    api('me').then(function (d) {
      if (!d.user) { showGate(true); return; }
      enterGame(d.user.username, d.save);
    }).catch(function () { showGate(true); });
  }
  function gateAuth(action) {
    var user = ((document.getElementById('gate-user') || {}).value || '').trim().toLowerCase();
    var pass = (document.getElementById('gate-pass') || {}).value || '';
    var msg = document.getElementById('gate-msg');
    if (msg) msg.textContent = action === 'register' ? '⏳ Criando conta…' : '⏳ Entrando…';
    api(action, { method:'POST', body: JSON.stringify({ username:user, password:pass }) })
      .then(function (d) {
        if (d.recoveryCode) alert('Conta criada! Seu código de recuperação (guarde print):\n\n' + d.recoveryCode +
          '\n\nSem ele, senha esquecida = conta perdida.');
        return api('me');
      })
      .then(function (d) { if (msg) msg.textContent = ''; enterGame(d.user.username, d.save); })
      .catch(function (e) { if (msg) msg.textContent = '⚠️ ' + e.message; });
  }
  function node(id) { return allNodes().filter(function (n) { return n.id === id; })[0]; }
  /* Nível decimal XX.X (regra do Diretor): máximo 50.0, guardado em
     décimos para não quebrar. Atributos crescem a cada décimo. */
  var LEVEL_MAX_TENTHS = 500;
  function levelTenths() { return Math.max(10, Math.min(LEVEL_MAX_TENTHS, Math.round((S.level || 1) * 10))); }
  function fmtLevel(v) { return (Math.round((v == null ? S.level : v) * 10) / 10).toFixed(1); }
  function xpNext() {
    if (levelTenths() >= LEVEL_MAX_TENTHS) return Infinity;
    var L = Math.floor(levelTenths() / 10);
    return Math.round(6 + 3 * L + 0.35 * L * L);
  }
  function heroAttrs() {
    var L = levelTenths() / 10, g = L - 1;
    var a = {
      hp: Math.round(100 + 14 * g),
      atk: 12 + 2.2 * g,
      def: 2 + 0.9 * g,
      prec: 20 + 0.8 * g,
      esq: 10 + 0.6 * g,
      critDmg: 150 + g,
      critChance: 5 + 0.25 * g,
      sorte: 10 + 0.5 * g,
      /* Velocidade: só o tempo de caminhar até o objetivo.
         Equipamentos mexem um pouco; montaria, de forma pesada. */
      velocidade: 100 + 0.4 * g
    };
    if (S.companion === 'knight') { a.hp = Math.round(a.hp * 1.15); a.def *= 1.20; }
    if (S.companion === 'mage') { a.atk *= 1.15; a.critDmg += 25; }
    if (S.companion === 'archer') { a.prec += 8; a.esq += 8; a.critChance += 5; a.velocidade += 10; }
    return a;
  }
  function maxHp() { return heroAttrs().hp; }
  /* Monstros com nível e perfil por espécie (espelho do servidor).
     O ponto do mapa varia o nível de forma fixa: todo jogador vê o
     mesmo monstro no mesmo lugar. Elite: borda dourada, +5.0, saque x3. */
  var SPECIES = {
    slime:    { base:1,   hp:0.8,  atk:0.7,  def:0.5, prec:15, esq:12, crit:5,  rar:1 },
    bat:      { base:1.5, hp:0.7,  atk:0.8,  def:0.4, prec:22, esq:28, crit:8,  rar:1 },
    mushroom: { base:2,   hp:1.2,  atk:0.7,  def:0.8, prec:16, esq:8,  crit:5,  rar:1 },
    boar:     { base:2.5, hp:1.0,  atk:1.2,  def:0.7, prec:18, esq:10, crit:8,  rar:1 },
    goblin:   { base:3,   hp:0.9,  atk:0.95, def:0.6, prec:24, esq:20, crit:15, rar:1.4 },
    wolf:     { base:4,   hp:0.95, atk:1.1,  def:0.6, prec:26, esq:22, crit:12, rar:1.4 },
    spider:   { base:6,   hp:0.85, atk:1.1,  def:0.6, prec:26, esq:26, crit:18, rar:2 },
    skeleton: { base:7,   hp:1.05, atk:1.0,  def:1.5, prec:20, esq:10, crit:10, rar:2 },
    flame:    { base:10,  hp:0.9,  atk:1.5,  def:0.7, prec:24, esq:16, crit:15, rar:3 },
    golem:    { base:12,  hp:1.7,  atk:0.9,  def:1.8, prec:16, esq:4,  crit:5,  rar:3 }
  };
  function nodeHash(str) {
    var h = 0, t = String(str || '');
    for (var i = 0; i < t.length; i++) h = ((h << 5) - h + t.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function monsterStats(n) {
    var sp = SPECIES[n.speciesId || n.id] || SPECIES.slime;
    var hash = nodeHash(n.id);
    var level = Math.max(1, Math.round(sp.base * (0.8 + (hash % 51) / 100) * 10) / 10);
    var elite = hash % 20 === 0;
    if (elite) level = Math.round((level + 5) * 10) / 10;
    return {
      level: level, elite: elite,
      hp: Math.round((22 + 16 * level) * sp.hp),
      atk: Math.round((4 + 1.9 * level) * sp.atk),
      def: Math.round(0.7 * level * sp.def),
      prec: sp.prec, esq: sp.esq, crit: sp.crit,
      xp: Math.round((8 + 4 * level) * sp.rar * (elite ? 3 : 1)),
      gold: Math.round((6 + 3 * level) * sp.rar * (elite ? 3 : 1))
    };
  }
  function companion() { return COMPANIONS.filter(function (c) { return c.id === S.companion; })[0]; }
  function hero() { return HEROES[S.hero] || HEROES[S.hero === 'f' ? 'f01' : 'm01']; }
  // Nascimento: grade grossa (~1 km) — a posição exata nunca é guardada.
  function snap(lat, lng) {
    var g = 0.008;
    return { lat: Math.round(lat / g) * g, lng: Math.round(lng / g) * g };
  }
  function spawnCenter() { return S.spawn || { lat: CENTER[0], lng: CENTER[1] }; }
  function nodePos(n) {
    if (n.poi || n.world || n.type === 'travel') return { lat: n.lat, lng: n.lng }; // posição própria
    var c = spawnCenter();
    return { lat: c.lat + (n.lat - CENTER[0]), lng: c.lng + (n.lng - CENTER[1]) };
  }
  function haversineM(a, b) {
    var R = 6371000, dLa = (b.lat - a.lat) * Math.PI / 180, dLo = (b.lng - a.lng) * Math.PI / 180;
    var h = Math.sin(dLa/2)*Math.sin(dLa/2) +
      Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLo/2)*Math.sin(dLo/2);
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  }
  function dist(a, b) {
    var pa = nodePos(a), pb = nodePos(b);
    var R = 6371000, dLa = (pb.lat - pa.lat) * Math.PI / 180, dLo = (pb.lng - pa.lng) * Math.PI / 180;
    var h = Math.sin(dLa/2)*Math.sin(dLa/2) +
      Math.cos(pa.lat*Math.PI/180)*Math.cos(pb.lat*Math.PI/180)*Math.sin(dLo/2)*Math.sin(dLo/2);
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  }
  function heroPos() {
    if (battleState && battleState.nodeId) {
      var bn = node(battleState.nodeId);
      if (bn) { var bp = nodePos(bn); return { lat: bp.lat, lng: bp.lng - 0.00055 }; }
    }
    return expeditionPos() || S.heroAt || nodePos(node(S.pos) || node('camp'));
  }
  function distFromHero(n) { return haversineM(heroPos(), nodePos(n)); }
  function energyCost(m) { return Math.ceil(m / 10); }
  function tickEnergy() {
    var now = Date.now(), gained = Math.floor((now - S.energyTs) / REGEN_MS);
    if (gained > 0) {
      S.energy = Math.min(ENERGY_MAX, S.energy + gained);
      S.energyTs = S.energy >= ENERGY_MAX ? now : S.energyTs + gained * REGEN_MS;
    }
    /* Vida regenera devagar: +1 por minuto, mesmo com o jogo fechado. */
    if (!S.hpTs) S.hpTs = now;
    var healed = Math.floor((now - S.hpTs) / 60000);
    if (healed > 0) {
      S.hp = Math.min(maxHp(), S.hp + healed);
      S.hpTs = S.hp >= maxHp() ? now : S.hpTs + healed * 60000;
    }
  }
  function tickWorld() {
    tickEnergy();
    var now = Date.now();
    var rivalGain = Math.floor((now - S.rivalTs) / 120000); // rivais avançam devagar
    if (rivalGain > 0) {
      Object.keys(S.rivals).forEach(function (k) { S.rivals[k] += rivalGain * (2 + Math.floor(Math.random()*4)); });
      S.rivalTs = now;
      if (S.buildings.length && Math.random() < 0.35) {
        var target = S.buildings[Math.floor(Math.random() * S.buildings.length)];
        var tpl2 = BUILDINGS.filter(function (x) { return x.id === target.id; })[0];
        var dmg = Math.max(2, 8 + Math.floor(Math.random() * 18) - ((target.level || 1) - 1) * 4);
        target.hp -= dmg;
        if (target.hp <= 0) {
          S.buildings = S.buildings.filter(function (x) { return x !== target; });
          if (target.uid) S.links = S.links.filter(function (l) { return l[0] !== target.uid && l[1] !== target.uid; });
          addLog('💥 Sua <b>' + tpl2.name + '</b> em ' + esc(target.place || 'território') +
            ' foi <b>destruída</b> por rivais! Reconstrua onde quiser.');
          toast('💥 ' + tpl2.name + ' destruída!', tpl2.img);
        } else {
          addLog('⚠️ Rivais atacaram sua <b>' + tpl2.name + '</b> (-' + dmg + ' de vida, restam ' + target.hp + '). Repare em Construir.');
        }
        save();
      }
    }
    var mins = Math.floor((now - S.produceTs) / 60000);
    if (mins > 0 && S.buildings.length) {
      var made = [];
      S.buildings.forEach(function (built) {
        var b = BUILDINGS.filter(function (x) { return x.id === built.id; })[0];
        if (b && b.produces) { var q = Math.min(mins * (built.level || 1), 30); S.inv[b.produces] += q; made.push(q + '× ' + RES[b.produces].name); }
      });
      if (made.length) addLog('Suas construções produziram: <b>' + made.join(', ') + '</b>.');
      S.produceTs = now;
    } else if (mins > 0) { S.produceTs = now; }
  }
  function playerPoints() {
    var p = levelTenths() * 4;
    S.buildings.forEach(function (built) {
      var b = BUILDINGS.filter(function (x) { return x.id === built.id; })[0]; if (b) p += b.points;
    });
    S.sites.forEach(function (sid) { var n = node(sid); if (n) p += n.points; });
    p += conquestPoints();
    return p;
  }
  function addLog(html) {
    S.log.unshift(html); S.log = S.log.slice(0, 30); renderLog();
  }
  function toast(msg, img) {
    var box = document.getElementById('toasts');
    if (!box) return;
    while (box.children.length >= 3) box.removeChild(box.firstChild);
    var t = document.createElement('div');
    t.className = 'toast-item';
    t.innerHTML = (img ? '<img src="' + ART + img + '" alt="">' : '') + '<span></span>';
    t.querySelector('span').textContent = msg;
    box.appendChild(t);
    setTimeout(function () { t.classList.add('out'); }, 3100);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3500);
  }
  function gainXp(x) {
    S.xp += x;
    while (levelTenths() < LEVEL_MAX_TENTHS && S.xp >= xpNext()) {
      S.xp -= xpNext();
      var before = levelTenths();
      S.level = (before + 1) / 10;
      if ((before + 1) % 10 === 0) {
        S.hp = maxHp();
        addLog('⭐ <b>Nível ' + fmtLevel() + '!</b> Vida restaurada e atributos mais altos.');
        toast('Nível ' + fmtLevel() + ' alcançado!', hero().portrait);
      }
    }
    if (levelTenths() >= LEVEL_MAX_TENTHS) S.xp = 0;
  }
  function canPay(cost) {
    return Object.keys(cost).every(function (k) { return (S.inv[k] || 0) >= cost[k]; });
  }
  function pay(cost) { Object.keys(cost).forEach(function (k) { S.inv[k] -= cost[k]; }); }
  function costText(cost) {
    return Object.keys(cost).map(function (k) { return cost[k] + '× ' + RES[k].name; }).join(' + ');
  }

  // ---------- Ações ----------
  function travel(n, viaExpedition) {
    var d = distFromHero(n), cost = energyCost(d);
    if (viaExpedition) cost = Math.ceil(cost / 2);
    if (S.energy < cost) { toast('⚡ Energia insuficiente — descanse ou use uma ração (+60).'); return false; }
    S.energy -= cost; S.energyTs = Date.now();
    if (n.type === 'travel') { S.heroAt = { lat: n.lat, lng: n.lng }; }
    else { S.pos = n.id; S.heroAt = nodePos(n); }
    selectedId = n.id; discover(n);
    addLog('🧭 Você viajou para <b>' + n.name + '</b> (' + d + ' m, −' + cost + '⚡).');
    refreshWorld(); fetchPoisAroundHero();
    return true;
  }
  function startExpedition(n, pendingAct) {
    var d = distFromHero(n), cost = Math.ceil(energyCost(d) / (S.nation === 'pelagia' ? 4 : 2));
    if (S.energy < cost) { toast('⚡ Energia insuficiente para caminhar.'); return; }
    S.energy -= cost; S.energyTs = Date.now();
    var secs = Math.max(3, Math.min(60, Math.round(d / 25 * 100 / heroAttrs().velocidade)));
    var now = Date.now();
    S.expedition = { pendingAct: pendingAct || null, from: S.pos, to: n.id, fromPos: S.heroAt || nodePos(node(S.pos) || node('camp')), toPos: nodePos(n), toName: n.name, startedAt: now, endsAt: now + secs * 1000, total: secs * 1000 };
    addLog('🧭 Caminhando para <b>' + n.name + '</b> (' + d + ' m, −' + cost + '⚡, ~' + secs + 's).');
    save(); closeSheet(); render();
    if (map) {
      var a = S.expedition.fromPos || nodePos(node(S.expedition.from)), b = nodePos(n);
      map.easeTo({ center: [(a.lng + b.lng) / 2, (a.lat + b.lat) / 2], zoom: 15, duration: 600 });
    }
  }
  function finishExpedition() {
    var n = node(S.expedition.to) || TRAVEL_NODE ||
      { id:'travel-point', type:'travel', name:S.expedition.toName || 'Ponto escolhido',
        lat:S.expedition.toPos.lat, lng:S.expedition.toPos.lng, img:'marker_player_flag.webp' };
    var pendingAct = S.expedition.pendingAct;
    S.expedition = null;
    if (n.type === 'travel') { S.heroAt = { lat: n.lat, lng: n.lng }; }
    else { S.pos = n.id; S.heroAt = nodePos(n); }
    selectedId = n.id; discover(n);
    refreshWorld(); fetchPoisAroundHero();
    addLog('✅ Chegou: você chegou a <b>' + n.name + '</b>.');
    toast('Você chegou a ' + n.name, 'ui_map_compass.webp');
    save(); render();
    if (pendingAct === 'collect') { collect(n); return; }
    if (pendingAct === 'fight') { fightMonster(n); return; }
    /* Chegou: abre o cartão do local na hora, para agir sem caçar o ícone. */
    openSheet('node');
  }
  function discover(n) {
    if (!n || !n.id || S.discovered[n.id]) return;
    S.discovered[n.id] = 1;
    var bonus = S.nation === 'tawara' ? 15 : 10;
    S.gold += bonus;
    addLog('🧭 Descoberta: <b>' + esc(n.name) + '</b> +' + bonus + ' de ouro.');
  }
  function collect(n) {
    var now = Date.now();
    if ((S.cooldowns[n.id] || 0) > now) { toast('⏳ Este ponto precisa se recuperar um pouco.'); return; }
    var q = n.res === 'ration' ? 1 : 2 + Math.floor(Math.random() * 3) + (S.nation === 'zahara' ? 1 : 0);
    S.inv[n.res] += q; S.cooldowns[n.id] = now + 60000;
    S.progress.collect5++;
    gainXp(6);
    addLog('🎒 Coletou <b>' + q + '× ' + RES[n.res].name + '</b> em ' + n.name + '.');
    toast(RES[n.res].name + ' +' + q, RES[n.res].img);
    save(); render();
  }
  /* Batalha com duração real (regra do Diretor): ~15s comum até
     10min chefe. O herói encosta ao lado do marcador do monstro e o
     contato é discreto: tremidas e números de dano. O cálculo fino
     dos golpes será definido depois; por ora, o mesmo de antes,
     distribuído no tempo. */
  var battleState = null;
  function battleDurationMs(foe, tier) {
    if (tier === 'boss') return 10 * 60 * 1000;
    if (tier === 'epic') return 2 * 60 * 1000;
    if (tier === 'rare') return 45 * 1000;
    if (tier === 'guardian') return 60 * 1000;
    return 15 * 1000;
  }
  function battle(foe, foeName, onWin, opts) {
    opts = opts || {};
    if (battleState && Date.now() - battleState.startedAt > battleState.totalMs + 3000) endBattle();
    if (battleState) { toast('⚔️ Você já está em batalha!'); return; }
    var comp = companion();
    /* O servidor sorteia e decide; aqui só animamos o resultado. */
    api('battle', { method:'POST', body: JSON.stringify({
      foeId: opts.foeId, marcoId: opts.nodeId || null,
      wifeId: 'wife_' + S.companion }) })
    .then(function (result) { startBattle(foe, foeName, onWin, opts, comp, result); })
    .catch(function (e) { toast('⚠️ Batalha: ' + (e.message || 'sem conexão com o servidor.')); });
    return;
  }
  function startBattle(foe, foeName, onWin, opts, comp, result) {
    var steps = result.steps, won = result.won;
    foe = Object.assign({}, foe, { xp: result.xp, gold: result.gold, hp: result.foeHp || foe.hp, lootDouble: !!result.lootDouble, elite: !!result.elite });
    var totalMs = battleDurationMs(foe, opts.tier);
    closeSheet();
    battleState = { foe:foe, foeName:foeName, onWin:onWin, nodeId:opts.nodeId || null,
      steps:steps, idx:0, totalMs:totalMs, startedAt:Date.now(), won:won,
      foeHpNow:foe.hp, timer:null };
    addLog('⚔️ Batalha contra <b>' + foeName + '</b> (' + foe.hp + ' de vida), com a ' +
      comp.name + ' ao seu lado. Duração estimada: ' + fmtSecs(totalMs / 1000) + '.');
    closeSheet(); render(); renderBattleBar();
    battleState.timer = setInterval(battleTick, 250);
  }
  function battleTick() {
    if (!battleState) return;
    var b = battleState;
    var frac = Math.min(1, (Date.now() - b.startedAt) / b.totalMs);
    var target = Math.floor(frac * b.steps.length);
    while (b.idx < target && b.idx < b.steps.length) {
      var step = b.steps[b.idx++];
      if (step.side === 'foe') { b.foeHpNow = step.foeHp;
        hitEffect(b.nodeId, step.miss ? 'MISS' : (step.crit ? 'CRIT -' : '-') + step.dmg, 'foe'); }
      else { S.hp = Math.max(1, step.heroHp);
        hitEffect('__hero', step.miss ? 'MISS' : (step.crit ? 'CRIT -' : '-') + step.dmg, 'hero'); }
    }
    if (frac >= 1) {
      while (b.idx < b.steps.length) {
        var last = b.steps[b.idx++];
        if (last.side === 'foe') b.foeHpNow = last.foeHp;
        else S.hp = Math.max(1, last.heroHp);
      }
      endBattle();
      return;
    }
    renderHud(); renderBattleBar();
    if (b.nodeId && nodeMarkers[b.nodeId]) {
      var barEl = nodeMarkers[b.nodeId].getElement().querySelector('.hpbar i');
      if (barEl) barEl.style.width = Math.max(0, Math.round(b.foeHpNow / b.foe.hp * 100)) + '%';
    }
  }
  function hitEffect(targetId, text, side) {
    var el = null;
    if (targetId === '__hero' && heroMarker) el = heroMarker.getElement();
    else if (targetId && nodeMarkers[targetId]) el = nodeMarkers[targetId].getElement();
    if (!el) return;
    var pin = el.firstChild; if (!pin) return;
    pin.classList.remove('hit-shake'); void pin.offsetWidth; pin.classList.add('hit-shake');
    var floater = document.createElement('span');
    floater.className = 'dmg-float ' + side; floater.textContent = text;
    pin.appendChild(floater);
    setTimeout(function () { floater.remove(); }, 1100);
    ['💥','⚔️','✨'].forEach(function (emoji, i) {
      var burst = document.createElement('span');
      burst.className = 'hit-burst burst-' + i; burst.textContent = emoji;
      pin.appendChild(burst);
      setTimeout(function () { burst.remove(); }, 650);
    });
    var ring = document.createElement('span');
    ring.className = 'hit-ring'; pin.appendChild(ring);
    setTimeout(function () { ring.remove(); }, 550);
    document.body.classList.remove('battle-pulse'); void document.body.offsetWidth;
    document.body.classList.add('battle-pulse');
  }
  function renderBattleBar() {
    var bar = document.getElementById('battle-bar');
    if (!bar) return;
    if (!battleState) { bar.hidden = true; bar.innerHTML = ''; return; }
    var b = battleState;
    var left = Math.max(0, Math.ceil((b.totalMs - (Date.now() - b.startedAt)) / 1000));
    bar.hidden = false;
    bar.innerHTML = '<span>⚔️ <b>' + esc(b.foeName) + '</b> · vida ' + b.foeHpNow + '/' + b.foe.hp +
      ' · ' + fmtCountdown(left) + '</span>' +
      '<span class="track"><i style="width:' + Math.round(b.idx / b.steps.length * 100) + '%"></i></span>' +
      '<button class="btn btn-ghost" id="battle-flee" type="button">🏃 Fugir</button>';
    var flee = document.getElementById('battle-flee');
    if (flee) flee.addEventListener('click', function () {
      addLog('🏃 Você fugiu da batalha contra <b>' + esc(b.foeName) + '</b>.');
      clearInterval(b.timer); battleState = null; renderBattleBar(); save(); render();
    });
  }
  function endBattle() {
    var b = battleState; if (!b) return;
    clearInterval(b.timer); battleState = null; renderBattleBar();
    if (!b.won) {
      S.hp = 1; S.pos = 'camp'; S.heroAt = null; selectedId = 'camp';
      addLog('💀 <b>' + b.foeName + '</b> venceu. Você acordou no Acampamento com 1 de vida — descanse e tente de novo.');
      toast('Derrota… você voltou ao Acampamento.', 'scenery_campfire.webp');
    } else {
      S.gold += b.foe.gold; S.progress.win3++;
      gainXp(b.foe.xp);
      addLog('🏆 Vitória sobre <b>' + b.foeName + '</b>! +' + b.foe.gold + ' de ouro, +' + b.foe.xp + ' XP.');
      toast('Vitória! Ouro +' + b.foe.gold, 'guild_trophy.webp');
      var wn = node(b.nodeId); if (wn) wn._lootDouble = !!b.foe.lootDouble;
      if (b.onWin) b.onWin();
    }
    save(); render();
  }
  function fightMonster(n) {
    var now = Date.now(), species = n.species || n.name;
    if ((S.cooldowns[n.id] || 0) > now) {
      toast('💀 ' + species + ' está morto aqui — outro aparece em ' +
        fmtCountdown((S.cooldowns[n.id] - now) / 1000) + '.');
      return;
    }
    battle(n, species, function () {
      /* Morto fica no mapa com a caveira; outro da espécie só renasce
         depois do tempo de spawn da raridade dele. */
      var respawn = rarityOf(n).respawn || 60;
      S.cooldowns[n.id] = Date.now() + respawn * 1000;
      var loot = n.loot[Math.floor(Math.random() * n.loot.length)];
      var lootQ = 2 * (n._lootDouble ? 2 : 1);
      S.inv[loot] += lootQ;
      addLog('🎒 Saque: <b>' + lootQ + '× ' + RES[loot].name + '</b>' +
        (lootQ > 2 ? ' (🍀 Sorte: saque dobrado!)' : '') + '. 💀 O corpo fica aqui: outro ' +
        species + ' (' + rarityOf(n).label + ') aparece neste ponto em ' + fmtSecs(respawn) + '.');
    }, { nodeId:n.id, foeId:'mon_' + (n.speciesId || (NODES.filter(function (x) { return x.species === species; })[0] || {}).id || n.id), tier: n.rarity === 'epico' ? 'epic' : n.rarity === 'raro' ? 'rare' : n.rarity === 'chefe' ? 'boss' : 'normal' });
  }
  function claimSite(n) {
    if (S.sites.indexOf(n.id) >= 0) { toast('Este local já é seu. 🏰'); return; }
    battle(n.boss, n.boss.name + ' (guardião de ' + n.name + ')', function () {
      S.sites.push(n.id); S.progress.site1++;
      addLog('🏰 <b>' + n.name + '</b> agora é seu! +' + n.points + ' pontos de território.');
      toast(n.name + ' conquistado!', n.img);
    }, { nodeId:n.id, foeId:'boss_' + n.id, tier:'boss' });
  }
  function dominateMarco(n) {
    var ms = marcoState(n);
    var foe = { name:'Guardião do marco', hp: 40 + ms.level * 30, atk: 6 + ms.level * 4,
      xp: 20 + ms.level * 10, gold: 15 + ms.level * 10, img:'ui_marcadores_especiais_pvp.webp' };
    battle(foe, 'Guardião de ' + n.name, function () {
      var was = ms.owner;
      ms.owner = S.nation; ms.level = Math.max(1, ms.level - 1);
      ms.decayAt = Date.now() + (S.nation === 'eldana' ? 6 : 3) * 24 * 3600 * 1000;
      S.links = S.links.filter(function (l) { return l[0] !== n.id && l[1] !== n.id || was === S.nation; });
      addLog('🏰 <b>' + esc(n.name) + '</b> agora é de <b>' + myNation().name + '</b>!');
      toast('🏰 Marco conquistado!', myNation().crest);
      save(); render(); drawConquest();
    }, { nodeId:n.id, foeId:'guardian_marco', tier:'guardian' });
  }
  function reinforceMarco(n) {
    if (S.gold < 20) { toast('🪙 Ouro insuficiente (20).'); return; }
    var ms = marcoState(n);
    if (ms.level >= 5) { toast('🛡️ Marco já está no nível máximo (5).'); return; }
    S.gold -= 20; ms.level++;
    ms.decayAt = Date.now() + (S.nation === 'eldana' ? 6 : 3) * 24 * 3600 * 1000;
    addLog('🛡️ <b>' + esc(n.name) + '</b> reforçado para o nível ' + ms.level + '.');
    save(); render();
  }
  function rest(secs, pct) {
    if (S.resting) { toast('🔥 Você já está descansando.'); return; }
    if (S.hp >= maxHp()) { toast('Você já está com a vida cheia.'); return; }
    var healTo = Math.min(maxHp(), S.hp + Math.ceil(maxHp() * pct));
    S.resting = { endsAt: Date.now() + secs * 1000, healTo: healTo, total: secs * 1000 };
    addLog('🔥 Descansando em casa por ' + fmtSecs(secs) + ' — vida até ' + healTo + '.');
    toast('🔥 Descansando… ' + fmtSecs(secs));
    save(); render();
  }
  function finishRest() {
    if (!S.resting) return;
    S.hp = Math.max(S.hp, S.resting.healTo);
    S.resting = null;
    addLog('🔥 Descanso concluído. Vida: <b>' + S.hp + '/' + maxHp() + '</b>.');
    toast('🔥 Descanso concluído! Vida ' + S.hp + '/' + maxHp());
    save(); render();
  }
  function useItem(id) {
    if (id === 'ration') {
      if (S.inv.ration <= 0) return;
      if (S.energy >= ENERGY_MAX) { toast('Energia já está cheia.'); return; }
      S.inv.ration--; S.energy = Math.min(ENERGY_MAX, S.energy + 60); S.energyTs = Date.now();
      addLog('🍖 Ração de viagem: <b>+60⚡</b>.');
    } else if (id === 'potion') {
      if (S.inv.potion <= 0) return;
      if (S.hp >= maxHp()) { toast('Vida já está cheia.'); return; }
      S.inv.potion--; S.hp = Math.min(maxHp(), S.hp + 50);
      addLog('🧪 Poção de Vida: <b>+50 de vida</b>.');
    }
    save(); render();
  }
  function useService(n) {
    var sv = serviceOf(n);
    if (!sv || S.pos !== n.id || S.expedition) return;
    var block = serviceBlock(n);
    if (block) { toast('⏳ ' + block); return; }
    if (sv.gold) S.gold -= sv.gold;
    if (sv.energy) { S.energy -= sv.energy; S.energyTs = Date.now(); }
    if (sv.iron) S.inv.iron -= sv.iron;
    if (n.service === 'heal') S.hp = maxHp();
    if (n.service === 'rest') { S.energy = ENERGY_MAX; S.energyTs = Date.now(); }
    if (n.service === 'market') S.inv.ration++;
    if (n.service === 'forge') S.inv.ingot++;
    if (sv.goldReward) S.gold += sv.goldReward;
    if (sv.cd) S.cooldowns[n.id + ':service'] = Date.now() + sv.cd * 1000;
    if (sv.xp) gainXp(sv.xp);
    addLog(sv.emoji + ' <b>' + sv.label + '</b> em ' + esc(n.name) + ': ' + sv.effect +
      ' (custo: ' + serviceCostText(sv) + ').');
    toast(sv.label + ': ' + sv.effect, n.img);
    save(); render();
  }
  function craft(c) {
    if (!canPay(c.cost)) { toast('Faltam materiais: ' + costText(c.cost)); return; }
    pay(c.cost); S.inv[c.out]++; gainXp(4);
    addLog('🔨 Fabricou <b>1× ' + RES[c.out].name + '</b>.');
    toast(RES[c.out].name + ' +1', RES[c.out].img);
    save(); render();
  }
  var BUILDING_MAX_LEVEL = 5;
  function buildingMaxHp(tpl, built) { return Math.round(tpl.hp * (1 + 0.6 * ((built.level || 1) - 1))); }
  function upgradeCost(tpl, built) {
    var lvl = built.level || 1, cost = {};
    Object.keys(tpl.cost).forEach(function (k) { cost[k] = tpl.cost[k] * lvl; });
    return cost;
  }
  function buildingCap() { return 4 + Math.floor(levelTenths() / 50); }

  /* Círculos de segurança (50 m): ajudam a posicionar sem sobrepor.
     Verde = pode construir; vermelho = proibido. */
  function circlePolygon(lat, lng, radiusM) {
    var pts = [];
    for (var i = 0; i <= 48; i++) {
      var ang = (i / 48) * 2 * Math.PI;
      var dLat = (radiusM * Math.cos(ang)) / 111320;
      var dLng = (radiusM * Math.sin(ang)) / (111320 * Math.cos(lat * Math.PI / 180));
      pts.push([lng + dLng, lat + dLat]);
    }
    return pts;
  }
  function drawSafetyCircles(spot, forbidden) {
    if (!map || !map.getSource) return;
    var features = (S.buildings || []).concat(S.rivalBuildings || []).map(function (x) {
      return { type:'Feature', properties:{ kind:'existing' },
        geometry:{ type:'Polygon', coordinates:[circlePolygon(x.lat, x.lng, 50)] } };
    });
    if (spot) features.push({ type:'Feature',
      properties:{ kind: forbidden ? 'forbidden' : 'ok' },
      geometry:{ type:'Polygon', coordinates:[circlePolygon(spot.lat, spot.lng, 50)] } });
    var data = { type:'FeatureCollection', features:features };
    if (map.getSource('safety-circles')) { map.getSource('safety-circles').setData(data); return; }
    if (!map.isStyleLoaded || !map.isStyleLoaded()) return;
    map.addSource('safety-circles', { type:'geojson', data:data });
    map.addLayer({ id:'safety-circles-fill', type:'fill', source:'safety-circles',
      paint:{ 'fill-color':['match', ['get','kind'],
        'forbidden', '#e05252', 'ok', '#57c785', '#f2c94c'],
        'fill-opacity':0.22 } });
    map.addLayer({ id:'safety-circles-line', type:'line', source:'safety-circles',
      paint:{ 'line-color':['match', ['get','kind'],
        'forbidden', '#e05252', 'ok', '#57c785', '#f2c94c'],
        'line-width':2, 'line-dasharray':[2,1.5] } });
  }
  function clearSafetyCircles() {
    if (!map || !map.getSource || !map.getSource('safety-circles')) return;
    map.getSource('safety-circles').setData({ type:'FeatureCollection', features:[] });
  }
  var pendingBuild = null;
  function build(b) {
    var count = S.buildings.filter(function (x) { return x.id === b.id; }).length;
    if (count >= (b.max || 1)) { toast('Limite de ' + (b.max || 1) + ' por personagem.'); return; }
    if (S.expedition) { toast('🧭 Aguarde a caminhada chegar para construir.'); return; }
    if (S.buildings.length >= buildingCap()) {
      toast('🏗️ Limite de construções: ' + buildingCap() + ' no seu nível. Suba de nível para liberar mais.');
      return;
    }
    if (!canPay(b.cost)) { toast('Faltam materiais: ' + costText(b.cost)); return; }
    /* Toda construção: jogador toca no ponto exato e confirma. */
    pendingBuild = { tpl:b, lat:null, lng:null };
    closeSheet();
    document.getElementById('build-banner-text').textContent =
      '🏗️ Toque no mapa no ponto exato onde quer construir: ' + b.name + ' (mín. 50 m de outra construção).';
    document.getElementById('build-confirm').hidden = true;
    document.getElementById('build-banner').hidden = false;
    drawSafetyCircles(null, false);
    if (map) { var p = heroPos(); map.flyTo({ center:[p.lng, p.lat], zoom: Math.max(map.getZoom(), 15), duration: 700 }); }
  }
  function proposeBuildSpot(lat, lng) {
    if (!pendingBuild) return;
    pendingBuild.lat = lat; pendingBuild.lng = lng;
    var spot = { lat:lat, lng:lng };
    var all = (S.buildings || []).concat(S.rivalBuildings || []);
    var near = all.filter(function (x) { return haversineM(spot, x) < 50; })[0];
    var text = document.getElementById('build-banner-text');
    var confirmBtn = document.getElementById('build-confirm');
    drawSafetyCircles(spot, !!near);
    if (near) {
      text.textContent = '🚫 Muito perto de outra construção (' +
        Math.round(haversineM(spot, near)) + ' m). Mínimo 50 m — toque em outro ponto.';
      confirmBtn.hidden = true;
    } else {
      text.textContent = '🏗️ Construir ' + pendingBuild.tpl.name + ' aqui? Toque em outro ponto para ajustar.';
      confirmBtn.hidden = false;
    }
    if (map && window.maplibregl) {
      if (pendingMarker) pendingMarker.remove();
      var el = document.createElement('div');
      el.className = 'pending-pin'; el.textContent = '🏗️';
      pendingMarker = new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(map);
    }
  }
  function cancelBuild() {
    pendingBuild = null;
    clearSafetyCircles();
    if (pendingMarker) { pendingMarker.remove(); pendingMarker = null; }
    document.getElementById('build-banner').hidden = true;
  }
  function confirmBuild() {
    if (!pendingBuild || pendingBuild.lat == null) return;
    var b = pendingBuild.tpl;
    if (!canPay(b.cost)) { toast('Faltam materiais: ' + costText(b.cost)); cancelBuild(); return; }
    pay(b.cost);
    S.buildings.push({ uid:'b' + Date.now().toString(36), id:b.id,
      lat:pendingBuild.lat, lng:pendingBuild.lng, hp:b.hp, level:1,
      place:'ponto escolhido no mapa' });
    S.progress.build1++;
    if (S.buildings.length === 1) S.produceTs = Date.now();
    gainXp(20);
    addLog('🏗️ <b>' + b.name + '</b> construída no ponto escolhido, visível para todos — e eles podem destruí-la. +' + b.points + ' pts, ' + b.hp + ' de vida.');
    toast(b.name + ' pronta!', b.img);
    cancelBuild();
    save(); render();
  }
  function claimMission(m) {
    if (S.claimedMissions.indexOf(m.id) >= 0) return;
    if ((S.progress[m.id] || 0) < m.goal) return;
    S.claimedMissions.push(m.id);
    if (m.reward.gold) S.gold += m.reward.gold;
    if (m.reward.ration) S.inv.ration += m.reward.ration;
    addLog('📜 Missão <b>' + m.name + '</b> recompensada!');
    toast('Missão cumprida: ' + m.name, 'guild_trophy.webp');
    save(); render();
  }

  // ---------- Apresentação (layout claro, cartões inferiores) ----------
  // Slots de arte nova: quando os ícones chegarem em public/art/ com os
  // nomes abaixo, basta trocar o campo img de cada item pelo nome do slot
  // (sem sondagem automática, para não gerar 404 no console).
  //   logo_2horizon.webp (cabeçalho do menu, no lugar de bússola + texto)
  //   ui_menu_personagem.webp · ui_menu_inventario.webp · ui_menu_equipamento.webp
  //   ui_menu_construir.webp · ui_menu_missoes.webp · ui_menu_classificacoes.webp
  //   ui_menu_compendio.webp · ui_menu_wiki.webp · ui_menu_configuracoes.webp
  var MENU = [
    { id:'personagem',     label:'Personagem',     img:'hero_m01.webp',           slot:'ui_menu_personagem.webp',     portrait:true },
    { id:'inventario',     label:'Inventário',     img:'menu_inventario.webp' },
    { id:'equipamento',    label:'Equipamento',    img:'menu_equipamento.webp' },
    { id:'construir',      label:'Construir',      img:'menu_construir.webp' },
    { id:'oficina',        label:'Oficina',        img:'menu_oficina.webp' },
    { id:'missoes',        label:'Missões',        img:'menu_missoes.webp' },
    { id:'compendio',      label:'Compêndio',      img:'menu_compendio.webp' },
    { id:'wiki',           label:'Wiki',           img:'menu_wiki.webp' },
    { id:'nacoes',         label:'Nações',         img:'menu_nacoes.webp' },
    { id:'configuracoes',  label:'Configurações',  img:'menu_configuracoes.webp' }
  ];

  var TYPE_LABEL = { camp:'Acampamento', res:'Recurso', monster:'Monstro', site:'Local especial', service:'Serviço', travel:'Destino' };
  var COMPANION_LINES = {
    knight: '“Atrás do meu escudo, meu amor, você está seguro. Para onde vamos?”',
    mage: '“Sinto cristais por perto… ou é só o coração acelerado. Vamos explorar, amor!”',
    archer: '“Vi pegadas na trilha, amor. Se aparecer um monstro, eu atiro primeiro.”'
  };

  function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
  function pct(v, max) { return Math.max(0, Math.min(100, Math.round(v / max * 100))); }

  function renderHud() {
    tickEnergy();
    document.getElementById('hero-cluster').innerHTML =
      '<span class="hero-avatar"><img src="' + ART + hero().portrait + '" alt=""></span>' +
      '<span class="hero-meta">' +
        '<span class="hero-name"><span class="level-badge">Nv. ' + fmtLevel() + '</span>' +
        '<b>' + esc(S.heroName || hero().name) + '</b></span>' +
        '<span class="bar hp"><i style="width:' + pct(S.hp, maxHp()) + '%"></i>' +
        '<span>' + S.hp + ' / ' + maxHp() + '</span></span>' +
        '<span class="bar xp"><i style="width:' + pct(S.xp, xpNext()) + '%"></i>' +
        '<span>XP ' + S.xp + ' / ' + xpNext() + '</span></span>' +
      '</span>';
    document.getElementById('top-pills').innerHTML =
      '<button class="pill" id="pill-energy" type="button" title="Energia de jornada — toque para usar uma ração (+60)">' +
        '⚡ ' + S.energy + '<small>/ ' + ENERGY_MAX + '</small></button>' +
      '<button class="pill" id="pill-gold" type="button" title="Ouro — toque para ver a Competição">' +
        '<img src="' + ART + 'item_moedas_ouro.webp" alt="">' + S.gold + '<small>ouro</small></button>' +
      '<button class="pill" id="pill-online" type="button" title="Ver quem está online">🟢 ' + onlineCount + ' online</button>';
    document.getElementById('pill-energy').addEventListener('click', function () { useItem('ration'); });
    var po = document.getElementById('pill-online');
    if (po) po.addEventListener('click', function () { openSheet('online'); });
    document.getElementById('pill-gold').addEventListener('click', function () { openSheet('classificacoes'); });
    var claimable = MISSIONS.some(function (m) {
      return S.claimedMissions.indexOf(m.id) < 0 && (S.progress[m.id] || 0) >= m.goal;
    });
    document.getElementById('quest-dot').hidden = !claimable;
  }

  // ---------- Cartão inferior (bottom sheet) ----------
  function openSheet(kind) {
    if (battleState && (kind === 'node' || kind === 'resumo')) { toast('⚔️ Você está em batalha!'); return; }
    sheet = kind;
    document.getElementById('sheet-backdrop').hidden = false;
    renderSheet();
  }
  function closeSheet() {
    sheet = null;
    document.getElementById('sheet-backdrop').hidden = true;
    refreshMarkers();
  }
  function renderSheet() {
    if (!sheet) return;
    var c = document.getElementById('sheet-content');
    var html = '<button class="sheet-close" data-close type="button" aria-label="Fechar">✕</button>';
    if (sheet === 'menu') html += sheetMenu();
    else if (sheet === 'node') html += sheetNode(node(selectedId));
    else if (sheet === 'resumo') html += sheetResumo(node(selectedId));
    else if (sheet === 'rival') html += sheetRival();
    else if (sheet === 'companion') html += sheetCompanion();
    else if (sheet === 'perto') html += sheetPerto();
    else if (sheet === 'natela') html += sheetNaTela();
    else if (sheet === 'personagem') html += sheetPersonagem();
    else if (sheet === 'personalizar') html += sheetPersonalizar();
    else if (sheet === 'esposa') html += sheetEsposa();
    else if (sheet === 'amizades') { html += sheetAmizades(); loadFriendInfo(); }
    else if (sheet === 'online') html += sheetOnline();
    else if (sheet === 'inventario') html += sheetInventario();
    else if (sheet === 'equipamento') html += sheetEquipamento();
    else if (sheet === 'construir') html += sheetConstruir();
    else if (sheet === 'oficina') html += sheetOficina();
    else if (sheet === 'missoes') html += sheetMissoes();
    else if (sheet === 'classificacoes') html += sheetRanking();
    else if (sheet === 'compendio') html += sheetCompendio();
    else if (sheet === 'wiki') html += sheetWiki();
    else if (sheet === 'configuracoes') html += sheetConfig();
    else if (sheet === 'diario') html += sheetDiario();
    else if (sheet === 'nacoes') html += sheetNacoes();
    else if (sheet === 'cluster') html += sheetCluster();
    c.innerHTML = html;
    bindActions(c);
  }
  function screenHead(title) {
    return '<div class="screen-head"><button class="back-btn" data-open="menu" type="button">‹ Menu</button>' +
      '<h2>' + title + '</h2></div>';
  }

  function sheetMenu() {
    // Slot do logo: trocar bússola + texto por
    // '<img class="logo" src="' + ART + 'logo_2horizon.webp" alt="2Horizon">'
    var html = '<div class="menu-head">' +
      '<img class="logo" src="' + ART + 'logo_2horizon_icon.webp" alt="">' +
      '<span class="brand"><span class="two">2</span>Horizon</span>';
    html += '<span class="spacer"></span>' +
      '<span class="pill"><img src="' + ART + 'item_moedas_ouro.webp" alt="">' + S.gold +
      '<small>ouro</small></span>' +
      '<span class="pill pts-pill">' + playerPoints() + '<small>pts</small></span></div>';
    html += '<div class="quick-row">' +
      '<button class="btn btn-ghost" data-open="perto" type="button"><img src="' + ART + 'ui_map_compass.webp" alt="">Perto de você</button>' +
      '<button class="btn btn-ghost" data-open="diario" type="button"><img src="' + ART + 'scenery_signpost.webp" alt="">Diário</button>' +
      '<button class="btn btn-ghost" data-act="ration" type="button"><img src="' + ART + 'item_travel_ration.webp" alt="">Ração +60⚡ (' + S.inv.ration + ')</button>' +
      '<button class="btn btn-ghost" data-act="potion" type="button"><img src="' + ART + 'item_potion_hp.webp" alt="">Poção +50❤️ (' + S.inv.potion + ')</button>' +
      '</div>';
    html += '<div class="menu-grid">';
    MENU.forEach(function (m) {
      var img = m.id === 'personagem' ? hero().portrait : m.img;
      html += '<button class="menu-item" data-open="' + m.id + '" type="button">' +
        '<span class="disc' + (m.portrait ? ' portrait' : '') + '">' +
        '<img src="' + ART + img + '" alt=""></span>' + m.label + '</button>';
    });
    return html + '</div>' +
      '<p class="menu-footer">2Horizon · versão ' + GAME_VERSION + '<br>' +
      'Desenvolvedor <b>Mirolune</b> · programação e design Muse, ChatGPT, Gemini e Claude</p>';
  }



  function sheetRival() {
    var rb = rivalSel;
    if (!rb) return '<p class="muted">Construção não encontrada.</p>';
    var tpl = BUILDINGS.filter(function (x) { return x.id === rb.id; })[0] || {};
    var idx = (S.rivalBuildings || []).indexOf(rb);
    var d = Math.round(haversineM(heroPos(), rb));
    var reaction = S.reactions ? S.reactions[rb.owner] : null;
    return '<div class="entity-head"><span class="entity-art"><img src="' + ART + tpl.img + '" alt=""></span>' +
      '<div class="entity-title"><h2>' + esc(tpl.name) + ' de ' + esc(rb.ownerName || rb.owner) + '</h2>' +
      '<span class="type-chip">Nv. ' + (rb.level || 1) + ' · vida ' + rb.hp + '</span> ' +
      '<span class="type-chip">' + d + ' m</span></div></div>' +
      (rb.real ? '<a class="btn btn-ghost btn-block" href="/jogador/' + (rb.ownerPublicId || rb.owner) +
        '" target="_blank" rel="noopener">👀 Ver perfil do jogador</a>' : '') +
      '<div class="btn-row">' +
      '<button class="btn btn-ghost react-btn' + (reaction === 'like' ? ' liked' : '') +
      '" data-react="like|' + rb.owner + '" type="button">👍 Like</button>' +
      '<button class="btn btn-ghost react-btn' + (reaction === 'dislike' ? ' disliked' : '') +
      '" data-react="dislike|' + rb.owner + '" type="button">👎 Dislike</button></div>' +
      '<button class="btn btn-primary btn-block" data-attack-building="' + idx + '" type="button"' +
      (d > 250 ? ' disabled' : '') + '>' +
      (d > 250 ? 'Chegue perto para atacar (' + d + ' m)' : '⚔️ Atacar e destruir') + '</button>';
  }
  function sheetResumo(n) {
    var d = distFromHero(n), cost = energyCost(d), here = d <= 250 && !S.expedition;
    var action = '';
    if (S.expedition) action = '<p class="muted">🧭 Caminhando — aguarde a chegada.</p>';
    else if (!here) {
      var goLabel = n.type === 'res' ? '🎒 Ir e coletar ' + RES[n.res].name
        : n.type === 'monster' ? '⚔️ Ir e lutar' : '🚶 Caminhar até lá';
      var goAct = n.type === 'res' ? 'goto-collect' : n.type === 'monster' ? 'goto-fight'
        : d > 300 ? 'expedition' : 'travel';
      action = '<button class="btn btn-primary btn-block" data-act="' + goAct +
        '" type="button">' + goLabel + ' (' + (d > 300 ? Math.ceil(cost / 2) : cost) + '⚡)</button>';
    }
    else if (n.type === 'monster') {
      var mcd = Math.ceil(((S.cooldowns[n.id] || 0) - Date.now()) / 1000);
      var msr = monsterStats(n);
      action = '<p class="muted">' + (msr.elite ? '⭐ ELITE · ' : '') + esc(n.species || n.name) +
        ' Nv. ' + fmtLevel(msr.level) + ' · ' + rarityOf(n).label +
        ' · vida ' + msr.hp + ' · ataque ' + msr.atk + ' · defesa ' + msr.def +
        ' · ~' + msr.gold + ' ouro · ~' + msr.xp +
        ' XP · spawn ' + fmtSecs(rarityOf(n).respawn) + '</p>' +
        '<button class="btn btn-primary btn-block" data-act="fight" type="button"' +
        (mcd > 0 ? ' disabled' : '') + '>' +
        (mcd > 0 ? '💀 Morto — outro em ' + fmtCountdown(mcd) : '⚔️ Lutar agora') + '</button>';
    }
    else if (n.type === 'res') {
      var rcd = Math.ceil(((S.cooldowns[n.id] || 0) - Date.now()) / 1000);
      action = '<p class="muted">Rende ' + (n.res === 'ration' ? '1× ' : '2 a 4× ') +
        RES[n.res].name + ' · tempo de spawn 60s</p>' +
        '<button class="btn btn-primary btn-block" data-act="collect" type="button"' +
        (rcd > 0 ? ' disabled' : '') + '>' +
        (rcd > 0 ? '⏳ Recuperando… ' + rcd + 's' : '🎒 Coletar ' + RES[n.res].name) + '</button>';
    }
    else if (n.type === 'site') action =
      '<button class="btn btn-primary btn-block" data-act="claim" type="button">⚔️ Desafiar o guardião</button>';
    else if (serviceOf(n)) action =
      '<button class="btn btn-primary btn-block" data-act="service" type="button">' +
      serviceOf(n).emoji + ' ' + serviceOf(n).label + '</button>';
    return '<div class="entity-head"><span class="entity-art ' + n.type + '"><img src="' + ART + n.img + '" alt=""></span>' +
      '<div class="entity-title"><h2>' + esc(n.name) + '</h2>' +
      '<span class="type-chip">' + TYPE_LABEL[n.type] + '</span> ' +
      '<span class="type-chip">' + (here ? '📍 perto de você' : d + ' m') + '</span></div></div>' +
      action +
      '<button class="btn btn-ghost btn-block" data-open="node" type="button">ℹ️ Informações</button>';
  }
  function sheetNode(n) {
    var d = distFromHero(n), cost = energyCost(d), here = d <= 250 && !S.expedition;
    var owned = n.type === 'site' && S.sites.indexOf(n.id) >= 0;
    var dead = n.type === 'monster' && (S.cooldowns[n.id] || 0) > Date.now();
    var html = '<div class="entity-head">' +
      '<span class="entity-art ' + n.type + (dead ? ' dead' : '') + '"><img src="' + ART + n.img + '" alt="">' +
      (dead ? '<span class="dead-badge big">💀</span>' : '') + '</span>' +
      '<div class="entity-title"><h2>' + esc(n.name) + '</h2>' +
      '<span class="type-chip">' + TYPE_LABEL[n.type] + (owned ? ' · ✅ seu' : '') + '</span>' +
      (n.poi ? ' <span class="type-chip poi-chip">📍 ' + esc(n.poiLabel) + ' · lugar real</span>' : '') +
      (n.type === 'monster'
        ? ' <span class="type-chip rarity-' + n.rarity + '">' + rarityOf(n).label + '</span>' +
          ' <span class="type-chip">' + esc(n.kind) + '</span>' +
          (dead ? ' <span class="type-chip dead-chip">💀 Morto</span>' : '')
        : '') +
      '</div></div>' +
      '<p class="entity-desc">' + esc(n.desc) + '</p><div class="stat-pills">';
    if (here) html += '<span>📍 Você está aqui</span>';
    else {
      html += '<span>Distância <b>' + d + ' m</b></span>';
      if (d > 300) html += '<span>Caminhar <b>' + Math.ceil(cost / 2) + '⚡</b></span>';
      else html += '<span>Ir até lá <b>' + cost + '⚡</b></span>';
    }
    if (n.type === 'res') {
      var cd = Math.ceil(((S.cooldowns[n.id] || 0) - Date.now()) / 1000);
      html += '<span>rende <b>' + (n.res === 'ration' ? '1× ' : '2 a 4× ') + RES[n.res].name + '</b></span>' +
        (n.poi ? '<span>spawn fixo deste lugar</span>' : '');
      if (cd > 0) html += '<span>Recuperando: <b>' + cd + 's</b></span>';
    }
    if (n.type === 'monster') {
      var mcd = Math.ceil(((S.cooldowns[n.id] || 0) - Date.now()) / 1000);
      html += '<span>Espécie <b>' + esc(n.species || n.name) + '</b></span>' +
        '<span>Tipo <b>' + esc(n.kind) + '</b></span>' +
        '<span>Raridade <b>' + rarityOf(n).label + '</b></span>' +
        '<span>Nível <b>' + fmtLevel(monsterStats(n).level) + (monsterStats(n).elite ? ' ⭐ Elite' : '') + '</b></span>' +
        '<span>Vida <b>' + monsterStats(n).hp + '</b></span><span>Ataque <b>' + monsterStats(n).atk + '</b></span>' +
        '<span>Defesa <b>' + monsterStats(n).def + '</b></span>' +
        '<span>Esquiva <b>' + monsterStats(n).esq + '</b></span>' +
        '<span>Crítico <b>' + monsterStats(n).crit + '%</b></span>' +
        '<span>Recompensa <b>~' + monsterStats(n).gold + ' ouro · ~' + monsterStats(n).xp + ' XP</b></span>' +
        '<span>Tempo de spawn <b>' + fmtSecs(rarityOf(n).respawn) + '</b></span>';
      if (mcd > 0) html += '<span>💀 Morto — outro aparece em <b>' + fmtCountdown(mcd) + '</b></span>';
      if (n.poi) html += '<span>spawn fixo deste lugar</span>';
    }
    if (n.type === 'site') html += '<span>Território <b>' + n.points + ' pts</b></span>';
    var sv0 = serviceOf(n);
    if (sv0) {
      var scd = serviceCdLeft(n);
      html += '<span>Serviço <b>' + sv0.emoji + ' ' + sv0.label + '</b></span>' +
        '<span>Efeito <b>' + sv0.effect + '</b></span>' +
        '<span>Custa <b>' + serviceCostText(sv0) + '</b></span>' +
        (sv0.cd ? '<span>Recarga <b>' + fmtSecs(sv0.cd) + '</b></span>' : '<span>Sem recarga</span>') +
        (scd > 0 ? '<span>⏳ Volta em <b>' + fmtCountdown(scd) + '</b></span>' : '');
    }
    html += '</div>';
    if (n.type === 'monster') {
      html += '<div class="mini-bar"><i style="width:' + (dead ? 0 : 100) + '%"></i></div>' +
        '<p class="muted">' + (dead
          ? '💀 Este ' + esc(n.species || n.name) + ' está morto. Outro da espécie renasce aqui em ' +
            fmtCountdown(((S.cooldowns[n.id] || 0) - Date.now()) / 1000) +
            ' (tempo de spawn ' + fmtSecs(rarityOf(n).respawn) + ' pela raridade ' + rarityOf(n).label + ').'
          : 'Vida do monstro: ' + monsterStats(n).hp + ' · a sua: ' + S.hp + '/' + maxHp() +
            ' · esposa: ' + companion().name + ' (' + companion().bonus + ')') + '</p>';
    }
    if (n.type === 'site') {
      html += '<div class="boss-row"><img src="' + ART + n.boss.img + '" alt="">' +
        '<div class="grow"><b>Guardião: ' + esc(n.boss.name) + '</b>' +
        '<small>' + esc(n.boss.kind) + ' · raridade <b>Chefe</b> · Vida ' + n.boss.hp + ' · ataque ' + n.boss.atk +
        ' · recompensa ' + n.boss.gold + ' ouro, ' + n.boss.xp + ' XP · não renasce: conquista única</small></div></div>';
    }
    if (isMarco(n)) {
      var ms = marcoState(n), mo = nation(ms.owner);
      html += '<div class="boss-row"><img src="' + ART + (mo ? mo.crest : 'ui_marcadores_especiais_ponto_interesse.webp') + '" alt="">' +
        '<div class="grow"><b>Marco ' + (mo ? 'de <span style="color:' + mo.color + '">' + mo.name + '</span>' : 'neutro') +
        ' · nível ' + ms.level + '</b><small>' + marcoPoints(n) + ' pts · suas chaves: ' + (S.keys[n.id] || 0) +
        (mo ? ' · decai em ' + fmtSecs((ms.decayAt - Date.now()) / 1000) : ' · domine para a sua nação') +
        '</small></div></div>';
      if (here && S.nation && ms.owner === S.nation) {
        var targets = allNodes().filter(function (t) {
          return t.id !== n.id && isMarco(t) && marcoState(t).owner === S.nation &&
            (S.keys[t.id] || 0) > 0 && !S.links.some(function (l) {
              return (l[0] === n.id && l[1] === t.id) || (l[0] === t.id && l[1] === n.id); });
        });
        targets.forEach(function (t) {
          var td = Math.round(haversineM(nodePos(n), nodePos(t)));
          html += '<button class="btn btn-ghost btn-block" data-link="' + t.id + '" type="button">' +
            '🔗 Ligar elo a ' + esc(t.name) + ' (' + td + ' m · ' + Math.ceil(td / 50) + '⚡ · usa 1 chave)</button>';
        });
      }
    }
    if (S.expedition) {
      html += '<p class="muted">🚶 Caminhando para <b>' + esc((node(S.expedition.to) || {}).name || S.expedition.toName || 'destino') +
        '</b> — aguarde a chegada para agir.</p>';
    } else if (!here) {
      if (d > 300) {
        html += '<button class="btn btn-primary btn-block" data-act="expedition" type="button">' +
          '🚶 Caminhar até o objetivo (' + Math.ceil(cost / 2) + '⚡)</button>';
      } else {
        html += '<button class="btn btn-primary btn-block" data-act="travel" type="button">' +
          '🚶 Viajar até lá (' + cost + '⚡)</button>';
      }
    } else {
      if (n.type === 'res') {
        var cd2 = Math.ceil(((S.cooldowns[n.id] || 0) - Date.now()) / 1000);
        html += '<button class="btn btn-primary btn-block" data-act="collect" type="button"' +
          (cd2 > 0 ? ' disabled' : '') + '>' +
          (cd2 > 0 ? '⏳ Recuperando… ' + cd2 + 's' : '🎒 Coletar ' + RES[n.res].name) + '</button>';
      }
      if (n.type === 'monster') {
        var mcd2 = Math.ceil(((S.cooldowns[n.id] || 0) - Date.now()) / 1000);
        html += '<button class="btn btn-primary btn-block" data-act="fight" type="button"' +
          (mcd2 > 0 ? ' disabled' : '') + '>' +
          (mcd2 > 0 ? '💀 Morto — outro aparece em ' + fmtCountdown(mcd2) : '⚔️ Lutar') + '</button>';
      }
      var sv1 = serviceOf(n);
      if (sv1) {
        var block = serviceBlock(n);
        html += '<button class="btn btn-primary btn-block" data-act="service" type="button"' +
          (block ? ' disabled' : '') + '>' +
          (block ? '⏳ ' + esc(block)
                 : sv1.emoji + ' ' + sv1.label + ' (' + serviceCostText(sv1) + ')') + '</button>';
      }
      if (n.type === 'site' && !owned) {
        html += '<button class="btn btn-primary btn-block" data-act="claim" type="button">' +
          '⚔️ Desafiar o guardião e reivindicar</button>';
      }
      if (n.type === 'site' && owned) {
        html += '<button class="btn btn-yellow btn-block" data-open="construir" type="button">' +
          '🏗️ Construir no seu território</button>';
      }
      if (isMarco(n) && S.level >= 3 && !S.nation) {
        html += '<button class="btn btn-yellow btn-block" data-open="nacoes" type="button">' +
          '🏳️ Jure lealdade a uma nação para disputar marcos</button>';
      }
      if (isMarco(n) && S.nation) {
        var ms2 = marcoState(n);
        if (ms2.owner !== S.nation) {
          html += '<button class="btn btn-yellow btn-block" data-act="dominate" type="button">' +
            '⚔️ Dominar marco para ' + myNation().name + ' (guardião nível ' + ms2.level + ')</button>';
        } else {
          html += '<div class="btn-row">' +
            '<button class="btn btn-ghost" data-act="key" type="button"' +
            (((S.keyCd || {})[n.id] || 0) > Date.now() ? ' disabled' : '') + '>🔑 Pegar chave (' +
            (S.keys[n.id] || 0) + ')' +
            (((S.keyCd || {})[n.id] || 0) > Date.now()
              ? ' · ' + fmtCountdown(((S.keyCd || {})[n.id] - Date.now()) / 1000) : '') + '</button>' +
            '<button class="btn btn-ghost" data-act="reinforce" type="button">🛡️ Reforçar (20 ouro)</button></div>';
        }
      }
      if (n.type === 'camp') {
        var campB = (S.buildings || []).filter(function (x) { return x.id === 'camp'; })[0];
        html += '<p class="muted">🏠 Seu lar no 2Horizon' +
          (campB ? ' · Nv. ' + (campB.level || 1) + '/' + BUILDING_MAX_LEVEL +
            ' · vida ' + campB.hp + '/' + buildingMaxHp(BUILDINGS[0], campB) : '') + '</p>' +
          (S.resting
            ? '<p class="muted">🔥 Descansando… faltam ' +
              fmtCountdown((S.resting.endsAt - Date.now()) / 1000) +
              ' · vida até ' + S.resting.healTo + '</p>' +
              '<button class="btn btn-ghost btn-block" data-act="rest-cancel" type="button">Levantar</button>'
            : '<div class="btn-row">' +
              '<button class="btn btn-primary" data-act="rest30" type="button">🔥 30s · +25%</button>' +
              '<button class="btn btn-primary" data-act="rest120" type="button">🔥 2m · +50%</button></div>' +
              '<div class="btn-row">' +
              '<button class="btn btn-primary" data-act="rest300" type="button">🔥 5m · +75%</button>' +
              '<button class="btn btn-primary" data-act="rest900" type="button">🔥 15m · vida cheia</button></div>') +
          '<div class="btn-row">' +
          '<button class="btn btn-ghost" data-open="esposa" type="button">💍 Esposa</button>' +
          '<button class="btn btn-ghost" data-open="personalizar" type="button">🎨 Personalizar</button>' +
          '<button class="btn btn-ghost" data-open="diario" type="button">📖 Diário</button></div>' +
          (account ? '<a class="btn btn-ghost btn-block" href="/jogador/' + (account.publicId || account.username) +
            '" target="_blank" rel="noopener">⭐ Meu perfil público</a>' : '');
      }
    }
    html += '<div class="quick-row">' +
      '<button class="btn btn-ghost" data-act="ration" type="button"><img src="' + ART + 'item_travel_ration.webp" alt="">Ração +60⚡ (' + S.inv.ration + ')</button>' +
      '<button class="btn btn-ghost" data-act="potion" type="button"><img src="' + ART + 'item_potion_hp.webp" alt="">Poção +50❤️ (' + S.inv.potion + ')</button>' +
      '</div>';
    return html;
  }

  function sheetNacoes() {
    var mine = myNation();
    var html = screenHead('Nações') +
      '<p class="muted">Uma nação para cada continente. Níveis 1 e 2 são aprendizado; ' +
      'no <b>nível 3</b> você jura lealdade e entra na disputa por marcos, elos e campos. ' +
      'Sem temporadas: o mundo é contínuo.</p>';
    if (mine) html += '<div class="stat-line"><span>Sua nação</span><b style="color:' + mine.color + '">' +
      mine.name + ' · ' + mine.continent + '</b></div>' +
      '<div class="stat-line"><span>🏰 Pontos de conquista</span><b>' + conquestPoints() + ' pts</b></div>' +
      '<div class="stat-line"><span>🔺 Regiões fechadas</span><b>' + fieldList().length +
      ' (' + fieldList().reduce(function (sum, f) { return sum + fieldAreaKm2(f); }, 0).toFixed(2) + ' km²)</b></div>';
    else if (S.level < 3) html += '<p class="muted">🔒 Você está no nível ' + fmtLevel() +
      '. Alcance o nível 3 para jurar lealdade a uma nação.</p>';
    html += '<h3>🏆 Ranking global das nações</h3>';
    var nationBase = { tawara:1240, eldana:1510, hikaria:1385, zahara:980, pelagia:860, glacien:0 };
    if (serverNations) Object.keys(serverNations).forEach(function (id) {
      nationBase[id] = (nationBase[id] || 0) + serverNations[id];
    });
    NATIONS.slice().sort(function (a, b) {
      return ((nationBase[b.id] || 0) + (mine && mine.id === b.id ? conquestPoints() : 0)) -
             ((nationBase[a.id] || 0) + (mine && mine.id === a.id ? conquestPoints() : 0));
    }).forEach(function (n) {
      html += '<div class="stat-line"><span style="color:' + n.color + '"><b>' + n.name + '</b>' +
        (mine && mine.id === n.id ? ' (a sua)' : '') + '</span><b>' +
        ((nationBase[n.id] || 0) + (mine && mine.id === n.id ? conquestPoints() : 0)) + ' pts</b></div>';
    });
    html += '<p class="muted">Região fechada vale <b>2 pts por km²</b> para a nação. ' +
      'Postos de Fronteira (até 2 por personagem) ligados a um monumento fecham a região.</p>';
    NATIONS.forEach(function (n) {
      html += '<div class="row"><img src="' + ART + n.crest + '" alt="">' +
        '<div class="grow"><b style="color:' + n.color + '">' + n.name + '</b> <small>' + n.continent + '</small>' +
        '<small><i>“' + n.motto + '”</i></small><small>' + n.lore + '</small>' +
        '<small>Bônus: <b>' + n.bonus + '</b></small></div>' +
        (n.sealed ? '<span class="tag">Selada 🔒</span>'
          : mine && mine.id === n.id ? '<span class="tag">Sua nação ✅</span>'
          : S.level >= 3 ? '<button class="btn btn-primary" data-nation="' + n.id + '" type="button">Jurar</button>'
          : '<span class="tag">Nv. 3</span>') + '</div>';
    });
    return html;
  }

  function sheetCluster() {
    var html = screenHead('Neste ponto (' + clusterList.length + ')') +
      '<p class="muted">Estes lugares estão sobrepostos no mapa. Toque num deles para abrir.</p><div class="node-list">';
    clusterList.forEach(function (id) { var n = node(id); if (n) html += nodeRow(n); });
    return html + '</div>';
  }
  function sheetCompanion() {
    var c = companion();
    var html = '<div class="entity-head">' +
      '<span class="entity-art companion"><img src="' + ART + c.img + '" alt=""></span>' +
       '<div class="entity-title"><h2>' + c.name + '</h2>' +
       '<span class="type-chip">💍 Esposa · ' + c.role + ' · ao seu lado</span></div></div>' +
       '<p class="muted"><i>' + c.lore + '</i></p>' +
      '<p class="dialogue">' + COMPANION_LINES[c.id] + '</p>' +
      '<div class="stat-pills"><span>Em batalha: <b>' + c.bonus + '</b></span></div>' +
      '<button class="btn btn-primary btn-block" data-open="personagem" type="button">💍 Trocar de esposa</button>' +
      '<div class="btn-row"><button class="btn btn-ghost" data-open="perto" type="button">🗺️ Para onde vamos?</button></div>';
    return html;
  }

  function nodeStatus(n) {
    var cd = Math.ceil(((S.cooldowns[n.id] || 0) - Date.now()) / 1000);
    if (n.type === 'monster') {
      return rarityOf(n).label + ' · ' + n.kind +
        (cd > 0 ? ' · 💀 morto, renasce em ' + fmtCountdown(cd) : ' · vivo');
    }
    if (n.type === 'res') return RES[n.res].name + (cd > 0 ? ' · recuperando ' + fmtCountdown(cd) : ' · pronto');
    if (n.type === 'site') return S.sites.indexOf(n.id) >= 0 ? '✅ seu' : 'guardião Chefe';
    var sv = serviceOf(n);
    if (sv) {
      var scd = serviceCdLeft(n);
      return sv.emoji + ' ' + sv.label + ' · ' + serviceCostText(sv) +
        (scd > 0 ? ' · recarga ' + fmtCountdown(scd) : ' · pronto');
    }
    return TYPE_LABEL[n.type];
  }
  function nodeRow(n) {
    var d = distFromHero(n);
    var dead = n.type === 'monster' && (S.cooldowns[n.id] || 0) > Date.now();
    var svr = serviceOf(n);
    return '<button class="node' + (dead ? ' dead' : '') + '" data-node="' + n.id + '" type="button">' +
      '<span class="disc' + (n.type === 'monster' ? ' portrait' : '') + '"><img src="' + ART + n.img + '" alt="">' +
      (dead ? '<span class="dead-badge">💀</span>' : '') +
      (svr ? '<span class="service-badge">' + svr.emoji + '</span>' : '') + '</span>' +
      '<span class="grow"><b>' + esc(n.name) + '</b>' +
      '<small>' + (n.poi ? '📍 ' + esc(n.poiLabel) + ' · ' : '') + esc(nodeStatus(n)) +
      ' · ' + (d === 0 ? 'você está aqui' : d + ' m') + '</small></span>' +
      '<span class="cost">' + (d === 0 ? '📍' : energyCost(d) + '⚡') + '</span></button>';
  }
  function sheetPerto() {
    var here = node(S.pos);
    var sorted = allNodes().slice().sort(function (a, b) { return dist(here, a) - dist(here, b); });
    var html = screenHead('Perto de você') + '<div class="node-list">';
    sorted.forEach(function (n) { html += nodeRow(n); });
    return html + '</div>';
  }

  /* Lista do que está na tela agora, por categoria — para ver sem caçar
     ícone por ícone no mapa. Tocar numa linha vai até o ponto e abre o cartão. */
  function sheetNaTela() {
    var bounds = map ? map.getBounds() : null;
    var visible = allNodes().filter(function (n) {
      if (n.type === 'camp') return false;
      if (!bounds) return true;
      var p = nodePos(n);
      return bounds.contains([p.lng, p.lat]);
    }).sort(function (a, b) { return distFromHero(a) - distFromHero(b); });
    var html = screenHead('Na tela agora') +
      '<p class="muted">Tudo o que está visível no mapa neste momento, por categoria ' +
      'e do mais perto para o mais longe. Toque para ir ao local.</p>';
    if (!visible.length) {
      return html + '<div style="height:12px"></div><p class="muted">🌙 Nada por aqui nesta parte do mapa. ' +
        'Arraste o mapa ou aproxime/afaste o zoom e abra a lista de novo.</p>';
    }
    [['monster', '⚔️ Monstros'], ['res', '🎒 Recursos'], ['service', '🧭 Serviços'], ['site', '🏰 Locais especiais']].forEach(function (g) {
      var rows = visible.filter(function (n) {
        return g[0] === 'service' ? !!serviceOf(n) : n.type === g[0];
      });
      if (!rows.length) return;
      html += '<h3>' + g[1] + ' (' + rows.length + ')</h3><div class="node-list">';
      rows.forEach(function (n) { html += nodeRow(n); });
      html += '</div>';
    });
    return html;
  }

  function companionRows() {
    var html = '';
    COMPANIONS.forEach(function (c) {
      html += '<div class="row"><img class="portrait-img" src="' + ART + c.portrait + '" alt=""><div class="grow"><b>' +
        c.name + ' · ' + c.role + '</b><small><i>' + c.lore + '</i></small>' +
        '<small>' + c.bonus + ' em batalha</small></div>' +
        (S.companion === c.id ? '<span class="tag">Ao seu lado ✅</span>'
          : '<button class="btn btn-ghost" data-companion="' + c.id + '" type="button">Escolher</button>') + '</div>';
    });
    return html;
  }

  var COSPLAY_PRICE = 12000; // ouro/mês por avatar cosplay (regra do Diretor)
  function cosplayActive(k) {
    return !!(S.cosplayUntil && S.cosplayUntil[k] && S.cosplayUntil[k] > Date.now());
  }
  function avatarGrid(cat) {
    var keys = Object.keys(HEROES).filter(function (k) { return HEROES[k].cat === cat; });
    if (!keys.length)
      return '<div class="create-heroes">' + [1,2,3].map(function () {
        return '<div class="create-hero locked"><span class="locked-icon">🎭</span>' +
          '<b>Em breve</b><small>🪙 ' + COSPLAY_PRICE + ' ouro/mês</small></div>';
      }).join('') + '</div>';
    return '<div class="create-heroes">' + keys.map(function (k) {
      var h = HEROES[k];
      return '<button type="button" class="create-hero' + (S.hero === k ? ' selected' : '') +
        '" data-hero="' + k + '"><img src="' + ART + h.portrait + '?v=3" alt="">' +
        '<b>' + h.label + '</b>' + (S.hero === k ? '<small>Atual ✅</small>'
          : (h.cat === 'cosplay' && !cosplayActive(k)
             ? '<small>🪙 ' + COSPLAY_PRICE + ' ouro/mês</small>'
             : (h.cat === 'cosplay' ? '<small>até ' + new Date(S.cosplayUntil[k]).toLocaleDateString('pt-BR') + '</small>' : ''))) + '</button>';
    }).join('') + '</div>';
  }


  function sheetEsposa() {
    var html = '<div class="screen-head"><button class="back-btn" data-open="node" type="button">‹ Casa</button>' +
      '<h2>💍 Esposa</h2></div>' +
      '<p class="muted">Quem fica ao seu lado em casa e nas lutas?</p>';
    COMPANIONS.forEach(function (c) {
      html += '<div class="row"><img class="portrait-img" src="' + ART + c.portrait + '" alt="">' +
        '<div class="grow"><b>' + c.name + ', a ' + c.role + '</b><small>' + c.bonus + '</small>' +
        '<small>' + c.lore + '</small></div>' +
        (S.companion === c.id ? '<span class="tag">Ao seu lado 💍</span>'
          : '<button class="btn btn-primary" data-companion="' + c.id + '" type="button">Escolher</button>') +
        '</div>';
    });
    return html;
  }


  function sheetPortal() {
    var exits = (S.buildings || []).filter(function (x) { return x.id === 'portal' && x.uid !== portalFrom; })
      .map(function (x) { return { lat:x.lat, lng:x.lng, label:'Seu portal', place:x.place || '' }; })
      .concat((S.rivalBuildings || []).filter(function (x) { return x.id === 'portal' && x.real; })
        .map(function (x) { return { lat:x.lat, lng:x.lng, label:'Portal de ' + esc(x.ownerName || 'jogador'), place:x.place || '' }; }));
    var html = screenHead('🌀 Rede de Portais') +
      '<p class="muted">Escolha onde sair. Portais de todos os jogadores fazem parte da rede — o custo em energia cresce com a distância (máx. 120).</p>';
    if (!exits.length) html += '<p class="muted">Nenhum outro portal no mundo ainda. Construa o segundo ou espere outros jogadores.</p>';
    exits.forEach(function (e) {
      var km = Math.round(haversineM(heroPos(), e) / 1000);
      var cost = Math.min(120, Math.max(10, Math.round(haversineM(heroPos(), e) / 100000)));
      html += '<div class="row"><img src="' + ART + 'place_portal_ruinas.webp" alt=""><div class="grow"><b>' + e.label +
        '</b><small>' + esc(e.place) + ' · ' + km + ' km · ' + cost + '⚡</small></div>' +
        '<button class="btn btn-primary" data-portal-exit="' + e.lat + '|' + e.lng + '" type="button">Sair aqui</button></div>';
    });
    return html;
  }
  function sheetOnline() {
    var PAGE = 8;
    var all = [{ me: true, heroName: S.heroName || 'Você', level: S.level }].concat(worldPlayers);
    var pages = Math.max(1, Math.ceil(all.length / PAGE));
    if (onlinePage >= pages) onlinePage = pages - 1;
    if (onlinePage < 0) onlinePage = 0;
    var slice = all.slice(onlinePage * PAGE, onlinePage * PAGE + PAGE);
    var html = screenHead('🟢 Online agora') +
      '<p class="muted">' + onlineCount + ' jogador(es) no mundo · página ' +
      (onlinePage + 1) + ' de ' + pages + '. Toque no nome para stalkear.</p>';
    slice.forEach(function (pl) {
      if (pl.me) {
        html += '<div class="row"><img src="' + ART + hero().portrait + '" alt="">' +
          '<div class="grow"><b>' + esc(pl.heroName) + ' (você)</b><small>Nv. ' + fmtLevel(pl.level) + '</small></div></div>';
        return;
      }
      var aura = (S.reactions || {})[pl.username];
      html += '<div class="row"><img src="' + ART + (pl.heroId || 'hero_m01') + '_portrait.webp" alt="">' +
        '<div class="grow"><b><a class="player-link" href="/jogador/' + (pl.publicId || pl.username) +
        '" target="_blank" rel="noopener">' + esc(pl.heroName || pl.username) + '</a></b>' +
        '<small>🟢 online' + (aura === 'like' ? ' · 👍 like' : aura === 'dislike' ? ' · 👎 dislike' : '') + '</small></div>' +
        '<button class="btn btn-ghost react-btn' + (aura === 'like' ? ' liked' : '') +
        '" data-react="like|' + pl.username + '" type="button">👍</button>' +
        '<button class="btn btn-ghost react-btn' + (aura === 'dislike' ? ' disliked' : '') +
        '" data-react="dislike|' + pl.username + '" type="button">👎</button></div>';
    });
    if (pages > 1) {
      html += '<div class="pager"><button class="btn btn-ghost" data-page="prev" type="button"' +
        (onlinePage === 0 ? ' disabled' : '') + '>‹</button>';
      for (var i = 0; i < pages; i++) {
        if (pages > 9 && i > 2 && i < pages - 3 && Math.abs(i - onlinePage) > 1) {
          if (i === 3 || i === pages - 4) html += '<span class="muted">…</span>';
          continue;
        }
        html += '<button class="btn ' + (i === onlinePage ? 'btn-primary' : 'btn-ghost') +
          '" data-page="' + i + '" type="button">' + i + '</button>';
      }
      html += '<button class="btn btn-ghost" data-page="next" type="button"' +
        (onlinePage >= pages - 1 ? ' disabled' : '') + '>›</button></div>';
    }
    return html;
  }
  var friendInfoLoading = false;
  function loadFriendInfo() {
    if (friendInfoLoading) return;
    var missing = Object.keys(S.reactions || {}).filter(function (u) {
      return !(S.friendInfo || {})[u];
    });
    if (!missing.length) return;
    friendInfoLoading = true;
    Promise.all(missing.map(function (u) {
      return fetch('/api/profile/' + encodeURIComponent(u)).then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && d.heroName) {
            S.friendInfo = S.friendInfo || {};
            S.friendInfo[u] = { heroName: d.heroName, publicId: d.publicId, heroId: d.heroId };
          }
        }).catch(function () {});
    })).then(function () {
      friendInfoLoading = false; save();
      if (sheet === 'amizades') renderSheet();
    });
  }
  function sheetAmizades() {
    var html = '<div class="screen-head"><button class="back-btn" data-open="personagem" type="button">‹ Personagem</button>' +
      '<h2>👥 Amizades</h2></div>' +
      '<p class="muted">👍 Like = aura azul no mapa · 👎 Dislike = aura vermelha. Toque de novo para remover.</p>' +
      '<div class="btn-row"><input id="friend-nick" type="text" placeholder="Nome do personagem" ' +
      'style="flex:1;padding:12px;border-radius:12px;border:1px solid var(--line);background:rgba(255,255,255,.06);color:var(--ink)">' +
      '<button class="btn btn-primary" data-act="friend-add" type="button">Adicionar 👍</button></div>';
    var names = Object.keys(S.reactions || {});
    if (!names.length) html += '<p class="muted">Nenhum jogador marcado ainda. Adicione pelo nick ou na Competição.</p>';
    names.forEach(function (u) {
      var r = S.reactions[u];
      var info = (S.friendInfo || {})[u] || {};
      html += '<div class="row">' + (info.heroId ? '<img src="' + ART + info.heroId + '_portrait.webp" alt="">' : '') +
        '<div class="grow"><b><a class="player-link" href="/jogador/' + (info.publicId || u) +
        '" target="_blank" rel="noopener">' + esc(info.heroName || 'Jogador') + '</a></b><small>' +
        (r === 'like' ? '👍 Like · aura azul' : '👎 Dislike · aura vermelha') + '</small></div>' +
        '<button class="btn btn-ghost react-btn' + (r === 'like' ? ' liked' : '') +
        '" data-react="like|' + u + '" type="button">👍</button>' +
        '<button class="btn btn-ghost react-btn' + (r === 'dislike' ? ' disliked' : '') +
        '" data-react="dislike|' + u + '" type="button">👎</button>' +
        '<button class="btn btn-ghost react-btn" data-react-remove="' + u + '" type="button">✕</button></div>';
    });
    return html;
  }
  function sheetPersonalizar() {
    return '<div class="screen-head"><button class="back-btn" data-open="personagem" type="button">‹ Personagem</button>' +
      '<h2>🎨 Personalizar</h2></div>' +
      '<h3 style="margin-top:0">⭐ Avatares iniciais</h3>' + avatarGrid('inicial') +
      '<h3>🎭 Cosplay</h3>' + avatarGrid('cosplay') +
      '<p class="muted">Avatares temáticos de cosplay chegando — trocar o avatar não muda nome, nível nem progresso.</p>';
  }

  function sheetPersonagem() {
    var html = screenHead('Personagem') +
      '<div class="char-head"><img src="' + ART + hero().img + '" alt="">' +
      '<div class="char-stats">' +
        '<span class="level-badge">Nv. ' + fmtLevel() + '</span> <b>' + esc(S.heroName || hero().name) + '</b>' +
        '<span class="bar hp"><i style="width:' + pct(S.hp, maxHp()) + '%"></i>' +
        '<span>Vida ' + S.hp + ' / ' + maxHp() + '</span></span>' +
        '<span class="bar xp"><i style="width:' + pct(S.xp, xpNext()) + '%"></i>' +
        '<span>XP ' + S.xp + ' / ' + xpNext() + '</span></span>' +
      '</div></div>' +
      '<div class="stat-line"><span>⚡ Energia de jornada</span><b>' + S.energy + ' / ' + ENERGY_MAX + '</b></div>' +
      '<div class="stat-line"><span>🪙 Ouro</span><b>' + S.gold + '</b></div>' +
      '<div class="stat-line"><span>🏆 Pontos de território</span><b>' + playerPoints() + ' pts</b></div>' +
      '<div class="stat-line"><span>📍 Onde você está</span><b>' + esc((node(S.pos) || {}).name || 'Explorando o mapa') + '</b></div>' +
      '<div class="stat-line"><span>🌱 Local de nascimento</span><b>' +
        (S.spawn ? esc(S.spawn.label) : 'Ainda não definido') + '</b></div>' +
      attrsHtml() +
      '<button class="btn btn-primary btn-block" data-open="personalizar" type="button">🎨 Personalizar</button>' +
      '<button class="btn btn-ghost btn-block" data-open="amizades" type="button">👥 Amizades</button>' +
      '';
    return html;
  }

  function attrsHtml() {
    var a = heroAttrs();
    var rows = [
      ['❤️ HP', Math.round(a.hp), null],
      ['⚔️ Ataque', Math.round(a.atk), 'atk'],
      ['🛡️ Defesa', Math.round(a.def), 'def'],
      ['🎯 Precisão', Math.round(a.prec), 'prec'],
      ['💨 Esquiva', Math.round(a.esq), 'esq'],
      ['💥 Crítico', Math.round(a.critDmg) + '%', null],
      ['🍀 Chance de Crítico', a.critChance.toFixed(1).replace('.', ',') + '%', 'critChance'],
      ['✨ Sorte', Math.round(a.sorte), 'sorte'],
      ['👟 Velocidade', Math.round(a.velocidade), null]
    ];
    var html = '<h3>📊 Atributos (Nv. ' + fmtLevel() + ' / 50.0)</h3>' +
      '<p class="muted">Esposa ao lado: <b>' + companion().name + '</b> (' + companion().bonus + '). ' +
      'Atributos sobem com o nível e com equipamentos, poções temporárias, esposa e pets — não são treináveis. ' +
      'Velocidade só muda o tempo de caminhar até o objetivo; montaria é quem mais acelera.</p>';
    rows.forEach(function (r) {
      html += '<div class="stat-line"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>';
    });
    return html;
  }
  function sheetInventario() {
    var html = screenHead('Inventário') + '<div class="grid">';
    Object.keys(RES).forEach(function (k) {
      html += '<div class="item"><img src="' + ART + RES[k].img + '" alt=""><b>' + S.inv[k] +
        '</b><small>' + RES[k].name + '</small></div>';
    });
    html += '</div><h3>Usar</h3><div class="btn-row" style="margin-top:0">' +
      '<button class="btn btn-ghost" data-act="ration" type="button">🍖 Ração +60⚡ (' + S.inv.ration + ')</button>' +
      '<button class="btn btn-ghost" data-act="potion" type="button">🧪 Poção +50❤️ (' + S.inv.potion + ')</button></div>';
    return html;
  }

  function sheetEquipamento() {
    var html = screenHead('Equipamento') +
      '<p class="muted">As armas e armaduras chegam em breve — por enquanto, ' +
      'quem faz a diferença em batalha é a sua esposa.</p><div style="height:12px"></div>' +
      '<div class="grid">';
    [['equip_sword.webp','Espada'],['equip_shield.webp','Escudo'],['equip_bow.webp','Arco'],
     ['equip_staff.webp','Cajado'],['equip_armor.webp','Armadura']].forEach(function (e) {
      html += '<div class="item"><img src="' + ART + e[0] + '" alt=""><b>' + e[1] +
        '</b><small>em breve</small></div>';
    });
    return html + '</div>';
  }

  function sheetConstruir() {
    var html = screenHead('Construir');
    if (S.buildings.length) {
      html += '<h3 style="margin-top:0">Suas construções (no mapa, ao redor do Acampamento)</h3>';
      S.buildings.forEach(function (built) {
        var bb = BUILDINGS.filter(function (x) { return x.id === built.id; })[0];
        if (bb) html += '<div class="row"><img src="' + ART + bb.img + '" alt=""><div class="grow"><b>' + bb.name +
          '</b><small>' + esc(built.place || '') + ' · Nv. ' + (built.level || 1) + '/' + BUILDING_MAX_LEVEL +
          ' · vida ' + built.hp + '/' + buildingMaxHp(bb, built) +
          (bb.produces ? ' · produz ' + (built.level || 1) + 'x ' + RES[bb.produces].name + '/min' : bb.id === 'camp' ? ' · sua base fortificada' : ' · âncora de conquista') +
          '</small></div>' +
          ((built.level || 1) < BUILDING_MAX_LEVEL
            ? '<button class="btn btn-primary" data-upgrade="' + (built.uid || built.id) + '" type="button">⬆️ UP (' +
              costText(upgradeCost(bb, built)) + ')</button>' : '<span class="tag">Nv. máximo 🏰</span>') +
          (built.hp < buildingMaxHp(bb, built)
            ? '<button class="btn btn-ghost" data-repair="' + (built.uid || built.id) + '" type="button">Reparar (15 ouro)</button>' : '') +
          (bb.id === 'portal'
            ? '<button class="btn btn-primary" data-portal="' + built.uid + '" type="button">🌀 Entrar no portal</button>' : '') +
          '</div>';
      });
      S.buildings.filter(function (x) { return x.id === 'frontier'; }).forEach(function (post) {
        if (!S.nation) return;
        var anchors = allNodes().filter(function (t) {
          return isMarco(t) && marcoState(t).owner === S.nation; })
          .map(function (t) { return { id:t.id, name:t.name, pos:nodePos(t) }; })
          .concat(S.buildings.filter(function (x) { return x.id === 'frontier' && x.uid !== post.uid; })
            .map(function (x) { return { id:x.uid, name:'outro Posto de Fronteira', pos:{ lat:x.lat, lng:x.lng } }; }));
        anchors.forEach(function (a) {
          if (S.links.some(function (l) { return (l[0] === post.uid && l[1] === a.id) || (l[0] === a.id && l[1] === post.uid); })) return;
          var td = Math.round(haversineM(post, a.pos));
          html += '<button class="btn btn-ghost btn-block" data-link-anchor="' + post.uid + '|' + a.id + '" type="button">' +
            '🔗 Ligar Posto de Fronteira a ' + esc(a.name) + ' (' + td + ' m · ' + Math.ceil(td / 50) + '⚡)</button>';
        });
      });
      html += '<h3>Construções de rivais (visíveis no mapa)</h3>';
      (S.rivalBuildings || []).forEach(function (rb, i) {
        var bb = BUILDINGS.filter(function (x) { return x.id === rb.id; })[0];
        var d = Math.round(haversineM(heroPos(), rb));
        if (bb) html += '<div class="row"><img src="' + ART + bb.img + '" alt=""><div class="grow"><b>' + bb.name +
          ' de ' + esc(rb.ownerName || rb.owner) + '</b><small>' + esc(rb.place) + ' - vida ' + rb.hp + '/' + bb.hp + ' - ' + d + ' m</small></div>' +
          '<button class="btn btn-primary" data-attack-building="' + i + '" type="button"' +
          (d > 250 ? ' disabled' : '') + '>' + (d > 250 ? 'Chegue perto' : 'Destruir') + '</button></div>';
      });
    }
    html += '<p class="muted">Construções: <b>' + S.buildings.length + '/' + buildingCap() +
      '</b> no seu nível · mínimo 50 m entre construções · UP até o nível 5 (mais vida, produção e defesa).</p>';
    html += '<h3>🏗️ Construir no seu território</h3>';
    BUILDINGS.filter(function (b) { return !b.hidden || (b.id === 'camp' && !(S.buildings || []).some(function (x) { return x.id === 'camp'; })); }).forEach(function (b) {
      var ownedCount = S.buildings.filter(function (x) { return x.id === b.id; }).length;
      var owned = ownedCount >= (b.max || 1);
      html += '<div class="row"><img src="' + ART + b.img + '" alt=""><div class="grow"><b>' + b.name +
        (b.max ? ' (' + ownedCount + '/' + b.max + ')' : '') + '</b>' +
        '<small>' + b.desc + ' +' + b.points + ' pts · Custa ' + costText(b.cost) + '</small></div>' +
        (owned ? '<span class="tag">Limite atingido ✅</span>'
          : '<button class="btn btn-primary" data-build="' + b.id + '" type="button"' +
            (canPay(b.cost) ? '' : ' disabled') + '>Construir</button>') + '</div>';
    });
    return html;
  }

  function sheetOficina() {
    var html = screenHead('Oficina') +
      '<p class="muted">Poções, comida e itens se fazem aqui. Edifícios ficam em <b>Construir</b>.</p>' +
      '<h3 style="margin-top:0">🧪 Poções e comida</h3>';
    CRAFTS.filter(function (c) { return c.out === 'potion' || c.out === 'ration'; }).forEach(function (c) {
      html += '<div class="row"><img src="' + ART + RES[c.out].img + '" alt=""><div class="grow"><b>' + c.name + '</b>' +
        '<small>Custa ' + costText(c.cost) + ' · você tem ' + S.inv[c.out] + '</small></div>' +
        '<button class="btn btn-primary" data-craft="' + c.id + '" type="button"' +
        (canPay(c.cost) ? '' : ' disabled') + '>Fazer</button></div>';
    });
    html += '<h3>🪵 Materiais</h3>';
    CRAFTS.filter(function (c) { return c.out !== 'potion' && c.out !== 'ration'; }).forEach(function (c) {
      html += '<div class="row"><img src="' + ART + RES[c.out].img + '" alt=""><div class="grow"><b>' + c.name + '</b>' +
        '<small>Custa ' + costText(c.cost) + ' · você tem ' + S.inv[c.out] + '</small></div>' +
        '<button class="btn btn-primary" data-craft="' + c.id + '" type="button"' +
        (canPay(c.cost) ? '' : ' disabled') + '>Fazer</button></div>';
    });
    html += '<h3>⚔️ Equipamentos</h3><p class="muted">Forja de armas e armaduras chega com as contas — ' +
      'a Oficina já é a casa dela.</p>';
    return html;
  }
  function sheetMissoes() {
    var html = screenHead('Missões');
    MISSIONS.forEach(function (m) {
      var p = Math.min(S.progress[m.id] || 0, m.goal), claimed = S.claimedMissions.indexOf(m.id) >= 0;
      var reward = (m.reward.gold ? m.reward.gold + ' ouro' : '') +
        (m.reward.ration ? (m.reward.gold ? ' + ' : '') + m.reward.ration + ' ração' : '');
      html += '<div class="row' + (claimed ? ' mission-done' : '') + '"><img src="' + ART + 'guild_trophy.webp" alt="">' +
        '<div class="grow"><b>' + m.name + '</b><small>' + m.desc + ' · Recompensa: ' + reward + '</small>' +
        '<span class="progress-track"><i style="width:' + pct(p, m.goal) + '%"></i></span>' +
        '<small>' + p + ' / ' + m.goal + '</small></div>' +
        (claimed ? '<span class="tag">Recebida ✅</span>'
          : '<button class="btn btn-primary" data-mission="' + m.id + '" type="button"' +
            (p >= m.goal ? '' : ' disabled') + '>Receber</button>') + '</div>';
    });
    return html + '<p class="muted">Novas missões a caminho.</p>';
  }

  var presenceMarkers = {};
  function sendPresence() {
    if (!account || !S.spawn) return;
    var p = heroPos();
    api('presence', { method:'POST', body: JSON.stringify({
      lat: p.lat, lng: p.lng, heroName: S.heroName || account.username,
      heroId: hero().img.replace('.webp',''), wifeId: S.companion }) }).catch(function () {});
  }
  function refreshPresence(players) {
    if (!map) return;
    var seen = {};
    (players || []).forEach(function (pl) {
      seen[pl.username] = 1;
      var reaction = S.reactions ? S.reactions[pl.username] : null;
      var portrait = (pl.heroId || 'hero_m01') + '_portrait.webp';
      var html = '<div class="pin portrait player-online' + (reaction ? ' aura-' + reaction : '') +
        '"><span class="disc"><img src="' + ART + portrait + '" alt=""></span>' +
        (pl.wifeId ? '<img class="player-wife" src="' + ART + 'companion_' + pl.wifeId + '_portrait.webp" alt="">' : '') +
        '<span class="player-name">' + esc(pl.heroName || pl.username) + '</span></div>';
      if (!presenceMarkers[pl.username]) {
        var el = pinElement(html, '', 950, pl.heroName || pl.username);
        el.addEventListener('click', function (e) {
          e.stopPropagation();
          rivalSel = { id:'camp', owner:pl.username, ownerPublicId:pl.publicId, ownerName:pl.heroName || pl.username,
            lat:pl.lat, lng:pl.lng, hp:'—', level:'—', real:true };
          openSheet('rival');
        });
        presenceMarkers[pl.username] = new maplibregl.Marker({ element: el })
          .setLngLat([pl.lng, pl.lat]).addTo(map);
      } else {
        presenceMarkers[pl.username].setLngLat([pl.lng, pl.lat]);
        setPinHtml(presenceMarkers[pl.username], html);
      }
    });
    Object.keys(presenceMarkers).forEach(function (k) {
      if (!seen[k]) { presenceMarkers[k].remove(); delete presenceMarkers[k]; }
    });
  }
  function loadWorld() {
    api('world').then(function (d) {
      var real = (d.buildings || []).map(function (b) {
        return { uid:b.uid, id:b.id, lat:b.lat, lng:b.lng, hp:b.hp, level:b.level,
          owner:b.owner, ownerPublicId:b.publicId, ownerName:b.heroName || b.owner, nation:b.nation, place:b.place, real:true };
      });
      var simulated = (S.rivalBuildings || []).filter(function (rb) { return !rb.real; });
      S.rivalBuildings = simulated.concat(real);
      Object.keys(d.marcos || {}).forEach(function (id) {
        var remote = d.marcos[id];
        var local = S.marcos[id];
        if (!local || (remote.ts || 0) > (local.ts || 0)) S.marcos[id] = remote;
      });
      refreshMarkers(); refreshPresence(d.players); render();
    }).catch(function () {});
  }
  function loadLeaderboard() {
    api('leaderboard').then(function (d) {
      serverPlayers = d.players || []; serverNations = d.nations || null;
      if (sheet === 'classificacoes') renderSheet();
    }).catch(function () {});
  }
  function sheetRanking() {
    if (!serverPlayers) loadLeaderboard();
    var rows;
    if (serverPlayers && serverPlayers.length) {
      rows = serverPlayers.map(function (p) {
        return { name:(p.heroName || p.username), username:p.username, publicId:p.publicId, heroId:p.heroId, pts:p.points, me: account && p.username === account.username };
      });
      if (!rows.some(function (r) { return r.me; }))
        rows.push({ name: account ? account.username : 'Você', pts:playerPoints(), me:true });
    } else {
      rows = Object.keys(S.rivals).map(function (k) { return { name:k, pts:S.rivals[k], me:false }; });
      rows.push({ name: account ? account.username : 'Você', pts:playerPoints(), me:true });
    }
    rows.sort(function (a, b) { return b.pts - a.pts; });
    var myPos = rows.findIndex(function (r) { return r.me; }) + 1;
    var above = myPos > 1 ? rows[myPos - 2] : null;
    var mine = myNation();
    var fields = fieldList();
    var area = fields.reduce(function (sum, f) { return sum + fieldAreaKm2(f); }, 0);
    var marcosMine = Object.keys(S.marcos).filter(function (id) {
      return S.nation && S.marcos[id].owner === S.nation; }).length;
    var html = screenHead('🏆 Competição') +
      '<div class="rank-hero"><b>' + myPos + 'º lugar</b><span>' + playerPoints() + ' pts' +
      (mine ? ' · ' + mine.name : ' · sem nação ainda (Nv. 3)') + '</span>' +
      (above ? '<small>Faltam <b>' + (above.pts - playerPoints() + 1) + ' pts</b> para passar ' +
        esc(above.name) + '!</small>' : '<small>👑 Você lidera. Defenda o topo!</small>') + '</div>' +
      '<h3>🌍 Ranking global das nações</h3>';
    var nationBase = { tawara:1240, eldana:1510, hikaria:1385, zahara:980, pelagia:860, glacien:0 };
    NATIONS.slice().sort(function (a, b) {
      return ((nationBase[b.id] || 0) + (mine && mine.id === b.id ? conquestPoints() : 0)) -
             ((nationBase[a.id] || 0) + (mine && mine.id === a.id ? conquestPoints() : 0));
    }).forEach(function (n, i) {
      html += '<div class="row' + (mine && mine.id === n.id ? ' rank-me' : '') + '">' +
        '<img src="' + ART + n.crest + '" alt=""><div class="grow"><b>' + (i + 1) + 'º · ' +
        '<span style="color:' + n.color + '">' + n.name + '</span></b><small>' + n.continent +
        (mine && mine.id === n.id ? ' · a sua nação' : '') + (n.sealed ? ' · selada' : '') +
        '</small></div><b>' + ((nationBase[n.id] || 0) + (mine && mine.id === n.id ? conquestPoints() : 0)) + ' pts</b></div>';
    });
    html += '<h3>⚔️ Jogadores' + (serverPlayers && serverPlayers.length ? ' (servidor)' : '') + '</h3>';
    rows.forEach(function (r, i) {
      var reaction = r.username && S.reactions ? S.reactions[r.username] : null;
      html += '<div class="row' + (r.me ? ' rank-me' : '') + '"><img src="' + ART +
        (r.me ? hero().portrait : (r.heroId ? r.heroId + '_portrait.webp' : 'marker_rival_flag.webp')) + '" alt="">' +
        '<div class="grow"><b>' + (i === 0 ? '👑 ' : '') + (i + 1) + 'º · ' +
        (r.username ? '<a class="player-link" href="/jogador/' + (r.publicId || r.username) + '" target="_blank" rel="noopener">' + esc(r.name) + '</a>' : esc(r.name)) +
        '</b><small>' + r.pts + ' pts</small></div>' +
        (r.username && !r.me
          ? '<button class="btn btn-ghost react-btn' + (reaction === 'like' ? ' liked' : '') +
            '" data-react="like|' + r.username + '" type="button">👍</button>' +
            '<button class="btn btn-ghost react-btn' + (reaction === 'dislike' ? ' disliked' : '') +
            '" data-react="dislike|' + r.username + '" type="button">👎</button>' : '') +
        '</div>';
    });
    html += '<h3>🔥 Rivalidade — seus alvos</h3>';
    var targets = [];
    (S.rivalBuildings || []).forEach(function (rb) {
      var tpl = BUILDINGS.filter(function (x) { return x.id === rb.id; })[0];
      targets.push({ img: tpl ? tpl.img : 'guild_trophy.webp',
        title: (tpl ? tpl.name : 'Construção') + ' de ' + (rb.ownerName || rb.owner),
        sub: rb.place + ' · vida ' + rb.hp + ' · ' + Math.round(haversineM(heroPos(), rb)) + ' m — derrube e some no ranking' });
    });
    allNodes().filter(function (n) {
      return isMarco(n) && marcoState(n).owner && S.nation && marcoState(n).owner !== S.nation;
    }).slice(0, 4).forEach(function (n) {
      var mo = nation(marcoState(n).owner);
      targets.push({ img: mo ? mo.crest : 'guild_trophy.webp',
        title: 'Marco ' + n.name + ' (' + (mo ? mo.name : 'rival') + ')',
        sub: Math.round(distFromHero(n)) + ' m — domine e roube os pontos da nação rival' });
    });
    if (!targets.length) html += '<p class="muted">Nenhum alvo rival por perto agora. ' +
      'Explore o mapa — a rivalidade mora longe de casa.</p>';
    targets.forEach(function (tg) {
      html += '<div class="row"><img src="' + ART + tg.img + '" alt=""><div class="grow"><b>' +
        esc(tg.title) + '</b><small>' + esc(tg.sub) + '</small></div></div>';
    });
    html += '<h3>🎖️ Seus feitos</h3><div class="feat-grid">' +
      '<div class="feat"><b>' + fields.length + '</b><small>regiões fechadas</small></div>' +
      '<div class="feat"><b>' + area.toFixed(2) + ' km²</b><small>de território</small></div>' +
      '<div class="feat"><b>' + marcosMine + '</b><small>marcos da sua nação</small></div>' +
      '<div class="feat"><b>' + (S.stats ? S.stats.buildingsDestroyed : 0) + '</b><small>construções derrubadas</small></div>' +
      '<div class="feat"><b>' + S.progress.win3 + '</b><small>batalhas vencidas</small></div>' +
      '<div class="feat"><b>' + Object.keys(S.discovered || {}).length + '</b><small>lugares descobertos</small></div>' +
      '</div>' +
      '<h3>🏅 Títulos históricos</h3>' +
      '<p class="muted">Sem temporadas: o mundo é contínuo e os títulos ficam para sempre. ' +
      'Primeira região fechada, maior território, derrubador de fortalezas, explorador de ' +
      'lugares remotos — quem fizer primeiro, entra para a história do mapa.</p>' +
      '<p class="muted">Rivais simulados por enquanto — no mundo compartilhado, ' +
      'serão jogadores de verdade, de qualquer lugar do planeta.</p>';
    return html;
  }

  function sheetCompendio() {
    var html = screenHead('Compêndio') + '<h3 style="margin-top:0">Monstros</h3><div class="grid">';
    NODES.filter(function (n) { return n.type === 'monster'; }).forEach(function (n) {
      html += '<div class="item"><img src="' + ART + n.img + '" alt=""><b>' + esc(n.name) +
        '</b><small>' + rarityOf(n).label + ' · ' + esc(n.kind) + ' · Vida ' + n.hp +
        ' · ataque ' + n.atk + ' · spawn ' + fmtSecs(rarityOf(n).respawn) + '</small></div>';
    });
    html += '</div><h3>Locais especiais e guardiões</h3>';
    NODES.filter(function (n) { return n.type === 'site'; }).forEach(function (n) {
      html += '<div class="row"><img src="' + ART + n.img + '" alt=""><div class="grow"><b>' + esc(n.name) +
        (S.sites.indexOf(n.id) >= 0 ? ' ✅ seu' : '') + '</b><small>' + n.points + ' pts · Guardião: ' +
        esc(n.boss.name) + ' (' + n.boss.hp + ' de vida)</small></div>' +
        '<img src="' + ART + n.boss.img + '" alt=""></div>';
    });
    html += '<h3>Recursos</h3><div class="grid">';
    NODES.filter(function (n) { return n.type === 'res'; }).forEach(function (n) {
      html += '<div class="item"><img src="' + ART + RES[n.res].img + '" alt=""><b>' +
        RES[n.res].name + '</b><small>' + esc(n.name) + '</small></div>';
    });
    return html + '</div>';
  }

  function accountSection() {
    if (account) return '<h3 style="margin-top:0">☁️ Conta</h3>' +
      '<div class="row"><img src="' + ART + 'menu_personagem.webp" alt=""><div class="grow">' +
      '<b>' + esc(account.username) + '</b><small>Save sincronizado na nuvem · um personagem por conta</small></div>' +
      '<button class="btn btn-ghost" data-account="logout" type="button">Sair</button></div>' +
      '<button class="btn btn-ghost btn-block" data-account="delete-character" type="button">🗑️ Deletar personagem e recomeçar</button>';
    return '<h3 style="margin-top:0">☁️ Conta</h3><p class="muted">Faça login para jogar — tudo vive na nuvem.</p>';
  }
  function sheetConfig() {
    return screenHead('Configurações') + accountSection() +
      '<div class="row"><img src="' + ART + 'marker_player_flag.webp" alt=""><div class="grow">' +
      '<b>Local de nascimento</b><small>' + (S.spawn ? esc(S.spawn.label) : 'Ainda não definido') +
      ' · posição aproximada (~1 km), nunca exata</small></div>' +
      '<button class="btn btn-ghost" data-act="reset-spawn" type="button">Trocar</button></div>' +
      '<div class="row"><img src="' + ART + 'ui_map_compass.webp" alt=""><div class="grow">' +
      '<b>Página inicial</b><small>Voltar para a apresentação do 2Horizon</small></div>' +
      '<a class="btn btn-ghost" href="../?landing=1">Abrir</a></div>' +
      '<div class="row"><img src="' + ART + 'guild_trophy.webp" alt=""><div class="grow">' +
      '<b>Instagram do jogo</b><small>@play2horizon — novidades, eventos e suporte</small></div>' +
      '<a class="btn btn-ghost" href="https://www.instagram.com/play2horizon/" target="_blank" rel="noopener">Seguir</a></div>' +
      '<p class="muted">Seu personagem vive na nuvem — seu progresso não fica salvo no navegador. ' +
      'Teletransporte para outros mapas também está a caminho, com tempo de recarga e requisitos.</p>' +
      '<p class="muted">📍 Lugares reais do mapa: para ancorar recursos, monstros e serviços ' +
      '(hospital, escola, delegacia, hotel…) em pontos reais, o jogo consulta o OpenStreetMap ' +
      '(Overpass) enviando <b>somente o centro arredondado do seu nascimento (~1 km)</b> — nunca ' +
      'sua posição exata. Só o cache de lugares do mapa fica neste aparelho; seu personagem vive na nuvem. Tudo é simulado, ' +
      'jogando de casa: o jogo nunca pede para você ir ao lugar de verdade.</p>';
  }

  function sheetDiario() {
    var items = S.log.length ? S.log :
      ['Bem-vindo ao 2Horizon. Toque num ponto do mapa para começar.'];
    return screenHead('Diário') + '<div class="log-list">' +
      items.map(function (l) { return '<div>' + l + '</div>'; }).join('') + '</div>';
  }

  /* ---------- Wiki ----------
     Guias curtos dentro do jogo. REGRA: toda mudança de gameplay atualiza
     a Wiki na mesma mudança (números reais, nunca prometer o que não existe;
     o que ainda vem entra marcado como "em breve"). */
  var wikiArticle = null, wikiQuery = '';
  function wikiTable(head, rows) {
    var html = '<div class="wiki-table-wrap"><table class="wiki-table"><thead><tr>';
    head.forEach(function (h) { html += '<th>' + h + '</th>'; });
    html += '</tr></thead><tbody>';
    rows.forEach(function (r) {
      html += '<tr>';
      r.forEach(function (c) { html += '<td>' + c + '</td>'; });
      html += '</tr>';
    });
    return html + '</tbody></table></div>';
  }
  var WIKI = [
    { cat:'Nações e conquista', items:[
      { id:'nacoes', icon:'🏳️', title:'As Nações', sub:'Tawara, Eldana, Hikaria, Zahara, Pelagia e a selada Glacien',
        body:'<p>Uma nação para cada continente. Níveis 1 e 2 são aprendizado; no <b>nível 3</b> você jura lealdade em Menu → Nações. Cada nação tem cor, brasão, lema e um bônus lateral — nenhuma é a “certa”. Glacien (Antártida) é selada: evento futuro.</p>' },
      { id:'conquista', icon:'🏰', title:'Marcos, elos e campos', sub:'A disputa competitiva pelo mapa',
        body:'<p>Lugares reais importantes e locais especiais são <b>marcos</b> disputados entre nações. Domine um marco vencendo o guardião, pegue <b>chaves</b> nos seus marcos e crie <b>elos</b> entre eles. Três marcos ligados em triângulo fecham um <b>campo</b>: a área é pintada na cor da sua nação e rende pontos. Marcos decaem em dias sem cuidado — revisite e reforce (20 ouro). Sem temporadas: o mundo é contínuo.</p>' },
      { id:'limites', icon:'🏰', title:'Limites e upgrades', sub:'Nada de apelão — fortaleza se constrói',
        body:'<p>Para ninguém dominar o mapa sozinho: cada edifício tem limite por personagem (Posto de Fronteira: 2; os demais: 1), o total de construções cresce com seu nível e construções precisam de 50 m entre si, com círculos de segurança para posicionar. Em compensação, cada edifício sobe até o <b>nível 5</b> com UP: mais vida, produção multiplicada e defesa que reduz o dano dos ataques. Um Posto de Fronteira nível 5 é um desafio de verdade para derrubar — e derrubar remove a construção e seus elos do mapa.</p>' },
      { id:'oficina', icon:'⚒️', title:'Oficina e Construir', sub:'Cada coisa no seu menu',
        body:'<p><b>Oficina</b>: poções, comida e materiais (tábuas, tijolos, lingotes) — e a futura forja de equipamentos. <b>Construir</b>: só edifícios, que ficam onde você os constrói, visíveis para todos e destruíveis. O <b>Posto de Fronteira</b> (até 2 por personagem) é a âncora de conquista: ligue os dois postos a um monumento dominado para fechar a região — ela vale <b>2 pontos por km²</b> para sua nação no ranking global.</p>' },
      { id:'energia-vida', icon:'⚡', title:'Energia e vida', sub:'Regeneram sozinhas — ração acelera',
        body:'<p><b>Energia de jornada</b> (máx. 600) regenera sozinha com o tempo, mesmo com o jogo fechado. <b>Vida (HP)</b> também regenera sozinha: +1 por minuto. Para acelerar: <b>Ração de Viagem +60 de energia</b> — prepare em Menu → Oficina (1 erva + 1 madeira), compre no mercado (20 de ouro) ou colete em padarias/mercearias do mapa. <b>Poção +50 de vida</b> — prepare com 2 ervas ou prepare na Oficina com 2 ervas.</p>' },
      { id:'construcoes', icon:'🏗️', title:'Construções no mapa', sub:'Ficam onde você constrói — e podem cair',
        body:'<p>A construção fica <b>onde você a constrói</b>, visível para <b>todos os jogadores</b> no mapa. Outros jogadores podem <b>destruí-la</b> — e você pode destruir as deles chegando perto. Cada construção tem vida própria; repare a sua em Menu → Construir (15 ouro). Construir longe de tudo esconde, mas também afasta a produção da sua rotina: escolha o lugar com estratégia.</p>' },
      { id:'exploracao', icon:'🧭', title:'Exploração e descoberta', sub:'O mundo existe; você descobre',
        body:'<p>Nem tudo aparece ao redor do herói: pontos surgem a partir de ~500 m conforme você explora. Primeira visita a um lugar paga bônus de descoberta. Pressione o mapa para marcar um destino livre e viajar.</p>' }
    ]},
    { cat:'🌱 Começando', items:[
      { id:'comecar', icon:'🌱', title:'Como começar', sub:'O básico em um minuto',
        body:'<p>O <b>2Horizon</b> é um RPG de mapa para jogar de casa: seu herói virtual anda pelo mapa real, você não precisa sair nem andar na rua.</p>' +
          '<ul><li>Toque num ponto do mapa para ver o cartão dele: distância, custo em energia e o que dá para fazer ali.</li>' +
          '<li>Colete recursos, lute com monstros, fabrique itens e construa seu território.</li>' +
          '<li>O botão amarelo grande abre o menu; o botão de espadas leva ao monstro vivo mais perto.</li>' +
          '<li>Subir de nível restaura sua vida e aumenta a vida máxima em <b>+15</b> por nível.</li>' +
          '<li>Em <b>Menu → Personagem → Personalizar</b> você escolhe seu avatar entre 6 personagens — troca a arte sem perder progresso.</li>' +
          '<li>Aproxime bem o zoom para ver os <b>nomes das ruas</b> — ajuda a reconhecer o bairro e achar os lugares reais que viraram pontos do jogo.</li></ul>' },
      { id:'nascimento', icon:'🏠', title:'Nascimento do herói', sub:'Onde seu herói começa no mapa',
        body:'<p>No primeiro acesso você escolhe onde o herói nasce. Os pontos do mundo nascem ao redor desse lugar.</p>' +
          '<ul><li><b>Usar minha localização</b> (opcional, uma única vez): a posição é arredondada para uma grade de ~1 km — a coordenada exata nunca é guardada nem mostrada, e não há rastreamento.</li>' +
          '<li><b>Escolher no mapa</b>: toque no ponto desejado, ou escolha uma cidade da lista.</li>' +
          '<li><b>Começar em Campos dos Goytacazes</b>: direto, sem localização.</li></ul>' +
          '<p>Negar a localização não trava o jogo. Para trocar depois: <b>Menu → Configurações → Trocar</b> (o progresso é mantido).</p>' },
      { id:'energia', icon:'⚡', title:'Energia de jornada', sub:'600 no total, 1 a cada 10 m',
        body:'<p>Andar pelo mapa gasta <b>energia de jornada</b>: você tem <b>600</b> no máximo e cada viagem custa <b>1⚡ a cada 10 m</b> (arredondado para cima). O custo aparece no cartão antes de você confirmar.</p>' +
          '<ul><li>A energia regenera sozinha: <b>+1 a cada 30 segundos</b>, mesmo com o jogo fechado.</li>' +
          '<li><b>Ração de Viagem</b> devolve <b>+60⚡</b> na hora — toque na pílula de energia no topo ou use pelo menu/inventário.</li>' +
          '<li>Caminhadas custam metade da energia da viagem normal (veja o guia de caminhada).</li>' +
          '<li>Serviços de lugares reais também gastam ou devolvem energia: treinar na escola custa 20⚡, descansar no hotel enche os 600⚡ por 50 de ouro.</li></ul>' }
    ]},
    { cat:'🧭 Explorando o mapa', items:[
      { id:'viajar-expedicao', icon:'🚶', title:'Perto × Caminhar', sub:'Sem teletransporte: quem anda é o herói',
        body:'<p>Para destinos de até <b>300 m</b>, você vai direto pagando o custo cheio de energia. <b>Não há teletransporte</b> — só a rede de portais pula distância.</p>' +
          '<p><b>Pressione e segure qualquer ponto do mapa</b> para marcar um destino livre e viajar até lá. Ao chegar, novos pontos de coleta, monstros e lugares reais aparecem ao redor do herói — sempre há o que fazer a até <b>500 m</b>.</p>' +
          '<p>Acima de 300 m abre o <b>Caminhar até o objetivo</b>: custa <b>metade da energia</b> e o herói caminha pela rota desenhada no mapa, no ritmo certinho do cronômetro (de <b>5 s a 1 min</b>, conforme a distância). Ao chegar, ele age no destino ou o cartão do local abre automaticamente.</p>' +
          '<ul><li>Durante a caminhada você pode fechar o jogo: ao voltar, o herói está no ponto certo da rota — ou já chegou.</li>' +
          '<li><b>Cancelar</b> faz o herói voltar ao ponto de partida, mas a energia gasta <b>não volta</b>.</li>' +
          '<li>Enquanto caminha, não dá para coletar nem lutar — aguarde a chegada.</li></ul>' },
      { id:'coletar', icon:'🎒', title:'Coletar recursos', sub:'Rendimento e tempo de recarga',
        body:'<p>Estando no ponto, toque em <b>Coletar</b>: rende <b>2 a 4×</b> o recurso e <b>+6 XP</b>. A exceção é a Ração de Viagem de lugares reais, que rende <b>1×</b>.</p>' +
          '<ul><li>Depois de coletar, o ponto entra em recarga de <b>60 segundos</b> (pontinho cinza no mapa).</li>' +
          '<li>Madeira, pedra, ferro, ervas e cristal arcano alimentam a fabricação e as construções.</li>' +
          '<li>Os pontos são fixos: aprenda onde fica cada recurso e volte sempre ao mesmo lugar.</li></ul>' },
      { id:'lugares-reais', icon:'📍', title:'Lugares reais: spawns e serviços', sub:'Hospital cura, escola treina, bar esconde goblin…',
        body:'<p>Além dos pontos fixos do mundo, lugares reais do mapa ao redor do seu nascimento (até ~1,2 km) viram pontos do jogo, com o nome real do lugar no cartão. Alguns são <b>spawns</b> (recurso ou monstro sempre no mesmo lugar); outros são <b>serviços</b> — a rotina da sua cidade dentro do jogo. Quem conhece o bairro joga com estratégia.</p>' +
          wikiTable(['Lugar real', 'O que acontece ali'], [
            ['Bar / restaurante / café', 'Spawn de Ração de Viagem <b>ou</b> Goblin Saqueador'],
            ['Padaria / mercearia', 'Spawn de Ração de Viagem'],
            ['Igreja / templo', 'Spawn de Cristal Arcano'],
            ['Farmácia', 'Spawn de Ervas'],
            ['Parque / praça', 'Spawn de Ervas ou Madeira'],
            ['Oficina / ferraria', 'Spawn de Ferro + serviço de forja'],
            ['Cemitério', 'Spawn de Esqueleto Guerreiro (Raro)']
          ]) +
          wikiTable(['Serviço', 'Efeito · custa · recarga'], [
            ['🏥 Hospital / clínica — Curar', 'Vida cheia · 25 de ouro · 20 min'],
            ['🎓 Escola / universidade — Treinar', '+25 XP · 20⚡ · 30 min'],
            ['📚 Biblioteca / museu — Estudar', '+20 XP · 10⚡ · 1 h'],
            ['🚓 Delegacia — Fazer patrulha', '+35 de ouro e +15 XP · 30⚡ · 1 h'],
            ['🏋️ Estádio / ginásio — Treino pesado', '+40 XP · 40⚡ · 1 h'],
            ['🛏️ Hotel / pousada — Descansar', 'Energia cheia (600⚡) · 50 de ouro · 4 h'],
            ['🛒 Mercado / shopping — Comprar ração', '+1 Ração de Viagem · 20 de ouro · sem recarga'],
            ['⚒️ Oficina / ferraria — Forjar lingote', '+1 Lingote e +4 XP · 2× Ferro + 10 de ouro · sem recarga']
          ]) +
          '<p>São até <b>18 lugares</b> por área, sempre os mesmos, e cada serviço tem recarga própria naquele ponto. O cartão mostra efeito, custo e contagem antes de confirmar; sem ouro ou sem energia, o botão diz exatamente o que falta.</p>' +
          '<p>Tudo é <b>simulado, jogando de casa</b> — o jogo nunca pede para você ir ao lugar de verdade. Para encontrar esses pontos, só o centro arredondado do seu nascimento (~1 km) é consultado no mapa; sua posição exata nunca sai do aparelho. Se a consulta falhar, o mundo fixo continua jogável normalmente.</p>' },
      { id:'na-tela', icon:'📋', title:'Lista “Na tela agora”', sub:'Tudo que está visível, por categoria',
        body:'<p>O botãozinho de lista na pilha da esquerda mostra <b>tudo que está visível no mapa</b> naquele momento, agrupado em Monstros, Recursos, Serviços e Locais especiais, do mais perto para o mais longe — com distância, custo em energia e status (morto renascendo, recurso recuperando, local seu).</p>' +
          '<p>Toque numa linha para o mapa ir até o ponto e abrir o cartão dele. Em <b>Menu → Perto de você</b> fica a lista completa do mundo, ordenada por distância.</p>' }
    ]},
    { cat:'⚔️ Batalhas', items:[
      { id:'niveis-atributos', icon:'📈', title:'Nível decimal e atributos', sub:'Do 1.0 ao 50.0, décimo a décimo',
        body:'<p>Seu nível vai de <b>1.0 a 50.0</b> com casa decimal: 1.1, 1.2 … 2.0. Cada décimo já fortalece seus atributos. Eles sobem com o nível e com equipamentos, poções temporárias, esposa e pets — <b>não são treináveis</b>.</p>' +
          '<ul><li><b>Precisão × Esquiva</b> decide o acerto (MISS quando erra).</li>' +
          '<li><b>Defesa</b> amortece o dano: Ataque × 100 ÷ (100 + Defesa).</li>' +
          '<li><b>Crítico</b> é o multiplicador do golpe; <b>Chance de Crítico</b>, a probabilidade.</li>' +
          '<li><b>Sorte</b> dá chance de saque dobrado e ouro extra.</li>' +
          '<li><b>Velocidade</b> só muda o tempo de caminhar até o objetivo — equipamentos ajudam um pouco, montaria acelera de verdade.</li></ul>' +
          '<p>Monstros também têm nível (aparece no marcador) e perfil próprio: Morcego desvia, Golem aguenta, Goblin crita. <b>⭐ Elite</b> é raro, +5 níveis e saque triplo. Encarar monstro acima do seu nível rende XP bônus; farmar muito abaixo rende pouco.</p>' },
      { id:'monstros', icon:'⚔️', title:'Monstros, raridade e spawn', sub:'Quanto mais raro, mais demora para voltar',
        body:'<p>Cada monstro tem <b>espécie</b>, <b>tipo</b> (Monstro ou Semi-humano) e <b>raridade</b>. A raridade manda no <b>tempo de spawn</b>: derrotado, outro da espécie só aparece no mesmo ponto depois desse tempo.</p>' +
          wikiTable(['Raridade', 'Spawn', 'Quem'], [
            ['Comum', '60 s', 'Slime Azul, Morcego da Mata'],
            ['Incomum', '2 min', 'Goblin Saqueador (Semi-humano), Lobo Sombrio'],
            ['Raro', '4 min', 'Esqueleto Guerreiro (Semi-humano), Aranha da Mata'],
            ['Épico', '8 min', 'Elemental de Chamas, Golem de Pedra'],
            ['Chefe', 'não renasce', 'Guardiões dos locais especiais']
          ]) +
          '<p>Vencer rende <b>ouro, XP e saque</b> (2× um recurso). A luta é automática, com sua esposa ao lado. Se perder, você acorda no Acampamento com <b>1 de vida</b> — descanse na fogueira ou use uma Poção de Vida (<b>+50❤️</b>).</p>' },
      { id:'monstro-morto', icon:'💀', title:'O monstro morto no mapa', sub:'A caveira marca onde ele caiu',
        body:'<p>Quando você derrota um monstro, o corpo fica no mapa: ícone cinza, <b>caveira 💀</b> e barra de vida vazia. Não é bug — é o tempo de spawn correndo.</p>' +
          '<p>Toque no ícone para ver a ficha: espécie, tipo, raridade e a <b>contagem exata</b> para outro aparecer. Enquanto isso, o botão de lutar fica desabilitado. O botão de espadas sempre aponta para o monstro <b>vivo</b> mais perto.</p>' },
      { id:'locais-especiais', icon:'🏰', title:'Locais especiais e chefes', sub:'Território que vale pontos',
        body:'<p>Quatro locais especiais esperam um dono, cada um guardado por um <b>Chefe</b> que não renasce: conquista única.</p>' +
          wikiTable(['Local', 'Pontos', 'Guardião'], [
            ['Guilda Antiga', '120 pts', 'Troll de Guerra · 130 de vida'],
            ['Templo da Lua', '150 pts', 'Lich Lunar · 160 de vida'],
            ['Portal Ancestral', '180 pts', 'Sentinela de Cristal · 195 de vida'],
            ['Fortaleza', '200 pts', 'Dragão · 230 de vida']
          ]) +
          '<p>Venha preparado: vida cheia, poção no bolso e a esposa certa. Local conquistado soma pontos de território para sempre.</p>' },
      { id:'companheiras', icon:'💍', title:'Esposas', sub:'Quem luta ao seu lado — e dorme na mesma fogueira',
        body:'<p>Sua esposa luta com você em toda batalha. Troque quando quiser em <b>Menu → Personagem</b> ou tocando nela no mapa.</p>' +
          wikiTable(['Esposa', 'Em batalha'], [
            ['Valéria, a Bárbara', '−25% do dano recebido'],
            ['Luna, a Sacerdotisa', '+7 de dano por golpe'],
            ['Freya, a Exploradora', '+5 de dano e −10% do dano recebido']
          ]) +
          '<p>Contra monstros fortes, Valéria segura o dano; para farmar rápido os fracos, Luna encurta a luta; Freya é o equilíbrio.</p>' }
    ]},
    { cat:'🏗️ Território', items:[
      { id:'fabricar-construir', icon:'🔨', title:'Fabricar e construir', sub:'Do recurso bruto ao território',
        body:'<p>Em <b>Menu → Construir</b> você transforma recursos e ergue construções que <b>produzem sozinhas com o tempo</b> e somam pontos de território.</p>' +
          wikiTable(['Fabricar', 'Custa'], [
            ['Tábuas', '2× Madeira'],
            ['Tijolos', '2× Pedra'],
            ['Lingote', '2× Ferro + 1× Madeira'],
            ['Poção de Vida (+50❤️)', '2× Ervas']
          ]) +
          wikiTable(['Construção', 'Custa', 'Produz · pontos'], [
            ['Serraria', '4× Tábuas + 2× Pedra', 'Madeira · 60 pts'],
            ['Mina', '3× Tábuas + 3× Tijolos', 'Ferro · 80 pts'],
            ['Posto de Coleta', '5× Tábuas + 1× Lingote', 'Pedra · 90 pts'],
            ['Santuário', '4× Tijolos + 1× Cristal', 'Ervas · 100 pts'],
            ['Torre de Vigia', '6× Tijolos + 2× Lingotes', 'Cristal · 140 pts']
          ]) +
          '<p>Fabricar rende <b>+4 XP</b> e construir, <b>+20 XP</b>. A produção é recolhida automaticamente ao jogar.</p>' },
      { id:'missoes-ranking', icon:'📜', title:'Missões e classificações', sub:'Objetivos e pontos de território',
        body:'<p>As <b>missões</b> (botão de pergaminho ou Menu → Missões) pagam ouro e ração: coletar 5 vezes, vencer 3 batalhas, construir a primeira construção e reivindicar um local especial. Quando completar, toque em <b>Receber</b> — o pontinho vermelho avisa.</p>' +
          '<p>Seus <b>pontos de território</b> somam nível, construções e locais conquistados, e disputam a <b>Competição</b> contra jogadores de verdade, com ranking calculado no servidor.</p>' }
    ]},
    { cat:'💾 Sua conta e o futuro', items:[
      { id:'save-contas', icon:'💾', title:'Conta e save na nuvem', sub:'Tudo no servidor, nada no navegador',
        body:'<p>Seu personagem vive <b>na nuvem</b>: seu progresso não fica salvo no navegador, para evitar hack. Troque de aparelho, entre com login e senha e continue.</p>' +
          '<p>Conta é só <b>login + senha</b>, sem pedir e-mail, um personagem por conta. Guarde o código de recuperação do cadastro.</p>' },
      { id:'teletransporte', icon:'🌀', title:'Teletransporte (em breve)', sub:'Pular para outros mapas',
        body:'<p><b>Em breve:</b> uma habilidade para <b>teletransportar</b> o herói para outro ponto do mapa — ou outro mapa — escolhendo o destino, com tempo de recarga e requisitos ainda em balanceamento.</p>' +
          '<p>Como os spawns de lugares reais são fixos, o teletransporte vira uma ferramenta estratégica: pular direto para o cemitério do esqueleto raro ou para a igreja do cristal. Por enquanto, quem manda é a energia de jornada e a caminhada até o objetivo.</p>' }
    ]},
    { cat:'💡 Dicas e dúvidas', items:[
      { id:'faq', icon:'💡', title:'Perguntas frequentes', sub:'Respostas rápidas',
        body:'<p><b>Por que o monstro sumiu / virou caveira?</b><br>Você o derrotou: ele renasce no mesmo ponto depois do tempo de spawn da raridade (60 s a 8 min). Toque na caveira para ver a contagem.</p>' +
          '<p><b>Por que não consigo lutar/coletar?</b><br>Ou você ainda não chegou ao ponto (viaje ou caminhe até o objetivo), ou o ponto está em recarga, ou há uma caminhada em andamento.</p>' +
          '<p><b>Minha energia acabou. E agora?</b><br>Ela volta sozinha (+1 a cada 30 s). Com pressa, use uma Ração de Viagem (+60⚡): bares, restaurantes e padarias do mapa real são spawns de ração, o mercado vende ração por 20 de ouro e o hotel enche a energia por 50 de ouro.</p>' +
          '<p><b>Onde acho Cristal Arcano?</b><br>No Veio de Cristal do mundo fixo e em igrejas e templos reais perto do seu nascimento. A Torre de Vigia também produz cristal. Escola e biblioteca agora são serviços: treinar e estudar por XP.</p>' +
          '<p><b>Como curo sem voltar ao Acampamento?</b><br>Num hospital ou clínica real do mapa: curar tudo custa 25 de ouro, com recarga de 20 minutos naquele ponto. Poção de Vida (+50❤️) continua funcionando em qualquer lugar.</p>' +
          '<p><b>Perdi a luta. Perdi tudo?</b><br>Não: você acorda no Acampamento com 1 de vida, mantendo itens, ouro e território. Descanse na fogueira para encher a vida.</p>' +
          '<p><b>Preciso andar na rua ou ligar o GPS?</b><br>Não. Quem anda é o herói virtual; a localização é opcional e só no nascimento, arredondada para ~1 km.</p>' },
      { id:'dicas', icon:'⭐', title:'Dicas rápidas', sub:'Para jogar melhor desde o início',
        body:'<ul><li>Farm perto de casa: pontos fixos e lugares reais são sempre os mesmos — monte sua rota de coleta.</li>' +
          '<li>Destino longe? Caminhar até o objetivo custa metade da energia. Deixe o herói andando e volte depois.</li>' +
          '<li>Antes de um Chefe: vida cheia, poção no bolso e a Bárbara ao lado para segurar o dano.</li>' +
          '<li>Construa cedo: Serraria e Mina produzem enquanto você faz outra coisa.</li>' +
          '<li>Use a lista “Na tela agora” para não caçar ícone por ícone — ela já mostra status e distância.</li>' +
          '<li>Monte uma rotina de serviços: patrulha na delegacia paga o hotel, escola e ginásio viram XP todo dia.</li>' +
          '<li>Guarde rações para quando um monstro raro renascer longe: chegar rápido é metade da caça.</li></ul>' }
    ]}
  ];
  function wikiNorm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function wikiListHtml(query) {
    var q = wikiNorm((query || '').trim());
    var html = '', found = 0;
    WIKI.forEach(function (group) {
      var rows = group.items.filter(function (a) {
        return !q || wikiNorm(a.title + ' ' + a.sub + ' ' + group.cat + ' ' +
          a.body.replace(/<[^>]*>/g, ' ')).indexOf(q) >= 0;
      });
      if (!rows.length) return;
      found += rows.length;
      html += '<h3>' + group.cat + '</h3><div class="node-list">';
      rows.forEach(function (a) {
        html += '<button class="node wiki-entry" data-wiki="' + a.id + '" type="button">' +
          '<span class="wiki-entry-icon" aria-hidden="true">' + a.icon + '</span>' +
          '<span class="grow"><b>' + a.title + '</b><small>' + a.sub + '</small></span>' +
          '<span class="cost">›</span></button>';
      });
      html += '</div>';
    });
    if (!found) {
      html = '<p class="muted">🌙 Nenhum guia encontrado para “' + esc(query) +
        '”. Tente outra palavra — por exemplo: energia, monstro, cristal, caminhada.</p>';
    }
    return html;
  }
  function sheetWiki() {
    if (wikiArticle) {
      var art = null;
      WIKI.forEach(function (g) {
        g.items.forEach(function (a) { if (a.id === wikiArticle) art = a; });
      });
      if (art) {
        return '<div class="screen-head"><button class="back-btn" data-wiki-back type="button">‹ Wiki</button>' +
          '<h2>' + art.icon + ' ' + art.title + '</h2></div>' +
          '<div class="wiki-body">' + art.body + '</div>' +
          '<button class="btn btn-ghost btn-block" data-wiki-back type="button">‹ Voltar aos guias</button>';
      }
      wikiArticle = null;
    }
    return screenHead('Wiki') +
      '<p class="muted">Guias curtos para tirar dúvidas sem sair do jogo. ' +
      'Atualizados conforme o 2Horizon muda.</p>' +
      '<input class="wiki-search" type="search" data-wiki-search placeholder="🔎 Buscar na Wiki… (energia, monstro, cristal)" ' +
      'value="' + esc(wikiQuery) + '" aria-label="Buscar na Wiki">' +
      '<div id="wiki-list">' + wikiListHtml(wikiQuery) + '</div>';
  }

  function addConquestLayers() {
    if (!map || map.getSource('conquest')) return;
    map.addSource('conquest', { type:'geojson', data:{ type:'FeatureCollection', features:[] } });
    map.addLayer({ id:'conquest-fill', type:'fill', source:'conquest',
      filter:['==', ['geometry-type'], 'Polygon'],
      paint:{ 'fill-color':['get','color'], 'fill-opacity':0.22 } });
    map.addLayer({ id:'conquest-line', type:'line', source:'conquest',
      paint:{ 'line-color':['get','color'], 'line-width':2.5, 'line-opacity':0.9 } });
  }

  function casaRadius(level) { return 250 + ((level || 1) - 1) * 100; }
  function circleCoords(c, radiusM) {
    var pts = [], latR = radiusM / 111320, lngR = radiusM / (111320 * Math.cos(c.lat * Math.PI / 180));
    for (var i = 0; i <= 48; i++) {
      var a = i / 48 * Math.PI * 2;
      pts.push([c.lng + Math.cos(a) * lngR, c.lat + Math.sin(a) * latR]);
    }
    return pts;
  }
  function segCrossesCircle(a, b, c, radiusM) {
    var kx = 111320 * Math.cos(c.lat * Math.PI / 180), ky = 111320;
    var ax = (a.lng - c.lng) * kx, ay = (a.lat - c.lat) * ky;
    var bx = (b.lng - c.lng) * kx, by = (b.lat - c.lat) * ky;
    var dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
    var tt = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
    var px = ax + tt * dx, py = ay + tt * dy;
    return Math.sqrt(px * px + py * py) < radiusM;
  }
  function linkBlockedByCasa(a, b) {
    var blocker = null;
    (S.rivalBuildings || []).forEach(function (rb) {
      if (blocker || rb.id !== 'camp' || !rb.nation || rb.nation === S.nation) return;
      if (segCrossesCircle(a, b, rb, casaRadius(rb.level))) blocker = rb;
    });
    return blocker;
  }
  function drawConquest() {
    if (!map || !mapReady || !map.getSource('conquest')) return;
    var color = myNation() ? myNation().color : '#e8c15a', feats = [];
    S.links.forEach(function (l) {
      var pa = anchorPos(l[0]), pb = anchorPos(l[1]); if (!pa || !pb) return;
      feats.push({ type:'Feature', properties:{ color:color },
        geometry:{ type:'LineString', coordinates:[[pa.lng,pa.lat],[pb.lng,pb.lat]] } });
    });
    fieldList().forEach(function (f) {
      var pts = f.map(function (id) { var p = anchorPos(id); return [p.lng, p.lat]; });
      pts.push(pts[0]);
      feats.push({ type:'Feature', properties:{ color:color },
        geometry:{ type:'Polygon', coordinates:[pts] } });
    });
    (S.buildings || []).filter(function (x) { return x.id === 'camp'; }).forEach(function (camp) {
      feats.push({ type:'Feature', properties:{ color:color },
        geometry:{ type:'Polygon', coordinates:[circleCoords(camp, casaRadius(camp.level))] } });
    });
    (S.rivalBuildings || []).filter(function (x) { return x.id === 'camp' && x.nation; }).forEach(function (camp) {
      var rn = nation(camp.nation);
      feats.push({ type:'Feature', properties:{ color: rn ? rn.color : '#e05252' },
        geometry:{ type:'Polygon', coordinates:[circleCoords(camp, casaRadius(camp.level))] } });
    });
    map.getSource('conquest').setData({ type:'FeatureCollection', features:feats });
  }
  function render() {
    tickWorld(); renderHud(); renderExpedition(); refreshMarkers(); refreshBuildings();
    if (sheet) renderSheet();
    updateHeroMarker(); drawExpeditionRoute(); drawConquest();
  }
  function renderLog() { if (sheet === 'diario') renderSheet(); }
  function renderExpedition() {
    var bar = document.getElementById('expedition-bar');
    if (!S.expedition) { bar.hidden = true; return; }
    var left = Math.max(0, S.expedition.endsAt - Date.now());
    var pctDone = Math.min(100, 100 - (left / S.expedition.total) * 100);
    bar.hidden = false;
    bar.innerHTML = '<span>🚶 Caminhando para <b>' + esc((node(S.expedition.to) || {}).name || S.expedition.toName || 'destino') + '</b> · ' +
      Math.ceil(left / 1000) + 's</span><span class="track"><i style="width:' + pctDone + '%"></i></span>' +
      '<button id="exp-cancel" type="button">Cancelar</button>';
    document.getElementById('exp-cancel').addEventListener('click', function () {
      addLog('🧭 Caminhada cancelada — o herói voltou ao ponto de partida. A energia gasta não volta.');
      S.expedition = null; save(); render();
    });
  }
  function bindActions(root) {
    root.querySelectorAll('[data-close]').forEach(function (b) {
      b.addEventListener('click', closeSheet);
    });
    root.querySelectorAll('[data-open]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.open === 'wiki') { wikiArticle = null; wikiQuery = ''; }
        openSheet(b.dataset.open);
      });
    });
    root.querySelectorAll('[data-wiki]').forEach(function (b) {
      b.addEventListener('click', function () {
        wikiArticle = b.dataset.wiki; renderSheet();
        document.getElementById('sheet-content').scrollTop = 0;
      });
    });
    root.querySelectorAll('[data-wiki-back]').forEach(function (b) {
      b.addEventListener('click', function () {
        wikiArticle = null; renderSheet();
        document.getElementById('sheet-content').scrollTop = 0;
      });
    });
    var wikiSearch = root.querySelector('[data-wiki-search]');
    if (wikiSearch) {
      wikiSearch.addEventListener('input', function () {
        wikiQuery = wikiSearch.value;
        var list = document.getElementById('wiki-list');
        if (list) { list.innerHTML = wikiListHtml(wikiQuery); bindActions(list); }
      });
    }
    root.querySelectorAll('[data-node]').forEach(function (b) {
      b.addEventListener('click', function () {
        selectedId = b.dataset.node; focusNode(selectedId); openSheet('node'); refreshMarkers();
      });
    });
    root.querySelectorAll('[data-act]').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = node(selectedId), act = b.dataset.act;
        if (act === 'travel') { if (travel(n)) { save(); render(); } }
        else if (act === 'expedition') startExpedition(n);
        else if (act === 'goto-collect') { startExpedition(n, 'collect'); }
        else if (act === 'goto-fight') { startExpedition(n, 'fight'); }
        else if (act === 'collect') collect(n);
        else if (act === 'fight') fightMonster(n);
        else if (act === 'claim') claimSite(n);
        else if (act === 'rest30') rest(30, 0.25);
        else if (act === 'rest120') rest(120, 0.5);
        else if (act === 'rest300') rest(300, 0.75);
        else if (act === 'rest900') rest(900, 1);
        else if (act === 'rest-cancel') { S.resting = null; save(); render(); }
        else if (act === 'service') useService(n);
        else if (act === 'dominate') dominateMarco(n);
        else if (act === 'key') {
          S.keyCd = S.keyCd || {};
          var wait = (S.keyCd[n.id] || 0) - Date.now();
          if (wait > 0) { toast('🔑 Nova chave em ' + fmtCountdown(wait / 1000) + '.'); return; }
          if ((S.keys[n.id] || 0) >= 5) { toast('🔑 Você já tem 5 chaves deste marco.'); return; }
          S.keys[n.id] = Math.min(5, (S.keys[n.id] || 0) + 1);
          S.keyCd[n.id] = Date.now() + 2 * 60 * 1000;
          addLog('🔑 Chave de <b>' + esc(n.name) + '</b> (' + S.keys[n.id] + '/5). Próxima em 2m.');
          save(); render(); }
        else if (act === 'reinforce') reinforceMarco(n);
        else if (act === 'ration') useItem('ration');
        else if (act === 'potion') useItem('potion');
        else if (act === 'reset-spawn') {
          if (confirm('Trocar o local de nascimento? Seu progresso é mantido e o herói volta ao Acampamento no novo local.')) {
            removePoiMarkers(); POI_NODES = [];
            S.spawn = null; S.pos = 'camp'; selectedId = 'camp'; closeSheet(); save(); render(); showSpawnModal();
          }
        }
      });
    });
    root.querySelectorAll('[data-craft]').forEach(function (b) {
      b.addEventListener('click', function () {
        craft(CRAFTS.filter(function (c) { return c.id === b.dataset.craft; })[0]);
      });
    });
    root.querySelectorAll('[data-build]').forEach(function (b) {
      b.addEventListener('click', function () {
        build(BUILDINGS.filter(function (x) { return x.id === b.dataset.build; })[0]);
      });
    });
    root.querySelectorAll('[data-mission]').forEach(function (b) {
      b.addEventListener('click', function () {
        claimMission(MISSIONS.filter(function (m) { return m.id === b.dataset.mission; })[0]);
      });
    });
    root.querySelectorAll('[data-hero]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.hero;
        if (!HEROES[k]) return;
        if (HEROES[k].cat === 'cosplay' && !cosplayActive(k)) {
          if (S.gold < COSPLAY_PRICE) {
            toast('Faltam ' + (COSPLAY_PRICE - S.gold) + ' ouro para este cosplay 🪙');
            return;
          }
          if (!confirm('Alugar este avatar cosplay por ' + COSPLAY_PRICE + ' ouro/mês?')) return;
          S.gold -= COSPLAY_PRICE;
          S.cosplayUntil = S.cosplayUntil || {};
          S.cosplayUntil[k] = Date.now() + 30 * 24 * 3600 * 1000;
          addLog('🎭 Cosplay alugado por <b>' + COSPLAY_PRICE + ' ouro</b> até ' +
            new Date(S.cosplayUntil[k]).toLocaleDateString('pt-BR') + '!');
        }
        S.hero = k;
        save(); render(); sendPresence();
      });
    });
    root.querySelectorAll('[data-nation]').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = nation(b.dataset.nation);
        if (!n || n.sealed || S.level < 3) return;
        if (S.nation && !confirm('Trocar de nação? Seus elos caem e os marcos ficam com a antiga nação.')) return;
        S.nation = n.id; S.links = [];
        addLog('🏳️ Juramento feito: você agora luta por <b>' + n.name + '</b> (' + n.continent + ').');
        toast('🏳️ ' + n.name + ' recebe você!', n.crest);
        save(); render();
      });
    });
    root.querySelectorAll('[data-link]').forEach(function (b) {
      b.addEventListener('click', function () {
        var from = node(selectedId), to = node(b.dataset.link);
        if (!from || !to || (S.keys[to.id] || 0) < 1) return;
        var td = haversineM(nodePos(from), nodePos(to));
        var cost = Math.ceil(td / 50);
        if (S.energy < cost) { toast('⚡ Energia insuficiente para o elo (' + cost + '⚡).'); return; }
        var blocker = linkBlockedByCasa(nodePos(from), nodePos(to));
        if (blocker) { toast('🏠 O elo cruza o domínio da Casa de ' + (blocker.ownerName || 'um rival') +
          '. Demola a Casa para passar!'); return; }
        S.energy -= cost; S.keys[to.id]--;
        S.links.push([from.id, to.id]);
        var fields = fieldList();
        addLog('🔗 Elo criado: <b>' + esc(from.name) + '</b> ↔ <b>' + esc(to.name) + '</b>.' +
          (fields.length ? ' Campos fechados: <b>' + fields.length + '</b>.' : ''));
        toast('🔗 Elo criado!', 'ui_marcadores_especiais_pvp.webp');
        save(); render(); drawConquest();
      });
    });
    root.querySelectorAll('[data-link-anchor]').forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.dataset.linkAnchor.split('|');
        var pa = anchorPos(parts[0]), pb = anchorPos(parts[1]);
        if (!pa || !pb) return;
        var td = haversineM(pa, pb), cost = Math.ceil(td / 50);
        if (S.energy < cost) { toast('⚡ Energia insuficiente para o elo (' + cost + '⚡).'); return; }
        var blocker2 = linkBlockedByCasa(pa, pb);
        if (blocker2) { toast('🏠 O elo cruza o domínio da Casa de ' + (blocker2.ownerName || 'um rival') +
          '. Demola a Casa para passar!'); return; }
        S.energy -= cost; S.links.push([parts[0], parts[1]]);
        var fields = fieldList();
        addLog('🔗 Elo criado: <b>' + esc(anchorName(parts[0])) + '</b> ↔ <b>' + esc(anchorName(parts[1])) + '</b>.' +
          (fields.length ? ' Regiões fechadas: <b>' + fields.length + '</b> (' +
            fields.reduce(function (sum, f) { return sum + fieldPoints(f); }, 0) + ' pts para a nação).' : ''));
        toast('🔗 Elo criado!', 'ui_marcadores_especiais_pvp.webp');
        save(); render(); drawConquest();
      });
    });
    root.querySelectorAll('[data-repair]').forEach(function (b) {
      b.addEventListener('click', function () {
        var built = S.buildings.filter(function (x) { return (x.uid || x.id) === b.dataset.repair; })[0];
        if (!built) return;
        var tpl = BUILDINGS.filter(function (x) { return x.id === built.id; })[0];
        if (!tpl) return;
        if (S.gold < 15) { toast('Ouro insuficiente (15).'); return; }
        S.gold -= 15; built.hp = buildingMaxHp(tpl, built);
        addLog('🛠️ <b>' + tpl.name + '</b> reparada (' + built.hp + ' de vida).');
        save(); render();
      });
    });
    root.querySelectorAll('[data-account]').forEach(function (b) {
      b.addEventListener('click', function () {
        var action = b.dataset.account;
        var msg = document.getElementById('acc-msg');
        function fail(e) { if (msg) msg.textContent = '⚠️ ' + e.message; else toast('⚠️ ' + e.message); }
        if (action === 'logout') {
          api('logout', { method:'POST', body:'{}' }).then(function () {
            account = null; toast('Você saiu da conta.'); setTimeout(function () { location.reload(); }, 500);
          }).catch(fail);
          return;
        }
        if (action === 'delete-character') {
          if (!confirm('Deletar o personagem e recomeçar do zero na mesma conta?')) return;
          api('character', { method:'DELETE' }).then(function () {
            try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
            toast('Personagem deletado. Recomeçando…');
            setTimeout(function () { location.reload(); }, 800);
          }).catch(fail);
          return;
        }
        var user = (document.getElementById('acc-user') || {}).value || '';
        var pass = (document.getElementById('acc-pass') || {}).value || '';
        api(action, { method:'POST', body: JSON.stringify({ username:user, password:pass }) })
          .then(function (d) {
            account = { username:d.username };
            if (d.recoveryCode) alert('Conta criada! Seu código de recuperação (guarde print):\n\n' + d.recoveryCode +
              '\n\nSem ele, senha esquecida = conta perdida.');
            addLog('☁️ Conta <b>' + esc(d.username) + '</b> conectada. Progresso migrado para a nuvem.');
            save(); render();
          }).catch(fail);
      });
    });
    root.querySelectorAll('[data-portal]').forEach(function (b) {
      b.addEventListener('click', function () {
        var from = S.buildings.filter(function (x) { return x.uid === b.getAttribute('data-portal'); })[0];
        if (!from) return;
        if (Math.round(haversineM(heroPos(), from)) > 250) { toast('🌀 Chegue perto do portal para entrar (250 m).'); return; }
        portalFrom = from.uid; openSheet('portal');
      });
    });
    root.querySelectorAll('[data-portal-exit]').forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.getAttribute('data-portal-exit').split('|');
        var to = { lat: parseFloat(parts[0]), lng: parseFloat(parts[1]) };
        var cost = Math.min(120, Math.max(10, Math.round(haversineM(heroPos(), to) / 100000)));
        if (S.energy < cost) { toast('⚡ Energia insuficiente para atravessar (' + cost + ').'); return; }
        S.energy -= cost; S.energyTs = Date.now();
        S.heroAt = to; S.pos = 'travel-point';
        addLog('🌀 Você atravessou a <b>rede de portais</b> (-' + cost + '⚡).');
        toast('🌀 Você saiu do outro lado do mundo!');
        save(); closeSheet(); render();
        if (map) map.jumpTo({ center:[to.lng, to.lat], zoom:15 });
      });
    });
    root.querySelectorAll('[data-upgrade]').forEach(function (b) {
      b.addEventListener('click', function () {
        var built = S.buildings.filter(function (x) { return (x.uid || x.id) === b.dataset.upgrade; })[0];
        if (!built) return;
        var tpl = BUILDINGS.filter(function (x) { return x.id === built.id; })[0];
        if (!tpl || (built.level || 1) >= BUILDING_MAX_LEVEL) return;
        var cost = upgradeCost(tpl, built);
        if (!canPay(cost)) { toast('Faltam materiais: ' + costText(cost)); return; }
        pay(cost);
        built.level = (built.level || 1) + 1;
        built.hp = buildingMaxHp(tpl, built);
        addLog('⬆️ <b>' + tpl.name + '</b> subiu para o nível <b>' + built.level + '</b>: ' +
          built.hp + ' de vida' + (tpl.produces ? ', produção ' + built.level + 'x/min' : '') +
          ', defesa reforçada. Que tentem derrubar!');
        toast('⬆️ ' + tpl.name + ' Nv. ' + built.level, tpl.img);
        save(); render();
      });
    });
    root.querySelectorAll('[data-attack-building]').forEach(function (b) {
      b.addEventListener('click', function () {
        var rb = (S.rivalBuildings || [])[+b.dataset.attackBuilding] || rivalSel;
        if (!rb) return;
        var tpl = BUILDINGS.filter(function (x) { return x.id === rb.id; })[0];
        var foe = { name: tpl.name + ' de ' + rb.owner, hp: Math.round(rb.hp / 2), atk: 10,
          xp: 30, gold: 40, img: tpl.img };
        battle(foe, foe.name, function () {
          if (rb.real && rb.uid) {
            api('attack-building', { method:'POST',
              body: JSON.stringify({ owner: rb.owner, uid: rb.uid }) }).catch(function () {});
          }
          S.rivalBuildings = S.rivalBuildings.filter(function (x) { return x !== rb; });
          if (tpl.produces) S.inv[tpl.produces] += 5;
          if (!S.stats) S.stats = { buildingsDestroyed:0, marcosDominated:0 }; S.stats.buildingsDestroyed++;
          addLog('💥 Você destruiu a <b>' + tpl.name + ' de ' + esc(rb.owner) + '</b>! Saque: 5x ' + (tpl.produces ? RES[tpl.produces].name : 'ouro') + '.');
          toast('💥 Construção rival destruída!', tpl.img);
          save(); render();
        }, { foeId:'bld_' + rb.id, tier: rb.id === 'camp' ? 'boss' : 'guardian' });
      });
    });
    root.querySelectorAll('[data-page]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.page === 'prev') onlinePage--;
        else if (b.dataset.page === 'next') onlinePage++;
        else onlinePage = +b.dataset.page;
        renderSheet();
      });
    });
    root.querySelectorAll('[data-react]').forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.dataset.react.split('|');
        S.reactions = S.reactions || {};
        if (S.reactions[parts[1]] === parts[0]) delete S.reactions[parts[1]];
        else S.reactions[parts[1]] = parts[0];
        toast(parts[0] === 'like' ? '👍 Aura azul para esse jogador!' : '👎 Aura vermelha para esse jogador!');
        save(); renderSheet(); refreshBuildings();
      });
    });
    root.querySelectorAll('[data-react-remove]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (S.reactions) delete S.reactions[b.dataset.reactRemove];
        save(); renderSheet(); refreshBuildings();
      });
    });
    root.querySelectorAll('[data-act="friend-add"]').forEach(function (b) {
      b.addEventListener('click', function () {
        var input = document.getElementById('friend-nick');
        var nick = (input.value || '').trim().toLowerCase().replace(/^@/, '');
        if (!/^[a-z0-9_]{3,20}$/.test(nick)) { toast('Nick inválido.'); return; }
        if (account && nick === account.username) { toast('Esse é você 😄'); return; }
        S.reactions = S.reactions || {};
        S.reactions[nick] = 'like';
        toast('👍 @' + nick + ' adicionado com aura azul!');
        save(); renderSheet(); refreshBuildings();
      });
    });
    root.querySelectorAll('[data-companion]').forEach(function (b) {
      b.addEventListener('click', function () {
        S.companion = b.dataset.companion;
        addLog('🤝 A <b>' + companion().name + '</b> agora luta ao seu lado.');
        save(); render();
      });
    });
  }

  // ---------- Mapa (OpenFreeMap + MapLibre, estilo noturno próprio, sem GPS) ----------
  /* Coordenadas do MapLibre são [lng, lat] — o inverso do Leaflet.
     Todo o resto do jogo continua {lat, lng}; a conversão mora só aqui. */
  function pinHtml(n) {
    var defeated = n.type === 'monster' && (S.cooldowns[n.id] || 0) > Date.now();
    var cls = 'pin ' + n.type + (n.type === 'monster' ? ' portrait' : '') +
      (defeated ? ' defeated' : '') +
      (n.id === selectedId && sheet === 'node' ? ' selected' : '');
    var html = '<div class="' + cls + '"><span class="disc">' + (defeated ? '<span style="font-size:30px">💀</span>' : '<img src="' + ART + n.img + '" alt="">') + '</span>' +
      (defeated ? '<span class="dead-badge">💀</span>' : '');
    if (n.type === 'res') {
      var ready = (S.cooldowns[n.id] || 0) <= Date.now();
      html += '<span class="dot' + (ready ? ' ready' : '') + '"></span>';
    }
    if (n.type === 'monster') {
      var mst = monsterStats(n);
      html += '<span class="dot' + (defeated ? '' : ' ready') + '"></span>' +
        '<span class="hpbar"><i style="width:' + (defeated ? 0 : battleState && battleState.nodeId === n.id ? Math.max(0, Math.round(battleState.foeHpNow / battleState.foe.hp * 100)) : 100) + '%"></i></span>' +
        '<span class="pin-level' + (mst.elite ? ' elite' : '') + '">' +
        (mst.elite ? '⭐' : '') + fmtLevel(mst.level) + '</span>';
    }
    if (n.type === 'site' && S.sites.indexOf(n.id) >= 0) html += '<span class="dot owned"></span>';
    var svp = serviceOf(n);
    if (svp) {
      html += '<span class="service-badge">' + svp.emoji + '</span>' +
        '<span class="dot' + (serviceCdLeft(n) <= 0 ? ' ready' : '') + '"></span>';
    }
    return html + '</div>';
  }
  function pinElement(html, extraCls, zIndex, title) {
    var el = document.createElement('div');
    el.className = 'map-pin' + (extraCls ? ' ' + extraCls : '');
    if (zIndex) el.style.zIndex = zIndex;
    if (title) el.title = title;
    el.innerHTML = html;
    el._pinHtml = html;
    return el;
  }
  function setPinHtml(marker, html) {
    var el = marker.getElement();
    if (el._pinHtml !== html) { el.innerHTML = html; el._pinHtml = html; }
  }
  var buildingMarkers = {};
  function refreshBuildings() {
    if (!map) return;
    var seen = {};
    function marker(key, b, lat, lng, rival, rb) {
      seen[key] = 1;
      var reaction = rival && rb && S.reactions
        ? (S.reactions[rb.owner] || S.reactions[String(rb.ownerName || '').toLowerCase()]) : null;
      var html = '<div class="pin building' + (!rival ? ' own' : reaction ? ' aura-' + reaction : '') +
        '"><img class="building-art" src="' + ART + b.img + '" alt="">' +
        '<span class="dot ' + (rival ? '' : 'owned') + '"></span></div>';
      if (!buildingMarkers[key]) {
        var el = pinElement(html, 'building-pin', 800, b.name);
        el.addEventListener('click', function (e) {
          e.stopPropagation();
          if (!rival && b.id === 'camp') { selectedId = 'camp'; openSheet('node'); }
          else if (rival) { rivalSel = rb; openSheet('rival'); }
          else openSheet('construir');
        });
        buildingMarkers[key] = new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(map);
      } else {
        buildingMarkers[key].setLngLat([lng, lat]);
        setPinHtml(buildingMarkers[key], html);
      }
    }
    S.buildings.forEach(function (built) {
      var b = BUILDINGS.filter(function (x) { return x.id === built.id; })[0];
      if (b) marker('own-' + built.id, b, built.lat, built.lng, false);
    });
    (S.rivalBuildings || []).forEach(function (rb, i) {
      var b = BUILDINGS.filter(function (x) { return x.id === rb.id; })[0];
      if (b) marker('rival-' + i, b, rb.lat, rb.lng, true, rb);
    });
    Object.keys(buildingMarkers).forEach(function (k) {
      if (!seen[k]) { buildingMarkers[k].remove(); delete buildingMarkers[k]; }
    });
  }
  var clusterGroups = {}, clusterList = [];
  function declutter() {
    if (!map || !map.project) return;
    var nodes = allNodes().filter(function (n) { return nodeMarkers[n.id]; });
    var pts = nodes.map(function (n) {
      var pos = nodePos(n); var px = map.project([pos.lng, pos.lat]);
      return { n:n, x:px.x, y:px.y };
    });
    function pinPriority(n) {
      if (battleState && battleState.nodeId === n.id) return 100;
      if (n.id === selectedId) return 90;
      if ((S.cooldowns[n.id] || 0) > Date.now()) return 80;
      if (n.type === 'monster') return 70;
      if (n.type === 'site') return 60;
      if (serviceOf(n)) return 50;
      return 10;
    }
    pts.sort(function (a, b) { return pinPriority(b.n) - pinPriority(a.n); });
    var used = {}, groups = {};
    pts.forEach(function (a) {
      if (used[a.n.id]) return;
      var group = [a];
      pts.forEach(function (b) {
        if (b !== a && !used[b.n.id] && Math.hypot(a.x - b.x, a.y - b.y) < 46) group.push(b);
      });
      group.forEach(function (g) { used[g.n.id] = 1; });
      groups[a.n.id] = group.map(function (g) { return g.n.id; });
    });
    clusterGroups = groups;
    nodes.forEach(function (n) {
      var el = nodeMarkers[n.id].getElement();
      var isHead = !!groups[n.id];
      /* Alvo da batalha, selecionado e monstro morto (caveira) nunca
         somem no agrupamento — o jogador precisa ver onde caiu. */
      el.style.display = (isHead || pinPriority(n) >= 80) ? '' : 'none';
      /* E fica POR CIMA do herói/esposa: alvo da luta, selecionado e
         caveira nunca atrás dos retratos (efeitos no monstro visível). */
      var pr = pinPriority(n);
      el.style.zIndex = pr >= 100 ? 1100 : pr >= 90 ? 1050 : pr >= 80 ? 1040 : '';
      if (isHead) {
        var extra = groups[n.id].length - 1;
        var badge = el.querySelector('.cluster-badge');
        if (extra > 0 && !badge) {
          badge = document.createElement('span'); badge.className = 'cluster-badge';
          el.firstChild.appendChild(badge);
        }
        if (badge) { badge.textContent = '+' + extra; badge.style.display = extra > 0 ? '' : 'none'; }
      }
    });
  }
  function refreshMarkers() {
    if (!map) return;
    allNodes().forEach(function (n) {
      if (nodeMarkers[n.id]) {
        /* Reposiciona sempre: o nascimento pode carregar depois do
           mapa e os pontos fixos mudam de lugar com ele — marcador
           parado no lugar velho engana a distância do cartão. */
        var np = nodePos(n);
        nodeMarkers[n.id].setLngLat([np.lng, np.lat]);
        setPinHtml(nodeMarkers[n.id], pinHtml(n));
      }
    });
    declutter();
  }
  function showConfirm(n) {
    var btn = document.getElementById('confirm-action');
    if (!btn) return;
    btn.hidden = false;
    if (map && map.project) { var pp = nodePos(n); var px = map.project([pp.lng, pp.lat]);
      btn.style.left = Math.max(8, px.x - 40) + 'px'; btn.style.top = (px.y + 34) + 'px'; }
    btn.textContent = n.type === 'monster' ? '⚔️ Lutar' : '🎒 Coletar';
    btn.onclick = function () {
      btn.hidden = true;
      var d = distFromHero(n);
      if (d <= 100) { if (n.type === 'monster') fightMonster(n); else collect(n); }
      else startExpedition(n, n.type === 'monster' ? 'fight' : 'collect');
    };
  }
  function addNodeMarker(n) {
    if (!map || nodeMarkers[n.id]) return;
    var np = nodePos(n);
    var el = pinElement(pinHtml(n), '', 0, n.name);
    el.addEventListener('click', function (e) {
      e.stopPropagation();
      var group = clusterGroups[n.id] || [n.id];
      if (group.length > 1) { clusterList = group.slice(); openSheet('cluster'); }
      else if (n.type === 'monster' || n.type === 'res') { selectedId = n.id; showConfirm(n); }
      else { selectedId = n.id; openSheet(n.type === 'camp' ? 'node' : 'resumo'); }
      refreshMarkers();
    });
    nodeMarkers[n.id] = new maplibregl.Marker({ element: el })
      .setLngLat([np.lng, np.lat]).addTo(map);
  }
  function removePoiMarkers() {
    POI_NODES.forEach(function (n) {
      if (nodeMarkers[n.id]) nodeMarkers[n.id].remove();
      delete nodeMarkers[n.id];
    });
  }

  /* ----- Spawns em lugares reais (OpenStreetMap via Overpass) -----
     Categoria do lugar -> o que nasce ali, sempre no mesmo ponto.
     Só o centro arredondado do nascimento (~1 km) sai do aparelho. */
  /* Ordem importa: a primeira categoria que casa vence (hospital antes
     de farmácia, escola antes de biblioteca etc.). Tags conferidas no
     vocabulário do OpenStreetMap: amenity/shop/leisure/tourism/craft/
     landuse. Escola virou serviço de treino (não mais cristal); cristal
     fica com igreja/templo. Mercado grande vira compra de ração; padaria
     e mercearia continuam spawn de ração. Oficina mantém o spawn de
     ferro e ganha o serviço de forja no mesmo ponto. */
  var POI_CATEGORIES = [
    { key:'marco', label:'Ponto famoso', service:'visit', img:'site_old_guild.webp',
      test:function (t) {
        return /^(attraction|viewpoint|zoo|theme_park|aquarium)$/.test(t.tourism || '') ||
          /^(monument|memorial|castle|fort|ruins)$/.test(t.historic || '') ||
          /^(theatre|cinema|townhall)$/.test(t.amenity || '');
      } },
    { key:'hospital', label:'Hospital / clínica', service:'heal', img:'place_loja_pocoes.webp',
      test:function (t) { return /^(hospital|clinic|doctors)$/.test(t.amenity || ''); } },
    { key:'delegacia', label:'Delegacia', service:'patrol', img:'place_torre_vigia.webp',
      test:function (t) { return t.amenity === 'police'; } },
    { key:'hotel', label:'Hotel / pousada', service:'rest', img:'place_acampamento_tenda.webp',
      test:function (t) { return /^(hotel|hostel|guest_house)$/.test(t.tourism || ''); } },
    { key:'escola', label:'Escola / universidade', service:'train', img:'place_campo_treinamento.webp',
      test:function (t) { return /^(school|university|college)$/.test(t.amenity || ''); } },
    { key:'biblioteca', label:'Biblioteca / museu', service:'study', img:'place_quadro_missoes.webp',
      test:function (t) { return t.amenity === 'library' || t.tourism === 'museum'; } },
    { key:'ginastica', label:'Estádio / ginásio', service:'gym', img:'place_campo_treinamento.webp',
      test:function (t) { return /^(stadium|sports_centre|fitness_centre)$/.test(t.leisure || ''); } },
    { key:'mercado', label:'Mercado / shopping', service:'market', img:'place_barraca_mercado.webp',
      test:function (t) { return /^(mall|supermarket)$/.test(t.shop || '') || t.amenity === 'marketplace'; } },
    { key:'comida', label:'Bar / restaurante', spawn:'comida',
      test:function (t) { return /^(bar|pub|restaurant|cafe|fast_food|biergarten)$/.test(t.amenity || ''); } },
    { key:'padaria', label:'Padaria / mercearia', spawn:'ration',
      test:function (t) { return /^(bakery|convenience|greengrocer)$/.test(t.shop || ''); } },
    { key:'igreja', label:'Igreja / templo', spawn:'crystal',
      test:function (t) { return t.amenity === 'place_of_worship'; } },
    { key:'farmacia', label:'Farmácia', spawn:'herb',
      test:function (t) { return t.amenity === 'pharmacy' || t.shop === 'chemist'; } },
    { key:'parque', label:'Parque / praça', spawn:'parque',
      test:function (t) { return /^(park|garden|nature_reserve)$/.test(t.leisure || ''); } },
    { key:'oficina', label:'Oficina / ferraria', spawn:'iron', service:'forge',
      test:function (t) { return !!t.craft || /^(doityourself|hardware|trade)$/.test(t.shop || ''); } },
    { key:'pedreira', label:'Material de construção', spawn:'stone',
      test:function (t) { return /^(building_materials|stone|tiles)$/.test(t.shop || '') || t.landuse === 'quarry'; } },
    { key:'mata', label:'Mata / bosque', spawn:'wood',
      test:function (t) { return t.natural === 'wood' || t.landuse === 'forest'; } },
    { key:'cemiterio', label:'Cemitério', spawn:'skeleton',
      test:function (t) { return t.amenity === 'grave_yard' || t.landuse === 'cemetery'; } }
  ];
  function poiHash(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function poiNodeFrom(el, cat) {
    var t = el.tags || {};
    var lat = el.lat != null ? el.lat : (el.center && el.center.lat);
    var lng = el.lon != null ? el.lon : (el.center && el.center.lon);
    if (lat == null || lng == null) return null;
    var id = 'poi-' + el.type + '-' + el.id;
    var place = t.name || cat.label;
    var spawn = cat.spawn, h = poiHash(id);
    if (spawn === 'comida') spawn = h % 2 ? 'ration' : 'goblin';
    if (spawn === 'parque') spawn = h % 2 ? 'herb' : 'wood';
    var base = { id:id, poi:true, poiLabel:cat.label, name:place, lat:lat, lng:lng };
    if (cat.service && !cat.spawn) {
      var sv = SERVICES[cat.service];
      base.type = 'service'; base.service = cat.service; base.img = cat.img;
      base.desc = sv.desc + ' Serviço fixo deste lugar real do mapa — tudo ' +
        'simulado, jogando de casa: você nunca precisa ir ao lugar de verdade.';
      return base;
    }
    if (cat.service) base.service = cat.service; // oficina: spawn + forja
    if (spawn === 'goblin' || spawn === 'skeleton') {
      var tpl = node(spawn);
      base.type = 'monster'; base.speciesId = tpl.id; base.species = tpl.species; base.kind = tpl.kind;
      base.rarity = tpl.rarity; base.img = tpl.img; base.hp = tpl.hp; base.atk = tpl.atk;
      base.xp = tpl.xp; base.gold = tpl.gold; base.loot = tpl.loot.slice();
      base.desc = 'Um ' + tpl.species + ' fez deste lugar o seu ponto. Spawn fixo: ' +
        'derrotado, outro renasce aqui em ' + fmtSecs(rarityOf(tpl).respawn) + '.';
    } else {
      base.type = 'res'; base.res = spawn;
      base.img = spawn === 'crystal' ? 'res_crystal.webp'
        : spawn === 'wood' ? 'res_wood.webp' : RES[spawn].img;
      base.desc = 'Spawn fixo de ' + RES[spawn].name + ' neste lugar real do mapa. ' +
        'Quem conhece o ponto volta aqui para coletar.' +
        (base.service ? ' E a forja daqui transforma ferro em lingote.' : '');
    }
    return base;
  }
  function selectPoiNodes(elements, center) {
    var byCat = {};
    (elements || []).forEach(function (el) {
      var t = el.tags || {}, cat = null;
      for (var i = 0; i < POI_CATEGORIES.length; i++) {
        if (POI_CATEGORIES[i].test(t)) { cat = POI_CATEGORIES[i]; break; }
      }
      if (!cat) return;
      var n = poiNodeFrom(el, cat);
      if (!n) return;
      if (haversineM(center, n) > 800) return;
      (byCat[cat.key] = byCat[cat.key] || []).push(n);
    });
    Object.keys(byCat).forEach(function (k) {
      byCat[k].sort(function (a, b) { return poiHash(a.id) - poiHash(b.id); });
    });
    var chosen = [], perCat = {}, round = 0;
    while (chosen.length < 24 && round < 5) {
      var added = false;
      POI_CATEGORIES.forEach(function (cat) {
        var list = byCat[cat.key] || [];
        if (chosen.length >= 24 || (perCat[cat.key] || 0) >= 4) return;
        for (var i = 0; i < list.length; i++) {
          var cand = list[i];
          if (chosen.indexOf(cand) >= 0) continue;
          var clash = NODES.concat(chosen).some(function (other) {
            return haversineM(nodePos(other), cand) < 90;
          });
          if (clash) continue;
          chosen.push(cand); perCat[cat.key] = (perCat[cat.key] || 0) + 1; added = true;
          break;
        }
      });
      if (!added) break;
      round++;
    }
    return chosen;
  }
  function poiCacheKey(center) {
    return POI_CACHE_PREFIX + center.lat.toFixed(4) + ',' + center.lng.toFixed(4);
  }
  function loadPoiCache() {
    POI_NODES = [];
    if (!S.spawn) return false;
    try {
      var raw = localStorage.getItem(poiCacheKey(spawnCenter()));
      if (!raw) return false;
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.nodes)) return false;
      POI_NODES = data.nodes.filter(function (n) { return n && n.id && n.poi; });
      return Date.now() - (data.ts || 0) < 7 * 24 * 3600 * 1000;
    } catch (e) { POI_NODES = []; return false; }
  }
  function savePoiCache() {
    try {
      localStorage.setItem(poiCacheKey(spawnCenter()),
        JSON.stringify({ ts: Date.now(), nodes: POI_NODES }));
    } catch (e) {}
  }
  var lastPoiFetch = null, lastPoiFetchTs = 0;
  function fetchPoisAroundHero() {
    var h = heroPos();
    if (lastPoiFetch && haversineM(lastPoiFetch, h) < 350) return;
    if (Date.now() - lastPoiFetchTs < 45000 && lastPoiFetch) return;
    fetchPois();
  }
  function mergePois(chosen) {
    var hp = heroPos();
    api('pois?lat=' + hp.lat.toFixed(4) + '&lng=' + hp.lng.toFixed(4))
      .then(function (d) { return (d && d.nodes) || []; })
      .catch(function () { return []; })
      .then(function (shared) {
        var byId = {};
        POI_NODES.concat(shared, chosen).forEach(function (n) {
          if (n && n.id && n.poi) byId[n.id] = n;
        });
        var all = Object.keys(byId).map(function (k) { return byId[k]; })
          .filter(function (n) { return haversineM(heroPos(), n) <= 2500; });
        all.sort(function (a, b) {
          var sa = a.service ? 0 : 1, sb = b.service ? 0 : 1;
          return sa - sb || haversineM(heroPos(), a) - haversineM(heroPos(), b);
        });
        removePoiMarkers();
        POI_NODES = all.slice(0, 80);
        savePoiCache();
        POI_NODES.forEach(addNodeMarker);
        sanitizePosition();
        render();
      });
  }
  function fetchPois() {
    if (!S.spawn || typeof fetch === 'undefined') return;
    var hp = heroPos();
    var c = { lat: Math.round(hp.lat * 1000) / 1000, lng: Math.round(hp.lng * 1000) / 1000 };
    lastPoiFetch = c; lastPoiFetchTs = Date.now();
    var around = '(around:800,' + c.lat + ',' + c.lng + ')';
    var q = '[out:json][timeout:20];(' +
      'nwr["amenity"~"^(bar|pub|restaurant|cafe|fast_food|biergarten|place_of_worship|pharmacy|grave_yard|school|library|university|college|hospital|clinic|doctors|police|marketplace|theatre|cinema|townhall)$"]' + around + ';' +
      'nwr["shop"~"^(bakery|supermarket|mall|convenience|greengrocer|chemist|doityourself|hardware|trade|building_materials|stone|tiles)$"]' + around + ';' +
      'nwr["leisure"~"^(park|garden|nature_reserve|stadium|sports_centre|fitness_centre)$"]' + around + ';' +
      'nwr["tourism"~"^(hotel|hostel|guest_house|museum|attraction|viewpoint|zoo|theme_park|aquarium)$"]' + around + ';' +
      'nwr["historic"~"^(monument|memorial|castle|fort|ruins)$"]' + around + ';' +
      'nwr["craft"]' + around + ';' +
      'nwr["landuse"~"^(cemetery|quarry|forest)$"]' + around + ';' +
      'nwr["natural"="wood"]' + around + ';' +
      ');out center tags 400;';
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
    fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'data=' + encodeURIComponent(q),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error('overpass ' + r.status);
      return r.json();
    }).then(function (data) {
      if (timer) clearTimeout(timer);
      var chosen = selectPoiNodes(data.elements, c);
      /* Registra no mundo compartilhado: POI descoberto por um
         jogador passa a existir para todos, no mesmo lugar. */
      if (chosen.length) api('pois', { method:'POST',
        body: JSON.stringify({ nodes: chosen }) }).catch(function () {});
      mergePois(chosen);
    }).catch(function () {
      if (timer) clearTimeout(timer);
      lastPoiFetch = null; // falhou: tenta de novo na próxima chegada
      mergePois([]);
    });
  }
  function sanitizePosition() {
    if (!node(S.pos)) { S.pos = 'camp'; }
    if (!node(selectedId)) selectedId = S.pos;
    if (S.expedition && (!node(S.expedition.to) || !node(S.expedition.from || S.pos))) {
      S.expedition = null;
    }
  }

  /* ----- Mundo ao redor do herói -----
     Além dos lugares reais, a grade do mundo semeia recursos e
     monstros determinísticos num raio de ~600 m do herói: explorando
     o mapa sempre há o que coletar/lutar a até 500 m, mesmo onde o
     OpenStreetMap é esparso. Mesmo ponto = mesmo spawn, sempre. */
  var WORLD_KINDS = [
    { res:'wood', name:'Bosque' }, { res:'stone', name:'Pedreira' },
    { res:'herb', name:'Clareira de Ervas' }, { res:'wood', name:'Bosque' },
    { res:'stone', name:'Afloramento de Pedra' }, { res:'iron', name:'Veio de Ferro' },
    { monster:'goblin' }, { res:'herb', name:'Clareira de Ervas' },
    { monster:'slime' }, { res:'crystal', name:'Veio de Cristal' },
    { monster:'wolf' }, { res:'stone', name:'Pedreira' },
    { monster:'boar' }, { monster:'mushroom' }, { res:'herb', name:'Clareira de Ervas' }
  ];
  function generateWorldNodes() {
    var h = heroPos(), stepLat = 0.0024;
    var stepLng = stepLat / Math.max(0.3, Math.cos(h.lat * Math.PI / 180));
    var gx0 = Math.floor(h.lng / stepLng), gy0 = Math.floor(h.lat / stepLat);
    var out = [];
    for (var gy = gy0 - 3; gy <= gy0 + 3; gy++) {
      for (var gx = gx0 - 3; gx <= gx0 + 3; gx++) {
        var id = 'w-' + gx + '-' + gy, hash = poiHash(id);
        var lat = (gy + 0.2 + (hash % 60) / 100) * stepLat;
        var lng = (gx + 0.2 + ((hash >> 6) % 60) / 100) * stepLng;
        var d = haversineM(h, { lat: lat, lng: lng });
        if (d > 620 || d < 70) continue;
        var clash = NODES.concat(POI_NODES).some(function (o) {
          return haversineM(nodePos(o), { lat: lat, lng: lng }) < 85;
        });
        if (clash) continue;
        var kind = WORLD_KINDS[hash % WORLD_KINDS.length];
        if (kind.monster) {
          var tpl = node(kind.monster);
          out.push({ id:id, world:true, type:'monster', speciesId:tpl.id, name:tpl.name, species:tpl.species,
            kind:tpl.kind, rarity:tpl.rarity, img:tpl.img, hp:tpl.hp, atk:tpl.atk,
            xp:tpl.xp, gold:tpl.gold, loot:tpl.loot.slice(), lat:lat, lng:lng, _d:d,
            desc:'Um ' + tpl.species + ' ronda esta parte do mapa. Derrotado, outro renasce aqui em ' +
              fmtSecs(rarityOf(tpl).respawn) + '.' });
        } else {
          out.push({ id:id, world:true, type:'res', res:kind.res, name:kind.name,
            img:RES[kind.res].img, lat:lat, lng:lng, _d:d,
            desc:'Ponto de coleta de ' + RES[kind.res].name + ' descoberto explorando o mapa. ' +
              'Depois de coletar, recupera em 60 segundos.' });
        }
      }
    }
    out.sort(function (a, b) { return a._d - b._d; });
    return out.slice(0, 22);
  }
  function refreshWorld() {
    var fresh = generateWorldNodes();
    /* Ponto em uso é intocável: alvo da batalha, destino da caminhada,
       selecionado e ponto em recarga (monstro morto/coletado) nunca
       somem do mapa na regeneração do mundo ao redor. */
    var keep = WORLD_NODES.filter(function (n) {
      if (fresh.some(function (f) { return f.id === n.id; })) return false;
      return (battleState && battleState.nodeId === n.id) ||
        (S.expedition && S.expedition.to === n.id) ||
        n.id === selectedId || (S.cooldowns[n.id] || 0) > Date.now();
    });
    WORLD_NODES.forEach(function (n) {
      if (!fresh.some(function (f) { return f.id === n.id; }) &&
          keep.indexOf(n) < 0 && nodeMarkers[n.id]) {
        nodeMarkers[n.id].remove(); delete nodeMarkers[n.id];
      }
    });
    WORLD_NODES = fresh.concat(keep);
    WORLD_NODES.forEach(addNodeMarker);
    if (map) updateHeroMarker();
  }
  /* Pressionar o mapa marca um destino livre: o cartão mostra distância
     e custo em valores reais, e o herói viaja ou vai de expedição. */
  function setTravelDest(lat, lng) {
    if (S.expedition) { toast('🚶 Caminhada em andamento — aguarde a chegada.'); return; }
    TRAVEL_NODE = { id:'travel-point', type:'travel', name:'Ponto escolhido no mapa',
      img:'marker_player_flag.webp', lat:lat, lng:lng,
      desc:'Você marcou este ponto pressionando o mapa. Caminhe até o objetivo — ao chegar, novos pontos aparecem ao redor (até 500 m e além).' };
    if (nodeMarkers['travel-point']) { nodeMarkers['travel-point'].remove(); delete nodeMarkers['travel-point']; }
    addNodeMarker(TRAVEL_NODE);
    selectedId = 'travel-point';
    openSheet('node'); refreshMarkers();
  }
  function initMap() {
    var retry = document.getElementById('map-retry');
    if (retry) retry.addEventListener('click', function () { location.reload(); });
    if (typeof maplibregl === 'undefined') { showFallback(); return; }
    try {
      var c0 = S.spawn ? heroPos() : spawnCenter();
      map = new maplibregl.Map({
        container: 'map',
        style: 'map-style.json',
        center: [c0.lng, c0.lat],
        zoom: 15,
        minZoom: 5,
        maxZoom: 18,
        attributionControl: { compact: true,
          customAttribution: 'OpenFreeMap © OpenMapTiles · Data © OpenStreetMap contributors' }
      });
    } catch (e) { map = null; showFallback(); return; }
    /* Norte sempre para cima, como antes: sem girar o mapa. */
    map.dragRotate.disable();
    if (map.doubleClickZoom) map.doubleClickZoom.disable(); // toque duplo nao dispara zoom
    map.touchZoomRotate.disableRotation();
    if (map.pitchWithRotate) map.pitchWithRotate.disable();
    var pressTimer = null, pressStart = null, pressFired = false;
    map.on('click', function (e) {
      if (pressFired) { pressFired = false; return; }
      if (pendingBuild) proposeBuildSpot(e.lngLat.lat, e.lngLat.lng);
      else if (choosingSpawn || pendingSpawn) proposeSpawn(e.lngLat.lat, e.lngLat.lng, 'Local escolhido no mapa');
      else if (sheet) closeSheet();
    });
    map.on('contextmenu', function (e) {
      if (!choosingSpawn) setTravelDest(e.lngLat.lat, e.lngLat.lng);
    });
    var canvasBox = map.getCanvasContainer();
    canvasBox.addEventListener('pointerdown', function (e) {
      pressStart = { x: e.clientX, y: e.clientY };
      clearTimeout(pressTimer);
      pressTimer = setTimeout(function () {
        if (choosingSpawn || !pressStart) return;
        var ll = map.unproject([e.clientX, e.clientY]);
        pressFired = true;
        setTravelDest(ll.lat, ll.lng);
      }, 550);
    });
    ['pointermove', 'pointerup', 'pointercancel'].forEach(function (ev) {
      canvasBox.addEventListener(ev, function (e) {
        if (ev === 'pointermove' && pressStart &&
            Math.hypot(e.clientX - pressStart.x, e.clientY - pressStart.y) < 12) return;
        clearTimeout(pressTimer); pressStart = null;
      });
    });
    /* Se o estilo/tiles não vierem (rede, WebGL), avisa sem travar o
       jogo: os cartões e o menu continuam utilizáveis. */
    var loadTimer = setTimeout(function () { if (!mapReady) showFallback(); }, 12000);
    map.on('load', function () {
      mapReady = true;
      clearTimeout(loadTimer);
      var f = document.getElementById('map-fallback');
      if (f) f.hidden = true;
      addRouteLayers();
      addConquestLayers();
      drawExpeditionRoute();
      drawConquest();
    });
    map.on('error', function () { if (!mapReady) showFallback(); });
    map.on('moveend', declutter);
    map.on('zoomend', declutter);
    allNodes().forEach(addNodeMarker);
    updateHeroMarker();
  }
  function showFallback() {
    var f = document.getElementById('map-fallback');
    if (f) f.hidden = false;
  }
  function heroHtml() {
    return '<div class="pin hero portrait"><span class="disc"><img src="' + ART + hero().portrait + '" alt=""></span></div>';
  }
  function companionHtml() {
    return '<div class="pin companion portrait"><span class="disc"><img src="' + ART + companion().portrait + '" alt=""></span></div>';
  }
  /* Rota da expedição: o herói anda sobre a linha no ritmo exato do
     cronômetro — posição derivada dos timestamps, então recarregar a
     página no meio do caminho retoma do ponto certo. */
  function expeditionProgress() {
    if (!S.expedition) return 0;
    var started = S.expedition.startedAt || (S.expedition.endsAt - S.expedition.total);
    return Math.max(0, Math.min(1, (Date.now() - started) / S.expedition.total));
  }
  function expeditionPos() {
    if (!S.expedition) return null;
    var a = S.expedition.fromPos || nodePos(node(S.expedition.from || S.pos));
    var b = S.expedition.toPos || nodePos(node(S.expedition.to));
    var t = expeditionProgress();
    return { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t };
  }
  function routeData(coords) {
    return { type: 'FeatureCollection', features: coords.length ? [{
      type: 'Feature', properties: {},
      geometry: { type: coords.length === 1 ? 'Point' : 'LineString',
        coordinates: coords.length === 1 ? coords[0] : coords }
    }] : [] };
  }
  function addRouteLayers() {
    if (!map || map.getSource('route-remaining')) return;
    ['route-remaining', 'route-done', 'route-dest'].forEach(function (id) {
      map.addSource(id, { type: 'geojson', data: routeData([]) });
    });
    map.addLayer({ id: 'route-dest-ring', type: 'circle', source: 'route-dest',
      paint: { 'circle-radius': 34, 'circle-color': '#ffc21c', 'circle-opacity': 0.16,
        'circle-stroke-color': '#ffc21c', 'circle-stroke-width': 3,
        'circle-stroke-opacity': 0.95 } });
    map.addLayer({ id: 'route-remaining-line', type: 'line', source: 'route-remaining',
      layout: { 'line-cap': 'round' },
      paint: { 'line-color': '#ffc21c', 'line-width': 6, 'line-opacity': 0.98,
        'line-dasharray': [0.1, 1.7] } });
    map.addLayer({ id: 'route-done-line', type: 'line', source: 'route-done',
      layout: { 'line-cap': 'round' },
      paint: { 'line-color': '#58d68a', 'line-width': 6, 'line-opacity': 0.98 } });
  }
  function drawExpeditionRoute() {
    if (!map || !mapReady) return; // redesenha no 'load' do estilo
    if (!S.expedition) {
      ['route-remaining', 'route-done', 'route-dest'].forEach(function (id) {
        var src = map.getSource(id);
        if (src) src.setData(routeData([]));
      });
      return;
    }
    var a = nodePos(node(S.expedition.from || S.pos));
    var b = S.expedition.toPos || nodePos(node(S.expedition.to));
    var here = expeditionPos();
    map.getSource('route-remaining').setData(routeData([[here.lng, here.lat], [b.lng, b.lat]]));
    var from = S.expedition.fromPos || a;
    map.getSource('route-done').setData(routeData([[from.lng, from.lat], [here.lng, here.lat]]));
    map.getSource('route-dest').setData(routeData([[b.lng, b.lat]]));
  }
  function updateHeroMarker() {
    if (!map) return;
    var base = expeditionPos() || S.heroAt || nodePos(node(S.pos));
    /* Parado num local, o herói fica ao lado do ponto — nunca em cima,
       para o ícone do local continuar visível e tocável. Andando na
       rota, ele vai sobre a linha. */
    var p = base;
    if (!heroMarker) {
      var hel = pinElement(heroHtml(), 'hero-pin', 1000, 'Você');
      hel.addEventListener('click', function (e) {
        e.stopPropagation(); openSheet('personagem');
      });
      heroMarker = new maplibregl.Marker({ element: hel, offset:[-82,-8] })
        .setLngLat([p.lng, p.lat]).addTo(map);
    } else {
      heroMarker.setLngLat([p.lng, p.lat]);
    }
    /* Caminhando, o retrato vai sobre a rota; parado, ao lado do ponto. */
    if (heroMarker.setOffset) heroMarker.setOffset(S.expedition ? [0, -10] : [-82, -8]);
    // A companheira fica do outro lado do ponto, também sem tampá-lo.
var cp = base;
    if (!companionMarker) {
      var cel = pinElement(companionHtml(), '', 900, companion().name);
      cel.addEventListener('click', function (e) {
        e.stopPropagation(); openSheet('companion');
      });
      companionMarker = new maplibregl.Marker({ element: cel, offset:[-122,-44] })
        .setLngLat([cp.lng, cp.lat]).addTo(map);
    } else {
      companionMarker.setLngLat([cp.lng, cp.lat]);
      if (companionMarker.setOffset) companionMarker.setOffset(S.expedition ? [-46, -34] : [-122, -44]);
      setPinHtml(companionMarker, companionHtml());
      companionMarker.getElement().title = companion().name;
    }
  }
  function focusNode(id) {
    if (!map || !node(id)) return;
    var p = nodePos(node(id));
    map.easeTo({ center: [p.lng, p.lat], zoom: Math.max(map.getZoom(), 15), duration: 450 });
  }

  // ---------- Nascimento (spawn) ----------
  var pendingSpawn = null, pendingMarker = null;
  function proposeSpawn(lat, lng, label) {
    var spot = { lat:lat, lng:lng };
    var nearSpawn = (S.rivalBuildings || []).some(function (x) { return haversineM(spot, x) < 50; });
    drawSafetyCircles(spot, nearSpawn);
    pendingSpawn = { lat:lat, lng:lng, label:label };
    document.getElementById('spawn-modal').hidden = true;
    var banner = document.getElementById('spawn-banner');
    banner.hidden = false;
    document.getElementById('spawn-banner-text').textContent =
      '🏕️ Construir seu acampamento aqui? Toque em outro ponto para ajustar.';
    document.getElementById('spawn-confirm').hidden = false;
    if (map && window.maplibregl) {
      if (pendingMarker) pendingMarker.remove();
      var el = document.createElement('div');
      el.className = 'pending-pin'; el.textContent = '🏕️';
      pendingMarker = new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(map);
      map.flyTo({ center:[lng, lat], zoom: Math.max(map.getZoom(), 15), duration: 900 });
    }
  }
  function setSpawn(lat, lng, label, exact) {
    /* Escolha no mapa/cidade: ponto exato que o jogador quis.
       Localização real: continua arredondada ~1 km por privacidade. */
    var snapped = exact ? { lat: lat, lng: lng } : snap(lat, lng);
    S.spawn = { lat: snapped.lat, lng: snapped.lng, label: label };
    S.buildings = (S.buildings || []).filter(function (b) { return b.id !== 'camp'; });
    S.buildings.push({ uid:'camp_' + (account ? account.username : 'heroi'), id:'camp',
      lat: snapped.lat, lng: snapped.lng, hp:500, level:1, place:label });
    S.pos = 'camp'; S.heroAt = null; selectedId = 'camp'; choosingSpawn = false; pendingSpawn = null;
    if (pendingMarker) { pendingMarker.remove(); pendingMarker = null; }
    document.getElementById('spawn-modal').hidden = true;
    document.getElementById('spawn-banner').hidden = true;
    removePoiMarkers(); POI_NODES = []; lastPoiFetch = null;
    if (map) {
      NODES.forEach(function (n) {
        var p = nodePos(n);
        if (nodeMarkers[n.id]) nodeMarkers[n.id].setLngLat([p.lng, p.lat]);
      });
      map.jumpTo({ center: [snapped.lng, snapped.lat], zoom: 15 });
    }
    var poiFresh = loadPoiCache();
    POI_NODES.forEach(addNodeMarker);
    if (!poiFresh) fetchPois();
    addLog('🏕️ Seu acampamento foi construído em <b>' + esc(label) + '</b>. É aqui que sua jornada começa!');
    toast('Herói nasceu: ' + label, hero().portrait);
    save(); render();
  }
  function showSpawnModal() {
    document.getElementById('spawn-status').textContent = '';
    document.getElementById('spawn-modal').hidden = false;
  }
  function initSpawn() {
    document.getElementById('spawn-default').addEventListener('click', function () {
      setSpawn(CENTER[0], CENTER[1], 'Campos dos Goytacazes', true);
    });
    document.querySelectorAll('[data-city]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.dataset.city.split(',');
        proposeSpawn(parseFloat(p[0]), parseFloat(p[1]), p[2]);
      });
    });
    document.getElementById('spawn-map').addEventListener('click', function () {
      if (!map) {
        document.getElementById('spawn-status').textContent =
          'O mapa não carregou aqui — escolha uma cidade acima ou comece em Campos.';
        return;
      }
      choosingSpawn = true;
      document.getElementById('spawn-modal').hidden = true;
      document.getElementById('spawn-banner').hidden = false;
    });
    var chosenHero = 'm01';
    document.querySelectorAll('.create-hero').forEach(function (b) {
      b.addEventListener('click', function () {
        chosenHero = b.dataset.hero;
        document.querySelectorAll('.create-hero').forEach(function (x) {
          x.classList.toggle('selected', x === b);
        });
      });
    });
    document.getElementById('create-confirm').addEventListener('click', function () {
      var name = (document.getElementById('create-name').value || '').trim();
      var msg = document.getElementById('create-msg');
      if (name.length < 2) { msg.textContent = '⚠️ Dê um nome ao personagem (mín. 2 letras).'; return; }
      S.heroName = name.slice(0, 20);
      S.hero = chosenHero;
      document.getElementById('create-modal').hidden = true;
      addLog('✨ <b>' + esc(S.heroName) + '</b> nasceu no 2Horizon!');
      toast('Bem-vindo, ' + S.heroName + '!', hero().portrait);
      save(); render();
      if (!S.spawn) showSpawnModal();
    });
    document.getElementById('build-confirm').addEventListener('click', confirmBuild);
    document.getElementById('build-cancel').addEventListener('click', cancelBuild);
    document.getElementById('spawn-confirm').addEventListener('click', function () {
      if (!pendingSpawn) return;
      var near = (S.rivalBuildings || []).some(function (x) {
        return haversineM(pendingSpawn, x) < 50; });
      if (near) {
        document.getElementById('spawn-banner-text').textContent =
          '🚫 Círculo vermelho: muito perto de outra construção (mín. 50 m). Toque em outro ponto.';
        return;
      }
      clearSafetyCircles();
      setSpawn(pendingSpawn.lat, pendingSpawn.lng, pendingSpawn.label, true);
    });
    document.getElementById('spawn-banner-cancel').addEventListener('click', function () {
      choosingSpawn = false; pendingSpawn = null;
      if (pendingMarker) { pendingMarker.remove(); pendingMarker = null; }
      document.getElementById('spawn-confirm').hidden = true;
      document.getElementById('spawn-banner-text').textContent =
        '🗺️ Toque no mapa no ponto exato onde quer construir seu acampamento.';
      document.getElementById('spawn-banner').hidden = true;
      showSpawnModal();
    });
    document.getElementById('spawn-geo').addEventListener('click', function () {
      var status = document.getElementById('spawn-status');
      if (!navigator.geolocation) {
        status.textContent = 'Este aparelho não oferece localização — escolha no mapa ou comece em Campos.';
        return;
      }
      status.textContent = 'Pedindo sua localização (uma única vez)…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        // Só a grade grossa é guardada; a coordenada exata é descartada aqui.
        setSpawn(pos.coords.latitude, pos.coords.longitude, 'Perto de você (aproximado)');
      }, function () {
        status.textContent = 'Sem problema: localização negada ou indisponível. ' +
          'Escolha no mapa, numa cidade, ou comece em Campos — o jogo não trava.';
      }, { timeout: 10000, maximumAge: 600000 });
    });
    var searchBtn = document.getElementById('spawn-search-btn');
    if (searchBtn) searchBtn.addEventListener('click', function () {
      var q = (document.getElementById('spawn-search-input').value || '').trim();
      var box = document.getElementById('spawn-search-results');
      if (!q) { box.innerHTML = '<p class="modal-note">Digite o nome de um lugar.</p>'; return; }
      box.innerHTML = '<p class="modal-note">⏳ Buscando…</p>';
      fetch('https://nominatim.openstreetmap.org/search?format=json&limit=6&q=' + encodeURIComponent(q))
        .then(function (r) { return r.json(); })
        .then(function (list) {
          if (!list.length) { box.innerHTML = '<p class="modal-note">Nada encontrado. Tente outro nome.</p>'; return; }
          box.innerHTML = '';
          list.forEach(function (place) {
            var b = document.createElement('button');
            b.type = 'button';
            b.textContent = '📍 ' + place.display_name;
            b.addEventListener('click', function () {
              proposeSpawn(parseFloat(place.lat), parseFloat(place.lon),
                place.display_name.split(',')[0]);
            });
            box.appendChild(b);
          });
        })
        .catch(function () { box.innerHTML = '<p class="modal-note">Busca indisponível agora. Escolha no mapa.</p>'; });
    });
    if (!S.spawn) showSpawnModal();
  }

  // ---------- Início ----------
  document.getElementById('btn-menu').addEventListener('click', function () {
    if (sheet === 'menu') closeSheet(); else openSheet('menu');
  });
  document.getElementById('btn-quests').addEventListener('click', function () { openSheet('missoes'); });
    var rankBtn = document.getElementById('btn-ranking');
    if (rankBtn) rankBtn.addEventListener('click', function () { openSheet('classificacoes'); });
  document.getElementById('btn-onscreen').addEventListener('click', function () {
    if (sheet === 'natela') closeSheet(); else openSheet('natela');
  });
  document.getElementById('hero-cluster').addEventListener('click', function () { openSheet('personagem'); });
  var searchBox = document.getElementById('map-search');
  document.getElementById('btn-search').addEventListener('click', function () {
    searchBox.hidden = !searchBox.hidden;
    if (!searchBox.hidden) document.getElementById('map-search-input').focus();
  });
  document.getElementById('map-search-close').addEventListener('click', function () {
    searchBox.hidden = true;
  });
  function runMapSearch() {
    var q = (document.getElementById('map-search-input').value || '').trim();
    var box = document.getElementById('map-search-results');
    if (!q) return;
    box.innerHTML = '<p class="modal-note">⏳ Buscando…</p>';
    fetch('https://nominatim.openstreetmap.org/search?format=json&limit=6&q=' + encodeURIComponent(q))
      .then(function (r) { return r.json(); })
      .then(function (list) {
        if (!list.length) { box.innerHTML = '<p class="modal-note">Nada encontrado.</p>'; return; }
        box.innerHTML = '';
        list.forEach(function (place) {
          var b = document.createElement('button');
          b.type = 'button';
          b.textContent = '📍 ' + place.display_name;
          b.addEventListener('click', function () {
            searchBox.hidden = true;
            if (map) map.flyTo({ center:[parseFloat(place.lon), parseFloat(place.lat)], zoom:15, duration:1600 });
            toast('🗺️ ' + place.display_name.split(',')[0]);
          });
          box.appendChild(b);
        });
      })
      .catch(function () { box.innerHTML = '<p class="modal-note">Busca indisponível agora.</p>'; });
  }
  document.getElementById('map-search-btn').addEventListener('click', runMapSearch);
  document.getElementById('map-search-input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') runMapSearch();
  });
  document.getElementById('btn-recenter').addEventListener('click', function () {
    closeSheet();
    if (map) { var p = heroPos();
      map.easeTo({ center: [p.lng, p.lat], zoom: Math.max(map.getZoom(), 15), duration: 450 }); }
  });
  document.getElementById('btn-battle').addEventListener('click', function () {
    var here = node(S.pos);
    var monsters = allNodes().filter(function (n) {
      return n.type === 'monster' && (S.cooldowns[n.id] || 0) <= Date.now();
    }).sort(function (a, b) { return distFromHero(a) - distFromHero(b); });
    if (!monsters.length) { toast('💀 Nenhum monstro vivo por perto — aguarde o renascimento.'); return; }
    selectedId = monsters[0].id;
    focusNode(selectedId);
    openSheet('node');
    refreshMarkers();
  });
  document.getElementById('sheet-backdrop').addEventListener('click', function (e) {
    if (e.target === this) closeSheet();
  });
  var poiCacheFresh = loadPoiCache();
  sanitizePosition();
  if (S.expedition && S.expedition.endsAt <= Date.now()) finishExpedition();
  if (!S.log.length) addLog('🏠 Bem-vindo ao <b>2Horizon</b>! Colete madeira no Bosque, ' +
    'lute com o Goblin e sonhe com a Guilda Antiga. Sem GPS — quem anda é o herói.');
  loadAccount();
  try { initMap(); } catch (e) { console.warn(e); }
  try { refreshWorld(); render(); } catch (e) { console.warn(e); }
  var gateLogin = document.getElementById('gate-login');
  var gateRegister = document.getElementById('gate-register');
  if (gateLogin) gateLogin.addEventListener('click', function () { gateAuth('login'); });
  if (gateRegister) gateRegister.addEventListener('click', function () { gateAuth('register'); });
  var gateRecover = document.getElementById('gate-recover');
  if (gateRecover) gateRecover.addEventListener('click', function () {
    var user = (document.getElementById('gate-user') || {}).value || '';
    var code = prompt('Código de recuperação da conta ' + user + ':');
    if (!code) return;
    var pass = prompt('Nova senha (mín. 6):');
    if (!pass) return;
    api('recover', { method:'POST', body: JSON.stringify({
      username:user, recoveryCode:code, password:pass }) })
      .then(function (d) {
        alert('Senha trocada! Novo código de recuperação (guarde print):\n\n' + d.recoveryCode);
        var msg = document.getElementById('gate-msg');
        if (msg) msg.textContent = '✅ Senha trocada. Entre com a nova senha.';
      })
      .catch(function (e) {
        var msg = document.getElementById('gate-msg');
        if (msg) msg.textContent = '⚠️ ' + e.message;
      });
  });
  if (S.spawn && !poiCacheFresh) fetchPois();
  setInterval(function () {
    if (document.hidden) return;
    if (battleState && Date.now() - battleState.startedAt > battleState.totalMs + 3000) endBattle();
    if (S.resting && S.resting.endsAt <= Date.now()) finishRest();
    if (S.expedition && S.expedition.endsAt <= Date.now()) { finishExpedition(); return; }
    tickWorld(); renderHud(); renderExpedition(); refreshMarkers();
    if (sheet === 'node' || sheet === 'resumo' || sheet === 'natela' || sheet === 'perto') renderSheet(); // custos/cooldowns/contagens
  }, 5000);
  /* Passo da rota: move herói + companheira sobre a linha e pinta o
     trecho já andado, no ritmo certinho do tempo da expedição. */
  sendPresence();
  setInterval(function () { if (document.hidden || !account) return; sendPresence(); loadWorld(); }, 5000);
  setInterval(function () {
    if (document.hidden || !S.expedition) return;
    if (S.expedition.endsAt <= Date.now()) { finishExpedition(); return; }
    updateHeroMarker(); drawExpeditionRoute(); renderExpedition();
  }, 250);
})();
