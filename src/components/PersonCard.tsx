import { memo } from 'react'
import type { Person } from '../types'
import { formatPersonName } from '../utils/tree'

type PersonCardProps = {
  person: Person
  selected: boolean
  highlighted: boolean
  onClick: () => void
}

export const PersonCard = memo(function PersonCard({
  person,
  selected,
  highlighted,
  onClick,
}: PersonCardProps) {
  return (
    <button
      type="button"
      className={`person-card ${selected ? 'selected' : ''} ${highlighted ? 'highlighted' : ''}`}
      onClick={onClick}
      title={person.notes}
    >
      <div className="person-name">{formatPersonName(person)}</div>
      <div className="person-meta">
        <span>{person.birth.date || 'Unknown birth date'}</span>
        <span>{person.birth.place || 'Unknown place'}</span>
      </div>
    </button>
  )
})
