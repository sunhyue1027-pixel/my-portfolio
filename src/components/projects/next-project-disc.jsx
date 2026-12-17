import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import Box from '@mui/material/Box'

import { SILVER_CD } from '../disc/disc-gradients'
import { DISPLAY_FONT } from '../../theme/theme'

/** 페이지 맨 아래에서 이만큼(px) 더 스크롤하면 다음 프로젝트로 (휠 · 손가락 밀기를 모음) */
const GO_DISTANCE = 900
/** 끝까지 모았을 때 CD 크기 (1 → 1.12배, 조금만 확대) */
const MAX_GROW = 0.12
/** 화면에 보이는 진행도가 실제 진행도를 따라가는 비율 (부드럽게) */
const EASE = 0.12
/** 손을 떼고 이만큼(ms) 지나면 진행도가 천천히 0 으로 돌아감 */
const IDLE_MS = 1200
const IDLE_DECAY = 0.015
/** CD 회전 (한 프레임당 도): 가만히 있을 때 / 진행도 1 일 때 더해지는 속도 */
const IDLE_SPIN = 0.35
const GROW_SPIN = 6
/** 한 번의 스크롤로 CD 화면까지 내려가는 시간 + 도착 뒤 남은 휠 신호를 무시하는 시간(ms) */
const SNAP_MS = 900
/** 넘어갈 때 CD 가 커지며 화면이 흐려지는 시간 */
const LEAVE_MS = 520

const HOLE_MASK = 'radial-gradient(circle, transparent 0 7%, #000 7.3%)'

/** 페이지 맨 아래에 닿았는지 */
const isAtBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2

/**
 * 프로젝트 페이지 맨 아래: 다음 프로젝트 CD
 * - 다음 프로젝트 이름 아래 CD 가 화면 아래에 반만 보이며 천천히 돎 (둘레 글씨 'NEXT PROJECT · 이름')
 * - 그림 · 설명을 지나 CD 가 가까워지면 스크롤 한 번에 CD 화면(페이지 맨 아래)까지 부드럽게 내려감
 * - 페이지 맨 아래에 닿으면 화면은 더 올라가지 않고, 계속 스크롤(휠 · 밀기)하면 CD 만 조금씩 커지며 빨리 돌다가
 *   다 모이면 CD 가 살짝 더 커지며 화면이 흐려지고 다음 프로젝트로 넘어감. 위로 스크롤하면 되돌아감
 * - CD 를 눌러도 바로 넘어감
 *
 * @param {object} project - 다음 프로젝트
 */
