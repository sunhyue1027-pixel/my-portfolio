import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Grid from '@mui/material/Grid'

import { DISPLAY_FONT } from '../theme/theme'

const YEAR = new Date().getFullYear()

const columnTitleSx = {
  fontFamily: DISPLAY_FONT,
  fontSize: 13,
  fontWeight: 700,
  letterSpacing: '0.12em',
  color: 'var(--color-text-primary)',
  mb: 1.5,
}

const infoTextSx = { fontSize: 14, lineHeight: 1.9, color: 'var(--color-text-secondary)' }

/**
 * 푸터 (레고트 쇼핑몰 하단 정보 영역 스타일)
 * - 브랜드 / 사이트 정보 열로 나누고, 맨 아래에 저작권 줄을 둡니다.
 */
function Footer() {
  return (
    <Box
      component="footer"
      sx={{ pt: { xs: 6, md: 8 }, pb: 4, borderTop: '1px solid var(--color-border)', bgcolor: 'var(--color-bg-primary)' }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={{ xs: 4, md: 6 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: 26, color: 'var(--color-text-primary)' }}>
              SEOEUN
              <Box component="span" sx={{ color: 'var(--color-primary)' }}>.</Box>
            </Box>
            <Box sx={{ ...infoTextSx, mt: 1 }}>
              일상에 작은 즐거움을 더하는 화면을 만듭니다.
            </Box>
            {/* 팔레트 점 (Pinterest 팔레트 4가지): Transparent Yellow · Sceptre Red · Cerulean Blue · Java Brown */}
            <Box aria-hidden="true" sx={{ display: 'flex', gap: 0.75, mt: 2 }}>
              {['var(--pastel-yellow)', 'var(--brown-rose)', 'var(--pastel-sky)', 'var(--brown)'].map((color) => (
                <Box key={color} sx={{ width: 14, height: 14, borderRadius: '50%', bgcolor: color, border: '1px solid var(--color-border)' }} />
              ))}
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={columnTitleSx}>SITE INFO</Box>
            <Box sx={infoTextSx}>
              <Box>Built with React · MUI · Vite</Box>
              <Box>Guestbook & Projects powered by Supabase</Box>
              <Box>Hosted on GitHub Pages</Box>
            </Box>
          </Grid>
        </Grid>

        <Box sx={{ mt: { xs: 5, md: 6 }, pt: 3, borderTop: '1px solid var(--color-border)', fontSize: 13, color: 'var(--color-text-secondary)' }}>
          © {YEAR} SEOEUN. All rights reserved.
        </Box>
      </Container>
    </Box>
  )
}

export default Footer
