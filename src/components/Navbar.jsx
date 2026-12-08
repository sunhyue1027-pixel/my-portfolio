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
 * - 메뉴는 영문 대문자 + 넓은 자간. 배경 없이 글자색만 바뀝니다 (현재 탭 = 옐로, 마우스 올림 = 핑크)
 * - 배경은 브라운(Coconut Shell) + 크림 글씨. 다크모드에서도 같은 색을 씁니다.
 */
const NAV_BG = '#3B2414'
const NAV_TEXT = '#FBF5EF'

function Navbar() {
  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: NAV_BG,
        color: NAV_TEXT,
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
              '&:hover': { color: 'var(--pastel-sky)' },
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
                      opacity: 0.85,
                      fontFamily: DISPLAY_FONT,
                      fontSize: { xs: 12.5, sm: 14 },
                      fontWeight: 600,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      textDecoration: 'none',
                      whiteSpace: 'nowrap',
                      transition: 'color 0.2s ease, opacity 0.2s ease',
                      WebkitTapHighlightColor: 'transparent', // 모바일에서 누를 때 생기는 파란 하이라이트 제거
                      // 배경 알약 없이 글자색만 바뀝니다: 마우스 올림 = 핑크, 현재 탭 = 옐로
                      '&:hover': { color: 'var(--pastel-pink)', opacity: 1 },
                      '&:focus-visible': { outline: '2px solid var(--pastel-yellow)', outlineOffset: 2 },
                      '&.active': {
                        color: 'var(--pastel-yellow)',
                        opacity: 1,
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
