export type Gender = 'male' | 'female' | 'other'

export type RelationSet = {
  parents: string[]
  partners: string[]
  children: string[]
}

export type Person = {
  id: string
  firstName: string
  lastName: string
  gender: Gender
  birth: {
    date: string
    place: string
  }
  death: {
    date: string | null
    place: string | null
  }
  deathComment?: string
  photo: string
  notes: string
  comments?: string[]
  relations: RelationSet
}

export type Family = {
  id: string
  parents: string[]
  children: string[]
}

export type FamilyEventType = 'marriage' | 'divorce' | 'move' | 'custom'

export type FamilyEvent = {
  id: string
  type: FamilyEventType
  title: string
  date: string
  place: string
  participants: string[]
  notes: string
}

export type FamilyTreeData = {
  people: Person[]
  families: Family[]
  events: FamilyEvent[]
}

export type ViewMode = 'tree' | 'graph'
export type Language = 'ru' | 'en' | 'jp'
