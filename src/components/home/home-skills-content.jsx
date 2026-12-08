import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import SkillIcon from '../skills/skill-icon'
import { usePortfolio } from '../../hooks/use-portfolio'

/**
 * 홈 Main Skills 섹션 내용: 메인 스킬(⭐) 전체를 아이콘 + 이름으로 보여줍니다.
 * - 아이콘 뒤 배경(원·타일 색) 없이 로고 그 자체만 보여줍니다.
 * - About Me 탭에서 스킬을 추가하거나 메인 스킬 여부를 바꾸면 즉시 반영됩니다.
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
      {mainSkills.map((skill) => (
        <Box
          component="li"
          key={skill.id}
          sx={{
            width: { xs: 'calc((100% - 24px) / 3)', sm: 112 },
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1.25,
            py: 2,
          }}
        >
          <Box sx={{ height: 52, display: 'grid', placeItems: 'center' }}>
            <SkillIcon name={skill.name} icon={skill.icon} category={skill.category} size={56} isPlain />
          </Box>
          <Typography sx={{ fontWeight: 800, fontSize: { xs: 13, sm: 14 }, color: 'var(--color-text-primary)', textAlign: 'center' }}>{skill.name}</Typography>
        </Box>
      ))}
    </Box>
  )
}

export default HomeSkillsContent
