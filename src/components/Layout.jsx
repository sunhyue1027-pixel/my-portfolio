import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Box from '@mui/material/Box'
import NoticeBar from './NoticeBar'
import Navbar from './Navbar'
import Footer from './Footer'

/**
 * 모든 페이지 공통 틀: 공지 띠 + 네비게이션 + 페이지 내용(Outlet) + 푸터
 * 푸터가 항상 화면 아래에 붙도록 세로 flex 레이아웃을 사용합니다.
 */
function Layout() {
  const { pathname, hash } = useLocation()

  // 페이지를 이동하면 맨 위로 스크롤. 주소에 #id 가 있으면(예: /about#skills) 그 섹션으로 스크롤
  useEffect(() => {
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <NoticeBar />
      <Navbar />
      <Box component="main" sx={{ flex: 1 }}>
        <Outlet />
      </Box>
      <Footer />
    </Box>
  )
}

export default Layout
