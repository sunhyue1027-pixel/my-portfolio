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
          // Hero 카드는 다크모드에서도 파스텔 하늘색이라, 뱃지도 밝은 배경 + 브라운 글씨로 고정합니다
          sx={{ fontWeight: 700, fontSize: 15, px: 0.5, bgcolor: '#FFFCF8', color: '#3B2414' }}
        />
      ))}
    </Stack>
  )
}

export default HomeHeroContent
