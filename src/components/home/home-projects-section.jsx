import GitHubIcon from '@mui/icons-material/GitHub'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import DiscCarousel from '../disc/disc-carousel'
import { useProjects } from '../../hooks/use-projects'
import { DISPLAY_FONT } from '../../theme/theme'

/**
 * Projects 팔레트 (사용자 지정 Pinterest 팔레트에서 4가지, 하늘색 밑 연한 브라운 Potting Soil 은 제외)
 * - 프로젝트 CD 판 색은 순서대로 돌려 씁니다.
 */
const PALETTE = {
  yellow: '#F5EFC6', // Transparent Yellow
  red: '#4D0E12', // Sceptre Red
  blue: '#A5BCD6', // Cerulean Blue
  brown: '#231815', // Java Brown
}
// 배경이 Transparent Yellow 라 옐로 CD 는 묻혀서, 진한 색과 하늘색을 번갈아 씀
const DISC_COLORS = [PALETTE.red, PALETTE.blue, PALETTE.brown, PALETTE.blue]

/** 섹션 문구 (예전 홈 Projects 문구) */
const TITLE_TEXT = 'What kind of design are you looking for?'

/** 배경 · 글씨: 사이트 전체와 같은 테마 변수 (라이트 = Transparent Yellow · Java Brown, 다크 = 반대) */
const BG = 'var(--color-bg-primary)'
const TEXT = 'var(--color-text-primary)'

/**
 * 문구 스타일: 속이 빈 외곽선 글씨 (Java Brown 테두리)
 * - 테두리를 먼저 칠하고 배경색 글자를 위에 덮어 글자 안쪽 겹침 선을 가림
 * - 넓은 화면에서는 왼쪽 정보표와 겹치지 않게 가운데 폭을 제한
 */
const TITLE_SX = {
  fontFamily: DISPLAY_FONT,
  fontWeight: 800,
  fontSize: { xs: 20, sm: 28, lg: 34 },
  lineHeight: 1.2,
  letterSpacing: '0.02em',
  color: BG,
  WebkitTextStroke: { xs: `2px ${TEXT}`, sm: `2.6px ${TEXT}` },
  paintOrder: 'stroke fill',
  mx: 'auto',
  px: 2,
  maxWidth: { lg: 'calc(100% - 720px)' },
  wordBreak: 'keep-all',
}

/** 글씨 · 선 · 포인트 색 (팔레트) */
const COLORS = {
  bg: BG,
  ink: TEXT,
  inkSub: 'var(--color-text-secondary)',
  line: 'var(--pastel-sky)', // 반원 선 (Cerulean)
  rule: 'var(--color-border-strong)',
  accent: 'var(--heading-pink-strong)', // 진행 점 (라이트 Sceptre Red)
}

/** Java Brown 외곽 버튼 (주소 복사 버튼과 같은 모양, 크기 변화 없이 색만) */
const linkButtonSx = {
  color: TEXT,
  borderColor: TEXT,
  '&:hover': { borderColor: TEXT, bgcolor: 'var(--pastel-sky-light)' }, // 연한 Cerulean
}

/** 설명 글 (왼쪽 정보표 · 좁은 화면은 CD 아래) */
function ProjectText({ children, isLeft }) {
  return (
    <Box component="p" sx={{ m: 0, mx: isLeft ? 0 : 'auto', maxWidth: 760, fontSize: isLeft ? 15 : { xs: 15, sm: 18 }, fontWeight: 500, lineHeight: 1.7, color: TEXT, textAlign: isLeft ? 'left' : 'center', wordBreak: 'keep-all' }}>
      {children}
    </Box>
  )
}

/** CD 아래 버튼: Demo(사이트로 이동) · GitHub */
function ProjectActions({ project }) {
  return (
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
  )
}

/**
 * 홈 Projects 섹션: 프로젝트 CD (참고: a24.raviklaassens.com)
 * - Transparent Yellow 배경 + 'What kind of design are you looking for?' 외곽선 문구, 색은 Pinterest 팔레트 4가지
 * - CD: 팔레트 색 판 + 가는 홈, 가운데 동그란 라벨이 프로젝트 화면 미리보기
 * - 넓은 화면: 왼쪽 정보표에 프로젝트 이름 · 번호 · 기술 · 설명 (참고 사이트처럼). 좁은 화면: CD 아래에 설명
 * - CD 아래에는 항상 Demo · GitHub 버튼. 가운데 CD 를 누르면 상세 페이지
 * - 스크롤하면 CD 가 반원 선을 따라 넘어가고, 마우스를 올리면 둘레에 흰 선 + 그 프로젝트 정보로 바뀝니다.
 */
function HomeProjectsSection() {
  const { projects, isLoading, errorText, isEnabled } = useProjects()

  // 목록이 없을 때(준비 중 · 오류 · 불러오는 중 · 0개): 문구 + 안내만
  const message = !isEnabled
    ? '프로젝트 목록을 준비하고 있어요.'
    : errorText || (isLoading ? '프로젝트를 불러오는 중이에요…' : projects.length === 0 ? '아직 공개된 프로젝트가 없어요.' : '')
  if (message) {
    return (
      <Box component="section" id="projects" aria-labelledby="projects-title" sx={{ bgcolor: BG, py: { xs: 10, md: 14 }, textAlign: 'center' }}>
        <Box component="h2" id="projects-title" sx={{ m: 0, ...TITLE_SX }}>{TITLE_TEXT}</Box>
        <Typography role={errorText ? 'alert' : undefined} sx={{ mt: 3, color: COLORS.inkSub }}>{message}</Typography>
      </Box>
    )
  }

  const items = projects.map((project, i) => ({
    key: String(project.id),
    label: project.title,
    to: `/projects/${project.id}`,
    rows: [{ label: 'Stack', value: (project.tech_stack ?? []).slice(0, 3).join(', ') }],
    art: {
      background: DISC_COLORS[i % DISC_COLORS.length],
      image: project.thumbnail_url,
      imageAlt: `${project.title} 화면 미리보기`,
      isClear: true,
    },
    details: <ProjectText isLeft>{project.description}</ProjectText>,
    description: <ProjectText>{project.description}</ProjectText>,
    actions: <ProjectActions project={project} />,
  }))

  return <DiscCarousel id="projects" title={TITLE_TEXT} titleSx={TITLE_SX} items={items} colors={COLORS} panelFrom="lg" />
}

export default HomeProjectsSection
