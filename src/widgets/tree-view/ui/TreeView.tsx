import { memo, useMemo } from 'react'
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch'
import { formatPersonName, indexData } from '../../../shared/lib/familyTree'
import type { FamilyTreeData } from '../../../shared/types/familyTree'

type TreeViewProps = {
  data: FamilyTreeData
  selectedId: string | null
  search: string
  collapsedIds: Set<string>
  onSelect: (id: string) => void
  onToggleCollapse: (id: string) => void
}

export const TreeView = memo(function TreeView({
  data,
  selectedId,
  search,
  collapsedIds,
  onSelect,
  onToggleCollapse,
}: TreeViewProps) {
  const { peopleMap } = useMemo(() => indexData(data), [data])
  const roots = useMemo(
    () => data.people.filter((person) => person.relations.parents.length === 0).map((person) => person.id),
    [data.people],
  )
  const selectedPerson = selectedId ? peopleMap.get(selectedId) : null

  const normalizedSearch = search.trim().toLowerCase()

  const getRelationLabel = (id: string) => {
    if (!selectedPerson) return ''
    if (id === selectedPerson.id) return 'Self'
    if (selectedPerson.relations.parents.includes(id)) return 'Parent'
    if (selectedPerson.relations.children.includes(id)) return 'Child'
    if (selectedPerson.relations.partners.includes(id)) return 'Partner'
    return 'Relative'
  }

  const renderNode = (id: string, visitedPath: Set<string>) => {
    const person = peopleMap.get(id)
    if (!person) return null
    if (visitedPath.has(id)) return null

    const fullName = formatPersonName(person).toLowerCase()
    const isVisible = !normalizedSearch || fullName.includes(normalizedSearch)
    const hasChildren = person.relations.children.length > 0
    const nextVisitedPath = new Set(visitedPath)
    nextVisitedPath.add(id)

    return (
      <li key={id} className={isVisible ? '' : 'faded'}>
        <div className="tree-node-card">
          <button
            type="button"
            className={`person-card ${selectedId === id ? 'selected' : ''}`}
            onClick={() => onSelect(id)}
          >
            <div className="person-name">{formatPersonName(person)}</div>
            {selectedPerson && <span className="relation-pill">{getRelationLabel(id)}</span>}
            <div className="person-meta">
              <span>{person.birth.date || 'Unknown birth date'}</span>
              <span>{person.birth.place || 'Unknown place'}</span>
            </div>
          </button>
          {hasChildren && (
            <button type="button" className="collapse-btn" onClick={() => onToggleCollapse(id)}>
              {collapsedIds.has(id) ? 'Expand' : 'Collapse'}
            </button>
          )}
        </div>
        {!collapsedIds.has(id) && hasChildren && (
          <ul className="tree-children">
            {person.relations.children.map((childId) => renderNode(childId, nextVisitedPath))}
          </ul>
        )}
      </li>
    )
  }

  return (
    <TransformWrapper minScale={0.2} maxScale={2.2} initialScale={0.9} limitToBounds={false} panning={{ velocityDisabled: true }}>
      <TransformComponent wrapperClass="tree-transform-wrapper" contentClass="tree-transform-content">
        <div className="tree-canvas forest-canvas">
          <ul className="forest-roots">{roots.map((rootId) => renderNode(rootId, new Set<string>()))}</ul>
        </div>
      </TransformComponent>
    </TransformWrapper>
  )
})
