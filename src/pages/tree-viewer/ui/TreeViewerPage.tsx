import { type ReactNode, useMemo, useState } from 'react'
import { useFamilyTreeStore } from '../../../entities/family-tree/model/useFamilyTreeStore'
import { t } from '../../../shared/i18n/translations'
import { buildLargeTreeData } from '../../../shared/lib/familyTree'
import type { FamilyTreeData } from '../../../shared/types/familyTree'
import { NeumorphCard } from '../../../shared/ui/NeumorphCard'
import { ControlsPanel } from '../../../widgets/controls/ui/ControlsPanel'
import { GraphView } from '../../../widgets/graph-view/ui/GraphView'
import { Sidebar } from '../../../widgets/sidebar/ui/Sidebar'
import { TreeView } from '../../../widgets/tree-view/ui/TreeView'

export function TreeViewerPage() {
  const {
    data,
    selectedId,
    language,
    viewMode,
    search,
    collapsedIds,
    setData,
    setSelected,
    setLanguage,
    setViewMode,
    setSearch,
    toggleCollapse,
  } = useFamilyTreeStore()

  const selectedPerson = useMemo(
    () => data.people.find((person) => person.id === selectedId) ?? null,
    [data.people, selectedId],
  )
  const [panelOrder, setPanelOrder] = useState<Array<'controls' | 'viewer' | 'details'>>([
    'controls',
    'viewer',
    'details',
  ])
  const [panelWidths, setPanelWidths] = useState<Record<'controls' | 'viewer' | 'details', number>>({
    controls: 320,
    viewer: 760,
    details: 360,
  })
  const [draggingSeparator, setDraggingSeparator] = useState<0 | 1 | null>(null)

  const handleJsonUpload = (jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText) as FamilyTreeData
      if (!Array.isArray(parsed.people) || !Array.isArray(parsed.families)) throw new Error('Invalid JSON shape')
      setData(parsed)
    } catch {
      window.alert('Invalid JSON file. Expected { people: [], families: [] }.')
    }
  }

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'family-tree-export.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  const beginResize = (separatorIndex: 0 | 1, clientX: number) => {
    setDraggingSeparator(separatorIndex)
    const firstPanel = panelOrder[separatorIndex]
    const secondPanel = panelOrder[separatorIndex + 1]

    const handleMove = (event: MouseEvent) => {
      const delta = event.clientX - clientX
      setPanelWidths((prev) => {
        const first = Math.max(260, prev[firstPanel] + delta)
        const second = Math.max(320, prev[secondPanel] - delta)
        return { ...prev, [firstPanel]: first, [secondPanel]: second }
      })
      clientX = event.clientX
    }

    const handleUp = () => {
      setDraggingSeparator(null)
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleUp)
    }

    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleUp)
  }

  const reorderSlot = (slotIndex: number, panel: 'controls' | 'viewer' | 'details') => {
    setPanelOrder((prev) => {
      const currentIndex = prev.indexOf(panel)
      if (currentIndex === slotIndex) return prev
      const next = [...prev]
      const displaced = next[slotIndex]
      next[slotIndex] = panel
      next[currentIndex] = displaced
      return next
    })
  }

  const panelById: Record<'controls' | 'viewer' | 'details', ReactNode> = {
    controls: (
      <NeumorphCard className="viewer-left-panel scrollable-panel">
        <h1 className="panel-title">{t(language, 'viewerTitle')}</h1>
        <p className="subtitle">{t(language, 'viewerSubtitle')}</p>
        <div className="panel-order-controls">
          {[0, 1, 2].map((slot) => (
            <label key={`slot-${slot}`}>
              Slot {slot + 1}
              <select
                className="neu-input"
                value={panelOrder[slot]}
                onChange={(e) => reorderSlot(slot, e.target.value as 'controls' | 'viewer' | 'details')}
              >
                <option value="controls">Controls</option>
                <option value="viewer">Viewer</option>
                <option value="details">Details</option>
              </select>
            </label>
          ))}
        </div>
        <ControlsPanel
          language={language}
          viewMode={viewMode}
          onLanguageChange={setLanguage}
          onViewChange={setViewMode}
          onSearchChange={setSearch}
          onUploadJson={handleJsonUpload}
          onGenerateLargeData={() => setData(buildLargeTreeData(1200))}
          onExportJson={handleExportJson}
        />
      </NeumorphCard>
    ),
    viewer: (
      <NeumorphCard className="main-view">
        {viewMode === 'tree' ? (
          <TreeView
            data={data}
            selectedId={selectedId}
            search={search}
            collapsedIds={collapsedIds}
            onSelect={setSelected}
            onToggleCollapse={toggleCollapse}
          />
        ) : (
          <GraphView data={data} selectedId={selectedId} onSelect={setSelected} />
        )}
      </NeumorphCard>
    ),
    details: <Sidebar person={selectedPerson} />,
  }

  return (
    <section className="page-shell">
      <section
        className="content-layout content-layout-resizable"
        style={{
          gridTemplateColumns: `${panelWidths[panelOrder[0]]}px 8px ${panelWidths[panelOrder[1]]}px 8px ${panelWidths[panelOrder[2]]}px`,
        }}
      >
        {panelById[panelOrder[0]]}
        <div
          className={`column-resizer ${draggingSeparator === 0 ? 'active' : ''}`}
          onMouseDown={(e) => beginResize(0, e.clientX)}
          role="separator"
          aria-orientation="vertical"
        />
        {panelById[panelOrder[1]]}
        <div
          className={`column-resizer ${draggingSeparator === 1 ? 'active' : ''}`}
          onMouseDown={(e) => beginResize(1, e.clientX)}
          role="separator"
          aria-orientation="vertical"
        />
        {panelById[panelOrder[2]]}
      </section>
    </section>
  )
}
