import { useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'

import { SILVER_CD } from '../disc/disc-gradients'
import { usePortfolio } from '../../hooks/use-portfolio'

/** 처음 들어왔을 때 바늘이 CD 위로 내려오기까지 (ms) */
const AUTO_PLAY_MS = 700

/** 바늘(톤암) 각도: 쉬는 자리(CD 밖) ↔ 재생 자리(CD 바깥쪽 홈 위) */
const ARM_REST_DEG = -6
const ARM_PLAY_DEG = 24
/** 끌어서 옮길 수 있는 가장 안쪽 (가운데 라벨에 닿기 전) */
const ARM_MAX_DEG = 36
/** 바늘 끝이 CD 위에 들어오는 각도: 이보다 크면 재생 */
const PLAY_MIN_DEG = 16
/** 키보드 ← → 한 번에 움직이는 각도 */
const KEY_STEP_DEG = 4

/** 바늘 축 위치 (턴테이블 영역 너비 · 높이 대비): 오른쪽 바깥(left 100% - 4% + 바늘 너비 16% 의 절반), 위 (-2% + 84% × 7%) */
const PIVOT_X = 1.04
const PIVOT_Y = -0.02 + 0.84 * 0.07

/** CD 가운데 구멍 */
const DISC_HOLE_MASK = 'radial-gradient(circle, transparent 0 3.5%, #000 4%)'

/** 화면에는 안 보이고 화면 낭독기만 읽는 글씨 */
const SR_ONLY_SX = { position: 'absolute', width: '1px', height: '1px', p: 0, m: '-1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }

/**
 * 홈 맨 위 Hero = 가운데 놓인 정사각형 갈색 CD 플레이어 (턴테이블) 하나
 * - 판 위 은빛 회색 CD(팔레트 색이 살짝 비침) + 바늘(톤암)
 * - 바늘을 마우스(손가락)로 끌어 CD 위에 올리면 CD 가 돌고, 밖으로 빼면 멈춤 (그냥 누르면 올리기 · 내리기)
 *   처음 들어오면 잠깐 뒤 바늘이 저절로 내려와 재생 (움직임 줄이기 설정이면 돌지 않음)
 * - 글씨(이름 · 기술 스택)는 없음 — 사용자 요청
 * - 맨 위 갈색 띠(data-nav-reveal)가 화면 맨 위에 닿으면 상단 메뉴가 내려옴 (use-masthead-scroll)
 */
function HeroPlayer() {
  const { basicInfo } = usePortfolio().aboutMeData
  const [angle, setAngle] = useState(ARM_REST_DEG)
  const [isDragging, setIsDragging] = useState(false)
  const deckRef = useRef(null) // 턴테이블(판) 영역: 바늘 축 위치 계산용
  const dragRef = useRef({ pointerId: null, startX: 0, startY: 0, hasMoved: false, wasDrag: false, isTouched: false })

  // 바늘 끝이 CD 위에 있으면 재생
  const isPlaying = angle >= PLAY_MIN_DEG

  // 처음 들어오면 바늘이 내려오며 재생 시작 (그 전에 사용자가 바늘을 만졌으면 그대로 둠)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!dragRef.current.isTouched) setAngle(ARM_PLAY_DEG)
    }, AUTO_PLAY_MS)
    return () => clearTimeout(timer)
  }, [])

  /** 화면 위 손(마우스) 위치 → 바늘 각도: 축에서 손까지 방향을 재서, 아래쪽 = 0°, 시계 방향(왼쪽으로) = + */
  const angleFromPointer = (clientX, clientY) => {
    const rect = deckRef.current.getBoundingClientRect()
    const pivotX = rect.left + rect.width * PIVOT_X
    const pivotY = rect.top + rect.height * PIVOT_Y
    const degrees = (Math.atan2(-(clientX - pivotX), clientY - pivotY) * 180) / Math.PI
    return Math.min(Math.max(degrees, ARM_REST_DEG), ARM_MAX_DEG)
  }

  const handlePointerDown = (event) => {
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, hasMoved: false, wasDrag: false, isTouched: true }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event) => {
    const drag = dragRef.current
    if (drag.pointerId !== event.pointerId) return
    // 4px 넘게 움직였을 때부터 끌기로 봄 (살짝 떨린 클릭은 그냥 누르기)
    if (!drag.hasMoved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 4) return
    if (!drag.hasMoved) {
      drag.hasMoved = true
      setIsDragging(true)
    }
    setAngle(angleFromPointer(event.clientX, event.clientY))
  }

  const handlePointerUp = (event) => {
    const drag = dragRef.current
    if (drag.pointerId !== event.pointerId) return
    drag.pointerId = null
    drag.wasDrag = drag.hasMoved // 끌었다 놓은 거면 뒤따르는 click 은 무시
    setIsDragging(false)
  }

  /** 그냥 누르기(또는 키보드 Enter · Space): 올려져 있으면 쉬는 자리로, 아니면 CD 위로 */
  const handleClick = () => {
    dragRef.current.isTouched = true
    if (dragRef.current.wasDrag) {
      dragRef.current.wasDrag = false
      return
    }
    setAngle((prev) => (prev >= PLAY_MIN_DEG ? ARM_REST_DEG : ARM_PLAY_DEG))
  }

  /** 키보드: ← → 로 바늘을 조금씩 옮김 */
  const handleKeyDown = (event) => {
    const step = event.key === 'ArrowLeft' ? KEY_STEP_DEG : event.key === 'ArrowRight' ? -KEY_STEP_DEG : 0
    if (!step) return
    event.preventDefault()
    dragRef.current.isTouched = true
    setAngle((prev) => Math.min(Math.max(prev + step, ARM_REST_DEG), ARM_MAX_DEG))
  }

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
            <Box ref={deckRef} sx={{ position: 'relative', width: '64%' }}>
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
                    background: SILVER_CD,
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

              {/* 바늘(톤암): 오른쪽 위 축을 중심으로 돎. 마우스(손가락)로 끌어 CD 위에 올리면 재생, 밖으로 빼면 멈춤.
                  그냥 누르면 올리기 · 내리기, 키보드는 ← → 로 조금씩 */}
              <Box
                component="button"
                type="button"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onClick={handleClick}
                onKeyDown={handleKeyDown}
                aria-label={isPlaying ? '바늘: 재생 중 (끌어서 CD 밖으로 빼면 멈춤)' : '바늘: 멈춤 (끌어서 CD 위에 올리면 재생)'}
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
                  cursor: isDragging ? 'grabbing' : 'grab',
                  touchAction: 'none', // 휴대폰에서 끌 때 화면이 같이 스크롤되지 않게
                  transformOrigin: '50% 7%',
                  transform: `rotate(${angle}deg)`,
                  // 끄는 동안은 손을 바로 따라오고, 놓거나 눌렀을 때만 부드럽게
                  transition: isDragging ? 'none' : 'transform 0.9s cubic-bezier(0.45, 0, 0.2, 1)',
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
