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
 * - 화면이 고정된 채 세로로 스크롤하면 CD 가 완만한 선을 따라 넘어갑니다. 다음 CD 는 오른쪽 위, 지난 CD 는 왼쪽 아래에 늘 조금씩 보임 (useStickyCarousel)
 * - 가운데 CD 의 이름 · 설명은 화면 왼쪽 위 줄 노트에 큰 글씨로 적힘 (참고 사이트의 왼쪽 위 정보표 자리)
 * - 가운데 온 CD 둘레에 가는 검은 손그림 선. 마우스를 올리면 CD 는 그대로, 둘레 선만 돎 (CdDisc)
 * - 가운데 CD 에 마우스를 올리면 CD 가 마우스를 따라 살짝 움직임 (마우스가 있는 화면만)
 * - CD 는 스크롤로만 넘어갑니다. 가운데 CD 에 주소(to)가 있으면 그 페이지로, onOpen 이 있으면 창을 엽니다.
 * - tabs 가 있으면 제목 대신 탭이 나란히 보이고, flipPhase 로 CD 가 뒤집히며 바뀌는 효과를 줍니다.
 *
 * @param {string} id - 섹션 id (예: 'about')
 * @param {string} title - 섹션 제목 (tabs 가 있으면 화면에는 안 보이고 화면 읽기 프로그램용)
 * @param {object} titleSx - 제목 · 탭 글씨 스타일
 * @param {DiscItem[]} items - CD 목록 (비어 있으면 emptyText)
 * @param {{ bg: string, ink: string, inkSub: string, rule: string, accent?: string }} colors - 배경 · 글씨 · 노트 줄 · 포인트(고른 탭) 색
 * @param {number} [stepVh] - CD 한 장 넘기는 스크롤 길이(vh) [기본값: 100 — 천천히 넘어가도록 길게]
 * @param {DiscTabs} [tabs] - 제목 자리 탭
 * @param {'out' | 'in' | null} [flipPhase] - CD 뒤집기: 'out' 옆으로 돌아 사라짐 → (묶음 교체) → 'in' 반대쪽에서 돌아 나타남
 * @param {string} [emptyText] - CD 가 없을 때 가운데 안내 문구
 * @param {'line' | 'zoom'} [layout] - CD 넘김 방식: line 옆으로 (About Me) / zoom 보던 CD 가 확대되며 사라짐 (Projects) [기본값: 'line']
 */
