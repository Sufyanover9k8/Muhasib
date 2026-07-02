# The Inner Architecture — The Tower (10 Incremental Versions)

> A build sequence for the Framework Mastery Game, dissected into 10 versions.
> Each version is a **complete, shippable floor**. Each floor stands on the one below it. **Nothing above ever requires demolishing what is below.**

Companion to: `Framework_Mastery_Game_SPEC.md` (the full design). This document is the *construction order*.

---

## How To Read This Tower

Every floor has the same five parts:

- **Adds** — the new playable/usable capability this version ships.
- **Load-Bearing Decisions** — what this floor *must* get right because higher floors will rest on it.
- **Schema Delta** — database changes, always **additive** (new tables/columns, never rewrites).
- **Done When** — the acceptance bar. If this isn't true, the floor isn't finished and you don't pour the next one.
- **Deliberately Not Yet** — scope guard. What we consciously leave for a later floor so this one stays clean.

**The one rule of the tower:** you never open a floor by tearing out a wall from the floor below. If a later feature needs a hook, that hook is poured into the earlier floor as **rebar** (see the Rebar Map, §Rebar) — placed early, sometimes unused for several floors, so the structure never has to be broken open.

---

## The Tower at a Glance

| Floor | Name | Core Capability | Migration Point |
|---|---|---|---|
| 1 | **Bedrock** | Node circuit board + signal propagation + collapse, one hardcoded situation | SQLite (local) |
| 2 | **The First Room** | Real situation engine, 2 question types, accuracy scoring | " |
| 3 | **Persistence of Self** | Decks (save/fork/budget) + per-node mastery tracking | " |
| 4 | **Emergence Begins** | Crafting / compound nodes from mastered pairs | " |
| 5 | **The Mirror** | Confidence betting + Calibration Score + XP / levels / streaks | " |
| 6 | **Living Structure** | Journal, Decay, hidden achievements, hints, Building mode | " |
| 7 | **The Shifting Rooms** | Trap / Persona / Mimic questions, Plot Twists, Random Events | " |
| 8 | **Fog & Mutation** | Fog of War, Node Mutations, Revenge Rounds, Emergent Difficulty, Permadeath | " |
| 9 | **The Three Wings** | Biomes with per-biome behavior, cross-biome situations, Thinker Lenses | " |
| 10 | **The Spire** | Multiplayer, Ghost Replays, Tournaments, Sabotage, Mentor, Daily | **Supabase** (migration) |

---

## Floor 1 — Bedrock

*The load-bearing foundation. Everything in the tower rests on the circuit and the trace.*

**Adds**
- The static **Node Library** seeded into the DB (all framework nodes from the SPEC: Qadr, Al-Asma, Fitra, Persona, Core Wound, the cycle nodes, mechanism nodes, prohibition nodes, desire ladder, insight nodes — even if only a subset are *playable* yet, they are all *seeded*).
- The **circuit board**: place nodes, draw **directional, weighted edges** (not a Conway grid).
- **Signal propagation**: a signal enters, flows along edges by weight and node rules, resolves.
- **Overload → collapse** with a **replay** of the chain reaction.
- **One hardcoded situation** to exercise the loop end-to-end.
- Dark theme (`#0a0a0c`, amber/coral/red/purple/teal), **Ionicons installed locally**, node states color-coded.
- SQLite persistence.

