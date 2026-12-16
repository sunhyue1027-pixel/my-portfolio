import Box from '@mui/material/Box'

import { SILVER_CD } from '../disc/disc-gradients'
import DiscPill from '../disc/disc-pill'
import { usePortfolio } from '../../hooks/use-portfolio'
import { DISPLAY_FONT } from '../../theme/theme'

/** Pinterest 팔레트 (colors.css 와 같은 값) */
const INK = '#231815' // Java Brown: 글씨

/** 1번 Profile CD: 모든 CD 는 은빛으로 통일 (사용자 요청), 글씨는 진한 색 */
const PROFILE = { background: SILVER_CD, ink: INK }

/** 소개 섹션 id → 영문 제목 · CD 판 · 판 위 글씨 색 — 2 · 3 · 4번 CD */
const CHAPTERS = {
  'dev-story': { label: 'Design Story', background: SILVER_CD, ink: INK },
  philosophy: { label: 'Philosophy', background: SILVER_CD, ink: INK },
  personal: { label: 'Personal', background: SILVER_CD, ink: INK },
}

/** CD 판 위 큰 제목 (구멍 위쪽, 참고 사이트의 'Backrooms' 글씨 자리) */
function DiscTitle({ children, top = '17%', color = INK }) {
  return (
    <Box sx={{ position: 'absolute', top, left: '12%', right: '12%', textAlign: 'center', fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 22, sm: 'clamp(22px, 3.6vh, 34px)' }, lineHeight: 1.05, letterSpacing: '-0.02em', color }}>
      {children}
    </Box>
  )
}

/** 설명 글 (왼쪽 위 줄 노트에 적힘 — 글씨 크기 · 줄 간격은 노트가 정함) */
function DescriptionText({ children }) {
  return (
    <Box component="p" sx={{ m: 0, whiteSpace: 'pre-line', wordBreak: 'keep-all' }}>
      {children}
    </Box>
  )
}

/**
 * 홈 About Me 탭의 소개 CD 4장 (참고: a24.raviklaassens.com) — HomeDiscSection 의 DiscCarousel 에 넣을 목록
 * - Profile(영어 이름, 누르면 프로필 창) →Design Story → Philosophy → Personal
 * - CD 판은 모두 은빛 CD (SILVER_CD)
 * - 설명은 화면 왼쪽 위 줄 노트에 적힙니다. (DiscCarousel)
 * - 데이터는 PortfolioContext (About Me 기본 정보 + 소개 섹션)
 * @param {() => void} [onOpenProfile] - Profile(Elsie) CD 를 누르면 실행 (프로필 창 열기)
 * @returns {import('../disc/disc-carousel').DiscItem[]}
 */
export function useAboutDiscItems(onOpenProfile) {
  const { basicInfo, sections } = usePortfolio().aboutMeData

  return [
    {
      key: 'profile',
      label: 'Profile',
      art: {
        background: PROFILE.background,
        content: (
          <>
            {/* CD 에 적히는 글씨 (MY), 없으면 한글 이름 — 사진 · 캐릭터는 사용자 요청으로 뺌 */}
            <DiscTitle top="14%" color={PROFILE.ink}>{basicInfo.discName || basicInfo.name}</DiscTitle>
            {/* 누를 수 있다는 안내: 구멍 아래 작은 알약 버튼 모양 */}
            <DiscPill>View →</DiscPill>
          </>
        ),
      },
      // 가운데 온 이 CD 를 누르면 프로필 창(이름 · 경력 · 나이)이 열림
      onOpen: onOpenProfile,
      // Hero 한 줄 소개와 겹치지 않게 CD 전용 짧은 소개 (CD 아래에 한 번에)
      description: <DescriptionText>{basicInfo.discIntro || basicInfo.tagline}</DescriptionText>,
    },
    ...sections.map((section) => {
      const chapter = CHAPTERS[section.id] ?? { label: 'Story', background: BLUE_CD, ink: INK }
      return {
        key: section.id,
        label: chapter.label,
        art: {
          background: chapter.background,
          content: <DiscTitle color={chapter.ink}>{chapter.label}</DiscTitle>,
        },
        // 소개 섹션 CD(Design Story · Philosophy · Personal)는 위 · 아래로 나누지 않고 CD 아래에 한 번에
        description: <DescriptionText>{section.content}</DescriptionText>,
      }
    }),
  ]
}