function DiscCarousel({ id, title, titleSx, items, colors, stepVh = 100, tabs, flipPhase = null, emptyText = '', layout = 'line' }) {
  const count = items.length
  const { sectionRef, setCardRef, activeIndex } = useStickyCarousel(count, layout)
  // 스크롤해서 가운데 온 CD 의 설명 · 정보
  const shownIndex = Math.min(activeIndex, Math.max(count - 1, 0))
  const shown = items[shownIndex]
  const counter = `${String(shownIndex + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`
  const titleId = `${id}-title`
  /** 노트가 바뀔 때 살짝 떠오르며 나타나는 효과 */
  const fadeInSx = {
    animation: 'disc-desc-in 0.45s ease both',
    '@keyframes disc-desc-in': { from: { opacity: 0, transform: 'translate3d(0, 12px, 0)' }, to: { opacity: 1, transform: 'none' } },
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  }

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
      {/* 화면에 고정되는 무대 (--disc: CD 지름, --cx · --cy: 가운데 CD 중심) */}
      <Box sx={{ position: 'sticky', top: 0, height: '100svh', overflow: 'hidden', '--disc': DISC_SIZE, '--cx': CENTER_X, '--cy': CENTER_Y }}>
        {/* 위 가운데: 섹션 제목, 또는 나란한 탭 */}
        <Box sx={{ position: 'absolute', zIndex: 20, top: { xs: 52, sm: 64 }, left: { xs: 0, md: 'min(440px, 31vw)' }, right: 0, textAlign: 'center' }}>
          <Box component="h2" id={titleId} sx={tabs ? SR_ONLY_SX : { m: 0, ...titleSx }}>
            {title}
          </Box>
          {tabs && <DiscTabBar tabs={tabs} titleSx={titleSx} colors={colors} />}
        </Box>

        {/* 왼쪽 위 줄 노트: 가운데 CD 의 이름 + 번호, 아래로 줄 친 노트처럼 큰 설명 글씨 (참고 사이트의 정보표 자리) */}
        {shown && (
          <Box key={shown.key} aria-live="polite" sx={{ position: 'absolute', zIndex: 20, ...NOTE_POSITION_SX, color: colors.ink, ...fadeInSx }}>
            <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, pb: { xs: 0.75, sm: 1 }, borderBottom: `1.5px solid ${colors.ink}` }}>
              <Box sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 22, sm: 30, lg: 36 }, lineHeight: 1.05, letterSpacing: '-0.02em', textTransform: 'uppercase', wordBreak: 'keep-all' }}>
                {shown.label}
              </Box>
              <Box sx={{ flexShrink: 0, fontFamily: DISPLAY_FONT, fontSize: { xs: 11, sm: 12 }, fontWeight: 800, letterSpacing: '0.16em', color: colors.inkSub }}>No. {counter}</Box>
            </Box>
            {/* 줄 노트: 글줄마다 아래에 가는 줄 (줄 간격 2em = 줄 무늬 간격) */}
            <Box
              sx={{
                fontSize: { xs: 15, sm: 18, lg: 20 },
                fontWeight: 600,
                lineHeight: 2,
                backgroundImage: `linear-gradient(to bottom, transparent calc(2em - 1px), ${colors.rule} calc(2em - 1px))`,
                backgroundSize: '100% 2em',
                pb: '1px',
              }}
            >
              {shown.description}
            </Box>
            {shown.actions && <Box sx={{ mt: { xs: 1.5, sm: 2 } }}>{shown.actions}</Box>}
          </Box>
        )}

        {/* CD 가 없을 때: 가운데 안내 */}
        {count === 0 && (
          <Box role="status" sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 3, textAlign: 'center', color: colors.inkSub }}>
            {emptyText}
          </Box>
        )}

        {/* CD 무대: 화면 전체, 가운데 CD 중심은 (--cx, --cy) */}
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
                  sx={{ position: 'absolute', top: 'var(--cy)', left: 'var(--cx)', width: 'var(--disc)', transform: 'translate3d(-50%, -50%, 0)', willChange: 'transform, opacity' }}
                >
                  {/* 탭 전환 효과 (li 의 위치 transform 과 따로): 가운데(시작) CD 만 대각선으로 뒤집히고, 나머지는 살짝 흐려졌다 나타남 */}
                  <Box sx={flipPhase ? (isActive ? FLIP_SX : FADE_SX)[flipPhase] : undefined}>
                    {/* 가운데 CD 만 누를 수 있음: 주소(to)가 있으면 이동, onOpen 이 있으면 창 열기. 옆 CD 의 View 알약은 숨김.
                        가운데 CD 에 마우스를 올리면 마우스를 따라 살짝 움직임 */}
                    <Box
                      {...(isLink
                        ? { component: Link, to: item.to, 'aria-label': `${item.label} 자세히 보기` }
                        : canOpen
                          ? { component: 'button', type: 'button', onClick: item.onOpen, 'aria-label': `${item.label} 자세히 보기` }
                          : { component: 'div' })}
                      onPointerMove={isActive ? followPointer : undefined}
                      onPointerLeave={resetFollow}
                      sx={{
                        display: 'block', width: '100%', p: 0, border: 0, background: 'none', cursor: isLink || canOpen ? 'pointer' : 'default', color: 'inherit', textDecoration: 'none', borderRadius: '50%', WebkitTapHighlightColor: 'transparent',
                        transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                        '&:focus-visible': { outline: `2px solid ${colors.ink}`, outlineOffset: 6 },
                        '& [data-disc-pill]': { opacity: isActive ? 1 : 0, transition: 'opacity 0.3s ease' },
                        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                      }}
                    >
                      {/* 가는 검은 손그림 둘레 선: 스크롤해서 이 CD 차례(가운데)가 되면 그려지고, 마우스를 올리면 선만 돎 */}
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

        {/* 오른쪽: 스크롤(휴대폰은 밀기)로 CD 를 넘긴다는 안내 + 지금 몇 번째인지 */}
        {count > 1 && <ScrollHint counter={counter} isLast={shownIndex === count - 1} colors={colors} />}
      </Box>
    </Box>
  )
}

/** 마우스를 따라 움직이는 정도: CD 크기 대비 (가운데에서 끝까지 옮기면 CD 의 FOLLOW 만큼) */
const FOLLOW = 0.14

/**
 * 가운데 CD 에 마우스를 올리면 CD 가 마우스 쪽으로 살짝 끌려옴 (마우스만, 손가락 터치는 제외)
 * - 기준은 움직이지 않는 li 의 위치 (CD 가 움직여도 계산이 흔들리지 않게)
 */
function followPointer(event) {
  if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const target = event.currentTarget
  const rect = target.closest('li').getBoundingClientRect()
  const dx = (event.clientX - (rect.left + rect.width / 2)) / rect.width
  const dy = (event.clientY - (rect.top + rect.height / 2)) / rect.height
  target.style.transform = `translate3d(${(dx * FOLLOW * rect.width).toFixed(1)}px, ${(dy * FOLLOW * rect.height).toFixed(1)}px, 0) rotate(${(dx * 6).toFixed(2)}deg)`
}
/** 마우스가 나가면 제자리로 */
function resetFollow(event) {
  event.currentTarget.style.transform = ''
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
 * CD 지름 (참고 사이트: 1440×900 화면에서 약 540px = 화면 높이의 60%)
 * - 휴대폰: 화면 너비 기준, 위 줄 노트 자리를 남기고
 */
const DISC_SIZE = { xs: 'min(78vw, 38svh)', sm: 'min(62vh, 640px, 46vw)' }

/** 가운데 CD 중심 (참고 사이트처럼 가운데보다 살짝 오른쪽). 휴대폰은 위 줄 노트 아래로 */
const CENTER_X = { xs: '50%', md: '52%' }
const CENTER_Y = { xs: '63%', sm: '52%' }

/** 왼쪽 위 줄 노트 자리 · 너비 (상단 메뉴 아래) */
const NOTE_POSITION_SX = {
  top: { xs: 100, sm: 112, md: 76 },
  left: { xs: 20, sm: 32, md: 36 },
  width: { xs: 'calc(100% - 40px)', sm: 'min(460px, calc(100% - 64px))', md: 'min(400px, 28vw)' },
}

export default DiscCarousel
