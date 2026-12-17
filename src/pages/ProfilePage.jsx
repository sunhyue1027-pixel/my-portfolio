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

/** 넓은 화면 한 줄: 왼쪽 380px(ABOUT) · 가운데 빈칸 · 오른쪽 380px(SKILLS), 줄은 화면 전체 너비로 이어짐 */
const WIDE_ROW_SX = { display: 'grid', gridTemplateColumns: 'minmax(0, 380px) 1fr minmax(0, 380px)', alignItems: 'baseline', columnGap: 4, py: 1.5, px: EDGE_PX, borderBottom: `1px solid ${RULE}`, fontSize: 17 }
/** 넓은 화면 위 라벨 글씨 (줄은 행이 그림) */
/** 항목 이름(이름 · 나이 · 경력) 글씨: 값 · 스킬(17px)보다 작게 (사용자 요청) */
const INFO_FONT_SIZE = { xs: 13, sm: 14 }
/** 값(배서은 · 2006년생 · 신입)은 예전 크기 그대로 */
const VALUE_FONT_SIZE = { xs: 15, sm: 17 }

const LABEL_TEXT_SX = { fontFamily: DISPLAY_FONT, fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase' }
/** 넓은 화면에서 스킬 한 줄에 놓는 개수 */
const SKILLS_PER_LINE = 4

/** 스킬 줄 노트: 이름을 이어 쓰고 줄마다 가는 줄 (왼쪽 노트 한 줄 높이와 맞춰 3em 간격) */
const SKILL_LINES_SX = {
  m: 0,
  fontSize: { xs: 15, sm: 17 },
  lineHeight: 3,
  wordBreak: 'keep-all',
  backgroundImage: `linear-gradient(to bottom, transparent calc(3em - 1px), ${RULE} calc(3em - 1px))`,
  backgroundSize: '100% 3em',
}

/**
 * 줄 노트 한 줄: 왼쪽 항목 이름, 오른쪽 끝에 붙인 값, 아래 가는 줄
 * @param {string} label - 왼쪽 (이름 · 나이 · 경력 / 스킬 이름)
 * @param {string} value - 오른쪽 끝 (배서은 · 2006년생 … / 분야)
 */
function NoteRow({ label, value }) {
  return (
    <Box component="li" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2, py: { xs: 1.25, sm: 1.5 }, px: EDGE_PX, borderBottom: `1px solid ${RULE}`, fontSize: INFO_FONT_SIZE }}>
      <Box component="span">{label}</Box>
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
  const rowCount = Math.max(infoRows.length, skillLines.length)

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

      {/* 노트는 Container 밖: 줄은 화면 왼쪽 끝부터 오른쪽 끝까지, 글씨는 화면 양쪽 끝에 */}
      <Box sx={{ pb: { xs: 10, md: 14 }, ...ENTER_SX }}>
        {/* 넓은 화면: 왼쪽 ABOUT · 오른쪽 SKILLS, 가운데는 비움 */}
        <Box sx={{ display: { xs: 'none', md: 'block' }, mt: 9 }}>
          <Box sx={{ ...WIDE_ROW_SX, py: 0, pb: 1.25, borderBottom: `1px solid ${TEXT}` }}>
            <Box id="profile-info" sx={LABEL_TEXT_SX}>About</Box>
            <Box id="profile-skills" sx={{ ...LABEL_TEXT_SX, gridColumn: 3, textAlign: 'right' }}>Skills</Box>
          </Box>
          <Box component="ul" aria-labelledby="profile-info" sx={{ m: 0, p: 0, listStyle: 'none' }}>
            {Array.from({ length: rowCount }, (_, i) => (
              <Box component="li" key={i} sx={WIDE_ROW_SX}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, fontSize: INFO_FONT_SIZE }}>
                  {infoRows[i] && (
                    <>
                      <span>{infoRows[i].label}</span>
                      <Box component="span" sx={{ fontSize: VALUE_FONT_SIZE }}>{infoRows[i].value}</Box>
                    </>
                  )}
                </Box>
                <Box sx={{ gridColumn: 3, textAlign: 'right' }}>{skillLines[i] ?? '\u00A0' /* 스킬이 없는 줄도 같은 높이 */}</Box>
              </Box>
            ))}
          </Box>
        </Box>

        {/* 휴대폰: 옆에 놓을 자리가 없어서 ABOUT · SKILLS 노트를 위아래로 (줄은 역시 화면 끝까지) */}
        <Box sx={{ display: { xs: 'grid', md: 'none' }, mt: 6, gap: 6 }}>
          <Box component="section">
            <Box sx={{ ...LABEL_SX, px: EDGE_PX }}>About</Box>
            <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
              {infoRows.map((row) => <NoteRow key={row.label} label={row.label} value={row.value} />)}
            </Box>
          </Box>
          <Box component="section">
            <Box sx={{ ...LABEL_SX, px: EDGE_PX }}>Skills</Box>
            <Box component="p" sx={{ ...SKILL_LINES_SX, px: EDGE_PX }}>
              {skills.map((skill) => skill.name).join(' · ')}
            </Box>
          </Box>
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
