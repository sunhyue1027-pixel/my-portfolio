import Box from '@mui/material/Box'
import { getSkillCategory, getSkillIcon } from '../../data/skill-options'

/**
 * 스킬 아이콘: 카테고리 색 원 안에 이모지
 * @param {string} icon - SKILL_ICONS 키
 * @param {string} category - SKILL_CATEGORIES 키
 * @param {number|object} [size] - 원 크기(px). 반응형 객체도 가능 ({ xs: 48, sm: 56 })
 */
function SkillIcon({ icon, category, size = 48 }) {
  return (
    <Box
      aria-hidden="true"
      sx={{
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        bgcolor: getSkillCategory(category).fill,
        fontSize: typeof size === 'number' ? size * 0.46 : 22,
        lineHeight: 1,
      }}
    >
      {getSkillIcon(icon)}
    </Box>
  )
}

export default SkillIcon
