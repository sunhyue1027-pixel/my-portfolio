import { useEffect, useRef } from 'react'

/**
 * 카드 더미 → 펼치기 효과용 위치 재기 훅
 * - 각 카드(li)에 "모이는 자리(가로 가운데 · 첫 줄)까지의 거리"를 --dx / --dy(px)로 넣어 둡니다.
 * - 카드 스타일에서 translate3d(--dx × (1 - --spread), ...) 로 움직이면
 *   --spread = 0 일 때 모든 카드가 가운데에 모여 있고, 1 이면 제자리로 펼쳐집니다.
 *   (--spread 값은 CSS 에서 마우스 올림 · 포커스 · 탭 상태로 바꿉니다)
 * - 화면 크기가 바뀌면(ResizeObserver) 다시 잽니다.
 *
 * @param {number} count - 카드 개수 (바뀌면 위치를 다시 잽니다)
 * @returns {import('react').RefObject<HTMLElement>} 목록(ul)에 연결할 ref
 */
export function useStackSpread(count) {
  const listRef = useRef(null)

  useEffect(() => {
    const list = listRef.current
    if (!list) return undefined

    // transform 은 offset 값에 영향을 주지 않아서, 펼친 자리 기준으로 잴 수 있습니다
    const measure = () => {
      const first = list.children[0]
      if (!first) return
      // 모이는 자리: 가로는 가운데, 세로는 첫 줄 (모바일처럼 여러 줄이어도 제목 바로 아래에 모임)
      const centerX = list.clientWidth / 2
      const centerY = first.offsetTop + first.offsetHeight / 2
      for (const item of list.children) {
        item.style.setProperty('--dx', `${centerX - (item.offsetLeft + item.offsetWidth / 2)}px`)
        item.style.setProperty('--dy', `${centerY - (item.offsetTop + item.offsetHeight / 2)}px`)
      }
    }

    measure()
    const resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(list)
    return () => resizeObserver.disconnect()
  }, [count])

  return listRef
}
