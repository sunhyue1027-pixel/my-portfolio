import Box from '@mui/material/Box'

import BrandMasthead from '../BrandMasthead'
import { DISPLAY_FONT } from '../../theme/theme'

/** 아래 양쪽 구석 작은 글씨 (참고 사이트의 'A24 Films · 2025' 같은 작은 정보) */
const SIDE_TEXT_SX = {
  position: 'absolute',
  bottom: { xs: 24, sm: 32 },
  fontFamily: DISPLAY_FONT,
  fontSize: { xs: 12, sm: 14 },
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--color-text-primary)',
  whiteSpace: 'nowrap',
}

/**
 * 두 번째 화면: 큰 SEOEUN 로고 (턴테이블 인트로 다음)
 * - 화면 하나를 꽉 채우고, 로고는 세로 가운데. 아래 양쪽 구석에 작은 글씨 (참고: a24.raviklaassens.com)
 * - 한 번 더 스크롤하면 About Me · Projects CD 화면으로 넘어감 (usePageSnap)
 */
function CoverSection() {
  return (
    <Box component="section" data-page aria-label="SEOEUN" sx={{ position: 'relative', height: '100svh', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'hidden' }}>
      <BrandMasthead />
      <Box aria-hidden="true" sx={{ ...SIDE_TEXT_SX, left: { xs: 16, sm: 24 } }}>Web Designer</Box>
      <Box aria-hidden="true" sx={{ ...SIDE_TEXT_SX, right: { xs: 16, sm: 24 } }}>Portfolio ©2026</Box>
    </Box>
  )
}

export default CoverSection
