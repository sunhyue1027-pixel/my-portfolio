import { useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'

/** 브라우저가 Intersection Observer 를 지원하는지 (아주 오래된 브라우저는 바로 보여줌) */
const CAN_OBSERVE = typeof window !== 'undefined' && 'IntersectionObserver' in window

/**
 * 스크롤 등장 애니메이션: 화면에 들어오면 아래에서 살짝 떠오르며 나타납니다 (한 번만)
 * - Intersection Observer 로 화면에 들어온 순간만 감지합니다. (스크롤 이벤트를 계속 듣지 않음)
 * - transform: translate3d 로 움직여 GPU 가 처리하게 합니다.
 * - 움직임 줄이기(prefers-reduced-motion) 설정이면 애니메이션 없이 바로 보입니다.
 *
 * @param {string} [component] - 감쌀 태그 (예: 'li') [기본값: 'div']
 * @param {number} [delay] - 나타나기 전 기다리는 시간(ms). 여러 개를 차례로 보여줄 때 사용 [기본값: 0]
 * @param {boolean} [isDisabled] - true 면 효과 없이 처음부터 보임 (첫 화면 Hero 등) [기본값: false]
 * @param {object} [sx] - 추가 스타일
 *
 * Example usage:
 * <Reveal delay={ 120 }><Card /></Reveal>
 */
function Reveal({ component = 'div', delay = 0, isDisabled = false, sx, children, ...rest }) {
  const ref = useRef(null)
  const [isShown, setIsShown] = useState(isDisabled || !CAN_OBSERVE)

  useEffect(() => {
    const element = ref.current
    if (isShown || !element) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsShown(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' }, // 화면 아래 8% 지점을 넘으면 등장
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [isShown])

  return (
    <Box
      ref={ref}
      component={component}
      {...rest}
      sx={{
        opacity: isShown ? 1 : 0,
        transform: isShown ? 'translate3d(0, 0, 0)' : 'translate3d(0, 28px, 0)',
        transition: 'opacity 0.7s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
        transitionDelay: `${delay}ms`,
        willChange: isShown ? 'auto' : 'opacity, transform', // 등장이 끝나면 GPU 자원 반납
        '@media (prefers-reduced-motion: reduce)': { opacity: 1, transform: 'none', transition: 'none' },
        ...sx,
      }}
    >
      {children}
    </Box>
  )
}

export default Reveal
