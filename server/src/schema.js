export const SCHEMA = `
CREATE TABLE IF NOT EXISTS node (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  layer TEXT NOT NULL,
  biome_flags TEXT NOT NULL DEFAULT '[]',
  signal_rules_json TEXT NOT NULL DEFAULT '{}',
  capacity INTEGER NOT NULL DEFAULT 3,
  affinities_json TEXT NOT NULL DEFAULT '[]',
  conflicts_json TEXT NOT NULL DEFAULT '[]',
  lore_text TEXT NOT NULL DEFAULT '',
  is_compound INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS board (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS board_node (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  board_id INTEGER NOT NULL REFERENCES board(id) ON DELETE CASCADE,
  node_id INTEGER NOT NULL REFERENCES node(id),
  x REAL NOT NULL DEFAULT 0,
  y REAL NOT NULL DEFAULT 0,
  state TEXT NOT NULL DEFAULT 'dormant'
);

CREATE TABLE IF NOT EXISTS board_edge (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  board_id INTEGER NOT NULL REFERENCES board(id) ON DELETE CASCADE,
  from_node INTEGER NOT NULL,
  to_node INTEGER NOT NULL,
  weight REAL NOT NULL DEFAULT 1.0,
  direction TEXT NOT NULL DEFAULT 'forward'
);

CREATE TABLE IF NOT EXISTS resolution (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  board_id INTEGER NOT NULL REFERENCES board(id) ON DELETE CASCADE,
  situation_id INTEGER,
  outcome TEXT NOT NULL DEFAULT 'unknown',
  trace_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS situation (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  biome TEXT NOT NULL DEFAULT 'psychological',
  difficulty_tier TEXT NOT NULL DEFAULT 'isolation',
  body_json TEXT NOT NULL DEFAULT '{}',
  correct_resolution_json TEXT NOT NULL DEFAULT '{}',
  reveal_schedule_json TEXT,
  is_trap INTEGER NOT NULL DEFAULT 0,
  persona_mode INTEGER NOT NULL DEFAULT 0,
  mimic_error_json TEXT,
  is_cross_biome INTEGER NOT NULL DEFAULT 0,
  author_user_id INTEGER
);

CREATE TABLE IF NOT EXISTS attempt (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  board_id INTEGER NOT NULL REFERENCES board(id) ON DELETE CASCADE,
  situation_id INTEGER NOT NULL,
  deck_id INTEGER,
  confidence_bet REAL NOT NULL DEFAULT 0,
  accuracy REAL NOT NULL DEFAULT 0,
  efficiency REAL NOT NULL DEFAULT 0,
  speed_ms REAL NOT NULL DEFAULT 0,
  composite_score REAL NOT NULL DEFAULT 0,
  xp_earned REAL NOT NULL DEFAULT 0,
  resolution_trace_json TEXT NOT NULL DEFAULT '[]',
  events_json TEXT NOT NULL DEFAULT '[]',
  mutation_seed TEXT,
  was_revenge INTEGER NOT NULL DEFAULT 0,
  permadeath_run_id INTEGER,
  fog_penalty REAL NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS user_account (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  level INTEGER NOT NULL DEFAULT 1,
  xp REAL NOT NULL DEFAULT 0,
  calibration_score REAL NOT NULL DEFAULT 0,
  calibration_count INTEGER NOT NULL DEFAULT 0,
  current_streak INTEGER NOT NULL DEFAULT 0,
  highest_streak INTEGER NOT NULL DEFAULT 0,
  resources INTEGER NOT NULL DEFAULT 3,
  permadeath_enabled INTEGER NOT NULL DEFAULT 0,
  permadeath_multiplier REAL NOT NULL DEFAULT 5,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS deck (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES user_account(id),
  name TEXT NOT NULL,
  forked_from INTEGER REFERENCES deck(id),
  node_budget INTEGER NOT NULL DEFAULT 10,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS deck_node (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  deck_id INTEGER NOT NULL REFERENCES deck(id) ON DELETE CASCADE,
  node_id INTEGER NOT NULL REFERENCES node(id),
  x REAL NOT NULL DEFAULT 0,
  y REAL NOT NULL DEFAULT 0,
  state TEXT NOT NULL DEFAULT 'dormant'
);

CREATE TABLE IF NOT EXISTS deck_edge (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  deck_id INTEGER NOT NULL REFERENCES deck(id) ON DELETE CASCADE,
  from_node INTEGER NOT NULL,
  to_node INTEGER NOT NULL,
  weight REAL NOT NULL DEFAULT 1.0,
  direction TEXT NOT NULL DEFAULT 'forward'
);

CREATE TABLE IF NOT EXISTS player_node (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES user_account(id),
  node_id INTEGER NOT NULL REFERENCES node(id),
  mastery_level REAL NOT NULL DEFAULT 0,
  strength REAL NOT NULL DEFAULT 1.0,
  last_used_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(user_id, node_id)
);

CREATE TABLE IF NOT EXISTS journal_entry (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  attempt_id INTEGER NOT NULL REFERENCES attempt(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES user_account(id),
  text TEXT NOT NULL,
  quality_score REAL NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS achievement (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  hidden INTEGER NOT NULL DEFAULT 1,
  criteria_json TEXT NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS user_achievement (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES user_account(id),
  achievement_id INTEGER NOT NULL REFERENCES achievement(id),
  unlocked_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(user_id, achievement_id)
);

CREATE TABLE IF NOT EXISTS random_event (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  effect_json TEXT NOT NULL DEFAULT '{}',
  weight REAL NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS compound_definition (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  node_a_key TEXT NOT NULL,
  node_b_key TEXT NOT NULL,
  name TEXT NOT NULL,
  compound_key TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  capacity INTEGER NOT NULL DEFAULT 4,
  signal_rules_json TEXT NOT NULL DEFAULT '{"onReceive":"amplify","propagateTo":"adjacent"}',
  affinities_json TEXT NOT NULL DEFAULT '[]',
  conflicts_json TEXT NOT NULL DEFAULT '[]',
  lore_text TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS compound_node (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES user_account(id),
  compound_definition_id INTEGER NOT NULL REFERENCES compound_definition(id),
  node_id INTEGER NOT NULL REFERENCES node(id),
  discovered_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(user_id, compound_definition_id)
);

CREATE TABLE IF NOT EXISTS daily_challenge (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  challenge_date TEXT UNIQUE NOT NULL,
  situation_id INTEGER NOT NULL REFERENCES situation(id),
  daily_attempt_id INTEGER REFERENCES attempt(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tournament (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES user_account(id),
  name TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'bracket',
  status TEXT NOT NULL DEFAULT 'active',
  current_round INTEGER NOT NULL DEFAULT 1,
  total_rounds INTEGER NOT NULL DEFAULT 3,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tournament_entry (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tournament_id INTEGER NOT NULL REFERENCES tournament(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES user_account(id),
  round INTEGER NOT NULL,
  situation_id INTEGER NOT NULL REFERENCES situation(id),
  attempt_id INTEGER REFERENCES attempt(id),
  score REAL NOT NULL DEFAULT 0,
  eliminated INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`;
