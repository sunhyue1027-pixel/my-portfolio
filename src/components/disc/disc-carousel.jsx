import { Link } from 'react-router'
import Box from '@mui/material/Box'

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
 * @property {() => void} [onOpen] - 있으면 가운데 CD 를 누를 때 실행 (예: 프로필 창 열기)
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
 * - 화면이 고정된 채 세로로 스크롤하면 CD 가 완만한 선을 따라 넘어가고 (다음 CD 는 오른쪽 위에서 내려옴), 가운데 CD 가 살짝 커집니다. (useStickyCarousel)
 * - 스크롤해서 가운데 온 CD 의 설명이 CD 아래 배경에 써지고, 왼쪽 위 정보표도 바뀝니다.
 * - 스크롤해서 CD 차례(가운데)가 되면 둘레에 흰 손그림 선이 그려집니다. (마우스를 올려도 바뀌지 않음)
 * - CD 는 스크롤로만 넘어갑니다. 가운데 CD 에 주소(to)가 있으면 그 페이지로, onOpen 이 있으면 창을 엽니다.
 * - tabs 가 있으면 제목 대신 탭이 나란히 보이고, flipPhase 로 CD 가 뒤집히며 바뀌는 효과를 줍니다.
 *
 * @param {string} id - 섹션 id (예: 'about')
 * @param {string} title - 섹션 제목 (tabs 가 있으면 화면에는 안 보이고 화면 읽기 프로그램용)
 * @param {object} titleSx - 제목 · 탭 글씨 스타일
 * @param {DiscItem[]} items - CD 목록 (비어 있으면 emptyText)
 * @param {{ bg: string, ink: string, inkSub: string, rule: string, accent?: string }} colors - 배경 · 글씨 · 정보표 줄 · 포인트(고른 탭) 색
 * @param {number} [stepVh] - CD 한 장 넘기는 스크롤 길이(vh) [기본값: 100 — 천천히 넘어가도록 길게]
 * @param {'md' | 'lg'} [panelFrom] - 왼쪽 위 정보표가 보이기 시작하는 화면 너비 [기본값: 'md']
 * @param {boolean} [hasPanel] - 왼쪽 위 정보표(제목 · 번호 · 밑줄) 표시 여부 [기본값: true]
 * @param {DiscTabs} [tabs] - 제목 자리 탭
 * @param {'out' | 'in' | null} [flipPhase] - CD 뒤집기: 'out' 옆으로 돌아 사라짐 → (묶음 교체) → 'in' 반대쪽에서 돌아 나타남
 * @param {string} [emptyText] - CD 가 없을 때 가운데 안내 문구
 * @param {'line' | 'zoom'} [layout] - CD 넘김 방식: line 옆으로 (About Me) / zoom 확대되며 넘어감 (Projects) [기본값: 'line']
 * @param {boolean} [hasLabel] - CD 아래 설명 위 작은 이름 라벨 표시 여부 [기본값: true]
 */
