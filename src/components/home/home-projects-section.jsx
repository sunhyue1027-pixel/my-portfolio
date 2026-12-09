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

/** 홈 Projects 배경: 위 Hero 카드와 같은 연한 하늘색 (section-tones 'sky') */
const SKY = getSectionTone('sky').card

/** 섹션 문구 (예전 홈 Projects 문구) */
const TITLE_TEXT = 'What kind of design are you looking for?'

/**
 * 문구 스타일: 예전처럼 속이 빈 외곽선 글씨. 연한 하늘색 위라 테두리는 흰색 대신 진한 네이비
 * - 넓은 화면에서는 왼쪽 위 정보표와 겹치지 않게 가운데 폭을 제한
 */
const TITLE_SX = {
  fontFamily: DISPLAY_FONT,
  fontWeight: 800,
  fontSize: { xs: 20, sm: 28, lg: 34 },
  lineHeight: 1.2,
  letterSpacing: '0.02em', // 글자끼리 붙지 않게
  // 테두리를 먼저 칠하고 배경색 글자를 위에 덮어 글자 안쪽 겹침 선을 가림 (깔끔한 외곽선)
  color: SKY,
  WebkitTextStroke: { xs: '2px #1C1F33', sm: '2.6px #1C1F33' },
  paintOrder: 'stroke fill',
  mx: 'auto',
  px: 2,
  maxWidth: { lg: 'calc(100% - 680px)' },
  wordBreak: 'keep-all',
}

/** 하늘색 위 글씨 · 선 색 */
const COLORS = { bg: SKY, ink: '#1C1F33', inkSub: '#4B5066', line: 'rgba(47, 106, 143, 0.3)', rule: 'rgba(28, 31, 51, 0.3)' }

/** 하늘색 위 네이비 외곽 버튼 (크기 변화 없이 색만) */
const linkButtonSx = {
  color: '#1C1F33',
  borderColor: 'rgba(28, 31, 51, 0.5)',
  '&:hover': { borderColor: '#1C1F33', bgcolor: 'rgba(255, 255, 255, 0.5)' },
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
 * - 연한 하늘색 배경 + 'What kind of design are you looking for?' 외곽선 문구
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
      <Box component="section" id="projects" aria-labelledby="projects-title" sx={{ bgcolor: SKY, py: { xs: 10, md: 14 }, textAlign: 'center' }}>
        <Box component="h2" id="projects-title" sx={{ m: 0, ...TITLE_SX }}>{TITLE_TEXT}</Box>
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
        </>
      ),
    },
    description: <ProjectDescription project={project} />,
  }))

  return <DiscCarousel id="projects" title={TITLE_TEXT} titleSx={TITLE_SX} items={items} colors={COLORS} panelFrom="lg" />
}

export default HomeProjectsSection
