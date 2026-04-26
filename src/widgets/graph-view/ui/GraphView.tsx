import { memo, useEffect, useMemo } from 'react'
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { toGraphElements } from '../../../shared/lib/familyTree'
import type { FamilyTreeData } from '../../../shared/types/familyTree'

type GraphViewProps = {
  data: FamilyTreeData
  selectedId: string | null
  onSelect: (id: string) => void
}

export const GraphView = memo(function GraphView({ data, selectedId, onSelect }: GraphViewProps) {
  const elements = useMemo(() => toGraphElements(data), [data])
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(elements.nodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(elements.edges)

  useEffect(() => {
    setNodes(elements.nodes.map((node) => ({ ...node, selected: node.id === selectedId })))
    setEdges(elements.edges)
  }, [elements.nodes, elements.edges, selectedId, setNodes, setEdges])

  return (
    <div className="graph-wrapper">
      <ReactFlow
        fitView
        fitViewOptions={{ padding: 0.25 }}
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={(_, node) => onSelect(node.id)}
      >
        <Background />
        <MiniMap />
        <Controls />
      </ReactFlow>
    </div>
  )
})
