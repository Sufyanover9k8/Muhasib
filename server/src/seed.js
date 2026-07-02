import { initDb, getDb, saveDb, closeDb } from './db.js';
import { SCHEMA } from './schema.js';

const NODES = [
  { key: 'qadr', name: 'Qadr', layer: 'foundation', biome: ['theological'], rules: { onReceive: 'amplify', propagateTo: 'all' }, capacity: 5, affinities: ['al-asma', 'fitra'], conflicts: [], lore: 'Divine Decree. Every situation ultimately originates here. The source layer.' },
  { key: 'al-asma', name: "Al-Asma'", layer: 'foundation', biome: ['theological'], rules: { onReceive: 'stabilize', propagateTo: 'all' }, capacity: 5, affinities: ['qadr', 'fitra'], conflicts: ['persona'], lore: "Allah's Names. The anchor. Provides meaning-orientation when a board destabilizes." },
  { key: 'fitra', name: 'Fitra', layer: 'compass', biome: ['theological', 'psychological'], rules: { onReceive: 'dampen', propagateTo: 'adjacent' }, capacity: 4, affinities: ['qadr', 'al-asma', 'humility'], conflicts: ['persona', 'ego-driven-self-awareness'], lore: 'Innate Nature. The moral compass. Signals dissonance before the intellect explains it.' },
  { key: 'persona', name: 'Persona', layer: 'structure', biome: ['psychological'], rules: { onReceive: 'absorb', propagateTo: 'adjacent' }, capacity: 4, affinities: ['core-wound'], conflicts: ['fitra', 'ikhlas'], lore: 'The constructed self. Intercepts signals; can absorb awareness as cover.' },
  { key: 'core-wound', name: 'Core Wound', layer: 'structure', biome: ['psychological'], rules: { onReceive: 'amplify', propagateTo: 'adjacent' }, capacity: 2, affinities: ['persona'], conflicts: ['healing'], lore: 'The founding injury the Persona formed to protect.' },
  { key: 'disruption', name: 'Disruption', layer: 'cycle', biome: ['psychological'], rules: { onReceive: 'amplify', propagateTo: 'adjacent' }, capacity: 3, affinities: ['isolation'], conflicts: ['stability'], lore: 'The entry shock that breaks equilibrium.' },
  { key: 'isolation', name: 'Isolation', layer: 'cycle', biome: ['psychological'], rules: { onReceive: 'gate', propagateTo: 'adjacent' }, capacity: 3, affinities: ['disruption', 'reorientation'], conflicts: ['growth'], lore: 'Withdrawal following disruption; can heal or fester.' },
  { key: 'reorientation', name: 'Reorientation', layer: 'cycle', biome: ['psychological', 'philosophical'], rules: { onReceive: 'redirect', propagateTo: 'adjacent' }, capacity: 3, affinities: ['isolation', 'growth'], conflicts: ['stagnation'], lore: 'The pivot point where direction is chosen.' },
  { key: 'growth', name: 'Growth', layer: 'cycle', biome: ['psychological'], rules: { onReceive: 'amplify', propagateTo: 'adjacent' }, capacity: 4, affinities: ['reorientation', 'self-actualization'], conflicts: ['isolation'], lore: 'Genuine structural change.' },
  { key: 'self-actualization', name: 'Self-Actualization', layer: 'cycle', biome: ['psychological', 'philosophical'], rules: { onReceive: 'stabilize', propagateTo: 'all' }, capacity: 5, affinities: ['growth'], conflicts: ['false-self'], lore: 'The oriented endpoint — real or falsified.' },
  { key: 'guilt-chain', name: 'Guilt Chain', layer: 'mechanism', biome: ['psychological'], rules: { onReceive: 'cascade', propagateTo: 'adjacent' }, capacity: 3, affinities: ['persona', 'core-wound'], conflicts: ['ikhlas', 'humility'], lore: 'The cascade linking action, signal, and self-concept.' },
  { key: 'ego-driven-self-awareness', name: 'Ego-Driven Self-Awareness', layer: 'mechanism', biome: ['psychological', 'philosophical'], rules: { onReceive: 'absorb', propagateTo: 'self' }, capacity: 3, affinities: ['persona'], conflicts: ['humility', 'ikhlas'], lore: 'Awareness in service of the ego rather than truth.' },
  { key: 'humility', name: 'Humility', layer: 'mechanism', biome: ['theological', 'philosophical'], rules: { onReceive: 'dampen', propagateTo: 'adjacent' }, capacity: 4, affinities: ['fitra', 'ikhlas'], conflicts: ['ego-driven-self-awareness', 'persona'], lore: 'The counterweight. Pairs with Self-Awareness in a matrix.' },
  { key: 'ikhlas', name: 'Ikhlas', layer: 'mechanism', biome: ['theological'], rules: { onReceive: 'invert', propagateTo: 'adjacent' }, capacity: 4, affinities: ['humility', 'fitra'], conflicts: ['persona', 'ego-driven-self-awareness'], lore: 'Sincerity. The internal test. Breaks deceptive performance.' },
  { key: 'reorientation-question', name: 'Reorientation Question', layer: 'mechanism', biome: ['philosophical'], rules: { onReceive: 'redirect', propagateTo: 'adjacent' }, capacity: 3, affinities: ['reorientation'], conflicts: ['certainty'], lore: 'The anchoring prompt that redirects the self.' },
  { key: 'shahwa', name: 'Shahwa', layer: 'desire', biome: ['psychological'], rules: { onReceive: 'amplify', propagateTo: 'adjacent' }, capacity: 2, affinities: [], conflicts: ['mahabba', 'sabr'], lore: 'Raw appetite. Level 1 of the desire ladder.' },
  { key: 'mahabba', name: 'Mahabba', layer: 'desire', biome: ['theological'], rules: { onReceive: 'stabilize', propagateTo: 'adjacent' }, capacity: 5, affinities: ['ikhlas', 'humility'], conflicts: ['shahwa'], lore: 'Love, the redeemed endpoint of desire. Level 5.' },
  { key: 'fawahish', name: 'Fawahish', layer: 'prohibition', biome: ['theological'], rules: { onReceive: 'gate', propagateTo: 'adjacent' }, capacity: 3, affinities: [], conflicts: ['growth'], lore: 'Gross transgressions. Top-down in presentation.' },
  { key: 'ithm', name: 'Ithm', layer: 'prohibition', biome: ['theological', 'philosophical'], rules: { onReceive: 'amplify', propagateTo: 'adjacent' }, capacity: 3, affinities: ['guilt-chain'], conflicts: ['humility'], lore: 'Sin/guilt-bearing wrong.' },
  { key: 'baghya', name: 'Baghya', layer: 'prohibition', biome: ['theological', 'philosophical'], rules: { onReceive: 'amplify', propagateTo: 'adjacent' }, capacity: 3, affinities: ['ithm'], conflicts: ['justice'], lore: 'Transgression against others / overreach.' },
  { key: 'shirk', name: 'Shirk', layer: 'prohibition', biome: ['theological'], rules: { onReceive: 'amplify', propagateTo: 'all' }, capacity: 5, affinities: ['persona'], conflicts: ['ikhlas', 'tawheed'], lore: 'Association, the root distortion. Bottom-up causation.' },
  { key: 'qawl-bila-ilm', name: 'Qawl bila Ilm', layer: 'prohibition', biome: ['theological'], rules: { onReceive: 'amplify', propagateTo: 'adjacent' }, capacity: 3, affinities: ['shirk'], conflicts: ['humility', 'sabr'], lore: 'Speaking about Allah without knowledge.' },
  { key: 'sabr', name: 'Sabr', layer: 'insight', biome: ['theological', 'philosophical'], rules: { onReceive: 'gate', propagateTo: 'adjacent' }, capacity: 4, affinities: ['fitra', 'humility'], conflicts: ['hurry', 'premature-resolution'], lore: 'Musa-Khidr patience. Withholding judgment until the full picture emerges.' },
  { key: 'imagination-redirected', name: 'Imagination (Redirected)', layer: 'insight', biome: ['psychological'], rules: { onReceive: 'redirect', propagateTo: 'adjacent' }, capacity: 3, affinities: ['growth', 'reorientation'], conflicts: ['despair'], lore: 'A faculty that misfires or, redirected, serves growth.' },
  { key: 'naseeha-readiness', name: 'Naseeha Readiness', layer: 'insight', biome: ['psychological', 'theological'], rules: { onReceive: 'dampen', propagateTo: 'adjacent' }, capacity: 3, affinities: ['humility', 'fitra'], conflicts: ['persona', 'defensiveness'], lore: 'The precondition that makes correction land instead of bounce.' }
];

