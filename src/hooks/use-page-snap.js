import { useEffect } from 'react'

import { discStepGuards } from './use-sticky-carousel'

/** 한 화면 넘어가는 시간(ms) */
const PAGE_MS = 900
/** 긴 화면 안에서 휠로 조금씩 내려갈 때 시간(ms) */
const FREE_MS = 260
/** 손가락으로 이만큼(px) 넘게 밀어야 다음 화면 */
const SWIPE_MIN = 40
/** 넘어간 뒤 휠 · 트랙패드의 남은 신호가 이만큼(ms) 멈춰야 다음 입력을 받음 */
const QUIET_MS = 180

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const easeOutCubic = (t) => 1 - (1 - t) ** 3

/**
 * 한 화면씩 넘어가는 홈 (참고: a24.raviklaassens.com — 페이지가 길게 이어지는 쇼핑몰식 스크롤이 아니라 화면 단위로 바뀜)
 * - [data-page] 가 붙은 섹션 하나가 한 화면. 휠 한 번 · 한 번 밀기 = 다음 / 이전 화면으로 부드럽게 넘어감
 * - data-page="free": 화면보다 긴 섹션(턴테이블 인트로 · 방명록). 안에서는 휠로 조금씩 내려가고, 끝에 닿으면 다음 화면
 * - data-page="pinned": CD 섹션. 안에서는 CD 캐러셀이 한 장씩 넘기고(useStickyCarousel), 첫 · 마지막 CD 에서 화면이 넘어감
 * - 키보드 · 스크롤바로 어중간한 곳에 멈추면 가까운 화면으로 맞춰 줌
 * - 창(Dialog)이 열려 있거나 글 상자 안에서 스크롤할 때는 건드리지 않음
 */