function DiscCarousel({ id, title, titleSx, items, colors, stepVh = 100, panelFrom = 'md', hasPanel = true, hasLabel = true, tabs, flipPhase = null, emptyText = '', layout = 'line' }) {
  const count = items.length
  const { sectionRef, setCardRef, activeIndex } = useStickyCarousel(count, layout)
  // 스크롤해서 가운데 온 CD 의 설명 · 정보 (마우스를 올려도 바뀌지 않음)
  const shownIndex = Math.min(activeIndex, Math.max(count - 1, 0))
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
      data-page="pinned" // 한 화면씩 넘기기(usePageSnap): 안에서는 CD 를 한 장씩, 첫 · 마지막 CD 에서 화면이 넘어감
      aria-roledescription="carousel"
      aria-labelledby={titleId}
      sx={{ position: 'relative', height: `calc(100svh + ${Math.max(count - 1, 0) * stepVh}vh)`, bgcolor: colors.bg }}
    >
      {/* 화면에 고정되는 무대 (--disc: CD 지름, 설명 · 정보표 위치도 이 값에 맞춤) */}
      <Box sx={{ position: 'sticky', top: 0, height: '100svh', overflow: 'hidden', '--disc': DISC_SIZE, '--cy': CENTER_Y }}>
        {/* 위 가운데: 섹션 제목, 또는 나란한 탭 */}
        {/* 휴대폰: 탭을 CD 쪽으로 내려서 탭 · 설명 · CD 가 한 덩어리로 화면 가운데 오게 (위 빈 공간 줄임) */}
        <Box sx={{ position: 'absolute', zIndex: 20, top: { xs: `max(56px, calc(var(--cy) - var(--disc) * 0.56 - 112px))`, sm: 64 }, left: 0, right: 0, textAlign: 'center' }}>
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
        </Box>}

        {/* CD 가 없을 때: 가운데 안내 */}
        {count === 0 && (
          <Box role="status" sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 3, textAlign: 'center', color: colors.inkSub }}>
            {emptyText}
          </Box>
        )}

        {/* 설명 윗부분: 가운데 CD 바로 위에 붙여서 */}
        {hasTopText && shown && (
          <Box
            key={`top-${shown.key}`}
            aria-live="polite"
            sx={{ position: 'absolute', zIndex: 20, bottom: `calc(100% - var(--cy) + ${TEXT_OFFSET_TOP})`, left: 0, right: 0, mx: 'auto', px: { xs: 2.5, sm: 4 }, maxWidth: TEXT_MAX_WIDTH, textAlign: 'center', color: colors.ink, ...fadeInSx }}
          >
            {shown.descriptionTop}
          </Box>
        )}

        {/* CD 무대: 화면 전체, CD 중심은 --cy 높이 */}
        {count > 0 && (
          <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', position: 'absolute', inset: 0 }}>
            {items.map((item, i) => {
              const isActive = i === activeIndex
              const isLink = isActive && item.to
              const canOpen = isActive && !item.to && item.onOpen
              return (
                <Box
                  component="li"
                  key={item.key}
                  ref={setCardRef(i)}
                  aria-roledescription="slide"
                  aria-label={`${i + 1} / ${count} ${item.label}`}
                  sx={{ position: 'absolute', top: 'var(--cy)', left: '50%', width: 'var(--disc)', transform: 'translate3d(-50%, -50%, 0)', willChange: 'transform, opacity' }}
                >
                  {/* 탭 전환 효과 (li 의 위치 transform 과 따로): 가운데(시작) CD 만 대각선으로 뒤집히고, 나머지는 살짝 흐려졌다 나타남 */}
                  <Box sx={flipPhase ? (isActive ? FLIP_SX : FADE_SX)[flipPhase] : undefined}>
                    {/* CD 는 스크롤로만 넘김 (옆 CD 를 눌러 넘기는 기능 없음).
                        가운데 CD 만 누를 수 있음: 주소(to)가 있으면 이동, onOpen 이 있으면 창 열기. 옆 CD 의 View 알약은 숨김 */}
                    <Box
                      {...(isLink
                        ? { component: Link, to: item.to, 'aria-label': `${item.label} 자세히 보기` }
                        : canOpen
                          ? { component: 'button', type: 'button', onClick: item.onOpen, 'aria-label': `${item.label} 자세히 보기` }
                          : { component: 'div' })}
                      sx={{
                        display: 'block', width: '100%', p: 0, border: 0, background: 'none', cursor: isLink || canOpen ? 'pointer' : 'default', color: 'inherit', textDecoration: 'none', borderRadius: '50%', WebkitTapHighlightColor: 'transparent',
                        '&:focus-visible': { outline: `2px solid ${colors.ink}`, outlineOffset: 6 },
                        '& [data-disc-pill]': { opacity: isActive ? 1 : 0, transition: 'opacity 0.3s ease' },
                      }}
                    >
                      {/* 흰 손그림 둘레 선: 스크롤해서 이 CD 차례(가운데)가 되면 그려짐 */}
                      <CdDisc background={item.art.background} image={item.art.image} imageAlt={item.art.imageAlt} isClear={item.art.isClear} isHighlighted={isActive}>
                        {item.art.content}
                      </CdDisc>
                    </Box>
                  </Box>
                </Box>
              )
            })}
          </Box>
        )}

        {/* CD 아래 배경: 스크롤로 가운데 온 CD 의 설명 (위 · 아래로 나누는 묶음은 아랫부분만) + 버튼 */}
        {shown && (
          <Box
            key={shown.key}
            aria-live={hasTopText ? undefined : 'polite'}
            sx={{ position: 'absolute', zIndex: 20, left: 0, right: 0, mx: 'auto', px: { xs: 2.5, sm: 4 }, maxWidth: TEXT_MAX_WIDTH, top: `calc(var(--cy) + ${TEXT_OFFSET_BOTTOM})`, textAlign: 'center', color: colors.ink, ...fadeInSx }}
          >
            {/* 작은 이름 라벨: 정보표에 이름이 있는 넓은 화면에서는 숨김 */}
            {!hasTopText && hasLabel && <Box sx={{ ...labelSx, ...(hasPanel ? { display: { xs: 'block', [panelFrom]: 'none' } } : null) }}>{shown.label}</Box>}
            {shown.description}
            {shown.actions && <Box sx={{ mt: { xs: 1.5, sm: 2 } }}>{shown.actions}</Box>}
          </Box>
        )}

        {/* 오른쪽 아래: 스크롤(휴대폰은 밀기)로 CD 를 넘긴다는 안내 + 지금 몇 번째인지 */}
        {count > 1 && <ScrollHint counter={counter} isLast={shownIndex === count - 1} colors={colors} />}
      </Box>
    </Box>
  )
}

