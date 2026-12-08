import Box from '@mui/material/Box'

/** 물결 모양 2가지 (번갈아 쓰면 덜 반복적으로 보입니다) */
const WAVES = [
  'M0 40 C 240 0, 480 0, 720 30 S 1200 60, 1440 20 L1440 60 L0 60 Z',
  'M0 20 C 300 60, 560 60, 800 28 S 1240 0, 1440 36 L1440 60 L0 60 Z',
]

/**
 * 두 섹션 사이 물결 경계: 위 섹션 색(from)에서 아래 섹션 색(to)으로 부드럽게 이어집니다.
 *
 * @param {string} from - 위 섹션 배경색
 * @param {string} to - 아래 섹션 배경색
 * @param {number} [variant] - 물결 모양 (0 또는 1)
 */
function WaveDivider({ from, to, variant = 0 }) {
  return (
    <Box aria-hidden="true" sx={{ bgcolor: from, lineHeight: 0 }}>
      <Box
        component="svg"
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        sx={{ display: 'block', width: '100%', height: { xs: 28, md: 48 } }}
      >
        <path d={WAVES[variant % WAVES.length]} fill={to} />
      </Box>
    </Box>
  )
}

export default WaveDivider
