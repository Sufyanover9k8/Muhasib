import { create } from 'zustand'
import type { FrameworkNode, Situation, Resolution, Deck, PlayerNode, CompoundDefinition, Profile, JournalEntry, Achievement, NewAchievement, HintResult, StructureCheck, RandomEvent, GhostReplay, DailyChallenge, Tournament } from '../types'
import { api } from '../api'
import {
  type Node,
  type Edge,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Connection,
  type NodeChange,
  type EdgeChange,
} from '@xyflow/react'

export interface FlowNodeData extends Record<string, unknown> {
  label: string
  nodeKey: string
  layer: string
  capacity: number
  rules: string
  state?: string
  isEntry?: boolean
}

interface BoardState {
  showTutorial: boolean
  frameworkNodes: FrameworkNode[]
  playerNodes: PlayerNode[]
  boardId: number | null
  flowNodes: Node<FlowNodeData>[]
  flowEdges: Edge[]
  currentSituation: Situation | null
  resolution: Resolution | null
  isResolving: boolean
  traceStep: number
  replaying: boolean

  decks: Deck[]
  selectedDeckId: number | null
  deckName: string

  profile: Profile | null
  confidenceBet: number

  availableCompounds: CompoundDefinition[]
  discoveredCompounds: any[]
  craftNotification: string | null

  journalEntries: JournalEntry[]
  journalPromptOpen: boolean
  achievements: Achievement[]
  achievementNotification: NewAchievement | null
  hintResult: HintResult | null
  hintLoading: boolean
  structureResult: StructureCheck | null
  buildingMode: boolean
  plotTwist: string | null
  randomEventNotification: RandomEvent | null
  fogPenalty: number
  mutationDetected: string | null
  revengeRound: boolean
  permadeathTriggered: boolean
  permadeathEnabled: boolean

  // Floor 10 — The Spire
  ghostReplay: GhostReplay | null
  ghostReplayOpen: boolean
  dailyChallenge: DailyChallenge | null
  dailyChallengePanelOpen: boolean
  tournaments: Tournament[]
  activeTournament: Tournament | null
  mentorPanelOpen: boolean
  sabotagePanelOpen: boolean

  loadProfile: () => Promise<void>
  setConfidenceBet: (v: number) => void
  loadFrameworkNodes: () => Promise<void>
  loadPlayerNodes: () => Promise<void>
  createBoard: () => Promise<void>
  loadBoard: (id: number) => Promise<void>
  saveBoard: () => Promise<void>
  addNodeToBoard: (node: FrameworkNode) => void
  onNodesChange: (changes: NodeChange[]) => void
  onEdgesChange: (changes: EdgeChange[]) => void
  onConnect: (connection: Connection) => void
  removeSelected: () => void
  loadSituation: (id: number) => Promise<void>
  resolveBoard: (refuseToAnswer?: boolean) => Promise<void>
  setTraceStep: (step: number) => void
  setReplaying: (v: boolean) => void
  resetBoard: () => void
  dismissTutorial: () => void
  openTutorial: () => void

  // Floor 10 actions
  loadGhostReplay: (situationId: number) => Promise<void>
  setGhostReplayOpen: (v: boolean) => void
  loadDailyChallenge: () => Promise<void>
  setDailyChallengePanelOpen: (v: boolean) => void
  loadTournaments: () => Promise<void>
  setActiveTournament: (t: Tournament | null) => void
  setMentorPanelOpen: (v: boolean) => void
  setSabotagePanelOpen: (v: boolean) => void

  loadDecks: () => Promise<void>
  saveDeck: () => Promise<void>
  loadDeck: (id: number) => Promise<void>
  forkDeck: (id: number) => Promise<void>
  deleteDeck: (id: number) => Promise<void>
  setDeckName: (name: string) => void

  checkAvailableCompounds: () => Promise<void>
  craftCompound: (compoundKey: string) => Promise<void>
  loadDiscoveredCompounds: () => Promise<void>
  dismissCraftNotification: () => void

