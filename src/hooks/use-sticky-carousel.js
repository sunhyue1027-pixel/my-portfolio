import { useCallback, useEffect, useRef, useState } from 'react'

/** 보고 있는(가운데) 카드 크기 배율 */
const MAX_SCALE = 1.12
/** 휴대폰은 화면이 좁아서 조금만 확대 */
const MAX_SCALE_MOBILE = 1.05
/** 지나갔거나 아직 안 본 카드 크기 배율 */
const MIN_SCALE = 0.62
/** 카드 사이 여유 (카드 너비 대비, 손그림 둘레 선 자리 포함) — CD 를 조금 더 붙여서 */
const GAP_RATIO = 0.14
/** 부드럽게 따라가기: 한 프레임마다 남은 거리의 이만큼씩 다가감 (작을수록 더 미끄러지듯 천천히) */
const EASE = 0.12

/**
 * 세로 스크롤 → 반원 선을 따라 넘어가는 카드 캐러셀 (참고: a24.raviklaassens.com)
 * - 섹션은 화면보다 길고, 안쪽 무대(sticky)는 화면에 고정됩니다.
 *   섹션을 스크롤한 비율(0 → 1)을 카드 위치(0 → 카드 수 - 1)로 바꿔서, 카드가 옆으로 넘어갑니다.
 * - 카드는 큰 원의 윗부분(반원 선)을 따라 놓입니다. 가운데 카드가 맨 위에 똑바로 서고 살짝 커지며,
 *   옆 카드는 선을 따라 내려가며 기울어집니다. (바퀴가 돌아가는 느낌)
 * - 보고 있는 카드는 크게, 지나갔거나 아직 안 본 카드는 작게. 간격은 실제 카드 크기로 계산해서 서로 겹치지 않습니다.
 * - 반원 크기는 섹션의 CSS 변수 --arc-r 로 넘겨서, 선(테두리 원)도 같은 크기로 그립니다.
 * - 스크롤마다 React 를 다시 그리지 않고 카드 transform 만 직접 바꿉니다. (가운데 카드 번호가 바뀔 때만 state 갱신)
 * - 스크롤 위치에 바로 붙지 않고 목표 위치를 부드럽게 따라가서(EASE) 미끄러지듯 넘어갑니다. (움직임 줄이기 설정이면 바로)
 *
 * @param {number} count - 카드 수
 * @returns {{ sectionRef: object, setCardRef: (i: number) => (el: HTMLElement) => void, activeIndex: number, goTo: (i: number) => void }}
 */
export function useStickyCarousel(count) {
  const sectionRef = useRef(null)
  const cardRefs = useRef([])
  const [activeIndex, setActiveIndex] = useState(0)

  const setCardRef = useCallback((i) => (element) => {
    cardRefs.current[i] = element
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let current = null // 지금 화면에 그려진 카드 위치 (스크롤 위치를 부드럽게 따라감)

    /** 스크롤 위치 → 목표 카드 위치 (0 ~ 카드 수 - 1) */
    const readTarget = () => {
      const distance = section.offsetHeight - window.innerHeight // 카드를 넘기는 데 쓰는 스크롤 길이
      const ratio = distance > 0 ? Math.min(Math.max(-section.getBoundingClientRect().top / distance, 0), 1) : 0
      return ratio * (count - 1)
    }

    /** 카드 위치(position)대로 모든 카드를 배치 */
    const render = (position) => {
      const viewportW = window.innerWidth
      const isMobile = viewportW < 600

      const radius = isMobile ? viewportW * 1.5 : Math.min(viewportW * 0.85, 1200)
      // 보고 있는 카드는 크게(MAX_SCALE), 지나갔거나 아직 안 본 카드는 작게(MIN_SCALE)
      const maxScale = isMobile ? MAX_SCALE_MOBILE : MAX_SCALE
      const minScale = MIN_SCALE
      // 카드 간격 = 실제 카드 크기로 계산 → 가운데(큰) 카드와 옆(작은) 카드가 겹치지 않게 (둘레 선 자리만큼 여유)
      const cardW = cardRefs.current[0]?.offsetWidth || 360
      const gap = cardW * ((maxScale + minScale) / 2) + cardW * GAP_RATIO
      const step = gap / radius // 카드 한 칸 = 원 위 호의 각도(라디안)
      section.style.setProperty('--arc-r', `${radius.toFixed(1)}px`)

      cardRefs.current.forEach((card, i) => {
        if (!card) return
        const offset = i - position // 0 = 가운데, 음수 = 지나간 카드(왼쪽), 양수 = 다음 카드(오른쪽)
        const distanceFromCenter = Math.abs(offset)
        const angle = offset * step
        const x = radius * Math.sin(angle)
        const y = radius * (1 - Math.cos(angle)) // 가운데에서 멀수록 선을 따라 아래로
        const nearness = 1 - Math.min(distanceFromCenter, 1) // 가운데 1 → 한 칸 떨어지면 0
        const scale = minScale + nearness * (maxScale - minScale)
        card.style.transform =
          `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) ` +
          `rotate(${((angle * 180) / Math.PI).toFixed(2)}deg) scale(${scale.toFixed(3)})`
        // 가까운 카드는 불투명 (뒤 반원 선이 비치지 않게), 멀어지면 흐려짐
        card.style.opacity = distanceFromCenter > 2.2 ? '0' : String(1 - Math.max(distanceFromCenter - 1.2, 0) * 0.5)
        card.style.zIndex = String(10 - Math.round(distanceFromCenter * 3))
      })

      const nextIndex = Math.min(Math.max(Math.round(position), 0), count - 1)
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex))
    }

    /** 한 프레임: 목표 위치로 조금씩 다가가며 그리고, 아직 덜 왔으면 다음 프레임도 예약 */
    const tick = () => {
      frame = 0
      const target = readTarget()
      if (current === null || reducedMotion.matches) current = target // 처음 · 움직임 줄이기: 바로
      else current += (target - current) * EASE
      if (Math.abs(target - current) < 0.0005) current = target
      render(current)
      if (current !== target) frame = requestAnimationFrame(tick)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    tick()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [count])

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
