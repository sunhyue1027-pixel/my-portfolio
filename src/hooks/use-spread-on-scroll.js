import { useEffect, useRef } from 'react'

/**
 * 스크롤하면 카드가 '펼쳐지는' 효과용 훅
 * - 목록(ul)이 화면에 들어오기 시작하면 --spread 가 0 → 1 로 커집니다. (위로 스크롤하면 다시 모임)
 * - 각 카드(li)에는 "목록 가운데까지의 거리"를 --dx / --dy(px)로 넣어 둡니다.
 *   카드 스타일에서 translate3d(--dx × (1 - --spread), ...) 로 움직이면
 *   --spread = 0 일 때 모든 카드가 가운데에 겹쳐 있고, 1 이 되면 제자리로 펼쳐집니다.
 * - 스크롤마다 React 를 다시 그리지 않고 CSS 변수만 바꿔서 가볍게 동작합니다.
 * - 움직임 줄이기 설정이면 처음부터 펼친 상태(1)로 둡니다.
 *
 * @param {number} count - 카드 개수 (바뀌면 위치를 다시 잽니다)
 * @returns {import('react').RefObject<HTMLElement>} 목록(ul)에 연결할 ref
 */
export function useSpreadOnScroll(count) {
  const listRef = useRef(null)

  useEffect(() => {
    const list = listRef.current
    if (!list) return undefined
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0

    // 카드마다 '목록 가운데'까지 거리 재기 (transform 은 offset 값에 영향을 주지 않아서 펼친 자리 기준으로 잴 수 있음)
    const measure = () => {
      const centerX = list.clientWidth / 2
      const centerY = list.clientHeight / 2
      for (const item of list.children) {
        item.style.setProperty('--dx', `${centerX - (item.offsetLeft + item.offsetWidth / 2)}px`)
        item.style.setProperty('--dy', `${centerY - (item.offsetTop + item.offsetHeight / 2)}px`)
      }
    }

    // 목록 윗부분이 화면 90% 지점에 오면 펼치기 시작 → 40% 지점에서 다 펼쳐짐
    const update = () => {
      frame = 0
      const viewport = window.innerHeight
      const { top } = list.getBoundingClientRect()
      const isPageEnd = window.scrollY + viewport >= document.documentElement.scrollHeight - 2 // 페이지 끝이면 다 펼침
      const progress = reducedMotion.matches || isPageEnd ? 1 : Math.min(Math.max((viewport * 0.9 - top) / (viewport * 0.5), 0), 1)
      list.style.setProperty('--spread', progress.toFixed(3))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    measure()
    update()
    const resizeObserver = new ResizeObserver(() => {
      measure()
      onScroll()
    })
    resizeObserver.observe(list)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [count])

  return listRef
}
