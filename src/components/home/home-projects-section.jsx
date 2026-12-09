import GitHubIcon from '@mui/icons-material/GitHub'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

import { useProjects } from '../../hooks/use-projects'

/**
 * 프로젝트 CD 판 색: Pinterest 팔레트에서 배경색(Transparent Yellow)을 뺀 나머지 4색을 위에서부터 한 장씩
 * Sceptre Red → Cerulean Blue → Potting Soil → Java Brown (5번째 CD 부터는 다시 처음 색)
 */
const PALETTE = {
  red: '#4D0E12', // Sceptre Red
  blue: '#A5BCD6', // Cerulean Blue
  soil: '#4A2E27', // Potting Soil
  brown: '#231815', // Java Brown
}
const DISC_COLORS = [PALETTE.red, PALETTE.blue, PALETTE.soil, PALETTE.brown]

/** 글씨: 사이트 전체와 같은 테마 변수 (라이트 = Java Brown, 다크 = Transparent Yellow) */
const TEXT = 'var(--color-text-primary)'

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
 * 홈 Projects 탭의 프로젝트 CD (참고: a24.raviklaassens.com) — HomeDiscSection 의 DiscCarousel 에 넣을 목록
 * - CD: 팔레트 색 판 + 가는 홈, 가운데 동그란 라벨이 프로젝트 화면 미리보기
 * - 넓은 화면: 왼쪽 정보표에 프로젝트 이름 · 번호 · 기술 · 설명 (참고 사이트처럼). 좁은 화면: CD 아래에 설명
 * - CD 아래에는 항상 Demo · GitHub 버튼. 가운데 CD 를 누르면 상세 페이지
 * @returns {{ items: import('../disc/disc-carousel').DiscItem[], message: string }} 목록이 없을 때(준비 중 · 오류 · 불러오는 중 · 0개)는 message
 */
export function useProjectDiscItems() {
  const { projects, isLoading, errorText, isEnabled } = useProjects()

  const message = !isEnabled
    ? '프로젝트 목록을 준비하고 있어요.'
    : errorText || (isLoading ? '프로젝트를 불러오는 중이에요…' : projects.length === 0 ? '아직 공개된 프로젝트가 없어요.' : '')
  if (message) return { items: [], message }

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

  return { items, message: '' }
}
