import { memo, useEffect, useMemo } from 'react'
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node,
  useEdgesState,
  useNodesState,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { FamilyTreeData } from '../types'
import { toGraphElements } from '../utils/tree'

type GraphViewProps = {
  data: FamilyTreeData
  selectedId: string | null
  onSelect: (id: string) => void
}

export const GraphView = memo(function GraphView({ data, selectedId, onSelect }: GraphViewProps) {
  const elements = useMemo(() => toGraphElements(data), [data])
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(
    elements.nodes.map((node) => ({
      ...node,
      selected: node.id === selectedId,
    })),
  )
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(elements.edges)

  useEffect(() => {
    setNodes(
      elements.nodes.map((node) => ({
        ...node,
        selected: node.id === selectedId,
      })),
    )
    setEdges(elements.edges)
  }, [elements.nodes, elements.edges, selectedId, setNodes, setEdges])

  return (
    <div className="graph-wrapper">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={(_, node) => onSelect(node.id)}
        fitView
      >
        <Background />
        <MiniMap />
        <Controls />
      </ReactFlow>
    </div>
  )
})
