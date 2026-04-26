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
  photo: string
  notes: string
  relations: RelationSet
}

export type Family = {
  id: string
  parents: string[]
  children: string[]
}

export type FamilyTreeData = {
  people: Person[]
  families: Family[]
}

export type ViewMode = 'tree' | 'graph'
