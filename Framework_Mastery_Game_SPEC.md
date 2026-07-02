# The Inner Architecture — Framework Mastery Game

> A living-systems learning game built on the Complete Lifecycle Framework.
> Collect the pieces of the self. Wire them together. Deploy them against the situations life throws. Watch your configuration hold — or collapse.

---

## 0. Document Purpose

This is the master design + technical specification for a web application that turns the Complete Lifecycle Framework into a playable, competitive, endlessly replayable system for **deep internalization** — not memorization.

The goal is not to test whether you can name a concept. It is to test whether you can *deploy* the framework as a living lens under pressure, ambiguity, and time.

Built for a single developer to start. Local database first (SQLite), Supabase migration later. Dark theme throughout. Ionicons for iconography.

---

## 1. Design Philosophy — Why This Shape

The framework is not linear. In real life, Qadr lands, Fitra responds, the Persona intercepts, Ego-Driven Self-Awareness fluctuates, the Guilt Chain fires — all at once, all pulling on each other. A quiz cannot test that. A **living system** can.

Three principles drive every design decision:

1. **Emergence over instruction.** You are never handed the interactions between concepts. You earn the components and *discover* what they do together. The map is drawn by walking it.
2. **Configuration over recall.** Mastery is shown by how you *wire* the framework, not by what you can recite. A correct answer with a fragile board is a warning, not a win.
3. **Calibration over correctness.** The best players are not just right — they *know* when they are right and when they are guessing. Self-awareness about one's own understanding is itself a framework concept, so the game scores it directly.

---

## 2. Lore & Framing

You are a **Muhasib** — one who practices *muhasaba*, the accounting of the self.

The game world is the inner architecture of a human being. Every node you collect is a real component of that architecture. Every situation you face is a moment where the self is tested and either holds its shape or fractures.

You begin with almost nothing — a dim compass (Fitra) and the faint awareness that something built itself inside you without your permission (the Persona). As you play, you excavate the deeper structure: the decree beneath events, the anchor beneath meaning, the wound beneath the mask.

The lore is not decoration. Every narrative beat maps to a real framework concept, so absorbing the story *is* absorbing the framework. Progression through the world = progression through self-knowledge.

**Tone:** contemplative, sharp, a little unsettling. The game should occasionally make you uncomfortable — because the framework does.

**Antagonist:** there is no external villain. The opposition is always the **Persona's seduction** — the ego-satisfying answer that feels right and is the failure mode. You are your own final boss.

---

## 3. The Node Library (Framework Content)

Nodes are the atomic units. Each is a real framework concept with mechanical properties. They are grouped by **layer**, and each belongs to one or more **biomes** (see §7).

