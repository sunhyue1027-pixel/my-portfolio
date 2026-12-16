import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import Box from '@mui/material/Box'

import { DISC_GRADIENTS } from '../disc/disc-gradients'
import { DISPLAY_FONT } from '../../theme/theme'

/** 이 섹션 안에서 스크롤하는 길이(vh): 끝까지 내리면 다음 프로젝트로 넘어감 */
const SCROLL_VH = 90
/** 넘어가는 지점 (0 ~ 1) */
const GO_AT = 0.985
/** CD 회전 (한 프레임당 도): 가만히 있을 때 / 스크롤 1px 당 / 줄어드는 비율 */
const IDLE_SPIN = 0.35
const SCROLL_SPIN = 0.28
const SPIN_DECAY = 0.92

const HOLE_MASK = 'radial-gradient(circle, transparent 0 7%, #000 7.3%)'

/**
 * 프로젝트 페이지 맨 아래: 다음 프로젝트 CD
 * - CD 가 화면 아래에 반쯤 걸쳐 보이며 천천히 돎 (둘레 글씨 'NEXT PROJECT · 이름' 도 함께)
 * - 계속 스크롤하면 CD 가 더 빨리 돌며 위로 올라오고, 위 진행 막대가 차면 다음 프로젝트 페이지로 넘어감
 * - CD 를 눌러도 바로 넘어감
 *
 * @param {object} project - 다음 프로젝트
 * @param {number} index - 다음 프로젝트 순서 (0부터, CD 색 · 번호)
 * @param {number} total - 전체 프로젝트 수
 */
