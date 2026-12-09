import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'

import ProjectSlider from '../projects/project-slider'
import { useProjects } from '../../hooks/use-projects'
import { getSectionTone } from '../../data/section-tones'

/** 홈 Projects 배경: 밝은 블루 네이비 (section-tones 'navy') */
const NAVY = getSectionTone('navy').card

const messageSx = { py: 8, textAlign: 'center', color: 'rgba(255, 255, 255, 0.85)', fontSize: 16 }

/**
 * 홈 Projects 섹션 (한 페이지 포트폴리오)
 * - 네이비 배경 + 화사한 노란 큰 제목 + 흰 외곽선 문구 (예전 홈 Projects 카드 디자인 유지)
 * - 아래에 Supabase 프로젝트 목록 슬라이더 (옆으로 넘겨 보기, 카드의 View Details 는 상세 페이지로)
 */
function HomeProjectsSection() {
  const { projects, isLoading, errorText, isEnabled } = useProjects()

  let body
  if (!isEnabled) body = <Box sx={messageSx}>프로젝트 목록을 준비하고 있어요.</Box>
  else if (errorText) body = <Box role="alert" sx={messageSx}>{errorText}</Box>
  else if (!isLoading && projects.length === 0) body = <Box sx={messageSx}>아직 공개된 프로젝트가 없어요.</Box>
  else body = <ProjectSlider projects={projects} isLoading={isLoading} />

  return (
    <Box component="section" id="projects" aria-labelledby="projects-title" sx={{ bgcolor: NAVY, py: { xs: 8, md: 12 }, scrollMarginTop: 0 }}>
      <Container maxWidth="lg" sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
        <Typography
          id="projects-title"
          variant="h2"
          sx={{ color: 'var(--point-yellow)', textShadow: 'none', fontWeight: 800, fontSize: { xs: '2.9rem', sm: '3.9rem', md: '4.6rem' }, mb: { xs: 2, sm: 3 } }}
        >
          Projects
        </Typography>
        {/* 크게, 안은 비우고 흰 테두리만 (외곽선 글씨) */}
        <Typography
          sx={{ fontSize: { xs: 24, sm: 34, md: 40 }, fontWeight: 800, lineHeight: 1.25, maxWidth: 960, mx: 'auto', color: 'transparent', WebkitTextStroke: { xs: '1.5px #FFFFFF', sm: '2px #FFFFFF' } }}
        >
          What kind of design are you looking for?
        </Typography>
      </Container>

      <Container maxWidth="xl">{body}</Container>
    </Box>
  )
}

export default HomeProjectsSection
