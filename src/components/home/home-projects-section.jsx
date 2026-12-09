import GitHubIcon from '@mui/icons-material/GitHub'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import DiscCarousel from '../disc/disc-carousel'
import TechBadges from '../projects/tech-badges'
import { useProjects } from '../../hooks/use-projects'
import { getSectionTone } from '../../data/section-tones'
import { DISPLAY_FONT } from '../../theme/theme'

/** 홈 Projects 배경: 밝은 블루 네이비 (section-tones 'navy') */
const NAVY = getSectionTone('navy').card

/** 화사한 노란 큰 제목 (예전 홈 Projects 제목) */
const TITLE_SX = { fontFamily: DISPLAY_FONT, color: 'var(--point-yellow)', fontWeight: 800, letterSpacing: '-0.02em', fontSize: { xs: '2.6rem', sm: '3.4rem' }, lineHeight: 1.1 }

/** 네이비 위 글씨 · 선 색 */
const COLORS = { bg: NAVY, ink: '#FFFFFF', inkSub: 'rgba(255, 255, 255, 0.72)', line: 'rgba(255, 255, 255, 0.3)', rule: 'rgba(255, 255, 255, 0.35)' }

/** 네이비 위 흰 외곽 버튼 (크기 변화 없이 색만) */
const linkButtonSx = {
  color: '#FFFFFF',
  borderColor: 'rgba(255, 255, 255, 0.7)',
  '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.12)' },
}

/** CD 아래 설명: 한 줄 소개 + 기술 뱃지 + Demo / GitHub / 자세히 */
function ProjectDescription({ project }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: { xs: 1.25, sm: 1.75 } }}>
      <Box component="p" sx={{ m: 0, maxWidth: 760, fontSize: { xs: 15, sm: 19 }, fontWeight: 500, lineHeight: 1.6, wordBreak: 'keep-all' }}>
        {project.description}
      </Box>
      <TechBadges items={project.tech_stack ?? []} />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}>
        <Button component="a" href={project.detail_url} target="_blank" rel="noopener noreferrer" variant="outlined" size="small" startIcon={<OpenInNewIcon fontSize="small" />} sx={linkButtonSx}>
          Demo
        </Button>
        {project.github_url && (
          <Button component="a" href={project.github_url} target="_blank" rel="noopener noreferrer" variant="outlined" size="small" startIcon={<GitHubIcon fontSize="small" />} sx={linkButtonSx}>
            GitHub
          </Button>
        )}
      </Box>
    </Box>
  )
}

/**
 * 홈 Projects 섹션: 프로젝트 CD (참고: a24.raviklaassens.com)
 * - 프로젝트 화면 미리보기(썸네일)가 CD 판 그림이 되고, 위에 제목이 써집니다.
 * - 스크롤하면 CD 가 반원 선을 따라 넘어가고, 마우스를 올리면 둘레에 선이 그려지며 그 프로젝트 설명이 아래에 나옵니다.
 * - 가운데 CD 를 누르면 프로젝트 상세 페이지로, 아래 Demo · GitHub 버튼은 새 창으로
 */
function HomeProjectsSection() {
  const { projects, isLoading, errorText, isEnabled } = useProjects()

  // 목록이 없을 때(준비 중 · 오류 · 불러오는 중 · 0개): 제목 + 안내 문구만
  const message = !isEnabled
    ? '프로젝트 목록을 준비하고 있어요.'
    : errorText || (isLoading ? '프로젝트를 불러오는 중이에요…' : projects.length === 0 ? '아직 공개된 프로젝트가 없어요.' : '')
  if (message) {
    return (
      <Box component="section" id="projects" aria-labelledby="projects-title" sx={{ bgcolor: NAVY, py: { xs: 10, md: 14 }, textAlign: 'center' }}>
        <Box component="h2" id="projects-title" sx={{ m: 0, ...TITLE_SX }}>Projects</Box>
        <Typography role={errorText ? 'alert' : undefined} sx={{ mt: 3, color: COLORS.inkSub }}>{message}</Typography>
      </Box>
    )
  }

  const items = projects.map((project) => ({
    key: String(project.id),
    label: project.title,
    to: `/projects/${project.id}`,
    rows: [{ label: 'Stack', value: (project.tech_stack ?? []).slice(0, 3).join(', ') }],
    art: {
      background: '#1C1F33',
      image: project.thumbnail_url,
      imageAlt: `${project.title} 화면 미리보기`,
      content: (
        <>
          {/* 그림 위 글씨가 잘 보이도록 위쪽을 살짝 어둡게 */}
          <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(28, 31, 51, 0.78) 0%, rgba(28, 31, 51, 0.15) 45%, rgba(28, 31, 51, 0.45) 100%)' }} />
          <Box sx={{ position: 'absolute', top: '15%', left: '14%', right: '14%', textAlign: 'center', fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 20, sm: 'clamp(20px, 3.2vh, 30px)' }, lineHeight: 1.1, letterSpacing: '-0.02em', color: '#FFFFFF', wordBreak: 'keep-all' }}>
            {project.title}
          </Box>
          <Box sx={{ position: 'absolute', bottom: '12%', left: 0, right: 0, textAlign: 'center', fontFamily: DISPLAY_FONT, fontSize: { xs: 9, sm: 11 }, fontWeight: 700, letterSpacing: '0.24em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.85)' }}>
            SEOEUN · Project
          </Box>
        </>
      ),
    },
    description: <ProjectDescription project={project} />,
  }))

  return <DiscCarousel id="projects" title="Projects" titleSx={TITLE_SX} items={items} colors={COLORS} />
}

export default HomeProjectsSection