**Load-Bearing Decisions** *(this is where most rebar goes)*
- **The resolution trace is a full signal-propagation log, not just an outcome.** Store every step. *(Ghost Replays on Floor 10 are impossible to add later if the trace isn't captured from the start.)*
- **`node.biome_flags` exists now**, even though biomes don't behave differently until Floor 9.
- **Schema is portable / ANSI-flavored** so the Floor 10 Supabase move is mechanical, not a rewrite.
- Node property model (state, signal rules, capacity, affinities, conflicts) is set here and only *extended* afterward.

**Schema Delta**
```sql
node(id, key, name, layer, biome_flags, signal_rules_json,
     capacity, affinities_json, conflicts_json, lore_text)
board(id, created_at)                         -- transient play surface
board_node(id, board_id, node_id, x, y, state)
board_edge(id, board_id, from_node, to_node, weight, direction)
resolution(id, board_id, outcome, trace_json) -- trace_json = FULL propagation log (rebar for replays)
```

**Done When**
- You can place 3+ nodes, wire them, drop the hardcoded situation, and watch it resolve *or* collapse — with the collapse replay showing the exact failing node.
- Reloading the app restores the last board from SQLite.

**Deliberately Not Yet**
No scoring, no real situation content, no decks, no XP. Just the physics of the board and the fidelity of the trace.

---

## Floor 2 — The First Room

*The foundation becomes a game you can play a round of.*

**Adds**
- **Situation engine** reading real content from the DB.
- **Two question types**: **Concept Recognition** and **Scenario Analysis** (from the SPEC's six).
- **Accuracy scoring** with partial credit for partially-correct chains.
- Clear **win/lose resolution** tied to the board's output.

**Load-Bearing Decisions**
- `situation.body_json` is **flexible/open-ended** so later types (traps, fog reveals) slot in without a schema rewrite.
- Correct-resolution is stored as data (`correct_resolution_json`), so authored situations and (later) player-authored ones share one format.

**Schema Delta**
```sql
situation(id, title, difficulty_tier, body_json, correct_resolution_json)
attempt(id, user_id, situation_id, accuracy, composite_score,
        resolution_trace_json, created_at)   -- reuses the Floor 1 trace shape
```

**Done When**
- A player loads a real situation, deploys a board, and gets a correct/incorrect verdict with an accuracy number and the collapse replay on failure.

**Deliberately Not Yet**
Efficiency and speed scoring, decks, betting. One question resolving cleanly is the whole bar.

---

## Floor 3 — Persistence of Self

*Boards stop being disposable. The self starts to accumulate.*

**Adds**
- **Decks**: save, name, **clone/fork**, and reuse a configured board.
- **Node budget** per deck (fewer nodes for a correct resolution = future efficiency bonus).
- **Deck-vs-situation matching** feedback (a Disruption-tuned deck misfiring on a Shirk-root scenario).
- **Per-node mastery tracking** — the game now remembers which concepts you've proven.

**Load-Bearing Decisions**
- **`player_node` carries `strength` and `last_used_at` now** — unused until Floor 6, but the Decay system needs this history to exist from here. *(Rebar.)*
- **`mastery_level` per node** is the gate that Floor 4 crafting reads.

**Schema Delta**
```sql
user(id, username, created_at)               -- minimal; XP added Floor 5
deck(id, user_id, name, forked_from, node_budget, created_at)
deck_node(id, deck_id, node_id, x, y, state)
deck_edge(id, deck_id, from_node, to_node, weight, direction)
player_node(id, user_id, node_id, mastery_level, strength, last_used_at)
-- attempt: + deck_id, + efficiency, + speed_ms   (additive)
```

**Done When**
- A player builds a deck, forks it, deploys both against different situations, and sees efficiency counted; mastery ticks up on proven nodes.

**Deliberately Not Yet**
Decay is dormant (fields recorded, no weakening applied). No crafting logic — only the mastery data it will consume.

---

## Floor 4 — Emergence Begins

*The discovery ethos arrives. The player starts finding things the game never told them.*

**Adds**
- **Compound nodes**: master two nodes individually → unlock the ability to **craft their interaction**.
- Combinations are **never listed**; the player discovers them by owning the components.
- **Crafting log** records what's been discovered (never what remains — no completion bar).
- Compound nodes are **stronger but more fragile** (tighter wiring demands).

**Load-Bearing Decisions**
- Compound nodes reuse the exact `node` shape (they *are* nodes), so board/deck/trace code needs zero changes to support them.

**Schema Delta**
```sql
compound_node(id, user_id, node_a, node_b, name, discovered_at)
-- discovered compounds are materialized as node rows (is_compound flag) so
-- board_node / deck_node reference them transparently
-- node: + is_compound (additive)
```

**Done When**
- Reaching mastery on two components surfaces a craft action; the crafted node can be placed on a board and resolves with its own (fragile) behavior.

**Deliberately Not Yet**
No biome-specific crafting variance (Floor 9). No mutation of compounds (Floor 8).

---

## Floor 5 — The Mirror

*The meta-heart. The game begins to measure not just whether you're right, but whether you know it.*

**Adds**
- **Confidence betting** before every answer (high bet + wrong = big loss; low bet + right = small gain).
- **Calibration Score** — tracked and displayed **as a separate, persistent track**, never folded into game score.
- **XP, levels, streaks**; level titles map to the framework (`Fitra Awakened → … → Muhasib`).

**Load-Bearing Decisions**
- Calibration lives in its **own track** from the start, so later multiplayer ranking (Floor 10) can show it in parallel without reweighting the composite score.
- Composite score formula (`w1·Accuracy + w2·Efficiency + w3·Speed`) is centralized in config so weights tune without touching call sites.

**Schema Delta**
```sql
-- user: + level, + xp, + calibration_score   (additive)
-- attempt: + confidence_bet                    (additive)
```

**Done When**
- Every answer is preceded by a wager; the profile shows XP/level/streak *and* a calibration readout that visibly diverges from raw accuracy.

**Deliberately Not Yet**
Reflection scoring (Floor 6). Achievements (Floor 6).

---

## Floor 6 — Living Structure

*The tower becomes alive: it grows, it decays, it rewards revisiting. Anti-stagnation turns on.*

**Adds**
- **Framework Journal**: one-line reflection after each round; **Reflection Score** tracks whether reflections improve over time (hidden layer).
- **Decay System activates** — nodes unused for a while lose strength (now that `strength`/`last_used_at` have history since Floor 3).
- **Hidden Achievements** — no list; unknown until triggered.
- **Resource scarcity + hints** — hints cost resources that arrive unpredictably.
- **Building mode** — draw your own framework diagrams; the system checks structural soundness against real framework logic.

**Load-Bearing Decisions**
- Achievement criteria are data-driven (`criteria_json`) so new hidden achievements are content, not code, forever after.

**Schema Delta**
```sql
journal_entry(id, attempt_id, user_id, text, quality_score)
achievement(id, key, hidden, criteria_json)
user_achievement(id, user_id, achievement_id, unlocked_at)
-- user: + resources   (additive)
```

**Done When**
- Idle nodes visibly weaken; a hidden achievement fires unannounced; hints draw down a resource; a journal streak begins scoring silently; a player-built diagram gets a soundness verdict.

**Deliberately Not Yet**
The *unpredictable question mechanics* (next floor). Decay is on; adversarial content is not.

---

## Floor 7 — The Shifting Rooms

*The content starts fighting back. The player can no longer autopilot.*

**Adds**
- **Trap Questions** (no correct answer / obvious answer wrong by design — the test is calling it out).
- **Persona Mode** (the ego-satisfying answer *feels* right and is the failure mode — the game's only true antagonist).
- **Mimic Questions** (prompt deliberately misuses framework language; catch the error before answering).
- **Plot Twists** (mid-question information drops and changes everything).
- **Random Events** (post-answer wildcards: points doubled/halved, sudden timer, "defend your last answer").

**Load-Bearing Decisions**
- These are **flags and event types on existing situations/attempts**, layered onto the Floor 2 engine — no engine rewrite. `body_json` being open (Floor 2) is what makes this drop-in.

**Schema Delta**
```sql
-- situation: + is_trap, + persona_mode, + mimic_error_json   (additive)
random_event(id, key, effect_json)
-- attempt: + events_json (which wildcards fired)              (additive)
```

**Done When**
- A trap round can be *correctly* won by refusing to answer; a Persona-Mode round punishes the flattering pick; a mimic round rewards catching the seeded error; a twist forces a live re-wire.

**Deliberately Not Yet**
Staged information reveal (Fog) and node behavior drift (Mutation) — those are the next floor's structural mechanics.

---

## Floor 8 — Fog & Mutation

*The system starts reading the player and bending the world to their weak spots.*

**Adds**
- **Fog of War** — situations reveal information in stages; the deck adapts or breaks (boards without **Sabr** resolve prematurely).
- **Node Mutations** — a node occasionally behaves slightly off-textbook; the player must notice and adjust.
- **Revenge Rounds** — the system ambushes known weak spots when least expected.
- **Emergent Difficulty engine** — reads recent accuracy, calibration, efficiency, and coverage to push you into weak/unexplored territory (may serve a Precision-tier problem early).
- **Permadeath Mode** (optional) — one wrong answer resets the run; huge XP multiplier.

**Load-Bearing Decisions**
- Fog uses `situation.reveal_schedule_json`; the field is added here but the open `body_json` from Floor 2 means no reshaping of existing content.
- The difficulty engine reads the **attempt history** that's been accumulating since Floor 2 — it needs no new capture, only new analysis.

**Schema Delta**
```sql
-- situation: + reveal_schedule_json   (additive, powers Fog)
-- attempt: + mutation_seed, + was_revenge, + permadeath_run_id   (additive)
```

**Done When**
- A fog situation withholds a detail that flips the correct answer mid-round; a mutated node breaks a "textbook" board; the engine demonstrably targets a player's weakest concept; permadeath ends a run on a single miss.

**Deliberately Not Yet**
Biomes and Lenses (horizontal expansion) and anything networked.

---

## Floor 9 — The Three Wings

*The world expands sideways. The same nodes now mean different things in different rooms.*

**Adds**
- **Three Biomes** — Theological / Psychological / Philosophical — with **per-biome node behavior** (e.g., Reorientation reads as *meaning choice* vs *moral choice*).
- **Biome-locked situations** (avoiding a biome leaves permanent blind spots).
- **Cross-biome situations** (rare, hard — the deck must stay coherent across all three).
- **Thinker Lenses** — modifier nodes: Ibn Taymiyyah, Kant, Jung, Frankl, Maltz — each changing how a board resolves.

**Load-Bearing Decisions**
- **Activates `node.biome_flags`** that were seeded back on Floor 1 — this is the payoff of the earliest rebar. No node data migration required.
- Lenses are nodes (again reusing the node shape), so boards/decks/trace stay untouched.

**Schema Delta**
```sql
-- situation: + biome, + is_cross_biome   (additive)
-- node behavior-per-biome stored in the existing signal_rules_json
--   (keyed by biome) — no new table needed
lens(id, key, name, modifier_json)   -- or materialized as compound-style nodes
```

**Done When**
- The same node visibly resolves differently across two biomes; a cross-biome situation demands a coherent tri-biome deck; a Thinker Lens measurably changes an outcome.

**Deliberately Not Yet**
Anything requiring a second player or a server. The single-player tower is now complete.

---

## Floor 10 — The Spire

*The crown. The single-player tower is lifted onto a live, multiplayer foundation — and every earlier rebar pays off at once.*

**Adds**
- **Migration SQLite → Supabase** (Postgres + Auth + Realtime).
- **Simultaneous situations** — same situation drops for all players; scoring blends accuracy + efficiency + speed.
- **Ghost Replays** — watch the top scorer's board resolve the same situation *(possible only because the full trace has been captured since Floor 1)*.
- **Daily Challenge** — one global situation/day, single attempt, daily-reset leaderboard.
- **Tournaments** — bracket elimination, hardening rounds, async submission windows.
- **Sabotage Cards** — inject a complication into an opponent's scenario mid-round (PvP).
- **Mentor Mode** — design situations for others; **your situation design is itself scored**.

**Load-Bearing Decisions**
- The migration is **mechanical**, because the schema has been portable since Floor 1 and grown only additively.
- Realtime payloads reuse the **replay-serializable resolution trace** — the single most important rebar in the tower.
- Mentor-authored situations reuse `correct_resolution_json` / `body_json` — the same format authored content has used since Floor 2.

**Schema Delta**
```sql
-- migrate all tables to Postgres (types map cleanly; JSON→JSONB)
-- situation: + author_user_id   (Mentor Mode; format already shared)
daily_challenge(id, date, situation_id)
tournament(id, name, mode, status)
tournament_entry(id, tournament_id, user_id, round, deck_id, score, eliminated)
-- attempt: + sabotage_json (what was injected, by whom)   (additive)
```

**Done When**
- Two accounts face the same live situation, both get scored, and the loser can replay the winner's board; a daily challenge, a bracket, a sabotage injection, and a mentor-authored (and mentor-scored) situation all work end-to-end on Supabase.

**Deliberately Not Yet**
The tower is topped out. Beyond here is content depth (more situations, more compounds, seasonal events), not new structure.

---

## Rebar — Decisions Poured Early So Nothing Is Torn Out Later

The whole "no redesign" guarantee comes down to a handful of forward-looking choices placed *before* the floor that needs them:

| Rebar | Poured On Floor | Paid Off On Floor | Why It Prevents A Redesign |
|---|---|---|---|
| **Full signal-propagation trace** (not just outcome) | 1 | 10 (Ghost Replays) | Replays are unrecoverable if the trace was never captured; retrofitting means re-running history you don't have. |
| **`node.biome_flags`** seeded | 1 | 9 (Biomes) | Behavioral biomes activate existing data instead of migrating every node. |
| **Portable / ANSI-flavored schema** | 1 | 10 (Supabase) | Migration becomes type-mapping, not a rebuild. |
| **Open `body_json` + data-driven `correct_resolution_json`** | 2 | 7, 8, 9, 10 | Traps, fog reveals, biomes, and mentor authoring all slot in as content, not engine surgery. |
| **`player_node.strength` + `last_used_at`** | 3 | 6 (Decay) | Decay needs pre-existing usage history to weaken against. |
| **`mastery_level` per node** | 3 | 4 (Crafting) | Crafting reads a gate that already exists. |
| **Compound/Lens reuse the `node` shape** | 4 / 9 | 4, 9 | Board, deck, and trace code never learns a new object type. |
| **Calibration as its own track** | 5 | 10 (Ranking) | Multiplayer ranking shows it in parallel without reweighting anything. |
| **Data-driven `achievement.criteria_json`** | 6 | 6→∞ | Every future hidden achievement is content, never code. |
| **Accumulating `attempt` history** | 2 | 8 (Emergent Difficulty) | The adaptive engine analyzes data already being written; nothing new to capture. |

---

## The Tower Principle (Summary)

1. **Every floor ships.** You could stop at any floor and have a coherent product.
2. **Every floor is additive.** New tables, new columns, new content — never rewrites of what's below.
3. **Rebar goes in early.** A few unused hooks on the lower floors (trace fidelity, biome flags, portable schema, node-shape reuse) are what let the upper floors go up without breaking anything open.
4. **Horizontal before networked.** The single-player structure is fully complete at Floor 9; only Floor 10 introduces a server — and it's a lift onto a new foundation, not a redesign of the building.
5. **Above the spire is content, not structure.** Growth after Floor 10 means more situations, compounds, and seasons — the architecture is done.

Build it like a tower: pour the foundation with the whole height already in mind, and no floor will ever ask you to knock down the one beneath it.
