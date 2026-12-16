import { useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'

import { DISPLAY_FONT } from '../../theme/theme'

/** 주소창에 보일 짧은 주소 (https:// · 끝의 ? 뒤 제거) */
const shortUrl = (url) => url.replace(/^https?:\/\//, '').replace(/\?.*$/, '').replace(/\/$/, '')

/**
 * 프로젝트 실제 화면 (브라우저 틀 안에 실제 사이트를 띄움)
 * - 스크롤해서 화면에 들어오면 살짝 작았던 틀이 제 크기로 커지며 나타남
 * - 처음에는 위에 투명한 막이 있어서 페이지 스크롤이 사이트 안에 갇히지 않음
 *   → '화면 직접 둘러보기' 를 누르면 사이트를 직접 스크롤 · 클릭할 수 있고, '둘러보기 끝' 으로 다시 막음
 * - 사이트를 불러오는 동안은 미리 찍어 둔 화면(image)이 보임
 *
 * @param {string} url - 실제 사이트 주소 (Demo)
 * @param {string} [image] - 미리보기 그림
 * @param {string} title - 프로젝트 이름 (iframe 제목)
 */
function ProjectLivePreview({ url, image, title }) {
  const frameRef = useRef(null)
  const [isActive, setIsActive] = useState(false)

  // 화면에 들어오는 정도(0 → 1)로 크기 · 투명도 (--reveal)
  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return undefined
    let raf = 0
    const update = () => {
      raf = 0
      const { top } = frame.getBoundingClientRect()
      const reveal = Math.min(Math.max((window.innerHeight - top) / (window.innerHeight * 0.6), 0), 1)
      frame.style.setProperty('--reveal', reveal.toFixed(3))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <Box
      ref={frameRef}
      component="figure"
      aria-label={`${title} 실제 화면`}
      sx={{
        '--reveal': 0,
        m: 0,
        borderRadius: { xs: '14px', md: '20px' },
        overflow: 'hidden',
        bgcolor: '#FFFFFF',
        border: '1.5px solid var(--color-text-primary)',
        boxShadow: '0 30px 80px rgba(35, 24, 21, 0.22)',
        transform: 'scale(calc(0.9 + var(--reveal) * 0.1))',
        opacity: 'calc(0.3 + var(--reveal) * 0.7)',
        transformOrigin: '50% 0',
        willChange: 'transform',
        '@media (prefers-reduced-motion: reduce)': { transform: 'none', opacity: 1 },
      }}
    >
      {/* 브라우저 윗부분: 동그라미 세 개 + 주소창 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2 }, px: { xs: 1.5, sm: 2.5 }, py: { xs: 1, sm: 1.25 }, bgcolor: 'var(--brown)', color: '#FFFFFF' }}>
        <Box aria-hidden="true" sx={{ display: 'flex', gap: 0.75 }}>
          {['#F2B8BF', '#A5BCD6', '#F5EFC6'].map((color) => (
            <Box key={color} sx={{ width: { xs: 9, sm: 11 }, height: { xs: 9, sm: 11 }, borderRadius: '50%', bgcolor: color }} />
          ))}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0, px: 1.5, py: 0.5, borderRadius: 999, bgcolor: 'rgba(255, 255, 255, 0.12)', fontSize: { xs: 11.5, sm: 13 }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textAlign: 'center' }}>
          {shortUrl(url)}
        </Box>
        {isActive && (
          <Box component="button" type="button" onClick={() => setIsActive(false)} sx={{ flexShrink: 0, border: 0, borderRadius: 999, px: 1.5, py: 0.5, bgcolor: '#FFFFFF', color: 'var(--brown)', fontFamily: DISPLAY_FONT, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
            둘러보기 끝
          </Box>
        )}
      </Box>

      {/* 실제 사이트 (불러오는 동안은 미리보기 그림) */}
      <Box sx={{ position: 'relative', height: { xs: '68svh', md: 'min(78svh, 760px)' }, backgroundImage: image ? `url("${image}")` : 'none', backgroundSize: 'cover', backgroundPosition: 'top center' }}>
        <Box component="iframe" src={url} title={`${title} 실제 사이트`} loading="lazy" sx={{ display: 'block', width: '100%', height: '100%', border: 0, bgcolor: 'transparent' }} />
        {/* 투명한 막: 페이지 스크롤이 사이트 안에 갇히지 않게. 누르면 직접 둘러보기 */}
        {!isActive && (
          <Box
            component="button"
            type="button"
            onClick={() => setIsActive(true)}
            aria-label={`${title} 화면 직접 둘러보기`}
            sx={{
              position: 'absolute',
              inset: 0,
              border: 0,
              p: 0,
              cursor: 'pointer',
              background: 'linear-gradient(to top, rgba(35, 24, 21, 0.35), rgba(35, 24, 21, 0) 40%)',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              pb: { xs: 2.5, sm: 4 },
              '&:hover > span, &:focus-visible > span': { bgcolor: 'var(--heading-pink-strong)', color: '#FFFFFF' },
            }}
          >
            <Box component="span" sx={{ px: 2.5, py: 1.1, borderRadius: 999, bgcolor: '#FFFFFF', color: 'var(--brown)', fontFamily: DISPLAY_FONT, fontSize: { xs: 13, sm: 14 }, fontWeight: 800, letterSpacing: '0.04em', boxShadow: '0 8px 22px rgba(35, 24, 21, 0.25)', transition: 'background-color 0.2s ease, color 0.2s ease' }}>
              ▶ 화면 직접 둘러보기
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default ProjectLivePreview
