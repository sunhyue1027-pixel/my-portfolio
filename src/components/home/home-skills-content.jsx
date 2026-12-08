import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import SkillIcon from '../skills/skill-icon'
import { usePortfolio } from '../../hooks/use-portfolio'

/**
 * 홈 탭 스킬 섹션 내용: 숙련도 상위 4개 메인 스킬 (아이콘 + 이름 + 숙련도)
 * About Me 탭에서 레벨이나 메인 스킬 여부를 바꾸면 순위가 즉시 다시 계산됩니다.
 */
function HomeSkillsContent() {
  const { homeData } = usePortfolio()

  if (homeData.skills.length === 0) {
    return <Typography sx={{ mt: 3, color: 'var(--color-text-secondary)' }}>About Me 탭에서 메인 스킬을 골라 주세요.</Typography>
  }

  return (
    <Box
      component="ol"
      aria-label="숙련도 상위 스킬"
      sx={{ mt: 4, mb: 0, p: 0, listStyle: 'none', display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' }, gap: 2 }}
    >
      {homeData.skills.map((skill) => (
        <Box
          component="li"
          key={skill.id}
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, py: 2.5, borderRadius: 5, bgcolor: 'var(--color-bg-primary)' }}
        >
          <SkillIcon icon={skill.icon} category={skill.category} size={56} />
          <Typography sx={{ fontWeight: 800, fontSize: 16, color: 'var(--color-text-primary)' }}>{skill.name}</Typography>
          <Typography sx={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>{skill.level}%</Typography>
        </Box>
      ))}
    </Box>
  )
}

export default HomeSkillsContent
