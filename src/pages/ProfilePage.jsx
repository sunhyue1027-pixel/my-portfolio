import { useEffect } from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'

import { usePortfolio } from '../hooks/use-portfolio'
import { DISPLAY_FONT } from '../theme/theme'

/** 프로젝트 페이지와 같은 글씨 색: 크림 노랑 하나로 */
const TEXT = 'var(--color-text-primary)'
const RULE = 'var(--color-border-strong)'

/** 노트 위 작은 영문 라벨 (ABOUT · SKILLS) */
const LABEL_SX = { fontFamily: DISPLAY_FONT, fontSize: { xs: 11, sm: 12 }, letterSpacing: '0.22em', textTransform: 'uppercase', color: TEXT, pb: { xs: 1, sm: 1.25 }, borderBottom: `1px solid ${TEXT}` }

/** 줄은 화면 왼쪽 끝부터 오른쪽 끝까지, 글씨는 화면 양쪽 끝에서 이만큼만 띄움 */
const EDGE_PX = { xs: 2, sm: 3, md: 5 }

/** 항목 이름(이름 · 나이 · 경력 · Skills) 글씨: 값 · 스킬(17px)보다 작게 (사용자 요청) */
const INFO_FONT_SIZE = { xs: 13, sm: 14 }
/** 값(배서은 · 2006년생 · 신입 · 스킬 이름)은 예전 크기 그대로 */
const VALUE_FONT_SIZE = { xs: 15, sm: 17 }

/** 넓은 화면에서 스킬 한 줄에 놓는 개수 */
const SKILLS_PER_LINE = 4

/**
 * 줄 노트 한 줄: 왼쪽 항목 이름, 오른쪽 끝에 붙인 값, 아래 가는 줄
 * @param {string} label - 왼쪽 (이름 · 나이 · 경력 · Skills, 스킬 둘째 줄부터는 빈칸)
 * @param {string} value - 오른쪽 끝 (배서은 · 2006년생 … · 스킬 이름들)
 * @param {object} [sx] - 줄에 더할 스타일 (화면 크기별 보이기 등)
 */
function NoteRow({ label, value, sx }) {
  return (
    <Box component="li" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2, py: { xs: 1.25, sm: 1.5 }, px: EDGE_PX, borderBottom: `1px solid ${RULE}`, fontSize: INFO_FONT_SIZE, ...sx }}>
      <Box component="span" sx={{ flexShrink: 0 }}>{label}</Box>
      <Box component="span" sx={{ textAlign: 'right', wordBreak: 'keep-all', fontSize: VALUE_FONT_SIZE }}>{value}</Box>
    </Box>
  )
}

/**
 * 프로필 페이지 (/profile) — 홈 About Me 의 MY CD 를 누르면 옴 (프로젝트 페이지와 같은 글씨체 · 색)
 * - 가운데 제목 'Profile' → 밑줄
 * - 줄 노트는 왼쪽 끝부터 오른쪽 끝까지 이어지고, 글씨만 양쪽 끝에: 왼쪽 이름 · 나이 · 경력, 오른쪽 스킬 (가운데는 비움)
 * - 휴대폰은 ABOUT · SKILLS 를 위아래로
 */
function ProfilePage() {
  // 이 페이지에 있는 동안 오른쪽 스크롤바 숨김 (global.css html[data-hide-scrollbar], 스크롤은 그대로 됨)
  useEffect(() => {
    const root = document.documentElement
    root.dataset.hideScrollbar = ''
    return () => {
      delete root.dataset.hideScrollbar
    }
  }, [])

  const { basicInfo, skills } = usePortfolio().aboutMeData
  const infoRows = [
    { label: '이름', value: basicInfo.name },
    { label: '나이', value: basicInfo.age || '2006년생 (만 20세)' },
    { label: '경력', value: basicInfo.experience || '신입' },
  ].filter((row) => row.value)
  // 스킬 이름을 한 줄에 4개씩 (넓은 화면 오른쪽 끝에 줄마다)
  const skillNames = skills.map((skill) => skill.name)
  const skillLines = []
  for (let i = 0; i < skillNames.length; i += SKILLS_PER_LINE) skillLines.push(skillNames.slice(i, i + SKILLS_PER_LINE).join(' · '))

  return (
    <Box component="article" aria-labelledby="profile-title" sx={{ color: TEXT, minHeight: 'calc(100svh - 48px)' }}>
      <Container maxWidth="lg" sx={{ pt: { xs: 6, md: 9 }, ...ENTER_SX }}>
        {/* 가운데 제목 + 밑줄 (프로젝트 페이지와 같은 모양) */}
        <Box sx={{ mx: 'auto', maxWidth: 560, textAlign: 'center' }}>
          <Box component="h1" id="profile-title" sx={{ m: 0, fontFamily: DISPLAY_FONT, fontSize: 'clamp(1.8rem, 4.2vw, 3.2rem)', lineHeight: 1.15, letterSpacing: '-0.02em', color: TEXT }}>
            Profile
          </Box>
          <Box aria-hidden="true" sx={{ mt: { xs: 2, md: 2.5 }, borderTop: `1px solid ${TEXT}` }} />
        </Box>
      </Container>

      {/* 노트는 Container 밖: 줄은 화면 왼쪽 끝부터 오른쪽 끝까지, 글씨는 화면 양쪽 끝에
          왼쪽 = 항목 이름(이름 · 나이 · 경력 · 그 밑에 Skills), 오른쪽 = 값(배서은 · 나이 · 신입 · 스킬 이름들) */}
      <Box component="section" aria-labelledby="profile-info" sx={{ mt: { xs: 6, md: 9 }, pb: { xs: 10, md: 14 }, ...ENTER_SX }}>
        <Box id="profile-info" sx={{ ...LABEL_SX, px: EDGE_PX }}>About</Box>
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {infoRows.map((row) => <NoteRow key={row.label} label={row.label} value={row.value} />)}
          {/* 넓은 화면: 스킬을 한 줄에 4개씩, 첫 줄 왼쪽에만 'Skills' */}
          {skillLines.map((line, i) => (
            <NoteRow key={line} label={i === 0 ? 'Skills' : ''} value={line} sx={{ display: { xs: 'none', md: 'flex' } }} />
          ))}
          {/* 휴대폰: 스킬을 한 줄로 이어 쓰고 오른쪽 정렬로 줄바꿈 */}
          {skillNames.length > 0 && <NoteRow label="Skills" value={skillNames.join(' · ')} sx={{ display: { xs: 'flex', md: 'none' } }} />}
        </Box>
      </Box>
    </Box>
  )
}

/** 페이지에 들어오면 살짝 떠오르며 나타남 (프로젝트 페이지와 같음) */
const ENTER_SX = {
  animation: 'profile-enter 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
  '@keyframes profile-enter': { from: { opacity: 0, transform: 'translate3d(0, 28px, 0)' }, to: { opacity: 1, transform: 'none' } },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
}

export default ProfilePage
