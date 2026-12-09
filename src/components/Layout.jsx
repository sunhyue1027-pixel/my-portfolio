import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Box from '@mui/material/Box'
import BrandMasthead from './BrandMasthead'
import Navbar from './Navbar'
import Footer from './Footer'
import ScrollProgress from './ScrollProgress'
import { useHideOnScroll } from '../hooks/use-hide-on-scroll'
import { useMastheadScroll } from '../hooks/use-masthead-scroll'

/**
 * 모든 페이지 공통 틀: 네비게이션 + 페이지 내용(Outlet) + 푸터
 * 푸터가 항상 화면 아래에 붙도록 세로 flex 레이아웃을 사용합니다.
 */
function Layout() {
  const { pathname, hash } = useLocation()
  // 맨 위에선 큰 로고만, 스크롤해서 로고가 지나가면 상단 메뉴가 내려옵니다
  const [mastheadRef, isNavVisible] = useMastheadScroll(pathname)
  // 큰 SEOEUN 로고는 홈에서만. 다른 페이지(About Me · Projects …)는 브라운 상단 메뉴가 처음부터 맨 위에 고정
  const isHome = pathname === '/'
  // 아래로 스크롤하면 메뉴를 숨기고, 위로 스크롤하면 다시 보여줍니다
  const isHiddenByScroll = useHideOnScroll()

  // 페이지를 이동하면 맨 위로 스크롤. 주소에 #id 가 있으면(예: /about#skills) 그 섹션으로 스크롤
  useEffect(() => {
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* 맨 위 읽기 진행률 바 */}
      <ScrollProgress />
      <Navbar isVisible={(!isHome || isNavVisible) && !isHiddenByScroll} />
      {isHome ? (
        // 맨 위 큰 이름 로고 (아랫부분이 살짝 가려진 느낌, 스크롤하면 작아지며 상단 메뉴로 합쳐짐)
        <BrandMasthead ref={mastheadRef} />
      ) : (
        // 고정된 상단 메뉴 높이만큼 비워서 페이지 내용이 메뉴 밑에 가려지지 않게
        <Box aria-hidden sx={{ height: { xs: 44, sm: 48 }, flexShrink: 0 }} />
      )}
      <Box component="main" sx={{ flex: 1 }}>
        <Outlet />
      </Box>
      <Footer />
    </Box>
  )
}

export default Layout
