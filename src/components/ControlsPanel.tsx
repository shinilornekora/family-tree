import { useMemo, useRef, type ChangeEvent } from 'react'
import debounce from 'lodash.debounce'
import type { FamilyTreeData, ViewMode } from '../types'

type ControlsPanelProps = {
  data: FamilyTreeData
  viewMode: ViewMode
  rootId: string
  onRootChange: (id: string) => void
  onViewChange: (mode: ViewMode) => void
  onSearchChange: (value: string) => void
  onUploadJson: (jsonText: string) => void
}

export function ControlsPanel({
  data,
  viewMode,
  rootId,
  onRootChange,
  onViewChange,
  onSearchChange,
  onUploadJson,
}: ControlsPanelProps) {
  const uploadRef = useRef<HTMLInputElement>(null)
  const debouncedSearch = useMemo(() => debounce(onSearchChange, 250), [onSearchChange])

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const text = await file.text()
    onUploadJson(text)
    if (uploadRef.current) uploadRef.current.value = ''
  }

  return (
    <div className="controls-panel neumorph-card">
      <div className="controls-group">
        <button type="button" onClick={() => onViewChange('tree')} className={viewMode === 'tree' ? 'active' : ''}>
          Tree
        </button>
        <button type="button" onClick={() => onViewChange('graph')} className={viewMode === 'graph' ? 'active' : ''}>
          Graph
        </button>
      </div>

      <div className="controls-group">
        <label htmlFor="root">Root</label>
        <select id="root" value={rootId} onChange={(e) => onRootChange(e.target.value)}>
          {data.people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.firstName} {person.lastName}
            </option>
          ))}
        </select>
      </div>

      <div className="controls-group">
        <label htmlFor="search">Search by name</label>
        <input id="search" type="text" placeholder="Type a name..." onChange={(e) => debouncedSearch(e.target.value)} />
      </div>

      <div className="controls-group">
        <label htmlFor="json">Load JSON data</label>
        <input id="json" ref={uploadRef} type="file" accept="application/json" onChange={handleUpload} />
      </div>
    </div>
  )
}
