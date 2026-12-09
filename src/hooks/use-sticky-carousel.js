import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * 세로 스크롤 → 옆으로 넘어가는 카드 캐러셀 (참고: a24.raviklaassens.com)
 * - 섹션은 화면보다 길고, 안쪽 무대(sticky)는 화면에 고정됩니다.
 *   섹션을 스크롤한 비율(0 → 1)을 카드 위치(0 → 카드 수 - 1)로 바꿔서, 카드가 옆으로 넘어갑니다.
 * - 카드는 '왼쪽 아래 → 오른쪽 위' 대각선 위에 놓이고, 가운데 카드가 가장 크고 앞뒤 카드는 작아지며 기울어집니다.
 * - 스크롤마다 React 를 다시 그리지 않고 카드 transform 만 직접 바꿉니다.
 *   (보이는 카드 번호가 바뀔 때만 state 갱신)
 *
 * - layout 'horizontal': 기울기 없이 가로로만 넘어가고, 가운데 온 카드가 살짝 커집니다.
 * - layout 'arc'(홈): 반원 선을 따라 넘어가고(가운데 카드가 맨 위), 가운데 카드가 살짝 커집니다.
 *   반원 크기는 섹션의 CSS 변수 --arc-r 로 넘겨줍니다.
 *
 * @param {number} count - 카드 수
 * @param {'diagonal' | 'horizontal' | 'arc'} [layout] - 카드 배치 [기본값: 'diagonal']
 * @returns {{ sectionRef: object, setCardRef: (i: number) => (el: HTMLElement) => void, activeIndex: number, goTo: (i: number) => void }}
 */
export function useStickyCarousel(count, layout = 'diagonal') {
  const sectionRef = useRef(null)
  const cardRefs = useRef([])
  const [activeIndex, setActiveIndex] = useState(0)

  const setCardRef = useCallback((i) => (element) => {
    cardRefs.current[i] = element
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined
    let frame = 0

    const update = () => {
      frame = 0
      const viewportW = window.innerWidth
      const viewportH = window.innerHeight
      const distance = section.offsetHeight - viewportH // 카드를 넘기는 데 쓰는 스크롤 길이
      const ratio = distance > 0 ? Math.min(Math.max(-section.getBoundingClientRect().top / distance, 0), 1) : 0
      const position = ratio * (count - 1)
      const isMobile = viewportW < 600
      const isHorizontal = layout === 'horizontal'

      // 반원(arc): 큰 원의 윗부분 선을 따라 카드가 돌아가듯 넘어감. 가운데 카드가 맨 위, 옆 카드는 선을 따라 내려가며 기울어짐
      if (layout === 'arc') {
        const radius = isMobile ? viewportW * 1.5 : Math.min(viewportW * 0.85, 1200)
        const step = (isMobile ? viewportW * 0.86 : Math.min(viewportW * 0.36, 500)) / radius // 카드 한 칸 = 원 위 호의 각도(라디안)
        section.style.setProperty('--arc-r', `${radius.toFixed(1)}px`) // 반원 선 크기 (CSS 에서 사용)
        cardRefs.current.forEach((card, i) => {
          if (!card) return
          const offset = i - position
          const distanceFromCenter = Math.abs(offset)
          const angle = offset * step
          const x = radius * Math.sin(angle)
          const y = radius * (1 - Math.cos(angle)) // 가운데에서 멀수록 선을 따라 아래로
          const nearness = 1 - Math.min(distanceFromCenter, 1)
          const scale = (isMobile ? 0.9 : 0.86) + nearness * (isMobile ? 0.12 : 0.19) // 가운데 카드 살짝 확대
          card.style.transform =
            `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) rotate(${((angle * 180) / Math.PI).toFixed(2)}deg) scale(${scale.toFixed(3)})`
          card.style.opacity = distanceFromCenter > 2.2 ? '0' : String(1 - Math.max(distanceFromCenter - 1.2, 0) * 0.5) // 가까운 카드는 불투명 (뒤 반원 선이 비치지 않게)
          card.style.zIndex = String(10 - Math.round(distanceFromCenter * 3))
        })
        const nextIndex = Math.min(Math.max(Math.round(position), 0), count - 1)
        setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex))
        return
      }

      // 카드 사이 간격: 사선은 옆으로 많이 + 위로 조금, 가로는 옆으로만
      const gapX = isMobile ? viewportW * 0.84 : Math.min(viewportW * (isHorizontal ? 0.38 : 0.34), isHorizontal ? 540 : 500)
      const gapY = isHorizontal ? 0 : isMobile ? viewportH * 0.03 : Math.min(viewportH * 0.13, 120)

      cardRefs.current.forEach((card, i) => {
        if (!card) return
        const offset = i - position // 0 = 가운데, 음수 = 지나간 카드(왼쪽), 양수 = 다음 카드(오른쪽)
        const distanceFromCenter = Math.abs(offset)
        const x = offset * gapX
        const y = -offset * gapY

        if (isHorizontal) {
          // 가로: 기울기 없이, 가운데 온 카드가 살짝 커짐 (1.05배), 옆 카드는 작고 흐리게
          const nearness = 1 - Math.min(distanceFromCenter, 1) // 가운데 1 → 한 칸 떨어지면 0
          const scale = (isMobile ? 0.9 : 0.85) + nearness * (isMobile ? 0.12 : 0.2)
          card.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), -50%, 0) scale(${scale.toFixed(3)})`
          card.style.opacity = distanceFromCenter > 2.2 ? '0' : String(1 - Math.min(distanceFromCenter, 1) * 0.35)
        } else {
          const scale = 1 - Math.min(distanceFromCenter, 2) * (isMobile ? 0.08 : 0.17)
          card.style.transform =
            `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) ` +
            `rotateY(${(-offset * 16).toFixed(2)}deg) rotateZ(${(offset * 3).toFixed(2)}deg) scale(${scale.toFixed(3)})`
          card.style.opacity = distanceFromCenter > 2.2 ? '0' : String(Math.max(1 - Math.max(distanceFromCenter - 1, 0) * 0.6, 0))
        }
        card.style.zIndex = String(10 - Math.round(distanceFromCenter * 3))
      })

      const nextIndex = Math.min(Math.max(Math.round(position), 0), count - 1)
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex))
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
  }, [count, layout])

  /** i 번째 카드가 가운데 오는 스크롤 위치로 이동 (이전/다음 버튼) */
  const goTo = useCallback(
    (i) => {
      const section = sectionRef.current
      if (!section || count < 2) return
      const target = Math.min(Math.max(i, 0), count - 1)
      const distance = section.offsetHeight - window.innerHeight
      const sectionTop = section.getBoundingClientRect().top + window.scrollY
      const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({ top: sectionTop + (distance * target) / (count - 1), behavior: isReduced ? 'auto' : 'smooth' })
    },
    [count],
  )

  return { sectionRef, setCardRef, activeIndex, goTo }
}
