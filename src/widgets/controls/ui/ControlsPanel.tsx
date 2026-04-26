import { useMemo, useRef, type ChangeEvent } from 'react'
import debounce from 'lodash.debounce'
import { t } from '../../../shared/i18n/translations'
import { NeumorphButton } from '../../../shared/ui/NeumorphButton'
import { NeumorphCard } from '../../../shared/ui/NeumorphCard'
import type { Language, ViewMode } from '../../../shared/types/familyTree'

type ControlsPanelProps = {
  language: Language
  viewMode: ViewMode
  onViewChange: (mode: ViewMode) => void
  onSearchChange: (value: string) => void
  onLanguageChange: (language: Language) => void
  onUploadJson: (jsonText: string) => void
  onGenerateLargeData: () => void
  onExportJson: () => void
}

export function ControlsPanel({
  language,
  viewMode,
  onViewChange,
  onSearchChange,
  onLanguageChange,
  onUploadJson,
  onGenerateLargeData,
  onExportJson,
}: ControlsPanelProps) {
  const uploadRef = useRef<HTMLInputElement>(null)
  const debouncedSearch = useMemo(() => debounce(onSearchChange, 250), [onSearchChange])

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    onUploadJson(await file.text())
    if (uploadRef.current) uploadRef.current.value = ''
  }

  return (
    <NeumorphCard className="controls-panel">
      <div className="controls-group">
        <span className="field-label">{t(language, 'modeTree')} / {t(language, 'modeGraph')}</span>
        <div className="inline-controls">
          <NeumorphButton pressed={viewMode === 'tree'} onClick={() => onViewChange('tree')}>
            {t(language, 'modeTree')}
          </NeumorphButton>
          <NeumorphButton pressed={viewMode === 'graph'} onClick={() => onViewChange('graph')}>
            {t(language, 'modeGraph')}
          </NeumorphButton>
        </div>
      </div>

      <div className="controls-group">
        <label className="field-label" htmlFor="search">
          {t(language, 'search')}
        </label>
        <input
          id="search"
          className="neu-input"
          type="text"
          placeholder={t(language, 'searchPlaceholder')}
          onChange={(e) => debouncedSearch(e.target.value)}
        />
      </div>

      <div className="controls-group">
        <label className="field-label" htmlFor="language-select">
          {t(language, 'language')}
        </label>
        <select
          id="language-select"
          className="neu-input"
          value={language}
          onChange={(e) => onLanguageChange(e.target.value as Language)}
        >
          <option value="ru">RU</option>
          <option value="en">EN</option>
          <option value="jp">JP</option>
        </select>
      </div>

      <div className="controls-group">
        <span className="field-label">Data</span>
        <div className="inline-controls wrap">
          <label className="file-picker">
            <input ref={uploadRef} type="file" accept="application/json" onChange={handleUpload} />
            {t(language, 'uploadJson')}
          </label>
          <NeumorphButton onClick={onExportJson}>{t(language, 'downloadJson')}</NeumorphButton>
          <NeumorphButton onClick={onGenerateLargeData}>{t(language, 'generateData')}</NeumorphButton>
        </div>
      </div>
    </NeumorphCard>
  )
}
