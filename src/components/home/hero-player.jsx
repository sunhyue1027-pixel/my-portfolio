import { useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'

import { SILVER_CD } from '../disc/disc-gradients'
import { usePortfolio } from '../../hooks/use-portfolio'
import { DISPLAY_FONT } from '../../theme/theme'

/** 인트로 안에서 스크롤하는 길이(vh): 이만큼 스크롤하며 CD 를 돌린 뒤 다음 화면(SEOEUN)으로 */
const INTRO_SCROLL_VH = 50

/** 바늘(톤암) 각도: 쉬는 자리(CD 밖) ↔ 재생 자리(CD 바깥쪽 홈 위) */
const ARM_REST_DEG = -6
const ARM_PLAY_DEG = 24
/** 끌어서 옮길 수 있는 가장 안쪽 (가운데 라벨에 닿기 전) */
const ARM_MAX_DEG = 36
/** 바늘 끝이 CD 위에 들어오는 각도: 이보다 크면 재생 */
const PLAY_MIN_DEG = 16
/** 키보드 ← → 한 번에 움직이는 각도 */
const KEY_STEP_DEG = 4

/** 바늘 축 위치 (턴테이블 영역 너비 · 높이 대비) */
const PIVOT_X = 1.04
const PIVOT_Y = -0.02 + 0.84 * 0.07

/** CD 회전 (한 프레임당 도): 바늘이 올라가 있을 때 기본 속도 / 스크롤 1px 당 더해지는 속도 / 줄어드는 비율 */
const BASE_SPIN = 1.4
const SCROLL_SPIN = 0.32
const SPIN_DECAY = 0.93
/** 소리 세기 1 이 되는 회전 속도 */
const LOUD_SPIN = 16

/** 이퀄라이저 막대 수 (휴대폰은 앞쪽 일부만 보임) */
const BAR_COUNT = 22
/** 막대마다 흔들리는 속도 · 시작 위치 · 최대 높이 (한 번만 계산 — 가운데가 높은 산 모양) */
const BARS = Array.from({ length: BAR_COUNT }, (_, i) => ({
  speed: 0.006 + ((i * 37) % 11) * 0.0011,
  phase: (i * 1.7) % (Math.PI * 2),
  peak: 0.45 + 0.55 * Math.sin(((i + 0.5) / BAR_COUNT) * Math.PI),
}))
/** 떠오르는 음표 */
const NOTES = ['♪', '♫', '♬', '♩']

/** CD 가운데 구멍 */
const DISC_HOLE_MASK = 'radial-gradient(circle, transparent 0 3.5%, #000 4%)'

/** 턴테이블 본체 크기: 화면 높이 · 너비에 맞춤 (컴퓨터는 옆 소리 표시 자리를 남기고) */
const PLAYER_SIZE = { xs: 'min(86vw, 50svh)', md: 'min(520px, 68svh, 46vw)' }

/** 화면에는 안 보이고 화면 낭독기만 읽는 글씨 */
const SR_ONLY_SX = { position: 'absolute', width: '1px', height: '1px', p: 0, m: '-1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }

/**
 * 홈 첫 화면 = 턴테이블 인트로 (참고: a24.raviklaassens.com 첫 화면의 CD)
 * - 화면 가운데 갈색 턴테이블. 마우스 휠 · 손가락으로 스크롤하면 CD 가 돌아가고 (위로 올리면 거꾸로),
 *   옆에서 이퀄라이저 막대 · 소리 물결 · 음표로 노래가 나오는 것처럼 보여줌. 스크롤을 멈추면 천천히 잦아듦
 * - 처음 스크롤하면 바늘이 CD 위로 내려옴. 바늘을 끌어 CD 밖으로 빼면 소리(막대 · 음표)는 멈추고 CD 만 돎
 * - 인트로를 끝까지 스크롤하면 다음 화면(SEOEUN)으로 넘어감 (usePageSnap, data-page="free")
 */
function HeroPlayer() {
  const { basicInfo } = usePortfolio().aboutMeData
  const [angle, setAngle] = useState(ARM_REST_DEG)
  const [isDragging, setIsDragging] = useState(false)
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const deckRef = useRef(null) // 턴테이블(판) 영역: 바늘 축 위치 계산용
  const discRef = useRef(null)
  const barRefs = useRef([])
  const notesRef = useRef(null)
  const dragRef = useRef({ pointerId: null, startX: 0, startY: 0, hasMoved: false, wasDrag: false, isTouched: false })

  // 바늘 끝이 CD 위에 있으면 재생 (소리 표시)
  const isPlaying = angle >= PLAY_MIN_DEG
  const isPlayingRef = useRef(isPlaying)
  useEffect(() => {
    isPlayingRef.current = isPlaying
  }, [isPlaying])

  // 스크롤 → CD 회전 · 소리 세기 (React 를 다시 그리지 않고 한 프레임씩 직접 바꿈)
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let lastY = window.scrollY
    let spin = 0 // 스크롤로 더해진 회전 속도 (부호 = 방향)
    let discAngle = 0
    let lastNoteAt = 0

    const spawnNote = (level) => {
      const box = notesRef.current
      if (!box) return
      const note = document.createElement('span')
      note.textContent = NOTES[Math.floor(Math.random() * NOTES.length)]
      note.className = 'intro-note'
      note.style.left = `${10 + Math.random() * 80}%`
      note.style.fontSize = `${18 + level * 20 + Math.random() * 8}px`
      note.style.setProperty('--drift', `${(Math.random() - 0.3) * 120}px`)
      note.addEventListener('animationend', () => note.remove())
      box.appendChild(note)
    }

    const tick = (now) => {
      frame = requestAnimationFrame(tick)
      const rect = section.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > window.innerHeight) return // 화면 밖이면 쉼
      if (reducedMotion.matches) return
      spin *= SPIN_DECAY
      const playing = isPlayingRef.current
      discAngle = (discAngle + spin + (playing ? BASE_SPIN : 0)) % 360
      if (discRef.current) discRef.current.style.transform = `rotate(${discAngle.toFixed(2)}deg)`
      // 소리 세기: 스크롤로 빨리 돌수록 큼, 바늘이 올라가 있으면 잔잔하게 계속
      const level = playing ? Math.min(0.22 + Math.abs(spin) / LOUD_SPIN, 1) : 0
      stageRef.current?.style.setProperty('--level', level.toFixed(3))
      barRefs.current.forEach((bar, i) => {
        if (!bar) return
        const { speed, phase, peak } = BARS[i]
        const wave = 0.5 + 0.5 * Math.sin(now * speed + phase) * Math.sin(now * speed * 0.37 + phase * 2)
        bar.style.transform = `scaleY(${(0.08 + level * peak * (0.35 + 0.65 * wave)).toFixed(3)})`
      })
      if (level > 0.3 && now - lastNoteAt > 420 - level * 260) {
        lastNoteAt = now
        spawnNote(level)
      }
    }

    const onScroll = () => {
      const y = window.scrollY
      const delta = y - lastY
      lastY = y
      const rect = section.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > window.innerHeight) return
      spin = Math.max(-40, Math.min(40, spin + delta * SCROLL_SPIN))
      // 처음 스크롤하면 바늘이 내려와 재생 (그 전에 사용자가 바늘을 만졌으면 그대로)
      if (Math.abs(delta) > 0 && !dragRef.current.isTouched) {
        dragRef.current.isTouched = true
        setAngle(ARM_PLAY_DEG)
        stageRef.current?.setAttribute('data-started', '') // 아래 안내 글씨를 옅게
      }
    }

    frame = requestAnimationFrame(tick)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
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
    <Box ref={sectionRef} component="section" id="hero" data-page="free" aria-labelledby="hero-title" sx={{ position: 'relative', height: `calc(100svh + ${INTRO_SCROLL_VH}vh)` }}>
      <Box component="h1" id="hero-title" sx={SR_ONLY_SX}>
        {basicInfo.name} · {basicInfo.englishName} 웹디자이너 포트폴리오
      </Box>

      {/* 화면에 고정되는 무대: 턴테이블 + 옆 소리 표시 */}
      <Box
        ref={stageRef}
        sx={{
          '--level': 0,
          position: 'sticky',
          top: 0,
          height: '100svh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: 'center',
          justifyContent: 'center',
          gap: { xs: 4, md: 'clamp(24px, 5vw, 72px)' },
          px: 2,
        }}
      >
        {/* 떠오르는 음표 (턴테이블 · 소리 표시 위로) */}
        <Box
          ref={notesRef}
          aria-hidden="true"
          sx={{
            position: 'absolute',
            zIndex: 3,
            pointerEvents: 'none',
            left: { xs: '10%', md: '50%' },
            right: { xs: '10%', md: 'auto' },
            width: { md: 'min(420px, 34vw)' },
            top: { xs: '38%', md: '30%' },
            height: '30%',
            '& .intro-note': {
              position: 'absolute',
              bottom: 0,
              color: '#4D0E12',
              fontWeight: 700,
              lineHeight: 1,
              animation: 'intro-note-float 2.2s cubic-bezier(0.2, 0.6, 0.35, 1) forwards',
            },
            '@keyframes intro-note-float': {
              '0%': { opacity: 0, transform: 'translate(0, 20px) rotate(-10deg) scale(0.7)' },
              '15%': { opacity: 1 },
              '100%': { opacity: 0, transform: 'translate(var(--drift), -180px) rotate(14deg) scale(1.1)' },
            },
          }}
        />

        {/* 턴테이블 본체: 정사각형, 맨 위 상단 메뉴와 같은 갈색(--brown) */}
        <Box
          sx={{
            position: 'relative',
            flexShrink: 0,
            width: PLAYER_SIZE,
            aspectRatio: '1',
            display: 'flex',
            flexDirection: 'column',
            bgcolor: 'var(--brown)',
            borderRadius: { xs: '20px', md: '28px' },
            overflow: 'hidden',
            boxShadow: '0 26px 60px rgba(35, 24, 21, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
          }}
        >
          <Box aria-hidden="true" sx={{ height: { xs: '20px', md: '28px' }, flexShrink: 0 }} />

          {/* 본체 장식: 왼쪽 아래 속도 다이얼 + 작은 표시등 (재생 중이면 켜짐) */}
          <Box aria-hidden="true" sx={{ position: 'absolute', left: '7%', bottom: '7%', display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box sx={{ width: { xs: 24, md: 32 }, aspectRatio: '1', borderRadius: '50%', bgcolor: '#3A2C28', boxShadow: 'inset 0 0 0 3px rgba(255,255,255,0.12), 0 3px 6px rgba(0,0,0,0.35)' }} />
            <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: isPlaying ? '#F2B8BF' : 'rgba(255,255,255,0.2)', boxShadow: isPlaying ? '0 0 8px #F2B8BF' : 'none', transition: 'all 0.3s ease' }} />
          </Box>

          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', pb: { xs: '20px', md: '28px' } }}>
            {/* 턴테이블: 판 + CD + 바늘 */}
            <Box ref={deckRef} sx={{ position: 'relative', width: '64%' }}>
              <Box sx={{ position: 'relative', width: '100%', aspectRatio: '1', borderRadius: '50%', bgcolor: '#120D0B', p: '5%', boxShadow: '0 14px 30px rgba(0, 0, 0, 0.45), inset 0 0 0 3px rgba(255, 255, 255, 0.1)' }}>
                {/* CD: 스크롤하면 돎 (회전은 위 효과에서 직접 transform) */}
                <Box ref={discRef} aria-hidden="true" sx={{ position: 'relative', width: '100%', height: '100%', borderRadius: '50%', background: SILVER_CD, WebkitMask: DISC_HOLE_MASK, mask: DISC_HOLE_MASK, willChange: 'transform' }}>
                  <Box sx={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'repeating-radial-gradient(circle, rgba(255,255,255,0) 0 5px, rgba(255,255,255,0.06) 5px 6px)' }} />
                  <Box sx={{ position: 'absolute', left: '50%', top: '50%', width: '30%', aspectRatio: '1', transform: 'translate(-50%, -50%)', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.55) 0 30%, rgba(255,255,255,0.18) 31% 60%, rgba(255,255,255,0.35) 61% 64%, rgba(255,255,255,0) 65%)' }} />
                </Box>
                {/* 가운데 축 */}
                <Box sx={{ position: 'absolute', left: '50%', top: '50%', width: '5%', aspectRatio: '1', transform: 'translate(-50%, -50%)', borderRadius: '50%', bgcolor: '#C9C2B2', boxShadow: '0 0 0 2px #231815' }} />
              </Box>

              {/* 바늘(톤암): 끌어서 CD 위에 올리면 재생, 밖으로 빼면 멈춤. 그냥 누르면 올리기 · 내리기, 키보드는 ← → */}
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
                  touchAction: 'none',
                  transformOrigin: '50% 7%',
                  transform: `rotate(${angle}deg)`,
                  transition: isDragging ? 'none' : 'transform 0.9s cubic-bezier(0.45, 0, 0.2, 1)',
                  '&:focus-visible': { outline: '2px solid var(--color-text-primary)', outlineOffset: 2, borderRadius: 2 },
                  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                }}
              >
                <Box sx={{ position: 'absolute', left: '50%', top: 0, width: '100%', aspectRatio: '1', transform: 'translateX(-50%)', borderRadius: '50%', bgcolor: '#E8E2D6', boxShadow: '0 4px 10px rgba(35,24,21,0.3), inset 0 0 0 4px #B8AE9C' }} />
                <Box sx={{ position: 'absolute', left: '50%', top: '7%', bottom: '10%', width: '13%', transform: 'translateX(-50%)', borderRadius: 999, bgcolor: '#D8D2C4', boxShadow: '2px 0 0 rgba(35,24,21,0.15)' }} />
                <Box sx={{ position: 'absolute', left: '50%', bottom: 0, width: '46%', height: '13%', transform: 'translateX(-50%) rotate(-8deg)', borderRadius: '4px', bgcolor: '#4D0E12', boxShadow: '0 3px 6px rgba(35,24,21,0.35)' }} />
              </Box>
            </Box>
          </Box>
        </Box>

        {/* 옆 소리 표시: 소리 물결 ))) + 이퀄라이저 막대 (스크롤해서 CD 가 빨리 돌수록 크게 출렁임) */}
        <Box aria-hidden="true" sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: { xs: 0, md: 3 }, width: { xs: PLAYER_SIZE.xs, md: 'min(360px, 26vw)' }, height: { xs: 72, md: 'min(300px, 40svh)' } }}>
          {/* 소리 물결: 턴테이블 쪽에서 퍼져 나가는 둥근 선 세 겹 */}
          <Box sx={{ display: { xs: 'none', md: 'block' }, position: 'relative', width: 56, height: '70%', flexShrink: 0, opacity: 'calc(0.15 + var(--level) * 0.85)', transition: 'opacity 0.3s ease' }}>
            {[0, 1, 2].map((i) => (
              <Box
                key={i}
                sx={{
                  position: 'absolute',
                  top: `${12 - i * 6}%`,
                  bottom: `${12 - i * 6}%`,
                  left: i * 16,
                  width: 40,
                  borderRadius: '0 50% 50% 0 / 0 50% 50% 0',
                  borderRight: '3px solid #4D0E12',
                  animation: `intro-wave 1.4s ease-in-out ${i * 0.18}s infinite`,
                  '@keyframes intro-wave': { '0%, 100%': { opacity: 0.25 }, '50%': { opacity: 1 } },
                  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                }}
              />
            ))}
          </Box>
          {/* 이퀄라이저 막대: 가운데 기준으로 위아래로 늘어남 */}
          <Box sx={{ flex: 1, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: { xs: '3px', md: '5px' } }}>
            {BARS.map((bar, i) => (
              <Box
                key={i}
                ref={(element) => {
                  barRefs.current[i] = element
                }}
                sx={{
                  flex: 1,
                  height: '100%',
                  borderRadius: 999,
                  bgcolor: i % 4 === 1 ? '#4D0E12' : 'var(--brown)',
                  transform: 'scaleY(0.08)',
                  transformOrigin: 'center',
                  willChange: 'transform',
                }}
              />
            ))}
          </Box>
        </Box>

        {/* 아래 가운데: 스크롤하면 CD 가 돈다는 안내 */}
        <Box aria-hidden="true" sx={{ position: 'absolute', bottom: { xs: 18, md: 28 }, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, color: 'var(--color-text-primary)', transition: 'opacity 0.4s ease', '[data-started] > &': { opacity: 0.3 } }}>
          <Box sx={{ display: { xs: 'none', sm: 'block' }, '@media (hover: none)': { display: 'none' }, position: 'relative', width: 24, height: 38, border: '2.5px solid currentColor', borderRadius: '13px' }}>
            <Box sx={{ position: 'absolute', left: '50%', top: 7, width: 4, height: 8, ml: '-2px', borderRadius: '2px', bgcolor: 'currentColor', animation: 'intro-hint-wheel 1.6s ease-in-out infinite', '@keyframes intro-hint-wheel': { '0%': { opacity: 0, transform: 'translateY(-2px)' }, '30%': { opacity: 1 }, '80%, 100%': { opacity: 0, transform: 'translateY(10px)' } }, '@media (prefers-reduced-motion: reduce)': { animation: 'none' } }} />
          </Box>
          <Box sx={{ fontFamily: DISPLAY_FONT, fontSize: { xs: 11, sm: 12 }, fontWeight: 800, letterSpacing: '0.24em', textTransform: 'uppercase' }}>Scroll to play</Box>
        </Box>
      </Box>
    </Box>
  )
}

export default HeroPlayer
