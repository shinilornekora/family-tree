import { create } from 'zustand'
import { sampleTreeData } from '../../../shared/mock/sampleTree'
import type { FamilyEvent, FamilyTreeData, Language, Person, ViewMode } from '../../../shared/types/familyTree'

type FamilyTreeState = {
  data: FamilyTreeData
  rootId: string
  selectedId: string | null
  viewMode: ViewMode
  search: string
  collapsedIds: Set<string>
  language: Language
  onboarded: boolean
  setData: (next: FamilyTreeData) => void
  setRoot: (id: string) => void
  setSelected: (id: string | null) => void
  setViewMode: (mode: ViewMode) => void
  setSearch: (value: string) => void
  toggleCollapse: (id: string) => void
  upsertPerson: (person: Person) => void
  deletePerson: (id: string) => void
  addEvent: (event: FamilyEvent) => void
  setLanguage: (language: Language) => void
  completeOnboarding: () => void
}

const getInitialRoot = (data: FamilyTreeData) => data.people[0]?.id ?? ''

const ONBOARDING_KEY = 'family-tree-onboarded-v1'
const isOnboarded = () => (typeof window !== 'undefined' ? localStorage.getItem(ONBOARDING_KEY) === '1' : false)

export const useFamilyTreeStore = create<FamilyTreeState>((set) => ({
  data: sampleTreeData,
  rootId: getInitialRoot(sampleTreeData),
  selectedId: null,
  viewMode: 'tree',
  search: '',
  collapsedIds: new Set<string>(),
  language: 'ru',
  onboarded: isOnboarded(),
  setData: (next) =>
    set(() => ({
      data: next,
      rootId: getInitialRoot(next),
      selectedId: null,
      collapsedIds: new Set<string>(),
    })),
  setRoot: (id) => set(() => ({ rootId: id })),
  setSelected: (id) => set(() => ({ selectedId: id })),
  setViewMode: (mode) => set(() => ({ viewMode: mode })),
  setSearch: (value) => set(() => ({ search: value })),
  toggleCollapse: (id) =>
    set((state) => {
      const next = new Set(state.collapsedIds)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return { collapsedIds: next }
    }),
  upsertPerson: (person) =>
    set((state) => {
      const exists = state.data.people.some((candidate) => candidate.id === person.id)
      const people = exists
        ? state.data.people.map((candidate) => (candidate.id === person.id ? person : candidate))
        : [...state.data.people, person]
      return {
        data: { ...state.data, people },
        rootId: state.rootId || people[0]?.id || '',
      }
    }),
  deletePerson: (id) =>
    set((state) => {
      const people = state.data.people
        .filter((person) => person.id !== id)
        .map((person) => ({
          ...person,
          relations: {
            parents: person.relations.parents.filter((ref) => ref !== id),
            partners: person.relations.partners.filter((ref) => ref !== id),
            children: person.relations.children.filter((ref) => ref !== id),
          },
        }))
      return {
        data: { ...state.data, people },
        selectedId: state.selectedId === id ? null : state.selectedId,
        rootId: state.rootId === id ? people[0]?.id ?? '' : state.rootId,
      }
    }),
  addEvent: (event) =>
    set((state) => ({
      data: {
        ...state.data,
        events: [...state.data.events, event],
      },
    })),
  setLanguage: (language) => set(() => ({ language })),
  completeOnboarding: () =>
    set(() => {
      if (typeof window !== 'undefined') localStorage.setItem(ONBOARDING_KEY, '1')
      return { onboarded: true }
    }),
}))
