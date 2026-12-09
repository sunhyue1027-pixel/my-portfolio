import { useEffect, useState } from 'react'

/** 이 정도(px) 이상 움직였을 때만 방향을 판단합니다 (손가락 떨림·작은 스크롤 무시) */
const MIN_DELTA = 8
/** 페이지 맨 위 근처에서는 항상 메뉴를 보여줍니다 */
const ALWAYS_SHOW_UNTIL = 120

/**
 * 스크롤 방향에 따라 상단 메뉴 숨김 여부를 알려줍니다.
 * - 아래로 스크롤 → 숨김(true), 위로 스크롤 → 표시(false)
 * - 스크롤마다 다시 그리지 않도록 requestAnimationFrame 으로 한 프레임에 한 번만 계산하고,
 *   값이 바뀔 때만 state 가 갱신됩니다 (같은 값이면 React 가 다시 그리지 않음).
 *
 * @returns {boolean} 메뉴를 숨겨야 하면 true
 */
export function useHideOnScroll() {
  const [isHidden, setIsHidden] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY
    let frame = 0

    const update = () => {
      frame = 0
      const y = window.scrollY
      if (y < ALWAYS_SHOW_UNTIL) {
        setIsHidden(false)
        lastY = y
        return
      }
      const delta = y - lastY
      if (Math.abs(delta) < MIN_DELTA) return
      setIsHidden(delta > 0)
      lastY = y
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return isHidden
}
