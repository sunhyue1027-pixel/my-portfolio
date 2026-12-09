import Box from '@mui/material/Box'

import DiscCarousel from '../disc/disc-carousel'
import profileCharacter from '../../assets/profile-character.svg'
import { usePortfolio } from '../../hooks/use-portfolio'
import { DISPLAY_FONT, HOME_TITLE_SX } from '../../theme/theme'

/** Pinterest 팔레트 (colors.css 와 같은 값) */
const INK = '#231815' // Java Brown: 글씨
const CREAM = '#F5EFC6' // Transparent Yellow: 어두운 CD 위 글씨

/**
 * CD 느낌 그라데이션: 진짜 CD 처럼 빛을 받아 결이 빙 도는 무지갯빛 (conic-gradient)
 * @param {string[]} tones - 기본 색 계열 (밝은 → 진한)
 */
const cdGradient = ([light, mid, deep, glint]) =>
  `conic-gradient(from 25deg, ${mid}, ${light} 12%, ${deep} 24%, ${glint} 36%, ${mid} 48%, ${light} 60%, ${deep} 72%, ${glint} 86%, ${mid})`

/**
 * 팔레트 CD 4가지 (Pinterest 팔레트에서 배경색 Transparent Yellow 를 뺀 나머지 4색, 위에서부터 차례로 한 장씩)
 * Sceptre Red → Cerulean Blue → Potting Soil → Java Brown (밝은 / 중간 / 진한 / 반짝이는 색)
 */
const RED_CD = cdGradient(['#7A2A30', '#5E1419', '#4D0E12', '#B8737A'])
const BLUE_CD = cdGradient(['#EEF3F9', '#C9D7E7', '#A5BCD6', '#FFFFFF'])
const SOIL_CD = cdGradient(['#6A4A42', '#573A32', '#4A2E27', '#A68A7E'])
const BROWN_CD = cdGradient(['#3A2C28', '#2B1F1B', '#231815', '#8C7B6E'])

/** 1번 Profile CD: Sceptre Red */
const PROFILE = { background: RED_CD, ink: CREAM }

/** 소개 섹션 id → 영문 제목 · CD 판 색 · 판 위 글씨 색 (어두운 CD 는 밝은 글씨) — 2 · 3 · 4번 CD */
const CHAPTERS = {
  'dev-story': { label: 'Design Story', background: BLUE_CD, ink: INK },
  philosophy: { label: 'Philosophy', background: SOIL_CD, ink: CREAM },
  personal: { label: 'Personal', background: BROWN_CD, ink: CREAM },
}

/**
 * 설명 글을 CD 위 · 아래 두 부분으로 나눕니다.
 * - 줄바꿈이 있으면 앞쪽 줄들(글자 수 절반까지)은 위, 나머지는 아래
 * - 한 문장이면 쉼표(,) 뒤에서 나누고, 쉼표가 없으면 가운데 띄어쓰기에서 나눔
 * @param {string} text
 * @returns {[string, string]} [위, 아래]
 */
function splitDescription(text = '') {
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean)
  if (lines.length > 1) {
    // 위쪽은 CD 와 제목 사이라 자리가 좁음 → 글자 수가 전체의 절반을 넘지 않을 때까지만 줄을 담음 (최소 한 줄)
    const total = lines.reduce((sum, line) => sum + line.length, 0)
    let count = 1
    let used = lines[0].length
    while (count < lines.length - 1 && used + lines[count].length <= total / 2) {
      used += lines[count].length
      count += 1
    }
    return [lines.slice(0, count).join('\n'), lines.slice(count).join('\n')]
  }
  const sentence = lines[0] ?? ''
  const comma = sentence.indexOf(',')
  if (comma > 0 && comma < sentence.length - 1) return [sentence.slice(0, comma + 1), sentence.slice(comma + 1).trim()]
  const middle = sentence.indexOf(' ', Math.floor(sentence.length / 2))
  return middle > 0 ? [sentence.slice(0, middle), sentence.slice(middle + 1)] : [sentence, '']
}

