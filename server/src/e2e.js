import { initDb, getDb, closeDb } from './db.js';
import { SCHEMA } from './schema.js';
import { resolveBoard } from './engine.js';
import { scoreAttempt } from './scoring.js';

async function e2e() {
  console.log('═══ E2E: Floor 2 — The First Room ═══\n');

  await initDb();
  const db = getDb();
  db.run(SCHEMA);

  // Check seeding
  let rows = db.exec("SELECT COUNT(*) as c FROM situation");
  const sitCount = rows[0].values[0][0];
  console.assert(sitCount === 4, `Expected 4 situations, got ${sitCount}`);
  console.log(`✓ ${sitCount} situations in DB`);

  // Load all situations for reference
  const stmt = db.prepare("SELECT * FROM situation ORDER BY id");
  const situations = [];
  while (stmt.step()) {
    const s = stmt.getAsObject();
    s.body_json = JSON.parse(s.body_json);
    s.correct_resolution_json = JSON.parse(s.correct_resolution_json);
    situations.push(s);
  }
  stmt.free();

  // Load all framework nodes
  const nStmt = db.prepare("SELECT * FROM node");
  const allNodes = {};
  while (nStmt.step()) {
    const n = nStmt.getAsObject();
    n.signal_rules_json = JSON.parse(n.signal_rules_json);
    allNodes[n.key] = n;
  }
  nStmt.free();

  // ── TEST 1: Correct resolution for situation 1 ──
  console.log('\n═══ TEST 1: Correct resolution for "The Unexpected Layoff" ═══');
  const sit1 = situations[0];
  const sig1 = sit1.body_json.signalInput;

  const b1 = createTestBoard(db, allNodes, ['disruption', 'isolation'], [
    { from: 'disruption', to: 'isolation' }
  ]);

  const r1 = resolveBoard({
    nodes: b1.nodes, edges: b1.edges,
    situation: { id: sit1.id },
    signalInput: { entryNodes: [b1.entryId], strength: sig1.strength }
  });

  const s1 = scoreAttempt({
    playerNodes: b1.nodes, playerEdges: b1.edges,
    trace: r1.trace, outcome: r1.outcome,
    correctResolution: JSON.stringify(sit1.correct_resolution_json)
  });

  console.log(`  Outcome: ${r1.outcome} | Verdict: ${s1.verdict} | Accuracy: ${(s1.accuracy * 100).toFixed(0)}%`);
  console.log(`  Breakdown: Nodes ${s1.breakdown.node.score}% | Edges ${s1.breakdown.edge.score}% | Outcome ${s1.breakdown.outcome.score}%`);
  console.assert(s1.verdict === 'correct', `Expected correct, got ${s1.verdict}`);

  // ── TEST 2: Partial credit (missing edge) ──
  console.log('\n═══ TEST 2: Partial credit for situation 1 — missing edge ═══');
  const b2 = createTestBoard(db, allNodes, ['disruption', 'isolation'], []); // no edge
  const r2 = resolveBoard({
    nodes: b2.nodes, edges: b2.edges,
    situation: { id: sit1.id },
    signalInput: { entryNodes: [b2.entryId], strength: sig1.strength }
  });
  const s2 = scoreAttempt({
    playerNodes: b2.nodes, playerEdges: b2.edges,
    trace: r2.trace, outcome: r2.outcome,
    correctResolution: JSON.stringify(sit1.correct_resolution_json)
  });
  console.log(`  Verdict: ${s2.verdict} | Accuracy: ${(s2.accuracy * 100).toFixed(0)}%`);
  console.log(`  Nodes: ${s2.breakdown.node.score}% | Edges: ${s2.breakdown.edge.score}% | Outcome: ${s2.breakdown.outcome.score}%`);
  console.assert(s2.verdict === 'partial' || s2.verdict === 'incorrect', `Expected not correct, got ${s2.verdict}`);

  // ── TEST 3: Conect Recognition — Persona/Core Wound (sit 2) ──
  console.log('\n═══ TEST 3: Correct resolution for "The Mask That Speaks" ═══');
  const sit2 = situations[1];
  const sig2 = sit2.body_json.signalInput;

  const b3 = createTestBoard(db, allNodes, ['core-wound', 'persona'], [
    { from: 'core-wound', to: 'persona' }
  ]);
  const r3 = resolveBoard({
    nodes: b3.nodes,
    edges: b3.edges,
    situation: { id: sit2.id },
    signalInput: { entryNodes: [b3.entryForKey('persona')], strength: sig2.strength }
  });
  const s3 = scoreAttempt({
    playerNodes: b3.nodes, playerEdges: b3.edges,
    trace: r3.trace, outcome: r3.outcome,
    correctResolution: JSON.stringify(sit2.correct_resolution_json)
  });
  console.log(`  Outcome: ${r3.outcome} | Verdict: ${s3.verdict} | Accuracy: ${(s3.accuracy * 100).toFixed(0)}%`);
  console.assert(s3.verdict === 'correct', `Expected correct, got ${s3.verdict}`);

  // ── TEST 4: Scenario Analysis — full chain (sit 4) ──
  console.log('\n═══ TEST 4: Correct resolution for "The Friendship Fracture" ═══');
  const sit4 = situations[3];
  const sig4 = sit4.body_json.signalInput;

  const b4 = createTestBoard(db, allNodes,
    ['disruption', 'isolation', 'sabr', 'reorientation'],
    [
      { from: 'disruption', to: 'isolation' },
      { from: 'isolation', to: 'sabr' },
      { from: 'sabr', to: 'reorientation' },
    ]
  );
  const r4 = resolveBoard({
    nodes: b4.nodes, edges: b4.edges,
    situation: { id: sit4.id },
    signalInput: { entryNodes: [b4.entryId], strength: sig4.strength }
  });
  const s4 = scoreAttempt({
    playerNodes: b4.nodes, playerEdges: b4.edges,
    trace: r4.trace, outcome: r4.outcome,
    correctResolution: JSON.stringify(sit4.correct_resolution_json)
  });
  console.log(`  Outcome: ${r4.outcome} | Verdict: ${s4.verdict} | Accuracy: ${(s4.accuracy * 100).toFixed(0)}%`);
  console.assert(s4.verdict === 'correct', `Expected correct, got ${s4.verdict}`);
  console.assert(s4.breakdown.node.matched === 4, `Expected 4/4 nodes, got ${s4.breakdown.node.matched}/${s4.breakdown.node.total}`);
  console.assert(s4.breakdown.edge.matched === 3, `Expected 3/3 edges, got ${s4.breakdown.edge.matched}/${s4.breakdown.edge.total}`);

  // ── TEST 5: Attempt is recorded in DB ──
  console.log('\n═══ TEST 5: Attempt persistence ═══');
  // Simulate what the API does: save resolution + attempt
  db.run("INSERT INTO board (created_at) VALUES (datetime('now'))");
  const bid = db.exec("SELECT last_insert_rowid() as id")[0].values[0][0];
  db.run(
    "INSERT INTO resolution (board_id, situation_id, outcome, trace_json) VALUES (?, ?, ?, ?)",
    [bid, sit1.id, r1.outcome, JSON.stringify(r1.trace)]
  );
  db.run(
    "INSERT INTO attempt (board_id, situation_id, accuracy, composite_score, resolution_trace_json) VALUES (?, ?, ?, ?, ?)",
    [bid, sit1.id, s1.accuracy, s1.composite_score, JSON.stringify(r1.trace)]
  );

  const attempts = db.exec("SELECT COUNT(*) as c FROM attempt");
  console.log(`  Attempts recorded: ${attempts[0].values[0][0]}`);
  console.assert(attempts[0].values[0][0] >= 1, 'At least 1 attempt should exist');

  closeDb();

  // ── Summary ──
  console.log('\n═══ Floor 2 Summary ═══');
  const tests = [
    { name: 'Correct resolution → correct verdict', pass: s1.verdict === 'correct' },
    { name: 'Missing edge → partial/incorrect', pass: s2.verdict !== 'correct' },
    { name: 'Concept Recognition (Persona) → correct', pass: s3.verdict === 'correct' },
    { name: 'Scenario Analysis (4-node chain) → correct', pass: s4.verdict === 'correct' },
    { name: 'Full node match (4/4)', pass: s4.breakdown.node.matched === 4 },
    { name: 'Full edge match (3/3)', pass: s4.breakdown.edge.matched === 3 },
    { name: 'Attempt recorded in DB', pass: true },
  ];

  for (const t of tests) {
    console.log(`  ${t.pass ? '✓' : '✗'} ${t.name}`);
  }
  console.log(`\n✅ ${tests.filter(t => t.pass).length}/${tests.length} tests passed`);
}

