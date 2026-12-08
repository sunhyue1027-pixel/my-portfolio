import { useEffect, useRef } from 'react'
import Box from '@mui/material/Box'

/**
 * 스크롤하면 배경색이 from → to 로 서서히 섞이는 영역 (레고트처럼 섹션 색이 자연스럽게 합쳐지는 느낌)
 * - 안쪽에서 data-blend-to 속성이 붙은 요소(예: Contact)가 화면 아래에서 올라올수록 to 색에 가까워집니다.
 *   (요소 위쪽이 화면 아래보다 아래(140%)일 때부터 섞이기 시작 → 화면 위 60% 지점에서 100%, 조금 일찍·진하게)
 * - 색 계산은 CSS color-mix 로 하므로 다크모드 색 변수도 그대로 따라갑니다.
 * - 스크롤마다 React 를 다시 그리지 않고, CSS 변수(--blend)만 직접 바꿔서 가볍게 동작합니다.
 *
 * @param {string} from - 시작 배경색 (CSS 색 또는 var())
 * @param {string} to - 끝 배경색
 * @param {string} [fadeOutTo] - 있으면 맨 아랫부분이 이 색(다음 섹션 배경)으로 부드럽게 바뀌어 경계 없이 이어집니다
 * @param {boolean} [isEdgeFaded] - false 면 위아래 경계 그라데이션 없이 직선 경계 (색 섞임 효과만)
 */
function ScrollBlend({ from, to, fadeOutTo, isEdgeFaded = true, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const wrapper = ref.current
    const target = wrapper?.querySelector('[data-blend-to]')
    if (!wrapper || !target) return undefined

    let frame = 0
    const update = () => {
      frame = 0
      const viewport = window.innerHeight
      const { top } = target.getBoundingClientRect()
      const progress = Math.min(Math.max((viewport * 1.4 - top) / (viewport * 0.6), 0), 1)
      wrapper.style.setProperty('--blend', `${Math.round(progress * 100)}%`)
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
      ref={ref}
      sx={{
        '--blend': '0%',
        backgroundColor: from, // color-mix 를 지원하지 않는 옛 브라우저는 시작색 그대로
        '@supports (background-color: color-mix(in srgb, red 50%, blue))': {
          backgroundColor: `color-mix(in srgb, ${to} var(--blend), ${from})`,
          // 맨 위는 항상 시작색(from)에서 출발해 아래로 부드럽게 이어져서, 윗 섹션과 경계선이 생기지 않습니다
          // 맨 아래(fadeOutTo)도 같은 방식으로 다음 섹션 색으로 이어집니다
          backgroundImage: !isEdgeFaded ? 'none' : [
            `linear-gradient(to bottom, ${from}, transparent 80px)`, // 위아래 경계 그라데이션을 더 짧게 → 노란색이 위아래로 더 넓게
            fadeOutTo && `linear-gradient(to top, ${fadeOutTo}, transparent 80px)`, // 위아래 경계 그라데이션을 더 짧게 → 노란색이 위아래로 더 넓게
          ]
            .filter(Boolean)
            .join(', '),
          backgroundRepeat: 'no-repeat',
        },
      }}
    >
      {children}
    </Box>
  )
}

export default ScrollBlend
