import { Link, NavLink } from 'react-router'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Toolbar from '@mui/material/Toolbar'

import { DISPLAY_FONT } from '../theme/theme'

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About Me', to: '/about' },
  { label: 'Projects', to: '/projects' },
]

/**
 * 상단 네비게이션 (레고트 쇼핑몰 GNB 스타일)
 * - 로고는 왼쪽, 탭 3개는 오른쪽 (flexbox space-between)
 * - 메뉴는 영문 대문자 + 넓은 자간. 현재 들어와 있는 페이지의 탭만 베이비 핑크 글씨 (누를 때·마우스 올림 때는 색 변화 없음)
 * - 배경은 브라운(Coconut Shell) + 크림 글씨. 다크모드에서도 같은 색을 씁니다.
 */
const NAV_BG = '#3B2414'
const NAV_TEXT = '#FBF5EF'

/**
 * @param {boolean} [isVisible] - false 면 화면 위로 숨김 (맨 위에서 큰 로고만 보일 때). 스크롤하면 내려옵니다.
 */
function Navbar({ isVisible = true }) {
  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        bgcolor: NAV_BG,
        color: NAV_TEXT,
        transform: isVisible ? 'translateY(0)' : 'translateY(-100%)',
        boxShadow: isVisible ? '0 6px 20px rgba(59, 36, 20, 0.18)' : 'none',
        transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.4s ease',
        // 키보드(Tab)로 메뉴에 오면 숨겨져 있어도 바로 보이게
        '&:focus-within': { transform: 'translateY(0)' },
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ justifyContent: 'space-between', gap: 1, minHeight: { xs: 60, sm: 72 } }}>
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
            Portfolio
            <Box component="span" sx={{ color: 'var(--pastel-sky)' }}>.</Box>
          </Box>

          {/* 탭 메뉴 */}
          <Box component="nav" aria-label="주요 메뉴">
            <Box component="ul" sx={{ display: 'flex', gap: { xs: 0.25, sm: 1 }, m: 0, p: 0, listStyle: 'none' }}>
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Box
                    component={NavLink}
                    to={item.to}
                    end={item.to === '/'}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      minHeight: 44,
                      px: { xs: 1.25, sm: 2 },
                      borderRadius: 999,
                      color: NAV_TEXT,
                      fontFamily: DISPLAY_FONT,
                      fontSize: { xs: 12.5, sm: 14 },
                      fontWeight: 600,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      textDecoration: 'none',
                      whiteSpace: 'nowrap',
                      WebkitTapHighlightColor: 'transparent', // 모바일에서 누를 때 생기는 파란 하이라이트 제거
                      // 마우스를 올리거나 누를 때는 아무 변화 없이, 들어간 페이지의 탭만 베이비 핑크로 표시
                      // (global.css 의 a:hover 링크 색이 덮어쓰지 않도록 hover·active 색을 같은 값으로 고정)
                      '&:hover, &:active': { color: NAV_TEXT },
                      '&:focus-visible': { outline: '2px solid var(--pastel-pink)', outlineOffset: 2 },
                      '&.active, &.active:hover, &.active:active': {
                        color: 'var(--pastel-pink)',
                        fontWeight: 800,
                      },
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