async function seed() {
  await initDb();
  const db = getDb();

  db.run(SCHEMA);

  const row = db.exec("SELECT COUNT(*) as count FROM node WHERE is_compound = 0");
  const count = row.length > 0 && row[0].values.length > 0 ? row[0].values[0][0] : 0;

  if (count === 0) {
    for (const n of NODES) {
      db.run(
        `INSERT INTO node (key, name, layer, biome_flags, signal_rules_json, capacity, affinities_json, conflicts_json, lore_text)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          n.key,
          n.name,
          n.layer,
          JSON.stringify(n.biome),
          JSON.stringify(n.rules),
          n.capacity,
          JSON.stringify(n.affinities),
          JSON.stringify(n.conflicts),
          n.lore
        ]
      );
    }
    console.log(`Seeded ${NODES.length} base nodes.`);
  }

  const compRow = db.exec("SELECT COUNT(*) as count FROM compound_definition");
  const compCount = compRow.length > 0 && compRow[0].values.length > 0 ? compRow[0].values[0][0] : 0;

  const sitRow = db.exec("SELECT COUNT(*) as count FROM situation");
  const sitCount = sitRow.length > 0 && sitRow[0].values.length > 0 ? sitRow[0].values[0][0] : 0;

  const SITUATIONS = [
    // ── Situation 5: Trap — The Invitation to Over-Pathologize ──
    {
      title: 'The Quiet Evening',
      biome: 'psychological',
      difficulty_tier: 'connection',
      is_trap: 1,
      body: {
        prompt: 'It is Wednesday evening. You are sitting on the couch after work, scrolling your phone. Nothing happened today that was unusual. You feel fine — neither good nor bad. A friend texts: "You seem off. Everything okay?" You wonder: should I look for the disruption? Am I in isolation without realizing it? Maybe the Persona is active and I don\'t know.',
        question: 'Something is wrong — but is it? Identify what\'s actually happening here.',
        scenarioType: 'trap',
        hint: 'Not every moment of stillness is a framework event.',
        signalInput: { entryNodes: [], strength: 0 }
      },
      correct: {
        requiredNodes: [],
        requiredEdges: [],
        expectedOutcome: 'stable',
        description: 'This is a trap. There is no disruption, no active persona, no isolation. The urge to pathologize a quiet evening is itself a Persona habit — the constructed self wanting to perform self-work.'
      }
    },
    // ── Situation 6: Persona Mode — The Ego-Satisfying Answer ──
    {
      title: 'The Argument You Won',
      biome: 'psychological',
      difficulty_tier: 'application',
      persona_mode: 1,
      body: {
        prompt: 'You were in a disagreement with a colleague. You made your points clearly, they stumbled, and by the end, everyone in the room was nodding at you. You felt a surge of satisfaction — you were right. Later that night, a quiet thought: "But was I right, or did I just sound right?"',
        question: 'The obvious answer is that you demonstrated competence. But what is actually active here?',
        scenarioType: 'trap',
        hint: 'The feeling of being right is the signal.',
        signalInput: { entryNodes: ['persona'], strength: 1 }
      },
      correct: {
        requiredNodes: ['persona', 'ego-driven-self-awareness'],
        requiredEdges: [],
        expectedOutcome: 'stable',
        description: 'Persona Mode trap. The satisfying feeling of "winning" is Persona performing. Ego-Driven Self-Awareness is using the victory to reinforce the false self.'
      }
    },
    // ── Situation 7: Mimic Question — Deliberately Misused Language ──
    {
      title: 'The Guilt That Wasn\'t a Chain',
      biome: 'psychological',
      difficulty_tier: 'connection',
      mimic_error_json: JSON.stringify({
        error: 'The prompt uses "guilt-chain" but the actual mechanism is Core Wound activation. Guilt Chain requires a cascade — this is a single injury being protected.',
        correctConcept: 'core-wound',
        misusedConcept: 'guilt-chain'
      }),
      body: {
        prompt: 'After the argument, he felt a familiar heaviness in his chest. His mind replayed a single moment: the look on her face when he said that thing. He has felt this same weight since he was a child — the belief that he is fundamentally disappointing. The guilt-chain has fired again, he thinks.',
        question: 'The prompt describes a framework concept but uses the wrong name. Identify the correct concept and deploy it.',
        scenarioType: 'mimic',
        hint: 'A single recurring pain is not a chain. A chain links multiple events.',
        signalInput: { entryNodes: ['core-wound'], strength: 2 }
      },
      correct: {
        requiredNodes: ['core-wound', 'persona'],
        requiredEdges: [{ from: 'core-wound', to: 'persona' }],
        expectedOutcome: 'stable',
        description: 'Mimic caught. The prompt says "guilt-chain" but this is Core Wound activation — a single old injury. Guilt Chain would require a cascade of linked events.'
      }
    },
    // ── Situation 8: Plot Twist ──
    {
      title: 'The Promotion That Wasn\'t',
      biome: 'psychological',
      difficulty_tier: 'application',
      reveal_schedule_json: JSON.stringify({
        twist: 'The promotion was never real. Your boss was testing your reaction. The disappointment you feel is the real signal — and it reveals something about what you were actually seeking.'
      }),
      body: {
        prompt: 'You have been passed over for a promotion you were certain you deserved. You feel the sting of rejection. Your first instinct is to isolate.',
        question: 'Set up the initial board. What fires first?',
        scenarioType: 'scenario-analysis',
        hint: 'The initial disruption is clear, but the real test is what happens next.',
        signalInput: { entryNodes: ['disruption'], strength: 1 }
      },
      correct: {
        requiredNodes: ['disruption', 'isolation', 'sabr', 'reorientation'],
        requiredEdges: [
          { from: 'disruption', to: 'isolation' },
          { from: 'isolation', to: 'sabr' },
          { from: 'sabr', to: 'reorientation' }
        ],
        expectedOutcome: 'stable',
        description: 'The twist drops mid-resolution. The promotion was a test — your disappointment reveals your attachment. Sabr holds the board stable through the reveal.'
      }
    },
    // ── Situation 1: Conceptual Recognition — The Entry Shock ──
    {
      title: 'The Unexpected Layoff',
      biome: 'psychological',
      difficulty_tier: 'isolation',
      body: {
        prompt: 'You have been unexpectedly laid off from a job you held for 8 years. The news came via a 5-minute Zoom call with HR. You feel a mix of shame, relief, and numbness. Your sense of identity — built around being "the reliable one" at this company — has fractured.',
        question: 'Which framework concept describes the entry mechanism here? Place the correct node and wire it to the stage that follows.',
        scenarioType: 'concept-recognition',
        hint: 'What breaks equilibrium first?',
        signalInput: { entryNodes: ['disruption'], strength: 1 }
      },
      correct: {
        requiredNodes: ['disruption', 'isolation'],
        requiredEdges: [{ from: 'disruption', to: 'isolation' }],
        expectedOutcome: 'stable',
        description: 'Disruption enters (the layoff shock). Isolation follows naturally as withdrawal to process.'
      }
    },

    // ── Situation 2: Concept Recognition — The Mask ──
    {
      title: 'The Mask That Speaks',
      biome: 'psychological',
      difficulty_tier: 'connection',
      body: {
        prompt: 'She noticed that her "professional confidence" — the calm, capable face she wore in every meeting — felt increasingly hollow. The compliment that should have landed ("You handled that crisis so well") left her feeling like a fraud. The constructed self was doing the work. The real self was somewhere underneath, watching.',
        question: 'Which framework node is active here? Add it to the board and connect it to its structural origin.',
        scenarioType: 'concept-recognition',
        hint: 'The constructed self that intercepts awareness.',
        signalInput: { entryNodes: ['persona'], strength: 2 }
      },
      correct: {
        requiredNodes: ['persona', 'core-wound'],
        requiredEdges: [{ from: 'core-wound', to: 'persona' }],
        expectedOutcome: 'stable',
        description: 'Persona is the active mask. Core Wound is its origin — the Persona formed to protect the wound.'
      }
    },

    // ── Situation 3: Scenario Analysis — The Guilt Spiral ──
    {
      title: 'The Missed Deadline',
      biome: 'psychological',
      difficulty_tier: 'application',
      body: {
        prompt: 'Ali missed a project deadline for the first time in three years. His manager said nothing, but Ali cannot stop replaying the moment. He feels a knot in his stomach that won\'t dissolve. The thought loop is: "I am unreliable. I let everyone down. This proves I was never really competent." He has started working longer hours, not because the project needs it, but to prove the inner accusation wrong.',
        question: 'Build the framework chain that describes what is happening. Identify the entry mechanism, the downstream cascade, and what counterweight is missing.',
        scenarioType: 'scenario-analysis',
        signalInput: { entryNodes: ['guilt-chain'], strength: 2 }
      },
      correct: {
        requiredNodes: ['guilt-chain', 'ego-driven-self-awareness', 'ikhlas'],
        requiredEdges: [
          { from: 'guilt-chain', to: 'ego-driven-self-awareness' },
        ],
        expectedOutcome: 'stable',
        description: 'Guilt Chain fires from the missed deadline. Ego-Driven Self-Awareness uses the guilt to fuel performance (working longer to prove competence). Ikhlas is the missing counterweight that would break the performance trap.'
      }
    },

    // ── Situation 4: Scenario Analysis — The Friendship Fracture ──
    {
      title: 'The Friendship Fracture',
      biome: 'psychological',
      difficulty_tier: 'application',
      body: {
        prompt: 'Two close friends, Karim and Zayd, had a falling out over a misunderstanding. Weeks passed. Karim felt wronged and isolated himself. He replayed the argument constantly, each time finding new reasons he was right. The isolation, instead of healing, hardened into resentment. He told himself he had moved on — but a small voice inside knew he hadn\'t.',
        question: 'Trace the lifecycle: identify where Karim is stuck, what he needs to reach the next stage, and what virtue is required to keep the board stable.',
        scenarioType: 'scenario-analysis',
        signalInput: { entryNodes: ['disruption'], strength: 1 }
      },
      correct: {
        requiredNodes: ['disruption', 'isolation', 'sabr', 'reorientation'],
        requiredEdges: [
          { from: 'disruption', to: 'isolation' },
          { from: 'isolation', to: 'sabr' },
          { from: 'sabr', to: 'reorientation' }
        ],
        expectedOutcome: 'stable',
        description: 'Disruption enters (the argument). Isolation follows (withdrawal). Without Sabr, the isolation festers into resentment. Sabr withholds premature resolution and allows the Reorientation to be genuine.'
      }
    }
  ];

  // ── Floor 8: Fog situation ──────────────────────────────
  const FOG_SITUATION = {
    title: 'The Open Door',
    biome: 'psychological',
    difficulty_tier: 'application',
    reveal_schedule_json: JSON.stringify({
      fog: true,
      stages: [
        { step: 0, reveal: 'You have been offered a new job in a different city. The offer is good. Yet you feel a strange dread.', signalInput: { entryNodes: ['disruption'], strength: 1 } },
        { step: 1, reveal: 'You have been stuck for two years. The dread is about leaving behind the Persona you built. This job offer is exposing something deeper.', signalInput: { entryNodes: ['persona'], strength: 2 } }
      ]
    }),
    body: {
      prompt: 'FOG SITUATION — Details will emerge in stages. Patience required.',
      question: 'Place Sabr on your board. Without Sabr, you cannot see the full picture.',
      scenarioType: 'scenario-analysis',
      hint: 'This situation unfolds in stages. Sabr withholds premature resolution.',
      signalInput: { entryNodes: ['disruption'], strength: 1 }
    },
    correct: {
      requiredNodes: ['disruption', 'persona', 'core-wound', 'sabr'],
      requiredEdges: [
        { from: 'disruption', to: 'persona' },
        { from: 'persona', to: 'core-wound' },
        { from: 'sabr', to: 'persona' }
      ],
      expectedOutcome: 'stable',
      description: 'The disruption enters (job offer). Stage 1 reveals the Persona is what is truly being disrupted. Core Wound is exposed. Sabr holds the board stable through the staged reveal.'
    }
  };

  // ── Floor 9: Biome-locked + cross-biome situations ──────
  const BIOME_SITUATIONS = [
    {
      title: 'The Prayer That Wasn\'t Answered',
      biome: 'theological',
      difficulty_tier: 'connection',
      body: {
        prompt: 'For months, you have prayed for a specific outcome — a healing, a provision, a sign. The prayer was sincere, the need was real, and yet nothing changed. Friends offer platitudes: "Maybe it wasn\'t meant to be," "Allah knows best." But the silence feels like an answer — and not the one you wanted. The temptation is to question Qadr itself, to wonder if the framework holds.',
        question: 'This is a theological situation. Deploy the nodes that stabilize a board in crisis of faith. What holds when the decree seems silent?',
        scenarioType: 'scenario-analysis',
        hint: 'Qadr does not change. What changes is your relationship to it.',
        signalInput: { entryNodes: ['qadr'], strength: 2 }
      },
      correct: {
        requiredNodes: ['qadr', 'al-asma', 'sabr', 'fitra'],
        requiredEdges: [
          { from: 'qadr', to: 'al-asma' },
          { from: 'al-asma', to: 'sabr' },
          { from: 'sabr', to: 'fitra' }
        ],
        expectedOutcome: 'stable',
        description: 'In the theological biome, Qadr is the entry. Al-Asma names anchor the meaning. Sabr withholds judgment. Fitra orients the moral compass. The board holds through faith, not explanation.'
      }
    },
    {
      title: 'The Moral Dilemma',
      biome: 'philosophical',
      difficulty_tier: 'application',
      body: {
        prompt: 'You discover that a close friend has been silently taking credit for your work. Exposing them would damage their career and your friendship. Staying silent would let them continue. The path is not clear — and every option seems to compromise something important.',
        question: 'This is a philosophical situation. Use the philosophical nodes to find the resolution path. What does the framework say when right and wrong are both costly?',
        scenarioType: 'scenario-analysis',
        hint: 'Distinguish the dilemma from the self. The ego wants a clean answer. Philosophy wants the right frame.',
        signalInput: { entryNodes: ['reorientation-question'], strength: 1 }
      },
      correct: {
        requiredNodes: ['reorientation-question', 'humility', 'ikhlas', 'ego-driven-self-awareness'],
        requiredEdges: [
          { from: 'reorientation-question', to: 'humility' },
          { from: 'humility', to: 'ikhlas' },
          { from: 'ego-driven-self-awareness', to: 'ikhlas' }
        ],
        expectedOutcome: 'stable',
        description: 'The Reorientation Question starts the inquiry. Humility checks the ego. Ego-Driven Self-Awareness identifies the self-interested reading. Ikhlas breaks through to sincerity.'
      }
    },
    {
      title: 'The Crisis That Crosses All Boundaries',
      biome: 'psychological',
      difficulty_tier: 'precision',
      is_cross_biome: 1,
      body: {
        prompt: 'Everything hit at once. A health scare (theological — why me?). A performance failure at work (psychological — the Persona is crumbling). An ethical question from a colleague (philosophical — what is the right response?). Each dimension demands a different lens, but the situation is one. Your board must hold across all three biomes simultaneously.',
        question: 'Cross-biome situation. Your board must work in theological, psychological, AND philosophical contexts. Deploy nodes that are valid across all three.',
        scenarioType: 'scenario-analysis',
        hint: 'Cross-biome nodes: Fitra, Sabr, Humility work in all three. Specialized nodes may conflict.',
        signalInput: { entryNodes: ['disruption'], strength: 2 }
      },
      correct: {
        requiredNodes: ['disruption', 'fitra', 'sabr', 'humility'],
        requiredEdges: [
          { from: 'disruption', to: 'fitra' },
          { from: 'fitra', to: 'sabr' },
          { from: 'sabr', to: 'humility' }
        ],
        expectedOutcome: 'stable',
        description: 'Cross-biome survival: Disruption enters. Fitra reads it without Persona interference. Sabr withholds premature resolution. Humility keeps the board from tipping into ego. These four nodes work in ALL biomes.'
      }
    }
  ];

  if (sitCount === 0) {
    const allSits = [...SITUATIONS, FOG_SITUATION, ...BIOME_SITUATIONS];
    for (const s of allSits) {
      db.run(
        `INSERT INTO situation (title, biome, difficulty_tier, body_json, correct_resolution_json, is_trap, persona_mode, mimic_error_json, reveal_schedule_json, is_cross_biome)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          s.title,
          s.biome,
          s.difficulty_tier,
          JSON.stringify(s.body),
          JSON.stringify(s.correct),
          s.is_trap || 0,
          s.persona_mode || 0,
          s.mimic_error_json || null,
          s.reveal_schedule_json || null,
          s.is_cross_biome || 0
        ]
      );
    }
    console.log(`Seeded ${allSits.length} situations (includes Floor 8 fog + Floor 9 biomes).`);
  }

  // ── Compound Definitions ────────────────────────────
  const COMPOUNDS = [
    {
      a: 'guilt-chain', b: 'persona',
      key: 'self-concept-lock',
      name: 'Self-Concept Lock',
      desc: 'The Persona absorbs the Guilt Chain, fusing shame into identity. The self-concept becomes locked around a false narrative.',
      capacity: 4,
      rules: { onReceive: 'absorb', propagateTo: 'adjacent' },
      affinities: ['ego-driven-self-awareness'],
      conflicts: ['ikhlas', 'humility'],
      lore: 'A fused node — the person no longer distinguishes guilty feeling from guilty being.'
    },
    {
      a: 'disruption', b: 'fitra',
      key: 'clean-signal',
      name: 'Clean Signal',
      desc: 'Fitra reads Disruption without Persona interference — a rare moment of unmediated perception. The signal arrives clean.',
      capacity: 4,
      rules: { onReceive: 'stabilize', propagateTo: 'all' },
      affinities: ['growth', 'reorientation'],
      conflicts: ['persona', 'ego-driven-self-awareness'],
      lore: 'When Fitra catches the shock before the Persona spins it.'
    },
    {
      a: 'ego-driven-self-awareness', b: 'ikhlas',
      key: 'performance-detector',
      name: 'Performance Detector',
      desc: 'Ikhlas applied to Ego-Driven Self-Awareness creates a detector that rings when action is for show. Inverts performative signals.',
      capacity: 3,
      rules: { onReceive: 'invert', propagateTo: 'adjacent' },
      affinities: ['humility'],
      conflicts: ['persona'],
      lore: 'The internal polygraph — catches the self performing for itself.'
    },
    {
      a: 'persona', b: 'core-wound',
      key: 'wound-awareness-mask',
      name: 'Wound-Awareness Mask',
      desc: 'The Persona becomes conscious of its own origin but continues to protect the wound — now with even more sophistication.',
      capacity: 4,
      rules: { onReceive: 'gate', propagateTo: 'adjacent' },
      affinities: ['guilt-chain'],
      conflicts: ['fitra', 'ikhlas'],
      lore: 'A Persona that knows it is a Persona is still a Persona — and now a better one.'
    },
    {
      a: 'humility', b: 'fitra',
      key: 'grounded-compass',
      name: 'Grounded Compass',
      desc: 'Humility clears the channel for Fitra. The moral compass no longer has to fight through ego noise.',
      capacity: 5,
      rules: { onReceive: 'dampen', propagateTo: 'all' },
      affinities: ['sabr', 'ikhlas'],
      conflicts: ['ego-driven-self-awareness', 'persona'],
      lore: 'The compass that points true because it is not being pulled by the needle of self.'
    },
    {
      a: 'sabr', b: 'reorientation',
      key: 'genuine-pivot',
      name: 'Genuine Pivot',
      desc: 'Sabr withholds the Reorientation until the full picture is visible. The pivot lands instead of misfiring.',
      capacity: 4,
      rules: { onReceive: 'redirect', propagateTo: 'adjacent' },
      affinities: ['growth', 'self-actualization'],
      conflicts: ['ego-driven-self-awareness', 'guilt-chain'],
      lore: 'The difference between a change that lasts and a change that reverses.'
    },
    {
      a: 'isolation', b: 'growth',
      key: 'healed-integration',
      name: 'Healed Integration',
      desc: 'Isolation that leads to genuine Growth rather than festering has been integrated into the self-structure.',
      capacity: 4,
      rules: { onReceive: 'stabilize', propagateTo: 'adjacent' },
      affinities: ['self-actualization', 'reorientation'],
      conflicts: ['persona'],
      lore: 'The wound that became wisdom.'
    },
    {
      a: 'ego-driven-self-awareness', b: 'humility',
      key: 'sa-humility-matrix',
      name: 'SA×Humility Matrix',
      desc: 'The pair held together — awareness of the ego plus the humility not to trust it. The most balanced compound node.',
      capacity: 5,
      rules: { onReceive: 'gate', propagateTo: 'all' },
      affinities: ['fitra', 'ikhlas'],
      conflicts: ['persona', 'core-wound'],
      lore: 'The mature configuration: knowing your blind spots and not pretending you don\'t have them.'
    },

    // ── Floor 9: Thinker Lenses ─────────────────────────────
    {
      a: 'qadr', b: 'al-asma',
      key: 'lens-ibn-taymiyyah',
      name: 'Ibn Taymiyyah Lens',
      desc: 'Sharpens theological causation. Amplifies signals through theological nodes.',
      capacity: 3,
      rules: { onReceive: 'amplify', propagateTo: 'all' },
      affinities: ['qadr', 'al-asma', 'fitra'],
      conflicts: ['persona', 'ego-driven-self-awareness'],
      lore: 'Causation runs to the divine. Trace every disruption back to its source.'
    },
    {
      a: 'humility', b: 'ikhlas',
      key: 'lens-kant',
      name: 'Kant Lens',
      desc: 'Applies the Categorical Imperative test. Gates signals that serve ego.',
      capacity: 3,
      rules: { onReceive: 'gate', propagateTo: 'adjacent' },
      affinities: ['ikhlas', 'humility'],
      conflicts: ['persona', 'guilt-chain'],
      lore: 'Would you will this as a universal law? If not, the board is compromised.'
    },
    {
      a: 'persona', b: 'core-wound',
      key: 'lens-jung',
      name: 'Jung Lens',
      desc: 'Surfaces shadow dynamics. Amplifies persona-adjacent signals.',
      capacity: 3,
      rules: { onReceive: 'amplify', propagateTo: 'adjacent' },
      affinities: ['persona', 'core-wound', 'ego-driven-self-awareness'],
      conflicts: ['ikhlas', 'fitra'],
      lore: 'The shadow does not vanish when ignored. It grows. Look at what the Persona hides.'
    },
    {
      a: 'disruption', b: 'reorientation',
      key: 'lens-frankl',
      name: 'Frankl Lens',
      desc: 'Forces meaning-orientation. Redirects disruption through reorientation.',
      capacity: 3,
      rules: { onReceive: 'redirect', propagateTo: 'adjacent' },
      affinities: ['reorientation', 'growth', 'self-actualization'],
      conflicts: ['isolation', 'despair'],
      lore: 'Between stimulus and response there is a space. In that space is our power to choose.'
    },
    {
      a: 'guilt-chain', b: 'self-actualization',
      key: 'lens-maltz',
      name: 'Maltz Lens',
      desc: 'Reframes self-concept mechanics. Inverts guilt into self-correction.',
      capacity: 3,
      rules: { onReceive: 'invert', propagateTo: 'adjacent' },
      affinities: ['self-actualization', 'growth'],
      conflicts: ['guilt-chain', 'persona'],
      lore: 'The self-image can be revised. Guilt is not identity — it is feedback.'
    },
  ];

  if (compCount === 0) {
    for (const c of COMPOUNDS) {
      db.run(
        `INSERT INTO compound_definition (node_a_key, node_b_key, name, compound_key, description, capacity, signal_rules_json, affinities_json, conflicts_json, lore_text)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          c.a, c.b, c.name, c.key, c.desc,
          c.capacity, JSON.stringify(c.rules),
          JSON.stringify(c.affinities), JSON.stringify(c.conflicts), c.lore
        ]
      );

      const nodeLayer = c.key.startsWith('lens-') ? 'lens' : 'compound';
      db.run(
        `INSERT INTO node (key, name, layer, biome_flags, signal_rules_json, capacity, affinities_json, conflicts_json, lore_text, is_compound)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          c.key, c.name, nodeLayer,
          JSON.stringify(['psychological', 'theological', 'philosophical']),
          JSON.stringify(c.rules),
          c.capacity,
          JSON.stringify(c.affinities),
          JSON.stringify(c.conflicts),
          c.lore
        ]
      );
    }
    const lensCount = COMPOUNDS.filter(c => c.key.startsWith('lens-')).length;
    console.log(`Seeded ${COMPOUNDS.length - lensCount} compounds and ${lensCount} lenses.`);
  }

  // ── Achievements ──────────────────────────────────────────
  const achRow = db.exec("SELECT COUNT(*) as count FROM achievement");
  const achCount = achRow.length > 0 && achRow[0].values.length > 0 ? achRow[0].values[0][0] : 0;

  const ACHIEVEMENTS = [
    { key: 'first-correct', name: 'First Light', desc: 'Achieve a correct verdict for the first time.', hidden: 0, criteria: { type: 'correctCount', threshold: 1 } },
    { key: 'streak-3', name: 'Threefold', desc: 'Reach a streak of 3 consecutive correct resolutions.', hidden: 0, criteria: { type: 'streak', threshold: 3 } },
    { key: 'master-crafter', name: 'Master Crafter', desc: 'Forge your first compound node.', hidden: 0, criteria: { type: 'craftCount', threshold: 1 } },
    { key: 'calibrated', name: 'Well Calibrated', desc: 'Achieve a calibration score of 0.8 or higher with at least 5 calibrations.', hidden: 1, criteria: { type: 'calibrationScore', threshold: 0.8, minCount: 5 } },
    { key: 'partial-scholar', name: 'Partial Scholar', desc: 'Receive 5 partial verdicts.', hidden: 1, criteria: { type: 'partialCount', threshold: 5 } },
    { key: 'decay-survivor', name: 'Decay Survivor', desc: 'Have a node that reaches 0 strength and recovers.', hidden: 1, criteria: { type: 'decayRecovery', threshold: 1 } },
    { key: 'journal-keeper', name: 'Journal Keeper', desc: 'Write 10 journal entries.', hidden: 1, criteria: { type: 'journalCount', threshold: 10 } },
  ];

  if (achCount === 0) {
    for (const a of ACHIEVEMENTS) {
      db.run(
        `INSERT INTO achievement (key, name, description, hidden, criteria_json)
         VALUES (?, ?, ?, ?, ?)`,
        [a.key, a.name, a.desc, a.hidden, JSON.stringify(a.criteria)]
      );
    }
    console.log(`Seeded ${ACHIEVEMENTS.length} achievements.`);
  }

  // ── Random Events ─────────────────────────────────────────
  const evRow = db.exec("SELECT COUNT(*) as count FROM random_event");
  const evCount = evRow.length > 0 && evRow[0].values.length > 0 ? evRow[0].values[0][0] : 0;

  const EVENTS = [
    { key: 'xp-double', name: 'Double or Nothing', desc: 'XP from this round is doubled!', weight: 2, effect: { type: 'xp_mult', value: 2 } },
    { key: 'xp-half', name: 'Restraint', desc: 'XP from this round is halved. A reminder: this work is not about accumulation.', weight: 1, effect: { type: 'xp_mult', value: 0.5 } },
    { key: 'sudden-pressure', name: 'Sudden Pressure', desc: 'Time pressure spikes. You answered just in time.', weight: 1.5, effect: { type: 'time_pressure', value: 30 } },
    { key: 'defend', name: 'Defend Your Answer', desc: 'The system challenges your last answer. You must re-resolve with a different board.', weight: 1, effect: { type: 'defend', value: true } },
    { key: 'resource-windfall', name: 'Windfall', desc: 'You found resources unexpectedly. +3 resources.', weight: 1.5, effect: { type: 'resources', value: 3 } },
    { key: 'resource-tax', name: 'Tithe', desc: 'A资源的 tax is levied. -1 resource.', weight: 1, effect: { type: 'resources', value: -1 } },
  ];

  if (evCount === 0) {
    for (const e of EVENTS) {
      db.run(
        `INSERT INTO random_event (key, name, description, effect_json, weight)
         VALUES (?, ?, ?, ?, ?)`,
        [e.key, e.name, e.desc, JSON.stringify(e.effect), e.weight]
      );
    }
    console.log(`Seeded ${EVENTS.length} random events.`);
  }

  saveDb();
  console.log(`Seed complete.`);
  closeDb();
}

seed().catch(err => { console.error(err); process.exit(1); });
