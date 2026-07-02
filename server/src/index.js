import express from 'express';
import cors from 'cors';
import { initDb, getDb, saveDb } from './db.js';
import { SCHEMA } from './schema.js';
import { resolveBoard } from './engine.js';
import { scoreAttempt } from './scoring.js';
import OpenAI from 'openai';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

async function main() {
  await initDb();
  const db = getDb();
  db.run(SCHEMA);

  // Ensure a default user exists for local play
  const existing = db.exec("SELECT id FROM user_account WHERE username = 'local'");
  if (!existing.length) {
    db.run("INSERT INTO user_account (username) VALUES ('local')");
    saveDb();
  }

  // Migration: add resources column if not present
  try { db.run("ALTER TABLE user_account ADD COLUMN resources INTEGER NOT NULL DEFAULT 3"); } catch (_) {}
  // Migration: add events_json to attempt
  try { db.run("ALTER TABLE attempt ADD COLUMN events_json TEXT NOT NULL DEFAULT '[]'"); } catch (_) {}
  // Floor 8 migrations
  try { db.run("ALTER TABLE attempt ADD COLUMN mutation_seed TEXT"); } catch (_) {}
  try { db.run("ALTER TABLE attempt ADD COLUMN was_revenge INTEGER NOT NULL DEFAULT 0"); } catch (_) {}
  try { db.run("ALTER TABLE attempt ADD COLUMN permadeath_run_id INTEGER"); } catch (_) {}
  try { db.run("ALTER TABLE attempt ADD COLUMN fog_penalty REAL NOT NULL DEFAULT 0"); } catch (_) {}
  try { db.run("ALTER TABLE user_account ADD COLUMN permadeath_enabled INTEGER NOT NULL DEFAULT 0"); } catch (_) {}
  try { db.run("ALTER TABLE user_account ADD COLUMN permadeath_multiplier REAL NOT NULL DEFAULT 5"); } catch (_) {}

  // Floor 10 migrations
  try { db.run("ALTER TABLE attempt ADD COLUMN sabotage_json TEXT"); } catch (_) {}
  try { db.run("ALTER TABLE user_account ADD COLUMN ghx INTEGER NOT NULL DEFAULT 0"); } catch (_) {}

  // Floor 9 migration: seed thinker lenses for existing DBs
  const lensDefs = [
    { a: 'qadr', b: 'al-asma', key: 'lens-ibn-taymiyyah', name: 'Ibn Taymiyyah Lens', desc: 'Sharpens theological causation.', capacity: 3, rules: { onReceive: 'amplify', propagateTo: 'all' }, affinities: ['qadr', 'al-asma', 'fitra'], conflicts: ['persona', 'ego-driven-self-awareness'], lore: 'Causation runs to the divine.' },
    { a: 'humility', b: 'ikhlas', key: 'lens-kant', name: 'Kant Lens', desc: 'Applies the Categorical Imperative test.', capacity: 3, rules: { onReceive: 'gate', propagateTo: 'adjacent' }, affinities: ['ikhlas', 'humility'], conflicts: ['persona', 'guilt-chain'], lore: 'Would you will this as a universal law?' },
    { a: 'persona', b: 'core-wound', key: 'lens-jung', name: 'Jung Lens', desc: 'Surfaces shadow dynamics.', capacity: 3, rules: { onReceive: 'amplify', propagateTo: 'adjacent' }, affinities: ['persona', 'core-wound', 'ego-driven-self-awareness'], conflicts: ['ikhlas', 'fitra'], lore: 'The shadow does not vanish when ignored.' },
    { a: 'disruption', b: 'reorientation', key: 'lens-frankl', name: 'Frankl Lens', desc: 'Forces meaning-orientation.', capacity: 3, rules: { onReceive: 'redirect', propagateTo: 'adjacent' }, affinities: ['reorientation', 'growth', 'self-actualization'], conflicts: ['isolation', 'despair'], lore: 'Between stimulus and response there is a space.' },
    { a: 'guilt-chain', b: 'self-actualization', key: 'lens-maltz', name: 'Maltz Lens', desc: 'Reframes self-concept mechanics.', capacity: 3, rules: { onReceive: 'invert', propagateTo: 'adjacent' }, affinities: ['self-actualization', 'growth'], conflicts: ['guilt-chain', 'persona'], lore: 'The self-image can be revised.' },
  ];
  for (const l of lensDefs) {
    const existing = db.exec(`SELECT id FROM node WHERE key = '${l.key}'`);
    if (!existing.length) {
      db.run(`INSERT INTO compound_definition (node_a_key, node_b_key, name, compound_key, description, capacity, signal_rules_json, affinities_json, conflicts_json, lore_text) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [l.a, l.b, l.name, l.key, l.desc, l.capacity, JSON.stringify(l.rules), JSON.stringify(l.affinities), JSON.stringify(l.conflicts), l.lore]);
      db.run(`INSERT INTO node (key, name, layer, biome_flags, signal_rules_json, capacity, affinities_json, conflicts_json, lore_text, is_compound) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [l.key, l.name, 'lens', JSON.stringify(['psychological', 'theological', 'philosophical']), JSON.stringify(l.rules), l.capacity, JSON.stringify(l.affinities), JSON.stringify(l.conflicts), l.lore, 1]);
    }
  }
  console.log('Floor 9 lenses migration checked.');

  // Seed biome and cross-biome situations for existing DBs
  const bioChecks = ['The Prayer That Wasn\'t Answered', 'The Moral Dilemma', 'The Crisis That Crosses All Boundaries'];
  for (const title of bioChecks) {
    const exists = db.exec(`SELECT id FROM situation WHERE title = '${title.replace(/'/g, "''")}'`);
    if (!exists.length) {
      let biome, tier, prompt, question, hint, sigInput, correctNodes, correctEdges, desc, cross = 0;
      if (title === 'The Prayer That Wasn\'t Answered') {
        biome = 'theological'; tier = 'connection'; cross = 0;
        prompt = 'For months, you have prayed for a specific outcome. The prayer was sincere, the need was real, and yet nothing changed. The silence feels like an answer — and not the one you wanted.';
        question = 'This is a theological situation. Deploy the nodes that stabilize a board in crisis of faith.';
        hint = 'Qadr does not change. What changes is your relationship to it.';
        sigInput = { entryNodes: ['qadr'], strength: 2 };
        correctNodes = ['qadr', 'al-asma', 'sabr', 'fitra'];
        correctEdges = [{ from: 'qadr', to: 'al-asma' }, { from: 'al-asma', to: 'sabr' }, { from: 'sabr', to: 'fitra' }];
        desc = 'In the theological biome, Qadr is the entry. Al-Asma anchors meaning. Sabr withholds judgment.';
      } else if (title === 'The Moral Dilemma') {
        biome = 'philosophical'; tier = 'application'; cross = 0;
        prompt = 'You discover a close friend has been taking credit for your work. Every option seems to compromise something important.';
        question = 'This is a philosophical situation. Use philosophical nodes to find the resolution path.';
        hint = 'Distinguish the dilemma from the self.';
        sigInput = { entryNodes: ['reorientation-question'], strength: 1 };
        correctNodes = ['reorientation-question', 'humility', 'ikhlas', 'ego-driven-self-awareness'];
        correctEdges = [{ from: 'reorientation-question', to: 'humility' }, { from: 'humility', to: 'ikhlas' }, { from: 'ego-driven-self-awareness', to: 'ikhlas' }];
        desc = 'The Reorientation Question starts the inquiry. Ikhlas breaks through to sincerity.';
      } else {
        biome = 'psychological'; tier = 'precision'; cross = 1;
        prompt = 'Everything hit at once. A health scare, a performance failure, an ethical question. Your board must hold across all three biomes.';
        question = 'Cross-biome situation. Deploy nodes valid in theological, psychological, AND philosophical contexts.';
        hint = 'Fitra, Sabr, Humility work in all three. Specialized nodes may conflict.';
        sigInput = { entryNodes: ['disruption'], strength: 2 };
        correctNodes = ['disruption', 'fitra', 'sabr', 'humility'];
        correctEdges = [{ from: 'disruption', to: 'fitra' }, { from: 'fitra', to: 'sabr' }, { from: 'sabr', to: 'humility' }];
        desc = 'Cross-biome survival: Disruption enters. Fitra reads. Sabr waits. Humility balances.';
      }
      db.run(
        `INSERT INTO situation (title, biome, difficulty_tier, body_json, correct_resolution_json, is_cross_biome)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [title, biome, tier, JSON.stringify({ prompt, question, scenarioType: 'scenario-analysis', hint, signalInput: sigInput }), JSON.stringify({ requiredNodes: correctNodes, requiredEdges: correctEdges, expectedOutcome: 'stable', description: desc }), cross]
      );
    }
  }
  console.log('Floor 9 biome situations migration checked.');

  // Seed fog situation if not present
  const fogCheck = db.exec("SELECT id FROM situation WHERE title = 'The Open Door'");
  if (!fogCheck.length) {
    db.run(
      `INSERT INTO situation (title, biome, difficulty_tier, body_json, correct_resolution_json, reveal_schedule_json)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        'The Open Door',
        'psychological',
        'application',
        JSON.stringify({
          prompt: 'FOG SITUATION — Details will emerge in stages. Patience required.',
          question: 'Place Sabr on your board. Without Sabr, you cannot see the full picture.',
          scenarioType: 'scenario-analysis',
          hint: 'This situation unfolds in stages. Sabr withholds premature resolution.',
          signalInput: { entryNodes: ['disruption'], strength: 1 }
        }),
        JSON.stringify({
          requiredNodes: ['disruption', 'persona', 'core-wound', 'sabr'],
          requiredEdges: [
            { from: 'disruption', to: 'persona' },
            { from: 'persona', to: 'core-wound' },
            { from: 'sabr', to: 'persona' }
          ],
          expectedOutcome: 'stable',
          description: 'The disruption enters (job offer). Stage 1 reveals the Persona is what is truly being disrupted. Core Wound is exposed. Sabr holds the board stable through the staged reveal.'
        }),
        JSON.stringify({
          fog: true,
          stages: [
            { step: 0, reveal: 'You have been offered a new job in a different city. The offer is good. Yet you feel a strange dread.', signalInput: { entryNodes: ['disruption'], strength: 1 } },
            { step: 1, reveal: 'You have been stuck for two years. The dread is about leaving behind the Persona you built. This job offer is exposing something deeper.', signalInput: { entryNodes: ['persona'], strength: 2 } }
          ]
        })
      ]
    );
    console.log('Seeded fog situation: The Open Door');
  }

  // Seed revenge-target situations if not present
  const revCheck = db.exec("SELECT id FROM situation WHERE title = 'The Ambush: Your Blind Spot'");
  if (!revCheck.length) {
    db.run(
      `INSERT INTO situation (title, biome, difficulty_tier, body_json, correct_resolution_json, reveal_schedule_json)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        'The Ambush: Your Blind Spot',
        'psychological',
        'connection',
        JSON.stringify({
          prompt: 'REVENGE ROUND — The system has identified a weakness in your framework understanding.',
          question: 'Prove your mastery of this concept.',
          scenarioType: 'concept-recognition',
          hint: 'Review your previous attempts. The system is targeting your weakest area.',
          signalInput: { entryNodes: ['disruption'], strength: 1 }
        }),
        JSON.stringify({
          requiredNodes: ['disruption', 'isolation', 'sabr'],
          requiredEdges: [{ from: 'disruption', to: 'isolation' }],
          expectedOutcome: 'stable',
          description: 'Revenge round tests your weakest concept.'
        }),
        JSON.stringify({ is_revenge: true })
      ]
    );
    console.log('Seeded revenge situation.');
  }

  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`Muhasib server running on http://localhost:${PORT}`);
  });
}

