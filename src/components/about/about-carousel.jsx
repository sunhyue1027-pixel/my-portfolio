import Box from '@mui/material/Box'

import { usePortfolio } from '../../hooks/use-portfolio'
import { DISPLAY_FONT } from '../../theme/theme'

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
 * 홈 About Me 탭의 소개 CD 4장 (참고: a24.raviklaassens.com) — HomeDiscSection 의 DiscCarousel 에 넣을 목록
 * - Profile(영어 이름, 누르면 프로필 창) →Design Story → Philosophy → Personal
 * - CD 판은 진짜 CD 처럼 빛이 도는 그라데이션, 한 장에 한 색 (Sceptre Red · Cerulean Blue · Potting Soil · Java Brown)
 * - 가운데 CD 의 설명이 CD 위 · 아래로 나뉘어 함께 보입니다. (descriptionTop · description)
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
            <Box
              aria-hidden="true"
              sx={{ position: 'absolute', left: '50%', bottom: '13%', transform: 'translateX(-50%)', display: 'inline-flex', alignItems: 'center', px: { xs: 1.5, sm: 2 }, py: { xs: 0.5, sm: 0.75 }, borderRadius: 999, bgcolor: CREAM, color: '#4D0E12', fontSize: { xs: 12, sm: 14 }, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(35, 24, 21, 0.25)' }}
            >
              프로필 보기 →
            </Box>
          </>
        ),
      },
      // 가운데 온 이 CD 를 누르면 프로필 창(이름 · 경력 · 나이)이 열림
      onOpen: onOpenProfile,
      // Hero 한 줄 소개와 겹치지 않게 CD 전용 짧은 소개
      ...describe(basicInfo.discIntro || basicInfo.tagline),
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
        ...describe(section.content),
      }
    }),
  ]
}
