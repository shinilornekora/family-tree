import type { Person } from '../types'

type SidebarProps = {
  person: Person | null
}

export function Sidebar({ person }: SidebarProps) {
  if (!person) {
    return (
      <aside className="sidebar neumorph-card">
        <h3>Person info</h3>
        <p>Select a person to view details.</p>
      </aside>
    )
  }

  return (
    <aside className="sidebar neumorph-card">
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
    </aside>
  )
}
