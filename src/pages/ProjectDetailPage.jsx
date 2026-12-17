import { useEffect } from 'react'
import { useParams } from 'react-router'
import GitHubIcon from '@mui/icons-material/GitHub'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'

import NextProjectDisc from '../components/projects/next-project-disc'
import TechBadges from '../components/projects/tech-badges'
import { usePortfolio } from '../hooks/use-portfolio'
import { useProjects } from '../hooks/use-projects'
import { DISPLAY_FONT } from '../theme/theme'
import NotFoundPage from './NotFoundPage'

const TEXT = 'var(--color-text-primary)'
// 프로젝트 페이지 글씨는 모두 같은 크림 노란색으로 통일 (사용자 요청)
const TEXT_SUB = TEXT
const POINT = TEXT
const RULE = 'var(--color-border-strong)'

/** 작은 영문 라벨 (MADE BY · TECH) */
const LABEL_SX = { fontFamily: DISPLAY_FONT, fontSize: { xs: 9.5, sm: 10 }, letterSpacing: '0.22em', textTransform: 'uppercase', color: TEXT_SUB, flexShrink: 0 }

/** 줄 노트 글씨를 화면 양쪽 끝에서 이만큼만 띄움 (프로필 페이지와 같음) */
const EDGE_PX = { xs: 2, sm: 3, md: 5 }

/** 줄 노트 한 줄: 작은 라벨은 화면 왼쪽 끝, 값(이름 · 아이콘)은 오른쪽 끝, 아래 가는 줄은 화면 전체 너비 */
const NOTE_ROW_SX = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, py: { xs: 1.25, sm: 1.5 }, px: EDGE_PX, borderBottom: `1px solid ${RULE}` }

/** Demo · GitHub 버튼 (크기 변화 없이 색만) */
const LINK_BUTTON_SX = {
  px: { xs: 3, sm: 4 },
  py: { xs: 1.1, sm: 1.3 },
  borderRadius: 999,
  fontSize: { xs: 15, sm: 16 },
  transition: 'background-color 0.2s ease, color 0.2s ease',
}

/** Demo · GitHub 똑같이: 테두리만 있는 버튼 (마우스를 올리면 배경만 살짝) */
const OUTLINE_BUTTON_SX = {
  ...LINK_BUTTON_SX,
  color: TEXT,
  borderColor: TEXT,
  borderWidth: 1,
  '&:hover': { borderColor: TEXT, borderWidth: 1, bgcolor: 'rgba(255, 255, 255, 0.1)' },
}

/** 프로젝트 그림 · 설명 묶음 너비 (모든 프로젝트 똑같이) */
const SHOWCASE_WIDTH = 1040

/** 프로젝트 화면 그림: 모든 프로젝트를 같은 16:10 틀에 맞춰 (위쪽 기준으로 채움) */
const SHOT_SX = {
  display: 'block',
  width: '100%',
  aspectRatio: '16 / 10',
  objectFit: 'cover',
  objectPosition: 'top',
  borderRadius: { xs: '8px', md: '12px' },
  bgcolor: '#FFFFFF',
  boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(245, 239, 198, 0.18)',
}

/** 그림 아래 프로젝트 설명 한 줄: 조금 굵게(사이트 전체 300 보다) · 크게, 줄마다 같은 길이 밑줄 */
const DESCRIPTION_LINE_SX = {
  display: 'block',
  whiteSpace: 'nowrap',
  fontSize: { xs: 'min(18px, 4.2vw)', sm: 21, md: 23 },
  fontWeight: '500 !important',
  lineHeight: 1.5,
  py: { xs: 1, md: 1.25 },
  borderBottom: `1px solid ${RULE}`,
}

/**
 * 설명을 꼭 두 줄로: 가운데에 가장 가까운 띄어쓰기에서 나눔
 * @param {string} text
 * @returns {string[]} 한 줄 또는 두 줄
 */
