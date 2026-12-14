import Box from '@mui/material/Box'

import { BLUE_CD, BROWN_CD, RED_CD, SOIL_CD } from '../disc/disc-gradients'
import DiscPill from '../disc/disc-pill'
import { usePortfolio } from '../../hooks/use-portfolio'
import { DISPLAY_FONT } from '../../theme/theme'

/** Pinterest 팔레트 (colors.css 와 같은 값) */
const INK = '#231815' // Java Brown: 글씨
const CREAM = '#F5EFC6' // Transparent Yellow: 어두운 CD 위 글씨

/** 1번 Profile CD: Sceptre Red */
const PROFILE = { background: RED_CD, ink: CREAM }

/** 소개 섹션 id → 영문 제목 · CD 판 색 · 판 위 글씨 색 (어두운 CD 는 밝은 글씨) — 2 · 3 · 4번 CD */
const CHAPTERS = {
  'dev-story': { label: 'Design Story', background: BLUE_CD, ink: INK },
  philosophy: { label: 'Philosophy', background: SOIL_CD, ink: CREAM },
  personal: { label: 'Personal', background: BROWN_CD, ink: CREAM },
}

/** CD 판 위 큰 제목 (구멍 위쪽, 참고 사이트의 'Backrooms' 글씨 자리) */
function DiscTitle({ children, top = '17%', color = INK }) {
  return (
    <Box sx={{ position: 'absolute', top, left: '12%', right: '12%', textAlign: 'center', fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 22, sm: 'clamp(22px, 3.6vh, 34px)' }, lineHeight: 1.05, letterSpacing: '-0.02em', color }}>
      {children}
    </Box>
  )
}

/** 설명 글 (CD 아래 배경) */
function DescriptionText({ children }) {
  return (
    <Box component="p" sx={{ m: 0, mx: 'auto', maxWidth: 760, fontSize: { xs: 14, sm: 16, lg: 17 }, fontWeight: 500, lineHeight: { xs: 1.55, sm: 1.65 }, whiteSpace: 'pre-line', wordBreak: 'keep-all' }}>
      {children}
    </Box>
  )
}

/**
 * 홈 About Me 탭의 소개 CD 4장 (참고: a24.raviklaassens.com) — HomeDiscSection 의 DiscCarousel 에 넣을 목록
 * - Profile(영어 이름, 누르면 프로필 창) →Design Story → Philosophy → Personal
 * - CD 판은 진짜 CD 처럼 빛이 도는 그라데이션, 한 장에 한 색 (Sceptre Red · Cerulean Blue · Potting Soil · Java Brown)
 * - 모든 CD 의 설명은 위 · 아래로 나누지 않고 CD 아래에 한 번에 보입니다.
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
