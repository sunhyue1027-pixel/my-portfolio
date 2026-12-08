import { useEffect, useRef, useState } from 'react'

/** 큰 로고가 이만큼(높이의 비율) 지나가면 상단 메뉴가 나타납니다 */
const REVEAL_AT = 0.7

/**
 * 큰 이름 로고(SEOEUN) ↔ 상단 메뉴 스크롤 연동
 * - 맨 위에서는 상단 메뉴를 숨기고 큰 로고만 보여줍니다.
 * - 스크롤할수록 로고가 작아지며 위로 사라지고(--merge: 0 → 1),
 *   로고가 70% 정도 지나가면 상단 메뉴가 내려옵니다. → 로고가 메뉴로 합쳐지는 느낌
 * - 스크롤마다 React 를 다시 그리지 않도록, 로고 움직임은 CSS 변수로 직접 바꾸고
 *   메뉴 표시 여부(true/false)가 바뀔 때만 state 를 갱신합니다.
 *
 * @param {unknown} resetKey - 페이지가 바뀌면 다시 계산하기 위한 값 (pathname)
 * @returns {[import('react').RefObject<HTMLElement>, boolean]} [로고 ref, 메뉴 표시 여부]
 */
export function useMastheadScroll(resetKey) {
  const mastheadRef = useRef(null)
  const [isNavVisible, setIsNavVisible] = useState(false)

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      const masthead = mastheadRef.current
      if (!masthead) return
      const height = masthead.offsetHeight || 1
      const progress = Math.min(Math.max(window.scrollY / height, 0), 1)
      masthead.style.setProperty('--merge', progress.toFixed(3))
      setIsNavVisible(progress >= REVEAL_AT)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [resetKey])

  return [mastheadRef, isNavVisible]
}
