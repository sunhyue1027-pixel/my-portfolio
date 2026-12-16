import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Toolbar from '@mui/material/Toolbar'

import { DISPLAY_FONT } from '../theme/theme'

/** 메뉴: 홈의 About Me · Projects(CD 섹션 탭) · Contact(방명록) 바로가기 (로고를 누르면 맨 위로) */
const NAV_ITEMS = [
  { key: 'about', label: 'About Me', to: '/#about' },
  { key: 'projects', label: 'Projects', to: '/#projects' },
  { key: 'contact', label: 'Contact', to: '/#contact' },
]
/** 지금 보고 있는 메뉴 글씨 색: 베이비 핑크 */
const NAV_ACTIVE = '#F2B8BF'

/**
 * 지금 화면에 보이는 홈 섹션 → 메뉴 key
 * - CD 섹션이 화면에 고정돼 있으면 그 탭(About Me / Projects, HomeDiscSection 이 html data-disc-tab 에 적어 둠)
 * - 방명록이 화면 절반 위로 올라오면 Contact
 */
function useActiveSection() {
  const { pathname } = useLocation()
  const [active, setActive] = useState(null)
  useEffect(() => {
    if (pathname !== '/') {
      setActive(null)
      return undefined
    }
    let frame = 0
    const update = () => {
      frame = 0
      const contact = document.getElementById('contact')
      const disc = document.getElementById('about')
      let next = null
      if (contact && contact.getBoundingClientRect().top <= window.innerHeight * 0.5) next = 'contact'
      else if (disc) {
        const rect = disc.getBoundingClientRect()
        if (rect.top <= 2 && rect.bottom > window.innerHeight * 0.5) next = document.documentElement.dataset.discTab ?? 'about'
      }
      setActive(next)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('disc-tab', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('disc-tab', schedule)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [pathname])
  return active
}

/**
 * 상단 네비게이션 (레고트 쇼핑몰 GNB 스타일)
 * - 로고는 왼쪽, Contact 메뉴는 오른쪽 (flexbox space-between)
 * - 메뉴는 영문 대문자 + 넓은 자간 (누를 때·마우스 올림 때는 색 변화 없음)
 * - 배경은 브라운(Coconut Shell) + 크림 글씨. 다크모드에서도 같은 색을 씁니다.
 */
const NAV_BG = '#231815' // Java Brown
const NAV_TEXT = '#FFFFFF' // Transparent Yellow

/**
 * @param {boolean} [isVisible] - false 면 화면 위로 숨김 (맨 위에서 큰 로고만 보일 때). 스크롤하면 내려옵니다.
 */
function Navbar({ isVisible = true }) {
  const active = useActiveSection()
  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        bgcolor: NAV_BG,
        color: NAV_TEXT,
        transform: isVisible ? 'translateY(0)' : 'translateY(-100%)',
        boxShadow: 'none', // 메뉴 아래 그림자 없음
        transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
        // 키보드(Tab)로 메뉴에 오면 숨겨져 있어도 바로 보이게
        '&:focus-within': { transform: 'translateY(0)' },
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ justifyContent: 'space-between', gap: 1, minHeight: { xs: 44, sm: 48 } /* 상단 메뉴 높이 (얇게) */ }}>
          {/* 로고 */}
          <Box
            component={Link}
            to="/"
            sx={{
              color: NAV_TEXT,
              fontFamily: DISPLAY_FONT,
              fontWeight: 800,
              fontSize: { xs: 20, sm: 24 },
              letterSpacing: '-0.02em',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
              WebkitTapHighlightColor: 'transparent',
              '&:hover, &:active': { color: NAV_TEXT }, // 로고도 마우스 올림 색 변화 없음
            }}
          >
            SEOEUN
            <Box component="span" sx={{ color: 'var(--pastel-sky)' }}>.</Box>
          </Box>

          {/* 탭 메뉴 */}
          <Box component="nav" aria-label="주요 메뉴">
            <Box component="ul" sx={{ display: 'flex', gap: { xs: 0.25, sm: 1 }, m: 0, p: 0, listStyle: 'none' }}>
              {NAV_ITEMS.map((item) => (
                <li key={item.key}>
                  <Box
                    component={Link}
                    to={item.to}
                    aria-current={active === item.key ? 'true' : undefined}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      minHeight: 44,
                      px: { xs: 0.9, sm: 2 },
                      borderRadius: 999,
                      color: active === item.key ? NAV_ACTIVE : NAV_TEXT,
                      transition: 'color 0.25s ease',
                      fontFamily: DISPLAY_FONT,
                      fontSize: { xs: 11.5, sm: 14 },
                      fontWeight: 600,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      textDecoration: 'none',
                      whiteSpace: 'nowrap',
                      WebkitTapHighlightColor: 'transparent', // 모바일에서 누를 때 생기는 파란 하이라이트 제거
                      // 마우스를 올리거나 누를 때는 아무 변화 없이
                      // (global.css 의 a:hover 링크 색이 덮어쓰지 않도록 hover·active 색을 같은 값으로 고정)
                      '&:hover, &:active': { color: active === item.key ? NAV_ACTIVE : NAV_TEXT },
                      '&:focus-visible': { outline: '2px solid var(--pastel-pink)', outlineOffset: 2 },
                    }}
                  >
                    {item.label}
                  </Box>
                </li>
              ))}
            </Box>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  )
}

export default Navbar
