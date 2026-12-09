import { useEffect, useRef } from 'react'
import Box from '@mui/material/Box'

/**
 * 읽기 진행률 바: 화면 맨 위에 고정된 얇은 핑크 선
 * - 페이지를 얼마나 읽었는지(0 → 100%)를 가로 길이로 보여줍니다.
 * - 길이는 width 대신 transform: scaleX 로 바꿔서 화면을 다시 배치하지 않고 가볍게 움직입니다.
 * - 스크롤마다 React 를 다시 그리지 않고, 요소 스타일만 직접 바꿉니다.
 * - 장식용이라 화면 낭독기는 읽지 않습니다.
 */
function ScrollProgress() {
  const barRef = useRef(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const bar = barRef.current
      if (!bar) return
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      const progress = scrollable > 0 ? Math.min(Math.max(window.scrollY / scrollable, 0), 1) : 0
      bar.style.transform = `scaleX(${progress.toFixed(4)})`
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <Box
      ref={barRef}
      aria-hidden="true"
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        zIndex: (theme) => theme.zIndex.appBar + 1, // 상단 메뉴보다 위
        bgcolor: 'var(--heading-pink-strong)',
        transform: 'scaleX(0)',
        transformOrigin: '0 50%',
        willChange: 'transform',
        pointerEvents: 'none',
      }}
    />
  )
}

export default ScrollProgress