/** CD 판 위 큰 제목 (구멍 위쪽, 참고 사이트의 'Backrooms' 글씨 자리) */
function DiscTitle({ children, top = '17%', color = INK }) {
  return (
    <Box sx={{ position: 'absolute', top, left: '12%', right: '12%', textAlign: 'center', fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 22, sm: 'clamp(22px, 3.6vh, 34px)' }, lineHeight: 1.05, letterSpacing: '-0.02em', color }}>
      {children}
    </Box>
  )
}

/** CD 판 아래쪽 작은 글씨 (참고 사이트의 감독 · 배우 이름 자리) */
function DiscCaption({ children, color = INK }) {
  return (
    <Box sx={{ position: 'absolute', bottom: '13%', left: 0, right: 0, textAlign: 'center', fontFamily: DISPLAY_FONT, fontSize: { xs: 9, sm: 11 }, fontWeight: 700, letterSpacing: '0.24em', textTransform: 'uppercase', color, opacity: 0.65 }}>
      {children}
    </Box>
  )
}

/** 설명 글 (CD 아래 배경) */
function DescriptionText({ children }) {
  return (
    <Box component="p" sx={{ m: 0, mx: 'auto', maxWidth: 760, fontSize: { xs: 14.5, sm: 16, lg: 17 }, fontWeight: 500, lineHeight: 1.65, whiteSpace: 'pre-line', wordBreak: 'keep-all' }}>
      {children}
    </Box>
  )
}

/** 설명을 CD 위 · 아래 두 부분으로 (DiscCarousel 의 descriptionTop · description) */
function describe(text) {
  const [top, bottom] = splitDescription(text)
  return { descriptionTop: <DescriptionText>{top}</DescriptionText>, description: bottom ? <DescriptionText>{bottom}</DescriptionText> : null }
}

/**
 * 홈 About Me 섹션: 소개 CD 4장 (참고: a24.raviklaassens.com)
 * - Profile(사진 · 이름) → Design Story → Philosophy → Personal
 * - CD 판은 진짜 CD 처럼 빛이 도는 그라데이션, 한 장에 한 색 (Sceptre Red · Cerulean Blue · Potting Soil · Java Brown)
 * - 스크롤하면 CD 가 반원 선을 따라 넘어가고, 가운데 CD 의 설명이 CD 위 · 아래로 나뉘어 함께 보입니다.
 *   마우스를 올리면 둘레에 흰 선이 그려지고 그 CD 의 설명으로 바뀝니다.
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
        background: PROFILE.background,
        content: (
          <>
            <DiscTitle top="14%" color={PROFILE.ink}>{basicInfo.name}</DiscTitle>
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
      ...describe(basicInfo.tagline),
    },
    ...sections.map((section) => {
      const chapter = CHAPTERS[section.id] ?? { label: 'Story', background: BLUE_CD, ink: INK }
      return {
        key: section.id,
        label: chapter.label,
        rows: [{ label: 'Name', value: basicInfo.name }],
        art: {
          background: chapter.background,
          content: (
            <>
              <DiscTitle color={chapter.ink}>{chapter.label}</DiscTitle>
              <DiscCaption color={chapter.ink}>SEOEUN · Web Designer</DiscCaption>
            </>
          ),
        },
        ...describe(section.content),
      }
    }),
  ]

  return (
    <DiscCarousel
      id="about"
      title="About Me"
      titleSx={HOME_TITLE_SX}
      items={items}
      colors={{ bg: 'var(--color-bg-primary)', ink: 'var(--color-text-primary)', inkSub: 'var(--color-text-secondary)', line: 'var(--pastel-sky)', rule: 'var(--color-border-strong)', accent: 'var(--heading-pink-strong)' }}
      panelFrom="lg" // 위 설명과 겹치지 않게 정보표는 넓은 화면부터
    />
  )
}

export default AboutCarousel
