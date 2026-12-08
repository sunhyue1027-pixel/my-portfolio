import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'

import { usePortfolio } from '../../hooks/use-portfolio'

const INFO_KEYS = ['experience', 'major', 'education']

/**
 * 홈 Hero 카드 안 기본 정보 뱃지 (신입 · 웹디자이너 · 학력)
 */
function HomeHeroContent() {
  const { basicInfo } = usePortfolio().aboutMeData
  const items = INFO_KEYS.map((key) => basicInfo[key]).filter(Boolean)

  if (items.length === 0) return null

  return (
    <Stack component="ul" direction="row" useFlexGap spacing={1} sx={{ mt: 3, p: 0, listStyle: 'none', flexWrap: 'wrap', justifyContent: 'center' }}>
      {items.map((item) => (
        <Chip
          component="li"
          key={item}
          label={item}
          // 연한 하늘색 Hero 위에서도 또렷하도록 흰 배지 + 얇은 테두리 + 브라운 글씨
          sx={{ fontWeight: 700, fontSize: 15, px: 0.5, bgcolor: '#FFFFFF', color: '#3B2414', border: '1px solid var(--color-border)' }}
        />
      ))}
    </Stack>
  )
}

export default HomeHeroContent
