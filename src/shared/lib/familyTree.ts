import type { Edge, Node } from '@xyflow/react'
import type { FamilyTreeData, Person } from '../types/familyTree'

export const formatPersonName = (person: Person) => `${person.firstName} ${person.lastName}`

export const createPersonId = (index: number) => `p-${index.toString().padStart(4, '0')}`

export const buildLargeTreeData = (size = 1200): FamilyTreeData => {
  const people: Person[] = []
  const families: FamilyTreeData['families'] = []
  const branchFactor = 4
  const generationRoots = 6
  const roots = Math.min(generationRoots, size)

  for (let i = 0; i < size; i += 1) {
    const id = createPersonId(i + 1)
    const generation = i < roots ? 0 : Math.floor(Math.log((i - roots + 1) * (branchFactor - 1) + 1) / Math.log(branchFactor))
    people.push({
      id,
      firstName: `Name${i + 1}`,
      lastName: `Branch${Math.floor(i / 8) + 1}`,
      gender: i % 3 === 0 ? 'male' : i % 3 === 1 ? 'female' : 'other',
      birth: { date: `${1940 + generation * 18 + (i % 9)}-01-01`, place: `City-${(i % 25) + 1}` },
      death: { date: null, place: null },
      deathComment: '',
      photo: '',
      notes: `Generated branch node #${i + 1}`,
      comments: [],
      relations: {
        parents: [],
        partners: [],
        children: [],
      },
    })
  }

  const byId = new Map(people.map((person) => [person.id, person]))
  for (let i = roots; i < size; i += 1) {
    const child = byId.get(createPersonId(i + 1))
    if (!child) continue
    const parentAIndex = Math.floor((i - roots) / branchFactor)
    const parentAId = createPersonId((parentAIndex % size) + 1)
    const parentBId = createPersonId(((parentAIndex + roots) % size) + 1)
    child.relations.parents = [parentAId, parentBId]
  }

  for (const person of people) {
    for (const parentId of person.relations.parents) {
      const parent = byId.get(parentId)
      if (parent && !parent.relations.children.includes(person.id)) {
        parent.relations.children.push(person.id)
      }
    }
  }

  for (let i = 0; i < size - 1; i += 2) {
    const a = byId.get(createPersonId(i + 1))
    const b = byId.get(createPersonId(i + 2))
    if (!a || !b) continue
    if (!a.relations.partners.includes(b.id)) a.relations.partners.push(b.id)
    if (!b.relations.partners.includes(a.id)) b.relations.partners.push(a.id)
  }

  let familyIndex = 1
  for (const person of people) {
    const keyParents = [...person.relations.parents].sort()
    if (keyParents.length > 0) {
      families.push({
        id: `f-${familyIndex}`,
        parents: keyParents,
        children: [person.id],
      })
      familyIndex += 1
    }
  }

  return { people, families, events: [] }
}

export const indexData = (data: FamilyTreeData) => {
  const peopleMap = new Map(data.people.map((person) => [person.id, person]))
  const childrenMap = new Map<string, string[]>()
  for (const person of data.people) {
    childrenMap.set(person.id, person.relations.children ?? [])
  }
  return { peopleMap, childrenMap }
}

export const buildTreeLevels = (
  rootId: string,
  childrenMap: Map<string, string[]>,
  collapsed: Set<string>,
): Map<number, string[]> => {
  const levels = new Map<number, string[]>()
  const queue: Array<{ id: string; depth: number }> = [{ id: rootId, depth: 0 }]
  const visited = new Set<string>()

  while (queue.length) {
    const next = queue.shift()
    if (!next || visited.has(next.id)) continue
    visited.add(next.id)
    levels.set(next.depth, [...(levels.get(next.depth) ?? []), next.id])
    if (collapsed.has(next.id)) continue
    for (const childId of childrenMap.get(next.id) ?? []) {
      if (!visited.has(childId)) queue.push({ id: childId, depth: next.depth + 1 })
    }
  }

  return levels
}

export const toGraphElements = (data: FamilyTreeData) => {
  const nodes: Node[] = data.people.map((person, index) => ({
    id: person.id,
    data: { label: formatPersonName(person) },
    position: { x: (index % 6) * 240, y: Math.floor(index / 6) * 180 },
    style: {
      background: '#e0e0e0',
      borderRadius: 16,
      border: 'none',
      boxShadow: '8px 8px 16px #bebebe, -8px -8px 16px #ffffff',
      color: '#3f4458',
      width: 190,
    },
  }))

  const edges: Edge[] = []
  const seen = new Set<string>()
  for (const person of data.people) {
    for (const childId of person.relations.children) {
      const id = `c-${person.id}-${childId}`
      if (!seen.has(id)) {
        edges.push({ id, source: person.id, target: childId, label: 'child', style: { stroke: '#6d7286' } })
        seen.add(id)
      }
    }
    for (const partnerId of person.relations.partners) {
      const [a, b] = [person.id, partnerId].sort()
      const id = `p-${a}-${b}`
      if (!seen.has(id)) {
        edges.push({ id, source: a, target: b, label: 'partner', style: { stroke: '#9b7cc7', strokeDasharray: '5 3' } })
        seen.add(id)
      }
    }
  }
  return { nodes, edges }
}
