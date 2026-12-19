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
 * @property {string} description - 설명 글 (첫 문장은 왼쪽 위, 나머지는 오른쪽 아래 줄 노트)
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
 * - 마우스를 움직이면 CD 들이 제자리에서 마우스 쪽으로 살짝 기울어짐 (마우스가 있는 화면만)
 * - CD 는 스크롤로만 넘어갑니다. CD(가운데 · 옆 모두)에 주소(to)가 있으면 누를 때 그 페이지로, onOpen 이 있으면 창을 엽니다.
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
 */
function DiscCarousel({ id, title, titleSx, items, colors, stepVh = 100, tabs, flipPhase = null, emptyText = '' }) {
  const count = items.length
  const { sectionRef, setCardRef, activeIndex } = useStickyCarousel(count)
  // 스크롤해서 가운데 온 CD 의 설명 · 정보
  const shownIndex = Math.min(activeIndex, Math.max(count - 1, 0))
  const shown = items[shownIndex]
  const [noteTop, noteBottom] = splitNote(shown?.description)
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
      data-nav-reveal // 이 화면이 맨 위에 닿으면 브라운 상단 메뉴가 내려옴 (SEOEUN 로고 화면 삭제 후 여기로)
      data-page="pinned" // 한 화면씩 넘기기(usePageSnap): 안에서는 CD 를 한 장씩, 첫 · 마지막 CD 에서 화면이 넘어감
      aria-roledescription="carousel"
      aria-labelledby={titleId}
      sx={{ position: 'relative', height: `calc(100svh + ${Math.max(count - 1, 0) * stepVh}vh)`, bgcolor: colors.bg }}
    >
      {/* 화면에 고정되는 무대 (--disc: CD 지름, --cx · --cy: 가운데 CD 중심) */}
      {/* 마우스를 움직이면 CD 들이 제자리에서 마우스 쪽으로 살짝 기울어짐 (--tilt-x · --tilt-y: -1 ~ 1) */}
      <Box onPointerMove={tiltToPointer} onPointerLeave={resetTilt} sx={{ position: 'sticky', top: 0, height: '100svh', overflow: 'hidden', '--disc': DISC_SIZE, '--cx': CENTER_X, '--cy': CENTER_Y, '--tilt-x': 0, '--tilt-y': 0 }}>
        {/* 섹션 제목: About Me · Projects 탭은 브라운 상단 메뉴 가운데로 옮겨서(Navbar), 여기서는 화면 낭독기용 제목만 */}
        <Box component="h2" id={titleId} sx={tabs ? SR_ONLY_SX : { position: 'absolute', zIndex: 20, top: 64, left: 0, right: 0, m: 0, textAlign: 'center', ...titleSx }}>
          {title}
        </Box>

        {/* 왼쪽 위 줄 노트 (참고 사이트의 정보표 자리): 이름 아래 설명 문장은 모두 오른쪽 정렬, 얇은 명조체 */}
        {shown && (
          <Box sx={{ ...AFTER_INTRO_SX, position: 'absolute', inset: 0, zIndex: 20, pointerEvents: 'none' }}>
          <Box key={`top-${shown.key}`} aria-live="polite" sx={{ position: 'absolute', zIndex: 20, ...NOTE_TOP_SX, color: colors.ink, ...fadeInSx }}>
            <Box sx={{ pb: { xs: 0.5, sm: 0.75 }, backgroundImage: `linear-gradient(${colors.ink}, ${colors.ink})`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right bottom', ...RULE_DRAW_SX('1.5px'), fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 20, sm: 24, lg: 28 }, lineHeight: 1.05, letterSpacing: '-0.02em', textTransform: 'uppercase', wordBreak: 'keep-all' }}>
              {shown.label}
            </Box>
            {/* 설명 문장은 모두 노트의 오른쪽 끝에 붙여서 (참고 사이트 정보표처럼) */}
            {noteTop && <Box component="p" sx={{ m: 0, textAlign: 'right', ...linedSx(colors.rule) }}>{noteTop}</Box>}
            {noteBottom && <Box component="p" sx={{ m: 0, textAlign: 'right', ...linedSx(colors.rule) }}>{noteBottom}</Box>}
          </Box>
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
          <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', position: 'absolute', inset: 0, ...AFTER_INTRO_SX, 'html[data-intro-leaving] &': { opacity: 0, transform: 'translate3d(8%, -8%, 0) scale(0.92)' } }}>
            {items.map((item, i) => {
              const isActive = i === activeIndex
              // 가운데로 넘기지 않아도 옆 CD 를 누르면 바로 그 페이지로 (사용자 요청)
              const isLink = Boolean(item.to)
              const canOpen = !item.to && Boolean(item.onOpen)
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
                    {/* 가운데 · 옆 CD 모두 누를 수 있음: 주소(to)가 있으면 이동, onOpen 이 있으면 창 열기. 옆 CD 의 View 알약은 숨김.
                        가운데 CD 에 마우스를 올리면 마우스를 따라 살짝 움직임 */}
                    <Box
                      {...(isLink
                        ? { component: Link, to: item.to, 'aria-label': `${item.label} 자세히 보기` }
                        : canOpen
                          ? { component: 'button', type: 'button', onClick: item.onOpen, 'aria-label': `${item.label} 자세히 보기` }
                          : { component: 'div' })}
                      sx={{
                        display: 'block', width: '100%', p: 0, border: 0, background: 'none', cursor: isLink || canOpen ? 'pointer' : 'default', color: 'inherit', textDecoration: 'none', borderRadius: '50%', WebkitTapHighlightColor: 'transparent',
                        // 제자리에서 마우스 쪽으로 기울기 (위치는 그대로, 방향만 따라감)
                        transform: `perspective(1400px) rotateX(calc(var(--tilt-y) * ${-TILT_DEG}deg)) rotateY(calc(var(--tilt-x) * ${TILT_DEG}deg))`,
                        transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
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

      </Box>
    </Box>
  )
}

/**
 * 홈 턴테이블 인트로가 넘어가는 동안(html[data-intro-leaving])은 CD · 노트를 숨겼다가, 다 넘어가면 나타남
 * - CD 묶음은 오른쪽 위에서 살짝 미끄러져 들어옴 (ol 에서 transform 추가)
 */
const AFTER_INTRO_SX = {
  transition: 'opacity 0.6s ease 0.05s, transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
  'html[data-intro-leaving] &': { opacity: 0 },
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
}

/** 마우스 쪽으로 기우는 최대 각도 (도) */
const TILT_DEG = 12

/**
 * 마우스 위치(화면 가운데 기준 -1 ~ 1)를 무대에 적어 둠 → 모든 CD 가 제자리에서 그쪽으로 살짝 기울어짐 (참고 사이트)
 * - 마우스만 (손가락 터치는 제외), 움직임 줄이기 설정이면 안 함
 */
function tiltToPointer(event) {
  if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const stage = event.currentTarget
  stage.style.setProperty('--tilt-x', ((event.clientX / window.innerWidth - 0.5) * 2).toFixed(3))
  stage.style.setProperty('--tilt-y', ((event.clientY / window.innerHeight - 0.5) * 2).toFixed(3))
}
/** 마우스가 무대를 나가면 똑바로 */
function resetTilt(event) {
  event.currentTarget.style.setProperty('--tilt-x', '0')
  event.currentTarget.style.setProperty('--tilt-y', '0')
}

/**
 * 설명 글 → [왼쪽 위 문장, 오른쪽 아래 문장]
 * - 문장이 둘 이상이면 첫 문장은 노트 왼쪽 정렬, 나머지는 오른쪽 정렬
 * - 한 문장이면 줄바꿈 기준으로 첫 줄 / 나머지, 그것도 없으면 모두 왼쪽 위
 * @param {string} [text]
 * @returns {[string, string]}
 */
function splitNote(text) {
  if (typeof text !== 'string' || !text.trim()) return ['', '']
  const flat = text.trim()
  const sentences = flat.split(/(?<=[.!?。])\s+/)
  if (sentences.length > 1) return [sentences[0].replace(/\n/g, ' '), sentences.slice(1).join(' ').replace(/\n/g, ' ')]
  const lines = flat.split('\n')
  if (lines.length > 1) return [lines[0], lines.slice(1).join(' ')]
  return [flat, '']
}

/** 줄 노트 글씨체: 사이트 전체와 같음 (영문 Noto Serif · 한글 Pretendard Light) */
const NOTE_FONT = DISPLAY_FONT // 사이트 전체와 같은 명조

/**
 * 노트 줄이 오른쪽에서 왼쪽으로 그어지며 나타남 (참고 사이트: CD 가 넘어갈 때 정보표 줄이 새로 그어짐)
 * @param {string} height - 줄 무늬 한 칸 높이 (background-size 세로)
 */
const RULE_DRAW_SX = (height) => ({
  backgroundSize: `100% ${height}`,
  animation: `note-rule-${height === '2em' ? 'line' : 'title'} 0.7s cubic-bezier(0.22, 1, 0.36, 1) both`,
  [`@keyframes note-rule-${height === '2em' ? 'line' : 'title'}`]: { from: { backgroundSize: `0% ${height}` }, to: { backgroundSize: `100% ${height}` } },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
})

/** 줄 노트 글씨: 글줄마다 아래에 가는 줄 (줄 간격 2em = 줄 무늬 간격) */
const linedSx = (rule) => ({
  fontFamily: NOTE_FONT,
  fontSize: { xs: 14.5, sm: 16, lg: 17 },
  fontWeight: 400,
  letterSpacing: '-0.01em',
  lineHeight: 2,
  wordBreak: 'keep-all',
  backgroundImage: `linear-gradient(to bottom, transparent calc(2em - 1px), ${rule} calc(2em - 1px))`,
  backgroundRepeat: 'repeat-y',
  backgroundPosition: 'right top',
  ...RULE_DRAW_SX('2em'),
  pb: '1px',
})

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
 * CD 지름: 참고 사이트처럼 화면에 가득 (오른쪽 위 다음 CD 는 화면 밖으로 반쯤 잘림)
 * - 휴대폰: 화면 너비 기준, 위 · 아래 노트 자리를 남기고
 */
export const DISC_SIZE = { xs: 'min(82vw, 40svh)', sm: 'min(68vh, 720px, 48vw)' } // 전체적으로 크게 (1440×900 에서 약 610px)

/** 가운데 CD 중심 (참고 사이트처럼 가운데보다 살짝 오른쪽 · 아래) — 턴테이블 인트로도 같은 자리로 CD 를 들여보냄 */
export const CENTER_X = { xs: '50%', md: '52%' }
export const CENTER_Y = { xs: '57%', sm: '51%' }

/** 왼쪽 위 노트 (상단 메뉴 아래): 이름 + 설명 */
const NOTE_TOP_SX = {
  top: { xs: 60, sm: 72 },
  left: { xs: 20, sm: 32 },
  width: { xs: 'calc(100% - 40px)', sm: 'min(420px, calc(100% - 64px))', md: 'min(340px, 24vw)' },
}
export default DiscCarousel
