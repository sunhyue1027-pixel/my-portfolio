import Box from '@mui/material/Box'

import DiscCarousel from '../disc/disc-carousel'
import profileCharacter from '../../assets/profile-character.svg'
import { usePortfolio } from '../../hooks/use-portfolio'
import { DISPLAY_FONT, HOME_TITLE_SX } from '../../theme/theme'

const INK = '#1C1F33'

/** 소개 섹션 id → 영문 제목 · CD 판 색 */
const CHAPTERS = {
  'dev-story': { label: 'Design Story', background: 'linear-gradient(150deg, #FFD6E0 0%, #FFC4CC 55%, #FFB3C2 100%)' },
  philosophy: { label: 'Philosophy', background: 'linear-gradient(150deg, #FFF1C2 0%, #FFE38F 60%, #FFD66B 100%)' },
  personal: { label: 'Personal', background: 'linear-gradient(150deg, #E8F4FD 0%, #A9D4F2 60%, #8EC5EC 100%)' },
}

/** CD 판 위 큰 제목 (구멍 위쪽, 참고 사이트의 'Backrooms' 글씨 자리) */
function DiscTitle({ children, top = '17%' }) {
  return (
    <Box sx={{ position: 'absolute', top, left: '12%', right: '12%', textAlign: 'center', fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 22, sm: 'clamp(22px, 3.6vh, 34px)' }, lineHeight: 1.05, letterSpacing: '-0.02em', color: INK }}>
      {children}
    </Box>
  )
}

/** CD 판 아래쪽 작은 글씨 (참고 사이트의 감독 · 배우 이름 자리) */
function DiscCaption({ children }) {
  return (
    <Box sx={{ position: 'absolute', bottom: '13%', left: 0, right: 0, textAlign: 'center', fontFamily: DISPLAY_FONT, fontSize: { xs: 9, sm: 11 }, fontWeight: 700, letterSpacing: '0.24em', textTransform: 'uppercase', color: 'rgba(28, 31, 51, 0.6)' }}>
      {children}
    </Box>
  )
}

/** 설명 글 (CD 아래 배경) */
function DescriptionText({ children }) {
  return (
    <Box component="p" sx={{ m: 0, mx: 'auto', maxWidth: 760, fontSize: { xs: 15, sm: 19 }, fontWeight: 500, lineHeight: 1.75, whiteSpace: 'pre-line', wordBreak: 'keep-all' }}>
      {children}
    </Box>
  )
}

/**
 * 홈 About Me 섹션: 소개 CD 4장 (참고: a24.raviklaassens.com)
 * - Profile(사진 · 이름) → Design Story → Philosophy → Personal
 * - 스크롤하면 CD 가 반원 선을 따라 넘어가고, 마우스를 올리면 둘레에 선이 그려지며 그 CD 의 설명이 아래에 나옵니다.
 * - 데이터는 PortfolioContext (About Me 기본 정보 + 소개 섹션)
 */
function AboutCarousel() {
  const { basicInfo, sections } = usePortfolio().aboutMeData
  const infoRows = [
    { label: 'Name', value: basicInfo.name },
    ...(basicInfo.major ? [{ label: 'Major', value: basicInfo.major }] : []),
    ...(basicInfo.experience ? [{ label: 'Career', value: basicInfo.experience }] : []),
  ]

  const items = [
    {
      key: 'profile',
      label: 'Profile',
      rows: infoRows,
      art: {
        background: 'linear-gradient(160deg, #F4F9FE 0%, #D7ECFB 55%, #A9D4F2 100%)',
        content: (
          <>
            <DiscTitle top="14%">{basicInfo.name}</DiscTitle>
            {/* 캐릭터(또는 사진)는 구멍 아래쪽에 둥근 스티커처럼 (얼굴이 구멍에 가리지 않게) */}
            <Box
              component="img"
              src={basicInfo.photo || profileCharacter}
              alt={basicInfo.photo ? `${basicInfo.name} 프로필 사진` : `${basicInfo.name} 프로필 캐릭터`}
              sx={{ position: 'absolute', left: '50%', bottom: '7%', width: '31%', aspectRatio: '1', objectFit: 'cover', transform: 'translateX(-50%)', borderRadius: '50%', border: '3px solid rgba(255, 255, 255, 0.85)' }}
            />
          </>
        ),
      },
      description: <DescriptionText>{basicInfo.tagline}</DescriptionText>,
    },
    ...sections.map((section) => {
      const chapter = CHAPTERS[section.id] ?? { label: 'Story', background: 'linear-gradient(150deg, #FFFFFF, #F2F0EE)' }
      return {
        key: section.id,
        label: chapter.label,
        rows: [{ label: 'Name', value: basicInfo.name }],
        art: {
          background: chapter.background,
          content: (
            <>
              <DiscTitle>{chapter.label}</DiscTitle>
              <DiscCaption>SEOEUN · Web Designer</DiscCaption>
            </>
          ),
        },
        description: <DescriptionText>{section.content}</DescriptionText>,
      }
    }),
  ]

  return (
    <DiscCarousel
      id="about"
      title="About Me"
      titleSx={HOME_TITLE_SX}
      items={items}
      colors={{ bg: 'var(--color-bg-primary)', ink: INK, inkSub: '#4B5066', line: 'rgba(255, 158, 177, 0.7)', rule: 'rgba(28, 31, 51, 0.3)' }}
    />
  )
}

export default AboutCarousel