function splitInTwo(text) {
  const words = text.trim().split(/\s+/)
  if (words.length < 2) return [text]
  const half = text.length / 2
  let best = 1
  let bestGap = Infinity
  for (let i = 1; i < words.length; i += 1) {
    const gap = Math.abs(words.slice(0, i).join(' ').length - half)
    if (gap < bestGap) {
      bestGap = gap
      best = i
    }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')]
}

/**
 * 프로젝트 페이지 (/projects/:id) — 홈 Projects 탭에서 가운데 CD 를 누르면 옴
 * 글씨는 모두 가운데, 굵은 글씨 없이. 위에서 아래로:
 * 1. 프로젝트 이름 → 줄 노트 (만든 사람 · 기술: 작은 라벨 왼쪽, 이름 · 아이콘 오른쪽 끝)
 * 2. Demo · GitHub 버튼 (위 · 아래 짧은 줄)
 * 3. 프로젝트 화면 그림(모두 같은 16:10 틀) → 바로 아래 왼쪽에 설명 (조금 굵게 · 크게, 항상 두 줄)
 * 4. 맨 아래: 다음 프로젝트 CD — 맨 아래에서 더 스크롤하면 화면은 그대로, CD 만 조금 커지며 돌다가 다음 프로젝트로
 */
function ProjectDetailPage() {
  const { id } = useParams()

  // 이 페이지에 있는 동안 오른쪽 스크롤바 숨김 (global.css html[data-hide-scrollbar], 스크롤은 그대로 됨)
  useEffect(() => {
    const root = document.documentElement
    root.dataset.hideScrollbar = ''
    return () => {
      delete root.dataset.hideScrollbar
    }
  }, [])
  const { projects, isLoading, errorText } = useProjects()
  const { basicInfo } = usePortfolio().aboutMeData

  if (isLoading) {
    return (
      <Box sx={{ py: 16, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress aria-label="프로젝트 불러오는 중" sx={{ color: POINT }} />
      </Box>
    )
  }
  if (errorText) {
    return <Box role="alert" sx={{ py: 16, textAlign: 'center', color: TEXT_SUB }}>{errorText}</Box>
  }

  const index = projects.findIndex((item) => String(item.id) === String(id))
  if (index < 0) return <NotFoundPage />
  const project = projects[index]
  const nextIndex = (index + 1) % projects.length
  const maker = `${basicInfo.name} (${basicInfo.englishName})`

  return (
    // key: 다음 프로젝트로 넘어가면 처음부터 다시 (등장 효과 · 맨 아래 CD 상태 초기화)
    <Box key={project.id} component="article" aria-labelledby="project-title" sx={{ color: TEXT, textAlign: 'center' }}>
      <Container maxWidth="lg" sx={{ pt: { xs: 6, md: 9 }, ...ENTER_SX }}>
        {/* 1. 가운데: 프로젝트 이름 */}
        <Box component="h1" id="project-title" sx={{ m: 0, fontFamily: DISPLAY_FONT, fontSize: 'clamp(1.8rem, 4.2vw, 3.2rem)', lineHeight: 1.15, letterSpacing: '-0.02em', color: POINT, wordBreak: 'keep-all' }}>
          {project.title}
        </Box>
      </Container>

      {/* 2. 줄 노트 (만든 사람 · 기술): 줄은 화면 왼쪽 끝부터 오른쪽 끝까지, 라벨은 화면 왼쪽 끝 · 값은 오른쪽 끝 (프로필 페이지와 같은 배치) */}
      <Box component="ul" sx={{ m: 0, mt: { xs: 2.5, md: 3.5 }, p: 0, listStyle: 'none', borderTop: `1px solid ${TEXT}`, ...ENTER_SX }}>
        <Box component="li" sx={NOTE_ROW_SX}>
          <Box component="span" sx={LABEL_SX}>Made by</Box>
          <Box component="span" sx={{ fontSize: { xs: 15, sm: 17 } }}>{maker}</Box>
        </Box>
        {project.tech_stack?.length > 0 && (
          <Box component="li" sx={{ ...NOTE_ROW_SX, '& ul': { justifyContent: 'flex-end' } }}>
            <Box component="span" sx={LABEL_SX}>Tech</Box>
            <TechBadges items={project.tech_stack} size="medium" />
          </Box>
        )}
      </Box>

      <Container maxWidth="lg" sx={ENTER_SX}>
        {/* 3. Demo · GitHub: 위 TECH 와 넉넉히 띄우고, 버튼 묶음 너비만큼 위 · 아래 두꺼운 줄 */}
        <Box sx={{ mt: { xs: 7, md: 10 }, mx: 'auto', width: 'fit-content', maxWidth: '100%', py: { xs: 2, md: 2.5 }, px: { xs: 1, md: 2 }, borderTop: `2px solid ${TEXT}`, borderBottom: `2px solid ${TEXT}`, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 1.5 }}>
          <Button component="a" href={project.detail_url} target="_blank" rel="noopener noreferrer" variant="outlined" startIcon={<OpenInNewIcon />} sx={OUTLINE_BUTTON_SX}>
            Demo 보러 가기
          </Button>
          {project.github_url && (
            <Button component="a" href={project.github_url} target="_blank" rel="noopener noreferrer" variant="outlined" startIcon={<GitHubIcon />} sx={OUTLINE_BUTTON_SX}>
              GitHub 코드
            </Button>
          )}
        </Box>

        {/* 4. 프로젝트 화면 그림 + 바로 아래 왼쪽 설명: 모든 프로젝트가 같은 너비 · 같은 16:10 틀 */}
        <Box sx={{ mx: 'auto', mt: { xs: 5, md: 7 }, mb: { xs: 8, md: 12 }, maxWidth: SHOWCASE_WIDTH }}>
          {project.thumbnail_url && <Box component="img" src={project.thumbnail_url} alt={`${project.title} 화면`} decoding="async" sx={SHOT_SX} />}

          {/* 프로젝트 설명: 항상 두 줄, 밑줄은 그림 너비만큼 길게 */}
          {project.description && (
            <Box component="p" sx={{ m: 0, mt: { xs: 2.5, md: 3.5 }, textAlign: 'left' }}>
              {splitInTwo(project.description).map((line) => (
                <Box component="span" key={line} sx={DESCRIPTION_LINE_SX}>
                  {line}
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Container>

      {/* 5. 다음 프로젝트 CD */}
      {projects.length > 1 && <NextProjectDisc project={projects[nextIndex]} />}
    </Box>
  )
}

/** 페이지에 들어오면 살짝 떠오르며 나타남 */
const ENTER_SX = {
  animation: 'project-enter 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
  '@keyframes project-enter': { from: { opacity: 0, transform: 'translate3d(0, 28px, 0)' }, to: { opacity: 1, transform: 'none' } },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
}

export default ProjectDetailPage