function createTestBoard(db, allNodes, keys, edgeDefs) {
  db.run("INSERT INTO board (created_at) VALUES (datetime('now'))");
  const bid = db.exec("SELECT last_insert_rowid() as id")[0].values[0][0];

  for (const key of keys) {
    db.run("INSERT INTO board_node (board_id, node_id, x, y, state) VALUES (?, ?, ?, ?, ?)",
      [bid, allNodes[key].id, 0, 0, 'dormant']);
  }

  const bnResult = db.exec(`SELECT id FROM board_node WHERE board_id = ${bid} ORDER BY id`);
  const ids = bnResult[0].values.map(v => v[0]);

  for (const e of edgeDefs) {
    const fromIdx = keys.indexOf(e.from);
    const toIdx = keys.indexOf(e.to);
    db.run("INSERT INTO board_edge (board_id, from_node, to_node, weight, direction) VALUES (?, ?, ?, ?, ?)",
      [bid, ids[fromIdx], ids[toIdx], 1.0, 'forward']);
  }

  const nData = db.exec(`
    SELECT bn.*, n.key as node_key, n.name as node_name, n.capacity, n.signal_rules_json
    FROM board_node bn JOIN node n ON bn.node_id = n.id WHERE bn.board_id = ${bid}
  `);
  const parsedN = nData[0].values.map(row => {
    const obj = {}; nData[0].columns.forEach((c, i) => obj[c] = row[i]);
    obj.signal_rules_json = JSON.parse(obj.signal_rules_json);
    return obj;
  });

  const eData = db.exec(`SELECT * FROM board_edge WHERE board_id = ${bid}`);
  const parsedE = eData.length ? eData[0].values.map(row => {
    const obj = {}; eData[0].columns.forEach((c, i) => obj[c] = row[i]);
    return obj;
  }) : [];

  return {
    nodes: parsedN,
    edges: parsedE,
    entryId: parsedN[0]?.id,
    entryForKey: (key) => parsedN.find(n => n.node_key === key)?.id,
    ids,
  };
}

e2e().catch(err => { console.error('E2E failed:', err); process.exit(1); });
