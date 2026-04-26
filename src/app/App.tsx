import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { useFamilyTreeStore } from '../entities/family-tree/model/useFamilyTreeStore'
import { OnboardingModal } from '../features/onboarding/ui/OnboardingModal'
import { PersonManagementPage } from '../pages/person-management/ui/PersonManagementPage'
import { TreeViewerPage } from '../pages/tree-viewer/ui/TreeViewerPage'
import { t } from '../shared/i18n/translations'

export function App() {
  const { onboarded, language, completeOnboarding } = useFamilyTreeStore()

  return (
    <main className="app-shell app-fixed">
      <OnboardingModal open={!onboarded} onClose={completeOnboarding} />
      <header className="nav-shell">
        <NavLink to="/viewer" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          {t(language, 'navViewer')}
        </NavLink>
        <NavLink to="/management" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          {t(language, 'navManagement')}
        </NavLink>
      </header>

      <section className="page-host">
        <Routes>
          <Route path="/viewer" element={<TreeViewerPage />} />
          <Route path="/management" element={<PersonManagementPage />} />
          <Route path="*" element={<Navigate to="/viewer" replace />} />
        </Routes>
      </section>
    </main>
  )
}
