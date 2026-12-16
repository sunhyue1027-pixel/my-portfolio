import Box from '@mui/material/Box'
import Container from '@mui/material/Container'

import { usePortfolio } from '../hooks/use-portfolio'
import { DISPLAY_FONT } from '../theme/theme'

/** 프로젝트 페이지와 같은 글씨 색: 크림 노랑 하나로 */
const TEXT = 'var(--color-text-primary)'
const RULE = 'var(--color-border-strong)'

/** 노트 위 작은 영문 라벨 (ABOUT · SKILLS) */
const LABEL_SX = { fontFamily: DISPLAY_FONT, fontSize: { xs: 11, sm: 12 }, letterSpacing: '0.22em', textTransform: 'uppercase', color: TEXT, pb: { xs: 1, sm: 1.25 }, borderBottom: `1px solid ${TEXT}` }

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
    <Box component="li" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2, py: { xs: 1.25, sm: 1.5 }, borderBottom: `1px solid ${RULE}`, fontSize: { xs: 15, sm: 17 } }}>
      <Box component="span">{label}</Box>
      <Box component="span" sx={{ textAlign: 'right', wordBreak: 'keep-all' }}>{value}</Box>
    </Box>
  )
}

/**
 * 프로필 페이지 (/profile) — 홈 About Me 의 MY CD 를 누르면 옴 (프로젝트 페이지와 같은 글씨체 · 색)
 * - 가운데 제목 'Profile' → 밑줄
 * - 왼쪽 줄 노트: 이름 · 나이 · 경력 (값은 줄 오른쪽 끝에)
 * - 오른쪽 줄 노트: 스킬 이름을 일렬로 이어서 2~3줄 (가운데는 비움)
 */
function ProfilePage() {
  const { basicInfo, skills } = usePortfolio().aboutMeData
  const infoRows = [
    { label: '이름', value: basicInfo.name },
    { label: '나이', value: basicInfo.age || '2006년생 (만 20세)' },
    { label: '경력', value: basicInfo.experience || '신입' },
  ].filter((row) => row.value)

  return (
    <Box component="article" aria-labelledby="profile-title" sx={{ color: TEXT, minHeight: 'calc(100svh - 48px)' }}>
      <Container maxWidth="lg" sx={{ pt: { xs: 6, md: 9 }, pb: { xs: 10, md: 14 }, ...ENTER_SX }}>
        {/* 가운데 제목 + 밑줄 (프로젝트 페이지와 같은 모양) */}
        <Box sx={{ mx: 'auto', maxWidth: 560, textAlign: 'center' }}>
          <Box component="h1" id="profile-title" sx={{ m: 0, fontFamily: DISPLAY_FONT, fontSize: 'clamp(1.8rem, 4.2vw, 3.2rem)', lineHeight: 1.15, letterSpacing: '-0.02em', color: TEXT }}>
            Profile
          </Box>
          <Box aria-hidden="true" sx={{ mt: { xs: 2, md: 2.5 }, borderTop: `1px solid ${TEXT}` }} />
        </Box>

        {/* 같은 높이에서 시작: 왼쪽 기본 정보 노트 · 가운데는 비우고 · 오른쪽 스킬 노트 */}
        <Box sx={{ mt: { xs: 6, md: 9 }, display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 380px) 1fr minmax(0, 380px)' }, gridTemplateAreas: { xs: '"info" "skills"', md: '"info . skills"' }, alignItems: 'start', gap: { xs: 6, md: 4 } }}>
          <Box component="section" aria-labelledby="profile-info" sx={{ gridArea: 'info' }}>
            <Box id="profile-info" sx={LABEL_SX}>About</Box>
            <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
              {infoRows.map((row) => <NoteRow key={row.label} label={row.label} value={row.value} />)}
            </Box>
          </Box>

          <Box component="section" aria-labelledby="profile-skills" sx={{ gridArea: 'skills' }}>
            <Box id="profile-skills" sx={LABEL_SX}>Skills</Box>
            {/* 스킬 이름만 일렬로 이어서 2~3줄 (분야 글씨 없음), 왼쪽 노트와 같은 줄 간격 */}
            <Box component="p" sx={SKILL_LINES_SX}>
              {skills.map((skill) => skill.name).join(' · ')}
            </Box>
          </Box>
        </Box>
      </Container>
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
