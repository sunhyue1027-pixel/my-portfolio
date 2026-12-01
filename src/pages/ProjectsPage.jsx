import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'

import ProjectSlider from '../components/projects/project-slider'
import { useProjects } from '../hooks/use-projects'

const messageSx = { py: 8, textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: 16 }

/**
 * Projects 탭: Supabase projects 테이블의 게시된 프로젝트를 슬라이드 카드로 보여줍니다.
 */
function ProjectsPage() {
  const { projects, isLoading, errorText, isEnabled } = useProjects()

  let body
  if (!isEnabled) body = <Box sx={messageSx}>프로젝트 목록을 준비하고 있어요.</Box>
  else if (errorText) body = <Box role="alert" sx={messageSx}>{errorText}</Box>
  else if (!isLoading && projects.length === 0) body = <Box sx={messageSx}>아직 공개된 프로젝트가 없어요.</Box>
  else body = <ProjectSlider projects={projects} isLoading={isLoading} />

  return (
    <>
      <Box component="header" sx={{ bgcolor: 'var(--projects-bg)', py: { xs: 6, md: 9 }, textAlign: 'center', borderBottom: '1px solid var(--color-border-light)' }}>
        <Container maxWidth="md">
          <Typography sx={{ color: 'var(--projects-point)', fontWeight: 700, fontSize: 14, letterSpacing: '0.12em', mb: 1.5 }}>
            PROJECTS
          </Typography>
          <Typography variant="h1" sx={{ color: 'var(--color-text-primary)', fontSize: { xs: '2.25rem', sm: '3rem', md: '3.5rem' } }}>
            seooeun project
            <Box component="span" aria-hidden="true" sx={{ color: 'var(--projects-point)' }}>.</Box>
          </Typography>
          <Typography sx={{ mt: 2, color: 'var(--color-text-secondary)', fontSize: { xs: 15, sm: 17 }, wordBreak: 'keep-all' }}>
            직접 기획하고 배포까지 마친 프로젝트들이에요. 옆으로 넘겨 보세요.
          </Typography>
        </Container>
      </Box>

      <Box component="section" aria-label="프로젝트 목록" sx={{ bgcolor: 'var(--projects-bg)', py: { xs: 4, md: 7 } }}>
        <Container maxWidth="xl">{body}</Container>
      </Box>
    </>
  )
}

export default ProjectsPage
