import { Link, useParams } from 'react-router'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import GitHubIcon from '@mui/icons-material/GitHub'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'

import ProjectThumbnail from '../components/projects/project-thumbnail'
import TechBadges from '../components/projects/tech-badges'
import { useProject } from '../hooks/use-projects'
import NotFoundPage from './NotFoundPage'

/** 버튼 피드백은 색 변화만 (크기·위치 변화 없음) */
const pressSx = { transition: 'background-color 0.2s ease' }

/**
 * 프로젝트 상세 페이지 (/projects/:id)
 */
function ProjectDetailPage() {
  const { id } = useParams()
  const { project, isLoading, errorText } = useProject(id)

  if (isLoading) {
    return (
      <Box sx={{ py: 16, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress aria-label="프로젝트 불러오는 중" sx={{ color: 'var(--color-primary)' }} />
      </Box>
    )
  }

  if (errorText) {
    return <Box role="alert" sx={{ py: 16, textAlign: 'center', color: 'var(--color-text-secondary)' }}>{errorText}</Box>
  }

  if (!project) return <NotFoundPage />

  return (
    <Box sx={{ bgcolor: 'var(--projects-bg)', py: { xs: 4, md: 7 } }}>
      <Container maxWidth="md">
        <Button component={Link} to="/#projects" startIcon={<ArrowBackIcon />} sx={{ ...pressSx, mb: 2, color: 'var(--projects-point)' }}>
          프로젝트 목록
        </Button>

        <Box
          component="article"
          sx={{ bgcolor: 'var(--projects-surface)', border: '1px solid var(--color-border)', borderRadius: 4, overflow: 'hidden' }}
        >
          <ProjectThumbnail src={project.thumbnail_url} title={project.title} isPriority />

          <Box sx={{ p: { xs: 3, sm: 5 } }}>
            <Typography variant="h1" sx={{ fontSize: { xs: '1.75rem', sm: '2.25rem' }, color: 'var(--color-text-primary)', wordBreak: 'keep-all' }}>
              {project.title}
            </Typography>
            <Typography sx={{ mt: 1, fontSize: { xs: 16, sm: 18 }, color: 'var(--color-text-secondary)', wordBreak: 'keep-all' }}>
              {project.description}
            </Typography>

            <Box sx={{ mt: 3 }}>
              <TechBadges items={project.tech_stack} size="medium" hasLabel />
            </Box>

            {project.content && (
              <Box component="section" aria-labelledby="project-about" sx={{ mt: 4 }}>
                <Typography id="project-about" component="h2" sx={{ fontSize: 18, fontWeight: 700, mb: 1, color: 'var(--color-text-primary)' }}>
                  프로젝트 소개
                </Typography>
                <Typography sx={{ lineHeight: 1.85, color: 'var(--color-text-secondary)', wordBreak: 'keep-all', whiteSpace: 'pre-line' }}>
                  {project.content}
                </Typography>
              </Box>
            )}

            <Box sx={{ mt: 5, display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
              <Button
                component="a"
                href={project.detail_url}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                startIcon={<OpenInNewIcon />}
                sx={pressSx}
              >
                Live Demo
              </Button>
              {project.github_url && (
                <Button
                  component="a"
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outlined"
                  startIcon={<GitHubIcon />}
                  sx={pressSx}
                >
                  GitHub
                </Button>
              )}
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  )
}

export default ProjectDetailPage
