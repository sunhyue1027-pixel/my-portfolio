import { useEffect, useState } from 'react'
import PauseRoundedIcon from '@mui/icons-material/PauseRounded'
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'

import { MIXED_CD } from '../disc/disc-gradients'
import { usePortfolio } from '../../hooks/use-portfolio'
import { DISPLAY_FONT } from '../../theme/theme'

/** 한 곡(스킬)씩 넘어가는 간격 (ms) */
const TRACK_MS = 2200
/** 처음 들어왔을 때 바늘이 CD 위로 내려오기까지 (ms) */
const AUTO_PLAY_MS = 700

/** 바늘(톤암) 각도: 쉬는 자리(CD 밖) ↔ 재생 자리(CD 바깥쪽 홈 위) */
const ARM_REST_DEG = -6
const ARM_PLAY_DEG = 24

/** 화면에는 안 보이고 화면 낭독기만 읽는 글씨 */
const SR_ONLY_SX = { position: 'absolute', width: '1px', height: '1px', p: 0, m: '-1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }

/**
 * 홈 맨 위 Hero = CD 플레이어 (턴테이블)
 * - 왼쪽: 판 위 CD + 바늘(톤암). 바늘이 CD 위에 올라가면 CD 가 돌고, 들어 올리면 멈춤
 *   처음 들어오면 잠깐 뒤 바늘이 저절로 내려와 재생 (움직임 줄이기 설정이면 돌지 않음)
 * - 오른쪽: 플레이어 화면 = 기술 스택 트랙 목록. 재생 중엔 한 곡(스킬)씩 차례로 켜짐
 * - ▶ / ❚❚ 버튼이나 바늘을 눌러 재생 · 멈춤
 * - 맨 위 갈색 띠(data-nav-reveal)가 화면 맨 위에 닿으면 상단 메뉴가 내려옴 (use-masthead-scroll)
 */
function HeroPlayer() {
  const { basicInfo, skills } = usePortfolio().aboutMeData
  const [isPlaying, setIsPlaying] = useState(false)
  const [track, setTrack] = useState(0)

  // 처음 들어오면 바늘이 내려오며 재생 시작
  useEffect(() => {
    const timer = setTimeout(() => setIsPlaying(true), AUTO_PLAY_MS)
    return () => clearTimeout(timer)
  }, [])

  // 재생 중: 한 곡씩 다음 스킬로
  useEffect(() => {
    if (!isPlaying || skills.length < 2) return undefined
    const timer = setInterval(() => setTrack((prev) => (prev + 1) % skills.length), TRACK_MS)
    return () => clearInterval(timer)
  }, [isPlaying, skills.length])

  const togglePlay = () => setIsPlaying((prev) => !prev)
  const current = skills[track % Math.max(skills.length, 1)]

  return (
    <Box component="section" id="hero" aria-labelledby="hero-title" sx={{ py: { xs: 3, md: 5 }, scrollMarginTop: 72 }}>
      <Container maxWidth="lg">
        <Box component="h1" id="hero-title" sx={SR_ONLY_SX}>
          {basicInfo.name} · {basicInfo.englishName} 웹디자이너 포트폴리오
        </Box>

        {/* 플레이어 몸체: 연한 하늘 카드 + 맨 위 갈색 띠 (예전 Hero 카드와 같은 틀) */}
        <Box sx={{ bgcolor: 'var(--pastel-sky-light)', borderRadius: { xs: '20px', md: '28px' }, overflow: 'hidden' }}>
          <Box data-nav-reveal aria-hidden="true" sx={{ height: { xs: '20px', md: '28px' }, bgcolor: 'var(--brown)' }} />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'auto 1fr' },
              alignItems: 'center',
              gap: { xs: 3, md: 6 },
              px: { xs: 3, sm: 6, md: 8 },
              py: { xs: 4, sm: 6, md: 7 },
            }}
          >
            {/* 턴테이블: 판 + CD + 바늘 */}
            <Box sx={{ position: 'relative', justifySelf: 'center', width: { xs: 'min(68vw, 300px)', sm: 340, md: 380 }, mr: { xs: '10%', md: 5 } }}>
              {/* 판(플래터) */}
              <Box sx={{ position: 'relative', width: '100%', aspectRatio: '1', borderRadius: '50%', bgcolor: '#231815', p: '5%', boxShadow: '0 18px 40px rgba(35, 24, 21, 0.3), inset 0 0 0 3px rgba(255, 255, 255, 0.06)' }}>
                {/* CD: 바늘이 올라가 있으면 돎 */}
                <Box
                  aria-hidden="true"
                  sx={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    background: MIXED_CD, // 팔레트 네 색을 모두 섞은 그라데이션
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
                  {/* 가운데 라벨 */}
                  <Box sx={{ position: 'absolute', left: '50%', top: '50%', width: '38%', aspectRatio: '1', transform: 'translate(-50%, -50%)', borderRadius: '50%', bgcolor: '#F5EFC6', display: 'grid', placeItems: 'center' }}>
                    <Box sx={{ mt: '-38%', fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 12, md: 15 }, letterSpacing: '0.08em', color: '#4D0E12' }}>SEOEUN</Box>
                  </Box>
                </Box>
                {/* 가운데 축 */}
                <Box sx={{ position: 'absolute', left: '50%', top: '50%', width: '5%', aspectRatio: '1', transform: 'translate(-50%, -50%)', borderRadius: '50%', bgcolor: '#C9C2B2', boxShadow: '0 0 0 2px #231815' }} />
              </Box>

              {/* 바늘(톤암): 오른쪽 위 축을 중심으로 돌아 CD 위에 내려앉음. 누르면 재생 · 멈춤 */}
              <Box
                component="button"
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? '바늘 들어 올려 멈추기' : '바늘 올려 재생하기'}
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
                <Box sx={{ position: 'absolute', left: '50%', top: 0, width: '100%', aspectRatio: '1', transform: 'translateX(-50%)', borderRadius: '50%', bgcolor: '#E8DECB', boxShadow: '0 4px 10px rgba(35,24,21,0.3), inset 0 0 0 4px #C9B99C' }} />
                {/* 막대 */}
                <Box sx={{ position: 'absolute', left: '50%', top: '7%', bottom: '10%', width: '13%', transform: 'translateX(-50%)', borderRadius: 999, bgcolor: '#D8D2C4', boxShadow: '2px 0 0 rgba(35,24,21,0.15)' }} />
                {/* 헤드(바늘 끝) */}
                <Box sx={{ position: 'absolute', left: '50%', bottom: 0, width: '46%', height: '13%', transform: 'translateX(-50%) rotate(-8deg)', borderRadius: '4px', bgcolor: '#4D0E12', boxShadow: '0 3px 6px rgba(35,24,21,0.35)' }} />
              </Box>
            </Box>

            {/* 플레이어 화면: 기술 스택 트랙 목록 */}
            <Box sx={{ bgcolor: '#F5EFC6', color: '#231815', borderRadius: { xs: '18px', md: '24px' }, p: { xs: 2.5, md: 3.5 }, boxShadow: 'inset 0 2px 6px rgba(35,24,21,0.15)', minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={{ fontFamily: DISPLAY_FONT, fontSize: 11, fontWeight: 800, letterSpacing: '0.2em', color: '#5C4F49' }}>
                    {isPlaying ? 'NOW PLAYING' : 'PAUSED'}
                  </Box>
                  <Box aria-live="off" sx={{ mt: 0.5, fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 26, md: 34 }, lineHeight: 1.1, letterSpacing: '-0.02em', color: '#4D0E12', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {current?.name ?? 'Skills'}
                  </Box>
                </Box>
                <Box
                  component="button"
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? '멈추기' : '재생하기'}
                  sx={{ flexShrink: 0, width: 52, height: 52, borderRadius: '50%', border: 0, display: 'grid', placeItems: 'center', bgcolor: '#4D0E12', color: '#F5EFC6', cursor: 'pointer', boxShadow: '0 6px 14px rgba(77,14,18,0.3)', '&:hover': { bgcolor: '#6B1A20' }, '&:focus-visible': { outline: '2px solid #231815', outlineOffset: 3 } }}
                >
                  {isPlaying ? <PauseRoundedIcon /> : <PlayArrowRoundedIcon />}
                </Box>
              </Box>

              {/* 트랙 목록 = 기술 스택 */}
              <Box component="ol" aria-label="기술 스택" sx={{ m: 0, mt: 2.5, p: 0, listStyle: 'none', display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr' }, columnGap: 2, borderTop: '1px solid #C9B99C' }}>
                {skills.map((skill, i) => {
                  const isCurrent = isPlaying && i === track
                  return (
                    <Box
                      component="li"
                      key={skill.id}
                      aria-current={isCurrent ? 'true' : undefined}
                      sx={{ display: 'flex', alignItems: 'center', gap: 1.25, py: 1, borderBottom: '1px solid #E0D4BC', fontSize: { xs: 14, md: 15 }, fontWeight: isCurrent ? 800 : 600, color: isCurrent ? '#4D0E12' : '#231815', transition: 'color 0.3s ease' }}
                    >
                      <Box component="span" sx={{ fontFamily: DISPLAY_FONT, fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', color: isCurrent ? '#4D0E12' : '#9A8C7E', width: 18 }}>
                        {String(i + 1).padStart(2, '0')}
                      </Box>
                      <Box component="span" sx={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{skill.name}</Box>
                      {/* 재생 중인 곡: 작은 막대 세 개가 오르내림 */}
                      {isCurrent && (
                        <Box component="span" aria-hidden="true" sx={{ display: 'inline-flex', alignItems: 'flex-end', gap: '2px', height: 12 }}>
                          {[0, 1, 2].map((bar) => (
                            <Box
                              key={bar}
                              component="span"
                              sx={{ width: 3, height: '100%', bgcolor: '#4D0E12', borderRadius: 1, transformOrigin: 'bottom', animation: `hero-eq 0.9s ease-in-out ${bar * 0.15}s infinite alternate`, '@keyframes hero-eq': { from: { transform: 'scaleY(0.3)' }, to: { transform: 'scaleY(1)' } }, '@media (prefers-reduced-motion: reduce)': { animation: 'none' } }}
                            />
                          ))}
                        </Box>
                      )}
                    </Box>
                  )
                })}
              </Box>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  )
}

/** CD 가운데 구멍 */
const DISC_HOLE_MASK = 'radial-gradient(circle, transparent 0 3.5%, #000 4%)'

export default HeroPlayer
