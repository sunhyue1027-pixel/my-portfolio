import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import profileCharacter from '../../assets/profile-character.svg'
import { usePortfolio } from '../../hooks/use-portfolio'

const INFO_KEYS = ['major', 'education', 'experience']

/** 베이비 핑크 카드 위 글씨 (다크모드에서도 고정: 핑크 위에서 잘 읽히는 진한 네이비) */
const INK = '#1C1F33'
const INK_SUB = '#3A3F55'

const clampSx = (lines) => ({
  display: '-webkit-box',
  WebkitLineClamp: lines,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
})

/**
 * 홈 탭 About Me 섹션 내용 (homeData 사용 → About Me 탭에서 수정하면 즉시 반영)
 * - 사이드: 프로필 사진 + 기본 정보 카드
 * - 메인: showInHome 섹션 요약 ('나의 디자인 스토리'가 먼저, 2~3줄)
 * - 바로 아래 Main Skills 섹션과 물결 경계로 자연스럽게 이어집니다.
 */
function HomeAboutContent() {
  const { homeData } = usePortfolio()
  const { basicInfo, content } = homeData

  return (
    <Box sx={{ mt: 4, textAlign: 'left' }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '220px 1fr' },
          gap: { xs: 3, md: 4 },
          alignItems: 'start',
        }}
      >
        {/* 사이드: 프로필 카드 */}
        <Stack
          spacing={1.5}
          sx={{ alignItems: 'center', textAlign: 'center', p: 3, borderRadius: 5, bgcolor: '#FFFFFF' }} // 사진 뒤 작은 라운드: 흰색
        >
          {/* 업로드한 사진이 없으면 기본 캐릭터 */}
          <Avatar
            src={basicInfo.photo || profileCharacter}
            alt={basicInfo.photo ? `${basicInfo.name} 프로필 사진` : `${basicInfo.name} 프로필 캐릭터`}
            sx={{ width: 112, height: 112, bgcolor: 'var(--pastel-sky)', color: '#1C1F33', fontSize: 38, fontWeight: 800, border: '3px solid #FFFFFF' }}
          >
            {basicInfo.name.slice(0, 1)}
          </Avatar>
          <Typography sx={{ fontWeight: 800, fontSize: 20, color: INK }}>{basicInfo.name}</Typography>
          <Stack direction="row" useFlexGap spacing={0.75} sx={{ flexWrap: 'wrap', justifyContent: 'center' }}>
            {INFO_KEYS.filter((key) => basicInfo[key]).map((key) => (
              <Chip key={key} size="small" label={basicInfo[key]} sx={{ fontWeight: 700, bgcolor: 'var(--pastel-yellow)', color: '#1C1F33' }} />
            ))}
          </Stack>
        </Stack>

        {/* 메인: 섹션 요약 */}
        <Stack spacing={2.5}>
          {content.length > 0 ? (
            content.map((item, i) => (
              <Box key={item.id}>
                <Typography component="h3" sx={{ fontWeight: 800, fontSize: i === 0 ? 19 : 17, color: INK, mb: 0.75 }}>
                  {item.title}
                </Typography>
                <Typography
                  sx={{ color: INK_SUB, fontSize: i === 0 ? 16 : 15, lineHeight: 1.8, wordBreak: 'keep-all', ...clampSx(i === 0 ? 3 : 2) }}
                >
                  {item.summary}
                </Typography>
              </Box>
            ))
          ) : (
            <Typography sx={{ color: INK_SUB }}>About Me 탭에서 홈에 보여줄 이야기를 골라 주세요.</Typography>
          )}
        </Stack>
      </Box>

    </Box>
  )
}

export default HomeAboutContent
