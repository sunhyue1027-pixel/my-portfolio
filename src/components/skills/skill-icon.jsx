import Box from '@mui/material/Box'
import { getTechIcon } from '../projects/tech-icons'
import { getSkillCategory, getSkillIcon } from '../../data/skill-options'

/**
 * 로고가 simple-icons 에 없는 도구 → 공식 앱 아이콘처럼 '배경색 + 두 글자'로 표시
 * (Adobe 앱 아이콘 스타일)
 */
const LETTER_ICONS = {
  photoshop: { text: 'Ps', color: '#31A8FF', background: '#001E36' },
  illustrator: { text: 'Ai', color: '#FF9A00', background: '#330000' },
}

const circleSx = (size) => ({
  flexShrink: 0,
  width: size,
  height: size,
  borderRadius: '50%',
  display: 'grid',
  placeItems: 'center',
  lineHeight: 1,
})

/**
 * 스킬 아이콘 (원 안에 표시)
 * 1. 알려진 기술(HTML, CSS, JavaScript, React, Figma …) → 브랜드 로고 + 브랜드 원래 색
 * 2. Photoshop · Illustrator → 앱 아이콘 색의 'Ps' / 'Ai'
 * 3. 그 밖의 스킬 → 이모지 + 카테고리 색 원
 *
 * @param {string} name - 스킬 이름 (브랜드 로고를 찾을 때 사용)
 * @param {string} icon - SKILL_ICONS 키 (로고가 없을 때 이모지)
 * @param {string} category - SKILL_CATEGORIES 키
 * @param {number} [size] - 원 크기(px)
 */
function SkillIcon({ name = '', icon, category, size = 48 }) {
  const tech = getTechIcon(name)
  if (tech) {
    return (
      <Box aria-hidden="true" sx={{ ...circleSx(size), bgcolor: tech.background, border: '1px solid var(--color-border)' }}>
        <Box component="svg" viewBox="0 0 24 24" sx={{ width: size * 0.5, height: size * 0.5, fill: tech.color }}>
          <path d={tech.path} />
        </Box>
      </Box>
    )
  }

  const letter = LETTER_ICONS[name.trim().toLowerCase()]
  if (letter) {
    return (
      <Box
        aria-hidden="true"
        sx={{ ...circleSx(size), bgcolor: letter.background, color: letter.color, fontWeight: 800, fontSize: size * 0.38, fontFamily: 'Arial, sans-serif' }}
      >
        {letter.text}
      </Box>
    )
  }

  return (
    <Box aria-hidden="true" sx={{ ...circleSx(size), bgcolor: getSkillCategory(category).fill, fontSize: size * 0.46 }}>
      {getSkillIcon(icon)}
    </Box>
  )
}

export default SkillIcon
