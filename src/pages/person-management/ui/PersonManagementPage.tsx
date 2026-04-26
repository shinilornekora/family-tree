import { useEffect, useMemo, useState } from 'react'
import { useFamilyTreeStore } from '../../../entities/family-tree/model/useFamilyTreeStore'
import { t } from '../../../shared/i18n/translations'
import { formatPersonName } from '../../../shared/lib/familyTree'
import type { FamilyEventType, Person } from '../../../shared/types/familyTree'
import { NeumorphButton } from '../../../shared/ui/NeumorphButton'
import { NeumorphCard } from '../../../shared/ui/NeumorphCard'

const emptyPerson = (): Person => ({
  id: '',
  firstName: '',
  lastName: '',
  gender: 'other',
  birth: { date: '', place: '' },
  death: { date: null, place: null },
  deathComment: '',
  photo: '',
  notes: '',
  comments: [],
  relations: { parents: [], partners: [], children: [] },
})

export function PersonManagementPage() {
  const { data, upsertPerson, deletePerson, addEvent, language } = useFamilyTreeStore()
  const [activeId, setActiveId] = useState<string | null>(data.people[0]?.id ?? null)
  const [newComment, setNewComment] = useState('')
  const [eventDraft, setEventDraft] = useState({
    type: 'marriage' as FamilyEventType,
    title: '',
    date: '',
    place: '',
    spouseA: '',
    spouseB: '',
    notes: '',
  })
  const activePerson = useMemo(
    () => data.people.find((person) => person.id === activeId) ?? emptyPerson(),
    [data.people, activeId],
  )
  const [draft, setDraft] = useState<Person>(activePerson)
  useEffect(() => {
    setDraft(activePerson)
  }, [activePerson])

  const syncDraft = (person: Person) => {
    setActiveId(person.id || null)
    setDraft(person)
  }

  const updateRelation = (key: 'parents' | 'partners' | 'children', values: string[]) => {
    setDraft((prev) => ({ ...prev, relations: { ...prev.relations, [key]: values } }))
  }

  const pushComment = () => {
    const value = newComment.trim()
    if (!value) return
    setDraft((prev) => ({ ...prev, comments: [...(prev.comments ?? []), value] }))
    setNewComment('')
  }

  const saveEvent = () => {
    const participants = [eventDraft.spouseA, eventDraft.spouseB].filter(Boolean)
    if (participants.length < 2) return
    addEvent({
      id: `event-${Date.now()}`,
      type: eventDraft.type,
      title: eventDraft.title || `${eventDraft.type} event`,
      date: eventDraft.date,
      place: eventDraft.place,
      participants,
      notes: eventDraft.notes,
    })
    setEventDraft({
      type: 'marriage',
      title: '',
      date: '',
      place: '',
      spouseA: '',
      spouseB: '',
      notes: '',
    })
  }

  return (
    <section className="page-shell page-editor">
      <header className="top-panel">
        <h1>{t(language, 'managementTitle')}</h1>
        <p className="subtitle">{t(language, 'managementSubtitle')}</p>
      </header>

      <section className="editor-layout">
        <NeumorphCard className="people-list scrollable-panel">
          <div className="editor-header-row">
            <h3>{t(language, 'people')}</h3>
            <NeumorphButton onClick={() => syncDraft({ ...emptyPerson(), id: `p-${Date.now()}` })}>
              {t(language, 'newPerson')}
            </NeumorphButton>
          </div>
          <label>
            {t(language, 'people')}
            <select
              className="neu-input people-select"
              size={16}
              value={activeId ?? ''}
              onChange={(e) => {
                const person = data.people.find((item) => item.id === e.target.value)
                if (person) syncDraft(person)
              }}
            >
              {data.people.map((person) => (
                <option key={person.id} value={person.id}>
                  {formatPersonName(person)}
                </option>
              ))}
            </select>
          </label>
        </NeumorphCard>

        <NeumorphCard className="editor-form scrollable-panel">
          <div className="person-preview">
            <h3>{formatPersonName(draft) || 'Preview'}</h3>
            <p>{draft.birth.date || 'Unknown birth'} - {draft.death.date || '...'}</p>
            <p>{draft.notes || 'No description'}</p>
          </div>
          <div className="form-grid">
            <label>
              First name
              <input
                className="neu-input"
                value={draft.firstName}
                onChange={(e) => setDraft((prev) => ({ ...prev, firstName: e.target.value }))}
              />
            </label>
            <label>
              Last name
              <input
                className="neu-input"
                value={draft.lastName}
                onChange={(e) => setDraft((prev) => ({ ...prev, lastName: e.target.value }))}
              />
            </label>
            <label>
              Gender
              <select
                className="neu-input"
                value={draft.gender}
                onChange={(e) => setDraft((prev) => ({ ...prev, gender: e.target.value as Person['gender'] }))}
              >
                <option value="male">male</option>
                <option value="female">female</option>
                <option value="other">other</option>
              </select>
            </label>
            <label>
              Birth date
              <input
                className="neu-input"
                value={draft.birth.date}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, birth: { ...prev.birth, date: e.target.value } }))
                }
              />
            </label>
            <label>
              Birth place
              <input
                className="neu-input"
                value={draft.birth.place}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, birth: { ...prev.birth, place: e.target.value } }))
                }
              />
            </label>
            <label>
              Parents
              <select
                className="neu-input multi-select"
                multiple
                value={draft.relations.parents}
                onChange={(e) =>
                  updateRelation(
                    'parents',
                    Array.from(e.target.selectedOptions).map((option) => option.value),
                  )
                }
              >
                {data.people
                  .filter((person) => person.id !== draft.id)
                  .map((person) => (
                    <option key={`parent-${person.id}`} value={person.id}>
                      {formatPersonName(person)}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Partners
              <select
                className="neu-input multi-select"
                multiple
                value={draft.relations.partners}
                onChange={(e) =>
                  updateRelation(
                    'partners',
                    Array.from(e.target.selectedOptions).map((option) => option.value),
                  )
                }
              >
                {data.people
                  .filter((person) => person.id !== draft.id)
                  .map((person) => (
                    <option key={`partner-${person.id}`} value={person.id}>
                      {formatPersonName(person)}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Children
              <select
                className="neu-input multi-select"
                multiple
                value={draft.relations.children}
                onChange={(e) =>
                  updateRelation(
                    'children',
                    Array.from(e.target.selectedOptions).map((option) => option.value),
                  )
                }
              >
                {data.people
                  .filter((person) => person.id !== draft.id)
                  .map((person) => (
                    <option key={`child-${person.id}`} value={person.id}>
                      {formatPersonName(person)}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              {t(language, 'unknownDeath')}
              <input
                className="neu-input"
                value={draft.deathComment ?? ''}
                onChange={(e) => setDraft((prev) => ({ ...prev, deathComment: e.target.value }))}
              />
            </label>
            <label className="full">
              Notes
              <textarea
                className="neu-input neu-textarea"
                value={draft.notes}
                onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
              />
            </label>
            <label className="full">
              {t(language, 'comments')}
              <div className="inline-controls">
                <input className="neu-input" value={newComment} onChange={(e) => setNewComment(e.target.value)} />
                <NeumorphButton onClick={pushComment}>{t(language, 'addComment')}</NeumorphButton>
              </div>
              <div className="comment-list">
                {(draft.comments ?? []).map((comment, index) => (
                  <div key={`comment-${index}`} className="comment-item">
                    {comment}
                  </div>
                ))}
              </div>
            </label>
          </div>

          <div className="inline-controls">
            <NeumorphButton onClick={() => upsertPerson(draft)}>{t(language, 'savePerson')}</NeumorphButton>
            <NeumorphButton
              onClick={() => {
                if (!draft.id) return
                deletePerson(draft.id)
                setActiveId(null)
                setDraft(emptyPerson())
              }}
            >
              {t(language, 'deletePerson')}
            </NeumorphButton>
          </div>

          <div className="event-editor">
            <h3>{t(language, 'events')}</h3>
            <div className="form-grid">
              <label>
                Type
                <select
                  className="neu-input"
                  value={eventDraft.type}
                  onChange={(e) => setEventDraft((prev) => ({ ...prev, type: e.target.value as FamilyEventType }))}
                >
                  <option value="marriage">marriage</option>
                  <option value="divorce">divorce</option>
                  <option value="move">move</option>
                  <option value="custom">custom</option>
                </select>
              </label>
              <label>
                Title
                <input
                  className="neu-input"
                  value={eventDraft.title}
                  onChange={(e) => setEventDraft((prev) => ({ ...prev, title: e.target.value }))}
                />
              </label>
              <label>
                Date
                <input
                  className="neu-input"
                  value={eventDraft.date}
                  onChange={(e) => setEventDraft((prev) => ({ ...prev, date: e.target.value }))}
                />
              </label>
              <label>
                Place
                <input
                  className="neu-input"
                  value={eventDraft.place}
                  onChange={(e) => setEventDraft((prev) => ({ ...prev, place: e.target.value }))}
                />
              </label>
              <label>
                Spouse / Participant A
                <select
                  className="neu-input"
                  value={eventDraft.spouseA}
                  onChange={(e) => setEventDraft((prev) => ({ ...prev, spouseA: e.target.value }))}
                >
                  <option value="">select</option>
                  {data.people.map((person) => (
                    <option key={`a-${person.id}`} value={person.id}>
                      {formatPersonName(person)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Spouse / Participant B
                <select
                  className="neu-input"
                  value={eventDraft.spouseB}
                  onChange={(e) => setEventDraft((prev) => ({ ...prev, spouseB: e.target.value }))}
                >
                  <option value="">select</option>
                  {data.people.map((person) => (
                    <option key={`b-${person.id}`} value={person.id}>
                      {formatPersonName(person)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="full">
                Notes
                <textarea
                  className="neu-input neu-textarea"
                  value={eventDraft.notes}
                  onChange={(e) => setEventDraft((prev) => ({ ...prev, notes: e.target.value }))}
                />
              </label>
            </div>
            <NeumorphButton onClick={saveEvent}>{t(language, 'createEvent')}</NeumorphButton>
          </div>
        </NeumorphCard>
      </section>
    </section>
  )
}
