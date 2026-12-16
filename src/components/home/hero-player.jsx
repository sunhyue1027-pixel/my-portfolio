import { useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'

import { usePortfolio } from '../../hooks/use-portfolio'
import { DISPLAY_FONT } from '../../theme/theme'

/** 인트로 안에서 스크롤하는 길이(vh): 이만큼 스크롤하며 CD 를 돌린 뒤 다음 화면(SEOEUN)으로 */
const INTRO_SCROLL_VH = 50

/** 바늘(톤암) 각도: 쉬는 자리(CD 밖) ↔ 재생 자리(CD 바깥쪽 홈 위) */
const ARM_REST_DEG = -6
const ARM_PLAY_DEG = 31
/** 끌어서 옮길 수 있는 가장 안쪽 (가운데 라벨에 닿기 전) */
const ARM_MAX_DEG = 42
/** 바늘 끝이 CD 위에 들어오는 각도: 이보다 크면 재생 */
const PLAY_MIN_DEG = 25
/** 키보드 ← → 한 번에 움직이는 각도 */
const KEY_STEP_DEG = 4

/** 바늘 축 위치 (판 영역 너비 · 높이 대비): 판 오른쪽 검은 띠 위 (ARM_LEFT 116% - 4% + 바늘 너비 16% 의 절반) */
const ARM_LEFT = '116%'
const PIVOT_X = 1.2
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

/** 턴테이블 본체: 가로로 긴 판 (가로 ÷ 세로) */
const PLINTH_RATIO = 1.3
/** 본체 너비: 화면 높이 · 너비에 맞춤 (컴퓨터는 옆 소리 표시 자리를 남기고) */
const PLAYER_SIZE = { xs: 'min(92vw, 60svh * 1.3)', md: 'min(640px, 66svh * 1.3, 52vw)' }
/** 판(플래터) 자리: 본체 왼쪽, 세로 가운데 */
const DECK_LEFT = '5.5%'
const DECK_WIDTH = '60%'

/** 호두나무 테두리 (나뭇결 + 빛) */
const WOOD = [
  'repeating-linear-gradient(100deg, rgba(0,0,0,0) 0 7px, rgba(0,0,0,0.06) 7px 9px, rgba(0,0,0,0) 9px 16px)',
  'linear-gradient(135deg, #7A4F2D 0%, #4A2C17 38%, #6B4426 64%, #3E2412 100%)',
].join(', ')

/** 검은 LP: 가는 홈 + 바깥 가장자리 */
const VINYL = [
  'radial-gradient(circle, rgba(0,0,0,0) 0 96%, #0A0909 97% 100%)',
  'repeating-radial-gradient(circle, #151313 0 1.4px, #232020 1.8px 2.6px)',
].join(', ')

/** 화면에는 안 보이고 화면 낭독기만 읽는 글씨 */
const SR_ONLY_SX = { position: 'absolute', width: '1px', height: '1px', p: 0, m: '-1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }

/**
 * 홈 첫 화면 = 턴테이블 인트로 (참고: a24.raviklaassens.com 첫 화면의 CD)
 * - 화면 가운데 턴테이블 (참고 핀 두 장을 섞음: 빈티지 턴테이블의 호두나무 · 은빛 판 · 검은 LP · 빨간 라벨 · 은색 톤암 · 속도 다이얼
 *   + 아크릴 턴테이블의 모서리 나사 · 소리에 맞춰 번지는 노란 빛). 마우스 휠 · 손가락으로 스크롤하면 CD 가 돌아가고 (위로 올리면 거꾸로),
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

        {/* 턴테이블 본체 (참고 두 장을 섞음): 호두나무 테두리 + 은빛 아크릴 윗판(모서리 나사) + 검은 LP · 빨간 라벨 + 은색 톤암 · 오른쪽 검은 띠 · 속도 다이얼 */}
        <Box
          sx={{
            position: 'relative',
            flexShrink: 0,
            width: PLAYER_SIZE,
            aspectRatio: String(PLINTH_RATIO),
            borderRadius: { xs: '14px', md: '22px' },
            background: WOOD,
            boxShadow: '0 30px 70px rgba(35, 24, 21, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 -2px 0 rgba(0, 0, 0, 0.25)',
          }}
        >
          {/* 은빛 아크릴 윗판: 비스듬한 유리 반사 */}
          <Box
            aria-hidden="true"
            sx={{
              position: 'absolute',
              inset: '3.2%',
              borderRadius: { xs: '8px', md: '12px' },
              background: [
                'linear-gradient(115deg, rgba(255,255,255,0) 32%, rgba(255,255,255,0.55) 40%, rgba(255,255,255,0) 48%)',
                'linear-gradient(160deg, #F7F6F3 0%, #E6E3DE 55%, #D3CFC8 100%)',
              ].join(', '),
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.9), inset 0 -8px 18px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.3)',
            }}
          >
            {/* 모서리 나사 (아크릴 턴테이블처럼) */}
            {[{ top: '4%', left: '2.5%' }, { top: '4%', right: '2.5%' }, { bottom: '4%', left: '2.5%' }, { bottom: '4%', right: '2.5%' }].map((pos) => (
              <Box key={Object.keys(pos).join() + Object.values(pos).join()} sx={{ position: 'absolute', ...pos, width: '1.8%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #FFFFFF, #9C9890 70%)', boxShadow: '0 0 0 1px rgba(0,0,0,0.15)' }} />
            ))}
            {/* 오른쪽 검은 띠: 톤암 받침 (빈티지 턴테이블처럼) */}
            <Box sx={{ position: 'absolute', left: '71%', width: '13%', top: '5%', bottom: '5%', borderRadius: { xs: '5px', md: '8px' }, background: 'linear-gradient(90deg, #1A1615, #2A2422 50%, #1A1615)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)' }} />
            {/* 속도 다이얼 33 · 45 (오른쪽 아래) */}
            <Box sx={{ position: 'absolute', left: '86.5%', bottom: '8%', width: '10%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #FFFFFF, #C9C5BD 55%, #8F8A82)', boxShadow: '0 2px 5px rgba(0,0,0,0.3), inset 0 0 0 2px rgba(0,0,0,0.12)', transform: `rotate(${isPlaying ? 40 : -40}deg)`, transition: 'transform 0.6s ease' }}>
              <Box sx={{ position: 'absolute', left: '50%', top: '10%', width: '8%', height: '30%', ml: '-4%', borderRadius: 2, bgcolor: '#4D0E12' }} />
            </Box>
            <Box sx={{ position: 'absolute', left: '86.5%', width: '10%', bottom: '19.5%', display: 'flex', justifyContent: 'space-between', fontFamily: DISPLAY_FONT, fontSize: { xs: 7, md: 10 }, fontWeight: 800, color: '#5C4F49' }}>
              <span>33</span>
              <span>45</span>
            </Box>
            {/* 재생 표시등: 빨간 네모 (재생 중이면 켜짐) */}
            <Box sx={{ position: 'absolute', left: '86.5%', top: '9%', width: '10%', height: '3.2%', borderRadius: '2px', bgcolor: isPlaying ? '#D23A3A' : '#7A2A30', boxShadow: isPlaying ? '0 0 10px rgba(255, 70, 70, 0.75)' : 'inset 0 1px 2px rgba(0,0,0,0.4)', transition: 'all 0.3s ease' }} />
          </Box>

          {/* 턴테이블: 판 + LP + 바늘 (왼쪽), 바늘 축은 오른쪽 검은 띠 위 */}
          <Box ref={deckRef} sx={{ position: 'absolute', left: DECK_LEFT, top: '50%', width: DECK_WIDTH, aspectRatio: '1', transform: 'translateY(-50%)' }}>
            {/* 음악 소리에 맞춰 판 아래에서 번지는 노란 빛 (반투명 LP 턴테이블처럼) */}
            <Box aria-hidden="true" sx={{ position: 'absolute', inset: '2%', borderRadius: '50%', boxShadow: '0 0 calc(12px + var(--level) * 80px) calc(var(--level) * 18px) rgba(255, 205, 90, calc(0.1 + var(--level) * 0.6))', transition: 'box-shadow 0.15s linear' }} />
            {/* 판(플래터): 검정 + 은색 테두리 */}
            <Box sx={{ position: 'relative', width: '100%', height: '100%', borderRadius: '50%', bgcolor: '#141211', p: '2.5%', boxShadow: '0 12px 26px rgba(0, 0, 0, 0.45), inset 0 0 0 2px #BDB8AF, inset 0 0 0 4px #2A2624' }}>
              {/* LP: 스크롤하면 돎 (회전은 위 효과에서 직접 transform) */}
              <Box ref={discRef} aria-hidden="true" sx={{ position: 'relative', width: '100%', height: '100%', borderRadius: '50%', background: VINYL, willChange: 'transform' }}>
                {/* 빨간 라벨 + 인쇄된 글줄 (돌아가는 게 보이도록) */}
                <Box sx={{ position: 'absolute', left: '50%', top: '50%', width: '34%', aspectRatio: '1', transform: 'translate(-50%, -50%)', borderRadius: '50%', background: 'radial-gradient(circle, #5E1419 0 58%, #7A2A30 59% 62%, #4D0E12 63%)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.15)' }}>
                  <Box sx={{ position: 'absolute', left: '22%', right: '22%', top: '20%', height: '7%', borderRadius: 2, bgcolor: 'rgba(245, 239, 198, 0.85)' }} />
                  <Box sx={{ position: 'absolute', left: '30%', right: '30%', top: '31%', height: '4%', borderRadius: 2, bgcolor: 'rgba(245, 239, 198, 0.6)' }} />
                  <Box sx={{ position: 'absolute', left: '26%', right: '40%', bottom: '24%', height: '4%', borderRadius: 2, bgcolor: 'rgba(245, 239, 198, 0.5)' }} />
                  <Box sx={{ position: 'absolute', right: '18%', top: '46%', width: '9%', aspectRatio: '1', borderRadius: '50%', bgcolor: 'rgba(245, 239, 198, 0.7)' }} />
                </Box>
              </Box>
              {/* LP 빛 반사: 돌지 않음 → 진짜 LP 가 도는 느낌 */}
              <Box aria-hidden="true" sx={{ position: 'absolute', inset: '2.5%', borderRadius: '50%', background: 'conic-gradient(from 35deg, rgba(255,255,255,0) 0deg, rgba(255,255,255,0.16) 22deg, rgba(255,255,255,0) 48deg, rgba(255,255,255,0) 180deg, rgba(255,255,255,0.12) 202deg, rgba(255,255,255,0) 228deg)', pointerEvents: 'none' }} />
              {/* 가운데 축 */}
              <Box sx={{ position: 'absolute', left: '50%', top: '50%', width: '3.5%', aspectRatio: '1', transform: 'translate(-50%, -50%)', borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #FFFFFF, #9C9890)', boxShadow: '0 0 0 1.5px #231815' }} />
            </Box>

            {/* 바늘(톤암): 끌어서 LP 위에 올리면 재생, 밖으로 빼면 멈춤. 그냥 누르면 올리기 · 내리기, 키보드는 ← → */}
            <Box
              component="button"
              type="button"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onClick={handleClick}
              onKeyDown={handleKeyDown}
              aria-label={isPlaying ? '바늘: 재생 중 (끌어서 LP 밖으로 빼면 멈춤)' : '바늘: 멈춤 (끌어서 LP 위에 올리면 재생)'}
              aria-pressed={isPlaying}
              sx={{
                position: 'absolute',
                top: '-2%',
                left: ARM_LEFT,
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
                filter: 'drop-shadow(3px 6px 5px rgba(0, 0, 0, 0.35))',
                '&:focus-visible': { outline: '2px solid var(--color-text-primary)', outlineOffset: 2, borderRadius: 2 },
                '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
              }}
            >
              {/* 축 받침: 은색 원 + 검은 고리, 위쪽 무게추 */}
              <Box sx={{ position: 'absolute', left: '50%', top: '-9%', width: '44%', height: '11%', transform: 'translateX(-50%)', borderRadius: '4px', background: 'linear-gradient(90deg, #3A3533, #6B6460 50%, #3A3533)' }} />
              <Box sx={{ position: 'absolute', left: '50%', top: 0, width: '100%', aspectRatio: '1', transform: 'translateX(-50%)', borderRadius: '50%', background: 'radial-gradient(circle at 38% 35%, #FFFFFF, #CFCAC2 45%, #8F8A82 100%)', boxShadow: 'inset 0 0 0 3px #2A2624' }} />
              {/* 은색 막대 */}
              <Box sx={{ position: 'absolute', left: '50%', top: '7%', bottom: '11%', width: '10%', transform: 'translateX(-50%)', borderRadius: 999, background: 'linear-gradient(90deg, #8F8A82, #F2F0EC 45%, #A9A49C)' }} />
              {/* 헤드셸: 검정 + 은색 손잡이 */}
              <Box sx={{ position: 'absolute', left: '50%', bottom: 0, width: '50%', height: '15%', transform: 'translateX(-50%) rotate(-10deg)', borderRadius: '3px', background: 'linear-gradient(90deg, #121010, #2E2927)' }}>
                <Box sx={{ position: 'absolute', right: '-42%', top: '20%', width: '45%', height: '14%', borderRadius: 2, bgcolor: '#D8D4CC' }} />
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
