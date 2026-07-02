import { useState, useEffect } from 'react'
import { useBoardStore } from '../store/boardStore'
import { Icon, Panel, PanelHeader, Btn, BtnRed, KV } from './ui'

export function DailyChallengePanel() {
  const dailyChallengePanelOpen = useBoardStore(s => s.dailyChallengePanelOpen)
  const setDailyChallengePanelOpen = useBoardStore(s => s.setDailyChallengePanelOpen)
  const dailyChallenge = useBoardStore(s => s.dailyChallenge)
  const loadDailyChallenge = useBoardStore(s => s.loadDailyChallenge)

  if (!dailyChallengePanelOpen) return null

  const c = dailyChallenge

  return (
    <Panel>
      <PanelHeader title="Daily Challenge" icon="star-outline">
        <BtnRed onClick={() => setDailyChallengePanelOpen(false)} size="sm"><Icon name="close-outline" size={9} /></BtnRed>
      </PanelHeader>
      <div className="p-3 space-y-2">
        {!c ? (
          <div className="text-[10px] text-text-muted italic">Loading...</div>
        ) : (
          <>
            <div className="flex items-center gap-2 text-[10px]">
              <Icon name="calendar-outline" size={11} className="text-amber" />
              <span className="text-text-dim">{c.challenge?.date || 'Today'}</span>
              <span className="text-amber font-bold ml-auto">One attempt only</span>
            </div>
            {c.attempted && c.attempt ? (
              <div className="space-y-1">
                <div className="text-[11px] text-teal font-bold">Attempted</div>
                <KV k="Accuracy" v={`${Math.round((c.attempt.accuracy || 0) * 100)}%`} />
                <KV k="Score" v={c.attempt.composite_score?.toFixed(2) || '0'} />
                <KV k="XP" v={`+${c.attempt.xp_earned || 0}`} className="text-teal" />
              </div>
            ) : (
              <div className="text-[10px] text-text-dim">
                <p>The daily challenge situation is loaded. Build your board and resolve.</p>
              </div>
            )}
          </>
        )}
      </div>
    </Panel>
  )
}
