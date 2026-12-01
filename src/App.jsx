import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import AboutPage from './pages/AboutPage'
import NotFoundPage from './pages/NotFoundPage'

// Projects 페이지는 필요할 때만 불러와서 첫 화면 로딩을 가볍게 합니다 (코드 분할)
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'))
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'))

const pageFallback = (
  <Box sx={{ py: 16, display: 'flex', justifyContent: 'center' }}>
    <CircularProgress aria-label="페이지 불러오는 중" sx={{ color: 'var(--color-primary)' }} />
  </Box>
)

function App() {
  return (
    <Suspense fallback={pageFallback}>
      <Routes>
        {/* Layout(네비게이션 + 푸터) 안에 각 페이지가 들어갑니다 */}
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App
