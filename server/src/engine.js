/**
 * Signal Propagation Engine
 *
 * A signal enters the board, propagates along directional weighted edges,
 * passes through nodes which apply their rules (amplify, dampen, gate, etc.),
 * and produces a resolution state. Overloads and collapses are traced.
 *
 * Each node:
 *  - Receives raw signal on entry or from neighbors
 *  - Capacity checked on raw incoming before rule applied
 *  - Rule applied to produce effective stored signal
 *  - On propagate: stored × edgeWeight × ruleFactor = outgoing signal
 *  - If stored signal > capacity → overload → collapse
 */

const RULES = {
  amplify:   { factor: 1.5, label: 'amplify' },
  dampen:    { factor: 0.5, label: 'dampen' },
  invert:    { factor: -1,  label: 'invert' },
  gate:      { factor: 1,   label: 'gate' },
  redirect:  { factor: 1,   label: 'redirect' },
  absorb:    { factor: 0,   label: 'absorb' },
  cascade:   { factor: 1.2, label: 'cascade' },
  stabilize: { factor: 0.3, label: 'stabilize' }
};

// Floor 9: per-biome node behavior overrides
const BIOME_OVERRIDES = {
  theological: {
    'fitra': { onReceive: 'gate', propagateTo: 'adjacent' },
    'sabr': { onReceive: 'stabilize', propagateTo: 'adjacent' },
    'qadr': { onReceive: 'stabilize', propagateTo: 'all' },
    'ikhlas': { onReceive: 'amplify', propagateTo: 'all' },
  },
  philosophical: {
    'reorientation': { onReceive: 'amplify', propagateTo: 'all' },
    'humility': { onReceive: 'gate', propagateTo: 'adjacent' },
    'ego-driven-self-awareness': { onReceive: 'redirect', propagateTo: 'adjacent' },
    'reorientation-question': { onReceive: 'amplify', propagateTo: 'adjacent' },
  }
};

export function resolveBoard({ nodes, edges, situation, signalInput, biome }) {
  const trace = [];
  const nodeMap = {};
  const edgeMap = {};

  for (const n of nodes) {
    nodeMap[n.id] = {
      id: n.id,
      nodeKey: n.node_key || n.id,
      nodeName: n.node_name || n.id,
      capacity: n.capacity || 3,
      signalRules: safeParse(n.signal_rules_json, {}),
      state: n.state || 'dormant',
      x: n.x || 0,
      y: n.y || 0,
      currentSignal: 0,
      collapsed: false,
      processed: false
    };
  }

  // Floor 9: Apply biome overrides (if biome != default)
  if (biome && BIOME_OVERRIDES[biome]) {
    const overrides = BIOME_OVERRIDES[biome];
    for (const node of Object.values(nodeMap)) {
      if (overrides[node.nodeKey]) {
        const oldRule = node.signalRules.onReceive;
        Object.assign(node.signalRules, overrides[node.nodeKey]);
        trace.push({
          step: 0, type: 'biome_override',
          nodeKey: node.nodeKey,
          biome,
          fromRule: oldRule,
          toRule: node.signalRules.onReceive,
          description: `${node.nodeName} adapts to ${biome} biome: ${oldRule} → ${node.signalRules.onReceive}`
        });
      }
    }
  }

  for (const e of edges) {
    if (!edgeMap[e.from_node]) edgeMap[e.from_node] = [];
    edgeMap[e.from_node].push(e);
  }

  let step = 0;

  // ── Step 0: Inject entry signal ──────────────────────
  const entryIds = signalInput?.entryNodes || [];
  const rawStrength = signalInput?.strength || 3;

  trace.push({
    step: 0, type: 'signal_entry',
    nodes: entryIds.map(id => ({
      id, name: nodeMap[id]?.nodeName || id, rawStrength
    })),
    description: `Signal enters at [${entryIds.map(id => nodeMap[id]?.nodeName || id).join(', ')}] with strength ${rawStrength}`
  });

  for (const id of entryIds) {
    const node = nodeMap[id];
    if (!node) continue;

    receiveSignal(node, rawStrength, 'entry', step, edgeMap, nodeMap, trace);
  }

  // ── Propagation loop ─────────────────────────────────
  const MAX_STEPS = 50;

  while (step < MAX_STEPS) {
    step++;

    // All active, non-collapsed, non-processed nodes
    const actives = Object.values(nodeMap).filter(n =>
      !n.collapsed && n.currentSignal > 0 && !n.processed
    );
    if (actives.length === 0) break;

    // Find overloads
    const overloads = actives.filter(n => n.currentSignal > n.capacity);
    for (const n of overloads) {
      overloadNode(n, step, edgeMap, nodeMap, trace);
    }

    if (overloads.length > 0) continue; // handle cascade effects next iteration

    // Normal propagation
    for (const node of actives) {
      const outEdges = edgeMap[node.id] || [];
      if (outEdges.length === 0) {
        node.processed = true;
        continue;
      }

      const rule = node.signalRules?.onReceive || 'amplify';
      const cfg = RULES[rule] || RULES.amplify;

      for (const edge of outEdges) {
        const target = nodeMap[edge.to_node];
        if (!target || target.collapsed) continue;

        let outSig = node.currentSignal * edge.weight * cfg.factor;

        if (rule === 'invert') {
          outSig = -Math.abs(outSig);
        }

        if (rule === 'gate' && outSig > 0 && outSig > target.capacity) {
          trace.push({
            step, type: 'gate_blocked',
            from: node.id, fromKey: node.nodeKey,
            to: edge.to_node, toKey: target.nodeKey,
            signal: outSig,
            description: `${node.nodeName} gate blocked → ${target.nodeName} (${outSig.toFixed(1)} > capacity ${target.capacity})`
          });
          continue;
        }

        if (outSig !== 0) {
          receiveSignal(target, outSig, 'propagate', step, edgeMap, nodeMap, trace, node, edge);
        }
      }

      node.processed = true;
      node.state = 'dormant';
    }
  }

  // ── Determine final outcome ──────────────────────────
  const collapsed = Object.values(nodeMap).filter(n => n.collapsed).length;
  const active = Object.values(nodeMap).filter(n => !n.collapsed && n.state === 'active').length;
  const dormant = Object.values(nodeMap).filter(n => !n.collapsed && n.state === 'dormant').length;
  const total = Object.keys(nodeMap).length;

  let outcome = 'stable';
  if (collapsed > 0) outcome = collapsed === total ? 'total_collapse' : 'collapsed';
  else if (active === 0 && dormant === total) outcome = 'dormant';

  trace.push({
    step: step + 1, type: 'final', outcome,
    stats: { collapsed, active, dormant, total },
    description: `Board resolved: ${outcome}`
  });

  return {
    outcome,
    trace,
    finalStates: Object.values(nodeMap).map(n => ({
      id: n.id, nodeKey: n.nodeKey, state: n.collapsed ? 'collapsed' : n.state,
      finalSignal: n.currentSignal
    }))
  };
}