function localUserId() {
  return getDb().exec("SELECT id FROM user_account WHERE username = 'local'")[0].values[0][0];
}

function parseRow(result) {
  if (!result.length) return null;
  const cols = result[0].columns;
  const vals = result[0].values[0];
  const obj = {};
  cols.forEach((c, i) => obj[c] = vals[i]);
  return obj;
}

function parseRows(result) {
  if (!result.length) return [];
  const cols = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    cols.forEach((c, i) => obj[c] = row[i]);
    return obj;
  });
}

// ─── Nodes ───────────────────────────────────────────────

app.get('/api/nodes', (req, res) => {
  const db = getDb();
  const rows = parseRows(db.exec('SELECT * FROM node'));
  res.json(rows.map(n => ({
    ...n,
    biome_flags: JSON.parse(n.biome_flags),
    signal_rules_json: JSON.parse(n.signal_rules_json),
    affinities_json: JSON.parse(n.affinities_json),
    conflicts_json: JSON.parse(n.conflicts_json)
  })));
});

// ─── Player Node (mastery) ─────────────────────────────

app.get('/api/player-nodes', (req, res) => {
  const db = getDb();
  const uid = localUserId();
  const rows = parseRows(db.exec(`SELECT * FROM player_node WHERE user_id = ${uid}`));
  res.json(rows);
});

// ─── Compounds ────────────────────────────────────────────

const MASTERY_THRESHOLD = 0.5;

function availableCompounds(uid) {
  const db = getDb();
  const mastered = parseRows(db.exec(
    `SELECT pn.node_id, n.key AS node_key FROM player_node pn JOIN node n ON pn.node_id = n.id WHERE pn.user_id = ${uid} AND pn.mastery_level >= ${MASTERY_THRESHOLD}`
  ));
  const masteredKeys = new Set(mastered.map(m => m.node_key));

  const already = new Set(
    parseRows(db.exec(`SELECT cd.id, cd.compound_key FROM compound_node cn JOIN compound_definition cd ON cn.compound_definition_id = cd.id WHERE cn.user_id = ${uid}`))
      .map(r => r.compound_key)
  );

  const defs = parseRows(db.exec(`
    SELECT * FROM compound_definition ORDER BY name
  `));

  return defs
    .filter(d => !already.has(d.compound_key))
    .filter(d => masteredKeys.has(d.node_a_key) && masteredKeys.has(d.node_b_key))
    .map(d => ({
      ...d,
      signal_rules_json: JSON.parse(d.signal_rules_json),
      affinities_json: JSON.parse(d.affinities_json),
      conflicts_json: JSON.parse(d.conflicts_json),
    }));
}

app.get('/api/compounds/available', (req, res) => {
  const uid = localUserId();
  res.json(availableCompounds(uid));
});

app.get('/api/compounds/discovered', (req, res) => {
  const db = getDb();
  const uid = localUserId();
  const rows = parseRows(db.exec(`
    SELECT cn.*, cd.name, cd.compound_key, cd.description, n.id AS materialized_node_id
    FROM compound_node cn
    JOIN compound_definition cd ON cn.compound_definition_id = cd.id
    JOIN node n ON n.key = cd.compound_key
    WHERE cn.user_id = ${uid}
    ORDER BY cn.discovered_at DESC
  `));
  res.json(rows);
});

app.post('/api/compounds/craft', (req, res) => {
  const db = getDb();
  const uid = localUserId();
  const { compoundKey } = req.body;

  const def = parseRow(db.exec(`SELECT * FROM compound_definition WHERE compound_key = '${compoundKey}'`));
  if (!def) return res.status(404).json({ error: 'Compound definition not found' });

  const avail = availableCompounds(uid);
  if (!avail.find(a => a.compound_key === compoundKey)) {
    return res.status(400).json({ error: 'Not eligible to craft this compound. Master both component nodes first.' });
  }

  const nodeRow = parseRow(db.exec(`SELECT id FROM node WHERE key = '${compoundKey}' AND is_compound = 1`));
  if (!nodeRow) return res.status(500).json({ error: 'Materialized compound node not found in DB' });

  const nodeId = nodeRow.id;
  db.run('INSERT INTO compound_node (user_id, compound_definition_id, node_id) VALUES (?, ?, ?)',
    [uid, def.id, nodeId]);
  saveDb();

  res.status(201).json({ success: true, nodeId, name: def.name, compoundKey });
});

// ─── Boards ──────────────────────────────────────────────

app.post('/api/boards', (req, res) => {
  const db = getDb();
  const result = db.exec(`
    INSERT INTO board (created_at) VALUES (datetime('now'));
    SELECT last_insert_rowid() as id;
  `);
  saveDb();
  if (!result.length || !result[result.length - 1]?.values?.length) {
    return res.status(500).json({ error: 'Failed to create board' });
  }
  const id = result[result.length - 1].values[0][0];
  res.status(201).json({ id, created_at: new Date().toISOString() });
});

app.get('/api/boards/:id', (req, res) => {
  const db = getDb();
  const bid = req.params.id;
  const board = parseRow(db.exec(`SELECT * FROM board WHERE id = ${bid}`));
  if (!board) return res.status(404).json({ error: 'Board not found' });

  board.nodes = parseRows(db.exec(`
    SELECT bn.*, n.key as node_key, n.name as node_name, n.layer, n.capacity, n.signal_rules_json
    FROM board_node bn JOIN node n ON bn.node_id = n.id WHERE bn.board_id = ${bid}
  `)).map(n => ({ ...n, signal_rules_json: JSON.parse(n.signal_rules_json) }));

  board.edges = parseRows(db.exec(`SELECT * FROM board_edge WHERE board_id = ${bid}`));
  res.json(board);
});

app.put('/api/boards/:id', (req, res) => {
  const db = getDb();
  const bid = req.params.id;
  const { nodes, edges } = req.body;

  db.run(`DELETE FROM board_edge WHERE board_id = ${bid}`);
  db.run(`DELETE FROM board_node WHERE board_id = ${bid}`);

  if (nodes) {
    for (const n of nodes) {
      db.run('INSERT INTO board_node (board_id, node_id, x, y, state) VALUES (?, ?, ?, ?, ?)',
        [bid, n.node_id, n.x || 0, n.y || 0, n.state || 'dormant']);
    }
  }
  if (edges) {
    // Get the board_node IDs in insertion order so we can map edge indices
    const bnRows = parseRows(db.exec(
      `SELECT id FROM board_node WHERE board_id = ${bid} ORDER BY id`
    ));
    for (const e of edges) {
      const fromId = bnRows[e.from_index]?.id;
      const toId = bnRows[e.to_index]?.id;
      if (fromId == null || toId == null) continue;
      db.run('INSERT INTO board_edge (board_id, from_node, to_node, weight, direction) VALUES (?, ?, ?, ?, ?)',
        [bid, fromId, toId, e.weight || 1.0, e.direction || 'forward']);
    }
  }
  saveDb();
  res.json({ success: true });
});

