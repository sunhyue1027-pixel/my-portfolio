import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'

import { MIXED_CD } from '../disc/disc-gradients'
import { usePortfolio } from '../../hooks/use-portfolio'

/** 처음 들어왔을 때 바늘이 CD 위로 내려오기까지 (ms) */
const AUTO_PLAY_MS = 700

/** 바늘(톤암) 각도: 쉬는 자리(CD 밖) ↔ 재생 자리(CD 바깥쪽 홈 위) */
const ARM_REST_DEG = -6
const ARM_PLAY_DEG = 24

/** CD 가운데 구멍 */
const DISC_HOLE_MASK = 'radial-gradient(circle, transparent 0 3.5%, #000 4%)'

/** 화면에는 안 보이고 화면 낭독기만 읽는 글씨 */
const SR_ONLY_SX = { position: 'absolute', width: '1px', height: '1px', p: 0, m: '-1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }

/**
 * 홈 맨 위 Hero = 가운데 놓인 정사각형 갈색 CD 플레이어 (턴테이블) 하나
 * - 판 위 CD(팔레트 네 색을 부드럽게 섞은 그라데이션) + 바늘(톤암)
 * - 바늘이 CD 위에 올라가면 CD 가 돌고, 바늘을 누르면 들어 올려져 멈춤 (다시 누르면 재생)
 *   처음 들어오면 잠깐 뒤 바늘이 저절로 내려와 재생 (움직임 줄이기 설정이면 돌지 않음)
 * - 글씨(이름 · 기술 스택)는 없음 — 사용자 요청
 * - 맨 위 갈색 띠(data-nav-reveal)가 화면 맨 위에 닿으면 상단 메뉴가 내려옴 (use-masthead-scroll)
 */
function HeroPlayer() {
  const { basicInfo } = usePortfolio().aboutMeData
  const [isPlaying, setIsPlaying] = useState(false)

  // 처음 들어오면 바늘이 내려오며 재생 시작
  useEffect(() => {
    const timer = setTimeout(() => setIsPlaying(true), AUTO_PLAY_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Box component="section" id="hero" aria-labelledby="hero-title" sx={{ py: { xs: 3, md: 5 }, scrollMarginTop: 72 }}>
      <Container maxWidth="lg">
        <Box component="h1" id="hero-title" sx={SR_ONLY_SX}>
          {basicInfo.name} · {basicInfo.englishName} 웹디자이너 포트폴리오
        </Box>

        {/* 플레이어 몸체: 정사각형 턴테이블 본체, 맨 위 띠와 같은 갈색(--brown). 턴테이블은 가운데 */}
        <Box
          sx={{
            position: 'relative',
            mx: 'auto',
            width: { xs: '100%', sm: 480, md: 540 },
            aspectRatio: '1',
            display: 'flex',
            flexDirection: 'column',
            bgcolor: 'var(--brown)',
            borderRadius: { xs: '20px', md: '28px' },
            overflow: 'hidden',
            boxShadow: '0 26px 60px rgba(35, 24, 21, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
          }}
        >
          {/* 맨 위 갈색 띠: 본체와 같은 색이라 이어져 보임. 이 띠가 화면 맨 위에 닿으면 상단 메뉴가 내려옴 */}
          <Box data-nav-reveal aria-hidden="true" sx={{ height: { xs: '20px', md: '28px' }, flexShrink: 0, bgcolor: 'var(--brown)' }} />

          {/* 본체 장식: 왼쪽 아래 속도 다이얼 + 작은 표시등 */}
          <Box aria-hidden="true" sx={{ position: 'absolute', left: '7%', bottom: '7%', display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box sx={{ width: { xs: 26, md: 32 }, aspectRatio: '1', borderRadius: '50%', bgcolor: '#3A2C28', boxShadow: 'inset 0 0 0 3px rgba(255,255,255,0.12), 0 3px 6px rgba(0,0,0,0.35)' }} />
            <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: isPlaying ? '#F2B8BF' : 'rgba(255,255,255,0.2)', boxShadow: isPlaying ? '0 0 8px #F2B8BF' : 'none', transition: 'all 0.3s ease' }} />
          </Box>

          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', pb: { xs: '20px', md: '28px' } }}>
            {/* 턴테이블: 판 + CD + 바늘 (판이 본체 가운데, 바늘은 오른쪽 위) */}
            <Box sx={{ position: 'relative', width: '64%' }}>
              {/* 판(플래터): 본체보다 어두운 색 + 가장자리 은은한 빛으로 구분 */}
              <Box sx={{ position: 'relative', width: '100%', aspectRatio: '1', borderRadius: '50%', bgcolor: '#120D0B', p: '5%', boxShadow: '0 14px 30px rgba(0, 0, 0, 0.45), inset 0 0 0 3px rgba(255, 255, 255, 0.1)' }}>
                {/* CD: 바늘이 올라가 있으면 돎 */}
                <Box
                  aria-hidden="true"
                  sx={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    background: MIXED_CD,
                    WebkitMask: DISC_HOLE_MASK,
                    mask: DISC_HOLE_MASK,
                    animation: 'hero-disc-spin 3.2s linear infinite',
                    animationPlayState: isPlaying ? 'running' : 'paused',
                    '@keyframes hero-disc-spin': { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
                    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                  }}
                >
                  {/* 가는 홈 */}
                  <Box sx={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'repeating-radial-gradient(circle, rgba(255,255,255,0) 0 5px, rgba(255,255,255,0.06) 5px 6px)' }} />
                  {/* 가운데 투명 링 (글씨 없는 라벨 자리) */}
                  <Box sx={{ position: 'absolute', left: '50%', top: '50%', width: '30%', aspectRatio: '1', transform: 'translate(-50%, -50%)', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.55) 0 30%, rgba(255,255,255,0.18) 31% 60%, rgba(255,255,255,0.35) 61% 64%, rgba(255,255,255,0) 65%)' }} />
                </Box>
                {/* 가운데 축 */}
                <Box sx={{ position: 'absolute', left: '50%', top: '50%', width: '5%', aspectRatio: '1', transform: 'translate(-50%, -50%)', borderRadius: '50%', bgcolor: '#C9C2B2', boxShadow: '0 0 0 2px #231815' }} />
              </Box>

              {/* 바늘(톤암): 오른쪽 위 축을 중심으로 돌아 CD 위에 내려앉음. 누르면 재생 · 멈춤 */}
              <Box
                component="button"
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                aria-label={isPlaying ? '바늘 들어 올려 멈추기' : '바늘 올려 재생하기'}
                aria-pressed={isPlaying}
                sx={{
                  position: 'absolute',
                  top: '-2%',
                  left: '100%',
                  width: '16%',
                  height: '84%',
                  ml: '-4%',
                  p: 0,
                  border: 0,
                  background: 'none',
                  cursor: 'pointer',
                  transformOrigin: '50% 7%',
                  transform: `rotate(${isPlaying ? ARM_PLAY_DEG : ARM_REST_DEG}deg)`,
                  transition: 'transform 0.9s cubic-bezier(0.45, 0, 0.2, 1)',
                  '&:focus-visible': { outline: '2px solid var(--color-text-primary)', outlineOffset: 2, borderRadius: 2 },
                  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                }}
              >
                {/* 축 받침 */}
                <Box sx={{ position: 'absolute', left: '50%', top: 0, width: '100%', aspectRatio: '1', transform: 'translateX(-50%)', borderRadius: '50%', bgcolor: '#E8E2D6', boxShadow: '0 4px 10px rgba(35,24,21,0.3), inset 0 0 0 4px #B8AE9C' }} />
                {/* 막대 */}
                <Box sx={{ position: 'absolute', left: '50%', top: '7%', bottom: '10%', width: '13%', transform: 'translateX(-50%)', borderRadius: 999, bgcolor: '#D8D2C4', boxShadow: '2px 0 0 rgba(35,24,21,0.15)' }} />
                {/* 헤드(바늘 끝) */}
                <Box sx={{ position: 'absolute', left: '50%', bottom: 0, width: '46%', height: '13%', transform: 'translateX(-50%) rotate(-8deg)', borderRadius: '4px', bgcolor: '#4D0E12', boxShadow: '0 3px 6px rgba(35,24,21,0.35)' }} />
              </Box>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  )
}

export default HeroPlayer