function receiveSignal(node, rawAmount, source, step, edgeMap, nodeMap, trace, fromNode, edge) {
  const rule = node.signalRules?.onReceive || 'amplify';
  const cfg = RULES[rule] || RULES.amplify;

  // Capacity check on effective signal
  const effSignal = rawAmount * cfg.factor;

  if (effSignal > node.capacity) {
    node.currentSignal += effSignal;
    node.state = 'overloaded';
    node.collapsed = true;

    trace.push({
      step, type: 'overload',
      nodeId: node.id, nodeKey: node.nodeKey,
      signal: effSignal, capacity: node.capacity,
      from: source === 'propagate' ? fromNode?.nodeName : 'entry',
      description: `${node.nodeName} overloaded from ${source} (${node.nodeName}'s ${rule} × ${rawAmount} → ${effSignal} > capacity ${node.capacity})`
    });

    // Collapse propagation
    const outEdges = edgeMap[node.id] || [];
    for (const e of outEdges) {
      const t = nodeMap[e.to_node];
      if (!t || t.collapsed) continue;
      t.currentSignal += e.weight * 2;
      t.processed = false;
    }

    trace.push({
      step, type: 'collapse',
      nodeId: node.id, nodeKey: node.nodeKey,
      description: `${node.nodeName} collapsed, propagating to ${outEdges.length} neighbors`
    });
    return;
  }

  // Within capacity: store it
  node.currentSignal += effSignal;
  node.state = 'active';
  node.processed = false;

  trace.push({
    step, type: source === 'propagate' ? 'propagate' : 'node_receive',
    ...(source === 'propagate' ? {
      from: fromNode?.id, fromKey: fromNode?.nodeKey,
      to: node.id, toKey: node.nodeKey, edgeWeight: edge?.weight,
    } : {}),
    nodeId: node.id, nodeKey: node.nodeKey,
    rule, rawSignal: rawAmount,
    effectiveSignal: effSignal,
    newTotal: node.currentSignal,
    description: `${node.nodeName} receives ${rawAmount} from ${source} (${rule}) → stored ${effSignal.toFixed(1)} [total: ${node.currentSignal.toFixed(1)}]`
  });
}

function overloadNode(node, step, edgeMap, nodeMap, trace) {
  node.state = 'overloaded';

  trace.push({
    step, type: 'overload',
    nodeId: node.id, nodeKey: node.nodeKey,
    signal: node.currentSignal, capacity: node.capacity,
    description: `${node.nodeName} overloaded (signal ${node.currentSignal.toFixed(1)} > capacity ${node.capacity})`
  });

  node.state = 'collapsed';
  node.collapsed = true;

  const outEdges = edgeMap[node.id] || [];
  for (const edge of outEdges) {
    const target = nodeMap[edge.to_node];
    if (!target || target.collapsed) continue;
    const colSig = edge.weight * 2;
    target.currentSignal += colSig;
    target.processed = false;
  }

  trace.push({
    step, type: 'collapse',
    nodeId: node.id, nodeKey: node.nodeKey,
    description: `${node.nodeName} collapsed → ${outEdges.length} neighbors hit with collapse signal`
  });
}

function safeParse(val, fallback) {
  if (typeof val === 'object' && val !== null) return val;
  try { return JSON.parse(val); } catch { return fallback; }
}
