import Box from '@mui/material/Box'

import { DISPLAY_FONT } from '../theme/theme'

/** 글자 크기: 화면 폭에 맞춰 커지는 아주 큰 글씨 */
const FONT_SIZE = 'clamp(3rem, 21vw, 20rem)'

/**
 * 맨 위 큼직한 이름 로고 (레고트 상단 로고처럼)
 * - 검정 글씨로 화면 폭을 꽉 채우고, 글자 아랫부분이 살짝 잘려서 가려진 느낌을 줍니다.
 * - 스크롤하면(--merge: 0 → 1, useMastheadScroll 이 설정) 작아지며 위로 올라가 흐려지고,
 *   그 사이 상단 메뉴가 내려와서 로고가 메뉴로 합쳐지는 느낌을 줍니다.
 * - 장식용이라 화면 낭독기는 읽지 않습니다. (페이지 제목은 각 페이지에 따로 있음)
 *
 * @param {import('react').Ref<HTMLElement>} [ref] - 스크롤 연동용 ref
 */
function BrandMasthead({ ref }) {
  return (
    <Box
      ref={ref}
      aria-hidden="true"
      sx={{
        '--merge': 0,
        bgcolor: 'var(--color-bg-primary)',
        overflow: 'hidden',
        // 글자 아랫부분이 정말 살짝(몇 px)만 가려지도록 높이를 맞춥니다
        height: `calc(${FONT_SIZE} * 0.8)`,
        pt: { xs: 1, md: 2 },
        boxSizing: 'content-box',
        userSelect: 'none',
      }}
    >
      <Box
        sx={{
          fontFamily: DISPLAY_FONT,
          fontWeight: 800,
          fontSize: FONT_SIZE,
          lineHeight: 0.9,
          letterSpacing: '-0.05em',
          textAlign: 'center',
          whiteSpace: 'nowrap',
          color: 'var(--masthead-ink)',
          // 스크롤할수록: 최대 45% 작아지고, 위로 30% 올라가며, 흐려집니다
          transformOrigin: '50% 0',
          transform: 'translateY(calc(var(--merge) * -30%)) scale(calc(1 - var(--merge) * 0.45))',
          opacity: 'calc(1 - var(--merge) * 0.9)',
          willChange: 'transform, opacity',
          '@media (prefers-reduced-motion: reduce)': { transform: 'none' },
        }}
      >
        SEOEUN
      </Box>
    </Box>
  )
}

export default BrandMasthead