app.delete('/api/boards/:id', (req, res) => {
  getDb().run(`DELETE FROM board WHERE id = ${req.params.id}`);
  saveDb();
  res.json({ success: true });
});

// ─── Decks ────────────────────────────────────────────────

app.get('/api/decks', (req, res) => {
  const db = getDb();
  const uid = localUserId();
  const decks = parseRows(db.exec(`SELECT * FROM deck WHERE user_id = ${uid} ORDER BY created_at DESC`));
  res.json(decks);
});

app.post('/api/decks', (req, res) => {
  const db = getDb();
  const uid = localUserId();
  const { name, nodes, edges, forkedFrom } = req.body;

  db.run('INSERT INTO deck (user_id, name, forked_from, created_at) VALUES (?, ?, ?, datetime(\'now\'))',
    [uid, name || 'Untitled Deck', forkedFrom || null]);
  const deckId = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];

  if (nodes) {
    for (const n of nodes) {
      db.run('INSERT INTO deck_node (deck_id, node_id, x, y, state) VALUES (?, ?, ?, ?, ?)',
        [deckId, n.node_id, n.x || 0, n.y || 0, n.state || 'dormant']);
    }
  }
  if (edges) {
    for (const e of edges) {
      db.run('INSERT INTO deck_edge (deck_id, from_node, to_node, weight, direction) VALUES (?, ?, ?, ?, ?)',
        [deckId, e.from_node, e.to_node, e.weight || 1.0, e.direction || 'forward']);
    }
  }

  db.run(`UPDATE deck SET node_budget = ${(nodes || []).length + 3} WHERE id = ${deckId}`);
  saveDb();
  res.status(201).json(parseRow(db.exec(`SELECT * FROM deck WHERE id = ${deckId}`)));
});

app.get('/api/decks/:id', (req, res) => {
  const db = getDb();
  const deck = parseRow(db.exec(`SELECT * FROM deck WHERE id = ${req.params.id}`));
  if (!deck) return res.status(404).json({ error: 'Deck not found' });

  deck.nodes = parseRows(db.exec(`
    SELECT dn.*, n.key as node_key, n.name as node_name, n.layer, n.capacity, n.signal_rules_json
    FROM deck_node dn JOIN node n ON dn.node_id = n.id WHERE dn.deck_id = ${req.params.id}
  `)).map(n => ({ ...n, signal_rules_json: JSON.parse(n.signal_rules_json) }));

  deck.edges = parseRows(db.exec(`SELECT * FROM deck_edge WHERE deck_id = ${req.params.id}`));
  res.json(deck);
});

app.delete('/api/decks/:id', (req, res) => {
  getDb().run(`DELETE FROM deck WHERE id = ${req.params.id}`);
  saveDb();
  res.json({ success: true });
});

// ─── Player Node upsert (dev/test) ─────────────────────

app.post('/api/player-nodes/upsert', (req, res) => {
  const db = getDb();
  const uid = localUserId();
  const { nodeId, mastery } = req.body;
  if (!nodeId) return res.status(400).json({ error: 'nodeId required' });
  const existing = parseRow(db.exec(
    `SELECT * FROM player_node WHERE user_id = ${uid} AND node_id = ${nodeId}`
  ));
  const now = new Date().toISOString().replace('T', ' ').split('.')[0];
  if (existing) {
    db.run(`UPDATE player_node SET mastery_level = MIN(1, ${mastery || 0.5}), last_used_at = '${now}' WHERE id = ${existing.id}`);
  } else {
    db.run(`INSERT INTO player_node (user_id, node_id, mastery_level, strength, last_used_at) VALUES (${uid}, ${nodeId}, ${mastery || 0.5}, 1.0, '${now}')`);
  }
  saveDb();
  res.json({ success: true });
});

// ─── Profile ────────────────────────────────────────────

const DIFFICULTY_MULTS = { isolation: 1, connection: 1.5, application: 2, precision: 3 };
const XP_PER_LEVEL = 200;