/**
 * 스크롤 안내: 넓은 화면은 오른쪽 가운데(세로로), 휴대폰은 맨 아래 가운데 한 줄 (CD · 아래 글씨와 겹치지 않게)
 * - 마우스가 있는 화면: 마우스 그림 안 휠 점이 아래로 굴러가고 SCROLL
 * - 터치 화면: 위로 올라가는 화살표 + SWIPE UP
 * - 마지막 CD 에서는 NEXT ↓ (한 번 더 스크롤하면 섹션 밖으로)
 * - 장식이라 화면 낭독기에는 숨김 (CD 번호는 각 CD 의 aria-label 에 있음)
 */
function ScrollHint({ counter, isLast, colors }) {
  const hintText = { fontFamily: DISPLAY_FONT, fontSize: { xs: 11, sm: 12 }, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: colors.ink, whiteSpace: 'nowrap' }
  const pointerOnly = { '@media (hover: none)': { display: 'none' } }
  const touchOnly = { display: 'none', '@media (hover: none)': { display: 'block' } }
  const noMotion = { '@media (prefers-reduced-motion: reduce)': { animation: 'none' } }
  return (
    <Box aria-hidden="true" sx={{ position: 'absolute', zIndex: 20, left: { xs: 0, sm: 'auto' }, right: { xs: 0, sm: 28 }, bottom: { xs: 10, sm: 'auto' }, top: { xs: 'auto', sm: '50%' }, transform: { xs: 'none', sm: 'translateY(-50%)' }, px: { sm: 1.25 }, py: { sm: 1.75 }, borderRadius: 999, bgcolor: { sm: 'rgba(255, 255, 255, 0.88)' }, backdropFilter: { sm: 'blur(6px)' }, boxShadow: { sm: '0 6px 18px rgba(35, 24, 21, 0.15)' }, display: 'flex', flexDirection: { xs: 'row', sm: 'column' }, justifyContent: 'center', alignItems: 'center', gap: { xs: 1, sm: 0.75 }, color: colors.ink, pointerEvents: 'none' }}>
      {/* 마우스: 둥근 몸통 + 아래로 굴러가는 휠 점 */}
      <Box sx={{ display: { xs: 'none', sm: 'block' }, ...pointerOnly, position: 'relative', width: 26, height: 40, border: `2.5px solid ${colors.ink}`, borderRadius: '14px' }}>
        <Box
          sx={{
            position: 'absolute', left: '50%', top: 7, width: 4, height: 8, ml: '-2px', borderRadius: '2px', bgcolor: colors.ink,
            animation: 'disc-hint-wheel 1.6s ease-in-out infinite',
            '@keyframes disc-hint-wheel': { '0%': { opacity: 0, transform: 'translateY(-2px)' }, '30%': { opacity: 1 }, '80%, 100%': { opacity: 0, transform: 'translateY(10px)' } },
            ...noMotion,
          }}
        />
      </Box>
      {/* 터치: 위로 올라가는 화살표 (손가락으로 위로 밀면 다음 CD) */}
      <Box
        sx={{
          ...touchOnly, fontSize: { xs: 16, sm: 24 }, lineHeight: 1, fontWeight: 800,
          animation: 'disc-hint-swipe 1.6s ease-in-out infinite',
          '@keyframes disc-hint-swipe': { '0%': { opacity: 0, transform: 'translateY(8px)' }, '40%': { opacity: 1 }, '90%, 100%': { opacity: 0, transform: 'translateY(-8px)' } },
          ...noMotion,
        }}
      >
        ↑
      </Box>
      <Box sx={hintText}>
        {isLast ? (
          'Next ↓'
        ) : (
          <>
            <Box component="span" sx={pointerOnly}>Scroll</Box>
            <Box component="span" sx={touchOnly}>Swipe up</Box>
          </>
        )}
      </Box>
      <Box sx={{ ...hintText, color: colors.inkSub, letterSpacing: '0.12em' }}>{counter}</Box>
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

/**
 * 탭 전환 효과
 * - 가운데(시작) CD: 오른쪽 위 ↔ 왼쪽 아래 대각선 축(rotate3d(1, 1, 0))으로 돌아 사라졌다가, 반대쪽에서 돌아 나타남 (참고 사이트처럼)
 * - 나머지 CD: 뒤집히지 않고 살짝 흐려졌다 나타남
 */
// 한 바퀴(360°) 돌며 바뀜: 지금 CD 가 3/4 바퀴(270°) 돌아 옆면이 된 순간 새 CD 로 바뀌고, 남은 1/4 바퀴(-90° → 0°)로 새 CD 앞면이 나타남
// 뒤집히는 동안 살짝 떠오르듯 커졌다가(1.08배) 제자리로, 옆 CD 는 잠깐 사라져서 가운데 CD 뒤집기에 눈이 가게
const FLIP_DURATION = { out: 0.85, in: 0.55 }
const FLIP_SX = {
  out: {
    animation: `disc-flip-out ${FLIP_DURATION.out}s cubic-bezier(0.45, 0, 0.85, 0.6) both`,
    '@keyframes disc-flip-out': { from: { transform: 'perspective(1200px) rotate3d(1, 1, 0, 0deg) scale(1)' }, to: { transform: 'perspective(1200px) rotate3d(1, 1, 0, 270deg) scale(1.08)' } },
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  },
  in: {
    animation: `disc-flip-in ${FLIP_DURATION.in}s cubic-bezier(0.1, 0.5, 0.4, 1) both`,
    '@keyframes disc-flip-in': { from: { transform: 'perspective(1200px) rotate3d(1, 1, 0, -90deg) scale(1.08)' }, to: { transform: 'perspective(1200px) rotate3d(1, 1, 0, 0deg) scale(1)' } },
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  },
}
const FADE_SX = {
  out: { opacity: 0, transition: `opacity ${FLIP_DURATION.out * 0.7}s ease` },
  in: {
    animation: `disc-fade-in ${FLIP_DURATION.in}s ease both`,
    '@keyframes disc-fade-in': { '0%, 40%': { opacity: 0 }, '100%': { opacity: 1 } },
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  },
}
/** 전환 단계 길이(ms): 탭을 바꾸는 쪽(HomeDiscSection)에서 단계를 넘길 때 사용 */
export const FLIP_MS = { out: FLIP_DURATION.out * 1000, in: FLIP_DURATION.in * 1000 }

/**
 * CD 지름: About Me · Projects 똑같이 (휴대폰은 화면 너비 기준)
 * - 화면이 낮으면 아래 설명 · 버튼(약 136px)이 화면 안에 들어오도록 작게: (화면 아래쪽 49% - 136px) ÷ 0.64
 */
const DISC_SIZE = { xs: 'min(86vw, 43svh)', sm: 'min(54vh, 580px, calc(76.5vh - 212px))' }

/** CD 중심 높이 (화면 높이 대비): 참고 사이트처럼 거의 가운데. 휴대폰은 조금 위로 → 긴 설명이 아래 SWIPE UP 안내와 겹치지 않게 */
const CENTER_Y = { xs: '46%', sm: '51%' }

/**
 * 가운데 CD 중심 → 위 · 아래 설명까지 거리 (CD 에 가깝게)
 * - 위: 비스듬한 CD 의 윗부분은 실제로 낮아 보여서 확대된 반지름(0.56) 정도
 * - 아래: 흰 둘레 선이 아래로 더 내려오므로 선 자리까지
 */
const TEXT_OFFSET_TOP = 'var(--disc) * 0.56 + 4px'
const TEXT_OFFSET_BOTTOM = 'var(--disc) * 0.64 + 4px'

/** 위 · 아래 설명 너비: 오른쪽 위 · 왼쪽 아래 옆 CD 와 겹치지 않게 가운데에만 */
const TEXT_MAX_WIDTH = { xs: '100%', sm: 600 }

/** 왼쪽 위 정보표 너비 */
const PANEL_WIDTH = 280

/**
 * 정보표 위치: 왼쪽 위 (참고 사이트처럼. 다음 CD 는 오른쪽 위, 지난 CD 는 왼쪽 아래라 비어 있는 자리)
 * - 기본: 왼쪽 위 구석
 * - 1440px 이상: 탭 바로 아래, 가운데 CD 왼쪽 끝에서 40px 떨어진 곳 → CD 와 가깝게
 */
const PANEL_POSITION_SX = {
  top: 76,
  left: 32,
  '@media (min-width: 1440px)': { top: 112, left: `max(32px, calc(50% - var(--disc) * 0.56 - ${PANEL_WIDTH}px - 40px))` },
}

export default DiscCarousel