function NextProjectDisc({ project }) {
  const navigate = useNavigate()
  const stageRef = useRef(null)
  const discRef = useRef(null)
  const goRef = useRef(null) // CD 를 눌렀을 때 바로 넘어가기
  const to = `/projects/${project.id}`

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let timer = 0
    let progress = 0 // 모은 진행도 (0 ~ 1)
    let shown = 0 // 화면에 보이는 진행도 (부드럽게 따라감)
    let angle = 0
    let lastInputAt = 0
    let isGoing = false
    let touchY = null
    let snapUntil = 0 // 이때(ms)까지는 CD 로 내려가는 중 (다른 스크롤 입력은 무시)
    let hasSnappedThisTouch = false

    /** 다음 프로젝트 CD 가 곧 보일 만큼 가까이 왔는지 (CD 화면 위쪽이 화면 높이의 1.3배 안) */
    const isNearDisc = () => stage.getBoundingClientRect().top < window.innerHeight * 1.3
    /** 한 번의 스크롤로 CD 화면(페이지 맨 아래)까지 부드럽게 내려감 */
    const snapToDisc = () => {
      snapUntil = performance.now() + SNAP_MS
      window.scrollTo({ top: document.documentElement.scrollHeight - window.innerHeight, behavior: reducedMotion.matches ? 'instant' : 'smooth' })
    }
    /** 아래로 스크롤했는데 CD 가 가까우면 CD 까지 한 번에. 처리했으면 true */
    const trySnap = (delta) => {
      if (performance.now() < snapUntil) return true // 내려가는 중 · 막 도착한 뒤 남은 휠 신호는 무시 (바로 커지지 않게)
      if (delta > 0 && !isAtBottom() && isNearDisc()) {
        snapToDisc()
        return true
      }
      return false
    }

    const go = () => {
      if (isGoing) return
      isGoing = true
      progress = 1
      stage.setAttribute('data-going', '')
      timer = setTimeout(() => navigate(to), reducedMotion.matches ? 0 : LEAVE_MS)
    }

    /** 맨 아래에서 더 스크롤한 만큼 진행도에 더함 (위로 스크롤하면 뺌). 화면을 대신 움직였으면 true */
    const push = (delta) => {
      if (isGoing) return true
      if (delta > 0 && !isAtBottom()) return false
      if (delta < 0 && progress <= 0) return false // 진행도가 없으면 평소처럼 위로 스크롤
      progress = Math.min(Math.max(progress + delta / GO_DISTANCE, 0), 1)
      lastInputAt = performance.now()
      if (progress >= 1) go()
      return true
    }

    const tick = (now) => {
      frame = requestAnimationFrame(tick)
      if (!isGoing && progress > 0 && now - lastInputAt > IDLE_MS) progress = Math.max(progress - IDLE_DECAY, 0)
      shown += (progress - shown) * EASE
      stage.style.setProperty('--p', shown.toFixed(4))
      if (reducedMotion.matches) return
      angle = (angle + IDLE_SPIN + shown * GROW_SPIN + (isGoing ? 10 : 0)) % 360
      if (discRef.current) discRef.current.style.transform = `rotate(${angle.toFixed(2)}deg)`
    }

    const onWheel = (event) => {
      if (trySnap(event.deltaY) || push(event.deltaY)) event.preventDefault()
    }
    const onTouchStart = (event) => {
      touchY = event.touches[0].clientY
      hasSnappedThisTouch = false
    }
    const onTouchMove = (event) => {
      if (touchY === null) return
      const y = event.touches[0].clientY
      const delta = (touchY - y) * 1.6 // 손가락 위로 밀기 = 아래로 스크롤
      touchY = y
      // 한 번 밀면 CD 까지 (그 손가락 움직임은 CD 를 키우는 데 쓰지 않음)
      if (hasSnappedThisTouch || trySnap(delta)) {
        hasSnappedThisTouch = true
        if (event.cancelable) event.preventDefault()
        return
      }
      if (push(delta) && event.cancelable) event.preventDefault()
    }
    const onTouchEnd = () => {
      touchY = null
    }

    frame = requestAnimationFrame(tick)
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    goRef.current = go
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [navigate, to])

  const ringText = `NEXT PROJECT · ${project.title} · NEXT PROJECT · ${project.title} · `

  return (
    // 화면 하나(상단 메뉴 아래) 높이 = 페이지 맨 끝. 더 스크롤할 길이는 없음
    <Box component="section" aria-label="다음 프로젝트" sx={{ position: 'relative', height: { xs: 'calc(100svh - 44px)', sm: 'calc(100svh - 48px)' } }}>
      <Box
        ref={stageRef}
        sx={{
          '--p': 0,
          height: '100%',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          '--next-disc': { xs: 'min(120vw, 90svh)', sm: 'min(84vw, 820px, 100svh)' },
          transition: `opacity ${LEAVE_MS}ms ease`,
          '&[data-going]': { opacity: 0 },
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        }}
      >
        {/* 위: 다음 프로젝트 이름 */}
        <Box component="h2" sx={{ position: 'relative', zIndex: 2, m: 0, px: 2, textAlign: 'center', fontFamily: DISPLAY_FONT, fontSize: 'clamp(2rem, 6vw, 4.6rem)', lineHeight: 1.05, letterSpacing: '-0.03em', color: 'var(--color-text-primary)', wordBreak: 'keep-all' }}>
          {project.title}
        </Box>

        {/* 이름 바로 아래 CD, 화면 아래에 반만 보임. 맨 아래에서 더 스크롤하면 제자리에서 조금 커지며 돌다가 다음 프로젝트로 (누르면 바로) */}
        <Box
          component="button"
          type="button"
          onClick={() => goRef.current?.()}
          aria-label={`다음 프로젝트 ${project.title} 보기`}
          sx={{
            position: 'relative',
            flexShrink: 0,
            mt: { xs: 4, sm: 6 }, // 커져도 이름에 닿지 않게
            mb: 'calc(var(--next-disc) * -0.5)', // 아래 절반은 화면 밖 → 반만 보임
            width: 'var(--next-disc)',
            aspectRatio: '1',
            p: 0,
            border: 0,
            borderRadius: '50%',
            background: 'none',
            cursor: 'pointer',
            transform: `scale(calc(1 + var(--p) * ${MAX_GROW}))`, // 매 프레임 부드럽게 바뀌므로 transition 없음
            '[data-going] > &': { transform: `scale(${1 + MAX_GROW + 0.06})`, transition: `transform ${LEAVE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)` },
            '&:focus-visible': { outline: '2px solid var(--color-text-primary)', outlineOffset: 6 },
          }}
        >
          {/* 도는 판: 색 + 홈 + 둘레 글씨 */}
          <Box ref={discRef} aria-hidden="true" sx={{ position: 'absolute', inset: 0, borderRadius: '50%', background: SILVER_CD /* 모든 CD 은빛으로 통일 */, WebkitMask: HOLE_MASK, mask: HOLE_MASK, boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)', willChange: 'transform' }}>
            <Box sx={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'repeating-radial-gradient(circle, rgba(255,255,255,0) 0 4px, rgba(255,255,255,0.06) 4px 5px)' }} />
            <Box component="svg" viewBox="0 0 200 200" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              <defs>
                <path id={`next-ring-${project.id}`} d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
              </defs>
              <text style={{ fontFamily: DISPLAY_FONT, fontSize: 7.2, letterSpacing: 1.6, fill: 'rgba(35, 24, 21, 0.72)' /* 은빛 CD 위 진한 글씨 */ }}>
                <textPath href={`#next-ring-${project.id}`}>{ringText.toUpperCase()}</textPath>
              </text>
            </Box>
          </Box>
          {/* 빛 반사 (돌지 않음 → 진짜 CD 가 도는 느낌) */}
          <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, borderRadius: '50%', WebkitMask: HOLE_MASK, mask: HOLE_MASK, background: 'conic-gradient(from 20deg, rgba(255,255,255,0) 0deg, rgba(255,255,255,0.3) 30deg, rgba(255,255,255,0) 70deg, rgba(255,255,255,0) 180deg, rgba(255,255,255,0.22) 215deg, rgba(255,255,255,0) 255deg)', pointerEvents: 'none' }} />
          {/* 가운데 은색 고리 */}
          <Box aria-hidden="true" sx={{ position: 'absolute', left: '50%', top: '50%', width: '24%', aspectRatio: '1', transform: 'translate(-50%, -50%)', borderRadius: '50%', background: 'radial-gradient(circle closest-side, transparent 0 58%, rgba(236, 239, 245, 0.96) 60% 86%, rgba(190, 196, 208, 0.96) 87% 100%)', pointerEvents: 'none' }} />
        </Box>
      </Box>
    </Box>
  )
}

export default NextProjectDisc
