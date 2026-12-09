import { useState } from 'react'
import { Link } from 'react-router'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'

import CdDisc from './cd-disc'
import { useStickyCarousel } from '../../hooks/use-sticky-carousel'
import { DISPLAY_FONT } from '../../theme/theme'

/**
 * @typedef {object} DiscItem
 * @property {string} key - 고유 키
 * @property {string} label - 짧은 영문/한글 이름 (정보표 큰 제목 · 설명 위 작은 라벨)
 * @property {{ background?: string, image?: string, imageAlt?: string, content?: import('react').ReactNode, isClear?: boolean }} art - CD 판 그림 (isClear: 구멍 · 반사 없이 그림이 잘 보이게)
 * @property {import('react').ReactNode} description - CD 아래 배경에 써질 설명 (참고 사이트의 리뷰 문구 자리)
 * @property {{ label: string, value: import('react').ReactNode }[]} [rows] - 왼쪽 위 정보표 줄 (No. 는 자동)
 * @property {string} [to] - 있으면 가운데 CD 를 누를 때 이 주소로 이동 (예: 프로젝트 상세)
 */

/**
 * CD 캐러셀 (참고 필수: a24.raviklaassens.com)
 * - 화면이 고정된 채 세로로 스크롤하면 CD 가 반원 선을 따라 옆으로 넘어가고, 가운데 CD 가 살짝 커집니다. (useStickyCarousel)
 * - 스크롤해서 가운데 온 CD 의 설명이 CD 아래 배경에 써지고, 왼쪽 위 정보표도 바뀝니다.
 * - CD 에 마우스를 올리면 둘레에 손으로 그린 선이 그려지고, 그 CD 의 설명이 아래에 나옵니다.
 * - 옆 CD 를 누르면 그 CD 로 넘어가고, 가운데 CD 에 주소(to)가 있으면 그 페이지로 이동합니다.
 *
 * @param {string} id - 섹션 id (예: 'about', 'projects')
 * @param {string} title - 위 가운데 섹션 제목
 * @param {object} titleSx - 제목 스타일
 * @param {DiscItem[]} items - CD 목록
 * @param {{ bg: string, ink: string, inkSub: string, line: string, rule: string }} colors - 배경 · 글씨 · 반원 선 · 정보표 줄 색
 * @param {number} [stepVh] - CD 한 장 넘기는 스크롤 길이(vh) [기본값: 65]
 * @param {'md' | 'lg'} [panelFrom] - 왼쪽 위 정보표가 보이기 시작하는 화면 너비 (제목이 길면 'lg') [기본값: 'md']
 */
