import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Toolbar from '@mui/material/Toolbar'

import { DISPLAY_FONT } from '../theme/theme'

/** 가운데 탭: 홈 CD 섹션의 About Me · Projects (참고 사이트 상단 가운데 'Films · Television' 자리) */
const TABS = [
  { key: 'about', label: 'About Me', to: '/#about' },
  { key: 'projects', label: 'Projects', to: '/#projects' },
]
/** 오른쪽 메뉴 */
const CONTACT = { label: 'Contact', to: '/#contact' }

const NAV_BG = '#231815' // Java Brown
const NAV_TEXT = '#FFFFFF'

/**
 * 지금 고른 CD 탭 (about | projects)
 * - 홈: HomeDiscSection 이 html data-disc-tab 에 적어 두고 'disc-tab' 이벤트로 알림
 * - 프로젝트 페이지: projects
 */
function useCurrentTab() {
  const { pathname } = useLocation()
  const [homeTab, setHomeTab] = useState(() => document.documentElement.dataset.discTab ?? 'about')
  useEffect(() => {
    const update = () => setHomeTab(document.documentElement.dataset.discTab ?? 'about')
    window.addEventListener('disc-tab', update)
    return () => window.removeEventListener('disc-tab', update)
  }, [])
  if (pathname.startsWith('/projects')) return 'projects'
  if (pathname.startsWith('/profile')) return 'about'
  return pathname === '/' ? homeTab : null
}

/** 메뉴 글씨: 마우스를 올리거나 눌러도 색 변화 없음 */
const LINK_SX = {
  display: 'flex',
  alignItems: 'center',
  minHeight: 44,
  color: NAV_TEXT,
  fontFamily: DISPLAY_FONT,
  fontWeight: 600,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  WebkitTapHighlightColor: 'transparent',
  // global.css 의 a:hover 링크 색이 덮어쓰지 않도록 같은 색으로 고정
  '&:hover, &:active, &:visited': { color: NAV_TEXT },
  '&:focus-visible': { outline: '2px solid #FFFFFF', outlineOffset: 2 },
}

/**
 * 상단 브라운 메뉴
 * - 왼쪽 로고 · 가운데 About Me / Projects 탭 · 오른쪽 Contact
 * - 탭은 색 변화 없이, 고른 탭 아래에만 작은 점 (참고 사이트처럼)
 * - 홈에서는 CD 화면이 맨 위에 닿으면 내려옴 (Layout · useMastheadScroll)
 *
 * @param {boolean} [isVisible] - false 면 화면 위로 숨김
 */
function Navbar({ isVisible = true }) {
  const currentTab = useCurrentTab()
  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        bgcolor: NAV_BG,
        color: NAV_TEXT,
        transform: isVisible ? 'translateY(0)' : 'translateY(-100%)',
        boxShadow: 'none',
        transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
        // 키보드(Tab)로 메뉴에 오면 숨겨져 있어도 바로 보이게
        '&:focus-within': { transform: 'translateY(0)' },
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ position: 'relative', justifyContent: 'space-between', gap: 1, minHeight: { xs: 44, sm: 48 } }}>
          {/* 왼쪽: 로고 '5e2' (사이트에 SEOEUN 이 너무 많아서 줄여 씀, 옆 About Me · Contact 와 같은 글씨 크기) */}
          <Box component={Link} to="/" aria-label="SEOEUN 홈" sx={{ ...LINK_SX, fontSize: { xs: 12, sm: 14 }, textTransform: 'none' }}>
            5e2
            <Box component="span" sx={{ color: 'var(--pastel-sky)' }}>.</Box>
          </Box>

          {/* 가운데: About Me / Projects 탭 (넓은 화면은 메뉴 정가운데) */}
          <Box
            component="nav"
            aria-label="About Me · Projects"
            sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 }, position: { sm: 'absolute' }, left: { sm: '50%' }, transform: { sm: 'translateX(-50%)' } }}
          >
            {TABS.map((tab, i) => (
              <Box key={tab.key} sx={{ display: 'contents' }}>
                {i > 0 && <Box component="span" aria-hidden="true" sx={{ color: NAV_TEXT, opacity: 0.5, fontSize: { xs: 12, sm: 14 } }}>/</Box>}
                <Box
                  component={Link}
                  to={tab.to}
                  aria-current={currentTab === tab.key ? 'true' : undefined}
                  sx={{
                    ...LINK_SX,
                    position: 'relative',
                    fontSize: { xs: 12, sm: 14 },
                    // 고른 탭: 아래 작은 점 (색은 그대로)
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      left: '50%',
                      bottom: { xs: 5, sm: 6 },
                      width: 4,
                      height: 4,
                      ml: '-2px',
                      borderRadius: '50%',
                      bgcolor: NAV_TEXT,
                      opacity: currentTab === tab.key ? 1 : 0,
                      transition: 'opacity 0.25s ease',
                    },
                  }}
                >
                  {tab.label}
                </Box>
              </Box>
            ))}
          </Box>

          {/* 오른쪽: Contact */}
          <Box component={Link} to={CONTACT.to} sx={{ ...LINK_SX, fontSize: { xs: 12, sm: 14 }, px: { sm: 1 } }}>
            {CONTACT.label}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  )
}

export default Navbar
