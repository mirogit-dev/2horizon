-- 2Horizon — esquema inicial do Cloudflare D1 (SQLite)
-- Decisão do Diretor (31/12/2026): D1 + registro simples,
-- um personagem por conta, exclusão de personagem bem feita
-- para não estimular contas múltiplas.

PRAGMA foreign_keys = ON;

-- Conta (registro simples: só login + senha, sem e-mail — decisão do Diretor)
CREATE TABLE users (
  id            TEXT PRIMARY KEY,              -- uuid
  username      TEXT NOT NULL UNIQUE,          -- login único, sempre minúsculo
  recovery_email TEXT,                         -- OPCIONAL, só se o jogador quiser recuperação
  recovery_code_hash TEXT,                     -- código de recuperação mostrado 1 vez (hash)
  password_hash TEXT NOT NULL,                 -- PBKDF2-SHA256 (WebCrypto), nunca a senha
  password_salt TEXT NOT NULL,
  created_at    INTEGER NOT NULL,              -- epoch ms (relógio do servidor)
  last_login_at INTEGER,
  deleted_at    INTEGER                        -- exclusão de conta (LGPD), purga depois
);

-- Sessões (cookie HttpOnly guarda só o token; no banco, o hash dele)
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX idx_sessions_user ON sessions(user_id);

-- Personagem: UM por conta (UNIQUE em user_id é a regra anti-multiconta)
CREATE TABLE heroes (
  id              TEXT PRIMARY KEY,
  user_id         TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  name            TEXT NOT NULL UNIQUE,        -- nome único no mundo
  class           TEXT NOT NULL CHECK (class IN ('basica','magica','fisica','abencoada','renegada')),
  level           INTEGER NOT NULL DEFAULT 1,
  xp              INTEGER NOT NULL DEFAULT 0,
  hp              INTEGER NOT NULL DEFAULT 100,
  hp_max          INTEGER NOT NULL DEFAULT 100,
  mp              INTEGER NOT NULL DEFAULT 100,
  mp_max          INTEGER NOT NULL DEFAULT 100,
  journey_energy  INTEGER NOT NULL DEFAULT 240,
  energy_updated_at INTEGER NOT NULL,          -- regeneração idle por timestamp
  lat             REAL NOT NULL,               -- posição VIRTUAL no mapa (sem GPS)
  lng             REAL NOT NULL,
  home_city       TEXT,
  guild_id        TEXT,
  created_at      INTEGER NOT NULL,
  delete_requested_at INTEGER,                 -- exclusão pedida (carência p/ cancelar)
  delete_at       INTEGER                      -- quando a purga acontece
);

-- Nomes liberados ficam reservados um tempo (anti-impersonação)
CREATE TABLE reserved_names (
  name       TEXT PRIMARY KEY,
  until      INTEGER NOT NULL
);

CREATE TABLE inventory (
  hero_id TEXT NOT NULL REFERENCES heroes(id) ON DELETE CASCADE,
  item    TEXT NOT NULL,
  qty     INTEGER NOT NULL DEFAULT 0 CHECK (qty >= 0),
  PRIMARY KEY (hero_id, item)
);

CREATE TABLE buildings (
  id         TEXT PRIMARY KEY,
  hero_id    TEXT NOT NULL REFERENCES heroes(id) ON DELETE CASCADE,
  kind       TEXT NOT NULL,                    -- base, collection_post, sawmill, mine, tower, sanctuary
  lat        REAL NOT NULL,
  lng        REAL NOT NULL,
  level      INTEGER NOT NULL DEFAULT 1,
  hp         INTEGER NOT NULL,
  hp_max     INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  last_collect_at INTEGER NOT NULL
);
CREATE INDEX idx_buildings_geo ON buildings(lat, lng);
CREATE INDEX idx_buildings_hero ON buildings(hero_id);

CREATE TABLE special_sites (
  id         TEXT PRIMARY KEY,
  kind       TEXT NOT NULL,                    -- old_guild, moon_temple, fortress, ancient_portal
  lat        REAL NOT NULL,
  lng        REAL NOT NULL,
  owner_hero_id TEXT REFERENCES heroes(id) ON DELETE SET NULL,
  held_since INTEGER
);
CREATE INDEX idx_sites_geo ON special_sites(lat, lng);

CREATE TABLE guilds (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL UNIQUE,
  emblem     TEXT,
  leader_hero_id TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE expeditions (
  id         TEXT PRIMARY KEY,
  hero_id    TEXT NOT NULL REFERENCES heroes(id) ON DELETE CASCADE,
  dest_lat   REAL NOT NULL,
  dest_lng   REAL NOT NULL,
  target     TEXT,                             -- nó/monstro/site alvo
  started_at INTEGER NOT NULL,
  arrive_at  INTEGER NOT NULL,
  state      TEXT NOT NULL DEFAULT 'traveling' CHECK (state IN ('traveling','done','cancelled'))
);

CREATE TABLE scores (
  hero_id  TEXT NOT NULL REFERENCES heroes(id) ON DELETE CASCADE,
  season   TEXT NOT NULL,
  points   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (hero_id, season)
);
CREATE INDEX idx_scores_season ON scores(season, points DESC);

CREATE TABLE events (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  kind       TEXT NOT NULL,                    -- conquest, attack, levelup, guild...
  hero_id    TEXT,
  payload    TEXT,                             -- JSON
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_events_time ON events(created_at DESC);

-- Tentativas de login/cadastro (limite anti-abuso por IP/login)
CREATE TABLE auth_attempts (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  key        TEXT NOT NULL,                    -- hash de ip+login, sem guardar IP puro
  kind       TEXT NOT NULL,                    -- login, register, reset
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_attempts_key ON auth_attempts(key, created_at);
