import { useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import useMediaQuery from '@mui/material/useMediaQuery'

import { useAboutDiscItems } from '../about/about-carousel'
import CdDisc from '../disc/cd-disc'
import { CENTER_X, CENTER_Y, DISC_SIZE } from '../disc/disc-carousel'
import { usePortfolio } from '../../hooks/use-portfolio'
import { discSpread, discTransform, discZIndex } from '../../hooks/use-sticky-carousel'
import { DISPLAY_FONT } from '../../theme/theme'

/** 인트로 안에서 스크롤하는 길이(vh): 이만큼 스크롤하며 LP 를 돌리고, 뒷부분에서 LP 가 넘어가며 다음 화면(CD)으로 */
const INTRO_SCROLL_VH = 100
/** 인트로 스크롤 중 이 지점(0 ~ 1)부터 LP 가 넘어가기 시작 (스크롤하면 바로 다음 CD 가 보이도록 일찍) */
const LEAVE_FROM = 0.15
/** 넘어갈 때 함께 들어오는 CD 섹션의 앞 CD 수 (가운데 · 오른쪽 위) */
const INCOMING_COUNT = 2
/** LP 가 넘어가는 길: CD 섹션의 '지나간 CD' 처럼 왼쪽 아래 대각선으로 (vw · vh) */
const LEAVE_X_VW = -48
const LEAVE_Y_VH = 62

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/** 바늘(톤암) 각도: 아래쪽 = 0°, 왼쪽(LP 안쪽)으로 갈수록 + */
/** 쉬는 자리: LP 밖. 오른쪽 안내 네모와 겹치지 않게 세로 화면은 더 안쪽(왼쪽)으로 */
const ARM_REST_DEG = { landscape: 4, portrait: 12 }
const ARM_PLAY_DEG = 27.5 // 재생 자리: LP 바깥쪽 홈 위
const ARM_MAX_DEG = 44 // 끌어서 옮길 수 있는 가장 안쪽 (가운데 라벨에 닿기 전)
const PLAY_MIN_DEG = 22 // 이보다 크면 바늘 끝이 LP 위 = 재생
const KEY_STEP_DEG = 4 // 키보드 ← → 한 번에 움직이는 각도

/** LP 회전 (한 프레임당 도): 재생 중 기본 속도 / 스크롤 1px 당 더해지는 속도 / 줄어드는 비율 */
const BASE_SPIN = 1.4
const SCROLL_SPIN = 0.32
const SPIN_DECAY = 0.93
/** 소리 세기 1 이 되는 회전 속도 */
const LOUD_SPIN = 16

/** 떠오르는 음표 */
const NOTES = ['♪', '♫', '♬', '♩']

/** LP 라벨 둘레 글씨: 바깥 줄 (LP 와 같이 돎) · 안쪽 줄 (반대로 돎) */
const LABEL_TEXT = 'SEOEUN · UI/UX DESIGNER · PORTFOLIO · '
const LABEL_INNER_TEXT = 'WEB DESIGN · WEB DESIGN · WEB DESIGN · '

/**
 * 장면 배치 (참고 핀: 위에서 가까이 찍은 버건디 LP 턴테이블)
 * 장면 상자는 화면을 꽉 덮고(cover) 오른쪽에 맞춰 잘림 → LP 는 왼쪽 · 위 · 아래로 화면 밖까지 나감
 * - 가로 화면 16:10, 세로 화면 9:16 (참고 사진과 같은 구도)
 * - x · LP 지름 = 장면 너비 %, y · 바늘 길이 = 장면 높이 %
 */
const SCENE_LANDSCAPE = {
  '--ratio': 1.6,
  '--disc-x': '33%',
  '--disc-y': '50%',
  '--disc-d': '93.75%',
  '--pivot-x': '89%',
  '--pivot-y': '14%',
  '--arm-len': '87.3%',
  '--base-d': '24%', // 톤암 받침 지름 (장면 높이 %)
  '--lever-x': '95.5%',
  '--lever-y': '74%',
}
const SCENE_PORTRAIT = {
  '--ratio': 0.5625,
  '--disc-x': '-2%',
  '--disc-y': '44%',
  '--disc-d': '162%',
  '--pivot-x': '88%',
  '--pivot-y': '14%',
  '--arm-len': '73.4%',
  '--base-d': '17%',
  '--lever-x': '87%',
  '--lever-y': '64%',
}

/** 은빛 턴테이블 몸체 (참고 사진의 밝은 은색 · 흰 판) */
const PLINTH = [
  'radial-gradient(ellipse at 85% 10%, rgba(255,255,255,0.9), rgba(255,255,255,0) 45%)',
  'linear-gradient(160deg, #F4F3F1 0%, #E4E2DF 45%, #D2D0CC 100%)',
].join(', ')

/** 버건디 LP: 라벨 둘레 어두운 띠 + 곡 사이 빈 홈 + 가는 홈 + 바깥 가장자리 */
const VINYL = [
  'radial-gradient(circle closest-side, rgba(0,0,0,0) 0 98.6%, #2A070B 99% 100%)',
  'radial-gradient(circle closest-side, rgba(0,0,0,0) 0 34%, rgba(20,2,5,0.5) 34.5% 44%, rgba(0,0,0,0) 44.6%)',
  [
    'radial-gradient(circle closest-side',
    'rgba(0,0,0,0) 0 54%, rgba(255,225,230,0.1) 54.3%, rgba(0,0,0,0) 54.8%',
    'rgba(0,0,0,0) 66%, rgba(255,225,230,0.1) 66.3%, rgba(0,0,0,0) 66.8%',
    'rgba(0,0,0,0) 79%, rgba(255,225,230,0.1) 79.3%, rgba(0,0,0,0) 79.8%',
    'rgba(0,0,0,0) 91%, rgba(255,225,230,0.12) 91.3%, rgba(0,0,0,0) 91.8%)',
  ].join(', '),
  'repeating-radial-gradient(circle, rgba(0,0,0,0.07) 0 1px, rgba(255,220,225,0.03) 1px 3px)',
  'radial-gradient(circle closest-side, #561319 0%, #4D0E12 55%, #460C10 100%)', // 사이트 배경 버건디(#4D0E12)와 같은 색
].join(', ')

/** 화면에는 안 보이고 화면 낭독기만 읽는 글씨 */
const SR_ONLY_SX = { position: 'absolute', width: '1px', height: '1px', p: 0, m: '-1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }

/** 가운데 놓고 지름만 정하는 동그라미 (left · top = 중심) */
const centered = (x, y, d) => ({ position: 'absolute', left: x, top: y, width: d, aspectRatio: '1', transform: 'translate(-50%, -50%)', borderRadius: '50%' })

/**
 * 홈 첫 화면 = 화면을 꽉 채운 턴테이블 클로즈업 (참고: Pinterest 핀 797277940332343844)
 * - 위에서 가까이 본 은빛 턴테이블: 버건디 LP 가 화면 왼쪽 밖까지 크게, 오른쪽 위 톤암 축에서 은색 바늘이 사선으로 내려옴
 * - 마우스 휠 · 손가락으로 스크롤하면 LP 가 돌고 (위로 올리면 거꾸로) 음표가 떠오름. 스크롤을 멈추면 천천히 잦아듦
 * - 처음 스크롤하면 바늘이 LP 위로 내려옴. 바늘을 끌어 LP 밖으로 빼면 소리(음표)는 멈추고 LP 만 돎
 * - 스크롤하면 곧 LP 가 빨리 돌며 CD 섹션의 지나간 CD 처럼 왼쪽 아래 대각선으로 내려가고, 배경이 버건디로 바뀌며
 *   CD 섹션의 첫 CD 가 오른쪽 위에서 가운데로 넘어옴 → 다 넘어가면 아래 깔린 CD 섹션이 같은 화면 그대로 이어받음
 * - 라벨 글씨 두 줄: 바깥 'SEOEUN · UI/UX DESIGNER · PORTFOLIO' 는 LP 와 같이, 안쪽 'WEB DESIGN' 은 반대로 돎
 * - (usePageSnap, data-page="free")
 */
function HeroPlayer() {
  const { basicInfo } = usePortfolio().aboutMeData
  const isPortrait = useMediaQuery('(orientation: portrait)', { noSsr: true })
  const restDeg = isPortrait ? ARM_REST_DEG.portrait : ARM_REST_DEG.landscape
  const [angle, setAngle] = useState(restDeg)
  const [isDragging, setIsDragging] = useState(false)
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const pivotRef = useRef(null) // 바늘 축 (각도 계산용)
  const discRef = useRef(null)
  const discGroupRef = useRef(null) // 판 테두리 + LP 묶음 (넘어갈 때 함께 날아감)
  const innerRingRef = useRef(null) // 라벨 안쪽 글씨 줄 (반대로 돎)
  const notesRef = useRef(null)
  const incomingRefs = useRef([]) // 넘어갈 때 오른쪽 위에서 들어오는 CD 섹션의 첫 CD 들
  const incomingItems = useAboutDiscItems().slice(0, INCOMING_COUNT)
  const dragRef = useRef({ pointerId: null, startX: 0, startY: 0, hasMoved: false, wasDrag: false, isTouched: false })

  // 바늘 끝이 LP 위에 있으면 재생 (소리 표시)
  const isPlaying = angle >= PLAY_MIN_DEG
  const isPlayingRef = useRef(isPlaying)
  useEffect(() => {
    isPlayingRef.current = isPlaying
  }, [isPlaying])

  // 화면을 돌려 가로 ↔ 세로가 바뀌면, 쉬고 있던 바늘은 그 화면의 쉬는 자리로
  useEffect(() => {
    setAngle((prev) => (prev < PLAY_MIN_DEG ? restDeg : prev))
  }, [restDeg])

  // 스크롤 → LP 회전 · 소리 세기 (React 를 다시 그리지 않고 한 프레임씩 직접 바꿈)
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

      // 넘어가기: LP 가 빨리 돌며 CD 섹션의 '지나간 CD' 처럼 왼쪽 아래 대각선으로 내려가고, 은빛 몸체는 버건디 배경으로 바뀜
      // 동시에 CD 섹션의 첫 CD 가 오른쪽 위에서 가운데로 넘어옴 (CD 섹션과 같은 자리 · 같은 식) → 끝나면 CD 섹션이 그대로 이어받음
      const distance = section.offsetHeight - window.innerHeight
      const progress = distance > 0 ? Math.min(Math.max(-rect.top / distance, 0), 1) : 0
      const leave = easeInOutCubic(Math.min(Math.max((progress - LEAVE_FROM) / (1 - LEAVE_FROM), 0), 1))
      const stage = stageRef.current
      if (stage) {
        stage.style.setProperty('--leave', leave.toFixed(4))
        // 다 넘어가면 아래에 깔린 CD 섹션(같은 화면)이 보이도록 무대를 숨김
        stage.style.visibility = progress >= 0.999 ? 'hidden' : 'visible'
      }
      if (discGroupRef.current) {
        discGroupRef.current.style.transform = leave > 0 ? `translate(${(leave * LEAVE_X_VW).toFixed(2)}vw, ${(leave * LEAVE_Y_VH).toFixed(2)}vh) rotate(${(-leave * 30).toFixed(2)}deg) scale(${(1 - leave * 0.45).toFixed(4)})` : ''
      }
      incomingRefs.current.forEach((card, i) => {
        if (!card) return
        const offset = i + 1 - leave // 첫 CD: 오른쪽 위(1) → 가운데(0)
        card.style.transform = discTransform(offset, discSpread(card.offsetWidth))
        card.style.zIndex = discZIndex(offset)
        card.style.opacity = leave > 0 ? '1' : '0' // 흐릿하게 겹치지 않고, 넘어가기 시작하면 화면 밖 오른쪽 위에서 또렷하게 들어옴
      })

      if (reducedMotion.matches) return
      spin *= SPIN_DECAY
      const playing = isPlayingRef.current
      discAngle = (discAngle + spin + (playing ? BASE_SPIN : 0) + leave * 9) % 360
      if (discRef.current) discRef.current.style.transform = `rotate(${discAngle.toFixed(2)}deg)`
      // 안쪽 글씨 줄: LP 와 반대로 (LP 회전을 되돌리고 같은 만큼 거꾸로)
      if (innerRingRef.current) innerRingRef.current.style.transform = `rotate(${(-2 * discAngle).toFixed(2)}deg)`
      // 소리 세기: 스크롤로 빨리 돌수록 큼, 바늘이 올라가 있으면 잔잔하게 계속
      const level = playing ? Math.min(0.22 + Math.abs(spin) / LOUD_SPIN, 1) : 0
      stageRef.current?.style.setProperty('--level', level.toFixed(3))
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
        stageRef.current?.setAttribute('data-started', '') // 안내 글씨를 옅게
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
    const rect = pivotRef.current.getBoundingClientRect()
    const pivotX = rect.left + rect.width / 2
    const pivotY = rect.top + rect.height / 2
    const degrees = (Math.atan2(-(clientX - pivotX), clientY - pivotY) * 180) / Math.PI
    return Math.min(Math.max(degrees, restDeg), ARM_MAX_DEG)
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

  /** 그냥 누르기(또는 키보드 Enter · Space): 올려져 있으면 쉬는 자리로, 아니면 LP 위로 */
  const handleClick = () => {
    dragRef.current.isTouched = true
    if (dragRef.current.wasDrag) {
      dragRef.current.wasDrag = false
      return
    }
    setAngle((prev) => (prev >= PLAY_MIN_DEG ? restDeg : ARM_PLAY_DEG))
  }

  /** 키보드: ← → 로 바늘을 조금씩 옮김 */
  const handleKeyDown = (event) => {
    const step = event.key === 'ArrowLeft' ? KEY_STEP_DEG : event.key === 'ArrowRight' ? -KEY_STEP_DEG : 0
    if (!step) return
    event.preventDefault()
    dragRef.current.isTouched = true
    setAngle((prev) => Math.min(Math.max(prev + step, restDeg), ARM_MAX_DEG))
  }

  return (
    // 아래 CD 섹션이 인트로 끝 화면 밑에 겹쳐 깔리도록(marginBottom -100svh): LP 가 다 넘어간 순간 CD 섹션이 같은 화면으로 이어받음
    <Box
      ref={sectionRef}
      component="section"
      id="hero"
      data-page="free"
      aria-labelledby="hero-title"
      sx={{ position: 'relative', zIndex: 2, height: `calc(100svh + ${INTRO_SCROLL_VH}vh)`, mb: '-100svh', pointerEvents: 'none' }}
    >
      <Box component="h1" id="hero-title" sx={SR_ONLY_SX}>
        {basicInfo.name} · {basicInfo.englishName} 웹디자이너 포트폴리오
      </Box>

      {/* 화면에 고정되는 무대: 은빛 턴테이블이 화면을 꽉 채움 */}
      <Box
        ref={stageRef}
        sx={{
          '--level': 0,
          '--leave': 0,
          position: 'sticky',
          top: 0,
          height: '100svh',
          overflow: 'hidden',
          pointerEvents: 'auto',
          background: PLINTH,
          // 넘어갈 때 LP 말고 나머지(바늘 · 받침 · 안내 네모 · 음표)는 먼저 사라짐
          '& [data-fade-on-leave]': { opacity: 'calc(1 - var(--leave) * 2.2)' },
        }}
      >
        {/* 넘어갈 때 LP 자리에서 동그랗게 퍼지는 버건디 (다음 화면 배경색, 색이 섞여 탁해지지 않게 흐리기 대신 원으로) */}
        <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, zIndex: 1, bgcolor: 'var(--color-bg-primary)', clipPath: 'circle(calc(var(--leave) * 160%) at 30% 50%)', pointerEvents: 'none' }} />
        {/* 장면 상자: 화면을 덮는 크기(cover), 오른쪽 기준 · 넘치는 높이는 위 30% 아래 70% 로 잘림 (톤암 축이 안 잘리게) */}
        <Box
          sx={{
            ...SCENE_LANDSCAPE,
            '@media (orientation: portrait)': SCENE_PORTRAIT,
            '--scene-w': 'max(100vw, 100svh * var(--ratio))',
            position: 'absolute',
            zIndex: 2, // 버건디 번짐 위
            right: 0,
            top: 'calc((100svh - var(--scene-w) / var(--ratio)) * 0.3)',
            width: 'var(--scene-w)',
            aspectRatio: 'var(--ratio)',
          }}
        >
          {/* 판 테두리 + LP 묶음: 넘어갈 때 함께 작아지며 왼쪽 위로 날아감 (transform 은 위 효과에서) */}
          <Box ref={discGroupRef} sx={{ position: 'absolute', inset: 0, transformOrigin: 'var(--disc-x) var(--disc-y)', willChange: 'transform', pointerEvents: 'none' }}>
          {/* 판(플래터) 은색 테두리: LP 보다 조금 크게 */}
          <Box
            aria-hidden="true"
            sx={{
              ...centered('var(--disc-x)', 'var(--disc-y)', 'calc(var(--disc-d) * 1.035)'),
              background: 'conic-gradient(from 20deg, #F4F3F0, #A9A6A1 18%, #EDEBE8 33%, #8E8B86 52%, #F7F6F4 68%, #A3A09B 84%, #F4F3F0)',
              boxShadow: '0 0 0 1px rgba(0,0,0,0.18), 0 18px 50px rgba(0,0,0,0.28), inset 0 0 0 2px rgba(255,255,255,0.7)',
            }}
          />

          {/* 버건디 LP: 스크롤하면 돎 (회전은 위 효과에서 직접 transform) */}
          <Box aria-hidden="true" sx={centered('var(--disc-x)', 'var(--disc-y)', 'var(--disc-d)')}>
            <Box ref={discRef} sx={{ position: 'absolute', inset: 0, borderRadius: '50%', background: VINYL, willChange: 'transform' }}>
              {/* 흰 라벨 + 둘레 글씨 (돌아가는 게 보이도록) */}
              <Box sx={{ ...centered('50%', '50%', '34%'), background: 'radial-gradient(circle, #FBFAF8 0%, #F1EEEA 70%, #E4E0DA 100%)', boxShadow: 'inset 0 0 0 1px rgba(77,14,18,0.15)' }}>
                <Box component="svg" viewBox="0 0 100 100" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                  <defs>
                    <path id="hero-label-path" d="M 50 50 m -37 0 a 37 37 0 1 1 74 0 a 37 37 0 1 1 -74 0" />
                  </defs>
                  <text fill="#4D0E12" fontSize="5" style={{ fontFamily: DISPLAY_FONT }}>
                    {/* 둘레(2π × 37 ≈ 232) 한 바퀴에 꼭 맞게 글자 간격을 늘림 */}
                    <textPath href="#hero-label-path" textLength="230" lengthAdjust="spacing">
                      {LABEL_TEXT}
                    </textPath>
                  </text>
                </Box>
                {/* 안쪽 줄 'WEB DESIGN': LP 와 반대로 돎 (회전은 위 효과에서) */}
                <Box ref={innerRingRef} component="svg" viewBox="0 0 100 100" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', willChange: 'transform' }}>
                  <defs>
                    <path id="hero-label-inner-path" d="M 50 50 m -27 0 a 27 27 0 1 1 54 0 a 27 27 0 1 1 -54 0" />
                  </defs>
                  <text fill="#4D0E12" fillOpacity="0.7" fontSize="4.2" style={{ fontFamily: DISPLAY_FONT }}>
                    {/* 둘레(2π × 27 ≈ 170) 한 바퀴에 꼭 맞게 */}
                    <textPath href="#hero-label-inner-path" textLength="168" lengthAdjust="spacing">
                      {LABEL_INNER_TEXT}
                    </textPath>
                  </text>
                </Box>
              </Box>
            </Box>
            {/* LP 빛 반사: 돌지 않음 → 진짜 LP 가 도는 느낌 */}
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                pointerEvents: 'none',
                background: 'conic-gradient(from 30deg, rgba(255,235,240,0) 0deg, rgba(255,235,240,0.13) 24deg, rgba(255,235,240,0) 52deg, rgba(255,235,240,0) 180deg, rgba(255,235,240,0.09) 206deg, rgba(255,235,240,0) 234deg)',
                WebkitMaskImage: 'radial-gradient(circle closest-side, transparent 0 34%, #000 34.5%)',
                maskImage: 'radial-gradient(circle closest-side, transparent 0 34%, #000 34.5%)',
              }}
            />
            {/* 가운데 축 */}
            <Box sx={{ ...centered('50%', '50%', '1.6%'), background: 'radial-gradient(circle at 35% 35%, #FFFFFF, #8F8B85)', boxShadow: '0 1px 3px rgba(0,0,0,0.4)' }} />
          </Box>
          </Box>

          {/* 오른쪽 네모 (참고 사진의 큐 레버 상자) 안에: 스크롤하면 LP 가 돈다는 안내 */}
          <Box
            data-fade-on-leave
            aria-hidden="true"
            sx={{
              position: 'absolute',
              left: 'var(--lever-x)',
              top: 'var(--lever-y)',
              height: '15%',
              aspectRatio: '0.85',
              containerType: 'inline-size', // 안 글씨 · 아이콘이 네모 크기에 맞춰 커짐
              transform: 'translate(-50%, -50%)',
              borderRadius: '3px',
              background: 'linear-gradient(135deg, #8A8783, #55524F)',
              boxShadow: '0 4px 10px rgba(0,0,0,0.3), inset 0 0 0 1px rgba(255,255,255,0.25)',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                inset: '9%',
                borderRadius: '2px',
                background: 'linear-gradient(160deg, #F2F1EF, #C9C6C1)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.7em',
                fontSize: '9.5cqi', // 바깥 네모 너비의 9.5% (안의 아이콘 · 글씨는 em 으로 따라감)
                color: '#231815',
                '& > *': { transition: 'opacity 0.4s ease' },
                '[data-started] & > *': { opacity: 0.4 }, // 한 번 스크롤하면 옅게
              }}
            >
              {/* 마우스 휠 (마우스가 있는 화면) */}
              <Box sx={{ display: 'block', '@media (hover: none)': { display: 'none' }, position: 'relative', flexShrink: 0, width: '1.5em', height: '2.4em', border: '1.5px solid currentColor', borderRadius: '0.75em' }}>
                <Box sx={{ position: 'absolute', left: '50%', top: '18%', width: '2px', height: '22%', ml: '-1px', borderRadius: '1px', bgcolor: 'currentColor', animation: 'intro-hint-wheel 1.6s ease-in-out infinite', '@keyframes intro-hint-wheel': { '0%': { opacity: 0, transform: 'translateY(-2px)' }, '30%': { opacity: 1 }, '80%, 100%': { opacity: 0, transform: 'translateY(120%)' } }, '@media (prefers-reduced-motion: reduce)': { animation: 'none' } }} />
              </Box>
              {/* 손가락 화면: 위로 밀기 화살표 */}
              <Box sx={{ display: 'none', '@media (hover: none)': { display: 'block' }, fontSize: '1.7em', lineHeight: 1, color: '#231815' }}>↑</Box>
              <Box sx={{ fontFamily: DISPLAY_FONT, fontSize: '1em', lineHeight: 1.5, letterSpacing: '0.18em', textAlign: 'center', textTransform: 'uppercase', color: '#231815' }}>
                Scroll
                <br />
                to play
              </Box>
            </Box>
          </Box>

          {/* 톤암 받침: 구멍 뚫린 은색 원판 + 은색 축 (돌지 않음) */}
          <Box
            data-fade-on-leave
            aria-hidden="true"
            sx={{
              position: 'absolute',
              left: 'var(--pivot-x)',
              top: 'var(--pivot-y)',
              height: 'var(--base-d)',
              aspectRatio: '1',
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              background: [
                'radial-gradient(circle, #3C3936 0 0.9px, rgba(0,0,0,0) 1.3px) 0 0 / 5px 5px',
                'linear-gradient(150deg, #D8D6D2, #9C9994)',
              ].join(', '),
              boxShadow: '0 6px 18px rgba(0,0,0,0.3), inset 0 0 0 3px #CFCCC7, inset 0 0 0 4px #7D7A75',
            }}
          >
            <Box sx={{ ...centered('50%', '50%', '52%'), background: 'radial-gradient(circle at 40% 35%, #FFFFFF, #B9B6B1 50%, #6F6C67)', boxShadow: '0 3px 8px rgba(0,0,0,0.35), inset 0 0 0 2px #5A5753' }} />
          </Box>

          {/* 바늘 축 위치 표시 (보이지 않음, 각도 계산용) */}
          <Box ref={pivotRef} aria-hidden="true" sx={{ position: 'absolute', left: 'var(--pivot-x)', top: 'var(--pivot-y)', width: 0, height: 0 }} />

          {/* 떠오르는 음표 (LP 오른쪽 위로) */}
          <Box
            ref={notesRef}
            data-fade-on-leave
            aria-hidden="true"
            sx={{
              position: 'absolute',
              zIndex: 3,
              pointerEvents: 'none',
              left: 'calc(var(--disc-x) + var(--disc-d) * 0.12)',
              width: 'calc(var(--disc-d) * 0.3)',
              top: '30%',
              height: '30%',
              '& .intro-note': {
                position: 'absolute',
                bottom: 0,
                color: '#F5EFC6', // 버건디 LP 위 크림 음표
                lineHeight: 1,
                textShadow: '0 2px 6px rgba(0,0,0,0.35)',
                animation: 'intro-note-float 2.2s cubic-bezier(0.2, 0.6, 0.35, 1) forwards',
              },
              '@keyframes intro-note-float': {
                '0%': { opacity: 0, transform: 'translate(0, 20px) rotate(-10deg) scale(0.7)' },
                '15%': { opacity: 1 },
                '100%': { opacity: 0, transform: 'translate(var(--drift), -180px) rotate(14deg) scale(1.1)' },
              },
            }}
          />

          {/* 바늘(톤암): 끌어서 LP 위에 올리면 재생, 밖으로 빼면 멈춤. 그냥 누르면 올리기 · 내리기, 키보드는 ← → */}
          <Box
            component="button"
            type="button"
            data-fade-on-leave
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
              zIndex: 2,
              left: 'var(--pivot-x)',
              top: 'var(--pivot-y)',
              height: 'var(--arm-len)',
              aspectRatio: '0.1',
              p: 0,
              border: 0,
              background: 'none',
              cursor: isDragging ? 'grabbing' : 'grab',
              touchAction: 'none',
              transformOrigin: '50% 0',
              transform: `translateX(-50%) rotate(${angle}deg)`,
              transition: isDragging ? 'none' : 'transform 0.9s cubic-bezier(0.45, 0, 0.2, 1)',
              filter: 'drop-shadow(6px 10px 7px rgba(0, 0, 0, 0.35))',
              '&:focus-visible': { outline: '2px solid #4D0E12', outlineOffset: 2, borderRadius: 2 },
              '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
            }}
          >
            {/* 뒤쪽 무게추 (축 위로) */}
            <Box sx={{ position: 'absolute', left: '50%', top: '-15%', width: '62%', height: '13%', transform: 'translateX(-50%)', borderRadius: '5px', background: 'linear-gradient(90deg, #6F6B66, #E9E7E3 40%, #F7F6F4 50%, #8C8883)', boxShadow: 'inset 0 -3px 0 rgba(0,0,0,0.25)' }} />
            {/* 축 고리 */}
            <Box sx={{ ...centered('50%', '0', '64%'), background: 'radial-gradient(circle at 40% 35%, #F7F6F4, #8E8A85)', boxShadow: '0 2px 6px rgba(0,0,0,0.4), inset 0 0 0 2px #4A4744' }} />
            {/* 은색 막대 */}
            <Box sx={{ position: 'absolute', left: '50%', top: '2%', bottom: '13%', width: '16%', transform: 'translateX(-50%)', borderRadius: 999, background: 'linear-gradient(90deg, #5E5A56, #D9D7D3 30%, #FFFFFF 45%, #8F8B86 75%, #4E4B48)' }} />
            {/* 막대 마디 (검은 이음새) */}
            <Box sx={{ position: 'absolute', left: '50%', top: '9%', width: '26%', height: '3%', transform: 'translateX(-50%)', borderRadius: '2px', background: 'linear-gradient(90deg, #1E1C1B, #4A4644 50%, #1E1C1B)' }} />
            {/* 헤드셸: 검은 몸통 + 흰 판 + 나사, 막대 끝에서 살짝 꺾임 */}
            <Box sx={{ position: 'absolute', left: '50%', bottom: 0, width: '150%', height: '15%', transformOrigin: '50% 0', transform: 'translateX(-50%) rotate(-18deg)' }}>
              <Box sx={{ position: 'absolute', left: '15%', right: '15%', top: 0, bottom: 0, borderRadius: '3px', background: 'linear-gradient(90deg, #0F0E0E, #2D2A29 50%, #0F0E0E)' }} />
              <Box sx={{ position: 'absolute', left: '22%', right: '22%', top: '34%', height: '44%', borderRadius: '3px', background: 'linear-gradient(160deg, #FFFFFF, #CFCCC7)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.3)' }}>
                {['20%', '64%'].map((top) => (
                  <Box key={top} sx={{ position: 'absolute', left: '42%', top, width: '16%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #FFFFFF, #77736E)', boxShadow: '0 0 0 1px rgba(0,0,0,0.35)' }} />
                ))}
              </Box>
              {/* 손잡이 (옆으로 나온 가는 막대) */}
              <Box sx={{ position: 'absolute', left: '82%', top: '22%', width: '30%', height: '8%', borderRadius: 2, bgcolor: '#141212' }} />
            </Box>
          </Box>
        </Box>

        {/* 넘어갈 때 오른쪽 위에서 들어오는 CD 섹션의 첫 CD 들: CD 섹션 무대와 같은 크기 · 중심 · 배치 식 (그림만, 누를 수 없음) */}
        <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none', '--disc': DISC_SIZE, '--cx': CENTER_X, '--cy': CENTER_Y }}>
          {incomingItems.map((item, i) => (
            <Box
              key={item.key}
              ref={(element) => { incomingRefs.current[i] = element }}
              sx={{ position: 'absolute', top: 'var(--cy)', left: 'var(--cx)', width: 'var(--disc)', opacity: 0, transform: 'translate3d(-50%, -50%, 0)', willChange: 'transform, opacity' }}
            >
              <CdDisc background={item.art.background} image={item.art.image} isClear={item.art.isClear}>
                {item.art.content}
              </CdDisc>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  )
}

export default HeroPlayer
