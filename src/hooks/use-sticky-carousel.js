import { useCallback, useEffect, useRef, useState } from 'react'

/*
 * 배치는 참고 사이트(a24.raviklaassens.com)를 화면 캡처로 재서 맞춤:
 * 가운데 CD 가 크고, 다음 CD 는 오른쪽 위(화면 밖으로 반쯤), 지난 CD 는 왼쪽 아래.
 * 완만하게(약 17°) 올라가며 살짝 휘는 선 위에 CD 가 거의 붙어서 놓임.
 */
/**
 * 왼쪽에서 오른쪽으로 갈수록 커지는 CD (사용자 요청): 지난 CD(왼쪽 아래) 작게 → 가운데 → 다음 CD(오른쪽 위) 크게
 * - 스크롤하면 CD 가 오른쪽(크게) → 가운데 → 왼쪽(작게)으로 넘어가며 크기도 자연스럽게 바뀜
 */
const PREV_SCALE = 0.72
const NEXT_SCALE = 1.35
/** 다음 CD 는 커서 위로 너무 올라가 잘리지 않게, 오르는 높이를 이만큼만 (1 = 기울기 그대로) */
const NEXT_RISE = 0.72
/** 카드 중심 사이 거리 (카드 너비 대비): 참고 사이트처럼 거의 붙어서, 옆 CD 가 화면 가장자리에 늘 조금씩 보이게 */
const SPACING_RATIO = 1.1
/** 휴대폰: 화면이 좁아서 더 가깝게 (옆 CD 가 양쪽 가장자리에 걸쳐 보이게) */
const SPACING_RATIO_MOBILE = 0.88
/** 기울기 (도): 다음 카드는 오른쪽 위로 완만하게 */
const SLOPE_DEG = 24 // 참고 사이트보다 조금 더 사선 (사용자 요청)
/** 휘는 정도 (카드 간격 대비): 양쪽 끝이 조금씩 더 위로 → 다음 카드는 더 높이, 지난 카드는 덜 낮게 */
const CURVE = 0.09
/** 부드럽게 따라가기: 한 프레임마다 남은 거리의 이만큼씩 다가감 (작을수록 더 미끄러지듯 천천히) */
const EASE = 0.07


/**
 * 섹션 요소 → (방향) => 캐러셀이 이 입력을 직접 처리하는지 (한 화면씩 넘기는 usePageSnap 이 물어봄)
 * - true: CD 를 한 장 넘기거나, 방금 넘긴 스크롤의 남은 신호를 막는 중 / false: 첫 · 마지막 CD 라 화면을 넘겨도 됨
 */
export const discStepGuards = new WeakMap()

