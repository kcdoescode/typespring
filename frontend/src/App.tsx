import { Route, Routes } from 'react-router'
import { AppShell } from './components/AppShell'
import { ModuleDetailPage } from './features/catalog/pages/ModuleDetailPage'
import { NotFoundPage } from './features/catalog/pages/NotFoundPage'
import { PracticePreviewPage } from './features/catalog/pages/PracticePreviewPage'
import { TrackDetailPage } from './features/catalog/pages/TrackDetailPage'
import { TracksPage } from './features/catalog/pages/TracksPage'

function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<TracksPage />} />
        <Route path="/tracks/:trackSlug" element={<TrackDetailPage />} />
        <Route path="/modules/:moduleSlug" element={<ModuleDetailPage />} />
        <Route
          path="/practice/:questionSlug"
          element={<PracticePreviewPage />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