export function usePageSnap() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.documentElement
    let frame = 0
    let anim = null // { from, to, start, duration, ease, isPage }
    let isQuietWait = false // 화면이 넘어간 뒤, 남은 휠 신호가 멈추길 기다리는 중
    let quietTimer = 0
    let snapTimer = 0
    let touch = null // { startY, dir, isFree, isChild }

    /** 화면 목록: 각 화면의 시작(top) · 끝(end = 그 화면 안에서 내려갈 수 있는 마지막 위치) */
    const readPages = () => {
      const maxY = root.scrollHeight - window.innerHeight
      const elements = [...document.querySelectorAll('[data-page]')]
      return elements.map((element, i) => {
        const top = Math.round(element.getBoundingClientRect().top + window.scrollY)
        const isLast = i === elements.length - 1
        const end = isLast ? Math.max(top, maxY) : Math.max(top, top + element.offsetHeight - window.innerHeight)
        return { element, top: Math.min(top, maxY), end: Math.min(end, maxY), kind: element.dataset.page }
      })
    }

    /** 지금 위치: 몇 번째 화면 안(inside)인지, 화면 사이(between)인지 */
    const locate = (pages, y) => {
      let index = 0
      pages.forEach((page, i) => {
        if (page.top <= y + 2) index = i
      })
      return { index, isInside: y <= pages[index].end + 2 }
    }

    // ---- 스크롤 애니메이션 (html 의 smooth 와 겹치지 않게 instant 로 한 프레임씩) ----
    const step = (now) => {
      frame = 0
      if (!anim) return
      const t = Math.min((now - anim.start) / anim.duration, 1)
      window.scrollTo({ top: anim.from + (anim.to - anim.from) * anim.ease(t), behavior: 'instant' })
      if (t < 1) {
        frame = requestAnimationFrame(step)
        return
      }
      const wasPage = anim.isPage
      anim = null
      if (wasPage) waitQuiet()
    }
    const scrollToY = (to, isPage) => {
      const target = Math.round(to)
      if (reducedMotion.matches) {
        window.scrollTo({ top: target, behavior: 'instant' })
        if (isPage) waitQuiet()
        return
      }
      anim = { from: window.scrollY, to: target, start: performance.now(), duration: isPage ? PAGE_MS : FREE_MS, ease: isPage ? easeInOutCubic : easeOutCubic, isPage }
      if (!frame) frame = requestAnimationFrame(step)
    }
    const waitQuiet = () => {
      isQuietWait = true
      clearTimeout(quietTimer)
      quietTimer = setTimeout(() => { isQuietWait = false }, QUIET_MS)
    }
    const isBusy = () => Boolean(anim?.isPage) || isQuietWait

    /** 다음(dir 1) · 이전(-1) 화면으로. 넘어갈 화면이 없으면 false */
    const goPage = (dir) => {
      const pages = readPages()
      if (!pages.length) return false
      const y = window.scrollY
      const { index, isInside } = locate(pages, y)
      let target = null
      if (dir > 0) target = pages[index + 1]?.top ?? null
      else if (isInside) target = pages[index - 1]?.end ?? null
      else target = pages[index].end // 화면 사이에 있으면 바로 위 화면의 끝으로
      if (target === null) return false
      scrollToY(target, true)
      return true
    }

    /**
     * 이 입력(dir)을 누가 처리할지
     * - 'native': 그냥 둠 (창 · 글 상자 등) / 'child': CD 캐러셀이 처리 / 'free': 긴 화면 안에서 조금 내려감 / 'page': 다음 화면
     */
    const decide = (dir, target) => {
      if (document.querySelector('.MuiDialog-root')) return 'native' // 창(프로필 · 프로젝트 · 방명록)이 열려 있음
      const box = target instanceof Element ? target.closest('textarea, [data-scrollable]') : null
      if (box && box.scrollHeight > box.clientHeight) return 'native'
      const pages = readPages()
      if (!pages.length) return 'native'
      const y = window.scrollY
      const { index, isInside } = locate(pages, y)
      const page = pages[index]
      if (!isInside) return 'page'
      // 바로 위 긴 화면(턴테이블 인트로)의 끝이 이 화면 시작과 겹침 → 맨 위에서 위로 가면 그 긴 화면 안을 거슬러 올라감
      const prev = pages[index - 1]
      if (dir < 0 && prev?.kind === 'free' && prev.end >= y - 2 && y > prev.top + 1 && !(page.kind === 'pinned' && discStepGuards.get(page.element)?.(dir))) return 'free-prev'
      if (page.kind === 'pinned') {
        const guard = discStepGuards.get(page.element)
        return guard?.(dir) ? 'child' : 'page'
      }
      if (page.kind === 'free' && (dir > 0 ? y < page.end - 1 : y > page.top + 1)) return 'free'
      return 'page'
    }

    // ---- 휠 ----
    /** 화면이 넘어가는 중에는 모든 휠을 막음 (먼저 실행되도록 capture) → CD 캐러셀도 넘어가는 중엔 반응 안 함 */
    const onWheelCapture = (event) => {
      if (!isBusy()) return
      if (decide(1, event.target) === 'native') return
      event.preventDefault()
      event.stopPropagation()
      if (isQuietWait) waitQuiet() // 신호가 계속 오면 계속 기다림
    }
    const onWheel = (event) => {
      if (event.defaultPrevented || event.ctrlKey || Math.abs(event.deltaY) < 2) return
      const dir = Math.sign(event.deltaY)
      const kind = decide(dir, event.target)
      if (kind === 'native' || kind === 'child') return
      event.preventDefault()
      if (kind === 'free' || kind === 'free-prev') {
        const pages = readPages()
        const page = pages[locate(pages, window.scrollY).index - (kind === 'free-prev' ? 1 : 0)]
        const delta = event.deltaY * (event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? window.innerHeight : 1)
        const from = anim && !anim.isPage ? anim.to : window.scrollY // 휠을 빠르게 여러 번 굴리면 이어서 더해짐
        scrollToY(Math.min(Math.max(from + delta, page.top), page.end), false)
        return
      }
      goPage(dir)
    }

    // ---- 터치 ----
    const onTouchStart = (event) => {
      touch = { startY: event.touches[0].clientY, dir: 0, kind: null }
    }
    const onTouchMove = (event) => {
      if (!touch) return
      if (isBusy()) {
        if (event.cancelable) event.preventDefault()
        return
      }
      const dir = Math.sign(touch.startY - event.touches[0].clientY)
      if (!dir) return
      if (touch.dir !== dir) {
        touch.dir = dir
        touch.kind = decide(dir, event.target)
      }
      // 긴 화면 안 · 창 · CD 캐러셀은 그대로, 나머지는 손가락을 따라 밀리지 않게 막고 손을 떼면 넘어감
      if (touch.kind === 'page' && event.cancelable) event.preventDefault()
    }
    const onTouchEnd = (event) => {
      if (!touch) return
      const delta = touch.startY - event.changedTouches[0].clientY
      const { kind } = touch
      touch = null
      if (kind === 'page' && Math.abs(delta) >= SWIPE_MIN && !isBusy()) goPage(Math.sign(delta))
      else scheduleSnap() // 긴 화면 안에서 밀다가 화면 사이에 멈췄으면 맞춤
    }

    // ---- 키보드 · 스크롤바 · 손가락 관성으로 어중간하게 멈추면: 가까운 화면에 맞춤 ----
    let lastY = window.scrollY
    let lastDir = 1
    const onScroll = () => {
      const y = window.scrollY
      if (y !== lastY) lastDir = Math.sign(y - lastY)
      lastY = y
      scheduleSnap()
    }
    function scheduleSnap() {
      clearTimeout(snapTimer)
      if (anim || touch) return
      snapTimer = setTimeout(() => {
        if (anim || touch || document.querySelector('.MuiDialog-root')) return
        const pages = readPages()
        if (!pages.length) return
        const { index, isInside } = locate(pages, window.scrollY)
        if (isInside) return
        // 화면 사이: 가던 방향의 화면으로
        const next = pages[index + 1]
        scrollToY(lastDir > 0 && next ? next.top : pages[index].end, true)
      }, 160)
    }

    window.addEventListener('wheel', onWheelCapture, { passive: false, capture: true })
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    // 홈에서는 페이지 스크롤바를 숨김 (참고 사이트처럼 한 화면씩)
    root.dataset.pageSnap = ''
    return () => {
      window.removeEventListener('wheel', onWheelCapture, { capture: true })
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('scroll', onScroll)
      clearTimeout(quietTimer)
      clearTimeout(snapTimer)
      if (frame) cancelAnimationFrame(frame)
      delete root.dataset.pageSnap
    }
  }, [])
}