function computeLevel(xp) {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

function getProfile() {
  const db = getDb();
  const uid = localUserId();
  const u = parseRow(db.exec(`SELECT * FROM user_account WHERE id = ${uid}`));
  if (!u) return null;
  return {
    level: u.level, xp: u.xp, calibration_score: u.calibration_score,
    current_streak: u.current_streak, highest_streak: u.highest_streak,
    next_level_xp: u.level * XP_PER_LEVEL, resources: u.resources || 3,
    permadeath_enabled: u.permadeath_enabled || 0,
    permadeath_multiplier: u.permadeath_multiplier || 5,
  };
}

app.get('/api/profile', (req, res) => {
  res.json(getProfile());
});

// ─── Permadeath toggle ──────────────────────────────────

app.post('/api/profile/permadeath', (req, res) => {
  const db = getDb();
  const uid = localUserId();
  const { enabled } = req.body;
  db.run(`UPDATE user_account SET permadeath_enabled = ${enabled ? 1 : 0} WHERE id = ${uid}`);
  saveDb();
  res.json({ success: true, permadeath_enabled: !!enabled });
});

// ─── Emergent Difficulty — Next Situation ──────────────

app.get('/api/situations/next', (req, res) => {
  const uid = localUserId();
  const s = selectNextSituation(uid);
  if (!s) return res.json(null);
  s.body_json = JSON.parse(s.body_json);
  s.correct_resolution_json = JSON.parse(s.correct_resolution_json);
  if (s.reveal_schedule_json) s.reveal_schedule_json = JSON.parse(s.reveal_schedule_json);
  res.json(s);
});

// ─── Random Event Roller ─────────────────────────────────

function rollRandomEvent(db) {
  const events = parseRows(db.exec('SELECT * FROM random_event'));
  if (events.length === 0) return null;
  const totalWeight = events.reduce((s, e) => s + e.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const ev of events) {
    roll -= ev.weight;
    if (roll <= 0) {
      return { key: ev.key, name: ev.name, description: ev.description, effect: JSON.parse(ev.effect_json) };
    }
  }
  return null;
}

// ─── Mutation System ──────────────────────────────────────

const RULE_KEYS = ['amplify', 'dampen', 'gate', 'invert', 'absorb', 'cascade', 'redirect', 'stabilize'];

function applyMutation(nodes) {
  if (nodes.length === 0) return { nodes, mutation: null };
  const idx = Math.floor(Math.random() * nodes.length);
  const node = { ...nodes[idx] };
  const rules = typeof node.signal_rules_json === 'object' ? { ...node.signal_rules_json } : safeParse(node.signal_rules_json, {});
  const originalRule = rules.onReceive || 'amplify';
  const available = RULE_KEYS.filter(r => r !== originalRule);
  const mutatedRule = available[Math.floor(Math.random() * available.length)];
  rules.onReceive = mutatedRule;
  node.signal_rules_json = JSON.stringify(rules);
  const mutated = [...nodes];
  mutated[idx] = node;
  return {
    nodes: mutated,
    mutation: { nodeKey: node.node_key, originalRule, mutatedRule, nodeIndex: idx }
  };
}

// ─── Fog of War ──────────────────────────────────────────

function checkFogPenalty(nodes, revealSchedule) {
  if (!revealSchedule || !revealSchedule.fog) return 0;
  const playerKeys = nodes.map(n => n.node_key);
  if (!playerKeys.includes('sabr')) {
    // Board resolves prematurely — penalize accuracy by 0.3
    return 0.3;
  }
  return 0;
}

// ─── Revenge Round Tracking ──────────────────────────────

function analyzeWeakAreas(uid) {
  const db = getDb();
  const recent = parseRows(db.exec(
    `SELECT accuracy, resolution_trace_json FROM attempt WHERE board_id IN (SELECT id FROM board WHERE id IN (SELECT board_id FROM attempt)) ORDER BY created_at DESC LIMIT 10`
  ));
  // Simplified: return a list of concepts with low accuracy
  const concepts = {};
  for (const a of recent) {
    if (a.accuracy >= 0.7) continue; // skip good attempts
    // Extract used node keys from trace
    try {
      const trace = JSON.parse(a.resolution_trace_json || '[]');
      for (const step of trace) {
        if (step.nodeKey && step.type !== 'final') {
          if (!concepts[step.nodeKey]) concepts[step.nodeKey] = { attempts: 0, fails: 0 };
          concepts[step.nodeKey].attempts++;
          if (a.accuracy < 0.7) concepts[step.nodeKey].fails++;
        }
      }
    } catch (_) {}
  }
  // Return concepts with >50% fail rate
  return Object.entries(concepts)
    .filter(([_, v]) => v.attempts >= 2 && v.fails / v.attempts > 0.5)
    .map(([k]) => k);
}

// ─── Permadeath ──────────────────────────────────────────

function resetPlayerProgress(uid) {
  const db = getDb();
  db.run(`DELETE FROM player_node WHERE user_id = ${uid}`);
  db.run(`UPDATE user_account SET xp = 0, level = 1, current_streak = 0, highest_streak = 0, calibration_score = 0, calibration_count = 0, resources = 3 WHERE id = ${uid}`);
  saveDb();
}

// ─── Emergent Difficulty Engine ─────────────────────────

function selectNextSituation(uid, preferredBiome) {
  const db = getDb();
  const weakAreas = analyzeWeakAreas(uid);
  const all = parseRows(db.exec('SELECT * FROM situation'));
  // Determine least-practiced biome
  const biomeCounts = { theological: 0, psychological: 0, philosophical: 0 };
  const attempts = parseRows(db.exec(`SELECT situation_id FROM attempt`));
  for (const a of attempts) {
    const s = parseRow(db.exec(`SELECT biome FROM situation WHERE id = ${a.situation_id}`));
    if (s && biomeCounts[s.biome] !== undefined) biomeCounts[s.biome]++;
  }
  const leastBiome = Object.entries(biomeCounts).sort((a, b) => a[1] - b[1])[0][0];

  const scored = all.map(s => {
    let score = 0;
    try {
      const correct = JSON.parse(s.correct_resolution_json);
      for (const area of weakAreas) {
        if ((correct.requiredNodes || []).includes(area)) score += 3;
      }
    } catch (_) {}
    // Push toward least-practiced biome
    if (s.biome === leastBiome) score += 2;
    if (preferredBiome && s.biome === preferredBiome) score += 1;
    if (s.is_cross_biome) score += 1; // cross-biome bonus for variety
    return { ...s, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0];
}

// ─── Resolutions + Scoring + Mastery + XP ─────────────

app.post('/api/boards/:id/resolve', (req, res) => {
  const db = getDb();
  const bid = req.params.id;
  const { nodes, edges, situationId, signalInput, deckId, confidenceBet, refuseToAnswer } = req.body;

  if (!nodes || !edges) {
    return res.status(400).json({ error: 'nodes and edges required' });
  }

  // ── Node Mutation (30% chance) ────────────────────────
  const mutResult = Math.random() < 0.3 ? applyMutation(nodes) : { nodes, mutation: null };
  const mutNodes = mutResult.nodes;

  // Determine the biome for this resolution (from situation or default)
  let sitBiome = 'psychological';
  if (situationId) {
    const sRow = db.exec(`SELECT biome FROM situation WHERE id = ${situationId}`);
    if (sRow.length) sitBiome = sRow[0].values[0][0] || 'psychological';
  }

  const result = resolveBoard({
    nodes: mutNodes, edges,
    situation: { id: situationId },
    signalInput: signalInput || { entryNodes: [], strength: 3 },
    biome: sitBiome
  });

  const traceStr = JSON.stringify(result.trace);
  const safeId = situationId || 'NULL';

  db.run(`INSERT INTO resolution (board_id, situation_id, outcome, trace_json) VALUES (${bid}, ${safeId}, ?, ?)`,
    [result.outcome, traceStr]);
  const rid = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];

  let scoring = null;
  let profile = null;
  let isTrapResolved = false;
  let personaModePenalty = 0;
  let mimicErrorDetected = null;
  let plotTwist = null;
  let randomEvent = null;
  let fogPenalty = 0;
  let mutationRecorded = mutResult.mutation;
  let isRevengeRound = false;
  let permadeathTriggered = false;

  if (situationId) {
    const sitResult = db.exec(`SELECT * FROM situation WHERE id = ${situationId}`);
    if (sitResult.length) {
      const sit = parseRow(sitResult);
      const correctResolution = sit.correct_resolution_json;
      const difficultyTier = sit.difficulty_tier;
      const isTrap = sit.is_trap;
      const personaMode = sit.persona_mode;
      const mimicErrorJson = sit.mimic_error_json;
      const revealSchedule = sit.reveal_schedule_json ? JSON.parse(sit.reveal_schedule_json) : null;

      // ── Fog of War penalty (before normal scoring) ──────
      fogPenalty = checkFogPenalty(nodes, revealSchedule);

      // ── Trap handling ──────────────────────────────────
      if (isTrap) {
        if (refuseToAnswer && nodes.length === 0) {
          isTrapResolved = true;
          scoring = {
            accuracy: 1, efficiency: 1, composite_score: 100,
            breakdown: { node: { score: 100, weight: 0.4, matched: 0, total: 0 }, edge: { score: 100, weight: 0.4, matched: 0, total: 0 }, outcome: { score: 100, weight: 0.2 } },
            verdict: 'correct', requiredNodes: [], requiredEdges: [], expectedOutcome: 'stable', nodesUsed: 0, nodeBudget: 3,
          };
        } else {
          scoring = {
            accuracy: 0, efficiency: 0, composite_score: 0,
            breakdown: { node: { score: 0, weight: 0.4, matched: 0, total: 0 }, edge: { score: 0, weight: 0.4, matched: 0, total: 0 }, outcome: { score: 0, weight: 0.2 } },
            verdict: 'incorrect', requiredNodes: [], requiredEdges: [], expectedOutcome: 'stable', nodesUsed: nodes.length, nodeBudget: 3,
          };
        }
      } else {
        // ── Normal scoring ──────────────────────────────
        scoring = scoreAttempt({
          playerNodes: nodes, playerEdges: edges,
          trace: result.trace, outcome: result.outcome,
          correctResolution,
          nodeBudget: (nodes || []).length + 3,
        });

        // ── Persona Mode penalty ──────────────────────────
        if (personaMode) {
          const playerKeys = nodes.map(n => n.node_key);
          const egoNodes = ['persona', 'ego-driven-self-awareness', 'guilt-chain'];
          const egoUsed = egoNodes.filter(k => playerKeys.includes(k)).length;
          if (egoUsed > 0) {
            personaModePenalty = Math.min(0.5, egoUsed * 0.2);
            scoring.accuracy = Math.max(0, scoring.accuracy - personaModePenalty);
            scoring.composite_score = Math.round(scoring.accuracy * 100 * (0.7 + 0.3 * scoring.efficiency) * 10) / 10;
            if (scoring.accuracy < 0.4) scoring.verdict = 'incorrect';
            else if (scoring.accuracy < 0.7) scoring.verdict = 'partial';
          }
        }

        // ── Mimic Question detection ──────────────────────
        if (mimicErrorJson) {
          const mimic = JSON.parse(mimicErrorJson);
          const playerKeys = nodes.map(n => n.node_key);
          if (playerKeys.includes(mimic.misusedConcept)) {
            mimicErrorDetected = `Used "${mimic.misusedConcept}" instead of "${mimic.correctConcept}"`;
            scoring.accuracy = Math.max(0, scoring.accuracy - 0.3);
            scoring.composite_score = Math.round(scoring.accuracy * 100 * (0.7 + 0.3 * scoring.efficiency) * 10) / 10;
            if (scoring.accuracy < 0.4) scoring.verdict = 'incorrect';
            else if (scoring.accuracy < 0.7) scoring.verdict = 'partial';
          }
        }
      }

      // ── Fog of War penalty ───────────────────────────────
      if (fogPenalty > 0 && !isTrap) {
        scoring.accuracy = Math.max(0, scoring.accuracy - fogPenalty);
        scoring.composite_score = Math.round(scoring.accuracy * 100 * (0.7 + 0.3 * scoring.efficiency) * 10) / 10;
        if (scoring.accuracy < 0.4) scoring.verdict = 'incorrect';
        else if (scoring.accuracy < 0.7) scoring.verdict = 'partial';
      }

      // ── Plot Twist ──────────────────────────────────────
      if (revealSchedule && revealSchedule.twist) {
        plotTwist = revealSchedule.twist;
      }

      const uid = localUserId();
      const user = parseRow(db.exec(`SELECT * FROM user_account WHERE id = ${uid}`));
      const now = new Date().toISOString().replace('T', ' ').split('.')[0];

      // ── XP ───────────────────────────────────────────
      const diffMult = DIFFICULTY_MULTS[difficultyTier] || 1;
      const streakMult = Math.min(3, 1 + (user.current_streak || 0) * 0.1);
      let xpEarned = 5;
      let isCorrect = false;
      if (scoring.verdict === 'correct') { xpEarned = Math.round(100 * diffMult * streakMult); isCorrect = true; }
      else if (scoring.verdict === 'partial') { xpEarned = Math.round(30 * diffMult * streakMult); isCorrect = true; }

      // ── Revenge Round ───────────────────────────────────
      const weakAreas = analyzeWeakAreas(uid);
      if (weakAreas.length > 0) {
        try {
          const correct = JSON.parse(correctResolution);
          const hitsWeak = (correct.requiredNodes || []).some(n => weakAreas.includes(n));
          if (hitsWeak) isRevengeRound = true;
        } catch (_) {}
      }

      // ── Random Event ──────────────────────────────────
      randomEvent = rollRandomEvent(db);
      const eventsArr = [];
      if (randomEvent) {
        const effect = randomEvent.effect;
        eventsArr.push(randomEvent);
        if (effect.type === 'xp_mult') {
          xpEarned = Math.round(xpEarned * effect.value);
        } else if (effect.type === 'resources') {
          db.run(`UPDATE user_account SET resources = MAX(0, resources + ${effect.value}) WHERE id = ${uid}`);
        }
      }

      // ── Streak ───────────────────────────────────────
      let newStreak = isCorrect ? (user.current_streak || 0) + 1 : 0;
      let newHighest = Math.max(newStreak, user.highest_streak || 0);

      // ── Calibration ──────────────────────────────────
      const bet = Math.min(1, Math.max(0, confidenceBet || 0));
      const betError = Math.abs(bet - scoring.accuracy);
      const calCount = (user.calibration_count || 0);
      const newCalScore = calCount > 0
        ? ((user.calibration_score || 0) * calCount + (1 - betError)) / (calCount + 1)
        : (1 - betError);

      // ── Permadeath ──────────────────────────────────────
      const permadeathEnabled = user.permadeath_enabled || 0;
      const permadeathMult = user.permadeath_multiplier || 5;
      const permadeathRunId = permadeathEnabled ? (Date.now()) : null;
      if (permadeathEnabled && scoring.verdict === 'incorrect' && !isTrap) {
        // Reset all progress
        resetPlayerProgress(uid);
        permadeathTriggered = true;
        // Override XP earned to 0 — permadeath resets everything
        xpEarned = 0;
      } else if (permadeathEnabled && isCorrect) {
        // Huge XP multiplier for permadeath mode
        xpEarned = Math.round(xpEarned * permadeathMult);
      }

      // ── New XP / Level ───────────────────────────────
      const newXp = (user.xp || 0) + xpEarned;
      const newLevel = computeLevel(newXp);

      db.run(
        `UPDATE user_account SET xp = ${newXp}, level = ${newLevel}, calibration_score = ${newCalScore}, calibration_count = ${calCount + 1}, current_streak = ${newStreak}, highest_streak = ${newHighest} WHERE id = ${uid}`
      );

      const safeDeck = deckId || 'NULL';
      const safeBet = confidenceBet || 0;
      const eventsStr = JSON.stringify(eventsArr);
      const mutationSeedStr = mutationRecorded ? JSON.stringify(mutationRecorded) : null;
      const revFlag = isRevengeRound ? 1 : 0;
      db.run(
        `INSERT INTO attempt (board_id, situation_id, deck_id, confidence_bet, accuracy, efficiency, composite_score, xp_earned, resolution_trace_json, events_json, mutation_seed, was_revenge, permadeath_run_id, fog_penalty)
         VALUES (${bid}, ${situationId}, ${safeDeck}, ${safeBet}, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [scoring.accuracy, scoring.efficiency, scoring.composite_score, xpEarned, traceStr, eventsStr, mutationSeedStr, revFlag, permadeathRunId, fogPenalty]
      );
      const attemptId = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];

      // Award mastery + strengthen used nodes
      const usedNodeIds = new Set(nodes.map(n => n.node_id));
      if (isCorrect) {
        for (const n of nodes) {
          const existing = parseRow(db.exec(
            `SELECT * FROM player_node WHERE user_id = ${uid} AND node_id = ${n.node_id}`
          ));
          if (existing) {
            const inc = scoring.verdict === 'correct' ? 0.2 : 0.1;
            db.run(
              `UPDATE player_node SET mastery_level = MIN(1, mastery_level + ${inc}), strength = MIN(1, strength + 0.05), last_used_at = '${now}' WHERE id = ${existing.id}`
            );
          } else {
            db.run(
              `INSERT INTO player_node (user_id, node_id, mastery_level, strength, last_used_at) VALUES (${uid}, ${n.node_id}, 0.1, 1.0, '${now}')`
            );
          }
        }
      }

      // ── Decay: weaken unused nodes ─────────────────────
      const allPlayerNodes = parseRows(db.exec(
        `SELECT * FROM player_node WHERE user_id = ${uid}`
      ));
      for (const pn of allPlayerNodes) {
        if (!usedNodeIds.has(pn.node_id)) {
          const daysSinceUse = (Date.now() - new Date(pn.last_used_at).getTime()) / 86400000;
          if (daysSinceUse > 1) {
            const decay = Math.min(0.15, daysSinceUse * 0.03);
            db.run(
              `UPDATE player_node SET strength = MAX(0.1, strength - ${decay}) WHERE id = ${pn.id}`
            );
          }
        }
      }

      // ── Resources ──────────────────────────────────────
      let resourceReward = 0;
      if (scoring.verdict === 'correct') resourceReward = 2;
      else if (scoring.verdict === 'partial') resourceReward = 1;
      if (resourceReward > 0) {
        db.run(`UPDATE user_account SET resources = resources + ${resourceReward} WHERE id = ${uid}`);
      }

      // ── Achievements ───────────────────────────────────
      const newAchievements = checkAchievements(uid, scoring, user, newStreak);

      profile = {
        xp: newXp, level: newLevel, xp_earned: xpEarned,
        streak: newStreak, highest_streak: newHighest,
        calibration_score: Math.round(newCalScore * 1000) / 1000,
        next_level_xp: newLevel * XP_PER_LEVEL,
        resources: (user.resources || 3) + (randomEvent?.effect?.type === 'resources' ? randomEvent.effect.value : 0) + resourceReward,
        attempt_id: attemptId,
        new_achievements: newAchievements,
        is_trap_resolved: isTrapResolved,
        persona_mode_penalty: personaModePenalty,
        mimic_error_detected: mimicErrorDetected,
        plot_twist: plotTwist,
        random_event: randomEvent,
        fog_penalty: fogPenalty,
        mutation_detected: mutationRecorded ? `${mutationRecorded.nodeKey} → ${mutationRecorded.mutatedRule}` : null,
        is_revenge_round: isRevengeRound,
        permadeath_triggered: permadeathTriggered,
      };
    }
  }

  saveDb();
  res.json({ id: rid, ...result, scoring, profile });
});

app.get('/api/resolutions/:id', (req, res) => {
  const r = parseRow(getDb().exec(`SELECT * FROM resolution WHERE id = ${req.params.id}`));
  if (!r) return res.status(404).json({ error: 'Resolution not found' });
  r.trace_json = JSON.parse(r.trace_json);
  res.json(r);
});

// ─── Situations ──────────────────────────────────────────

app.get('/api/situations', (req, res) => {
  const biome = req.query.biome;
  let sql = 'SELECT * FROM situation';
  const params = [];
  if (biome && ['theological', 'psychological', 'philosophical'].includes(biome)) {
    sql += ` WHERE biome = '${biome}'`;
  }
  sql += ' ORDER BY id';
  const rows = parseRows(getDb().exec(sql));
  res.json(rows.map(s => ({
    ...s,
    body_json: JSON.parse(s.body_json),
    correct_resolution_json: JSON.parse(s.correct_resolution_json),
    is_cross_biome: s.is_cross_biome || 0
  })));
});

app.get('/api/situations/:id', (req, res) => {
  const s = parseRow(getDb().exec(`SELECT * FROM situation WHERE id = ${req.params.id}`));
  if (!s) return res.status(404).json({ error: 'Situation not found' });
  s.body_json = JSON.parse(s.body_json);
  s.correct_resolution_json = JSON.parse(s.correct_resolution_json);
  res.json(s);
});

// ─── AI Generation ──────────────────────────────────────────

const NODE_KEYS = [
  'qadr', 'al-asma', 'fitra', 'persona', 'core-wound',
  'disruption', 'isolation', 'reorientation', 'growth', 'self-actualization',
  'guilt-chain', 'ego-driven-self-awareness', 'humility', 'ikhlas', 'reorientation-question',
  'shahwa', 'mahabba', 'fawahish', 'ithm', 'baghya', 'shirk', 'qawl-bila-ilm',
  'sabr', 'imagination-redirected', 'naseeha-readiness'
];

app.post('/api/situations/test-key', async (req, res) => {
  const apiKey = req.headers['x-openai-key'] || process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(400).json({ success: false, error: 'No API key provided.' });
  try {
    const openai = new OpenAI({ apiKey });
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: 'Say exactly one word: ok' }],
      max_tokens: 10,
    });
    const text = completion.choices[0]?.message?.content || '';
    res.json({ success: true, response: text });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message || 'OpenAI request failed' });
  }
});

app.post('/api/situations/generate', async (req, res) => {
  const apiKey = req.headers['x-openai-key'] || process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(400).json({ error: 'OpenAI API key required. Set it in Settings (⚙️ icon in header) or as OPENAI_API_KEY environment variable.' });

  const { topic, biome, difficulty_tier } = req.body;

  try {
    const openai = new OpenAI({ apiKey });
    const prompt = `You are a designer of ethical learning scenarios for a framework-mastery game called Muhasib.

Generate a single situation for the game. The game uses framework nodes: ${NODE_KEYS.join(', ')}.
Each node has a biome (theological, psychological, philosophical) and a layer (foundation, compass, structure, cycle, mechanism, desire, prohibition, insight).

Return ONLY valid JSON with this exact structure:
{
  "title": "short evocative title",
  "biome": "${biome || 'psychological'}",
  "difficulty_tier": "${difficulty_tier || 'isolation'}",
  "body_json": {
    "prompt": "2-3 sentence scenario description",
    "question": "the question asking the player to deploy nodes",
    "scenarioType": "concept-recognition or scenario-analysis",
    "hint": "subtle hint without giving away the answer",
    "signalInput": { "entryNodes": ["node_key"], "strength": 1 }
  },
  "correct_resolution_json": {
    "requiredNodes": ["node_key_1", "node_key_2"],
    "requiredEdges": [{ "from": "node_key_1", "to": "node_key_2" }],
    "expectedOutcome": "stable",
    "description": "why this resolution is correct"
  }
}

Rules:
- Use only real node keys from the list above
- requiredEdges should connect nodes that logically interact in the framework
- The scenario must be psychologically or ethically realistic
- Entry nodes must be in requiredNodes
- Difficulty tier: isolation (simple), connection (medium), application (hard), precision (expert)
${topic ? `- Topic/theme: ${topic}` : '- Choose any realistic human scenario'}
- Keep prompts concise and impactful`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
      max_tokens: 1000,
    });

    const text = completion.choices[0]?.message?.content || '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return res.status(500).json({ error: 'Failed to parse GPT response' });

    const parsed = JSON.parse(jsonMatch[0]);
    const body = parsed.body_json || parsed.body;
    const correct = parsed.correct_resolution_json || parsed.correct_resolution;
    const sitBiome = parsed.biome || biome || 'psychological';
    const sitTier = parsed.difficulty_tier || difficulty_tier || 'isolation';

    if (!body || !correct || !parsed.title) {
      return res.status(500).json({ error: 'GPT response missing required fields' });
    }

    const db = getDb();
    db.exec(
      `INSERT INTO situation (title, biome, difficulty_tier, body_json, correct_resolution_json)
       VALUES ('${parsed.title.replace(/'/g, "''")}', '${sitBiome.replace(/'/g, "''")}', '${sitTier.replace(/'/g, "''")}', '${JSON.stringify(body).replace(/'/g, "''")}', '${JSON.stringify(correct).replace(/'/g, "''")}')`
    );
    const sitResult = db.exec('SELECT MAX(id) as id FROM situation');
    const sitId = sitResult[0]?.values[0]?.[0];
    saveDb();

    res.status(201).json({
      id: sitId,
      title: parsed.title,
      biome: sitBiome,
      difficulty_tier: sitTier,
      body_json: body,
      correct_resolution_json: correct,
      generated: true,
    });
  } catch (err) {
    console.error('AI generation error:', err);
    res.status(500).json({ error: 'AI generation failed: ' + (err.message || 'unknown error') });
  }
});

// ─── Attempts ─────────────────────────────────────────

app.get('/api/attempts', (req, res) => {
  const rows = parseRows(getDb().exec('SELECT * FROM attempt ORDER BY created_at DESC LIMIT 20'));
  res.json(rows);
});

// ─── Achievement Checker ─────────────────────────────────

function checkAchievements(uid, scoring, user, newStreak) {
  const db = getDb();
  const unlocked = parseRows(db.exec(
    `SELECT a.key FROM user_achievement ua JOIN achievement a ON ua.achievement_id = a.id WHERE ua.user_id = ${uid}`
  ));
  const unlockedSet = new Set(unlocked.map(u => u.key));

  const allAch = parseRows(db.exec(`SELECT * FROM achievement`));
  const now = new Date().toISOString().replace('T', ' ').split('.')[0];
  const newAchievements = [];

  for (const ach of allAch) {
    if (unlockedSet.has(ach.key)) continue;
    const criteria = JSON.parse(ach.criteria_json);
    let earned = false;

    if (criteria.type === 'correctCount') {
      const cc = db.exec(`SELECT COUNT(*) as c FROM attempt WHERE accuracy >= 0.7`);
      const correctCount = cc.length ? cc[0].values[0][0] : 0;
      if (correctCount >= criteria.threshold) earned = true;
    } else if (criteria.type === 'streak') {
      if (newStreak >= criteria.threshold) earned = true;
    } else if (criteria.type === 'craftCount') {
      const cc = db.exec(`SELECT COUNT(*) as c FROM compound_node WHERE user_id = ${uid}`);
      const craftCount = cc.length ? cc[0].values[0][0] : 0;
      if (craftCount >= criteria.threshold) earned = true;
    } else if (criteria.type === 'calibrationScore') {
      const u = parseRow(db.exec(`SELECT * FROM user_account WHERE id = ${uid}`));
      if (u && u.calibration_count >= (criteria.minCount || 1) && u.calibration_score >= criteria.threshold) earned = true;
    } else if (criteria.type === 'partialCount') {
      const pc = db.exec(`SELECT COUNT(*) as c FROM attempt WHERE accuracy >= 0.4 AND accuracy < 0.7`);
      const partialCount = pc.length ? pc[0].values[0][0] : 0;
      if (partialCount >= criteria.threshold) earned = true;
    } else if (criteria.type === 'decayRecovery') {
      // Check if any player_node had strength <= 0.15 at some point and is now > 0.5
      const dc = db.exec(`SELECT COUNT(*) as c FROM player_node WHERE user_id = ${uid} AND strength > 0.5`);
      // Simplified: just check if any node has been recovered (we track a recovered flag)
      // For now, always false — a future mechanism will set this
      earned = false;
    } else if (criteria.type === 'journalCount') {
      const jc = db.exec(`SELECT COUNT(*) as c FROM journal_entry WHERE user_id = ${uid}`);
      const journalCount = jc.length ? jc[0].values[0][0] : 0;
      if (journalCount >= criteria.threshold) earned = true;
    }

    if (earned) {
      db.run(`INSERT INTO user_achievement (user_id, achievement_id, unlocked_at) VALUES (${uid}, ${ach.id}, '${now}')`);
      newAchievements.push({ key: ach.key, name: ach.name, description: ach.description, hidden: ach.hidden });
    }
  }

  saveDb();
  return newAchievements;
}

// ─── Journal ──────────────────────────────────────────────

app.post('/api/journal', (req, res) => {
  const db = getDb();
  const uid = localUserId();
  const { attemptId, text } = req.body;
  if (!attemptId || !text) return res.status(400).json({ error: 'attemptId and text required' });

  // Compute quality score: longer, more specific reflections score higher
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const qualityScore = Math.min(1, Math.round((wordCount / 20) * 100) / 100);

  db.run(
    `INSERT INTO journal_entry (attempt_id, user_id, text, quality_score) VALUES (?, ?, ?, ?)`,
    [attemptId, uid, text, qualityScore]
  );
  saveDb();
  const jid = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];
  res.status(201).json({ id: jid, quality_score: qualityScore });
});

app.get('/api/journal', (req, res) => {
  const uid = localUserId();
  const rows = parseRows(getDb().exec(
    `SELECT * FROM journal_entry WHERE user_id = ${uid} ORDER BY created_at DESC LIMIT 20`
  ));
  res.json(rows);
});

// ─── Achievements ─────────────────────────────────────────

app.get('/api/achievements', (req, res) => {
  const uid = localUserId();
  const rows = parseRows(getDb().exec(`
    SELECT a.*, ua.unlocked_at
    FROM user_achievement ua
    JOIN achievement a ON ua.achievement_id = a.id
    WHERE ua.user_id = ${uid}
    ORDER BY ua.unlocked_at DESC
  `));
  res.json(rows);
});

// ─── Hints ────────────────────────────────────────────────

app.post('/api/hints/:situationId', (req, res) => {
  const db = getDb();
  const uid = localUserId();
  const sitId = req.params.situationId;

  const user = parseRow(db.exec(`SELECT * FROM user_account WHERE id = ${uid}`));
  if (!user || (user.resources || 0) < 1) {
    return res.status(400).json({ error: 'Not enough resources. Solve situations to earn more.', hint: null });
  }

  const sit = parseRow(db.exec(`SELECT * FROM situation WHERE id = ${sitId}`));
  if (!sit) return res.status(404).json({ error: 'Situation not found' });

  const body = JSON.parse(sit.body_json);
  const hint = body.hint || 'No hint available for this situation.';

  db.run(`UPDATE user_account SET resources = resources - 1 WHERE id = ${uid}`);
  saveDb();

  res.json({ hint, remaining: (user.resources || 3) - 1 });
});

// ─── Building Mode — Structural Soundness ─────────────────

app.post('/api/boards/:id/check-structure', (req, res) => {
  const db = getDb();
  const { nodes, edges } = req.body;
  if (!nodes || !edges) return res.status(400).json({ error: 'nodes and edges required' });

  const issues = [];

  // Rule 1: Must have at least 2 nodes
  if (nodes.length < 2) issues.push('Diagram must contain at least 2 nodes.');

  // Rule 2: Must have at least 1 edge
  if (edges.length < 1) issues.push('At least one connection (edge) is required.');

  // Rule 3: No disconnected islands (all nodes must be reachable)
  if (nodes.length >= 2 && edges.length >= 1) {
    const nodeIds = new Set(nodes.map((n, i) => i));
    const adj = {};
    for (let i = 0; i < nodes.length; i++) adj[i] = [];
    for (const e of edges) {
      const fi = nodes.findIndex((n, i) => i === e.from_index || (e.from_node != null && n.node_id === e.from_node));
      const ti = nodes.findIndex((n, i) => i === e.to_index || (e.to_node != null && n.node_id === e.to_node));
      if (fi >= 0 && ti >= 0) { adj[fi].push(ti); adj[ti].push(fi); }
    }
    const visited = new Set();
    const stack = [0];
    while (stack.length) {
      const v = stack.pop();
      if (visited.has(v)) continue;
      visited.add(v);
      for (const nb of adj[v] || []) stack.push(nb);
    }
    // Check isolated from all other nodes
    for (let i = 0; i < nodes.length; i++) {
      if (!visited.has(i)) {
        issues.push(`Node "${nodes[i].node_key || i}" is disconnected from the main structure.`);
        break;
      }
    }
  }

  // Rule 4: No more than 10 nodes
  if (nodes.length > 10) issues.push('Diagram exceeds maximum node count (10).');

  const sound = issues.length === 0;
  res.json({ sound, issues, nodeCount: nodes.length, edgeCount: edges.length });
});

// ══════════════════════════════════════════════════════════════
// FLOOR 10 — THE SPIRE
// ══════════════════════════════════════════════════════════════

// ─── Ghost Replays ──────────────────────────────────────────

app.get('/api/ghost-replays/:situationId', (req, res) => {
  const db = getDb();
  const sitId = req.params.situationId;
  // Find the best attempt for this situation (highest composite_score)
  const best = parseRow(db.exec(
    `SELECT * FROM attempt WHERE situation_id = ${sitId} ORDER BY composite_score DESC LIMIT 1`
  ));
  if (!best) return res.status(404).json({ error: 'No attempts found for this situation' });

  const board = parseRow(db.exec(`SELECT * FROM board WHERE id = ${best.board_id}`));
  const nodes = parseRows(db.exec(`
    SELECT bn.*, n.key AS node_key, n.name AS node_name, n.layer, n.capacity, n.signal_rules_json
    FROM board_node bn JOIN node n ON bn.node_id = n.id WHERE bn.board_id = ${best.board_id}
  `)).map(n => ({ ...n, signal_rules_json: JSON.parse(n.signal_rules_json) }));
  const edges = parseRows(db.exec(`SELECT * FROM board_edge WHERE board_id = ${best.board_id}`));

  const trace = JSON.parse(best.resolution_trace_json || '[]');

  const sit = parseRow(db.exec(`SELECT * FROM situation WHERE id = ${sitId}`));
  const title = sit ? sit.title : 'Unknown Situation';

  res.json({
    attemptId: best.id,
    situationId: best.situation_id,
    situationTitle: title,
    board: { id: best.board_id, nodes, edges },
    trace,
    accuracy: best.accuracy,
    efficiency: best.efficiency,
    composite_score: best.composite_score,
    xp_earned: best.xp_earned,
    created_at: best.created_at,
  });
});

// ─── Daily Challenge ────────────────────────────────────────

app.get('/api/daily-challenge', (req, res) => {
  const db = getDb();
  const today = new Date().toISOString().split('T')[0];

  // Check if a daily challenge exists for today
  let dc = parseRow(db.exec(
    `SELECT * FROM daily_challenge WHERE challenge_date = '${today}'`
  ));

  if (!dc) {
    // Create one: pick a situation deterministically by day-of-year
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    const allSits = parseRows(db.exec('SELECT id FROM situation ORDER BY id'));
    if (allSits.length === 0) return res.status(404).json({ error: 'No situations available' });
    const idx = dayOfYear % allSits.length;
    const sitId = allSits[idx].id;

    db.run(
      `INSERT INTO daily_challenge (challenge_date, situation_id) VALUES ('${today}', ${sitId})`
    );
    saveDb();
    dc = parseRow(db.exec(`SELECT * FROM daily_challenge WHERE challenge_date = '${today}'`));
  }

  // Check if user already attempted today
  const uid = localUserId();
  const existingAttempt = parseRow(db.exec(
    `SELECT * FROM attempt WHERE id = ${dc.daily_attempt_id || 0} AND board_id IN (SELECT id FROM board WHERE id IN (SELECT board_id FROM attempt))`
  ));
  // Actually check via the daily_challenge's daily_attempt_id
  let attempt = null;
  if (dc.daily_attempt_id) {
    attempt = parseRow(db.exec(`SELECT * FROM attempt WHERE id = ${dc.daily_attempt_id}`));
  }

  // Load the situation
  const sit = parseRow(db.exec(`SELECT * FROM situation WHERE id = ${dc.situation_id}`));
  if (!sit) return res.status(404).json({ error: 'Situation not found' });

  sit.body_json = JSON.parse(sit.body_json);
  sit.correct_resolution_json = JSON.parse(sit.correct_resolution_json);
  if (sit.reveal_schedule_json) sit.reveal_schedule_json = JSON.parse(sit.reveal_schedule_json);

  res.json({
    challenge: { id: dc.id, date: dc.challenge_date },
    situation: sit,
    attempted: !!attempt,
    attempt: attempt ? {
      accuracy: attempt.accuracy,
      composite_score: attempt.composite_score,
      xp_earned: attempt.xp_earned,
    } : null,
  });
});

app.post('/api/daily-challenge/attempt', (req, res) => {
  const db = getDb();
  const uid = localUserId();
  const today = new Date().toISOString().split('T')[0];

  const dc = parseRow(db.exec(
    `SELECT * FROM daily_challenge WHERE challenge_date = '${today}'`
  ));
  if (!dc) return res.status(400).json({ error: 'No daily challenge for today' });
  if (dc.daily_attempt_id) return res.status(400).json({ error: 'Already attempted today\'s challenge' });

  // Use the standard resolve flow — create a board, save nodes/edges, resolve
  const { nodes, edges, situationId, signalInput, deckId, confidenceBet } = req.body;

  // Create a board
  const boardResult = db.exec(`INSERT INTO board (created_at) VALUES (datetime('now')); SELECT last_insert_rowid() as id;`);
  const bid = boardResult[boardResult.length - 1].values[0][0];

  if (nodes) {
    for (const n of nodes) {
      db.run('INSERT INTO board_node (board_id, node_id, x, y, state) VALUES (?, ?, ?, ?, ?)',
        [bid, n.node_id, n.x || 0, n.y || 0, n.state || 'dormant']);
    }
  }
  if (edges) {
    const bnRows = parseRows(db.exec(`SELECT id FROM board_node WHERE board_id = ${bid} ORDER BY id`));
    for (const e of edges) {
      const fromId = bnRows[e.from_index]?.id;
      const toId = bnRows[e.to_index]?.id;
      if (fromId == null || toId == null) continue;
      db.run('INSERT INTO board_edge (board_id, from_node, to_node, weight, direction) VALUES (?, ?, ?, ?, ?)',
        [bid, fromId, toId, e.weight || 1.0, e.direction || 'forward']);
    }
  }

  // Call the resolve flow inline (reuse logic from /boards/:id/resolve)
  // For simplicity, delegate by forwarding the resolve
  // Actually let's just do a minimal resolve here
  let sitBiome = 'psychological';
  if (situationId) {
    const sRow = db.exec(`SELECT biome FROM situation WHERE id = ${situationId}`);
    if (sRow.length) sitBiome = sRow[0].values[0][0] || 'psychological';
  }

  const nodePayload = nodes || [];
  const edgePayload = edges || [];

  const result = resolveBoard({
    nodes: nodePayload, edges: edgePayload,
    situation: { id: situationId },
    signalInput: signalInput || { entryNodes: [], strength: 3 },
    biome: sitBiome
  });

  const traceStr = JSON.stringify(result.trace);
  const safeId = situationId || 'NULL';
  db.run(`INSERT INTO resolution (board_id, situation_id, outcome, trace_json) VALUES (${bid}, ${safeId}, ?, ?)`,
    [result.outcome, traceStr]);

  let scoring = null;
  let profile = null;

  if (situationId) {
    const sitResult = db.exec(`SELECT * FROM situation WHERE id = ${situationId}`);
    if (sitResult.length) {
      const sit = parseRow(sitResult);
      scoring = scoreAttempt({
        playerNodes: nodePayload, playerEdges: edgePayload,
        trace: result.trace, outcome: result.outcome,
        correctResolution: sit.correct_resolution_json,
        nodeBudget: (nodePayload.length || 0) + 3,
      });

      const diffMult = DIFFICULTY_MULTS[sit.difficulty_tier] || 1;
      const user = parseRow(db.exec(`SELECT * FROM user_account WHERE id = ${uid}`));
      const streakMult = Math.min(3, 1 + (user.current_streak || 0) * 0.1);
      let xpEarned = 5;
      let isCorrect = false;
      if (scoring.verdict === 'correct') { xpEarned = Math.round(200 * diffMult * streakMult * 1.5); isCorrect = true; }
      else if (scoring.verdict === 'partial') { xpEarned = Math.round(60 * diffMult * streakMult); isCorrect = true; }

      const newXp = (user.xp || 0) + xpEarned;
      const newLevel = computeLevel(newXp);
      let newStreak = isCorrect ? (user.current_streak || 0) + 1 : 0;
      let newHighest = Math.max(newStreak, user.highest_streak || 0);

      db.run(
        `UPDATE user_account SET xp = ${newXp}, level = ${newLevel}, current_streak = ${newStreak}, highest_streak = ${newHighest} WHERE id = ${uid}`
      );

      const safeBet = confidenceBet || 0;
      db.run(
        `INSERT INTO attempt (board_id, situation_id, deck_id, confidence_bet, accuracy, efficiency, composite_score, xp_earned, resolution_trace_json)
         VALUES (${bid}, ${situationId}, ${deckId || 'NULL'}, ${safeBet}, ?, ?, ?, ?, ?)`,
        [scoring.accuracy, scoring.efficiency, scoring.composite_score, xpEarned, traceStr]
      );
      const attemptId = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];

      // Update daily_challenge with attempt id
      db.run(`UPDATE daily_challenge SET daily_attempt_id = ${attemptId} WHERE id = ${dc.id}`);

      profile = {
        xp: newXp, level: newLevel, xp_earned: xpEarned, streak: newStreak,
        highest_streak: newHighest, next_level_xp: newLevel * XP_PER_LEVEL,
        attempt_id: attemptId,
      };

      // Award mastery
      if (isCorrect) {
        const now = new Date().toISOString().replace('T', ' ').split('.')[0];
        for (const n of nodePayload) {
          const existing = parseRow(db.exec(
            `SELECT * FROM player_node WHERE user_id = ${uid} AND node_id = ${n.node_id}`
          ));
          if (existing) {
            const inc = scoring.verdict === 'correct' ? 0.2 : 0.1;
            db.run(`UPDATE player_node SET mastery_level = MIN(1, mastery_level + ${inc}), last_used_at = '${now}' WHERE id = ${existing.id}`);
          } else {
            db.run(`INSERT INTO player_node (user_id, node_id, mastery_level, strength, last_used_at) VALUES (${uid}, ${n.node_id}, 0.1, 1.0, '${now}')`);
          }
        }
      }

      saveDb();
      res.json({ id: bid, ...result, scoring, profile, daily_challenge_id: dc.id });
      return;
    }
  }

  saveDb();
  res.json({ id: bid, ...result, scoring, profile });
});

