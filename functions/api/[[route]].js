// 2Horizon API — Cloudflare Pages Functions + D1 (binding: DB)
// Contas: só login + senha, sem e-mail (decisão do Diretor).
// Senha: PBKDF2-SHA256 com salt. Sessão: cookie HttpOnly, hash no banco.
// Save do personagem: JSON na nuvem, um personagem por conta.

const enc = new TextEncoder();
function hex(buf) {
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function sha256(text) {
  return hex(await crypto.subtle.digest('SHA-256', enc.encode(text)));
}
async function pbkdf2(password, saltHex) {
  const salt = Uint8Array.from(saltHex.match(/../g).map(h => parseInt(h, 16)));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  return hex(bits);
}
function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status, headers: { 'content-type': 'application/json', ...headers }
  });
}
async function publicId(userId) {
  return (await sha256('2horizon-public:' + userId)).slice(0, 12);
}
async function ensureSchema(db) {
  try { await db.prepare('ALTER TABLE presence ADD COLUMN wife_id TEXT').run(); } catch (e) {}
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL, password_salt TEXT NOT NULL,
      recovery_code_hash TEXT, created_at INTEGER NOT NULL, last_login_at INTEGER)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL,
      created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY, value TEXT)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS saves (
      user_id TEXT PRIMARY KEY, state TEXT NOT NULL, updated_at INTEGER NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS pois (
      id TEXT PRIMARY KEY, data TEXT NOT NULL,
      lat REAL NOT NULL, lng REAL NOT NULL, updated_at INTEGER NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS presence (
      user_id TEXT PRIMARY KEY, username TEXT NOT NULL, hero_name TEXT,
      hero_id TEXT, wife_id TEXT, lat REAL, lng REAL, updated_at INTEGER NOT NULL)`)
  ]);
}
function cookieToken(request) {
  const c = request.headers.get('cookie') || '';
  const m = c.match(/2h_session=([a-f0-9]+)/);
  return m ? m[1] : null;
}
async function currentUser(db, request) {
  const token = cookieToken(request);
  if (!token) return null;
  const hash = await sha256(token);
  const row = await db.prepare(
    `SELECT u.id, u.username FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`).bind(hash, Date.now()).first();
  return row || null;
}
async function startSession(db, userId) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
  const hash = await sha256(token);
  const now = Date.now();
  await db.prepare('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .bind(hash, userId, now, now + 30 * 24 * 3600 * 1000).run();
  return `2h_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${30 * 24 * 3600}`;
}


/* Validação anti-hack: o servidor é o juiz. Save fora do possível
   é recusado — navegador editado não cria ouro, nível nem energia. */
function validateState(st) {
  if (!st || typeof st !== 'object') return 'Estado inválido.';
  var num = function (v, min, max) {
    return typeof v === 'number' && isFinite(v) && v >= min && v <= max;
  };
  if (!num(st.level, 1, 50) || Math.abs(st.level * 10 - Math.round(st.level * 10)) > 0.001)
    return 'Nível fora do possível.';
  if (!num(st.xp, 0, 10000000)) return 'XP fora do possível.';
  if (!num(st.hp, 0, 10000)) return 'HP fora do possível.';
  if (!num(st.gold, 0, 1000000)) return 'Ouro fora do possível.';
  if (!num(st.energy, 0, 660)) return 'Energia fora do possível.';
  var inv = st.inv || {};
  for (var k in inv) if (!num(inv[k], 0, 100000)) return 'Inventário fora do possível.';
  if (!Array.isArray(st.buildings) || st.buildings.length > 60) return 'Construções fora do possível.';
  var seen = {};
  for (var i = 0; i < st.buildings.length; i++) {
    var b = st.buildings[i];
    if (!b || typeof b.id !== 'string' || !num(b.lat, -90, 90) || !num(b.lng, -180, 180) ||
        !num(b.hp, 0, 5000) || (b.level && !num(b.level, 1, 5))) return 'Construção inválida.';
    if (seen[b.id] && b.id !== 'frontier') return 'Construção duplicada.';
    seen[b.id] = (seen[b.id] || 0) + 1;
    if (b.id === 'frontier' && seen[b.id] > 2) return 'Postos de Fronteira demais.';
    if (b.id === 'portal' && seen[b.id] > 2) return 'Portais demais.';
  }
  for (var i2 = 0; i2 < st.buildings.length; i2++) {
    for (var j2 = i2 + 1; j2 < st.buildings.length; j2++) {
      var a = st.buildings[i2], c = st.buildings[j2];
      var dLat = (a.lat - c.lat) * 111320;
      var dLng = (a.lng - c.lng) * 111320 * Math.cos(a.lat * Math.PI / 180);
      if (Math.sqrt(dLat * dLat + dLng * dLng) < 50)
        return 'Construções a menos de 50 m uma da outra.';
    }
  }
  var alloc = st.attrAlloc || {}, allocTotal = 0;
  for (var ak in alloc) {
    if (!num(alloc[ak], 0, 20) || alloc[ak] % 1 !== 0) return 'Atributos fora do possível.';
    allocTotal += alloc[ak];
  }
  if (allocTotal > Math.max(0, Math.floor(st.level) - 1)) return 'Pontos de atributo demais.';
  var nations = [null, 'tawara', 'eldana', 'hikaria', 'zahara', 'pelagia'];
  if (nations.indexOf(st.nation || null) < 0) return 'Nação inválida.';
  if (st.nation && st.level < 3) return 'Juramento antes do nível 3.';
  if (!Array.isArray(st.links) || st.links.length > 200) return 'Links fora do possível.';
  var keys = st.keys || {};
  for (var m in keys) if (!num(keys[m], 0, 5)) return 'Chaves fora do possível.';
  var now = Date.now() + 5 * 60 * 1000;
  if (st.energyTs && st.energyTs > now) return 'Relógio adulterado.';
  if (st.expedition && st.expedition.endsAt > now + 24 * 3600 * 1000) return 'Expedição inválida.';
  return null;
}


/* Anti-salto: compara com o save anterior. Progresso tem ritmo —
   nível, XP, ouro e itens não pulam de uma vez. */
function validateDelta(prev, next, elapsedSec) {
  if (!prev || !prev.level) return null;
  var t = Math.max(60, elapsedSec || 0);
  if (next.level - prev.level > 2) return 'Nível subiu rápido demais.'; // 2.0 por save
  if (next.xp - prev.xp > 2000 + t * 20) return 'XP subiu rápido demais.';
  if (next.gold - prev.gold > 5000 + t * 50) return 'Ouro subiu rápido demais.';
  var pinv = prev.inv || {}, ninv = next.inv || {};
  for (var k in ninv) {
    if ((ninv[k] || 0) - (pinv[k] || 0) > 500 + t * 5) return 'Itens surgiram rápido demais.';
  }
  if ((next.buildings || []).length - (prev.buildings || []).length > 1)
    return 'Construções surgiram rápido demais.';
  if (prev.nation && next.nation && prev.nation !== next.nation &&
      (next.links || []).length > 0) return 'Troca de nação mantém links.';
  return null;
}


/* Catálogo do servidor — IDs únicos para tudo. O navegador só diz
   QUAL id quer enfrentar/usar; números moram aqui. */
const CATALOG = {
  mon_goblin:   { hp:34,  atk:6,  xp:18, gold:14 },
  mon_wolf:     { hp:48,  atk:9,  xp:26, gold:20 },
  mon_skeleton: { hp:66,  atk:12, xp:38, gold:32 },
  mon_golem:    { hp:110, atk:15, xp:60, gold:55 },
  mon_slime:    { hp:24,  atk:4,  xp:12, gold:8 },
  mon_bat:      { hp:30,  atk:7,  xp:16, gold:12 },
  mon_spider:   { hp:58,  atk:11, xp:34, gold:28 },
  mon_boar:     { hp:38,  atk:8,  xp:16, gold:10 },
  mon_mushroom: { hp:28,  atk:5,  xp:14, gold:9 },
  mon_flame:    { hp:82,  atk:14, xp:48, gold:45 },
  boss_guild:    { hp:130, atk:16, xp:90,  gold:120 },
  boss_temple:   { hp:160, atk:19, xp:120, gold:160 },
  boss_fortress: { hp:230, atk:24, xp:180, gold:260 },
  boss_portal:   { hp:195, atk:21, xp:150, gold:200 },
  bld_camp:     { hp:250, atk:28, xp:80, gold:100 },
  bld_sawmill:  { hp:60,  atk:10, xp:30, gold:40 },
  bld_mine:     { hp:80,  atk:10, xp:30, gold:40 },
  bld_sanctuary:{ hp:70,  atk:10, xp:30, gold:40 },
  bld_post:     { hp:70,  atk:10, xp:30, gold:40 },
  bld_frontier: { hp:130, atk:10, xp:30, gold:40 },
  bld_tower:    { hp:110, atk:10, xp:30, gold:40 }
};
const WIVES = {
  wife_knight: { atk:3, def:0.25 },
  wife_mage:   { atk:7, def:0 },
  wife_archer: { atk:5, def:0.10 }
};

/* Nível decimal XX.X (máx 50.0) e atributos — o servidor é o juiz:
   HP, Ataque, Precisão, Defesa, Crítico, Chance de Crítico, Esquiva
   e Sorte calculados aqui a partir do nível, da esposa e dos pontos
   distribuídos. O navegador só anima os passos. */
const SPECIES = {
  mon_slime:    { base:1,   hp:0.8,  atk:0.7,  def:0.5, prec:15, esq:12, crit:5,  rar:1 },
  mon_bat:      { base:1.5, hp:0.7,  atk:0.8,  def:0.4, prec:22, esq:28, crit:8,  rar:1 },
  mon_mushroom: { base:2,   hp:1.2,  atk:0.7,  def:0.8, prec:16, esq:8,  crit:5,  rar:1 },
  mon_boar:     { base:2.5, hp:1.0,  atk:1.2,  def:0.7, prec:18, esq:10, crit:8,  rar:1 },
  mon_goblin:   { base:3,   hp:0.9,  atk:0.95, def:0.6, prec:24, esq:20, crit:15, rar:1.4 },
  mon_wolf:     { base:4,   hp:0.95, atk:1.1,  def:0.6, prec:26, esq:22, crit:12, rar:1.4 },
  mon_spider:   { base:6,   hp:0.85, atk:1.1,  def:0.6, prec:26, esq:26, crit:18, rar:2 },
  mon_skeleton: { base:7,   hp:1.05, atk:1.0,  def:1.5, prec:20, esq:10, crit:10, rar:2 },
  mon_flame:    { base:10,  hp:0.9,  atk:1.5,  def:0.7, prec:24, esq:16, crit:15, rar:3 },
  mon_golem:    { base:12,  hp:1.7,  atk:0.9,  def:1.8, prec:16, esq:4,  crit:5,  rar:3 },
  boss_guild:    { base:15, hp:1.5,  atk:1.1,  def:1.0, prec:22, esq:10, crit:10, rar:5 },
  boss_temple:   { base:18, hp:1.2,  atk:1.3,  def:0.8, prec:26, esq:14, crit:18, rar:5 },
  boss_portal:   { base:20, hp:1.4,  atk:1.1,  def:1.6, prec:22, esq:8,  crit:10, rar:5 },
  boss_fortress: { base:22, hp:1.6,  atk:1.3,  def:1.2, prec:24, esq:12, crit:15, rar:5 }
};
function nodeHash(str) {
  let h = 0; const t = String(str || '');
  for (let i = 0; i < t.length; i++) h = ((h << 5) - h + t.charCodeAt(i)) | 0;
  return Math.abs(h);
}
function heroAttrs(st) {
  const L = Math.max(1, Math.min(50, st.level || 1)), g = L - 1;
  const a = {
    hp: Math.round(100 + 14 * g),
    atk: 12 + 2.2 * g,
    def: 2 + 0.9 * g,
    prec: 20 + 0.8 * g,
    esq: 10 + 0.6 * g,
    critDmg: 150 + g,
    critChance: 5 + 0.25 * g,
    sorte: 10 + 0.5 * g,
    velocidade: 100 + 0.4 * g
  };
  if (st.companion === 'knight') { a.hp = Math.round(a.hp * 1.15); a.def *= 1.20; }
  if (st.companion === 'mage') { a.atk *= 1.15; a.critDmg += 25; }
  if (st.companion === 'archer') { a.prec += 8; a.esq += 8; a.critChance += 5; a.velocidade += 10; }
  return a;
}
function foeAttrs(foeId, nodeId, catalogFoe) {
  const sp = SPECIES[foeId];
  if (sp) {
    const hash = nodeHash(nodeId || foeId);
    let level = Math.max(1, Math.round(sp.base * (0.8 + (hash % 51) / 100) * 10) / 10);
    const elite = !foeId.startsWith('boss_') && hash % 20 === 0;
    if (elite) level = Math.round((level + 5) * 10) / 10;
    return {
      level, elite,
      hp: Math.round((22 + 16 * level) * sp.hp),
      atk: (4 + 1.9 * level) * sp.atk,
      def: 0.7 * level * sp.def,
      prec: sp.prec, esq: sp.esq, critDmg: 150, critChance: sp.crit,
      xp: Math.round((8 + 4 * level) * sp.rar * (elite ? 3 : 1)),
      gold: Math.round((6 + 3 * level) * sp.rar * (elite ? 3 : 1))
    };
  }
  /* Construções e guardião de marco: nível derivado, HP do catálogo. */
  const level = foeId === 'bld_camp' ? 20 : foeId === 'guardian_marco'
    ? 3 + Math.max(1, Math.min(5, (catalogFoe && catalogFoe.marcoLevel) || 1)) * 2 : 8;
  return {
    level, elite: false,
    hp: catalogFoe.hp, atk: (4 + 1.9 * level) * 0.9, def: 0.7 * level,
    prec: 20, esq: 8, critDmg: 150, critChance: 8,
    xp: catalogFoe.xp, gold: catalogFoe.gold
  };
}
function strike(att, def) {
  const hitChance = Math.max(55, Math.min(98, 75 + att.prec - def.esq));
  if (Math.random() * 100 >= hitChance) return { dmg: 0, miss: true, crit: false };
  const crit = Math.random() * 100 < att.critChance;
  let dmg = att.atk * 100 / (100 + def.def) * (0.9 + Math.random() * 0.2);
  if (crit) dmg *= att.critDmg / 100;
  return { dmg: Math.max(1, Math.round(dmg)), miss: false, crit };
}


async function ensureAdminColumns(db) {
  const cols = await db.prepare("PRAGMA table_info(users)").all();
  const names = (cols.results || []).map(c => c.name);
  if (!names.includes('is_admin'))
    await db.prepare('ALTER TABLE users ADD COLUMN is_admin INTEGER DEFAULT 0').run();
  if (!names.includes('banned'))
    await db.prepare('ALTER TABLE users ADD COLUMN banned INTEGER DEFAULT 0').run();
}
async function requireAdmin(db, request) {
  const user = await currentUser(db, request);
  if (!user) return null;
  const row = await db.prepare('SELECT is_admin, banned FROM users WHERE id = ?').bind(user.id).first();
  return row && row.is_admin && !row.banned ? user : null;
}

export async function onRequest(context) {
  const { request, env, params } = context;
  if (!env.DB) return json({ error: 'Banco de dados ainda não conectado (binding DB).' }, 503);
  const db = env.DB;
  await ensureSchema(db);
  await ensureAdminColumns(db);
  await db.prepare("INSERT INTO settings (key, value) SELECT 'admin_bootstrap_hash', 'a46b30437808ae050b01eed44a616a1431ff509df842d34c106ecb8c0b9c839c' WHERE NOT EXISTS (SELECT 1 FROM users WHERE is_admin = 1) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run();
  const route = (params.route || []).join('/');
  const url = new URL(request.url);
  const method = request.method;

  try {
    if (route === 'register' && method === 'POST') {
      const { username, password } = await request.json();
      const login = String(username || '').trim().toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(login))
        return json({ error: 'Login: 3 a 20 caracteres, só letras minúsculas, números e _.' }, 400);
      if (!password || String(password).length < 6)
        return json({ error: 'Senha com pelo menos 6 caracteres.' }, 400);
      const exists = await db.prepare('SELECT id FROM users WHERE username = ?').bind(login).first();
      if (exists) return json({ error: 'Esse login já existe. Tente outro.' }, 409);
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)).buffer);
      const hash = await pbkdf2(String(password), salt);
      const recovery = hex(crypto.getRandomValues(new Uint8Array(6)).buffer).toUpperCase();
      const recoveryHash = await sha256(recovery);
      const id = crypto.randomUUID();
      await db.prepare(`INSERT INTO users (id, username, password_hash, password_salt, recovery_code_hash, created_at, last_login_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)`).bind(id, login, hash, salt, recoveryHash, Date.now(), Date.now()).run();
      const cookie = await startSession(db, id);
      return json({ username: login, recoveryCode: recovery }, 201, { 'set-cookie': cookie });
    }

    if (route === 'recover' && method === 'POST') {
      const body = await request.json();
      const username = String(body.username || '').toLowerCase();
      const code = String(body.recoveryCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      const password = String(body.password || '');
      if (password.length < 6) return json({ error: 'Nova senha precisa de pelo menos 6 caracteres.' }, 400);
      const row = await db.prepare('SELECT * FROM users WHERE username = ?').bind(username).first();
      if (!row || !row.recovery_code_hash) return json({ error: 'Login ou código inválido.' }, 401);
      const codeHash = await sha256(code);
      if (codeHash !== row.recovery_code_hash) return json({ error: 'Login ou código inválido.' }, 401);
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)).buffer);
      const passHash = await pbkdf2(password, salt);
      const newCode = hex(crypto.getRandomValues(new Uint8Array(6)).buffer).toUpperCase();
      await db.prepare('UPDATE users SET password_hash = ?, password_salt = ?, recovery_code_hash = ? WHERE id = ?')
        .bind(passHash, salt, await sha256(newCode), row.id).run();
      await db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(row.id).run();
      return json({ ok: true, recoveryCode: newCode });
    }
    if (route === 'login' && method === 'POST') {
      const { username, password } = await request.json();
      const login = String(username || '').trim().toLowerCase();
      const user = await db.prepare('SELECT * FROM users WHERE username = ?').bind(login).first();
      if (!user) return json({ error: 'Login ou senha incorretos.' }, 401);
      const hash = await pbkdf2(String(password || ''), user.password_salt);
      if (hash !== user.password_hash) return json({ error: 'Login ou senha incorretos.' }, 401);
      if (user.banned) return json({ error: 'Conta banida. Fale com a administração.' }, 403);
      await db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').bind(Date.now(), user.id).run();
      const cookie = await startSession(db, user.id);
      return json({ username: login }, 200, { 'set-cookie': cookie });
    }

    if (route === 'logout' && method === 'POST') {
      const token = cookieToken(request);
      if (token) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
      return json({ ok: true }, 200, { 'set-cookie': '2h_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' });
    }

    if (route === 'me' && method === 'GET') {
      const user = await currentUser(db, request);
      if (!user) return json({ user: null });
      const save = await db.prepare('SELECT state, updated_at FROM saves WHERE user_id = ?').bind(user.id).first();
      return json({ user: { username: user.username, publicId: await publicId(user.id) },
        save: save ? { state: JSON.parse(save.state), updatedAt: save.updated_at } : null });
    }

    if (route === 'leaderboard' && method === 'GET') {
      const rows = await db.prepare(
        'SELECT u.id AS uid, u.username AS username, s.state AS state FROM saves s JOIN users u ON u.id = s.user_id LIMIT 500'
      ).all();
      const list = await Promise.all((rows.results || []).map(async function (r) {
        let st = {};
        try { st = JSON.parse(r.state); } catch (e) {}
        const marcos = st.marcos ? Object.keys(st.marcos).filter(function (k) {
          return st.marcos[k] && st.marcos[k].owner === 'player';
        }).length : 0;
        const points = (st.level || 1) * 100 + (st.buildings || []).length * 80 +
          marcos * 120 + (st.links || []).length * 25 +
          ((st.stats && st.stats.buildingsDestroyed) || 0) * 40;
        return { username: r.username, publicId: await publicId(r.uid), heroName: st.heroName || r.username, nation: st.nation || null,
          level: st.level || 1, points: points, heroId: (st.hero && st.hero.indexOf('cos_') === 0) ? st.hero : ('hero_' + (st.hero || 'm01')) };
      })).then(function (arr) { return arr.sort(function (a, b) { return b.points - a.points; }).slice(0, 50); });
      const nationPoints = {};
      list.forEach(function (pl) {
        if (pl.nation) nationPoints[pl.nation] = (nationPoints[pl.nation] || 0) + pl.points;
      });
      return json({ players: list, nations: nationPoints });
    }
    if (route === 'presence' && method === 'POST') {
      const user = await currentUser(db, request);
      if (!user) return json({ error: 'Faça login.' }, 401);
      const body = await request.json();
      const lat = Number(body.lat), lng = Number(body.lng);
      if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180)
        return json({ error: 'Posição inválida.' }, 400);
      await db.prepare(
        'INSERT INTO presence (user_id, username, hero_name, hero_id, wife_id, lat, lng, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ' +
        'ON CONFLICT(user_id) DO UPDATE SET hero_name = excluded.hero_name, hero_id = excluded.hero_id, wife_id = excluded.wife_id, lat = excluded.lat, lng = excluded.lng, updated_at = excluded.updated_at'
      ).bind(user.id, user.username, String(body.heroName || '').slice(0, 20),
        String(body.heroId || '').slice(0, 30), String(body.wifeId || '').slice(0, 20), lat, lng, Date.now()).run();
      return json({ ok: true });
    }
    if (route === 'world' && method === 'GET') {
      const user = await currentUser(db, request);
      if (!user) return json({ error: 'Faça login.' }, 401);
      const rows = await db.prepare(
        'SELECT u.id AS uid, u.username AS username, s.state AS state FROM saves s JOIN users u ON u.id = s.user_id WHERE u.id != ? LIMIT 500'
      ).bind(user.id).all();
      const buildings = [];
      const publicIds = {};
      for (const r of (rows.results || [])) publicIds[r.uid] = await publicId(r.uid);
      (rows.results || []).forEach(function (r) {
        let st = {};
        try { st = JSON.parse(r.state); } catch (e) {}
        (st.buildings || []).forEach(function (b) {
          buildings.push({ uid: b.uid || null, id: b.id, lat: b.lat, lng: b.lng,
            hp: b.hp, level: b.level || 1, owner: r.username, publicId: publicIds[r.uid], heroName: st.heroName || r.username,
            nation: st.nation || null, place: b.place || '' });
        });
      });
      const marcos = {};
      (rows.results || []).forEach(function (r) {
        let st = {};
        try { st = JSON.parse(r.state); } catch (e) {}
        if (!st.nation) return;
        Object.keys(st.marcos || {}).forEach(function (id) {
          const m = st.marcos[id];
          if (m && m.owner === st.nation && (!marcos[id] || (m.ts || 0) > (marcos[id].ts || 0)))
            marcos[id] = { owner: st.nation, level: m.level || 1, ts: m.ts || 0, by: r.username };
        });
      });
      const pres = await db.prepare(
        'SELECT user_id, username, hero_name, hero_id, wife_id, lat, lng, updated_at FROM presence WHERE user_id != ? AND updated_at > ? LIMIT 200'
      ).bind(user.id, Date.now() - 60000).all();
      return json({ buildings: buildings.slice(0, 300), marcos: marcos, online: (pres.results || []).length + 1,
        players: await Promise.all((pres.results || []).map(async function (r) {
          return { username: r.username, publicId: await publicId(r.user_id),
            heroName: r.hero_name, heroId: r.hero_id, wifeId: r.wife_id,
            lat: r.lat, lng: r.lng, updatedAt: r.updated_at };
        })) });
    }
    if (route === 'attack-building' && method === 'POST') {
      const user = await currentUser(db, request);
      if (!user) return json({ error: 'Faça login.' }, 401);
      const body = await request.json();
      if (!body.owner || body.owner === user.username || !body.uid)
        return json({ error: 'Alvo inválido.' }, 400);
      const row = await db.prepare(
        'SELECT s.user_id AS uid2, s.state AS state FROM saves s JOIN users u ON u.id = s.user_id WHERE u.username = ?'
      ).bind(String(body.owner).toLowerCase()).first();
      if (!row) return json({ error: 'Jogador não encontrado.' }, 404);
      let st = {};
      try { st = JSON.parse(row.state); } catch (e) {}
      const before = (st.buildings || []).length;
      st.buildings = (st.buildings || []).filter(function (b) { return b.uid !== body.uid; });
      if (st.buildings.length === before) return json({ error: 'Construção já não existe.' }, 404);
      st.links = (st.links || []).filter(function (l) { return l[0] !== body.uid && l[1] !== body.uid; });
      st.log = st.log || [];
      st.log.unshift('💥 Uma construção sua foi destruída por <b>' + user.username + '</b>!');
      st.log = st.log.slice(0, 40);
      await db.prepare('UPDATE saves SET state = ?, updated_at = ? WHERE user_id = ?')
        .bind(JSON.stringify(st), Date.now(), row.uid2).run();
      return json({ ok: true, destroyed: true });
    }
    if (route === 'battle' && method === 'POST') {
      const user = await currentUser(db, request);
      if (!user) return json({ error: 'Faça login.' }, 401);
      const body = await request.json();
      const row = await db.prepare('SELECT state FROM saves WHERE user_id = ?').bind(user.id).first();
      let st = {};
      try { st = JSON.parse(row ? row.state : '{}'); } catch (e) {}
      let foe = CATALOG[body.foeId];
      const ovRow = await db.prepare("SELECT value FROM settings WHERE key = 'catalog_overrides'").first();
      let overrides = {}; try { overrides = JSON.parse(ovRow ? ovRow.value : '{}'); } catch (e) {}
      if (foe && overrides[body.foeId]) foe = Object.assign({}, foe, overrides[body.foeId]);
      if (body.foeId === 'guardian_marco') {
        const ms = (st.marcos || {})[body.marcoId] || {};
        const lvl = Math.max(1, Math.min(5, ms.level || 1));
        foe = { hp: 40 + lvl * 30, atk: 6 + lvl * 4, xp: 20 + lvl * 10, gold: 15 + lvl * 10 };
      }
      if (!foe && !SPECIES[body.foeId]) return json({ error: 'Oponente desconhecido.' }, 400);
      if (body.foeId === 'guardian_marco') {
        const ms2 = (st.marcos || {})[body.marcoId] || {};
        foe = Object.assign({}, foe, { marcoLevel: ms2.level || 1 });
      }
      const hero = heroAttrs(st);
      const foeA = foeAttrs(body.foeId, body.nodeId, foe || {});
      let foeHp = foeA.hp, heroHp = Math.max(1, Math.min(st.hp || hero.hp, hero.hp));
      const steps = [];
      while (foeHp > 0 && heroHp > 0 && steps.length < 400) {
        const hit = strike(hero, foeA);
        foeHp -= hit.dmg;
        steps.push({ side: 'foe', dmg: hit.dmg, miss: hit.miss, crit: hit.crit, foeHp: Math.max(0, foeHp) });
        if (foeHp <= 0) break;
        const taken = strike(foeA, hero);
        heroHp -= taken.dmg;
        steps.push({ side: 'hero', dmg: taken.dmg, miss: taken.miss, crit: taken.crit, heroHp: Math.max(0, heroHp) });
      }
      const won = foeHp <= 0 && heroHp > 0;
      /* XP: risco recompensado, farm de monstro fraco rende pouco.
         Sorte: ouro extra e chance de saque dobrado. */
      const diff = foeA.level - (st.level || 1);
      const xpFactor = diff >= 0 ? 1 + Math.min(0.5, diff * 0.1)
        : Math.max(0.1, 1 + diff * 0.15);
      const goldBonus = 1 + Math.min(30, hero.sorte / 2) / 100;
      const lootDouble = won && Math.random() * 100 < Math.min(25, hero.sorte * 0.5);
      return json({ won: won, steps: steps, heroHp: Math.max(1, heroHp),
        foeHp: foeA.hp, foeLevel: foeA.level, elite: !!foeA.elite, lootDouble,
        xp: won ? Math.round(foeA.xp * xpFactor) : 0,
        gold: won ? Math.round(foeA.gold * goldBonus) : 0 });
    }

    if (route === 'admin/claim' && method === 'POST') {
      const user = await currentUser(db, request);
      if (!user) return json({ error: 'Faça login primeiro.' }, 401);
      const body = await request.json();
      const setting = await db.prepare("SELECT value FROM settings WHERE key = 'admin_bootstrap_hash'").first();
      if (!setting) return json({ error: 'Bootstrap já usado ou não configurado.' }, 403);
      const hash = await sha256(String(body.code || '').trim().toUpperCase());
      if (hash !== setting.value) return json({ error: 'Código inválido.' }, 401);
      await db.prepare('UPDATE users SET is_admin = 1 WHERE id = ?').bind(user.id).run();
      await db.prepare("DELETE FROM settings WHERE key = 'admin_bootstrap_hash'").run();
      return json({ ok: true, admin: user.username });
    }
    if (route === 'admin/stats' && method === 'GET') {
      if (!(await requireAdmin(db, request))) return json({ error: 'Acesso de admin necessário.' }, 403);
      const users = await db.prepare('SELECT COUNT(*) AS n FROM users').first();
      const banned = await db.prepare('SELECT COUNT(*) AS n FROM users WHERE banned = 1').first();
      const saves = await db.prepare('SELECT state, updated_at FROM saves').all();
      const nations = {}; let buildings = 0, active7 = 0;
      const week = Date.now() - 7 * 24 * 3600 * 1000;
      (saves.results || []).forEach(function (r) {
        if (r.updated_at > week) active7++;
        try { const st = JSON.parse(r.state);
          if (st.nation) nations[st.nation] = (nations[st.nation] || 0) + 1;
          buildings += (st.buildings || []).length;
        } catch (e) {}
      });
      return json({ users: users.n, banned: banned.n, characters: (saves.results || []).length,
        active7d: active7, buildings: buildings, nations: nations });
    }
    if (route === 'admin/users' && method === 'GET') {
      if (!(await requireAdmin(db, request))) return json({ error: 'Acesso de admin necessário.' }, 403);
      const rows = await db.prepare(
        `SELECT u.username, u.is_admin, u.banned, u.created_at, u.last_login_at, s.state, s.updated_at
         FROM users u LEFT JOIN saves s ON s.user_id = u.id ORDER BY u.created_at DESC LIMIT 200`).all();
      const list = (rows.results || []).map(function (r) {
        let st = {}; try { st = JSON.parse(r.state || '{}'); } catch (e) {}
        return { username: r.username, admin: !!r.is_admin, banned: !!r.banned,
          createdAt: r.created_at, lastLoginAt: r.last_login_at, updatedAt: r.updated_at,
          level: st.level || null, gold: st.gold ?? null, nation: st.nation || null,
          buildings: (st.buildings || []).length };
      });
      return json({ users: list });
    }
    if (route === 'admin/action' && method === 'POST') {
      const admin = await requireAdmin(db, request);
      if (!admin) return json({ error: 'Acesso de admin necessário.' }, 403);
      const body = await request.json();
      const target = await db.prepare('SELECT * FROM users WHERE username = ?')
        .bind(String(body.username || '').toLowerCase()).first();
      if (!target) return json({ error: 'Conta não encontrada.' }, 404);
      if (target.id === admin.id && (body.action === 'ban' || body.action === 'delete'))
        return json({ error: 'Você não pode banir/deletar a si mesmo.' }, 400);
      if (body.action === 'ban' || body.action === 'unban') {
        await db.prepare('UPDATE users SET banned = ? WHERE id = ?')
          .bind(body.action === 'ban' ? 1 : 0, target.id).run();
        if (body.action === 'ban')
          await db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(target.id).run();
        return json({ ok: true });
      }
      if (body.action === 'edit') {
        const row = await db.prepare('SELECT state FROM saves WHERE user_id = ?').bind(target.id).first();
        let st = {}; try { st = JSON.parse(row ? row.state : '{}'); } catch (e) {}
        if (body.level != null) st.level = Math.max(1, Math.min(50, Math.round(body.level * 10) / 10));
        if (body.gold != null) st.gold = Math.max(0, Math.min(1000000, Math.floor(body.gold)));
        if (body.hp != null) st.hp = Math.max(1, Math.min(10000, Math.floor(body.hp)));
        if (body.energy != null) st.energy = Math.max(0, Math.min(600, Math.floor(body.energy)));
        await db.prepare(`INSERT INTO saves (user_id, state, updated_at) VALUES (?, ?, ?)
          ON CONFLICT(user_id) DO UPDATE SET state = excluded.state, updated_at = excluded.updated_at`)
          .bind(target.id, JSON.stringify(st), Date.now()).run();
        return json({ ok: true });
      }
      if (body.action === 'reset-password') {
        const code = hex(crypto.getRandomValues(new Uint8Array(6)).buffer).toUpperCase();
        await db.prepare('UPDATE users SET recovery_code_hash = ? WHERE id = ?')
          .bind(await sha256(code), target.id).run();
        await db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(target.id).run();
        return json({ ok: true, recoveryCode: code });
      }
      if (body.action === 'delete-character') {
        await db.prepare('DELETE FROM saves WHERE user_id = ?').bind(target.id).run();
        return json({ ok: true });
      }
      if (body.action === 'delete') {
        await db.prepare('DELETE FROM saves WHERE user_id = ?').bind(target.id).run();
        await db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(target.id).run();
        await db.prepare('DELETE FROM users WHERE id = ?').bind(target.id).run();
        return json({ ok: true });
      }
      return json({ error: 'Ação desconhecida.' }, 400);
    }

    if (route === 'admin/catalog' && method === 'GET') {
      if (!(await requireAdmin(db, request))) return json({ error: 'Acesso de admin necessário.' }, 403);
      const row = await db.prepare("SELECT value FROM settings WHERE key = 'catalog_overrides'").first();
      let overrides = {}; try { overrides = JSON.parse(row ? row.value : '{}'); } catch (e) {}
      return json({ catalog: CATALOG, wives: WIVES, overrides: overrides });
    }
    if (route === 'admin/catalog' && method === 'PUT') {
      if (!(await requireAdmin(db, request))) return json({ error: 'Acesso de admin necessário.' }, 403);
      const body = await request.json();
      const id = String(body.id || '');
      if (!CATALOG[id] && !WIVES[id]) return json({ error: 'Item desconhecido.' }, 404);
      const row = await db.prepare("SELECT value FROM settings WHERE key = 'catalog_overrides'").first();
      let overrides = {}; try { overrides = JSON.parse(row ? row.value : '{}'); } catch (e) {}
      const clean = {};
      ['hp','atk','xp','gold'].forEach(function (k) {
        if (body.values && body.values[k] != null)
          clean[k] = Math.max(0, Math.min(100000, Math.floor(body.values[k])));
      });
      if (body.values && body.values.def != null)
        clean.def = Math.max(0, Math.min(0.9, Number(body.values.def)));
      overrides[id] = clean;
      await db.prepare(`INSERT INTO settings (key, value) VALUES ('catalog_overrides', ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value`)
        .bind(JSON.stringify(overrides)).run();
      return json({ ok: true, id: id, values: clean });
    }
    if (route === 'admin/db' && method === 'GET') {
      if (!(await requireAdmin(db, request))) return json({ error: 'Acesso de admin necessário.' }, 403);
      const tables = {};
      for (const name of ['users','sessions','saves','settings']) {
        const r = await db.prepare('SELECT COUNT(*) AS n FROM ' + name).first();
        tables[name] = r.n;
      }
      const saves = await db.prepare(
        `SELECT u.username, s.updated_at, LENGTH(s.state) AS bytes
         FROM saves s JOIN users u ON u.id = s.user_id ORDER BY s.updated_at DESC LIMIT 100`).all();
      return json({ tables: tables, saves: saves.results || [] });
    }

    if (route.startsWith('profile/') && method === 'GET') {
      const name = route.slice('profile/'.length).toLowerCase();
      let row = await db.prepare(
        `SELECT u.id, u.username, u.created_at, s.state FROM users u
         LEFT JOIN saves s ON s.user_id = u.id WHERE u.username = ?`).bind(name).first();
      if (!row) {
        const users = await db.prepare(
          `SELECT u.id, u.username, u.created_at, s.state FROM users u
           LEFT JOIN saves s ON s.user_id = u.id LIMIT 1000`).all();
        for (const candidate of (users.results || [])) {
          if ((await publicId(candidate.id)) === name) { row = candidate; break; }
        }
      }
      if (!row) return json({ error: 'Jogador não encontrado.' }, 404);
      let st = {}; try { st = JSON.parse(row.state || '{}'); } catch (e) {}
      const marcos = st.marcos ? Object.keys(st.marcos).filter(function (k) {
        return st.marcos[k] && st.marcos[k].owner === st.nation; }).length : 0;
      const points = (st.level || 1) * 100 + (st.buildings || []).length * 80 +
        marcos * 120 + (st.links || []).length * 25 +
        ((st.stats && st.stats.buildingsDestroyed) || 0) * 40;
      const camp = (st.buildings || []).filter(function (b) { return b.id === 'camp'; })[0];
      let likes = 0, dislikes = 0;
      const all = await db.prepare('SELECT state FROM saves LIMIT 1000').all();
      (all.results || []).forEach(function (r) {
        try {
          const other = JSON.parse(r.state);
          const reaction = other.reactions && other.reactions[row.username];
          if (reaction === 'like') likes++;
          else if (reaction === 'dislike') dislikes++;
        } catch (e) {}
      });
      return json({ username: row.username, publicId: await publicId(row.id), heroName: st.heroName || row.username,
        hero: st.hero || 'm01', heroId: (st.hero && st.hero.indexOf('cos_') === 0) ? st.hero : ('hero_' + (st.hero || 'm01')), wife: st.companion || null, level: st.level || 1, nation: st.nation || null,
        points: points, buildings: (st.buildings || []).length, marcos: marcos,
        destroyed: (st.stats && st.stats.buildingsDestroyed) || 0,
        campPlace: camp ? (camp.place || '') : '', createdAt: row.created_at, likes: likes, dislikes: dislikes });
    }
    if (route === 'favorites' && method === 'GET') {
      const user = await currentUser(db, request);
      if (!user) return json({ error: 'Faça login.' }, 401);
      const row = await db.prepare('SELECT state FROM saves WHERE user_id = ?').bind(user.id).first();
      let st = {}; try { st = JSON.parse(row ? row.state : '{}'); } catch (e) {}
      return json({ favorites: st.favorites || [] });
    }
    if (route === 'favorites' && method === 'POST') {
      const user = await currentUser(db, request);
      if (!user) return json({ error: 'Faça login.' }, 401);
      const body = await request.json();
      const target = String(body.username || '').toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(target) || target === user.username)
        return json({ error: 'Jogador inválido.' }, 400);
      const row = await db.prepare('SELECT state FROM saves WHERE user_id = ?').bind(user.id).first();
      let st = {}; try { st = JSON.parse(row ? row.state : '{}'); } catch (e) {}
      st.favorites = st.favorites || [];
      const i = st.favorites.indexOf(target);
      if (i >= 0) st.favorites.splice(i, 1); else st.favorites.push(target);
      await db.prepare(`INSERT INTO saves (user_id, state, updated_at) VALUES (?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET state = excluded.state, updated_at = excluded.updated_at`)
        .bind(user.id, JSON.stringify(st), Date.now()).run();
      return json({ favorites: st.favorites, marked: i < 0 });
    }
    /* POIs reais são do mundo, não de cada jogador: quem descobre
       registra no servidor e todos veem os mesmos marcos — é o que
       permite dominar regiões de verdade. */
    if (route === 'pois' && method === 'GET') {
      const lat = parseFloat(url.searchParams.get('lat'));
      const lng = parseFloat(url.searchParams.get('lng'));
      if (!isFinite(lat) || !isFinite(lng)) return json({ error: 'lat/lng' }, 400);
      const rows = await db.prepare(
        `SELECT data FROM pois WHERE lat BETWEEN ? AND ? AND lng BETWEEN ? AND ? LIMIT 200`)
        .bind(lat - 0.03, lat + 0.03, lng - 0.03, lng + 0.03).all();
      const nodes = (rows.results || []).map(r => { try { return JSON.parse(r.data); } catch (e) { return null; } })
        .filter(Boolean);
      return json({ nodes });
    }
    if (route === 'pois' && method === 'POST') {
      const user = await currentUser(db, request);
      if (!user) return json({ error: 'Entre para registrar POIs.' }, 401);
      const body = await request.json().catch(() => ({}));
      const list = Array.isArray(body.nodes) ? body.nodes.slice(0, 60) : [];
      const stmts = [];
      for (const n of list) {
        if (!n || typeof n.id !== 'string' || !/^poi-(node|way|relation)-\d+$/.test(n.id)) continue;
        if (!isFinite(n.lat) || !isFinite(n.lng) || Math.abs(n.lat) > 90 || Math.abs(n.lng) > 180) continue;
        const clean = { id: n.id, poi: true, poiLabel: String(n.poiLabel || '').slice(0, 60),
          name: String(n.name || '').slice(0, 80), lat: n.lat, lng: n.lng,
          type: String(n.type || '').slice(0, 20), img: String(n.img || '').slice(0, 60),
          desc: String(n.desc || '').slice(0, 300) };
        if (n.service) clean.service = String(n.service).slice(0, 20);
        if (n.res) clean.res = String(n.res).slice(0, 20);
        if (n.speciesId) clean.speciesId = String(n.speciesId).slice(0, 30);
        if (n.species) clean.species = String(n.species).slice(0, 40);
        if (n.kind) clean.kind = String(n.kind).slice(0, 20);
        if (n.rarity) clean.rarity = String(n.rarity).slice(0, 20);
        if (Array.isArray(n.loot)) clean.loot = n.loot.slice(0, 4).map(x => String(x).slice(0, 20));
        stmts.push(db.prepare(
          `INSERT INTO pois (id, data, lat, lng, updated_at) VALUES (?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET data = excluded.data, lat = excluded.lat,
             lng = excluded.lng, updated_at = excluded.updated_at`)
          .bind(clean.id, JSON.stringify(clean), clean.lat, clean.lng, Date.now()));
      }
      if (stmts.length) await db.batch(stmts);
      return json({ ok: true, saved: stmts.length });
    }
    if (route === 'save' && method === 'PUT') {
      const user = await currentUser(db, request);
      if (!user) return json({ error: 'Faça login para salvar na nuvem.' }, 401);
      const body = await request.json();
      const problem = validateState(body.state);
      if (problem) return json({ error: 'Save recusado pelo servidor: ' + problem }, 422);
      const prevRow = await db.prepare('SELECT state, updated_at FROM saves WHERE user_id = ?')
        .bind(user.id).first();
      if (prevRow) {
        let prev = null;
        try { prev = JSON.parse(prevRow.state); } catch (e) {}
        const jump = validateDelta(prev, body.state, (Date.now() - prevRow.updated_at) / 1000);
        if (jump) return json({ error: 'Save recusado pelo servidor: ' + jump }, 422);
      }
      const heroName = String((body.state || {}).heroName || '').trim();
      if (heroName) {
        const others = await db.prepare(
          'SELECT state FROM saves WHERE user_id != ? LIMIT 1000').bind(user.id).all();
        for (const r of (others.results || [])) {
          try {
            const other = JSON.parse(r.state);
            if (String(other.heroName || '').trim().toLowerCase() === heroName.toLowerCase())
              return json({ error: 'Nome de personagem já em uso: ' + heroName + '. Escolha outro.' }, 409);
          } catch (e) {}
        }
      }
      const state = JSON.stringify(body.state || {});
      if (state.length > 512 * 1024) return json({ error: 'Save muito grande.' }, 413);
      await db.prepare(`INSERT INTO saves (user_id, state, updated_at) VALUES (?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET state = excluded.state, updated_at = excluded.updated_at`)
        .bind(user.id, state, Date.now()).run();
      return json({ ok: true, updatedAt: Date.now() });
    }

    if (route === 'character' && method === 'DELETE') {
      const user = await currentUser(db, request);
      if (!user) return json({ error: 'Faça login.' }, 401);
      await db.prepare('DELETE FROM saves WHERE user_id = ?').bind(user.id).run();
      return json({ ok: true });
    }

    return json({ error: 'Rota não encontrada.' }, 404);
  } catch (e) {
    return json({ error: 'Erro interno. Tente de novo.' }, 500);
  }
}
