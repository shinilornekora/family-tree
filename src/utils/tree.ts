import type { Edge, Node } from '@xyflow/react'
import type { FamilyTreeData, Person } from '../types'

export type IndexedData = {
  peopleMap: Map<string, Person>
  childrenMap: Map<string, string[]>
}

export const indexData = (data: FamilyTreeData): IndexedData => {
  const peopleMap = new Map(data.people.map((person) => [person.id, person]))
  const childrenMap = new Map<string, string[]>()

  for (const person of data.people) {
    childrenMap.set(person.id, person.relations.children ?? [])
  }

  return { peopleMap, childrenMap }
}

export const buildTree = (
  rootId: string,
  childrenMap: Map<string, string[]>,
  collapsed: Set<string>,
): Map<number, string[]> => {
  const levels = new Map<number, string[]>()
  const queue: Array<{ id: string; depth: number }> = [{ id: rootId, depth: 0 }]
  const visited = new Set<string>()

  while (queue.length > 0) {
    const current = queue.shift()
    if (!current || visited.has(current.id)) continue
    visited.add(current.id)

    const layer = levels.get(current.depth) ?? []
    layer.push(current.id)
    levels.set(current.depth, layer)

    if (collapsed.has(current.id)) continue

    const children = childrenMap.get(current.id) ?? []
    for (const childId of children) {
      if (!visited.has(childId)) {
        queue.push({ id: childId, depth: current.depth + 1 })
      }
    }
  }

  return levels
}

export const toGraphElements = (data: FamilyTreeData) => {
  const nodes: Node[] = data.people.map((person) => ({
    id: person.id,
    data: {
      label: `${person.firstName} ${person.lastName}`,
    },
    position: { x: 0, y: 0 },
    style: {
      background: '#e0e0e0',
      borderRadius: 18,
      border: 'none',
      boxShadow: '8px 8px 16px #bebebe, -8px -8px 16px #ffffff',
      color: '#404252',
      padding: '10px',
      width: 190,
    },
  }))

  const edges: Edge[] = []
  const edgeIds = new Set<string>()

  for (const person of data.people) {
    for (const childId of person.relations.children) {
      const edgeId = `child-${person.id}-${childId}`
      if (!edgeIds.has(edgeId)) {
        edges.push({
          id: edgeId,
          source: person.id,
          target: childId,
          label: 'child',
          animated: false,
          style: { stroke: '#7a7f93' },
        })
        edgeIds.add(edgeId)
      }
    }

    for (const partnerId of person.relations.partners) {
      const [left, right] = [person.id, partnerId].sort()
      const edgeId = `partner-${left}-${right}`
      if (!edgeIds.has(edgeId)) {
        edges.push({
          id: edgeId,
          source: person.id,
          target: partnerId,
          label: 'partner',
          style: { stroke: '#a26dde', strokeDasharray: '4 2' },
        })
        edgeIds.add(edgeId)
      }
    }
  }

  return { nodes, edges }
}

export const formatPersonName = (person: Person) => `${person.firstName} ${person.lastName}`
