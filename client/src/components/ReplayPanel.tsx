import { useState, useEffect, useRef } from 'react'
import { useBoardStore } from '../store/boardStore'
import { Icon, Panel, PanelHeader, BtnPrimary, BtnRed, Btn, Section, KV } from './ui'

export function ReplayPanel() {
  const resolution = useBoardStore(s => s.resolution)
  const traceStep = useBoardStore(s => s.traceStep)
  const setTraceStep = useBoardStore(s => s.setTraceStep)
  const replaying = useBoardStore(s => s.replaying)
  const setReplaying = useBoardStore(s => s.setReplaying)

  const timerRef = useRef<ReturnType<typeof setInterval>>()

  if (!resolution) return null

  const trace = resolution.trace || []
  const stepData = trace[traceStep]

  const play = () => {
    setReplaying(true)
    setTraceStep(0)
  }
  const stop = () => {
    setReplaying(false)
    setTraceStep(-1)
  }

  useEffect(() => {
    if (replaying) {
      timerRef.current = setInterval(() => {
        const next = traceStep + 1
        if (next < trace.length) setTraceStep(next)
        else { setReplaying(false); setTraceStep(-1) }
      }, 600)
    }
    return () => clearInterval(timerRef.current)
  }, [replaying, traceStep])

  const overloads = trace.filter(t => t.type === 'overload' || t.type === 'collapse')
  const signalCount = trace.filter(t => t.type === 'propagate' || t.type === 'node_receive').length

  return (
    <Panel>
      <PanelHeader title="Resolution Trace" icon="pulse-outline" subtitle={`${trace.length} steps`}>
        {!replaying ? (
          <BtnPrimary onClick={play} disabled={trace.length === 0} size="sm">
            <Icon name="play-outline" size={9} /> PLAY
          </BtnPrimary>
        ) : (
          <BtnRed onClick={stop} size="sm"><Icon name="stop-outline" size={9} /> STOP</BtnRed>
        )}
      </PanelHeader>
      <div className="p-3 space-y-2">
        <div className="flex gap-3 text-[10px] text-text-muted">
          <span>Step: {traceStep + 1}/{trace.length}</span>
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
        <input type="range" min={0} max={trace.length - 1} value={traceStep}
          onChange={e => { setReplaying(false); setTraceStep(+e.target.value) }}
          className="w-full h-1 accent-teal appearance-none bg-elevated rounded-full cursor-pointer
            [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
            [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-teal [&::-webkit-slider-thumb]:cursor-pointer" />
        {overloads.length > 0 && (
          <Section title="Overloads" icon="warning-outline">
            {overloads.map((o, i) => (
              <div key={i} className="text-[9px] text-text-muted">{o.description || o.nodeKey || `#${o.nodeId}`}</div>
            ))}
          </Section>
        )}
        <KV k="Outcome" v={resolution.outcome || 'unknown'} />
      </div>
    </Panel>
  )
}
