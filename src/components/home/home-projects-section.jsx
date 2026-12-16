import Box from '@mui/material/Box'

import { SILVER_CD } from '../disc/disc-gradients'
import DiscPill from '../disc/disc-pill'
import { useProjects } from '../../hooks/use-projects'


/**
 * 홈 Projects 탭의 프로젝트 CD (참고: a24.raviklaassens.com) — HomeDiscSection 의 DiscCarousel 에 넣을 목록
 * - About Me 처럼 CD 만 보이고, 글씨(이름 + 설명)는 CD 아래 한 덩어리로
 * - CD: About Me 와 같은 무지갯빛 CD 판 + 'View →' 알약 (화면 미리보기는 CD 에 없음)
 * - 가운데 CD 를 누르면 프로젝트 페이지(/projects/:id)로: 이름 · 만든 사람 · 설명 → 실제 화면 → Demo · GitHub → 다음 프로젝트 CD
 * @returns {{ items: import('../disc/disc-carousel').DiscItem[], message: string, projects: object[] }} 목록이 없을 때(준비 중 · 오류 · 불러오는 중 · 0개)는 message
 */
export function useProjectDiscItems() {
  const { projects, isLoading, errorText, isEnabled } = useProjects()

  const message = !isEnabled
    ? '프로젝트 목록을 준비하고 있어요.'
    : errorText || (isLoading ? '프로젝트를 불러오는 중이에요…' : projects.length === 0 ? '아직 공개된 프로젝트가 없어요.' : '')
  if (message) return { items: [], message, projects: [] }

  const items = projects.map((project) => ({
    key: String(project.id),
    label: project.title,
    to: `/projects/${project.id}`, // 가운데 CD 를 누르면 프로젝트 페이지로
    // CD 에는 화면 미리보기 없이 About Me 와 같은 무지갯빛 CD 판만 (결과물 화면은 View 로 여는 창에서)
    art: {
      background: SILVER_CD, // 모든 CD 은빛으로 통일
      content: <DiscPill>View →</DiscPill>,
    },
    // 왼쪽 위 줄 노트: 제목(label) 아래에 한 줄 설명
    description: <Box component="p" sx={{ m: 0, wordBreak: 'keep-all' }}>{project.description}</Box>,
  }))

  return { items, message: '', projects }
}
