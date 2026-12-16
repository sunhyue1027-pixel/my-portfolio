import Box from '@mui/material/Box'

import { DISPLAY_FONT } from '../theme/theme'

/** 글자 크기: 화면 폭에 맞춰 커지는 아주 큰 글씨 */
const FONT_SIZE = 'clamp(3rem, 20.5vw, 24rem)' // 화면 폭을 거의 꽉 채우게 (명조체는 글자가 넓어서 조금 작게)

/**
 * 맨 위 큼직한 이름 로고 (레고트 상단 로고처럼)
 * - 검정 글씨로 화면 폭을 꽉 채우고, 글자 아랫부분이 살짝 잘려서 가려진 느낌을 줍니다.
 * - 스크롤해도 작아지거나 흐려지지 않고 그대로 페이지와 함께 위로 올라갑니다. (사용자 요청)
 *   다 올라간 뒤 Hero 위 갈색 띠가 화면 맨 위에 닿으면 상단 메뉴가 내려옵니다. (useMastheadScroll)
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
        bgcolor: 'var(--color-bg-primary)',
        overflow: 'hidden',
        // 글자 아랫부분이 정말 살짝(몇 px)만 가려지도록 높이를 맞춥니다
        height: `calc(${FONT_SIZE} * 0.92)`, // 명조체: 글자 아래 획(세리프)까지 보이게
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
          letterSpacing: '-0.03em',
          textAlign: 'center',
          whiteSpace: 'nowrap',
          color: 'var(--masthead-ink)',
        }}
      >
        SEOEUN
      </Box>
    </Box>
  )
}

export default BrandMasthead
