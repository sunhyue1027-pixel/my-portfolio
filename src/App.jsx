import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'

// 프로젝트 상세 페이지는 필요할 때만 불러와서 첫 화면 로딩을 가볍게 합니다 (코드 분할)
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))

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
          {/* About Me · Projects 는 홈 한 페이지로 합쳤습니다. 예전 주소로 들어오면 홈의 해당 섹션으로 */}
          <Route path="about" element={<Navigate to="/#about" replace />} />
          <Route path="projects" element={<Navigate to="/#projects" replace />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />
          {/* About Me 의 MY CD 를 누르면 오는 프로필 페이지 */}
          <Route path="profile" element={<ProfilePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App
