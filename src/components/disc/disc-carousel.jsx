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
 * @property {import('react').ReactNode} [descriptionTop] - 있으면 설명을 CD 위 · 아래로 나눠서, 이 부분은 CD 위에
 * @property {{ label: string, value: import('react').ReactNode }[]} [rows] - 왼쪽 위 정보표 줄 (No. 는 자동)
 * @property {string} [to] - 있으면 가운데 CD 를 누를 때 이 주소로 이동 (예: 프로젝트 상세)
 * @property {import('react').ReactNode} [details] - 있으면 넓은 화면에서 설명을 왼쪽 정보표 안에 (참고 사이트처럼), 좁은 화면은 CD 아래에
 * @property {import('react').ReactNode} [actions] - CD 아래 버튼 (예: Demo · GitHub) — 화면 크기와 상관없이 항상 CD 아래
 */

/**
 * @typedef {object} DiscTabs - 제목 자리의 탭 (참고 사이트의 'Films · Television' 처럼 나란히, 누르면 CD 묶음이 바뀜)
 * @property {{ key: string, label: string }[]} options - 탭 목록
 * @property {string} activeKey - 지금 보고 있는 탭
 * @property {(key: string) => void} onChange - 탭을 눌렀을 때
 */

/**
 * CD 캐러셀 (참고 필수: a24.raviklaassens.com)
 * - 화면이 고정된 채 세로로 스크롤하면 CD 가 반원 선을 따라 옆으로 넘어가고, 가운데 CD 가 살짝 커집니다. (useStickyCarousel)
 * - 스크롤해서 가운데 온 CD 의 설명이 CD 아래 배경에 써지고, 왼쪽 위 정보표도 바뀝니다.
 * - CD 에 마우스를 올리면 둘레에 손으로 그린 선이 그려지고, 그 CD 의 설명이 아래에 나옵니다.
 * - 옆 CD 를 누르면 그 CD 로 넘어가고, 가운데 CD 에 주소(to)가 있으면 그 페이지로 이동합니다.
 * - tabs 가 있으면 제목 대신 탭이 나란히 보이고, flipPhase 로 CD 가 뒤집히며 바뀌는 효과를 줍니다.
 *
 * @param {string} id - 섹션 id (예: 'about')
 * @param {string} title - 섹션 제목 (tabs 가 있으면 화면에는 안 보이고 화면 읽기 프로그램용)
 * @param {object} titleSx - 제목 · 탭 글씨 스타일
 * @param {DiscItem[]} items - CD 목록 (비어 있으면 emptyText)
 * @param {{ bg: string, ink: string, inkSub: string, line: string, rule: string, accent?: string }} colors - 배경 · 글씨 · 반원 선 · 정보표 줄 · 포인트(진행 점 · 고른 탭) 색
 * @param {number} [stepVh] - CD 한 장 넘기는 스크롤 길이(vh) [기본값: 65]
 * @param {'md' | 'lg'} [panelFrom] - 왼쪽 위 정보표가 보이기 시작하는 화면 너비 [기본값: 'md']
 * @param {boolean} [hasPanel] - 왼쪽 위 정보표(제목 · 번호 · 밑줄) 표시 여부 [기본값: true]
 * @param {DiscTabs} [tabs] - 제목 자리 탭
 * @param {'out' | 'in' | null} [flipPhase] - CD 뒤집기: 'out' 옆으로 돌아 사라짐 → (묶음 교체) → 'in' 반대쪽에서 돌아 나타남
 * @param {string} [emptyText] - CD 가 없을 때 가운데 안내 문구
 */
