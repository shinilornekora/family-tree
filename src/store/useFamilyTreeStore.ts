import { create } from 'zustand'
import type { FamilyTreeData, ViewMode } from '../types'
import { sampleTreeData } from '../data/sampleTree'

type FamilyTreeState = {
  data: FamilyTreeData
  rootId: string
  selectedId: string | null
  viewMode: ViewMode
  search: string
  collapsedIds: Set<string>
  setData: (next: FamilyTreeData) => void
  setRoot: (id: string) => void
  setSelected: (id: string | null) => void
  setViewMode: (mode: ViewMode) => void
  setSearch: (value: string) => void
  toggleCollapse: (id: string) => void
}

const getInitialRoot = (data: FamilyTreeData) => data.people[0]?.id ?? ''

export const useFamilyTreeStore = create<FamilyTreeState>((set) => ({
  data: sampleTreeData,
  rootId: getInitialRoot(sampleTreeData),
  selectedId: null,
  viewMode: 'tree',
  search: '',
  collapsedIds: new Set<string>(),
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
}))
