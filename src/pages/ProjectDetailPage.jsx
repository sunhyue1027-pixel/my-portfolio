import { Link, useParams } from 'react-router'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import GitHubIcon from '@mui/icons-material/GitHub'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'

import NextProjectDisc from '../components/projects/next-project-disc'
import ProjectLivePreview from '../components/projects/project-live-preview'
import TechBadges from '../components/projects/tech-badges'
import { usePortfolio } from '../hooks/use-portfolio'
import { useProjects } from '../hooks/use-projects'
import { DISPLAY_FONT } from '../theme/theme'
import NotFoundPage from './NotFoundPage'

const TEXT = 'var(--color-text-primary)'
const TEXT_SUB = 'var(--color-text-secondary)'
const POINT = 'var(--heading-pink-strong)' // Sceptre Red

/** 작은 영문 라벨 (PROJECT 01 / 04, MADE BY 등) */
const LABEL_SX = { fontFamily: DISPLAY_FONT, fontSize: { xs: 11, sm: 12 }, fontWeight: 800, letterSpacing: '0.22em', textTransform: 'uppercase', color: TEXT_SUB }

/** Demo · GitHub 버튼: 검정 테두리, 마우스를 올리면 배경색만 (크기 변화 없음) */
const LINK_BUTTON_SX = {
  px: { xs: 3, sm: 4 },
  py: { xs: 1.25, sm: 1.5 },
  borderRadius: 999,
  fontSize: { xs: 15, sm: 17 },
  fontWeight: 800,
  transition: 'background-color 0.2s ease, color 0.2s ease',
}

/**
 * 프로젝트 페이지 (/projects/:id) — 홈 Projects 탭에서 가운데 CD 를 누르면 옴 (참고: a24.raviklaassens.com)
 * 위에서 아래로:
 * 1. 머리글: 번호 · 프로젝트 이름 · 만든 사람 · 한 줄 설명 · 쓴 기술
 * 2. 스크롤하면 실제 사이트 화면 (브라우저 틀 안, 누르면 직접 둘러보기)
 * 3. 프로젝트 소개 글 + Demo · GitHub (결과물 · 코드 보러 가기)
 * 4. 맨 아래: 다음 프로젝트 CD 가 반쯤 보이며 돌고, 계속 스크롤하면 CD 가 돌며 올라와 다음 프로젝트로 넘어감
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
  const counter = `${String(index + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`
  const maker = `${basicInfo.name} (${basicInfo.englishName})`

  return (
    // key: 다음 프로젝트로 넘어가면 처음부터 다시 (등장 효과 · 맨 아래 CD 상태 초기화)
    <Box key={project.id} component="article" aria-labelledby="project-title" sx={{ color: TEXT }}>
      {/* 1. 머리글 */}
      <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 }, pb: { xs: 6, md: 9 }, ...ENTER_SX }}>
        <Button component={Link} to="/#projects" startIcon={<ArrowBackIcon />} sx={{ ml: -1, color: TEXT, fontWeight: 700, '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}>
          Projects
        </Button>

        <Box sx={{ mt: { xs: 5, md: 8 } }}>
          <Box sx={LABEL_SX}>Project {counter}</Box>
          <Box component="h1" id="project-title" sx={{ m: 0, mt: 1.5, fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: 'clamp(2.4rem, 8vw, 6.5rem)', lineHeight: 1.02, letterSpacing: '-0.035em', color: POINT, wordBreak: 'keep-all' }}>
            {project.title}
          </Box>
        </Box>

        {/* 만든 사람 · 설명 · 기술: 넓은 화면은 세 칸 나란히 */}
        <Box sx={{ mt: { xs: 4, md: 6 }, pt: { xs: 3, md: 4 }, borderTop: `1.5px solid ${TEXT}`, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 2fr 1.4fr' }, gap: { xs: 3, md: 5 } }}>
          <Box>
            <Box sx={LABEL_SX}>Made by</Box>
            <Box sx={{ mt: 1, fontSize: { xs: 16, sm: 18 }, fontWeight: 800 }}>{maker}</Box>
            <Box sx={{ mt: 0.5, fontSize: 14, color: TEXT_SUB }}>디자인 · 개발</Box>
          </Box>
          <Box>
            <Box sx={LABEL_SX}>About</Box>
            <Box component="p" sx={{ m: 0, mt: 1, fontSize: { xs: 16, sm: 19 }, fontWeight: 600, lineHeight: 1.6, wordBreak: 'keep-all' }}>
              {project.description}
            </Box>
          </Box>
          {project.tech_stack?.length > 0 && (
            <Box>
              <Box sx={{ ...LABEL_SX, mb: 1 }}>Tech</Box>
              <TechBadges items={project.tech_stack} size="medium" />
            </Box>
          )}
        </Box>
      </Container>

      {/* 2. 실제 사이트 화면 */}
      <Container maxWidth="lg">
        <ProjectLivePreview url={project.detail_url} image={project.thumbnail_url} title={project.title} />
      </Container>

      {/* 3. 소개 글 + Demo · GitHub */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' }, gap: { xs: 2, md: 5 } }}>
          <Box component="h2" sx={{ m: 0, ...LABEL_SX, color: TEXT }}>Project Story</Box>
          <Box>
            {project.content && (
              <Box component="p" sx={{ m: 0, fontSize: { xs: 15.5, sm: 17 }, lineHeight: 1.9, color: TEXT_SUB, whiteSpace: 'pre-line', wordBreak: 'keep-all' }}>
                {project.content}
              </Box>
            )}
            <Box sx={{ mt: project.content ? { xs: 4, md: 5 } : 0, display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
              <Button component="a" href={project.detail_url} target="_blank" rel="noopener noreferrer" variant="contained" disableElevation startIcon={<OpenInNewIcon />} sx={{ ...LINK_BUTTON_SX, bgcolor: TEXT, color: 'var(--color-bg-primary)', '&:hover': { bgcolor: '#FFFFFF', color: '#4D0E12' } }}>
                Demo 보러 가기
              </Button>
              {project.github_url && (
                <Button component="a" href={project.github_url} target="_blank" rel="noopener noreferrer" variant="outlined" startIcon={<GitHubIcon />} sx={{ ...LINK_BUTTON_SX, color: TEXT, borderColor: TEXT, borderWidth: 1.5, '&:hover': { borderColor: TEXT, borderWidth: 1.5, bgcolor: 'rgba(255, 255, 255, 0.1)' } }}>
                  GitHub 코드
                </Button>
              )}
            </Box>
          </Box>
        </Box>
      </Container>

      {/* 4. 다음 프로젝트 CD */}
      {projects.length > 1 && <NextProjectDisc project={projects[nextIndex]} index={nextIndex} total={projects.length} />}
    </Box>
  )
}

/** 페이지에 들어오면 머리글이 살짝 떠오르며 나타남 */
const ENTER_SX = {
  animation: 'project-enter 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
  '@keyframes project-enter': { from: { opacity: 0, transform: 'translate3d(0, 28px, 0)' }, to: { opacity: 1, transform: 'none' } },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
}

export default ProjectDetailPage