// ─── Mentor Mode — Create Situation ─────────────────────────

app.post('/api/situations', (req, res) => {
  const db = getDb();
  const uid = localUserId();
  const { title, biome, difficulty_tier, body_json, correct_resolution_json, is_cross_biome } = req.body;

  if (!title || !body_json || !correct_resolution_json) {
    return res.status(400).json({ error: 'title, body_json, and correct_resolution_json required' });
  }

  // Check player level (require level >= 3 to mentor)
  const user = parseRow(db.exec(`SELECT * FROM user_account WHERE id = ${uid}`));
  if (!user || user.level < 3) {
    return res.status(400).json({ error: 'Mentor Mode requires level 3 or higher' });
  }

  db.run(
    `INSERT INTO situation (title, biome, difficulty_tier, body_json, correct_resolution_json, author_user_id, is_cross_biome)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      title,
      biome || 'psychological',
      difficulty_tier || 'isolation',
      JSON.stringify(body_json),
      JSON.stringify(correct_resolution_json),
      uid,
      is_cross_biome || 0
    ]
  );
  saveDb();
  const sitId = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];

  res.status(201).json({ id: sitId, title, biome, author_user_id: uid });
});

// ─── Tournaments ────────────────────────────────────────────

app.get('/api/tournaments', (req, res) => {
  const db = getDb();
  const uid = localUserId();
  const tournaments = parseRows(db.exec(
    `SELECT * FROM tournament WHERE user_id = ${uid} ORDER BY created_at DESC`
  ));
  // Enrich with entry info
  for (const t of tournaments) {
    t.entries = parseRows(db.exec(
      `SELECT * FROM tournament_entry WHERE tournament_id = ${t.id} ORDER BY round ASC`
    ));
  }
  res.json(tournaments);
});

app.post('/api/tournaments', (req, res) => {
  const db = getDb();
  const uid = localUserId();
  const { name, totalRounds } = req.body;

  // Select N situations by increasing difficulty for each round
  const allSits = parseRows(db.exec('SELECT * FROM situation ORDER BY id'));
  if (allSits.length < (totalRounds || 3)) {
    return res.status(400).json({ error: 'Not enough situations for tournament' });
  }

  // Shuffle and pick
  const shuffled = [...allSits].sort(() => Math.random() - 0.5);
  const rounds = shuffled.slice(0, totalRounds || 3);

  db.run(
    `INSERT INTO tournament (user_id, name, mode, status, current_round, total_rounds, created_at)
     VALUES (${uid}, ?, 'bracket', 'active', 1, ?, datetime('now'))`,
    [name || 'New Tournament', rounds.length]
  );
  const tournId = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];

  // Create entries for each round
  for (let i = 0; i < rounds.length; i++) {
    db.run(
      `INSERT INTO tournament_entry (tournament_id, user_id, round, situation_id, score)
       VALUES (${tournId}, ${uid}, ${i + 1}, ${rounds[i].id}, 0)`
    );
  }
  saveDb();

  const tournament = parseRow(db.exec(`SELECT * FROM tournament WHERE id = ${tournId}`));
  tournament.entries = parseRows(db.exec(
    `SELECT * FROM tournament_entry WHERE tournament_id = ${tournId} ORDER BY round ASC`
  ));

  res.status(201).json(tournament);
});

app.get('/api/tournaments/:id', (req, res) => {
  const db = getDb();
  const t = parseRow(db.exec(`SELECT * FROM tournament WHERE id = ${req.params.id}`));
  if (!t) return res.status(404).json({ error: 'Tournament not found' });
  t.entries = parseRows(db.exec(
    `SELECT * FROM tournament_entry WHERE tournament_id = ${t.id} ORDER BY round ASC`
  ));
  // Load situation details for each entry
  for (const e of t.entries) {
    const sit = parseRow(db.exec(`SELECT * FROM situation WHERE id = ${e.situation_id}`));
    if (sit) {
      e.situation = {
        id: sit.id,
        title: sit.title,
        biome: sit.biome,
        difficulty_tier: sit.difficulty_tier,
        body_json: JSON.parse(sit.body_json),
      };
    }
  }
  res.json(t);
});

app.post('/api/tournaments/:id/advance', (req, res) => {
  const db = getDb();
  const uid = localUserId();
  const tournId = req.params.id;
  const { attemptId, score } = req.body;

  const t = parseRow(db.exec(`SELECT * FROM tournament WHERE id = ${tournId}`));
  if (!t) return res.status(404).json({ error: 'Tournament not found' });

  const currentRound = t.current_round;
  const entry = parseRow(db.exec(
    `SELECT * FROM tournament_entry WHERE tournament_id = ${tournId} AND round = ${currentRound} AND user_id = ${uid}`
  ));
  if (!entry) return res.status(400).json({ error: 'No entry for current round' });
  if (entry.attempt_id) return res.status(400).json({ error: 'Round already attempted' });

  // Update entry with score
  if (attemptId) {
    db.run(`UPDATE tournament_entry SET attempt_id = ${attemptId}, score = ${score || 0} WHERE id = ${entry.id}`);
  }

  // Check if score is below elimination threshold (50% of max possible)
  if (score < 40) {
    db.run(`UPDATE tournament_entry SET eliminated = 1 WHERE id = ${entry.id}`);
    db.run(`UPDATE tournament SET status = 'eliminated' WHERE id = ${tournId}`);
    saveDb();
    return res.json({ eliminated: true, message: 'Eliminated in round ' + currentRound });
  }

  // Advance to next round
  const nextRound = currentRound + 1;
  if (nextRound > t.total_rounds) {
    db.run(`UPDATE tournament SET status = 'completed' WHERE id = ${tournId}`);
    saveDb();
    return res.json({ completed: true, message: 'Tournament completed!' });
  }

  db.run(`UPDATE tournament SET current_round = ${nextRound} WHERE id = ${tournId}`);
  saveDb();

  const nextEntry = parseRow(db.exec(
    `SELECT * FROM tournament_entry WHERE tournament_id = ${tournId} AND round = ${nextRound} AND user_id = ${uid}`
  ));
  const nextSit = nextEntry ? parseRow(db.exec(`SELECT * FROM situation WHERE id = ${nextEntry.situation_id}`)) : null;

  res.json({
    advanced: true,
    nextRound,
    nextSituation: nextSit ? {
      id: nextSit.id, title: nextSit.title,
      biome: nextSit.biome, difficulty_tier: nextSit.difficulty_tier,
      body_json: JSON.parse(nextSit.body_json),
    } : null,
  });
});

// ─── Sabotage Cards ─────────────────────────────────────────

app.post('/api/attempts/:id/sabotage', (req, res) => {
  const db = getDb();
  const attemptId = req.params.id;
  const { type, description } = req.body;

  const attempt = parseRow(db.exec(`SELECT * FROM attempt WHERE id = ${attemptId}`));
  if (!attempt) return res.status(404).json({ error: 'Attempt not found' });

  const existingSabotage = attempt.sabotage_json ? JSON.parse(attempt.sabotage_json) : [];
  const sabotage = {
    type: type || 'complication',
    description: description || 'Self-imposed complication: halve your XP gain.',
    applied_at: new Date().toISOString(),
  };
  existingSabotage.push(sabotage);

  db.run(
    `UPDATE attempt SET sabotage_json = ? WHERE id = ${attemptId}`,
    [JSON.stringify(existingSabotage)]
  );
  // Also halve XP as the sabotage effect
  const currentXp = attempt.xp_earned || 0;
  db.run(`UPDATE attempt SET xp_earned = ${Math.round(currentXp / 2)} WHERE id = ${attemptId}`);
  saveDb();

  res.json({ sabotage, xp_reduced_to: Math.round(currentXp / 2) });
});

// ─── Ghost Leaderboard (global rankings) ────────────────────

app.get('/api/ghost-leaderboard', (req, res) => {
  const db = getDb();
  // Get top attempts grouped by situation, ordered by composite score
  const topAttempts = parseRows(db.exec(`
    SELECT a.id, a.situation_id, MAX(a.composite_score) as best_score,
           a.accuracy, a.efficiency, a.xp_earned, a.created_at,
           s.title as situation_title
    FROM attempt a
    JOIN situation s ON a.situation_id = s.id
    GROUP BY a.situation_id
    ORDER BY best_score DESC
    LIMIT 20
  `));
  res.json(topAttempts);
});

main().catch(err => { console.error(err); process.exit(1); });