/**
 * 세로 스크롤 → 완만한 선을 따라 넘어가는 카드 캐러셀 (참고: a24.raviklaassens.com)
 * - 섹션은 화면보다 길고, 안쪽 무대(sticky)는 화면에 고정됩니다.
 *   섹션을 스크롤한 비율(0 → 1)을 카드 위치(0 → 카드 수 - 1)로 바꿔서, 카드가 넘어갑니다.
 * - 카드는 완만하게 올라가는 선(SLOPE_DEG, 살짝 휨) 위에 놓입니다. 스크롤하면 다음 카드가 오른쪽 위에서 가운데로 내려오고,
 *   보던 카드는 왼쪽 아래로 비켜납니다. (참고 사이트 배치)
 * - 보고 있는 카드는 조금 크게, 옆 카드는 조금 작게.
 * - 스크롤마다 React 를 다시 그리지 않고 카드 transform 만 직접 바꿉니다. (가운데 카드 번호가 바뀔 때만 state 갱신)
 * - 스크롤 위치에 바로 붙지 않고 목표 위치를 부드럽게 따라가서(EASE) 미끄러지듯 넘어갑니다. (움직임 줄이기 설정이면 바로)
 * - 섹션이 화면에 고정된 동안은 휠 한 번(휴대폰은 한 번 밀기)에 CD 한 장씩 차례로 넘어가고, 설명도 함께 바로 바뀝니다.
 * - 마우스로 옆으로 끌어도 CD 가 따라 움직이고, 놓으면 가까운 CD 로 넘어갑니다. (왼쪽으로 끌면 다음 CD)
 *   마지막 장에 도착한 스크롤은 거기서 멈추고, 다 본 뒤 한 번 더 스크롤해야 섹션 밖으로 내려갑니다. (첫 장에서 위로도 같음)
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
    let dragShift = 0 // 마우스로 끄는 동안 더해지는 위치 (카드 몇 장만큼)

    /** 카드 한 장 사이 가로 거리(px): 마우스로 끈 거리 → 카드 몇 장인지 계산용 */
    const stepWidth = () => {
      const cardW = cardRefs.current.find(Boolean)?.offsetWidth || 360
      const ratio = window.innerWidth < 600 ? SPACING_RATIO_MOBILE : SPACING_RATIO
      return cardW * ratio * ((2 + NEXT_SCALE + PREV_SCALE) / 4) * Math.cos((SLOPE_DEG * Math.PI) / 180) // 양쪽 간격의 평균
    }

    const render = (position) => {
      const isMobile = window.innerWidth < 600
      const cardW = cardRefs.current.find(Boolean)?.offsetWidth || 360
      const baseSpacing = cardW * (isMobile ? SPACING_RATIO_MOBILE : SPACING_RATIO)
      // 크기가 달라서 중심 사이 거리도 양쪽이 다름 (두 CD 반지름 합에 맞춰 거의 붙게)
      const nextSpacing = baseSpacing * (1 + NEXT_SCALE) / 2
      const prevSpacing = baseSpacing * (1 + PREV_SCALE) / 2
      const angle = (SLOPE_DEG * Math.PI) / 180
      const dirX = Math.cos(angle)
      const dirY = Math.sin(angle)

      cardRefs.current.forEach((card, i) => {
        if (!card) return
        const offset = i - position
        // 0 = 가운데, 음수 = 지나간 카드(왼쪽 아래), 양수 = 다음 카드(오른쪽 위)
        const distanceFromCenter = Math.abs(offset)
        const isNext = offset >= 0
        const spacing = isNext ? nextSpacing : prevSpacing
        const x = offset * spacing * dirX
        // 화면 y 는 아래가 + → 다음 카드는 위로 (조금 덜 올라가게), 지난 카드는 아래로 + 살짝 휨
        const y = isNext ? -offset * spacing * dirY * NEXT_RISE : -offset * spacing * dirY - CURVE * spacing * offset * offset
        // 크기: 오른쪽(다음)으로 갈수록 크게, 왼쪽(지난)으로 갈수록 작게 (한 칸까지 바뀌고 그 뒤는 그대로)
        const reach = Math.min(distanceFromCenter, 1)
        const scale = isNext ? 1 + (NEXT_SCALE - 1) * reach : 1 - (1 - PREV_SCALE) * reach
        card.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) scale(${scale.toFixed(3)})`
        // 바로 옆 카드까지는 선명하게 (참고 사이트), 두 칸째부터 사라짐
        // 바로 옆 CD 는 선명하게, 두 칸째부터 천천히 사라짐 (스크롤하는 동안에도 옆 CD 가 늘 보이게)
        const lineOpacity = Math.max(0, 1 - Math.max(distanceFromCenter - 1.2, 0) * 1.25)
        card.style.opacity = String(lineOpacity)
        card.style.visibility = lineOpacity < 0.02 ? 'hidden' : 'visible'
        card.style.zIndex = String(10 - Math.round(distanceFromCenter * 3))
      })
    }

    /** 가운데 CD 번호 = 목표 위치 기준 → CD 가 움직이기 시작할 때 설명 · 흰 선도 바로 함께 바뀜 */
    const updateActive = (target) => {
      const nextIndex = Math.min(Math.max(Math.round(target), 0), count - 1)
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex))
    }

    /** 한 프레임: 목표 위치로 조금씩 다가가며 그리고, 아직 덜 왔으면 다음 프레임도 예약 */
    const tick = () => {
      frame = 0
      const target = readTarget()
      if (current === null || reducedMotion.matches) current = target // 처음 · 움직임 줄이기: 바로
      else current += (target - current) * EASE
      if (Math.abs(target - current) < 0.0005) current = target
      render(current + dragShift)
      updateActive(target + dragShift) // 끄는 중에도 가까운 CD 의 설명으로 바뀜
      if (current !== target) frame = requestAnimationFrame(tick)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    // ---- 한 번 스크롤 = CD 한 장 (섹션이 화면에 고정된 동안만) ----
    let isLocked = false // 한 장 넘기는 중 (트랙패드처럼 휠 신호가 계속 와도 한 장만)
    let lockStartedAt = 0
    let unlockTimer = 0
    let touchStartY = null

    // ---- 마우스로 옆으로 끌기 = CD 넘기기 (섹션이 화면에 고정된 동안, 마우스만 — 손가락은 위 아래 밀기) ----
    let drag = null // { startX, isMoved }
    let isClickBlocked = false // 끌고 놓은 직후의 click 은 CD 링크로 가지 않게
    const onPointerDown = (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0 || count < 2 || !isPinned()) return
      drag = { startX: event.clientX, isMoved: false }
    }
    const onPointerMove = (event) => {
      if (!drag) return
      const dx = event.clientX - drag.startX
      if (!drag.isMoved && Math.abs(dx) < 6) return // 살짝 떨린 클릭은 그냥 누르기
      drag.isMoved = true
      section.style.cursor = 'grabbing'
      section.style.userSelect = 'none'
      const position = readTarget()
      // 왼쪽으로 끌면 다음 CD(오른쪽 위)가 가운데로. 양 끝에서는 조금만 더 끌림
      dragShift = Math.min(Math.max(-dx / stepWidth(), -position - 0.3), count - 1 - position + 0.3)
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onPointerUp = () => {
      if (!drag) return
      const { isMoved } = drag
      drag = null
      section.style.cursor = ''
      section.style.userSelect = ''
      if (!isMoved) return
      const position = readTarget()
      let index = Math.round(position + dragShift)
      // 조금만 끌어도(0.12장) 그 방향으로 한 장 넘어감
      if (index === Math.round(position) && Math.abs(dragShift) > 0.12) index += Math.sign(dragShift)
      index = Math.min(Math.max(index, 0), count - 1)
      if (current !== null) current += dragShift // 놓은 자리에서 부드럽게 이어서 움직이게
      dragShift = 0
      isClickBlocked = true
      setTimeout(() => { isClickBlocked = false }, 80)
      jumpTo(index)
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onClickCapture = (event) => {
      if (!isClickBlocked) return
      event.preventDefault()
      event.stopPropagation()
    }
    const onDragStart = (event) => event.preventDefault() // 링크 · 그림이 브라우저 기본 끌기로 잡히지 않게

    /** 섹션이 화면에 고정(sticky)된 상태인지 */
    const isPinned = () => {
      const rect = section.getBoundingClientRect()
      return rect.top <= 2 && rect.bottom >= window.innerHeight - 2
    }
    /** 방향(1 = 다음, -1 = 이전)으로 넘어갈 CD 번호. 첫 장에서 위 · 마지막 장에서 아래면 null (섹션 밖으로 평소처럼 스크롤) */
    const stepTarget = (direction) => {
      const position = readTarget()
      const next = direction > 0 ? Math.floor(position + 0.001) + 1 : Math.ceil(position - 0.001) - 1
      return next < 0 || next > count - 1 ? null : next
    }
    /** CD 번호로 바로 스크롤 (CD 는 EASE 로 부드럽게 따라감) */
    const jumpTo = (index) => {
      const distance = section.offsetHeight - window.innerHeight
      const sectionTop = section.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top: sectionTop + (distance * index) / (count - 1), behavior: 'instant' })
    }
    /** 휠 신호가 잠시(180ms) 멈추고, 넘긴 지 0.5초가 지나면 다음 한 장을 받음 */
    const scheduleUnlock = () => {
      clearTimeout(unlockTimer)
      const wait = Math.max(180, 500 - (performance.now() - lockStartedAt))
      unlockTimer = setTimeout(() => { isLocked = false }, wait)
    }
    const step = (direction) => {
      const index = stepTarget(direction)
      if (index === null) return false
      isLocked = true
      lockStartedAt = performance.now()
      jumpTo(index)
      return true
    }

    const onWheel = (event) => {
      if (count < 2 || !isPinned() || Math.abs(event.deltaY) < 2) return
      const direction = Math.sign(event.deltaY)
      // 방금 한 장 넘긴 스크롤의 남은 신호(트랙패드 관성 등)는 섹션 끝이라도 막음
      // → 마지막 CD 를 다 본 뒤 새로 한 번 더 스크롤해야 아래로 내려감 (첫 CD 에서 위로도 같음)
      if (isLocked) {
        event.preventDefault()
        scheduleUnlock()
        return
      }
      if (stepTarget(direction) === null) return // 섹션 끝 + 새 스크롤: 평소처럼 스크롤해서 나감
      event.preventDefault()
      step(direction)
      scheduleUnlock()
    }
    const onTouchStart = (event) => {
      touchStartY = event.touches[0].clientY
    }
    const onTouchMove = (event) => {
      if (touchStartY === null || count < 2 || !isPinned()) return
      const direction = Math.sign(touchStartY - event.touches[0].clientY)
      // 섹션 안에서는 손가락으로 끌어도 화면이 안 밀림. 방금 한 장 넘긴 직후에는 섹션 끝에서도 막음
      if (direction !== 0 && (isLocked || stepTarget(direction) !== null)) event.preventDefault()
    }
    const onTouchEnd = (event) => {
      if (touchStartY === null) return
      const deltaY = touchStartY - event.changedTouches[0].clientY
      touchStartY = null
      if (count < 2 || !isPinned() || Math.abs(deltaY) < 40 || isLocked) return
      if (step(Math.sign(deltaY))) scheduleUnlock()
    }

    discStepGuards.set(section, (direction) => count > 1 && isPinned() && (isLocked || stepTarget(direction) !== null))

    tick()
    section.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    section.addEventListener('click', onClickCapture, true)
    section.addEventListener('dragstart', onDragStart)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      section.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      section.removeEventListener('click', onClickCapture, true)
      section.removeEventListener('dragstart', onDragStart)
      clearTimeout(unlockTimer)
      if (frame) cancelAnimationFrame(frame)
      discStepGuards.delete(section)
    }
  }, [count])

  /** i 번째 카드가 가운데 오는 스크롤 위치로 이동 (옆 CD 클릭) */
  const goTo = useCallback(
    (i) => {
      const section = sectionRef.current
      if (!section || count < 2) return
      const target = Math.min(Math.max(i, 0), count - 1)
      const distance = section.offsetHeight - window.innerHeight
      const sectionTop = section.getBoundingClientRect().top + window.scrollY
      // 스크롤은 바로 이동하고, CD 는 EASE 로 부드럽게 따라감
      window.scrollTo({ top: sectionTop + (distance * target) / (count - 1), behavior: 'instant' })
    },
    [count],
  )

  return { sectionRef, setCardRef, activeIndex, goTo }
}
