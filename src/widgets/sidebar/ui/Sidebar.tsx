import type { CSSProperties } from 'react'
import { NeumorphCard } from '../../../shared/ui/NeumorphCard'
import type { Person } from '../../../shared/types/familyTree'

type SidebarProps = {
  person: Person | null
  className?: string
  style?: CSSProperties
}

export function Sidebar({ person, className = '', style }: SidebarProps) {
  if (!person) {
    return (
      <NeumorphCard className={`sidebar scrollable-panel ${className}`.trim()} style={style}>
        <h3>Person info</h3>
        <p>Select a person to view details.</p>
      </NeumorphCard>
    )
  }

  return (
    <NeumorphCard className={`sidebar scrollable-panel ${className}`.trim()} style={style}>
      <h3>
        {person.firstName} {person.lastName}
      </h3>
      <p>
        <strong>Gender:</strong> {person.gender}
      </p>
      <p>
        <strong>Birth:</strong> {person.birth.date} ({person.birth.place})
      </p>
      <p>
        <strong>Death:</strong>{' '}
        {person.death.date && person.death.place ? `${person.death.date} (${person.death.place})` : 'N/A'}
      </p>
      <p>
        <strong>Parents:</strong> {person.relations.parents.length}
      </p>
      <p>
        <strong>Partners:</strong> {person.relations.partners.length}
      </p>
      <p>
        <strong>Children:</strong> {person.relations.children.length}
      </p>
      <p>{person.notes || 'No notes'}</p>
    </NeumorphCard>
  )
}
