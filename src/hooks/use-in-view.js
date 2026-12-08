import { useEffect, useRef, useState } from 'react'

/**
 * 요소가 화면에 처음 보이는 순간을 알려줍니다. (한 번 보이면 계속 true)
 * 프로그래스 바처럼 '스크롤해서 보일 때' 애니메이션을 시작할 때 사용합니다.
 *
 * @example const [ref, isInView] = useInView()
 */
export function useInView({ threshold = 0.3 } = {}) {
  const ref = useRef(null)
  // IntersectionObserver 를 지원하지 않는 브라우저는 처음부터 보이는 상태로 시작합니다
  const [isInView, setIsInView] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const element = ref.current
    if (!element || isInView) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.disconnect()
        }
      },
      { threshold },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [isInView, threshold])

  return [ref, isInView]
}
