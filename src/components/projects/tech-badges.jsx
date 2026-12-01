import Box from '@mui/material/Box';

import { getTechIcon } from './tech-icons';

/** 화면에는 안 보이지만 화면 낭독기는 읽는 텍스트 */
const visuallyHiddenSx = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
};

/**
 * 브랜드 색 아이콘이 들어간 동그란 마크
 * @param {{ path: string, color: string, background: string }} icon
 * @param {number} circle - 원 지름(px)
 */
function IconMark({ icon, circle }) {
  return (
    <Box
      aria-hidden="true"
      sx={{
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
        width: circle,
        height: circle,
        borderRadius: '50%',
        bgcolor: icon.background,
        border: '1px solid var(--color-border)',
      }}
    >
      <Box component="svg" viewBox="0 0 24 24" sx={{ width: circle * 0.55, height: circle * 0.55, fill: icon.color }}>
        <path d={icon.path} />
      </Box>
    </Box>
  );
}

/**
 * 기술 스택 아이콘 목록
 * - 아이콘이 있는 기술은 브랜드 원래 색 아이콘으로, 없는 기술은 글자 뱃지로 보여줍니다.
 * - 아이콘에 마우스를 올리면 기술 이름이 보이고(title), 화면 낭독기는 숨김 텍스트로 이름을 읽습니다.
 *
 * Props:
 * @param {string[]} items - 기술 이름 배열 [Required]
 * @param {'small'|'medium'} size - 크기 [Optional, 기본값: 'small']
 * @param {boolean} hasLabel - 아이콘 옆에 기술 이름도 표시할지 [Optional, 기본값: false]
 *
 * Example usage:
 * <TechBadges items={ ['React', 'Supabase'] } />
 * <TechBadges items={ techStack } size="medium" hasLabel />
 */
function TechBadges({ items, size = 'small', hasLabel = false }) {
  const isSmall = size === 'small';
  const circle = isSmall ? 30 : 28;

  return (
    <Box component="ul" aria-label="기술 스택" sx={{ display: 'flex', flexWrap: 'wrap', gap: isSmall ? 0.75 : 1, m: 0, p: 0, listStyle: 'none' }}>
      {items.map((tech) => {
        const icon = getTechIcon(tech);

        // 카드: 아이콘만
        if (icon && !hasLabel) {
          return (
            <Box component="li" key={tech} title={tech} sx={{ position: 'relative', display: 'flex' }}>
              <IconMark icon={icon} circle={circle} />
              <Box component="span" sx={visuallyHiddenSx}>{tech}</Box>
            </Box>
          );
        }

        // 상세 페이지(아이콘 + 이름) 또는 아이콘이 없는 기술(글자 뱃지)
        return (
          <Box
            component="li"
            key={tech}
            title={tech}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.75,
              minHeight: isSmall ? 30 : 38,
              pl: icon ? 0.5 : 1.25,
              pr: 1.25,
              borderRadius: 999,
              bgcolor: 'var(--projects-point-soft)',
              color: 'var(--projects-point)',
              border: '1px solid var(--color-border)',
              fontSize: isSmall ? 11.5 : 14,
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            {icon && <IconMark icon={icon} circle={circle} />}
            {tech}
          </Box>
        );
      })}
    </Box>
  );
}

export default TechBadges;