function DiscCarousel({ id, title, titleSx, items, colors, stepVh = 65, panelFrom = 'md' }) {
  const count = items.length
  const { sectionRef, setCardRef, activeIndex, goTo } = useStickyCarousel(count)
  const [hoveredIndex, setHoveredIndex] = useState(null)
  // 마우스를 올린 CD 가 있으면 그 설명, 없으면 가운데 CD 설명
  const shownIndex = hoveredIndex ?? activeIndex
  const shown = items[shownIndex]
  const counter = `${String(shownIndex + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`
  const titleId = `${id}-title`

  return (
    <Box
      ref={sectionRef}
      component="section"
      id={id}
      aria-roledescription="carousel"
      aria-labelledby={titleId}
      sx={{ position: 'relative', height: `calc(100svh + ${(count - 1) * stepVh}vh)`, bgcolor: colors.bg }}
    >
      {/* 화면에 고정되는 무대 */}
      <Box sx={{ position: 'sticky', top: 0, height: '100svh', overflow: 'hidden' }}>
        {/* 위 가운데 섹션 제목 */}
        <Box component="h2" id={titleId} sx={{ position: 'absolute', zIndex: 20, top: { xs: 56, sm: 64 }, left: 0, right: 0, m: 0, textAlign: 'center', ...titleSx }}>
          {title}
        </Box>

        {/* 왼쪽 위 정보표 (참고 사이트의 제목 + 가는 줄 표). 넓은 화면만 */}
        <Box sx={{ display: { xs: 'none', [panelFrom]: 'block' }, position: 'absolute', zIndex: 20, top: 76, left: 32, width: 280, color: colors.ink }}>
          <Box sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: 30, lineHeight: 1.1, letterSpacing: '-0.02em', mb: 1.25, textTransform: 'uppercase', wordBreak: 'keep-all' }}>
            {shown.label}
          </Box>
          {[{ label: 'No.', value: counter }, ...(shown.rows ?? [])].map((row) => (
            <Box key={row.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2, py: 0.75, borderTop: `1px solid ${colors.rule}` }}>
              <Box component="span" sx={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: colors.inkSub, flexShrink: 0 }}>{row.label}</Box>
              <Box component="span" sx={{ fontSize: 14, fontWeight: 600, textAlign: 'right' }}>{row.value}</Box>
            </Box>
          ))}
          <Box sx={{ borderTop: `1px solid ${colors.rule}` }} />
        </Box>

        {/* CD 무대: 제목 아래 ~ 설명 위 */}
        <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', position: 'absolute', left: 0, right: 0, top: '12%', bottom: { xs: '36%', sm: '32%' } }}>
          {/* CD 가 따라 움직이는 반원 선 */}
          <Box
            aria-hidden="true"
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: 'calc(var(--arc-r, 900px) * 2)',
              height: 'calc(var(--arc-r, 900px) * 2)',
              transform: 'translateX(-50%)',
              borderRadius: '50%',
              border: `1.5px solid ${colors.line}`,
              pointerEvents: 'none',
            }}
          />
          {items.map((item, i) => {
            const isActive = i === activeIndex
            const isLink = isActive && item.to
            return (
              <Box
                component="li"
                key={item.key}
                ref={setCardRef(i)}
                aria-roledescription="slide"
                aria-label={`${i + 1} / ${count} ${item.label}`}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                sx={{ position: 'absolute', top: '50%', left: '50%', width: { xs: '66vw', sm: 'min(40vh, 400px)' }, transform: 'translate3d(-50%, -50%, 0)', willChange: 'transform, opacity' }}
              >
                <Box
                  {...(isLink ? { component: Link, to: item.to } : { component: 'button', type: 'button', onClick: () => goTo(i) })}
                  aria-label={isLink ? `${item.label} 자세히 보기` : `${item.label} 보기`}
                  onFocus={() => setHoveredIndex(i)}
                  onBlur={() => setHoveredIndex(null)}
                  sx={{ display: 'block', width: '100%', p: 0, border: 0, background: 'none', cursor: 'pointer', color: 'inherit', textDecoration: 'none', borderRadius: '50%', WebkitTapHighlightColor: 'transparent', '&:focus-visible': { outline: 'none' } }}
                >
                  <CdDisc background={item.art.background} image={item.art.image} imageAlt={item.art.imageAlt} isClear={item.art.isClear} isHighlighted={hoveredIndex === i} scribbleColor={colors.ink}>
                    {item.art.content}
                  </CdDisc>
                </Box>
              </Box>
            )
          })}
        </Box>

        {/* CD 아래 배경: 설명 (스크롤로 가운데 온 CD, 또는 마우스를 올린 CD). 바뀌면 살짝 떠오르며 나타남 */}
        <Box
          key={shown.key}
          aria-live="polite"
          sx={{
            position: 'absolute',
            zIndex: 20,
            left: { xs: 20, sm: 32 },
            right: { xs: 20, sm: 32 },
            bottom: { xs: 84, sm: 100 },
            textAlign: 'center',
            color: colors.ink,
            animation: 'disc-desc-in 0.45s ease both',
            '@keyframes disc-desc-in': { from: { opacity: 0, transform: 'translate3d(0, 12px, 0)' }, to: { opacity: 1, transform: 'none' } },
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        >
          <Box sx={{ fontFamily: DISPLAY_FONT, fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: colors.inkSub, mb: 1.25 }}>
            {shown.label}
          </Box>
          {shown.description}
        </Box>

        {/* 아래: 이전 / 진행 점 / 다음 */}
        <Box sx={{ position: 'absolute', zIndex: 20, left: 0, right: 0, bottom: { xs: 20, sm: 32 }, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
          <IconButton aria-label="이전" onClick={() => goTo(activeIndex - 1)} disabled={activeIndex === 0} sx={navButtonSx}>
            <ArrowBackRoundedIcon />
          </IconButton>
          <Box sx={{ display: 'flex', gap: 1 }} aria-hidden="true">
            {items.map((item, i) => (
              <Box key={item.key} sx={{ width: i === activeIndex ? 22 : 8, height: 8, borderRadius: 999, bgcolor: i === activeIndex ? 'var(--heading-pink-strong)' : colors.rule, transition: 'width 0.3s ease, background-color 0.3s ease' }} />
            ))}
          </Box>
          <IconButton aria-label="다음" onClick={() => goTo(activeIndex + 1)} disabled={activeIndex === count - 1} sx={navButtonSx}>
            <ArrowForwardRoundedIcon />
          </IconButton>
        </Box>
      </Box>
    </Box>
  )
}

/** 이전/다음 버튼: 흰 동그라미 (크기 변화 없이 색만) */
const navButtonSx = {
  width: 44,
  height: 44,
  bgcolor: '#FFFFFF',
  color: '#1C1F33',
  border: '1px solid rgba(59, 36, 20, 0.12)',
  '&:hover': { bgcolor: 'var(--pastel-sky-light)' },
  '&.Mui-disabled': { bgcolor: 'rgba(255, 255, 255, 0.5)', color: 'rgba(28, 31, 51, 0.3)' },
}

export default DiscCarousel
