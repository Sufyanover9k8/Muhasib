import { useEffect, useState } from 'react'
import { useBoardStore } from '../store/boardStore'
import { api } from '../api'
import type { Tournament, TournamentEntry } from '../types'
import { Icon, Panel, PanelHeader, BtnPrimary, BtnAmber, BtnRed, Btn } from './ui'

export function TournamentPanel() {
  const tournaments = useBoardStore(s => s.tournaments)
  const activeTournament = useBoardStore(s => s.activeTournament)
  const setActiveTournament = useBoardStore(s => s.setActiveTournament)
  const loadTournaments = useBoardStore(s => s.loadTournaments)
  const loadSituation = useBoardStore(s => s.loadSituation)
  const resolution = useBoardStore(s => s.resolution)
  const [creating, setCreating] = useState(false)

  useEffect(() => { loadTournaments() }, [])

  const currentEntry = activeTournament?.entries?.find(
    e => e.round === activeTournament.current_round && !e.eliminated
  )

  const handleCreate = async () => {
    setCreating(true)
    const t = await api.tournaments.create({ name: `Tournament ${tournaments.length + 1}`, totalRounds: 3 })
    await loadTournaments()
    setActiveTournament(t)
    setCreating(false)
  }

  const handleAdvance = async () => {
    if (!activeTournament) return
    const attemptId = resolution?.profile?.attempt_id
    const score = resolution?.scoring?.composite_score || 0
    const result = await api.tournaments.advance(activeTournament.id, { attemptId, score })
    const updated = await api.tournaments.get(activeTournament.id)
    setActiveTournament(updated)
    await loadTournaments()
    if (result.nextSituation) loadSituation(result.nextSituation.id)
  }

  const handleLoadRoundSituation = async (entry: TournamentEntry) => {
    if (entry.situation) loadSituation(entry.situation.id)
  }

  return (
    <Panel>
      <PanelHeader title="Tournament" icon="trophy-outline" />
      <div className="p-3 space-y-2">
        <BtnRed onClick={handleCreate} disabled={creating} className="w-full" loading={creating}>
          <Icon name="add-outline" size={10} /> NEW TOURNAMENT
        </BtnRed>

        {activeTournament && (
          <div className="p-3 rounded bg-elevated space-y-2">
            <div className="flex items-center gap-2">
              <Icon name="trophy-outline" size={12} className="text-coral" />
              <span className="text-[11px] text-text font-bold">{activeTournament.name}</span>
            </div>
            <div className="flex gap-3 text-[10px] text-text-muted">
              <span>Round {activeTournament.current_round}/{activeTournament.total_rounds}</span>
              <span className="text-text-dim">{activeTournament.status}</span>
            </div>
            <div className="space-y-1">
              {activeTournament.entries?.map((e) => (
                <div key={e.id} className={`flex items-center gap-1 p-1.5 rounded text-[10px] ${
                  e.eliminated ? 'bg-red/10 text-red' :
                  e.attempt_id ? 'bg-teal/10 text-teal' :
                  e.round === activeTournament.current_round ? 'bg-amber/10 text-amber' :
                  'text-text-muted'
                }`}>
                  <span className="w-14">R{e.round}</span>
                  <span className="flex-1 truncate">{e.situation?.title || `#${e.situation_id}`}</span>
                  <span className="font-mono">{e.score || '-'}</span>
                  {!e.attempt_id && e.round === activeTournament.current_round && !e.eliminated && (
                    <BtnAmber onClick={() => handleLoadRoundSituation(e)} size="sm">
                      <Icon name="download-outline" size={9} /> LOAD
                    </BtnAmber>
                  )}
                </div>
              ))}
            </div>
            {resolution && currentEntry && !currentEntry.attempt_id && (
              <BtnPrimary onClick={handleAdvance} className="w-full" size="sm">
                <Icon name="arrow-forward-outline" size={9} /> SUBMIT & ADVANCE
              </BtnPrimary>
            )}
            {activeTournament.status === 'completed' && (
              <div className="flex items-center gap-1.5 text-[11px] text-teal font-bold">
                <Icon name="trophy" size={14} /> TOURNAMENT COMPLETE
              </div>
            )}
            {activeTournament.status === 'eliminated' && (
              <div className="flex items-center gap-1.5 text-[11px] text-red font-bold">
                <Icon name="skull-outline" size={14} /> ELIMINATED
              </div>
            )}
          </div>
        )}

        {tournaments.filter(t => t.id !== activeTournament?.id).length > 0 && (
          <>
            <div className="text-[9px] text-text-muted uppercase tracking-wider font-bold pt-1">History</div>
            <div className="space-y-1">
              {tournaments.filter(t => t.id !== activeTournament?.id).map(t => (
                <button key={t.id} onClick={() => setActiveTournament(t)}
                  className="w-full text-left px-2 py-1.5 bg-elevated/50 text-[10px] text-text-dim rounded hover:bg-hovered transition-colors flex items-center gap-2">
                  <Icon name="trophy-outline" size={10} className="text-text-muted" />
                  <span className="flex-1 truncate">{t.name}</span>
                  <span className={`${t.status === 'completed' ? 'text-teal' : t.status === 'eliminated' ? 'text-red' : 'text-amber'}`}>{t.status}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </Panel>
  )
}