  loadJournal: () => Promise<void>
  submitJournal: (text: string) => Promise<void>
  openJournalPrompt: () => void
  closeJournalPrompt: () => void
  loadAchievements: () => Promise<void>
  dismissAchievementNotification: () => void
  requestHint: () => Promise<void>
  clearHint: () => void
  checkStructure: () => Promise<void>
  toggleBuildingMode: () => void
  dismissPlotTwist: () => void
  dismissRandomEventNotification: () => void
  dismissFogPenalty: () => void
  dismissMutationDetected: () => void
  dismissRevengeRound: () => void
  dismissPermadeathTriggered: () => void
  togglePermadeath: () => Promise<void>
}

let nodeIdCounter = 0
function getFlowNodeId() {
  return `fn_${++nodeIdCounter}`
}

export const useBoardStore = create<BoardState>((set, get) => ({
  showTutorial: !localStorage.getItem('muhasib_tutorial_done'),
  frameworkNodes: [],
  playerNodes: [],
  boardId: null,
  flowNodes: [],
  flowEdges: [],
  currentSituation: null,
  resolution: null,
  isResolving: false,
  traceStep: -1,
  replaying: false,

  decks: [],
  selectedDeckId: null,
  deckName: '',

  profile: null,
  confidenceBet: 0.5,

  availableCompounds: [],
  discoveredCompounds: [],
  craftNotification: null,

  journalEntries: [],
  journalPromptOpen: false,
  achievements: [],
  achievementNotification: null,
  hintResult: null,
  hintLoading: false,
  structureResult: null,
  buildingMode: false,
  plotTwist: null,
  randomEventNotification: null,
  fogPenalty: 0,
  mutationDetected: null,
  revengeRound: false,
  permadeathTriggered: false,
  permadeathEnabled: false,

  ghostReplay: null,
  ghostReplayOpen: false,
  dailyChallenge: null,
  dailyChallengePanelOpen: false,
  tournaments: [],
  activeTournament: null,
  mentorPanelOpen: false,
  sabotagePanelOpen: false,

  loadFrameworkNodes: async () => {
    const nodes = await api.nodes.list()
    set({ frameworkNodes: nodes })
  },

  loadPlayerNodes: async () => {
    const pn = await api.playerNodes.list()
    set({ playerNodes: pn })
    await get().checkAvailableCompounds()
  },

  createBoard: async () => {
    const board = await api.boards.create()
    set({ boardId: board.id, flowNodes: [], flowEdges: [], resolution: null, traceStep: -1 })
  },

  loadBoard: async (id: number) => {
    const board = await api.boards.get(id)
    const flowNodes: Node<FlowNodeData>[] = board.nodes.map(n => ({
      id: String(n.id),
      type: 'circuitNode' as const,
      position: { x: n.x, y: n.y },
      data: {
        label: n.node_name || '',
        nodeKey: n.node_key || '',
        layer: n.layer || '',
        capacity: n.capacity || 3,
        rules: n.signal_rules_json?.onReceive || 'amplify',
        state: n.state,
      },
    }))
    const flowEdges: Edge[] = board.edges.map(e => ({
      id: `e_${e.id}`,
      source: String(e.from_node),
      target: String(e.to_node),
      label: String(e.weight),
      animated: true,
    }))
    set({ boardId: id, flowNodes, flowEdges, resolution: null, traceStep: -1 })
  },

  saveBoard: async () => {
    const { boardId, flowNodes, flowEdges, frameworkNodes } = get()
    if (!boardId) return

    const nodeIndex = Object.fromEntries(flowNodes.map((n, i) => [n.id, i]))
    const nodes = flowNodes.map(n => ({
      node_id: frameworkNodes.find(fn => fn.key === n.data.nodeKey)?.id || 0,
      x: n.position.x,
      y: n.position.y,
      state: n.data.state || 'dormant',
    }))
    const edges = flowEdges.map(e => ({
      from_index: nodeIndex[e.source] ?? 0,
      to_index: nodeIndex[e.target] ?? 0,
      weight: parseFloat(String(e.label || '1')) || 1,
      direction: 'forward',
    }))

    await api.boards.update(boardId, { nodes, edges })
  },

  addNodeToBoard: (node: FrameworkNode) => {
    const { flowNodes, playerNodes } = get()
    const id = getFlowNodeId()
    const pn = playerNodes.find(p => p.node_id === node.id)
    const masteryLabel = pn ? ` [M${Math.round(pn.mastery_level * 100)}%]` : ''
    const newNode: Node<FlowNodeData> = {
      id,
      type: 'circuitNode',
      position: {
        x: 100 + (flowNodes.length % 4) * 150,
        y: 100 + Math.floor(flowNodes.length / 4) * 120,
      },
      data: {
        label: node.name + masteryLabel,
        nodeKey: node.key,
        layer: node.layer,
        capacity: node.capacity,
        rules: node.signal_rules_json.onReceive,
        state: 'dormant',
      },
    }
    set({ flowNodes: [...flowNodes, newNode] })
  },

  onNodesChange: (changes: NodeChange[]) => {
    set(state => ({ flowNodes: applyNodeChanges(changes, state.flowNodes) as Node<FlowNodeData>[] }))
  },

  onEdgesChange: (changes: EdgeChange[]) => {
    set(state => ({ flowEdges: applyEdgeChanges(changes, state.flowEdges) }))
  },

  onConnect: (connection: Connection) => {
    set(state => ({
      flowEdges: addEdge({ ...connection, animated: true, label: '1' }, state.flowEdges),
    }))
  },

  removeSelected: () => {
    const { flowNodes, flowEdges } = get()
    set({
      flowNodes: flowNodes.filter(n => !n.selected) as Node<FlowNodeData>[],
      flowEdges: flowEdges.filter(e => !e.selected),
    })
  },

  loadSituation: async (id: number) => {
    const situation = await api.situations.get(id)
    set({ currentSituation: situation, resolution: null, traceStep: -1 })
  },

  resolveBoard: async (refuseToAnswer?: boolean) => {
    const { boardId, flowNodes, flowEdges, frameworkNodes, currentSituation, selectedDeckId, confidenceBet } = get()
    if (!boardId || !currentSituation) return

    set({ isResolving: true, resolution: null, plotTwist: null, randomEventNotification: null })

    try {
      const entryNodes: number[] = []
      const sigInput = currentSituation.body_json.signalInput

      const boardNodeMap: Record<string, number> = {}
      const nodePayload = flowNodes.map((n, i) => {
        const bnId = i + 1
        boardNodeMap[n.id] = bnId
        if (sigInput.entryNodes.includes(n.data.nodeKey)) {
          entryNodes.push(bnId)
        }
        const fwNode = frameworkNodes.find(fn => fn.key === n.data.nodeKey)
        return {
          id: bnId,
          node_id: fwNode?.id || 0,
          node_key: n.data.nodeKey,
          node_name: n.data.label,
          capacity: n.data.capacity,
          signal_rules_json: JSON.stringify({ onReceive: n.data.rules }),
          x: n.position.x,
          y: n.position.y,
          state: 'dormant',
        }
      })

      const edgePayload = flowEdges.map(e => ({
        id: 0,
        board_id: boardId,
        from_node: boardNodeMap[e.source] || 0,
        to_node: boardNodeMap[e.target] || 0,
        weight: parseFloat(String(e.label || '1')) || 1,
        direction: 'forward',
      }))

      const result = await api.boards.resolve(boardId, {
        nodes: refuseToAnswer ? [] : nodePayload,
        edges: refuseToAnswer ? [] : edgePayload,
        situationId: currentSituation.id,
        deckId: selectedDeckId || undefined,
        confidenceBet,
        refuseToAnswer,
        signalInput: { entryNodes: refuseToAnswer ? [] : entryNodes, strength: sigInput.strength },
      })

      set({ resolution: result, isResolving: false, traceStep: result.trace.length - 1 })
      if (result.profile) {
        set({ profile: { ...result.profile } as any })
        if (result.profile.new_achievements && result.profile.new_achievements.length > 0) {
          set({ achievementNotification: result.profile.new_achievements[0] })
        }
        if (result.profile.plot_twist) {
          set({ plotTwist: result.profile.plot_twist })
        }
        if (result.profile.random_event) {
          set({ randomEventNotification: result.profile.random_event })
        }
        if (result.profile.fog_penalty) {
          set({ fogPenalty: result.profile.fog_penalty })
        }
        if (result.profile.mutation_detected) {
          set({ mutationDetected: result.profile.mutation_detected })
        }
        if (result.profile.is_revenge_round) {
          set({ revengeRound: true })
        }
        if (result.profile.permadeath_triggered) {
          set({ permadeathTriggered: true })
        }
      }
      await get().loadPlayerNodes()
      await get().checkAvailableCompounds()
      await get().loadProfile()
      // Open journal prompt after resolve
      if (result.profile?.attempt_id) {
        setTimeout(() => set({ journalPromptOpen: true }), 800)
      }
    } catch (err) {
      set({ isResolving: false })
      console.error('Resolve failed:', err)
    }
  },

  setTraceStep: (step: number) => set({ traceStep: step }),

  setReplaying: (v: boolean) => set({ replaying: v }),

  dismissTutorial: () => {
    localStorage.setItem('muhasib_tutorial_done', '1')
    set({ showTutorial: false })
  },

  openTutorial: () => set({ showTutorial: true }),

  resetBoard: () => {
    set({
      flowNodes: [],
      flowEdges: [],
      currentSituation: null,
      resolution: null,
      traceStep: -1,
      replaying: false,
    })
  },

  // ── Deck actions ───────────────────────────────────────

  loadDecks: async () => {
    const decks = await api.decks.list()
    set({ decks })
  },

  saveDeck: async () => {
    const { flowNodes, flowEdges, frameworkNodes, deckName, decks, selectedDeckId } = get()
    const nodes = flowNodes.map(n => ({
      node_id: frameworkNodes.find(fn => fn.key === n.data.nodeKey)?.id || 0,
      x: n.position.x,
      y: n.position.y,
      state: n.data.state || 'dormant',
    }))
    const edges = flowEdges.map(e => ({
      from_node: Number(e.source),
      to_node: Number(e.target),
      weight: parseFloat(String(e.label || '1')) || 1,
      direction: 'forward',
    }))
    const name = deckName || `Deck ${decks.length + 1}`
    await api.decks.create({ name, nodes, edges, forkedFrom: selectedDeckId || undefined })
    await get().loadDecks()
    set({ deckName: '' })
  },

  loadDeck: async (id: number) => {
    const deck = await api.decks.get(id)
    const flowNodes: Node<FlowNodeData>[] = (deck.nodes || []).map(n => ({
      id: String(n.id),
      type: 'circuitNode' as const,
      position: { x: n.x, y: n.y },
      data: {
        label: n.node_name || '',
        nodeKey: n.node_key || '',
        layer: n.layer || '',
        capacity: n.capacity || 3,
        rules: n.signal_rules_json?.onReceive || 'amplify',
        state: n.state,
      },
    }))
    const flowEdges: Edge[] = (deck.edges || []).map(e => ({
      id: `e_${e.id}`,
      source: String(e.from_node),
      target: String(e.to_node),
      label: String(e.weight),
      animated: true,
    }))
    set({
      flowNodes, flowEdges, resolution: null, traceStep: -1,
      selectedDeckId: deck.id, deckName: deck.name,
    })
  },

  forkDeck: async (id: number) => {
    const deck = await api.decks.get(id)
    const nodes = (deck.nodes || []).map(n => ({
      node_id: n.node_id,
      x: n.x,
      y: n.y,
      state: n.state,
    }))
    const edges = (deck.edges || []).map(e => ({
      from_node: e.from_node,
      to_node: e.to_node,
      weight: e.weight,
      direction: e.direction,
    }))
    const name = `Fork of ${deck.name}`
    await api.decks.create({ name, nodes, edges, forkedFrom: id })
    await get().loadDecks()
  },

  deleteDeck: async (id: number) => {
    await api.decks.delete(id)
    await get().loadDecks()
  },

  setDeckName: (name: string) => set({ deckName: name }),

  // ── Compound actions ────────────────────────────────────

  loadProfile: async () => {
    const p = await api.profile.get()
    set({ profile: p, permadeathEnabled: !!(p?.permadeath_enabled) })
  },

  setConfidenceBet: (v: number) => set({ confidenceBet: v }),

  checkAvailableCompounds: async () => {
    const avail = await api.compounds.available()
    set({ availableCompounds: avail })
  },

  craftCompound: async (compoundKey: string) => {
    const result = await api.compounds.craft(compoundKey)
    if (result.success) {
      set({ craftNotification: result.name })
      await get().loadFrameworkNodes()
      await get().loadDiscoveredCompounds()
      await get().checkAvailableCompounds()
    }
  },

  loadDiscoveredCompounds: async () => {
    const discovered = await api.compounds.discovered()
    set({ discoveredCompounds: discovered })
  },

  dismissCraftNotification: () => set({ craftNotification: null }),

  // ── Journal ──────────────────────────────────────────────

  loadJournal: async () => {
    const entries = await api.journal.list()
    set({ journalEntries: entries })
  },

  submitJournal: async (text: string) => {
    const { resolution } = get()
    const attemptId = resolution?.profile?.attempt_id
    if (!attemptId) return
    await api.journal.create(attemptId, text)
    await get().loadJournal()
    set({ journalPromptOpen: false })
  },

  openJournalPrompt: () => set({ journalPromptOpen: true }),

  closeJournalPrompt: () => set({ journalPromptOpen: false }),

  // ── Achievements ─────────────────────────────────────────

  loadAchievements: async () => {
    const achievements = await api.achievements.list()
    set({ achievements })
  },

  dismissAchievementNotification: () => set({ achievementNotification: null }),

  // ── Hints ────────────────────────────────────────────────

  requestHint: async () => {
    const { currentSituation } = get()
    if (!currentSituation) return
    set({ hintLoading: true })
    try {
      const result = await api.hints.get(currentSituation.id)
      set({ hintResult: result })
      if (result.remaining !== undefined) {
        set(state => ({
          profile: state.profile ? { ...state.profile, resources: result.remaining } : null
        }))
      }
    } catch (err) {
      console.error('Hint request failed:', err)
    }
    set({ hintLoading: false })
  },

  clearHint: () => set({ hintResult: null }),

  // ── Building Mode ────────────────────────────────────────

  checkStructure: async () => {
    const { flowNodes, flowEdges, frameworkNodes } = get()
    const nodes = flowNodes.map(n => ({
      node_id: frameworkNodes.find(fn => fn.key === n.data.nodeKey)?.id || 0,
      node_key: n.data.nodeKey,
    }))
    const edges = flowEdges.map(e => ({
      from_index: flowNodes.findIndex(n => n.id === e.source),
      to_index: flowNodes.findIndex(n => n.id === e.target),
    }))
    const result = await api.structure.check('build', { nodes, edges })
    set({ structureResult: result })
  },

  toggleBuildingMode: () => set(state => ({ buildingMode: !state.buildingMode })),

  dismissPlotTwist: () => set({ plotTwist: null }),

  dismissRandomEventNotification: () => set({ randomEventNotification: null }),

  dismissFogPenalty: () => set({ fogPenalty: 0 }),

  dismissMutationDetected: () => set({ mutationDetected: null }),

  dismissRevengeRound: () => set({ revengeRound: false }),

  dismissPermadeathTriggered: () => set({ permadeathTriggered: false }),

  togglePermadeath: async () => {
    const current = get().permadeathEnabled
    await api.profile.togglePermadeath(!current)
    set({ permadeathEnabled: !current })
    if (get().profile) {
      set(state => ({
        profile: state.profile ? { ...state.profile, permadeath_enabled: (!current) ? 1 : 0 } : null
      }))
    }
  },

  // ── Floor 10 — The Spire ──────────────────────────────────

  loadGhostReplay: async (situationId: number) => {
    try {
      const replay = await api.ghostReplays.get(situationId)
      set({ ghostReplay: replay, ghostReplayOpen: true })
    } catch (err) {
      console.error('Ghost replay load failed:', err)
    }
  },

  setGhostReplayOpen: (v: boolean) => set({ ghostReplayOpen: v }),

  loadDailyChallenge: async () => {
    try {
      const dc = await api.dailyChallenge.get()
      set({ dailyChallenge: dc })
    } catch (err) {
      console.error('Daily challenge load failed:', err)
    }
  },

  setDailyChallengePanelOpen: (v: boolean) => set({ dailyChallengePanelOpen: v }),

  loadTournaments: async () => {
    try {
      const tournaments = await api.tournaments.list()
      set({ tournaments })
    } catch (err) {
      console.error('Tournaments load failed:', err)
    }
  },

  setActiveTournament: (t: Tournament | null) => set({ activeTournament: t }),

  setMentorPanelOpen: (v: boolean) => set({ mentorPanelOpen: v }),

  setSabotagePanelOpen: (v: boolean) => set({ sabotagePanelOpen: v }),

}))
