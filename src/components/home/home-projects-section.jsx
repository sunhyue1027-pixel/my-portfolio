import Box from '@mui/material/Box'

import { DISC_GRADIENTS } from '../disc/disc-gradients'
import DiscPill from '../disc/disc-pill'
import { useProjects } from '../../hooks/use-projects'


/** 글씨: 사이트 전체와 같은 테마 변수 (라이트 = Java Brown, 다크 = Transparent Yellow) */
const TEXT = 'var(--color-text-primary)'

/** CD 아래 글씨 한 덩어리: 프로젝트 이름 + 한 줄 설명 (예전의 옆 정보표 · 작은 라벨 · 설명을 합침) */
function ProjectCaption({ title, description }) {
  return (
    <Box sx={{ color: TEXT, textAlign: 'center', wordBreak: 'keep-all' }}>
      <Box component="h3" sx={{ m: 0, fontSize: { xs: 19, sm: 24 }, fontWeight: 800, lineHeight: 1.3, letterSpacing: '-0.01em' }}>
        {title}
      </Box>
      {description && (
        <Box component="p" sx={{ m: 0, mt: 0.75, mx: 'auto', maxWidth: 560, fontSize: { xs: 14.5, sm: 16 }, fontWeight: 500, lineHeight: 1.6, color: 'var(--color-text-secondary)' }}>
          {description}
        </Box>
      )}
    </Box>
  )
}

/**
 * 홈 Projects 탭의 프로젝트 CD (참고: a24.raviklaassens.com) — HomeDiscSection 의 DiscCarousel 에 넣을 목록
 * - About Me 처럼 CD 만 보이고, 글씨(이름 + 설명)는 CD 아래 한 덩어리로
 * - CD: About Me 와 같은 무지갯빛 CD 판 + 'View →' 알약 (화면 미리보기는 CD 에 없음)
 * - 가운데 CD 를 누르면 프로젝트 창(onOpenProject)이 열려서 결과물 화면 · 설명 · 기술 · Demo · GitHub 을 봄
 * @param {(project: object, index: number) => void} [onOpenProject] - 가운데 CD 를 누르면 실행
 * @returns {{ items: import('../disc/disc-carousel').DiscItem[], message: string, projects: object[] }} 목록이 없을 때(준비 중 · 오류 · 불러오는 중 · 0개)는 message
 */
export function useProjectDiscItems(onOpenProject) {
  const { projects, isLoading, errorText, isEnabled } = useProjects()

  const message = !isEnabled
    ? '프로젝트 목록을 준비하고 있어요.'
    : errorText || (isLoading ? '프로젝트를 불러오는 중이에요…' : projects.length === 0 ? '아직 공개된 프로젝트가 없어요.' : '')
  if (message) return { items: [], message, projects: [] }

  const items = projects.map((project, i) => ({
    key: String(project.id),
    label: project.title,
    onOpen: onOpenProject ? () => onOpenProject(project, i) : undefined,
    // CD 에는 화면 미리보기 없이 About Me 와 같은 무지갯빛 CD 판만 (결과물 화면은 View 로 여는 창에서)
    art: {
      background: DISC_GRADIENTS[i % DISC_GRADIENTS.length],
      content: <DiscPill>View →</DiscPill>,
    },
    description: <ProjectCaption title={project.title} description={project.description} />,
  }))

  return { items, message: '', projects }
}
