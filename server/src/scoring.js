/**
 * Accuracy Scoring Engine — Floor 3
 *
 * Compares the player's deployed board against the expected
 * correct resolution and produces:
 *   - accuracy: 0.0 – 1.0 (partial credit)
 *   - efficiency: how few nodes used vs required (bonus for minimal boards)
 *   - composite_score: accuracy * 100 * efficiency_multiplier
 *   - breakdown: per-category scores for display
 *
 * Scoring weights:
 *   40% — node match (required nodes present)
 *   40% — edge/path match (required edges present, correct direction)
 *   20% — outcome match (stable / collapsed matches expected)
 *
 * Efficiency: node_budget - nodes_used gives a bonus multiplier on the score.
 *   Fewer nodes = higher efficiency.
 *   efficiency = max(0, 1 - (extra_nodes / max(1, budget)))
 */

const WEIGHTS = {
  NODE: 0.4,
  EDGE: 0.4,
  OUTCOME: 0.2,
};

export function scoreAttempt({ playerNodes, playerEdges, trace, outcome, correctResolution, nodeBudget = 10 }) {
  const correct = typeof correctResolution === 'string'
    ? JSON.parse(correctResolution)
    : correctResolution;

  const requiredNodes = correct.requiredNodes || [];
  const requiredEdges = correct.requiredEdges || [];
  const expectedOutcome = correct.expectedOutcome || 'stable';

  // ── Node match ─────────────────────────────────────────
  const playerKeys = new Set(playerNodes.map(n => n.node_key));
  let nodeScore = 0;
  if (requiredNodes.length > 0) {
    const matched = requiredNodes.filter(k => playerKeys.has(k)).length;
    nodeScore = matched / requiredNodes.length;
  }

  // ── Edge / path match ───────────────────────────────────
  const idToKey = {};
  for (const n of playerNodes) {
    idToKey[n.id] = n.node_key;
  }
  let edgeScore = 0;
  if (requiredEdges.length > 0) {
    let matched = 0;
    for (const re of requiredEdges) {
      for (const pe of playerEdges) {
        const fromKey = idToKey[pe.from_node];
        const toKey = idToKey[pe.to_node];
        if (fromKey === re.from && toKey === re.to) {
          matched++;
          break;
        }
      }
    }
    edgeScore = matched / requiredEdges.length;
  }

  // ── Outcome match ──────────────────────────────────────
  const outcomeScore = outcome === expectedOutcome ? 1 : 0;

  // ── Raw accuracy ───────────────────────────────────────
  const accuracy = (
    nodeScore * WEIGHTS.NODE +
    edgeScore * WEIGHTS.EDGE +
    outcomeScore * WEIGHTS.OUTCOME
  );

  // ── Efficiency ─────────────────────────────────────────
  const nodesUsed = playerNodes.length;
  const extraNodes = Math.max(0, nodesUsed - requiredNodes.length);
  const efficiency = Math.max(0, 1 - (extraNodes / Math.max(1, nodeBudget)));

  // ── Composite ──────────────────────────────────────────
  const composite_score = accuracy * 100 * (0.7 + 0.3 * efficiency);

  return {
    accuracy: Math.round(accuracy * 1000) / 1000,
    efficiency: Math.round(efficiency * 1000) / 1000,
    composite_score: Math.round(composite_score * 10) / 10,
    breakdown: {
      node: { score: Math.round(nodeScore * 100), weight: WEIGHTS.NODE, matched: Math.round(nodeScore * requiredNodes.length), total: requiredNodes.length },
      edge: { score: Math.round(edgeScore * 100), weight: WEIGHTS.EDGE, matched: Math.round(edgeScore * requiredEdges.length), total: requiredEdges.length },
      outcome: { score: Math.round(outcomeScore * 100), weight: WEIGHTS.OUTCOME },
    },
    verdict: accuracy >= 0.7 ? 'correct' : accuracy >= 0.4 ? 'partial' : 'incorrect',
    requiredNodes,
    requiredEdges,
    expectedOutcome,
    nodesUsed,
    nodeBudget,
  };
}
