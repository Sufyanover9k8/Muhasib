import { useState } from 'react'
import { useBoardStore } from '../store/boardStore'
import { api } from '../api'
import { Icon, Panel, PanelHeader, BtnRed } from './ui'

const SABOTAGE_CARDS = [
  { type: 'xp-halve', label: 'Halve XP', desc: 'Cut your XP gain in half', color: '#f43f5e', icon: 'trending-down-outline' },
  { type: 'extra-node', label: 'Add Burden', desc: 'Extra incorrect node requirement', color: '#a855f7', icon: 'add-circle-outline' },
  { type: 'blind-resolve', label: 'Blind Resolve', desc: 'Hide the scoring breakdown', color: '#f59e0b', icon: 'eye-off-outline' },
  { type: 'no-hint', label: 'No Help', desc: 'Forfeit hint usage', color: '#dc2626', icon: 'ban-outline' },
]

export function SabotagePanel() {
  const sabotagePanelOpen = useBoardStore(s => s.sabotagePanelOpen)
  const setSabotagePanelOpen = useBoardStore(s => s.setSabotagePanelOpen)
  const resolution = useBoardStore(s => s.resolution)
  const [applied, setApplied] = useState<string | null>(null)

  if (!sabotagePanelOpen) return null

  const currentAttemptId = resolution?.profile?.attempt_id

  const handleSabotage = async (card: typeof SABOTAGE_CARDS[0]) => {
    if (!currentAttemptId) return
    try {
      await api.sabotage.apply(currentAttemptId, { type: card.type, description: card.desc })
      setApplied(card.label)
    } catch (err) { console.error('Sabotage failed:', err) }
  }

  return (
    <Panel>
      <PanelHeader title="Sabotage Cards" icon="flash-outline">
        <BtnRed onClick={() => setSabotagePanelOpen(false)} size="sm"><Icon name="close-outline" size={9} /></BtnRed>
      </PanelHeader>
      <div className="p-3 space-y-2">
        <p className="text-[10px] text-text-muted">Inject complications for greater challenge. Available after resolving.</p>
        {!currentAttemptId ? (
          <div className="p-3 rounded bg-elevated text-[10px] text-text-muted">Resolve a situation first to activate sabotage cards.</div>
        ) : applied ? (
          <div className="p-3 rounded bg-coral/20 text-[11px] text-coral flex items-center gap-2">
            <Icon name="flash-outline" size={14} /> Sabotage applied: <strong>{applied}</strong>
          </div>
        ) : (
          <div className="space-y-1.5">
            {SABOTAGE_CARDS.map(card => (
              <button key={card.type} onClick={() => handleSabotage(card)}
                className="w-full text-left p-2 rounded bg-elevated hover:bg-hovered transition-colors flex items-start gap-2">
                <Icon name={card.icon} size={16} style={{ color: card.color }} className="flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] font-bold" style={{ color: card.color }}>{card.label}</div>
                  <div className="text-[9px] text-text-muted mt-0.5">{card.desc}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </Panel>
  )
}
