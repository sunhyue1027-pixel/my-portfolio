import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import SkillIcon from '../skills/skill-icon'
import { usePortfolio } from '../../hooks/use-portfolio'

/** 스킬 타일 배경: 핑크 · 옐로 · 하늘을 번갈아 써서 색이 자연스럽게 섞이도록 */
const TILE_COLORS = ['var(--pastel-pink)', 'var(--pastel-yellow)', 'var(--pastel-sky)']

/**
 * 홈 Main Skills 섹션 내용: 메인 스킬(⭐) 전체를 아이콘 + 이름으로 보여줍니다.
 * About Me 탭에서 스킬을 추가하거나 메인 스킬 여부를 바꾸면 즉시 반영됩니다.
 */
function HomeSkillsContent() {
  const { mainSkills } = usePortfolio().homeData

  if (mainSkills.length === 0) {
    return <Typography sx={{ mt: 3, color: 'var(--color-text-secondary)' }}>About Me 탭에서 메인 스킬을 골라 주세요.</Typography>
  }

  return (
    <Box
      component="ul"
      aria-label="메인 스킬"
      sx={{ mt: 4, mb: 0, p: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: { xs: 1.5, sm: 2 } }}
    >
      {mainSkills.map((skill, i) => (
        <Box
          component="li"
          key={skill.id}
          sx={{
            width: { xs: 'calc((100% - 24px) / 3)', sm: 112 },
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1,
            py: 2.5,
            borderRadius: 5,
            bgcolor: TILE_COLORS[i % TILE_COLORS.length],
          }}
        >
          <SkillIcon name={skill.name} icon={skill.icon} category={skill.category} size={52} />
          {/* 파스텔 타일 위 글씨는 다크모드에서도 브라운 */}
          <Typography sx={{ fontWeight: 800, fontSize: { xs: 13, sm: 14 }, color: '#3B2414', textAlign: 'center' }}>{skill.name}</Typography>
        </Box>
      ))}
    </Box>
  )
}

export default HomeSkillsContent
