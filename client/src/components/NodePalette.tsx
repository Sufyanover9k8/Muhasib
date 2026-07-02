import { useBoardStore } from '../store/boardStore'
import { Icon, ProgressBar, Badge, Section } from './ui'

const LAYER_ICONS: Record<string, string> = {
  foundation: 'layers-outline',
  compass: 'navigate-outline',
  structure: 'grid-outline',
  cycle: 'sync-outline',
  mechanism: 'settings-outline',
  desire: 'heart-outline',
  prohibition: 'shield-outline',
  insight: 'bulb-outline',
  lens: 'eye-outline',
}

const LAYER_COLORS: Record<string, string> = {
  foundation: '#a855f7',
  compass: '#14b8a6',
  structure: '#f43f5e',
  cycle: '#f59e0b',
  mechanism: '#06b6d4',
  desire: '#ec4899',
  prohibition: '#dc2626',
  insight: '#8b5cf6',
  lens: '#6366f1',
}

export function NodePalette() {
  const frameworkNodes = useBoardStore(s => s.frameworkNodes)
  const playerNodes = useBoardStore(s => s.playerNodes)
  const addNodeToBoard = useBoardStore(s => s.addNodeToBoard)
  const availableCompounds = useBoardStore(s => s.availableCompounds)
  const discoveredCompounds = useBoardStore(s => s.discoveredCompounds)

  const layers = [...new Set(frameworkNodes.filter(n => !n.is_compound).map(n => n.layer))]
  const compoundNodes = frameworkNodes.filter(n => n.is_compound)

  return (
    <div className="w-64 bg-surface border-r border-border overflow-y-auto flex-shrink-0">
      <div className="px-3 py-2.5 border-b border-border bg-elevated/30">
        <div className="flex items-center gap-2">
          <Icon name="cube-outline" size={14} className="text-teal" />
          <h2 className="text-[11px] font-bold text-text tracking-wider uppercase">Node Library</h2>
        </div>
        <p className="text-[9px] text-text-muted mt-0.5">Click to add to the board</p>
      </div>
      {layers.map(layer => {
        const nodes = frameworkNodes.filter(n => n.layer === layer && !n.is_compound)
        const color = LAYER_COLORS[layer] || '#64748b'
        return (
          <Section key={layer} title={layer} icon={LAYER_ICONS[layer]}>
            <div className="space-y-1">
              {nodes.map(node => {
                const pn = playerNodes.find(p => p.node_id === node.id)
                const mastery = pn ? pn.mastery_level : 0
                const strength = pn ? pn.strength : 0.5
                const decayed = strength < 0.6
                return (
                  <button key={node.id} onClick={() => addNodeToBoard(node)}
                    className={`w-full text-left px-2 py-1.5 rounded transition-all duration-150 cursor-pointer border-l-[3px]
                      ${decayed ? 'bg-red/5 border-red/30 hover:bg-red/10' : 'bg-elevated/50 hover:bg-hovered'}`}
                    style={{ borderLeftColor: color }}>
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-[11px] font-medium truncate ${decayed ? 'text-text-dim/60' : 'text-text'}`}>{node.name}</span>
                      <Badge color={color}>{node.rules?.onReceive || node.signal_rules_json?.onReceive || '?'}</Badge>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <ProgressBar value={mastery * 100} color={color} height={3} className="flex-1" />
                      <span className="text-[8px] text-text-muted font-mono">{Math.round(mastery * 100)}%</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </Section>
        )
      })}
      {compoundNodes.length > 0 && (
        <Section title="Compounds" icon="diamond-outline">
          <div className="space-y-1">
            {compoundNodes.map(node => {
              const discovered = discoveredCompounds?.some((d: any) => d.node_id === node.id)
              const cd = availableCompounds?.find(c => c.compound_key === node.key)
              return (
                <button key={node.id} onClick={() => addNodeToBoard(node)}
                  className="w-full text-left px-2 py-1.5 rounded bg-purple/5 border border-purple/20 hover:bg-purple/10 transition-all duration-150">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-medium text-purple truncate">{node.name}</span>
                    {discovered && <span className="text-[8px] text-teal font-bold">✓</span>}
                  </div>
                  {cd && <span className="text-[8px] text-text-muted block mt-0.5">{cd.description}</span>}
                </button>
              )
            })}
          </div>
        </Section>
      )}
    </div>
  )
}
