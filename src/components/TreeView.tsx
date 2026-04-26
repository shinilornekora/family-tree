import { memo, useMemo } from 'react'
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch'
import type { Person } from '../types'
import { buildTree, formatPersonName, indexData } from '../utils/tree'
import { TreeNode } from './TreeNode'

type TreeViewProps = {
  data: { people: Person[] }
  rootId: string
  selectedId: string | null
  search: string
  collapsedIds: Set<string>
  onSelect: (id: string) => void
  onToggleCollapse: (id: string) => void
}

export const TreeView = memo(function TreeView({
  data,
  rootId,
  selectedId,
  search,
  collapsedIds,
  onSelect,
  onToggleCollapse,
}: TreeViewProps) {
  const { peopleMap, childrenMap } = useMemo(
    () => indexData({ people: data.people, families: [] }),
    [data.people],
  )
  const levels = useMemo(() => buildTree(rootId, childrenMap, collapsedIds), [rootId, childrenMap, collapsedIds])

  const selectedPerson = selectedId ? peopleMap.get(selectedId) : null
  const relatedSet = useMemo(() => {
    if (!selectedPerson) return new Set<string>()
    return new Set([
      ...selectedPerson.relations.parents,
      ...selectedPerson.relations.children,
      ...selectedPerson.relations.partners,
      selectedPerson.id,
    ])
  }, [selectedPerson])

  const normalizedSearch = search.trim().toLowerCase()

  return (
    <TransformWrapper minScale={0.3} maxScale={2.2} initialScale={0.8}>
      <TransformComponent wrapperClass="tree-transform-wrapper" contentClass="tree-transform-content">
        <div className="tree-canvas">
          {[...levels.entries()].map(([depth, ids]) => (
            <div className="tree-level" key={depth}>
              {ids.map((id) => {
                const person = peopleMap.get(id)
                if (!person) return null
                const fullName = formatPersonName(person).toLowerCase()
                const matchesSearch = normalizedSearch.length === 0 || fullName.includes(normalizedSearch)

                return (
                  <div key={person.id} className={matchesSearch ? '' : 'faded'}>
                    <TreeNode
                      person={person}
                      selected={selectedId === person.id}
                      highlighted={relatedSet.has(person.id)}
                      collapsed={collapsedIds.has(person.id)}
                      hasChildren={(childrenMap.get(person.id)?.length ?? 0) > 0}
                      onSelect={() => onSelect(person.id)}
                      onToggleCollapse={() => onToggleCollapse(person.id)}
                    />
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </TransformComponent>
    </TransformWrapper>
  )
})
