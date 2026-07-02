import { useCallback, useRef, useEffect } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type NodeTypes,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useBoardStore } from '../store/boardStore'
import { CircuitNode } from './CircuitNode'

const nodeTypes: NodeTypes = {
  circuitNode: CircuitNode,
}

export function BoardCanvas() {
  const flowNodes = useBoardStore(s => s.flowNodes)
  const flowEdges = useBoardStore(s => s.flowEdges)
  const onNodesChange = useBoardStore(s => s.onNodesChange)
  const onEdgesChange = useBoardStore(s => s.onEdgesChange)
  const onConnect = useBoardStore(s => s.onConnect)
  const removeSelected = useBoardStore(s => s.removeSelected)
  const saveBoard = useBoardStore(s => s.saveBoard)
  const boardId = useBoardStore(s => s.boardId)

  const keyHandler = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Backspace' || e.key === 'Delete') {
      removeSelected()
    }
  }, [removeSelected])

  useEffect(() => {
    window.addEventListener('keydown', keyHandler)
    return () => window.removeEventListener('keydown', keyHandler)
  }, [keyHandler])

  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => {
    if (!boardId) return
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => saveBoard(), 1000)
    return () => clearTimeout(saveTimer.current)
  }, [flowNodes, flowEdges])

  return (
    <div className="flex-1 h-full">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        colorMode="dark"
        defaultEdgeOptions={{ animated: true, style: { stroke: '#14b8a6', strokeWidth: 2 } }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#1a1a1e" />
        <Controls />
        <MiniMap
          nodeColor={(n) => {
            const d = n.data as Record<string, unknown>
            const state = d?.state as string
            if (state === 'collapsed') return '#dc2626'
            if (state === 'overloaded') return '#f59e0b'
            if (state === 'active') return '#14b8a6'
            return '#3f3f46'
          }}
          maskColor="#0a0a0c"
          style={{ background: '#121214' }}
        />
      </ReactFlow>
    </div>
  )
}
