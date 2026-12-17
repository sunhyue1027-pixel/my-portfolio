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
 * - 화면 하나를 꽉 채우고, 아주 큰 로고는 맨 위 (브라운 상단 메뉴 바로 아래). 아래 양쪽 구석에 작은 글씨
 * - 이 화면이 맨 위에 닿으면 브라운 상단 메뉴가 내려옴 (data-nav-reveal)
 * - 한 번 더 스크롤하면 About Me · Projects CD 화면으로 넘어감 (usePageSnap)
 */
function CoverSection() {
  return (
    // data-nav-reveal: 이 화면(= SEOEUN 로고)이 화면 맨 위에 닿으면 브라운 상단 메뉴가 내려옴. 로고는 메뉴 높이만큼 아래에서 시작
    <Box component="section" data-page data-nav-reveal aria-label="SEOEUN" sx={{ position: 'relative', height: '100svh', pt: { xs: '44px', sm: '48px' }, overflow: 'hidden' }}>
      <BrandMasthead />
      <Box aria-hidden="true" sx={{ ...SIDE_TEXT_SX, left: { xs: 16, sm: 24 } }}>UI/UX Designer</Box>
      <Box aria-hidden="true" sx={{ ...SIDE_TEXT_SX, right: { xs: 16, sm: 24 } }}>Portfolio ©2026</Box>
    </Box>
  )
}

export default CoverSection
