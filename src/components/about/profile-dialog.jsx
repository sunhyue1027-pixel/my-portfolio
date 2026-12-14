import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import IconButton from '@mui/material/IconButton'

import profileCharacter from '../../assets/profile-character.svg'
import SkillsMarquee from '../skills/skills-marquee'
import { DISPLAY_FONT } from '../../theme/theme'

/**
 * 홈 About Me 의 MY(Profile) CD 를 누르면 뜨는 프로필 창
 * - 큰 영어 이름(Seoeun) 아래에 이름 · 경력 · 나이를 가는 줄 표로 (CD 캐러셀 정보표와 같은 모양)
 * - 값이 비어 있는 줄은 표시하지 않습니다.
 * - 표 아래에 기술 스택 이름이 흐르는 줄 (SkillsMarquee compact)
 *
 * @param {boolean} open - 창이 열려 있는지
 * @param {() => void} onClose - 닫기
 * @param {object} basicInfo - About Me 기본 정보 (name · discName · experience · age)
 */
function ProfileDialog({ open, onClose, basicInfo }) {
  const rows = [
    { label: '이름', value: basicInfo.name },
    { label: '경력', value: basicInfo.experience ? `${basicInfo.experience} 디자이너` : '' },
    { label: '나이', value: basicInfo.age },
  ].filter((row) => row.value)

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="profile-dialog-title"
      slotProps={{
        paper: { sx: { position: 'relative', bgcolor: 'var(--color-bg-primary)', color: 'var(--color-text-primary)', borderRadius: '24px', px: { xs: 3, sm: 4.5 }, pt: { xs: 5, sm: 6 }, pb: { xs: 4, sm: 5 }, boxShadow: '0 24px 60px rgba(35, 24, 21, 0.25)' } },
      }}
    >
      <IconButton onClick={onClose} aria-label="프로필 닫기" sx={{ position: 'absolute', top: 12, right: 12, color: 'var(--color-text-primary)' }}>
        <CloseRoundedIcon />
      </IconButton>

      {/* 머리: 동그란 프로필 이미지(사진이 없으면 직접 그린 곰 캐릭터) + PROFILE · 영어 이름 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 2, sm: 2.5 }, mb: 3 }}>
        <Box
          component="img"
          src={basicInfo.photo || profileCharacter}
          alt={basicInfo.photo ? `${basicInfo.name} 프로필 사진` : `${basicInfo.name} 프로필 캐릭터`}
          sx={{ width: { xs: 76, sm: 92 }, height: { xs: 76, sm: 92 }, flexShrink: 0, borderRadius: '50%', objectFit: 'cover', bgcolor: 'var(--pastel-sky-light)', border: '3px solid #FFFFFF', boxShadow: '0 0 0 2px var(--heading-pink-strong), 0 8px 20px rgba(35, 24, 21, 0.18)' }}
        />
        <Box>
          <Box sx={{ fontFamily: DISPLAY_FONT, fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', mb: 1 }}>
            Profile
          </Box>
          <Box component="h2" id="profile-dialog-title" sx={{ m: 0, fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 38, sm: 48 }, lineHeight: 1, letterSpacing: '-0.02em', color: 'var(--heading-pink-strong)' }}>
            {basicInfo.englishName || basicInfo.name}
          </Box>
        </Box>
      </Box>

      <Box component="dl" sx={{ m: 0 }}>
        {rows.map((row) => (
          <Box key={row.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2, py: 1.5, borderTop: '1px solid var(--color-border-strong)' }}>
            <Box component="dt" sx={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--color-text-secondary)' }}>{row.label}</Box>
            <Box component="dd" sx={{ m: 0, fontSize: 17, fontWeight: 700, textAlign: 'right' }}>{row.value}</Box>
          </Box>
        ))}
        <Box sx={{ borderTop: '1px solid var(--color-border-strong)' }} />
      </Box>

      {/* 기술 스택: 홈 아래에 있던 흐르는 줄을 창 안으로 (창 양 끝까지 꽉 차게) */}
      <Box sx={{ mt: 3.5 }}>
        <Box id="profile-skills-title" sx={{ fontFamily: DISPLAY_FONT, fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', mb: 1 }}>
          Skills
        </Box>
        <Box role="region" aria-labelledby="profile-skills-title" sx={{ mx: { xs: -3, sm: -4.5 }, overflow: 'hidden' }}>
          <SkillsMarquee variant="compact" />
        </Box>
      </Box>
    </Dialog>
  )
}

export default ProfileDialog
