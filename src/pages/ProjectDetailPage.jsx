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

/** 줄 노트 한 줄: 작은 라벨은 왼쪽, 값(이름 · 아이콘)은 오른쪽 끝, 아래 가는 줄 */
const NOTE_ROW_SX = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, py: { xs: 1.25, sm: 1.5 }, borderBottom: `1px solid ${RULE}` }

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

/** 그림 아래 프로젝트 설명: 조금 굵게(사이트 전체 300 보다) · 크게 · 최대 두 줄 */
const DESCRIPTION_SX = {
  m: 0,
  fontSize: { xs: 18, sm: 21, md: 23 },
  fontWeight: '500 !important',
  lineHeight: 2.1,
  wordBreak: 'keep-all',
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  pb: '0.2em', // 둘째 줄 밑줄이 잘리지 않게
}
/** 줄마다 글씨 길이만큼만 밑줄 (줄이 바뀌면 그 줄 글씨 끝에서 같이 끝남) */
const DESCRIPTION_LINE_SX = {
  fontWeight: 'inherit !important',
  backgroundImage: `linear-gradient(${RULE}, ${RULE})`,
  backgroundSize: '100% 1px',
  backgroundPosition: '0 100%',
  backgroundRepeat: 'no-repeat',
  WebkitBoxDecorationBreak: 'clone',
  boxDecorationBreak: 'clone',
  pb: '0.45em',
}

/**
 * 프로젝트 페이지 (/projects/:id) — 홈 Projects 탭에서 가운데 CD 를 누르면 옴
 * 글씨는 모두 가운데, 굵은 글씨 없이. 위에서 아래로:
 * 1. 프로젝트 이름 → 줄 노트 (만든 사람 · 기술: 작은 라벨 왼쪽, 이름 · 아이콘 오른쪽 끝)
 * 2. Demo · GitHub 버튼 (위 · 아래 짧은 줄)
 * 3. 프로젝트 화면 그림 → 바로 아래 왼쪽에 설명 (조금 굵게 · 크게 두 줄, 줄은 글씨 끝에서 끝남)
 * 4. 맨 아래: 다음 프로젝트 CD — 계속 스크롤하면 제자리에서 돌다가 다음 프로젝트로
 */
function ProjectDetailPage() {
  const { id } = useParams()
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
        {/* 1~2. 가운데: 이름 → 밑줄 → 줄 노트 (만든 사람 · 기술 줄: 작은 라벨은 왼쪽, 이름 · 아이콘은 줄 오른쪽 끝) */}
        <Box sx={{ mx: 'auto', maxWidth: 560 }}>
          <Box component="h1" id="project-title" sx={{ m: 0, fontFamily: DISPLAY_FONT, fontSize: 'clamp(1.8rem, 4.2vw, 3.2rem)', lineHeight: 1.15, letterSpacing: '-0.02em', color: POINT, wordBreak: 'keep-all' }}>
            {project.title}
          </Box>
          <Box component="ul" sx={{ m: 0, mt: { xs: 2, md: 2.5 }, p: 0, listStyle: 'none', borderTop: `1px solid ${TEXT}` }}>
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
        </Box>

        {/* 3. Demo · GitHub: 위 TECH 와 넉넉히 띄우고, 버튼 묶음 너비만큼 짧은 위 · 아래 줄 */}
        <Box sx={{ mt: { xs: 7, md: 10 }, mx: 'auto', width: 'fit-content', maxWidth: '100%', py: { xs: 2, md: 2.5 }, px: { xs: 1, md: 2 }, borderTop: `1px solid ${TEXT}`, borderBottom: `1px solid ${TEXT}`, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 1.5 }}>
          <Button component="a" href={project.detail_url} target="_blank" rel="noopener noreferrer" variant="outlined" startIcon={<OpenInNewIcon />} sx={OUTLINE_BUTTON_SX}>
            Demo 보러 가기
          </Button>
          {project.github_url && (
            <Button component="a" href={project.github_url} target="_blank" rel="noopener noreferrer" variant="outlined" startIcon={<GitHubIcon />} sx={OUTLINE_BUTTON_SX}>
              GitHub 코드
            </Button>
          )}
        </Box>

        {/* 4. 프로젝트 화면 그림 (틀 · 스크롤 없이 그림만) */}
        {project.thumbnail_url && (
          <Box
            component="img"
            src={project.thumbnail_url}
            alt={`${project.title} 화면`}
            decoding="async"
            sx={{ display: 'block', width: '100%', mt: { xs: 5, md: 7 }, borderRadius: '6px', bgcolor: '#FFFFFF' }}
          />
        )}

        {/* 프로젝트 설명: 그림 바로 아래 왼쪽, 조금 굵고 크게 두 줄. 줄은 글씨가 끝나는 곳에서 같이 끝남 */}
        <Box sx={{ mt: { xs: 3, md: 4 }, mb: { xs: 8, md: 12 }, maxWidth: { xs: '100%', md: 600 }, textAlign: 'left' }}>
          {project.description && (
            <Box component="p" sx={DESCRIPTION_SX}>
              <Box component="span" sx={DESCRIPTION_LINE_SX}>{project.description}</Box>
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
