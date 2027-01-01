// 2Horizon — protótipo jogável público (visitante, save local).
// Sem GPS: o herói virtual se move pelo mapa real de Campos dos Goytacazes.
// Contas (login+senha, D1) chegam depois; o save de visitante migra junto.
(function () {
  'use strict';
  var ART = '../art/';
  var SAVE_KEY = '2horizon-guest-v1';
  var CENTER = [-21.7545, -41.3244]; // Campos dos Goytacazes
  var ENERGY_MAX = 240, REGEN_MS = 30000; // +1 de energia a cada 30s parado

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
    { id:'camp', type:'camp', name:'Acampamento', img:'scenery_campfire.webp',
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
    { id:'goblin', type:'monster', name:'Goblin Saqueador', img:'monster_goblin.webp',
      lat:-21.7559, lng:-41.3226, hp:34, atk:6, xp:18, gold:14, loot:['wood','herb'],
      desc:'Rouba viajantes distraídos. Fraco, mas rápido.' },
    { id:'wolf', type:'monster', name:'Lobo Sombrio', img:'monster_wolf.webp',
      lat:-21.7501, lng:-41.3258, hp:48, atk:9, xp:26, gold:20, loot:['herb','wood'],
      desc:'Olhos brilhando entre as árvores.' },
    { id:'skeleton', type:'monster', name:'Esqueleto Guerreiro', img:'monster_skeleton.webp',
      lat:-21.7593, lng:-41.3263, hp:66, atk:12, xp:38, gold:32, loot:['iron','stone'],
      desc:'Um guarda antigo que nunca abandonou o posto.' },
    { id:'golem', type:'monster', name:'Golem de Pedra', img:'monster_golem.webp',
      lat:-21.7468, lng:-41.3301, hp:110, atk:15, xp:60, gold:55, loot:['stone','crystal'],
      desc:'Lento, enorme e feito de pedra viva.' },
    { id:'guild', type:'site', name:'Guilda Antiga', img:'site_old_guild.webp',
      lat:-21.7524, lng:-41.3179, points:120,
      boss:{ name:'Troll de Guerra', img:'boss_war_troll.webp', hp:130, atk:16, xp:90, gold:120 },
      desc:'O salão dos aventureiros de outrora. Quem detém a Guilda, detém respeito.' },
    { id:'temple', type:'site', name:'Templo da Lua', img:'site_moon_temple.webp',
      lat:-21.7618, lng:-41.3195, points:150,
      boss:{ name:'Lich Lunar', img:'boss_moon_lich.webp', hp:160, atk:19, xp:120, gold:160 },
      desc:'Magia antiga dorme sob a cúpula prateada.' },
    { id:'fortress', type:'site', name:'Fortaleza', img:'site_fortress.webp',
      lat:-21.7446, lng:-41.3221, points:200,
      boss:{ name:'Dragão', img:'boss_dragon.webp', hp:230, atk:24, xp:180, gold:260 },
      desc:'Muralhas que nenhum exército tomou. Ainda.' },
    { id:'portal', type:'site', name:'Portal Ancestral', img:'site_ancient_portal.webp',
      lat:-21.7639, lng:-41.3338, points:180,
      boss:{ name:'Sentinela de Cristal', img:'boss_crystal_sentinel.webp', hp:195, atk:21, xp:150, gold:200 },
      desc:'Um arco de pedra que humilha o segundo horizonte.' }
  ];

  var COMPANIONS = [
    { id:'knight', name:'Cavaleira', img:'companion_knight.webp', bonus:'−25% do dano recebido', def:0.25, atk:3 },
    { id:'mage',   name:'Maga',      img:'companion_mage.webp',   bonus:'+7 de dano por golpe',   def:0,    atk:7 },
    { id:'archer', name:'Arqueira',  img:'companion_archer.webp', bonus:'+5 de dano e −10% recebido', def:0.10, atk:5 }
  ];

  var CRAFTS = [
    { id:'planks', out:'planks', cost:{ wood:2 },        name:'Serrar Tábuas' },
    { id:'bricks', out:'bricks', cost:{ stone:2 },       name:'Moldar Tijolos' },
    { id:'ingot',  out:'ingot',  cost:{ iron:2, wood:1 },name:'Fundir Lingote' },
    { id:'potion', out:'potion', cost:{ herb:2 },        name:'Preparar Poção de Vida' }
  ];

  var BUILDINGS = [
    { id:'sawmill', name:'Serraria', img:'build_sawmill.webp', cost:{ planks:4, stone:2 },
      points:60, produces:'wood', desc:'Produz madeira com o tempo.' },
    { id:'mine', name:'Mina', img:'build_mine.webp', cost:{ planks:3, bricks:3 },
      points:80, produces:'iron', desc:'Produz ferro com o tempo.' },
    { id:'sanctuary', name:'Santuário', img:'build_sanctuary.webp', cost:{ bricks:4, crystal:1 },
      points:100, produces:'herb', desc:'Produz ervas e acalma o espírito.' },
    { id:'post', name:'Posto de Coleta', img:'build_collection_post.webp', cost:{ planks:5, ingot:1 },
      points:90, produces:'stone', desc:'Coleta pedra automaticamente.' },
    { id:'tower', name:'Torre de Vigia', img:'build_tower.webp', cost:{ bricks:6, ingot:2 },
      points:140, produces:'crystal', desc:'Vigia o território e atrai cristais.' }
  ];

  var MISSIONS = [
    { id:'collect5', name:'Primeiras coletas', desc:'Colete recursos 5 vezes.', goal:5, reward:{ gold:30 } },
    { id:'win3', name:'Caçador de monstros', desc:'Vença 3 batalhas.', goal:3, reward:{ gold:50, ration:1 } },
    { id:'build1', name:'Fundador', desc:'Construa sua primeira construção.', goal:1, reward:{ gold:60 } },
    { id:'site1', name:'Senhor de um local', desc:'Reivindique 1 local especial.', goal:1, reward:{ gold:150, ration:2 } }
  ];

  function freshState() {
    return {
      level:1, xp:0, hp:100, gold:40, energy:ENERGY_MAX, energyTs:Date.now(),
      pos:'camp', companion:'knight', spawn:null,
      inv:{ wood:0, stone:0, iron:0, herb:0, crystal:0, planks:0, bricks:0, ingot:0, potion:1, ration:2 },
      buildings:[], sites:[], cooldowns:{}, progress:{ collect5:0, win3:0, build1:0, site1:0 },
      claimedMissions:[], rivals:{ Kael:180, Lyra:240, Bram:130 }, rivalTs:Date.now(),
      produceTs:Date.now(), expedition:null, log:[]
    };
  }
  var S;
  try { S = JSON.parse(localStorage.getItem(SAVE_KEY)) || freshState(); }
  catch (e) { S = freshState(); }
  if (!S.inv) S = freshState();

  var selectedId = S.pos, tab = 'mapa', map = null, heroMarker = null, nodeMarkers = {}, choosingSpawn = false;

  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
  function node(id) { return NODES.filter(function (n) { return n.id === id; })[0]; }
  function maxHp() { return 100 + (S.level - 1) * 15; }
  function xpNext() { return S.level * 60; }
  function companion() { return COMPANIONS.filter(function (c) { return c.id === S.companion; })[0]; }
  // Nascimento: grade grossa (~1 km) — a posição exata nunca é guardada.
  function snap(lat, lng) {
    var g = 0.008;
    return { lat: Math.round(lat / g) * g, lng: Math.round(lng / g) * g };
  }
  function spawnCenter() { return S.spawn || { lat: CENTER[0], lng: CENTER[1] }; }
  function nodePos(n) {
    var c = spawnCenter();
    return { lat: c.lat + (n.lat - CENTER[0]), lng: c.lng + (n.lng - CENTER[1]) };
  }
  function dist(a, b) {
    var pa = nodePos(a), pb = nodePos(b);
    var R = 6371000, dLa = (pb.lat - pa.lat) * Math.PI / 180, dLo = (pb.lng - pa.lng) * Math.PI / 180;
    var h = Math.sin(dLa/2)*Math.sin(dLa/2) +
      Math.cos(pa.lat*Math.PI/180)*Math.cos(pb.lat*Math.PI/180)*Math.sin(dLo/2)*Math.sin(dLo/2);
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  }
  function energyCost(m) { return Math.ceil(m / 10); }
  function tickEnergy() {
    var now = Date.now(), gained = Math.floor((now - S.energyTs) / REGEN_MS);
    if (gained > 0) {
      S.energy = Math.min(ENERGY_MAX, S.energy + gained);
      S.energyTs = S.energy >= ENERGY_MAX ? now : S.energyTs + gained * REGEN_MS;
    }
  }
  function tickWorld() {
    tickEnergy();
    var now = Date.now();
    var rivalGain = Math.floor((now - S.rivalTs) / 120000); // rivais avançam devagar
    if (rivalGain > 0) {
      Object.keys(S.rivals).forEach(function (k) { S.rivals[k] += rivalGain * (2 + Math.floor(Math.random()*4)); });
      S.rivalTs = now;
    }
    var mins = Math.floor((now - S.produceTs) / 60000);
    if (mins > 0 && S.buildings.length) {
      var made = [];
      S.buildings.forEach(function (bid) {
        var b = BUILDINGS.filter(function (x) { return x.id === bid; })[0];
        if (b) { var q = Math.min(mins, 30); S.inv[b.produces] += q; made.push(q + '× ' + RES[b.produces].name); }
      });
      if (made.length) addLog('Suas construções produziram: <b>' + made.join(', ') + '</b>.');
      S.produceTs = now;
    } else if (mins > 0) { S.produceTs = now; }
  }
  function playerPoints() {
    var p = S.level * 40 + S.buildings.length * 0;
    S.buildings.forEach(function (bid) {
      var b = BUILDINGS.filter(function (x) { return x.id === bid; })[0]; if (b) p += b.points;
    });
    S.sites.forEach(function (sid) { var n = node(sid); if (n) p += n.points; });
    return p;
  }
  function addLog(html) {
    S.log.unshift(html); S.log = S.log.slice(0, 30); renderLog();
  }
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(t._h); t._h = setTimeout(function () { t.hidden = true; }, 3400);
  }
  function gainXp(x) {
    S.xp += x;
    while (S.xp >= xpNext()) {
      S.xp -= xpNext(); S.level++; S.hp = maxHp();
      addLog('⭐ <b>Nível ' + S.level + '!</b> Vida restaurada e mais forte.');
      toast('⭐ Você subiu para o nível ' + S.level + '!');
    }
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
    var d = dist(node(S.pos), n), cost = energyCost(d);
    if (viaExpedition) cost = Math.ceil(cost / 2);
    if (S.energy < cost) { toast('⚡ Energia insuficiente — descanse ou use uma ração (+60).'); return false; }
    S.energy -= cost; S.energyTs = Date.now();
    S.pos = n.id; selectedId = n.id;
    addLog('🧭 Você viajou para <b>' + n.name + '</b> (' + d + ' m, −' + cost + '⚡).');
    return true;
  }
  function startExpedition(n) {
    var d = dist(node(S.pos), n), cost = Math.ceil(energyCost(d) / 2);
    if (S.energy < cost) { toast('⚡ Energia insuficiente para a expedição.'); return; }
    S.energy -= cost; S.energyTs = Date.now();
    var secs = Math.max(15, Math.min(180, Math.round(d / 8)));
    S.expedition = { to: n.id, endsAt: Date.now() + secs * 1000, total: secs * 1000 };
    addLog('🧭 Expedição para <b>' + n.name + '</b> (' + d + ' m, −' + cost + '⚡, ~' + secs + 's).');
    save(); render();
  }
  function finishExpedition() {
    var n = node(S.expedition.to); S.expedition = null;
    S.pos = n.id; selectedId = n.id;
    addLog('✅ Expedição concluída: você chegou a <b>' + n.name + '</b>.');
    toast('✅ Você chegou a ' + n.name);
    save(); render();
  }
  function collect(n) {
    var now = Date.now();
    if ((S.cooldowns[n.id] || 0) > now) { toast('⏳ Este ponto precisa se recuperar um pouco.'); return; }
    var q = 2 + Math.floor(Math.random() * 3);
    S.inv[n.res] += q; S.cooldowns[n.id] = now + 60000;
    S.progress.collect5++;
    gainXp(6);
    addLog('🎒 Coletou <b>' + q + '× ' + RES[n.res].name + '</b> em ' + n.name + '.');
    save(); render();
  }
  function battle(foe, foeName, onWin) {
    var comp = companion(), foeHp = foe.hp, rounds = 0;
    addLog('⚔️ Batalha contra <b>' + foeName + '</b> (' + foeHp + ' de vida), com a ' + comp.name + ' ao seu lado.');
    while (foeHp > 0 && S.hp > 0 && rounds < 40) {
      rounds++;
      var dmg = 11 + S.level * 2 + comp.atk + Math.floor(Math.random() * 7);
      foeHp -= dmg;
      if (foeHp <= 0) break;
      var taken = Math.max(1, Math.round((foe.atk + Math.floor(Math.random() * 5)) * (1 - comp.def)));
      S.hp -= taken;
    }
    if (S.hp <= 0) {
      S.hp = 1; S.pos = 'camp'; selectedId = 'camp';
      addLog('💀 <b>' + foeName + '</b> venceu. Você acordou no Acampamento com 1 de vida — descanse e tente de novo.');
      toast('💀 Derrota… você voltou ao Acampamento.');
    } else {
      S.gold += foe.gold; S.progress.win3++;
      gainXp(foe.xp);
      addLog('🏆 Vitória sobre <b>' + foeName + '</b> em ' + rounds + ' golpes! +' + foe.gold + ' de ouro, +' + foe.xp + ' XP.');
      toast('🏆 Vitória! +' + foe.gold + ' ouro');
      if (onWin) onWin();
    }
    save(); render();
  }
  function fightMonster(n) {
    battle(n, n.name, function () {
      var loot = n.loot[Math.floor(Math.random() * n.loot.length)];
      S.inv[loot] += 2;
      addLog('🎒 Saque: <b>2× ' + RES[loot].name + '</b>.');
    });
  }
  function claimSite(n) {
    if (S.sites.indexOf(n.id) >= 0) { toast('Este local já é seu. 🏰'); return; }
    battle(n.boss, n.boss.name + ' (guardião de ' + n.name + ')', function () {
      S.sites.push(n.id); S.progress.site1++;
      addLog('🏰 <b>' + n.name + '</b> agora é seu! +' + n.points + ' pontos de território.');
      toast('🏰 ' + n.name + ' conquistado!');
    });
  }
  function rest() {
    if (S.hp >= maxHp()) { toast('Você já está com a vida cheia.'); return; }
    S.hp = maxHp();
    addLog('🔥 Você descansou junto à fogueira. Vida restaurada.');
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
  function craft(c) {
    if (!canPay(c.cost)) { toast('Faltam materiais: ' + costText(c.cost)); return; }
    pay(c.cost); S.inv[c.out]++; gainXp(4);
    addLog('🔨 Fabricou <b>1× ' + RES[c.out].name + '</b>.');
    save(); render();
  }
  function build(b) {
    if (S.buildings.indexOf(b.id) >= 0) return;
    if (!canPay(b.cost)) { toast('Faltam materiais: ' + costText(b.cost)); return; }
    pay(b.cost); S.buildings.push(b.id); S.progress.build1++;
    if (S.buildings.length === 1) S.produceTs = Date.now();
    gainXp(20);
    addLog('🏗️ <b>' + b.name + '</b> construída! +' + b.points + ' pontos e produção com o tempo.');
    toast('🏗️ ' + b.name + ' pronta!');
    save(); render();
  }
  function claimMission(m) {
    if (S.claimedMissions.indexOf(m.id) >= 0) return;
    if ((S.progress[m.id] || 0) < m.goal) return;
    S.claimedMissions.push(m.id);
    if (m.reward.gold) S.gold += m.reward.gold;
    if (m.reward.ration) S.inv.ration += m.reward.ration;
    addLog('📜 Missão <b>' + m.name + '</b> recompensada!');
    save(); render();
  }

  // ---------- Render ----------
  function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
  function renderHud() {
    tickEnergy();
    document.getElementById('hud-stats').innerHTML =
      '<span>⭐ Nv ' + S.level + '</span>' +
      '<span>❤️ ' + S.hp + '/' + maxHp() + '</span>' +
      '<span>⚡ ' + S.energy + '/' + ENERGY_MAX + '</span>' +
      '<span>🪙 ' + S.gold + '</span>' +
      '<span>🏆 ' + playerPoints() + ' pts</span>';
  }
  function renderLog() {
    var el = document.getElementById('log');
    if (el) el.innerHTML = S.log.slice(0, 8).map(function (l) { return '<div>' + l + '</div>'; }).join('') ||
      '<div>Bem-vindo ao 2Horizon, visitante. Toque num ponto do mapa para começar.</div>';
  }
  function detailHtml(n) {
    var here = S.pos === n.id, d = dist(node(S.pos), n), cost = energyCost(d);
    var html = '<div class="detail"><img src="' + ART + n.img + '" alt="">' +
      '<h2>' + esc(n.name) + '</h2><p class="meta">' + esc(n.desc) + '<br>';
    if (here) html += '📍 Você está aqui.';
    else html += '📏 ' + d + ' m daqui · custo de viagem <b>' + cost + '⚡</b>' +
      (d > 300 ? ' · expedição idle: ' + Math.ceil(cost/2) + '⚡' : '');
    if (n.type === 'site') {
      html += '<br>🏰 Vale ' + n.points + ' pts · Guardião: <b>' + esc(n.boss.name) + '</b> (' + n.boss.hp + ' de vida)' +
        (S.sites.indexOf(n.id) >= 0 ? '<br>✅ Este local é seu.' : '');
    }
    if (n.type === 'monster') html += '<br>⚔️ Vida ' + n.hp + ' · recompensa ' + n.gold + ' ouro, ' + n.xp + ' XP';
    html += '</p>';
    if (!here && !S.expedition) {
      if (d > 300) html += '<button class="btn btn-primary" data-act="expedition">🧭 Enviar expedição (' + Math.ceil(cost/2) + '⚡)</button>';
      html += '<button class="btn ' + (d > 300 ? 'btn-ghost' : 'btn-primary') + '" data-act="travel">🚶 Viajar agora (' + cost + '⚡)</button>';
    }
    if (here) {
      if (n.type === 'res') {
        var cd = Math.ceil(((S.cooldowns[n.id] || 0) - Date.now()) / 1000);
        html += '<button class="btn btn-primary" data-act="collect"' + (cd > 0 ? ' disabled' : '') + '>' +
          (cd > 0 ? '⏳ Recuperando… ' + cd + 's' : '🎒 Coletar ' + RES[n.res].name) + '</button>';
      }
      if (n.type === 'monster') html += '<button class="btn btn-primary" data-act="fight">⚔️ Lutar</button>';
      if (n.type === 'site' && S.sites.indexOf(n.id) < 0)
        html += '<button class="btn btn-primary" data-act="claim">⚔️ Desafiar o guardião e reivindicar</button>';
      if (n.type === 'camp') html += '<button class="btn btn-primary" data-act="rest">🔥 Descansar (restaura a vida)</button>';
    }
    html += '<button class="btn btn-ghost" data-act="ration">🍖 Ração +60⚡ (' + S.inv.ration + ')</button>' +
            '<button class="btn btn-ghost" data-act="potion">🧪 Poção +50❤️ (' + S.inv.potion + ')</button></div>';
    return html;
  }
  function tabMapa() {
    var here = node(S.pos);
    var sorted = NODES.slice().sort(function (a, b) { return dist(here, a) - dist(here, b); });
    var html = detailHtml(node(selectedId)) + '<h2>Perto de você</h2><div class="node-list">';
    sorted.forEach(function (n) {
      var d = dist(here, n);
      var tag = n.type === 'site' && S.sites.indexOf(n.id) >= 0 ? ' · ✅ seu' : '';
      html += '<button class="node' + (n.id === selectedId ? ' selected' : '') + '" data-node="' + n.id + '">' +
        '<img src="' + ART + n.img + '" alt=""><span class="grow"><b>' + esc(n.name) + tag + '</b>' +
        '<small>' + (d === 0 ? 'Você está aqui' : d + ' m') + '</small></span>' +
        '<span class="cost">' + (d === 0 ? '📍' : energyCost(d) + '⚡') + '</span></button>';
    });
    return html + '</div>';
  }
  function tabMochila() {
    var html = '<h2>🎒 Mochila</h2><div class="grid">';
    Object.keys(RES).forEach(function (k) {
      html += '<div class="item"><img src="' + ART + RES[k].img + '" alt=""><b>' + S.inv[k] + '</b><small>' + RES[k].name + '</small></div>';
    });
    html += '</div><h3>Usar</h3>' +
      '<button class="btn btn-ghost" data-act="ration">🍖 Ração +60⚡ (' + S.inv.ration + ')</button>' +
      '<button class="btn btn-ghost" data-act="potion">🧪 Poção +50❤️ (' + S.inv.potion + ')</button>';
    html += '<h3>Companheira</h3>';
    COMPANIONS.forEach(function (c) {
      html += '<div class="row"><img src="' + ART + c.img + '" alt=""><div class="grow"><b>' + c.name + '</b>' +
        '<small>' + c.bonus + ' em batalha</small></div>' +
        (S.companion === c.id ? '<span class="muted">Ao seu lado ✅</span>'
          : '<button class="btn btn-ghost" data-companion="' + c.id + '">Escolher</button>') + '</div>';
    });
    html += '<h3>🔨 Fabricar</h3>';
    CRAFTS.forEach(function (c) {
      html += '<div class="row"><img src="' + ART + RES[c.out].img + '" alt=""><div class="grow"><b>' + c.name + '</b>' +
        '<small>Custa ' + costText(c.cost) + '</small></div>' +
        '<button class="btn btn-primary" data-craft="' + c.id + '"' + (canPay(c.cost) ? '' : ' disabled') + '>Fabricar</button></div>';
    });
    html += '<h3>🏗️ Construir no seu território</h3>';
    BUILDINGS.forEach(function (b) {
      var owned = S.buildings.indexOf(b.id) >= 0;
      html += '<div class="row"><img src="' + ART + b.img + '" alt=""><div class="grow"><b>' + b.name + '</b>' +
        '<small>' + b.desc + ' +' + b.points + ' pts · Custa ' + costText(b.cost) + '</small></div>' +
        (owned ? '<span class="muted">Construída ✅</span>'
          : '<button class="btn btn-primary" data-build="' + b.id + '"' + (canPay(b.cost) ? '' : ' disabled') + '>Construir</button>') + '</div>';
    });
    html += '<h3>⚙️ Configurações</h3>' +
      '<div class="row"><img src="' + ART + 'marker_player_flag.webp" alt=""><div class="grow">' +
      '<b>Local de nascimento</b><small>' + (S.spawn ? esc(S.spawn.label) : 'Ainda não definido') +
      ' · posição aproximada (~1 km), nunca exata</small></div>' +
      '<button class="btn btn-ghost" data-act="reset-spawn">Trocar</button></div>' +
      '<p class="muted">Teletransporte para outros mapas chega em breve, com tempo de recarga e requisitos.</p>';
    return html;
  }
  function tabMissoes() {
    var html = '<h2>📜 Missões</h2>';
    MISSIONS.forEach(function (m) {
      var p = Math.min(S.progress[m.id] || 0, m.goal), claimed = S.claimedMissions.indexOf(m.id) >= 0;
      var reward = (m.reward.gold ? m.reward.gold + ' ouro' : '') +
        (m.reward.ration ? (m.reward.gold ? ' + ' : '') + m.reward.ration + ' ração' : '');
      html += '<div class="row' + (claimed ? ' mission-done' : '') + '"><img src="' + ART + 'guild_trophy.webp" alt="">' +
        '<div class="grow"><b>' + m.name + '</b><small>' + m.desc + ' (' + p + '/' + m.goal + ') · Recompensa: ' + reward + '</small></div>' +
        (claimed ? '<span class="muted">Recebida ✅</span>'
          : '<button class="btn btn-primary" data-mission="' + m.id + '"' + (p >= m.goal ? '' : ' disabled') + '>Receber</button>') + '</div>';
    });
    return html + '<p class="muted">Novas missões chegam com as contas e o mundo compartilhado.</p>';
  }
  function tabRanking() {
    var rows = Object.keys(S.rivals).map(function (k) { return { name: k, pts: S.rivals[k], me: false }; });
    rows.push({ name: 'Você (visitante)', pts: playerPoints(), me: true });
    rows.sort(function (a, b) { return b.pts - a.pts; });
    var html = '<h2>🏆 Ranking da temporada</h2><p class="muted">Rivais simulados por enquanto — ' +
      'no mundo compartilhado, serão jogadores de verdade.</p><div style="height:10px"></div>';
    rows.forEach(function (r, i) {
      html += '<div class="row' + (r.me ? ' rank-me' : '') + '"><img src="' + ART +
        (r.me ? 'hero_m01.webp' : 'marker_rival_flag.webp') + '" alt="">' +
        '<div class="grow"><b>' + (i + 1) + 'º · ' + esc(r.name) + '</b></div><b>' + r.pts + ' pts</b></div>';
    });
    return html;
  }
  function tabCompendio() {
    var html = '<h2>📖 Compêndio</h2><h3>Monstros</h3><div class="grid">';
    NODES.filter(function (n) { return n.type === 'monster'; }).forEach(function (n) {
      html += '<div class="item"><img src="' + ART + n.img + '" alt=""><b>' + esc(n.name) + '</b><small>Vida ' + n.hp + '</small></div>';
    });
    html += '</div><h3>Locais especiais e guardiões</h3>';
    NODES.filter(function (n) { return n.type === 'site'; }).forEach(function (n) {
      html += '<div class="row"><img src="' + ART + n.img + '" alt=""><div class="grow"><b>' + esc(n.name) +
        (S.sites.indexOf(n.id) >= 0 ? ' ✅ seu' : '') + '</b><small>' + n.points + ' pts · Guardião: ' +
        esc(n.boss.name) + ' (' + n.boss.hp + ' de vida)</small></div>' +
        '<img src="' + ART + n.boss.img + '" alt=""></div>';
    });
    html += '<h3>Equipamentos (em breve)</h3><div class="grid">';
    [['equip_sword.webp','Espada'],['equip_shield.webp','Escudo'],['equip_bow.webp','Arco'],
     ['equip_staff.webp','Cajado'],['equip_armor.webp','Armadura']].forEach(function (e) {
      html += '<div class="item"><img src="' + ART + e[0] + '" alt=""><b>' + e[1] + '</b></div>';
    });
    return html + '</div>';
  }
  function render() {
    tickWorld(); renderHud(); renderLog(); renderExpedition();
    document.querySelectorAll('.tabs button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    var c = document.getElementById('tab-content');
    c.innerHTML = tab === 'mapa' ? tabMapa() : tab === 'mochila' ? tabMochila() :
      tab === 'missoes' ? tabMissoes() : tab === 'ranking' ? tabRanking() : tabCompendio();
    bindActions(c); updateHeroMarker();
  }
  function renderExpedition() {
    var bar = document.getElementById('expedition-bar');
    if (!S.expedition) { bar.hidden = true; return; }
    var left = Math.max(0, S.expedition.endsAt - Date.now());
    var pct = Math.min(100, 100 - (left / S.expedition.total) * 100);
    bar.hidden = false;
    bar.innerHTML = '<span>🧭 Expedição para <b>' + esc(node(S.expedition.to).name) + '</b> · ' +
      Math.ceil(left / 1000) + 's</span><span class="bar"><i style="width:' + pct + '%"></i></span>' +
      '<button class="btn btn-ghost" id="exp-cancel" type="button">Cancelar</button>';
    document.getElementById('exp-cancel').addEventListener('click', function () {
      addLog('🧭 Expedição cancelada. A energia gasta não volta.');
      S.expedition = null; save(); render();
    });
  }
  function bindActions(root) {
    root.querySelectorAll('[data-node]').forEach(function (b) {
      b.addEventListener('click', function () { selectedId = b.dataset.node; render(); focusNode(selectedId); });
    });
    root.querySelectorAll('[data-act]').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = node(selectedId), act = b.dataset.act;
        if (act === 'travel') { if (travel(n)) { save(); render(); } }
        else if (act === 'expedition') startExpedition(n);
        else if (act === 'collect') collect(n);
        else if (act === 'fight') fightMonster(n);
        else if (act === 'claim') claimSite(n);
        else if (act === 'rest') rest();
        else if (act === 'ration') useItem('ration');
        else if (act === 'potion') useItem('potion');
        else if (act === 'reset-spawn') {
          if (confirm('Trocar o local de nascimento? Seu progresso é mantido e o herói volta ao Acampamento no novo local.')) {
            S.spawn = null; S.pos = 'camp'; selectedId = 'camp'; save(); render(); showSpawnModal();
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
    root.querySelectorAll('[data-companion]').forEach(function (b) {
      b.addEventListener('click', function () {
        S.companion = b.dataset.companion;
        addLog('🤝 A <b>' + companion().name + '</b> agora luta ao seu lado.');
        save(); render();
      });
    });
  }

  // ---------- Mapa (Leaflet + OpenStreetMap, sem GPS) ----------
  function pinIcon(img, cls) {
    return L.divIcon({
      className: 'map-pin ' + (cls || ''),
      html: '<img src="' + ART + img + '" alt="">',
      iconSize: [44, 44], iconAnchor: [22, 40]
    });
  }
  function initMap() {
    if (typeof L === 'undefined') { showFallback(); return; }
    try {
      var c0 = spawnCenter();
      map = L.map('map', { scrollWheelZoom: true }).setView([c0.lat, c0.lng], 15);
      map.on('click', function (e) { if (choosingSpawn) setSpawn(e.latlng.lat, e.latlng.lng, 'Local escolhido no mapa'); });
      var tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      });
      var tileErrors = 0, tilesLoaded = 0;
      tiles.on('tileload', function () { tilesLoaded++; });
      tiles.on('tileerror', function () {
        if (++tileErrors >= 6 && tilesLoaded === 0) showFallback();
      });
      tiles.addTo(map);
      NODES.forEach(function (n) {
        var np = nodePos(n);
        nodeMarkers[n.id] = L.marker([np.lat, np.lng], { icon: pinIcon(n.img) })
          .addTo(map).bindTooltip(n.name)
          .on('click', function () { selectedId = n.id; tab = 'mapa'; render(); });
      });
      updateHeroMarker();
    } catch (e) { showFallback(); }
  }
  function showFallback() {
    var f = document.getElementById('map-fallback');
    if (f) f.hidden = false;
  }
  function updateHeroMarker() {
    if (!map || typeof L === 'undefined') return;
    var p = nodePos(node(S.pos));
    if (!heroMarker) {
      heroMarker = L.marker([p.lat, p.lng], { icon: pinIcon('hero_m01.webp', 'hero-pin'), zIndexOffset: 1000 })
        .addTo(map).bindTooltip('Você');
    } else {
      heroMarker.setLatLng([p.lat, p.lng]);
    }
  }
  function focusNode(id) {
    if (!map) return;
    var p = nodePos(node(id));
    map.panTo([p.lat, p.lng]);
  }


  // ---------- Nascimento (spawn) ----------
  function setSpawn(lat, lng, label) {
    var snapped = snap(lat, lng);
    S.spawn = { lat: snapped.lat, lng: snapped.lng, label: label };
    S.pos = 'camp'; selectedId = 'camp'; choosingSpawn = false;
    document.getElementById('spawn-modal').hidden = true;
    document.getElementById('spawn-banner').hidden = true;
    if (map) {
      NODES.forEach(function (n) {
        var p = nodePos(n);
        if (nodeMarkers[n.id]) nodeMarkers[n.id].setLatLng([p.lat, p.lng]);
      });
      map.setView([snapped.lat, snapped.lng], 15);
    }
    addLog('🌱 Seu herói nasceu em <b>' + esc(label) + '</b> (posição aproximada, ~1 km). Boa jornada!');
    toast('🌱 Herói nasceu: ' + label);
    save(); render();
  }
  function showSpawnModal() {
    document.getElementById('spawn-status').textContent = '';
    document.getElementById('spawn-modal').hidden = false;
  }
  function initSpawn() {
    document.getElementById('spawn-default').addEventListener('click', function () {
      setSpawn(CENTER[0], CENTER[1], 'Campos dos Goytacazes');
    });
    document.querySelectorAll('[data-city]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.dataset.city.split(',');
        setSpawn(parseFloat(p[0]), parseFloat(p[1]), p[2]);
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
    document.getElementById('spawn-banner-cancel').addEventListener('click', function () {
      choosingSpawn = false;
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
    if (!S.spawn) showSpawnModal();
  }

  // ---------- Início ----------
  document.querySelectorAll('.tabs button').forEach(function (b) {
    b.addEventListener('click', function () { tab = b.dataset.tab; render(); });
  });
  if (S.expedition && S.expedition.endsAt <= Date.now()) finishExpedition();
  if (!S.log.length) addLog('🏠 Bem-vindo ao <b>2Horizon</b>, visitante! Colete madeira no Bosque, ' +
    'lute com o Goblin e sonhe com a Guilda Antiga. Sem GPS — quem anda é o herói.');
  initMap(); initSpawn(); render(); save();
  setInterval(function () {
    if (S.expedition && S.expedition.endsAt <= Date.now()) { finishExpedition(); return; }
    renderHud(); renderExpedition();
    if (tab === 'mapa') render(); // atualiza custos/cooldowns/energia
  }, 5000);
})();
