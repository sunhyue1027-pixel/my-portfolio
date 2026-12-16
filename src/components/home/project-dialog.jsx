import { Link } from 'react-router'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import GitHubIcon from '@mui/icons-material/GitHub'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import IconButton from '@mui/material/IconButton'

import TechBadges from '../projects/tech-badges'
import { DISPLAY_FONT } from '../../theme/theme'

const TEXT = 'var(--color-text-primary)'

/** Java Brown 외곽 버튼 (크기 변화 없이 색만) */
const outlineButtonSx = {
  color: TEXT,
  borderColor: TEXT,
  '&:hover': { borderColor: TEXT, bgcolor: 'var(--pastel-sky-light)' },
}

/**
 * 홈 Projects CD 의 'View' 를 누르면 뜨는 프로젝트 창 (MY CD 프로필 창과 같은 모양)
 * - 위: 화면 미리보기 / 아래: 번호 · 이름 · 설명 · 소개 · 기술 · Demo · GitHub · 상세 페이지
 *
 * @param {boolean} open - 창이 열려 있는지
 * @param {object | null} project - 보여줄 프로젝트 (닫히는 동안에도 내용이 남도록 부모가 마지막 값을 유지)
 * @param {string} [counter] - '01 / 04' 같은 번호
 * @param {() => void} onClose - 닫기
 */
function ProjectDialog({ open, project, counter = '', onClose }) {
  return (
    <Dialog
      open={open && Boolean(project)}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="project-dialog-title"
      slotProps={{
        paper: { sx: { position: 'relative', bgcolor: 'var(--color-bg-primary)', color: TEXT, borderRadius: '24px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(35, 24, 21, 0.25)' } },
      }}
    >
      {project && (
        <>
          <IconButton onClick={onClose} aria-label="프로젝트 창 닫기" sx={{ position: 'absolute', zIndex: 1, top: 12, right: 12, color: TEXT, bgcolor: 'rgba(255, 255, 255, 0.9)', '&:hover': { bgcolor: '#FFFFFF' } }}>
            <CloseRoundedIcon />
          </IconButton>

          {/* 화면 미리보기 */}
          {project.thumbnail_url && (
            <Box component="img" src={project.thumbnail_url} alt={`${project.title} 화면 미리보기`} sx={{ display: 'block', width: '100%', aspectRatio: '16 / 10', objectFit: 'cover', objectPosition: 'top', bgcolor: '#FFFFFF', borderBottom: '1px solid var(--color-border-strong)' }} />
          )}

          <Box sx={{ px: { xs: 3, sm: 4.5 }, pt: { xs: 3, sm: 3.5 }, pb: { xs: 3.5, sm: 4.5 }, overflowY: 'auto', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>{/* 글이 길면 스크롤은 되지만 스크롤바는 안 보이게 */}
            <Box sx={{ fontFamily: DISPLAY_FONT, fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', mb: 1 }}>
              Project{counter && ` · ${counter}`}
            </Box>
            <Box component="h2" id="project-dialog-title" sx={{ m: 0, fontWeight: 800, fontSize: { xs: 26, sm: 32 }, lineHeight: 1.2, letterSpacing: '-0.02em', color: 'var(--heading-pink-strong)', wordBreak: 'keep-all' }}>
              {project.title}
            </Box>
            {project.description && (
              <Box component="p" sx={{ m: 0, mt: 1.25, fontSize: { xs: 15, sm: 17 }, fontWeight: 600, lineHeight: 1.6, wordBreak: 'keep-all' }}>
                {project.description}
              </Box>
            )}
            {project.content && (
              <Box component="p" sx={{ m: 0, mt: 2, fontSize: { xs: 14, sm: 15 }, lineHeight: 1.8, color: 'var(--color-text-secondary)', whiteSpace: 'pre-line', wordBreak: 'keep-all' }}>
                {project.content}
              </Box>
            )}

            {project.tech_stack?.length > 0 && (
              <Box sx={{ mt: 2.5, pt: 2, borderTop: '1px solid var(--color-border-strong)' }}>
                <TechBadges items={project.tech_stack} size="medium" hasLabel />
              </Box>
            )}

            <Box sx={{ mt: 3, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              <Button component="a" href={project.detail_url} target="_blank" rel="noopener noreferrer" variant="outlined" startIcon={<OpenInNewIcon />} sx={outlineButtonSx}>
                Demo
              </Button>
              {project.github_url && (
                <Button component="a" href={project.github_url} target="_blank" rel="noopener noreferrer" variant="outlined" startIcon={<GitHubIcon />} sx={outlineButtonSx}>
                  GitHub
                </Button>
              )}
              <Button component={Link} to={`/projects/${project.id}`} endIcon={<ArrowForwardRoundedIcon />} sx={{ ml: { sm: 'auto' }, color: 'var(--heading-pink-strong)', fontWeight: 700 }}>
                상세 페이지
              </Button>
            </Box>
          </Box>
        </>
      )}
    </Dialog>
  )
}

export default ProjectDialog
