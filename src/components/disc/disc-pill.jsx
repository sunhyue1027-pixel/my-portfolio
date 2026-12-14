import Box from '@mui/material/Box'

/**
 * CD 판 위 작은 알약 안내 ('프로필 보기 →', 'View →')
 * - 가운데 CD 를 누르면 창이 열린다는 걸 알려 주는 표시 (CD 전체가 버튼이라 이 알약은 장식: aria-hidden)
 * - 구멍 · 그림 아래쪽, CD 와 함께 기울어집니다.
 *
 * @param {import('react').ReactNode} children - 안내 글씨
 * @param {string} [bottom] - CD 아래 끝에서 거리 [기본값: '13%']
 */
function DiscPill({ children, bottom = '13%' }) {
  return (
    <Box
      aria-hidden="true"
      data-disc-pill=""
      sx={{
        position: 'absolute',
        zIndex: 2,
        left: '50%',
        bottom,
        transform: 'translateX(-50%)',
        display: 'inline-flex',
        alignItems: 'center',
        px: { xs: 1.5, sm: 2 },
        py: { xs: 0.5, sm: 0.75 },
        borderRadius: 999,
        bgcolor: '#FFFFFF', // 크림
        color: '#4D0E12', // Sceptre Red
        fontSize: { xs: 12, sm: 14 },
        fontWeight: 800,
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
        boxShadow: '0 4px 12px rgba(35, 24, 21, 0.25)',
      }}
    >
      {children}
    </Box>
  )
}

export default DiscPill