function DiscCarousel({ id, title, titleSx, items, colors, stepVh = 65, panelFrom = 'md', hasPanel = true, tabs, flipPhase = null, emptyText = '' }) {
  const count = items.length
  const { sectionRef, setCardRef, activeIndex, goTo } = useStickyCarousel(count)
  const [hoveredIndex, setHoveredIndex] = useState(null)
  // 마우스를 올린 CD 가 있으면 그 설명, 없으면 가운데 CD 설명
  const shownIndex = Math.min(hoveredIndex ?? activeIndex, Math.max(count - 1, 0))
  const shown = items[shownIndex]
  const counter = `${String(shownIndex + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`
  const titleId = `${id}-title`
  // 설명을 CD 위 · 아래로 나눠 보여주는 묶음인지 (About Me)
  const hasTopText = items.some((item) => item.descriptionTop)
  /** 설명이 바뀔 때 살짝 떠오르며 나타나는 효과 */
  const fadeInSx = {
    animation: 'disc-desc-in 0.45s ease both',
    '@keyframes disc-desc-in': { from: { opacity: 0, transform: 'translate3d(0, 12px, 0)' }, to: { opacity: 1, transform: 'none' } },
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  }
  const labelSx = { fontFamily: DISPLAY_FONT, fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: colors.inkSub, mb: 1.25 }

  return (
    <Box
      ref={sectionRef}
      component="section"
      id={id}
      aria-roledescription="carousel"
      aria-labelledby={titleId}
      sx={{ position: 'relative', height: `calc(100svh + ${Math.max(count - 1, 0) * stepVh}vh)`, bgcolor: colors.bg }}
    >
      {/* 화면에 고정되는 무대 */}
      <Box sx={{ position: 'sticky', top: 0, height: '100svh', overflow: 'hidden' }}>
        {/* 위 가운데: 섹션 제목, 또는 나란한 탭 */}
        <Box sx={{ position: 'absolute', zIndex: 20, top: { xs: 56, sm: 64 }, left: 0, right: 0, textAlign: 'center' }}>
          <Box component="h2" id={titleId} sx={tabs ? SR_ONLY_SX : { m: 0, ...titleSx }}>
            {title}
          </Box>
          {tabs && <DiscTabBar tabs={tabs} titleSx={titleSx} colors={colors} />}
        </Box>

        {/* 왼쪽 위 정보표 (참고 사이트의 제목 + 가는 줄 표). 넓은 화면만, 가운데 CD 왼쪽 가까이 */}
        {hasPanel && shown && <Box sx={{ display: { xs: 'none', [panelFrom]: 'block' }, position: 'absolute', zIndex: 20, ...PANEL_POSITION_SX, width: PANEL_WIDTH, color: colors.ink }}>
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
          {/* 정보표 아래 설명 (참고 사이트처럼 왼쪽에) */}
          {shown.details && <Box key={`details-${shown.key}`} sx={{ mt: 2, ...fadeInSx }}>{shown.details}</Box>}
        </Box>}

        {/* CD 가 없을 때: 가운데 안내 */}
        {count === 0 && (
          <Box role="status" sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 3, textAlign: 'center', color: colors.inkSub }}>
            {emptyText}
          </Box>
        )}

        {/* 설명 윗부분 (CD 위): 제목 바로 아래 */}
        {hasTopText && shown && (
          <Box
            key={`top-${shown.key}`}
            aria-live="polite"
            sx={{ position: 'absolute', zIndex: 20, top: { xs: 112, sm: 140 }, left: 0, right: 0, mx: 'auto', px: { xs: 2.5, sm: 4 }, maxWidth: { xs: '100%', lg: 'min(760px, calc(100% - 680px))' }, textAlign: 'center', color: colors.ink, ...fadeInSx }}
          >
            <Box sx={labelSx}>{shown.label}</Box>
            {shown.descriptionTop}
          </Box>
        )}

        {/* CD 무대: 제목(+ 위 설명) 아래 ~ 아래 설명 위 */}
        {count > 0 && (
          <Box
            component="ol"
            sx={{
              m: 0,
              p: 0,
              listStyle: 'none',
              position: 'absolute',
              left: 0,
              right: 0,
              top: hasTopText ? { xs: '25%', sm: 'max(27%, 236px)' } : '12%', // 위 설명 자리 확보 (낮은 화면에서도 최소 236px)
              bottom: hasTopText ? { xs: '30%', sm: '27%' } : { xs: '36%', sm: '32%' },
            }}
          >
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
                  sx={{ position: 'absolute', top: '50%', left: '50%', width: hasTopText ? DISC_WIDTH_WITH_TOP_TEXT : DISC_WIDTH, transform: 'translate3d(-50%, -50%, 0)', willChange: 'transform, opacity' }}
                >
                  {/* 뒤집기 효과 (li 의 위치 transform 과 따로) */}
                  <Box sx={flipPhase ? FLIP_SX[flipPhase] : undefined}>
                    <Box
                      {...(isLink ? { component: Link, to: item.to } : { component: 'button', type: 'button', onClick: () => goTo(i) })}
                      aria-label={isLink ? `${item.label} 자세히 보기` : `${item.label} 보기`}
                      onFocus={() => setHoveredIndex(i)}
                      onBlur={() => setHoveredIndex(null)}
                      sx={{ display: 'block', width: '100%', p: 0, border: 0, background: 'none', cursor: 'pointer', color: 'inherit', textDecoration: 'none', borderRadius: '50%', WebkitTapHighlightColor: 'transparent', '&:focus-visible': { outline: 'none' } }}
                    >
                      <CdDisc background={item.art.background} image={item.art.image} imageAlt={item.art.imageAlt} isClear={item.art.isClear} isHighlighted={hoveredIndex === i}>
                        {item.art.content}
                      </CdDisc>
                    </Box>
                  </Box>
                </Box>
              )
            })}
          </Box>
        )}

        {/* CD 아래 배경: 설명 (스크롤로 가운데 온 CD, 또는 마우스를 올린 CD). 위 · 아래로 나누는 묶음은 아랫부분만 */}
        {shown && (
          <Box
            key={shown.key}
            aria-live={hasTopText ? undefined : 'polite'}
            sx={{ position: 'absolute', zIndex: 20, left: { xs: 20, sm: 32 }, right: { xs: 20, sm: 32 }, bottom: { xs: 84, sm: 100 }, textAlign: 'center', color: colors.ink, ...fadeInSx }}
          >
            {/* 설명이 왼쪽 정보표로 가는 묶음은 넓은 화면에서 여기서 숨기고 버튼만 */}
            <Box sx={shown.details && hasPanel ? { display: { xs: 'block', [panelFrom]: 'none' } } : undefined}>
              {!hasTopText && <Box sx={labelSx}>{shown.label}</Box>}
              {shown.description}
            </Box>
            {shown.actions && <Box sx={{ mt: { xs: 1.5, sm: 2 } }}>{shown.actions}</Box>}
          </Box>
        )}

        {/* 아래: 이전 / 진행 점 / 다음 */}
        {count > 1 && (
          <Box sx={{ position: 'absolute', zIndex: 20, left: 0, right: 0, bottom: { xs: 20, sm: 32 }, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
            <IconButton aria-label="이전" onClick={() => goTo(activeIndex - 1)} disabled={activeIndex === 0} sx={navButtonSx}>
              <ArrowBackRoundedIcon />
            </IconButton>
            <Box sx={{ display: 'flex', gap: 1 }} aria-hidden="true">
              {items.map((item, i) => (
                <Box key={item.key} sx={{ width: i === activeIndex ? 22 : 8, height: 8, borderRadius: 999, bgcolor: i === activeIndex ? (colors.accent ?? 'var(--heading-pink-strong)') : colors.rule, transition: 'width 0.3s ease, background-color 0.3s ease' }} />
              ))}
            </Box>
            <IconButton aria-label="다음" onClick={() => goTo(activeIndex + 1)} disabled={activeIndex === count - 1} sx={navButtonSx}>
              <ArrowForwardRoundedIcon />
            </IconButton>
          </Box>
        )}
      </Box>
    </Box>
  )
}

