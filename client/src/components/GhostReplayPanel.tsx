import { useState, useRef, useEffect } from 'react'
import { useBoardStore } from '../store/boardStore'
import { Icon, Panel, PanelHeader, BtnAmber, BtnRed, Section, KV } from './ui'

export function GhostReplayPanel() {
  const ghostReplayOpen = useBoardStore(s => s.ghostReplayOpen)
  const setGhostReplayOpen = useBoardStore(s => s.setGhostReplayOpen)
  const ghostReplay = useBoardStore(s => s.ghostReplay)

  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const stepRef = useRef(step)
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  useEffect(() => { stepRef.current = step }, [step])

  useEffect(() => {
    if (playing && ghostReplay) {
      timerRef.current = setInterval(() => {
        const next = stepRef.current + 1
        if (next < (ghostReplay.trace?.length || 0)) setStep(next)
        else { setPlaying(false); setStep(0) }
      }, 500)
    }
    return () => clearInterval(timerRef.current)
  }, [playing, ghostReplay])

  if (!ghostReplayOpen || !ghostReplay) return null

  const trace = ghostReplay.trace || []
  const stepData = trace[step]
  const overloads = trace.filter((t: any) => t.type === 'overload' || t.type === 'collapse')
  const signalCount = trace.filter((t: any) => t.type === 'propagate' || t.type === 'node_receive').length

  return (
    <Panel>
      <PanelHeader title="Ghost Replay" icon="eye-outline" subtitle={ghostReplay.situationTitle}>
        <div className="flex gap-1">
          {!playing ? (
            <BtnAmber onClick={() => { setStep(0); setPlaying(true) }} size="sm">
              <Icon name="play-outline" size={9} /> PLAY
            </BtnAmber>
          ) : (
            <BtnRed onClick={() => setPlaying(false)} size="sm"><Icon name="stop-outline" size={9} /> STOP</BtnRed>
          )}
          <BtnRed onClick={() => setGhostReplayOpen(false)} size="sm"><Icon name="close-outline" size={9} /></BtnRed>
        </div>
      </PanelHeader>
      <div className="p-3 space-y-2">
        <div className="flex gap-2 text-[9px] text-amber font-bold flex-wrap">
          <span>Score: {ghostReplay.composite_score?.toFixed(1)}</span>
          <span>Acc: {Math.round((ghostReplay.accuracy || 0) * 100)}%</span>
          <span>Eff: {Math.round((ghostReplay.efficiency || 0) * 100)}%</span>
          <span>+{ghostReplay.xp_earned} XP</span>
        </div>
        <div className="flex gap-3 text-[10px] text-text-muted">
          <span>Step: {step + 1}/{trace.length}</span>
          <span>{overloads.length} collapses</span>
          <span>{signalCount} signals</span>
        </div>
        {stepData && (
          <div className={`p-2 rounded text-[10px] leading-relaxed ${
            stepData.type === 'overload' || stepData.type === 'collapse'
              ? 'bg-red/20 text-red'
              : stepData.type === 'propagate' || stepData.type === 'node_receive'
                ? 'bg-teal/20 text-teal'
                : 'bg-elevated text-text-dim'
          }`}>
            <div className="flex items-center gap-1 mb-0.5">
              <Icon name={stepData.type === 'collapse' ? 'flash-off-outline' : stepData.type === 'overload' ? 'warning-outline' : 'arrow-forward-outline'} size={10} />
              <span className="font-bold text-[9px] uppercase tracking-wider">{stepData.type}</span>
            </div>
            {stepData.description || stepData.nodeKey || JSON.stringify(stepData)}
          </div>
        )}
        <input type="range" min={0} max={trace.length - 1} value={step}
          onChange={e => { setPlaying(false); setStep(+e.target.value) }}
          className="w-full h-1 accent-amber appearance-none bg-elevated rounded-full cursor-pointer
            [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
            [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber [&::-webkit-slider-thumb]:cursor-pointer" />
        {overloads.length > 0 && (
          <Section title="Overloads" icon="warning-outline">
            {overloads.map((o: any, i: number) => (
              <div key={i} className="text-[9px] text-text-muted">{o.description || o.nodeKey || `#${o.nodeId}`}</div>
            ))}
          </Section>
        )}
        <div className="text-[9px] text-text-muted">Board: {ghostReplay.board?.nodes?.length || 0} nodes, {ghostReplay.board?.edges?.length || 0} edges</div>
      </div>
    </Panel>
  )
}