function NextProjectDisc({ project, index, total }) {
  const navigate = useNavigate()
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const discRef = useRef(null)
  const isGoingRef = useRef(false)
  const goRef = useRef(null) // CD 를 눌렀을 때 바로 넘어가기
  const to = `/projects/${project.id}`

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let lastY = window.scrollY
    let spin = 0
    let angle = 0
    let timer = 0

    const readProgress = () => {
      const distance = section.offsetHeight - window.innerHeight
      return distance > 0 ? Math.min(Math.max(-section.getBoundingClientRect().top / distance, 0), 1) : 0
    }
    const tick = () => {
      frame = requestAnimationFrame(tick)
      const rect = section.getBoundingClientRect()
      if (rect.top > window.innerHeight) return // 아직 화면 밖
      const progress = readProgress()
      stageRef.current?.style.setProperty('--p', progress.toFixed(4))
      if (reducedMotion.matches) return
      spin *= SPIN_DECAY
      angle = (angle + IDLE_SPIN + spin + (isGoingRef.current ? 14 : 0)) % 360
      if (discRef.current) discRef.current.style.transform = `rotate(${angle.toFixed(2)}deg)`
    }
    const go = () => {
      if (isGoingRef.current) return
      isGoingRef.current = true
      stageRef.current?.setAttribute('data-going', '')
      timer = setTimeout(() => navigate(to), reducedMotion.matches ? 0 : 450)
    }
    const onScroll = () => {
      const y = window.scrollY
      const delta = y - lastY
      lastY = y
      if (delta > 0) spin = Math.min(spin + delta * SCROLL_SPIN, 30)
      if (readProgress() >= GO_AT) go()
    }

    frame = requestAnimationFrame(tick)
    window.addEventListener('scroll', onScroll, { passive: true })
    // 맨 아래에 닿은 뒤에도 휠을 더 굴리면 (스크롤이 더 안 될 때) 넘어감
    const onWheel = (event) => {
      if (event.deltaY > 0 && readProgress() >= 0.9) go()
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    goRef.current = go
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', onWheel)
    }
  }, [navigate, to])

  const ringText = `NEXT PROJECT · ${project.title} · NEXT PROJECT · ${project.title} · `
  const counter = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`

  return (
    <Box ref={sectionRef} component="section" aria-label="다음 프로젝트" sx={{ position: 'relative', height: `calc(100svh + ${SCROLL_VH}vh)`, borderTop: '1.5px solid var(--color-text-primary)' }}>
      <Box ref={stageRef} sx={{ '--p': 0, position: 'sticky', top: 0, height: '100svh', overflow: 'hidden' }}>
        {/* 위: 다음 프로젝트 이름 + 진행 막대 */}
        <Box sx={{ position: 'relative', zIndex: 2, pt: { xs: 'calc(44px + 6svh)', sm: 'calc(48px + 8svh)' }, px: 2, textAlign: 'center', color: 'var(--color-text-primary)' }}>
          <Box sx={{ fontFamily: DISPLAY_FONT, fontSize: { xs: 11, sm: 12 }, fontWeight: 800, letterSpacing: '0.24em', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
            Next Project {counter}
          </Box>
          <Box component="h2" sx={{ m: 0, mt: 1.5, fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: 'clamp(2rem, 6vw, 4.6rem)', lineHeight: 1.05, letterSpacing: '-0.03em', color: 'var(--heading-pink-strong)', wordBreak: 'keep-all' }}>
            {project.title}
          </Box>
          {/* 진행 막대: 끝까지 차면 다음 프로젝트로 */}
          <Box aria-hidden="true" sx={{ mt: { xs: 2.5, sm: 3.5 }, mx: 'auto', width: 'min(220px, 50vw)', height: 3, borderRadius: 999, bgcolor: 'rgba(35, 24, 21, 0.15)', overflow: 'hidden' }}>
            <Box sx={{ height: '100%', bgcolor: 'var(--color-text-primary)', transform: 'scaleX(var(--p))', transformOrigin: '0 50%' }} />
          </Box>
          <Box sx={{ mt: 1.25, fontFamily: DISPLAY_FONT, fontSize: { xs: 11, sm: 12 }, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase' }}>
            Keep scrolling ↓
          </Box>
        </Box>

        {/* 아래: 반쯤 보이는 CD. 스크롤하면 돌며 올라옴 (누르면 바로 다음 프로젝트) */}
        <Box
          component="button"
          type="button"
          onClick={() => goRef.current?.()}
          aria-label={`다음 프로젝트 ${project.title} 보기`}
          sx={{
            position: 'absolute',
            left: '50%',
            bottom: 0,
            width: { xs: 'min(140vw, 88svh)', sm: 'min(92vw, 780px, 96svh)' }, // 휴대폰은 화면보다 크게 (양옆이 살짝 잘림)
            aspectRatio: '1',
            p: 0,
            border: 0,
            borderRadius: '50%',
            background: 'none',
            cursor: 'pointer',
            transform: 'translate3d(-50%, calc(50% - var(--p) * 22%), 0)',
            transition: 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
            '[data-going] > &': { transform: 'translate3d(-50%, 18%, 0) scale(1.06)' },
            '&:focus-visible': { outline: '2px solid var(--color-text-primary)', outlineOffset: 6 },
          }}
        >
          {/* 도는 판: 색 + 홈 + 둘레 글씨 */}
          <Box ref={discRef} aria-hidden="true" sx={{ position: 'absolute', inset: 0, borderRadius: '50%', background: DISC_GRADIENTS[index % DISC_GRADIENTS.length], WebkitMask: HOLE_MASK, mask: HOLE_MASK, boxShadow: '0 -20px 60px rgba(35, 24, 21, 0.25)', willChange: 'transform' }}>
            <Box sx={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'repeating-radial-gradient(circle, rgba(255,255,255,0) 0 4px, rgba(255,255,255,0.06) 4px 5px)' }} />
            <Box component="svg" viewBox="0 0 200 200" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              <defs>
                <path id={`next-ring-${project.id}`} d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
              </defs>
              <text style={{ fontFamily: DISPLAY_FONT, fontSize: 7.2, fontWeight: 800, letterSpacing: 1.6, fill: index % DISC_GRADIENTS.length === 1 ? 'rgba(35, 24, 21, 0.72)' : 'rgba(255, 255, 255, 0.85)' /* 밝은 하늘색 CD 는 진한 글씨 */ }}>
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
