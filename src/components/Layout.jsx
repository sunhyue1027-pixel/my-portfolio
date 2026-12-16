import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Box from '@mui/material/Box'
import Navbar from './Navbar'
import Footer from './Footer'
import { useMastheadScroll } from '../hooks/use-masthead-scroll'

/**
 * 모든 페이지 공통 틀: 네비게이션 + 페이지 내용(Outlet) + 푸터
 * 푸터가 항상 화면 아래에 붙도록 세로 flex 레이아웃을 사용합니다.
 */
function Layout() {
  const { pathname, hash, key } = useLocation()
  // 맨 위에선 큰 로고만, 스크롤해서 로고가 지나가면 상단 메뉴가 내려옵니다
  const [mastheadRef, isNavVisible] = useMastheadScroll(pathname)
  // 큰 SEOEUN 로고는 홈에서만. 다른 페이지(프로젝트 상세 · 404)는 브라운 상단 메뉴가 처음부터 맨 위에 고정
  const isHome = pathname === '/'

  // 페이지를 이동하면 맨 위로 스크롤. 주소에 #id 가 있으면(예: /#contact) 그 섹션으로 스크롤
  // (key: 같은 #contact 메뉴를 다시 눌러도 다시 스크롤되도록)
  useEffect(() => {
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (target) target.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' }) // 다음 프로젝트로 넘어갈 때 긴 페이지를 거슬러 올라가는 움직임 없이 바로 맨 위
  }, [pathname, hash, key])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* 홈: 턴테이블 인트로 · SEOEUN 화면에서는 숨기고, CD 섹션(About Me · Projects)부터 브라운 상단 메뉴가 내려옴 */}
      <Navbar isVisible={!isHome || isNavVisible} />
      {/* 다른 페이지: 고정된 상단 메뉴 높이만큼 비워서 페이지 내용이 메뉴 밑에 가려지지 않게 (홈은 화면마다 꽉 차서 필요 없음) */}
      {!isHome && <Box ref={mastheadRef} aria-hidden sx={{ height: { xs: 44, sm: 48 }, flexShrink: 0 }} />}
      <Box component="main" sx={{ flex: 1 }}>
        <Outlet />
      </Box>
      <Footer />
    </Box>
  )
}

export default Layout
