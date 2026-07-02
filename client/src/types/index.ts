export interface FrameworkNode {
  id: number
  key: string
  name: string
  layer: string
  biome_flags: string[]
  signal_rules_json: { onReceive: string; propagateTo: string }
  capacity: number
  affinities_json: string[]
  conflicts_json: string[]
  lore_text: string
  is_compound: number
}

export interface CompoundDefinition {
  id: number
  node_a_key: string
  node_b_key: string
  name: string
  compound_key: string
  description: string
  capacity: number
  signal_rules_json: { onReceive: string; propagateTo: string }
  affinities_json: string[]
  conflicts_json: string[]
  lore_text: string
}

export interface CraftResult {
  success: boolean
  nodeId: number
  name: string
  compoundKey: string
}

export interface BoardNode {
  id: number
  board_id: number
  node_id: number
  x: number
  y: number
  state: 'dormant' | 'active' | 'overloaded' | 'collapsed'
  node_key?: string
  node_name?: string
  layer?: string
  capacity?: number
  signal_rules_json?: { onReceive: string; propagateTo: string }
}

export interface BoardEdge {
  id: number
  board_id: number
  from_node: number
  to_node: number
  weight: number
  direction: string
}

export interface Board {
  id: number
  created_at: string
  nodes: BoardNode[]
  edges: BoardEdge[]
}

export interface Deck {
  id: number
  user_id: number
  name: string
  forked_from: number | null
  node_budget: number
  created_at: string
  nodes?: DeckNode[]
  edges?: DeckEdge[]
}

export interface DeckNode {
  id: number
  deck_id: number
  node_id: number
  x: number
  y: number
  state: string
  node_key?: string
  node_name?: string
  layer?: string
  capacity?: number
  signal_rules_json?: { onReceive: string; propagateTo: string }
}

export interface DeckEdge {
  id: number
  deck_id: number
  from_node: number
  to_node: number
  weight: number
  direction: string
}

export interface PlayerNode {
  id: number
  user_id: number
  node_id: number
  mastery_level: number
  strength: number
  last_used_at: string
}

export interface RandomEvent {
  key: string
  name: string
  description: string
  effect: { type: string; value?: number }
}

export interface Situation {
  id: number
  title: string
  biome: string
  difficulty_tier: string
  is_trap?: number
  persona_mode?: number
  mimic_error_json?: string
  reveal_schedule_json?: string
  is_cross_biome?: number
  body_json: {
    prompt: string
    question: string
    scenarioType: string
    hint?: string
    signalInput: { entryNodes: string[]; strength: number }
  }
  correct_resolution_json: {
    requiredNodes: string[]
    requiredEdges: { from: string; to: string }[]
    expectedPath: string
    expectedOutcome: string
  }
}

export interface TraceStep {
  step: number
  type: string
  description: string
  nodeId?: number
  nodeKey?: string
  from?: number
  fromKey?: string
  to?: number
  toKey?: string
  signal?: number
  outcome?: string
  stats?: { collapsed: number; active: number; dormant: number; total: number }
}

export interface ScoringBreakdown {
  node: { score: number; weight: number; matched: number; total: number }
  edge: { score: number; weight: number; matched: number; total: number }
  outcome: { score: number; weight: number }
}

export interface Scoring {
  accuracy: number
  efficiency: number
  composite_score: number
  breakdown: ScoringBreakdown
  verdict: 'correct' | 'partial' | 'incorrect'
  requiredNodes: string[]
  requiredEdges: { from: string; to: string }[]
  expectedOutcome: string
  nodesUsed: number
  nodeBudget: number
}

export interface ResolutionProfile {
  xp: number
  level: number
  xp_earned: number
  streak: number
  highest_streak: number
  calibration_score: number
  next_level_xp: number
  resources?: number
  attempt_id?: number
  new_achievements?: NewAchievement[]
  is_trap_resolved?: boolean
  persona_mode_penalty?: number
  mimic_error_detected?: string | null
  plot_twist?: string | null
  random_event?: RandomEvent | null
  fog_penalty?: number
  mutation_detected?: string | null
  is_revenge_round?: boolean
  permadeath_triggered?: boolean
}

export interface NewAchievement {
  key: string
  name: string
  description: string
  hidden: number
}

export interface JournalEntry {
  id: number
  attempt_id: number
  user_id: number
  text: string
  quality_score: number
  created_at: string
}

export interface Achievement {
  id: number
  key: string
  name: string
  description: string
  hidden: number
  criteria_json: string
  unlocked_at?: string
}

export interface HintResult {
  hint: string
  remaining: number
}

export interface StructureCheck {
  sound: boolean
  issues: string[]
  nodeCount: number
  edgeCount: number
}

export interface Resolution {
  id: number
  outcome: string
  trace: TraceStep[]
  finalStates: { id: number; nodeKey: string; state: string; finalSignal: number }[]
  scoring?: Scoring | null
  profile?: ResolutionProfile | null
}

export interface Profile {
  level: number
  xp: number
  calibration_score: number
  current_streak: number
  highest_streak: number
  next_level_xp: number
  resources?: number
  permadeath_enabled?: number
  permadeath_multiplier?: number
}

// ─── Floor 10 — The Spire Types ─────────────────────────────

export interface GhostReplay {
  attemptId: number
  situationId: number
  situationTitle: string
  board: {
    id: number
    nodes: BoardNode[]
    edges: BoardEdge[]
  }
  trace: TraceStep[]
  accuracy: number
  efficiency: number
  composite_score: number
  xp_earned: number
  created_at: string
}

export interface DailyChallenge {
  challenge: { id: number; date: string }
  situation: Situation
  attempted: boolean
  attempt: {
    accuracy: number
    composite_score: number
    xp_earned: number
  } | null
}

export interface DailyChallengeAttemptResult {
  id: number
  outcome: string
  trace: TraceStep[]
  finalStates: { id: number; nodeKey: string; state: string; finalSignal: number }[]
  scoring: Scoring | null
  profile: ResolutionProfile | null
  daily_challenge_id: number
}

export interface Tournament {
  id: number
  user_id: number
  name: string
  mode: string
  status: string
  current_round: number
  total_rounds: number
  created_at: string
  entries?: TournamentEntry[]
}

export interface TournamentEntry {
  id: number
  tournament_id: number
  user_id: number
  round: number
  situation_id: number
  attempt_id: number | null
  score: number
  eliminated: number
  created_at: string
  situation?: {
    id: number
    title: string
    biome: string
    difficulty_tier: string
    body_json: { prompt: string; question: string; scenarioType: string; hint?: string; signalInput: { entryNodes: string[]; strength: number } }
  }
}

export interface TournamentAdvanceResult {
  eliminated?: boolean
  completed?: boolean
  advanced?: boolean
  message?: string
  nextRound?: number
  nextSituation?: TournamentEntry['situation']
}

export interface SabotageResult {
  sabotage: { type: string; description: string; applied_at: string }
  xp_reduced_to: number
}

export interface GhostLeaderboardEntry {
  id: number
  situation_id: number
  best_score: number
  accuracy: number
  efficiency: number
  xp_earned: number
  created_at: string
  situation_title: string
}

export interface MentorCreateResult {
  id: number
  title: string
  biome: string
  author_user_id: number
}
