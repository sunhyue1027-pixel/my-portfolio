import Box from '@mui/material/Box';

/**
 * 기술 스택 뱃지 목록
 *
 * Props:
 * @param {string[]} items - 기술 이름 배열 [Required]
 * @param {'small'|'medium'} size - 뱃지 크기 [Optional, 기본값: 'small']
 *
 * Example usage:
 * <TechBadges items={ ['React', 'Supabase'] } />
 */
function TechBadges({ items, size = 'small' }) {
  const isSmall = size === 'small';

  return (
    <Box component="ul" aria-label="기술 스택" sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, m: 0, p: 0, listStyle: 'none' }}>
      {items.map((tech) => (
        <Box
          component="li"
          key={tech}
          sx={{
            px: isSmall ? 1 : 1.5,
            py: isSmall ? 0.25 : 0.5,
            borderRadius: 999,
            bgcolor: 'var(--projects-point-soft)',
            color: 'var(--projects-point)',
            border: '1px solid var(--color-border)',
            fontSize: isSmall ? 11.5 : 14,
            fontWeight: 600,
            lineHeight: 1.6,
            whiteSpace: 'nowrap',
          }}
        >
          {tech}
        </Box>
      ))}
    </Box>
  );
}

export default TechBadges;