/**
 * 제목 자리 탭: 'About Me / Projects' 처럼 나란히 (참고 사이트의 Films · Television)
 * - 고른 탭은 포인트 색, 나머지는 옅게. 마우스를 올리면 색만 조금 진해짐 (크기 · 위치 변화 없음)
 */
function DiscTabBar({ tabs, titleSx, colors }) {
  return (
    <Box role="tablist" aria-label="보고 싶은 CD 고르기" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: { xs: 1.5, sm: 2.5 } }}>
      {tabs.options.map((option, i) => {
        const isActive = option.key === tabs.activeKey
        return (
          <Box key={option.key} sx={{ display: 'contents' }}>
            {i > 0 && <Box component="span" aria-hidden="true" sx={{ ...titleSx, ...TAB_FONT_SX, color: colors.rule }}>/</Box>}
            <Box
              component="button"
              type="button"
              role="tab"
              id={`disc-tab-${option.key}`}
              aria-selected={isActive}
              onClick={() => tabs.onChange(option.key)}
              sx={{
                ...titleSx,
                ...TAB_FONT_SX,
                p: 0,
                border: 0,
                background: 'none',
                cursor: isActive ? 'default' : 'pointer',
                color: isActive ? (colors.accent ?? 'var(--heading-pink-strong)') : colors.ink,
                opacity: isActive ? 1 : 0.32,
                transition: 'opacity 0.25s ease, color 0.25s ease',
                '&:hover': { opacity: isActive ? 1 : 0.6 },
                '&:focus-visible': { outline: `2px solid ${colors.ink}`, outlineOffset: 4, borderRadius: 1 },
              }}
            >
              {option.label}
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

/** 탭 글씨 크기: 섹션 제목보다 조금 작게 (두 개가 한 줄에 나란히 들어가도록) */
const TAB_FONT_SX = { fontSize: { xs: '1.6rem', sm: '2.2rem' }, lineHeight: 1.15 }

/** 화면에는 안 보이고 화면 읽기 프로그램만 읽는 글씨 */
const SR_ONLY_SX = { position: 'absolute', width: 1, height: 1, p: 0, m: -1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }

/** CD 뒤집기: 세로축(rotateY)으로 반 바퀴 돌아 옆으로 사라졌다가, 반대쪽에서 돌아 나타남 */
const FLIP_DURATION = { out: 0.28, in: 0.36 }
const FLIP_SX = {
  out: {
    animation: `disc-flip-out ${FLIP_DURATION.out}s cubic-bezier(0.55, 0, 1, 0.45) both`,
    '@keyframes disc-flip-out': { from: { transform: 'perspective(900px) rotateY(0deg)', opacity: 1 }, to: { transform: 'perspective(900px) rotateY(90deg)', opacity: 0.4 } },
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  },
  in: {
    animation: `disc-flip-in ${FLIP_DURATION.in}s cubic-bezier(0, 0.55, 0.45, 1) both`,
    '@keyframes disc-flip-in': { from: { transform: 'perspective(900px) rotateY(-90deg)', opacity: 0.4 }, to: { transform: 'perspective(900px) rotateY(0deg)', opacity: 1 } },
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  },
}
/** 뒤집기 단계 길이(ms): 탭을 바꾸는 쪽(HomeDiscSection)에서 단계를 넘길 때 사용 */
export const FLIP_MS = { out: FLIP_DURATION.out * 1000, in: FLIP_DURATION.in * 1000 }

/** CD 크기: 위 · 아래 설명이 있는 묶음(About Me)은 설명 자리만큼 조금 작게 */
const DISC_WIDTH_WITH_TOP_TEXT = { xs: '66vw', sm: 'min(40vh, 420px)' }
const DISC_WIDTH = { xs: '72vw', sm: 'min(46vh, 460px)' }

/** 왼쪽 위 정보표 너비 */
const PANEL_WIDTH = 280

/**
 * 정보표 위치
 * - 기본: 왼쪽 위 구석
 * - 1440px 이상: 제목 바로 아래, 가운데 CD(지름 min(46vh, 460px) × 확대 1.12) 왼쪽 끝에서 40px 떨어진 곳 → CD 와 가깝게.
 *   더 내리면 왼쪽 옆 CD 와 겹치므로 제목 바로 아래까지만
 */
const PANEL_POSITION_SX = {
  top: 76,
  left: 32,
  '@media (min-width: 1440px)': { top: 112, left: `max(32px, calc(50% - min(25.8vh, 258px) - ${PANEL_WIDTH}px - 40px))` },
}

/** 이전/다음 버튼: 흰 동그라미 (크기 변화 없이 색만) */
const navButtonSx = {
  width: 44,
  height: 44,
  bgcolor: '#FFFFFF',
  color: '#231815',
  border: '1px solid rgba(59, 36, 20, 0.12)',
  '&:hover': { bgcolor: 'var(--pastel-sky-light)' },
  '&.Mui-disabled': { bgcolor: 'rgba(255, 255, 255, 0.5)', color: 'rgba(28, 31, 51, 0.3)' },
}

export default DiscCarousel