### 3.1 Foundation Layer
| Node | Role | Biome |
|---|---|---|
| **Qadr** (Divine Decree) | The source layer. Every situation ultimately originates here. | Theological |
| **Al-Asma** (Allah's Names) | The anchor. Provides meaning-orientation when a board destabilizes. | Theological |

### 3.2 Compass Layer
| Node | Role | Biome |
|---|---|---|
| **Fitra** (Innate Nature) | The moral compass. Signals dissonance before the intellect explains it. | Theological / Psychological |

### 3.3 Structure Layer
| Node | Role | Biome |
|---|---|---|
| **Persona** | The constructed self. Intercepts signals; can absorb awareness as cover. | Psychological |
| **Core Wound** | The founding injury the Persona formed to protect. | Psychological |

### 3.4 Cycle Layer (the Lifecycle)
| Node | Role | Biome |
|---|---|---|
| **Disruption** | The entry shock that breaks equilibrium. | Psychological |
| **Isolation** | Withdrawal following disruption; can heal or fester. | Psychological |
| **Reorientation** | The pivot point where direction is chosen. | Psychological / Philosophical |
| **Growth** | Genuine structural change. | Psychological |
| **Self-Actualization** | The oriented endpoint — real or falsified. | Psychological / Philosophical |

### 3.5 Mechanism Layer
| Node | Role | Biome |
|---|---|---|
| **Guilt Chain** | The cascade linking action, signal, and self-concept. | Psychological |
| **Ego-Driven Self-Awareness** | Awareness in service of the ego rather than truth. | Psychological / Philosophical |
| **Humility** | The counterweight. Pairs with Self-Awareness in a matrix. | Theological / Philosophical |
| **Ikhlas** (Sincerity) | The internal test. Breaks deceptive performance. | Theological |
| **Reorientation Question** | The anchoring prompt that redirects the self. | Philosophical |

### 3.6 Desire-Interception Layer (five ascending levels)
| Node | Level | Biome |
|---|---|---|
| **Shahwa** | 1 — raw appetite | Psychological |
| *(intermediate levels — see framework)* | 2–4 | Psychological / Theological |
| **Mahabba** | 5 — love, the redeemed endpoint | Theological |

> Note to self during build: fill the three intermediate desire nodes from the master framework doc so this ladder is complete.

### 3.7 Prohibition Layer (Surah Al-A'raf 7:33)
| Node | Role | Biome |
|---|---|---|
| **Fawahish** | Gross transgressions. | Theological |
| **Ithm** | Sin/guilt-bearing wrong. | Theological / Philosophical |
| **Baghya** | Transgression against others / overreach. | Theological / Philosophical |
| **Shirk** | Association — the root distortion. | Theological |
| **Qawl bila 'ilm** | Speaking about Allah without knowledge. | Theological |

> Directionality matters mechanically: top-down in presentation, bottom-up in causation and correction. This becomes a wiring rule (§4.3).

### 3.8 Insight Layer (special / rare nodes)
| Node | Role | Biome |
|---|---|---|
| **Sabr** (Musa–Khidr patience) | Withholding judgment until the full picture emerges. | Theological / Philosophical |
| **Imagination (Redirected)** | A faculty that misfires or, redirected, serves growth. | Psychological |
| **Naseeha Readiness** | The precondition that makes correction land instead of bounce. | Psychological / Theological |

### 3.9 Thinker Lenses (modifier nodes)
Rare modifier nodes that change how a board resolves. Earned deep in each biome.
- **Ibn Taymiyyah Lens** — sharpens theological causation.
- **Kant Lens** — applies the Categorical Imperative test to any action node.
- **Jung Lens** — surfaces the Persona / shadow dynamics.
- **Frankl Lens** — forces the meaning-orientation reading of Disruption.
- **Maltz Lens** — reframes the self-concept mechanics of the Guilt Chain.

---

## 4. Node Mechanics

### 4.1 Not a Grid — a Circuit
Pure Conway rules (alive/dead by neighbor count) are too crude for the framework. Nodes connect through **directional, weighted edges** — a circuit board, not a cellular grid. A signal enters, propagates along edges according to weights and node rules, and produces a resolution state.

### 4.2 Node Properties
Each node carries:
- **State:** dormant / active / overloaded / collapsed
- **Signal rules:** what it does to an incoming signal (amplify, dampen, invert, gate, redirect)
- **Capacity:** how much signal before it overloads
- **Affinities / conflicts:** nodes it strengthens or destabilizes
- **Biome behavior:** some nodes behave differently depending on the active biome (§7)

### 4.3 Wiring Rules (learnable, not given)
Correct configurations reflect real framework logic. Examples the player must *discover*:
- Prohibition nodes correct **bottom-up** — a board that tries to fix Shirk by starting at Fawahish will misfire.
- **Ikhlas** placed downstream of **Persona** can catch the "conscious performance as cover" trap; placed upstream it does nothing.
- **Sabr** gates premature resolution — boards without it resolve too fast and fail Fog-of-War situations (§9.6).
- **Humility** without **Ego-Driven Self-Awareness** on the board leaves a blind spot; the pair forms the SA×Humility matrix.

### 4.4 Overload & Collapse
Feed a node more signal than its capacity and it overloads, then collapses — taking connected nodes down in a chain reaction. After a failed situation you **watch the collapse replay** and see the exact node where your understanding broke. This replay is the core learning moment.

---

## 5. Crafting & Compound Nodes

Master two nodes individually (proven through play) and you **unlock the ability to craft their interaction** as a new compound node.

- Combinations are **never listed**. You find them.
- Example discoveries: `Guilt Chain + Persona → Self-Concept Lock`; `Disruption + Fitra → Clean Signal`; `Ego-Driven Self-Awareness + Ikhlas → Performance Detector`.
- Crafted nodes are more powerful but more fragile — they demand correct wiring or they collapse faster.
- A **crafting log** records what you've discovered (but never what remains — no completion bar for combos).

---

## 6. Decks

A **deck** is a saved, configured board — your reusable answer-instrument.

- Different situations demand different decks. A deck tuned for a Disruption crisis will misfire on a Shirk-root scenario.
- Building a **universal deck** that handles everything is the long-game endgame (and is arguably impossible — which is the point).
- Decks have a **node budget**. Fewer nodes used to correctly resolve a situation = efficiency bonus (§12).
- Decks can be **named, cloned, and forked** so you can experiment without losing a working build.

---

## 7. Biomes (Dimensions)

The framework's three source-worlds. You move between them freely; some content only appears in one.

| Biome | Source Material | Character |
|---|---|---|
| **Theological** | Islamic theology, Quranic integration, Ibn Taymiyyah | Causation runs to Qadr; prohibition logic dominant |
| **Psychological** | Jung, Frankl, Maltz | Persona/wound/cycle mechanics dominant |
| **Philosophical** | Kant, Ibn Taymiyyah's reasoning | Distinction-drawing and imperative tests dominant |

- Some **nodes behave differently** per biome (e.g., Reorientation reads as "meaning choice" in Psychological, "moral choice" in Theological).
- Some **situations only spawn in a biome**, so avoiding a biome leaves permanent blind spots.
- **Cross-biome situations** (rare, hard) require a deck that holds coherent across all three.

---

## 8. Game Modes & The Progression Spine

### 8.1 The Four Competencies (soft phases, not a locked track)
Progression is discovery-driven, but four competencies underlie everything:

1. **Isolation** — each concept razor-sharp alone (MCQ / Concept Recognition)
2. **Connection** — how pieces interact (Causal Chain Mapping, Pattern Completion)
3. **Application** — real-world mess (Scenario Analysis, Reverse Engineering)
4. **Precision** — the hardest edges (Distinction Problems)

> These are **not** presented as Levels 1–4. The Emergent Difficulty engine (§8.3) may throw a Precision-tier distinction problem at you early if you're cruising. The competencies are what the system *reads*, not a syllabus you *climb*.

### 8.2 Question / Challenge Types
- **Concept Recognition** — identify the stage/mechanism from a description.
- **Scenario Analysis** — map a short human story onto the framework; find the stage, failure mode, whether the Persona is active, where Ikhlas breaks.
- **Causal Chain Mapping** — given start + end, trace the path and mark where deviation happens.
- **Distinction Problems** — two near-identical situations, fundamentally different; name which and why.
- **Pattern Completion** — framework sequence with a gap; supply what's missing (IQ-style).
- **Reverse Engineering** — given a present state, work backward to the root cause.

### 8.3 Emergent Difficulty
No fixed 1-2-3-4 ramp. The engine reads your recent pattern (accuracy, calibration, node efficiency, biome coverage) and pushes you into unexplored or weak territory. Cruising gets you ambushed with harder tiers; struggling pulls the difficulty back without announcing it.

### 8.4 Permadeath Mode (optional)
One wrong answer → full run reset. Massive XP multiplier. For players who want the framework under maximum pressure.

---

## 9. Unpredictable Mechanics

Predictable gamification becomes background noise. These keep the player off-balance:

### 9.1 Confidence Betting
Before every answer, wager points on your certainty. High bet + wrong = big loss; low bet + right = small gain. Feeds the **Calibration Score** (§12.4). This is the meta-heart of the game.

### 9.2 Trap Questions
Some questions have **no correct answer**, or the obvious answer is wrong by design. The test is recognizing when to call it out instead of picking.

### 9.3 Persona Mode
Questions engineered so the **ego-satisfying answer feels right** but is the framework's failure mode. Tests whether you catch yourself being seduced. Thematically, this is the game's only true antagonist.

### 9.4 Plot Twists
Mid-question, new information drops and changes everything. You committed — now adapt or lose.

### 9.5 Random Events
After any question, a wildcard can hit: points doubled/halved, sudden time pressure, difficulty spike, or a "defend your last answer" challenge.

### 9.6 Fog of War
Situation doesn't reveal everything upfront. Place initial nodes, then details emerge. Your deck adapts or breaks. (Boards without **Sabr** tend to resolve prematurely here.)

### 9.7 Node Mutations
Occasionally a node behaves slightly off-textbook — mirroring real life where concepts don't play out clean. You must notice and adjust.

### 9.8 Revenge Rounds
The system remembers your weak spots and ambushes you with them when you least expect it.

### 9.9 Mimic Questions
The prompt **deliberately misuses framework language**. Catch the error before answering, or you've validated a falsehood.

---

## 10. Multiplayer & Competition

### 10.1 Simultaneous Situation
The same situation drops for all players at once. Each deploys their own deck. Scoring blends **accuracy + efficiency + speed** (§12).

### 10.2 Ghost Replays
After a round, watch how the **top scorer's board** resolved the same situation — placement and connections visible, reasoning hidden. You reverse-engineer *why it worked*.

### 10.3 Tournament Mode
Bracket elimination. Situations harden each round. Last player standing wins. Async-friendly — submit your deck within a time window.

### 10.4 Head-to-Head + Sabotage Cards
In PvP, inject a complication into your opponent's scenario mid-round. They adapt live or fracture.

### 10.5 Daily Challenge
One global situation per day, single attempt, leaderboard resets daily.

### 10.6 Mentor Mode
At a threshold level, design custom situations for other players. **Your situation design is itself scored** — genuinely challenging, or merely confusing? This closes the loop: teaching the framework proves you own it.

---

## 11. Growth, Retention & Anti-Stagnation

### 11.1 XP & Leveling
XP per correct answer; harder challenge types pay more. Level titles map to the framework itself:
`Fitra Awakened → Persona Confronted → Guilt Chain Broken → Reorientation Navigator → SA×Humility Balanced → Ikhlas Anchored → Muhasib`.

### 11.2 Streaks
Consecutive correct answers multiply XP; a miss resets. Punishes autopilot.

### 11.3 Hidden Achievements
No list. You don't know they exist until triggered (e.g., catch three Persona Mode traps in a row). You never learn the triggers in advance.

### 11.4 Resource Scarcity
Hints cost resources; resources arrive unpredictably. Sometimes rich, sometimes starving and answering blind.

### 11.5 Decay System
Nodes unused for a while lose strength. Forces revisiting concepts or watching the deck weaken. Directly fights stagnation and mirrors how un-practised self-knowledge fades.

### 11.6 Framework Journal
After each round, write a one-line reflection. The system tracks whether reflections **improve over time** — a hidden scoring layer, and a real muhasaba practice.

### 11.7 Building
As you master concepts, build your own framework diagrams/connections. The system checks whether your builds are **structurally sound** against the real framework logic.

---

## 12. Scoring Model

A situation resolution produces a composite score:

### 12.1 Accuracy (core)
Did the board resolve the situation correctly? Partial credit for partially-correct chains.

### 12.2 Efficiency
`efficiency_bonus = f(1 / nodes_used)` for a correct resolution. Elegant minimal boards win over sprawling ones.

### 12.3 Speed
Time-to-resolution bonus, weighted lower than accuracy so speed never beats correctness.

### 12.4 Calibration Score (separate, persistent)
Tracks how well confidence bets match actual accuracy across all play. Reported **independently** of game score. The signature metric — best players know their own edges.

### 12.5 Reflection Score (hidden)
Trajectory of journal quality over time.

> Composite ranking = `w1·Accuracy + w2·Efficiency + w3·Speed`, with Calibration and Reflection shown as parallel tracks, not folded in. Tune weights in config.

---

## 13. Technical Architecture

### 13.1 Stack (proposed)
- **Frontend:** React + TypeScript, Vite. Canvas/SVG layer for the node-circuit board (consider React Flow or a custom canvas for edges + signal animation).
- **State:** lightweight store (Zustand) for board/session state.
- **Styling:** Tailwind, dark theme tokens (§13.4).
- **Icons:** **Ionicons** — install locally, do not hotlink.
- **Backend (phase 1):** local only. Node/Express or a thin Tauri/Electron shell if desktop-packaged.
- **DB (phase 1):** **SQLite** (via better-sqlite3 or Prisma). 
- **DB (phase 2):** **Supabase** (Postgres + Auth + Realtime for multiplayer). Schema written now to migrate cleanly.

### 13.2 Ionicons Setup
```bash
npm install ionicons
# then import icons locally, e.g.
# import { skullOutline, flashOutline, gitNetworkOutline } from 'ionicons/icons';
```
Bundle icons with the app; never depend on a CDN at runtime.

### 13.3 Realtime (phase 2)
Multiplayer simultaneous situations, ghost replays, tournaments, and sabotage cards run on Supabase Realtime channels. Design the situation-resolution payload to be replay-serializable from day one (store the full signal-propagation trace, not just the outcome).

### 13.4 Dark Theme Tokens
Match the existing framework document aesthetic:
- **Background:** `#0a0a0c`
- **Accent system:** amber / coral / red / purple / teal
- **Type:** Inter (UI), Spectral (long-form / lore), JetBrains Mono (data / traces), Amiri (Quranic / Arabic terms)
- Node states color-coded: dormant (muted), active (teal), overloaded (amber→coral), collapsed (red).

---

## 14. Data Model (SQLite now → Supabase later)

Written portable so migration is mechanical.

```sql
-- USERS
user(id, username, created_at, level, xp, calibration_score)

-- NODES (static framework content, seeded)
node(id, key, name, layer, biome_flags, signal_rules_json,
     capacity, affinities_json, conflicts_json, lore_text)

-- PLAYER PROGRESS
player_node(id, user_id, node_id, mastery_level, strength, last_used_at)  -- strength drives Decay
compound_node(id, user_id, node_a, node_b, name, discovered_at)           -- Crafting log

-- DECKS
deck(id, user_id, name, forked_from, node_budget, created_at)
deck_node(id, deck_id, node_id, x, y, state)
deck_edge(id, deck_id, from_node, to_node, weight, direction)

-- SITUATIONS
situation(id, title, biome, difficulty_tier, body_json, reveal_schedule_json,  -- reveal_schedule powers Fog of War
          correct_resolution_json, is_trap, author_user_id)                    -- author_user_id for Mentor Mode

-- PLAY
attempt(id, user_id, situation_id, deck_id, confidence_bet, accuracy,
        efficiency, speed_ms, composite_score, resolution_trace_json,          -- trace enables Ghost Replays
        created_at)
journal_entry(id, attempt_id, user_id, text, quality_score)                    -- Reflection Score

-- META
achievement(id, key, hidden, criteria_json)
user_achievement(id, user_id, achievement_id, unlocked_at)
random_event(id, key, effect_json)
daily_challenge(id, date, situation_id)
tournament(id, name, mode, status)
tournament_entry(id, tournament_id, user_id, round, deck_id, score, eliminated)
```

---

## 15. Build Roadmap

**Milestone 1 — Core Loop (single player, local)**
Node library seeded • board canvas with directional weighted edges • one situation type (Concept Recognition + Scenario Analysis) • signal propagation + collapse replay • SQLite persistence • dark theme + Ionicons.

**Milestone 2 — Depth**
Crafting/compound nodes • decks (save/fork/budget) • confidence betting + Calibration Score • Emergent Difficulty • XP/levels/streaks • Framework Journal.

**Milestone 3 — Unpredictability**
Trap / Persona Mode / Mimic questions • Plot Twists • Random Events • Fog of War • Node Mutations • Revenge Rounds • Decay • hidden achievements.

**Milestone 4 — Biomes & Progression Spine**
Three biomes with per-biome node behavior • cross-biome situations • Thinker Lenses • Permadeath mode.

**Milestone 5 — Multiplayer (Supabase migration)**
Auth + realtime • simultaneous situations • Ghost Replays • Daily Challenge • Tournaments • Sabotage Cards • Mentor Mode.

---

## 16. The North Star

Every mechanic must answer one question: **does this deepen genuine internalization of the framework, or is it noise?**

- Efficiency bonus → rewards true structural understanding, not spray-and-pray.
- Confidence betting → makes self-knowledge measurable.
- Collapse replays → turn failure into the sharpest teacher.
- Mentor Mode → the final proof of mastery is being able to teach it.
- Persona Mode → the framework's own warning, made playable: the answer that flatters you is the one to distrust.

The game is won not when you top a leaderboard, but when the framework has become the way you see — and you no longer need the game at all.
