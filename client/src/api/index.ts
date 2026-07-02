import type { FrameworkNode, Board, Situation, Resolution, Deck, PlayerNode, CompoundDefinition, CraftResult, Profile, JournalEntry, Achievement, HintResult, StructureCheck, GhostReplay, DailyChallenge, DailyChallengeAttemptResult, Tournament, TournamentAdvanceResult, SabotageResult, GhostLeaderboardEntry, MentorCreateResult } from '../types'

const BASE = '/api'

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`)
  return res.json()
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return res.json()
}

async function put<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return res.json()
}

async function del(path: string): Promise<void> {
  await fetch(`${BASE}${path}`, { method: 'DELETE' })
}

export const api = {
  nodes: {
    list: () => get<FrameworkNode[]>('/nodes'),
  },
  boards: {
    create: () => post<Board>('/boards', {}),
    get: (id: number) => get<Board>(`/boards/${id}`),
    update: (id: number, data: { nodes: any[]; edges: any[] }) =>
      put<{ success: boolean }>(`/boards/${id}`, data),
    delete: (id: number) => del(`/boards/${id}`),
    resolve: (id: number, data: {
      nodes: any[]; edges: any[]; situationId?: number; deckId?: number; confidenceBet?: number; refuseToAnswer?: boolean; signalInput: { entryNodes: number[]; strength: number }
    }) => post<Resolution>(`/boards/${id}/resolve`, data),
  },
  decks: {
    list: () => get<Deck[]>('/decks'),
    get: (id: number) => get<Deck>(`/decks/${id}`),
    create: (data: { name: string; nodes: any[]; edges: any[]; forkedFrom?: number }) =>
      post<Deck>('/decks', data),
    delete: (id: number) => del(`/decks/${id}`),
  },
  playerNodes: {
    list: () => get<PlayerNode[]>('/player-nodes'),
  },
  situations: {
    list: (biome?: string) => get<Situation[]>(biome ? `/situations?biome=${biome}` : '/situations'),
    get: (id: number) => get<Situation>(`/situations/${id}`),
    next: () => get<Situation | null>('/situations/next'),
    generate: async (data: { topic?: string; biome?: string; difficulty_tier?: string }) => {
      const key = localStorage.getItem('muhasib_openai_key') || ''
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (key) headers['x-openai-key'] = key
      const res = await fetch(`${BASE}/situations/generate`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`)
      if (!body || typeof body !== 'object') throw new Error('Response is not JSON object')
      return body
    },
  },
  resolutions: {
    get: (id: number) => get<Resolution>(`/resolutions/${id}`),
  },
  attempts: {
    list: () => get<any[]>('/attempts'),
  },
  profile: {
    get: () => get<Profile>('/profile'),
    togglePermadeath: (enabled: boolean) => post<{ success: boolean; permadeath_enabled: boolean }>('/profile/permadeath', { enabled }),
  },
  compounds: {
    available: () => get<CompoundDefinition[]>('/compounds/available'),
    discovered: () => get<any[]>('/compounds/discovered'),
    craft: (compoundKey: string) => post<CraftResult>('/compounds/craft', { compoundKey }),
  },
  journal: {
    list: () => get<JournalEntry[]>('/journal'),
    create: (attemptId: number, text: string) => post<{ id: number; quality_score: number }>('/journal', { attemptId, text }),
  },
  achievements: {
    list: () => get<Achievement[]>('/achievements'),
  },
  hints: {
    get: (situationId: number) => post<HintResult>(`/hints/${situationId}`, {}),
  },
  structure: {
    check: (boardId: number | 'build', data: { nodes: any[]; edges: any[] }) =>
      post<StructureCheck>(`/boards/${boardId}/check-structure`, data),
  },
  ghostReplays: {
    get: (situationId: number) => get<GhostReplay>(`/ghost-replays/${situationId}`),
  },
  dailyChallenge: {
    get: () => get<DailyChallenge>('/daily-challenge'),
    attempt: (data: { nodes: any[]; edges: any[]; situationId: number; deckId?: number; confidenceBet?: number; signalInput: { entryNodes: number[]; strength: number } }) =>
      post<DailyChallengeAttemptResult>('/daily-challenge/attempt', data),
  },
  tournaments: {
    list: () => get<Tournament[]>('/tournaments'),
    get: (id: number) => get<Tournament>(`/tournaments/${id}`),
    create: (data: { name?: string; totalRounds?: number }) => post<Tournament>('/tournaments', data),
    advance: (id: number, data: { attemptId?: number; score?: number }) =>
      post<TournamentAdvanceResult>(`/tournaments/${id}/advance`, data),
  },
  sabotage: {
    apply: (attemptId: number, data: { type?: string; description?: string }) =>
      post<SabotageResult>(`/attempts/${attemptId}/sabotage`, data),
  },
  ghostLeaderboard: {
    list: () => get<GhostLeaderboardEntry[]>('/ghost-leaderboard'),
  },
  mentor: {
    create: (data: { title: string; biome?: string; difficulty_tier?: string; body_json: any; correct_resolution_json: any; is_cross_biome?: number }) =>
      post<MentorCreateResult>('/situations', data),
  },
}
