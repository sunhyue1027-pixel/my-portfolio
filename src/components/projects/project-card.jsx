import { Link } from 'react-router';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import GitHubIcon from '@mui/icons-material/GitHub';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

import ProjectThumbnail from './project-thumbnail';
import TechBadges from './tech-badges';

/** 버튼 누를 때 살짝 눌리는 애니메이션 (클릭/터치 피드백) */
const pressSx = {
  transition: 'transform 0.12s ease, background-color 0.2s ease',
  '&:active': { transform: 'scale(0.94)' },
};

const smallButtonSx = {
  ...pressSx,
  flex: 1,
  minWidth: 0,
  minHeight: 40,
  px: 1,
  fontSize: 13,
  '& .MuiButton-startIcon': { mx: { xs: 0, sm: 0.5 } },
};

/**
 * 프로젝트 카드 (썸네일 + 제목 + 한 줄 설명 + 기술 뱃지 + 버튼 3개)
 *
 * Props:
 * @param {object} project - projects 테이블 한 행 [Required]
 * @param {boolean} isPriority - 첫 화면 카드라 이미지를 바로 불러올지 [Optional, 기본값: false]
 *
 * Example usage:
 * <ProjectCard project={ project } />
 */
function ProjectCard({ project, isPriority = false }) {
  const { id, title, description, tech_stack: techStack, detail_url: demoUrl, github_url: githubUrl, thumbnail_url: thumbnailUrl } = project;
  const titleId = `project-${id}-title`;

  return (
    <Box
      component="article"
      aria-labelledby={titleId}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        bgcolor: 'var(--color-bg-primary)',
        border: '1px solid var(--color-border)',
        borderRadius: 3,
        transition: 'transform 0.25s ease, box-shadow 0.25s ease',
        // 호버 효과: 확대 (마우스가 있는 기기에서만)
        '@media (hover: hover)': {
          '&:hover': { transform: 'scale(1.04)', boxShadow: '0 14px 32px rgba(95, 0, 128, 0.14)', zIndex: 1 },
        },
        // 모바일 터치 피드백: 누르는 동안 살짝 작아짐
        '@media (hover: none)': {
          '&:active': { transform: 'scale(0.98)' },
        },
        '@media (prefers-reduced-motion: reduce)': { transition: 'none', '&:hover, &:active': { transform: 'none' } },
      }}
    >
      <ProjectThumbnail src={thumbnailUrl} title={title} isPriority={isPriority} />

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, p: { xs: 1.5, sm: 2 } }}>
        <Box
          component="h3"
          id={titleId}
          sx={{ m: 0, fontSize: { xs: 15, sm: 17 }, fontWeight: 700, color: 'var(--color-text-primary)', lineHeight: 1.4, wordBreak: 'keep-all' }}
        >
          {title}
        </Box>

        {/* 한 줄 설명: 줄바꿈 없이 한 줄로, 넘치면 … 처리 (전체 문구는 title 툴팁) */}
        <Box
          component="p"
          title={description}
          sx={{
            m: 0,
            fontSize: { xs: 12.5, sm: 14 },
            color: 'var(--color-text-secondary)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {description}
        </Box>

        <TechBadges items={techStack} />

        <Box sx={{ mt: 'auto', pt: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
          <Box sx={{ display: 'flex', gap: 0.75 }}>
            <Button
              component="a"
              href={demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="outlined"
              size="small"
              aria-label={`${title} Live Demo 새 창으로 열기`}
              startIcon={<OpenInNewIcon fontSize="small" />}
              sx={smallButtonSx}
            >
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Demo</Box>
            </Button>
            {githubUrl && (
              <Button
                component="a"
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="outlined"
                size="small"
                aria-label={`${title} GitHub 소스 코드 새 창으로 열기`}
                startIcon={<GitHubIcon fontSize="small" />}
                sx={smallButtonSx}
              >
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>GitHub</Box>
              </Button>
            )}
          </Box>

          <Button
            component={Link}
            to={`/projects/${id}`}
            variant="contained"
            size="small"
            endIcon={<ArrowForwardIcon fontSize="small" />}
            aria-label={`${title} 상세 보기`}
            sx={{ ...pressSx, minHeight: 40, fontSize: 13, px: 1 }}
          >
            View Details
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export default ProjectCard;
