import type { Person } from '../types'
import { PersonCard } from './PersonCard'

type TreeNodeProps = {
  person: Person
  selected: boolean
  highlighted: boolean
  collapsed: boolean
  hasChildren: boolean
  onSelect: () => void
  onToggleCollapse: () => void
}

export function TreeNode({
  person,
  selected,
  highlighted,
  collapsed,
  hasChildren,
  onSelect,
  onToggleCollapse,
}: TreeNodeProps) {
  return (
    <div className="tree-node">
      <PersonCard person={person} selected={selected} highlighted={highlighted} onClick={onSelect} />
      {hasChildren && (
        <button type="button" className="collapse-btn" onClick={onToggleCollapse}>
          {collapsed ? 'Expand' : 'Collapse'}
        </button>
      )}
    </div>
  )
}
