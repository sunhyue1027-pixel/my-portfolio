import { Link } from 'react-router'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Toolbar from '@mui/material/Toolbar'

/**
 * 상단 네비게이션
 * - 왼쪽 로고만 표시합니다 (누르면 홈으로 이동)
 * - 다른 페이지로는 홈 화면 섹션의 버튼(더 알아보기 / 더 보기)으로 이동합니다
 */
function Navbar() {
  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: 'var(--color-bg-primary)',
        color: 'var(--color-text-primary)',
        borderBottom: '1px solid var(--color-border)',
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: { xs: 60, sm: 68 } }}>
          {/* 로고 */}
          <Box
            component={Link}
            to="/"
            aria-label="Portfolio 홈으로"
            sx={{
              color: 'var(--color-primary)',
              fontWeight: 800,
              fontSize: { xs: 18, sm: 22 },
              letterSpacing: '-0.02em',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
              '&:hover': { color: 'var(--color-primary-dark)' },
            }}
          >
            Portfolio
            <Box component="span" sx={{ color: 'var(--color-secondary)' }}>.</Box>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  )
}

export default Navbar
