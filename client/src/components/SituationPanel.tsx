import { useEffect, useState } from 'react'
import { useBoardStore } from '../store/boardStore'
import { api } from '../api'
import type { Situation } from '../types'
import {
  Icon, Panel, PanelHeader, BtnPrimary, BtnAmber, BtnRed, BtnPurple, BtnGhost, Btn,
  Badge, ProgressBar, Section, KV, Input
} from './ui'

const BIOME_COLORS: Record<string, string> = {
  theological: '#a855f7', psychological: '#14b8a6', philosophical: '#f59e0b',
}
const BIOME_LABELS: Record<string, string> = {
  theological: 'THEO', psychological: 'PSYCH', philosophical: 'PHIL',
}
const DIFF_COLORS: Record<string, string> = {
  isolation: '#14b8a6', connection: '#f59e0b', application: '#f43f5e', precision: '#a855f7',
}
const TYPE_LABELS: Record<string, string> = {
  'concept-recognition': 'Concept Recognition', 'scenario-analysis': 'Scenario Analysis',
  trap: 'Trap', mimic: 'Mimic',
}

export function SituationPanel() {
  const currentSituation = useBoardStore(s => s.currentSituation)
  const loadSituation = useBoardStore(s => s.loadSituation)
  const resolveBoard = useBoardStore(s => s.resolveBoard)
  const isResolving = useBoardStore(s => s.isResolving)
  const resolution = useBoardStore(s => s.resolution)
  const flowNodes = useBoardStore(s => s.flowNodes)
  const confidenceBet = useBoardStore(s => s.confidenceBet)
  const setConfidenceBet = useBoardStore(s => s.setConfidenceBet)
  const requestHint = useBoardStore(s => s.requestHint)
  const hintResult = useBoardStore(s => s.hintResult)
  const hintLoading = useBoardStore(s => s.hintLoading)
  const clearHint = useBoardStore(s => s.clearHint)
  const profile = useBoardStore(s => s.profile)
  const plotTwist = useBoardStore(s => s.plotTwist)
  const dismissPlotTwist = useBoardStore(s => s.dismissPlotTwist)
  const fogPenalty = useBoardStore(s => s.fogPenalty)
  const dismissFogPenalty = useBoardStore(s => s.dismissFogPenalty)
  const mutationDetected = useBoardStore(s => s.mutationDetected)
  const dismissMutationDetected = useBoardStore(s => s.dismissMutationDetected)
  const revengeRound = useBoardStore(s => s.revengeRound)
  const dismissRevengeRound = useBoardStore(s => s.dismissRevengeRound)
  const permadeathTriggered = useBoardStore(s => s.permadeathTriggered)
  const dismissPermadeathTriggered = useBoardStore(s => s.dismissPermadeathTriggered)
  const loadGhostReplay = useBoardStore(s => s.loadGhostReplay)
  const [situations, setSituations] = useState<Situation[]>([])
  const [biomeFilter, setBiomeFilter] = useState<string>('all')
  const [generateTopic, setGenerateTopic] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [genError, setGenError] = useState('')

  useEffect(() => {
    api.situations.list().then(setSituations)
  }, [])

  useEffect(() => {
    api.situations.list(biomeFilter === 'all' ? undefined : biomeFilter).then(setSituations)
  }, [biomeFilter])

  const handleGenerate = async () => {
    setIsGenerating(true)
    setGenError('')
    try {
      const result = await api.situations.generate({
        topic: generateTopic,
        biome: biomeFilter === 'all' ? undefined : biomeFilter
      })
      if (result && result.id !== undefined && result.id !== null) {
        const updated = await api.situations.list()
        setSituations(updated)
        loadSituation(result.id)
        setGenerateTopic('')
      } else {
        setGenError('Generation returned an empty result. Check server logs.')
      }
    } catch (err) {
      setGenError(String(err instanceof Error ? err.message : err))
    }
    setIsGenerating(false)
  }

  if (!currentSituation) {
    return (
      <Panel>
        <PanelHeader title="Situation" icon="document-text-outline" />
        <div className="p-3">
          <p className="text-[10px] text-text-muted mb-2">No situation loaded.</p>
          {/* Biome filter */}
          <div className="flex gap-1 mb-2">
            {['all', 'theological', 'psychological', 'philosophical'].map(b => (
              <button key={b} onClick={() => setBiomeFilter(b)}
                className={`px-2 py-1 text-[9px] rounded font-bold transition-colors ${
                  biomeFilter === b
                    ? (b === 'all' ? 'bg-text-dim text-black' : `text-black`)
                    : 'bg-elevated text-text-dim hover:bg-hovered'
                }`}
                style={biomeFilter === b && b !== 'all' ? { backgroundColor: BIOME_COLORS[b], color: '#000' } : {}}>
                {b === 'all' ? 'ALL' : BIOME_LABELS[b] || b.toUpperCase()}
              </button>
            ))}
          </div>
          {/* AI Generate */}
          <div className="p-2 rounded bg-purple/10 border border-purple/20 mb-2">
            <div className="flex items-center gap-1.5 text-[9px] text-purple uppercase tracking-wider font-bold mb-1">
              <Icon name="sparkles-outline" size={10} /> AI Generate
            </div>
            <div className="flex gap-1">
              <Input value={generateTopic} onChange={e => setGenerateTopic(e.target.value)}
                placeholder="Topic (optional)" onKeyDown={e => e.key === 'Enter' && handleGenerate()} />
              <BtnPurple onClick={handleGenerate} loading={isGenerating}>
                {isGenerating ? '' : 'GENERATE'}
              </BtnPurple>
            </div>
            {genError && <div className="text-[9px] text-red mt-1">{genError}</div>}
          </div>
          {/* Situation list */}
          <div className="space-y-1">
            {situations.map(s => (
              <button key={s.id} onClick={() => loadSituation(s.id)}
                className="w-full text-left px-2.5 py-2 bg-elevated/50 text-[11px] text-text-dim rounded
                  hover:bg-hovered hover:text-text transition-colors flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: BIOME_COLORS[s.biome] || '#64748b' }} />
                <span className="flex-1 truncate">{s.title}</span>
                {s.is_cross_biome ? <Icon name="diamond-outline" size={9} className="text-purple" /> : null}
                <span className="text-[9px] text-text-muted font-mono">#{s.id}</span>
              </button>
            ))}
            {situations.length === 0 && (
              <p className="text-[10px] text-text-muted italic">No situations in this biome.</p>
            )}
          </div>
        </div>
      </Panel>
    )
  }

  const body = currentSituation.body_json
  const scoring = resolution?.scoring
  const verdict = scoring?.verdict
  const diffColor = DIFF_COLORS[currentSituation.difficulty_tier] || '#64748b'
  const isTrap = currentSituation.is_trap
  const personaMode = currentSituation.persona_mode
  const biomeColor = BIOME_COLORS[currentSituation.biome] || '#64748b'
  const mimicErrorRaw = currentSituation.mimic_error_json
  const mimicError = mimicErrorRaw ? JSON.parse(mimicErrorRaw) : null
  const isCrossBiome = currentSituation.is_cross_biome

  return (
    <Panel>
      <PanelHeader title="Situation" icon="document-text-outline"
        subtitle={`#${currentSituation.id} · ${currentSituation.biome}`}>
        {isCrossBiome && <Badge color="#a855f7">✧ CROSS</Badge>}
        {isTrap && <Badge color="#dc2626">TRAP</Badge>}
        {personaMode && <Badge color="#f59e0b">PERSONA</Badge>}
        {mimicError && <Badge color="#a855f7">MIMIC</Badge>}
        <Badge color={diffColor}>{currentSituation.difficulty_tier}</Badge>
      </PanelHeader>

      <div className="p-3 space-y-3">
        {/* Type + Title */}
        <div className="text-[9px] text-text-muted uppercase tracking-wider">
          {TYPE_LABELS[body.scenarioType] || body.scenarioType}
        </div>
        <div className="text-[12px] text-text font-bold leading-tight">{currentSituation.title}</div>

        {/* Prompt */}
        <div className="text-[11px] text-text-dim leading-relaxed border-l-2 border-border pl-2 italic">
          {body.prompt}
        </div>

        {/* Question */}
        <div className="text-[11px] text-text font-medium">{body.question}</div>

        {/* Pre-resolve warnings */}
        {mimicError && !resolution && (
          <div className="text-[10px] text-purple italic border-l-2 border-purple pl-2">
            This prompt contains deliberate misuse of framework language. Identify it.
          </div>
        )}
        {isTrap && !resolution && (
          <div className="text-[10px] text-red border border-red/30 rounded p-2 flex items-start gap-1.5">
            <Icon name="warning-outline" size={12} className="flex-shrink-0 mt-0.5" />
            <span>This is a trap. The situation may have no correct answer. Consider refusing to respond.</span>
          </div>
        )}
        {personaMode && !resolution && (
          <div className="text-[10px] text-amber border border-amber/30 rounded p-2 flex items-start gap-1.5">
            <Icon name="person-outline" size={12} className="flex-shrink-0 mt-0.5" />
            <span>Persona Mode active. The comfortable answer may be the wrong one.</span>
          </div>
        )}

        {/* Hint */}
        {hintResult ? (
          <div className="text-[10px] text-amber italic border-l-2 border-amber pl-2">
            <Icon name="bulb-outline" size={10} className="inline mr-1" />Hint: {hintResult.hint}
            <span className="block text-[9px] text-text-muted mt-0.5">Resources remaining: {hintResult.remaining}</span>
            <button onClick={clearHint} className="text-[9px] text-text-muted hover:text-text mt-0.5">Close hint</button>
          </div>
        ) : (
          <BtnAmber onClick={requestHint}
            disabled={hintLoading || !profile || (profile.resources || 0) < 1}
            className="w-full" loading={hintLoading}>
            <Icon name="bulb-outline" size={10} /> REQUEST HINT ({profile?.resources || '?'} resources)
          </BtnAmber>
        )}

        {/* Confidence bet */}
        <Section title="Confidence Bet" icon="trending-up-outline">
          <div className="flex items-center gap-2">
            <input type="range" min={0} max={1} step={0.05} value={confidenceBet}
              onChange={e => setConfidenceBet(+e.target.value)}
              className="flex-1 h-1.5 accent-amber appearance-none bg-elevated rounded-full cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber [&::-webkit-slider-thumb]:cursor-pointer" />
            <span className="text-[11px] text-amber font-bold font-mono w-10 text-right">{Math.round(confidenceBet * 100)}%</span>
          </div>
        </Section>

        {/* Resolve buttons */}
        <div className="flex gap-2">
          <BtnPrimary onClick={() => resolveBoard()} disabled={isResolving || flowNodes.length === 0}
            className="flex-1" loading={isResolving}>
            <Icon name="flash-outline" size={11} /> RESOLVE BOARD
          </BtnPrimary>
          {isTrap && (
            <BtnRed onClick={() => resolveBoard(true)} disabled={isResolving} className="flex-1" loading={isResolving}>
              <Icon name="close-outline" size={11} /> REFUSE
            </BtnRed>
          )}
        </div>

        {/* Post-resolve display */}
        {plotTwist && (
          <div className="text-[10px] text-amber border border-amber/30 rounded p-2 flex items-start gap-1.5">
            <Icon name="shuffle-outline" size={12} className="flex-shrink-0 mt-0.5" />
            <div className="flex-1"><span className="font-bold">Plot Twist: </span>{plotTwist}
              <button onClick={dismissPlotTwist} className="block text-[9px] text-text-muted hover:text-text mt-0.5">Dismiss</button>
            </div>
          </div>
        )}

        {fogPenalty > 0 && (
          <div className="text-[10px] text-indigo border border-indigo/30 rounded p-2 flex items-start gap-1.5">
            <Icon name="cloudy-outline" size={12} className="flex-shrink-0 mt-0.5" />
            <div className="flex-1"><span className="font-bold">Fog Penalty: </span>-{fogPenalty}%
              <button onClick={dismissFogPenalty} className="block text-[9px] text-text-muted hover:text-text mt-0.5">Dismiss</button>
            </div>
          </div>
        )}

        {mutationDetected && (
          <div className="text-[10px] text-coral border border-coral/30 rounded p-2 flex items-start gap-1.5">
            <Icon name="shuffle-outline" size={12} className="flex-shrink-0 mt-0.5" />
            <div className="flex-1"><span className="font-bold">Mutation: </span>{mutationDetected}
              <button onClick={dismissMutationDetected} className="block text-[9px] text-text-muted hover:text-text mt-0.5">Dismiss</button>
            </div>
          </div>
        )}

        {revengeRound && (
          <div className="text-[10px] text-purple border border-purple/30 rounded p-2 flex items-start gap-1.5">
            <Icon name="flash-off-outline" size={12} className="flex-shrink-0 mt-0.5" />
            <div className="flex-1"><span className="font-bold">Revenge Round! </span>Prove your mastery.
              <button onClick={dismissRevengeRound} className="block text-[9px] text-text-muted hover:text-text mt-0.5">Dismiss</button>
            </div>
          </div>
        )}

        {permadeathTriggered && (
          <div className="text-[10px] text-red border border-red/50 rounded p-2 flex items-start gap-1.5 bg-red/10 animate-pulse-glow">
            <Icon name="skull-outline" size={12} className="flex-shrink-0 mt-0.5" />
            <div className="flex-1"><span className="font-bold">Permadeath Triggered!</span> Progress reset.
              <button onClick={dismissPermadeathTriggered} className="block text-[9px] text-text-muted hover:text-text mt-0.5">Acknowledge</button>
            </div>
          </div>
        )}

        {/* Verdict */}
        {resolution && (
          <>
            <div className={`p-2 rounded text-[11px] font-bold flex items-center gap-2 ${
              verdict === 'correct' ? 'bg-teal/20 text-teal' :
              verdict === 'partial' ? 'bg-amber/20 text-amber' : 'bg-red/20 text-red'
            }`}>
              <Icon name={verdict === 'correct' ? 'checkmark-circle' : verdict === 'partial' ? 'alert-circle' : 'close-circle'} size={14} />
              {verdict === 'correct' ? 'CORRECT' : verdict === 'partial' ? 'PARTIAL' : 'INCORRECT'}
              {scoring?.persona_mode_penalty && <span className="text-[9px] text-amber ml-auto">Persona penalty applied</span>}
              {scoring?.mimic_error_detected && <span className="text-[9px] text-purple ml-auto">Mimic error detected</span>}
            </div>

            <Section title="Scoring" icon="stats-chart-outline">
              <KV k="Accuracy" v={`${Math.round((scoring?.accuracy || 0) * 100)}%`} />
              <KV k="Score" v={scoring?.composite_score?.toFixed(2) || '0.00'} />
              <KV k="Efficiency" v={`${Math.round((scoring?.efficiency || 0) * 100)}%`} />
            </Section>

            {scoring?.breakdown && (
              <Section title="Breakdown" icon="bar-chart-outline">
                {['node', 'edge', 'outcome'].map(key => {
                  const b = scoring.breakdown[key as keyof typeof scoring.breakdown]
                  if (!b) return null
                  return (
                    <div key={key} className="mb-1.5">
                      <KV k={key.charAt(0).toUpperCase() + key.slice(1)}
                        v={`${b.matched}/${b.total} (${Math.round(b.score * 100)}%)`} />
                      <ProgressBar value={b.score * 100} color={b.score >= 0.7 ? '#14b8a6' : b.score >= 0.4 ? '#f59e0b' : '#dc2626'} height={3} className="mt-0.5" />
                    </div>
                  )
                })}
              </Section>
            )}

            <KV k="Board outcome" v={resolution.outcome || 'unknown'} />
            {scoring?.expectedOutcome && <KV k="Expected" v={scoring.expectedOutcome} />}

            {resolution.profile && (
              <div className="border-t border-border pt-2 space-y-1">
                <KV k="XP earned" v={`+${resolution.profile.xp_earned}`} className="text-teal" />
                <KV k="Streak" v={resolution.profile.streak?.toString() || '0'} />
                <KV k="Calibration" v={`${Math.round((resolution.profile.calibration_score || 0) * 100)}%`} />
                <button onClick={() => loadGhostReplay(currentSituation.id)}
                  className="text-[10px] text-amber flex items-center gap-1 hover:underline mt-1">
                  <Icon name="eye-outline" size={10} /> View ghost replay
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </Panel>
  )
}
