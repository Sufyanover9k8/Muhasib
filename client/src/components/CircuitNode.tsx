import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { FlowNodeData } from '../store/boardStore'

const LAYER_COLORS: Record<string, string> = {
  foundation: '#a855f7', compass: '#14b8a6', structure: '#f43f5e',
  cycle: '#f59e0b', mechanism: '#06b6d4', desire: '#ec4899',
  prohibition: '#dc2626', insight: '#8b5cf6',
}

const STATE_CLASSES: Record<string, string> = {
  dormant: '', active: 'node-active', overloaded: 'node-overloaded', collapsed: 'node-collapsed',
}

const STATE_COLORS: Record<string, string> = {
  active: '#14b8a6', overloaded: '#f59e0b', collapsed: '#dc2626',
}

export function CircuitNode({ data, selected }: NodeProps) {
  const d = data as unknown as FlowNodeData
  const layerColor = LAYER_COLORS[d.layer] || '#64748b'
  const stateClass = STATE_CLASSES[d.state || 'dormant'] || ''

  return (
    <div className={`px-3 py-2 rounded-lg border-2 min-w-[120px] text-center cursor-grab
      bg-elevated transition-shadow duration-300 ${stateClass}
      ${selected ? 'border-amber' : 'border-transparent'}`}
      style={{ borderLeftColor: layerColor, borderLeftWidth: 4 }}>
      <Handle type="target" position={Position.Left} className="!bg-teal" />
      <div className="text-[10px] text-text-muted uppercase tracking-wider">{d.layer}</div>
      <div className="text-[12px] font-semibold text-text">{d.label}</div>
      <div className="flex gap-2 justify-center mt-0.5 text-[9px] text-text-dim">
        <span>cap:{d.capacity}</span>
        <span className="text-teal">{d.rules}</span>
      </div>
      {d.state && d.state !== 'dormant' && (
        <div className="text-[9px] mt-0.5 font-bold uppercase" style={{ color: STATE_COLORS[d.state] || '#64748b' }}>
          {d.state}
        </div>
      )}
      <Handle type="source" position={Position.Right} className="!bg-coral" />
    </div>
  )
}
