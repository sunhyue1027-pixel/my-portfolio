import { useId, useState } from 'react'
import AddAPhotoOutlinedIcon from '@mui/icons-material/AddAPhotoOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import BasicInfoDialog from './basic-info-dialog'
import profileCharacter from '../../assets/profile-character.svg'
import { usePortfolio } from '../../hooks/use-portfolio'
import { IS_EDIT_MODE } from '../../utils/edit-mode'
import { PHOTO_MAX_BYTES, PHOTO_TYPES } from '../../utils/validate-guestbook'

/** 이름 아래에 표시할 기본 정보 항목 (값이 비어 있으면 숨김) */
const INFO_FIELDS = [
  { key: 'major', label: '전공' },
  { key: 'education', label: '학력' },
  { key: 'experience', label: '경력' },
]

const PHOTO_SIZE = { xs: 140, sm: 168 }

/**
 * About Me 상단 프로필 카드 (사진 업로드 + 기본 정보 + 정보 수정)
 * - 데이터는 PortfolioContext 에서 읽고 쓰므로, 수정하면 홈 탭 프로필 카드에도 바로 반영됩니다.
 */
function ProfileCard() {
  const { aboutMeData, setPhoto: onPhotoChange, updateBasicInfo } = usePortfolio()
  const { basicInfo } = aboutMeData
  const inputId = useId()
  const [errorText, setErrorText] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const infoItems = INFO_FIELDS.filter(({ key }) => basicInfo[key])

  const handleSelect = (event) => {
    const file = event.target.files?.[0]
    event.target.value = '' // 같은 파일을 다시 골라도 onChange 가 동작하도록
    if (!file) return

    if (!PHOTO_TYPES.includes(file.type)) {
      setErrorText('JPG, PNG, WEBP, GIF 이미지만 올릴 수 있어요.')
      return
    }
    if (file.size > PHOTO_MAX_BYTES) {
      setErrorText('5MB 이하의 사진을 올려 주세요.')
      return
    }
    setErrorText('')
    onPhotoChange(file)
  }

  return (
    <Card>
      <CardContent sx={{ p: { xs: 3, sm: 5 }, '&:last-child': { pb: { xs: 3, sm: 5 } } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={{ xs: 3, sm: 5 }}
          sx={{ alignItems: 'center', textAlign: { xs: 'center', sm: 'left' } }}
        >
          {/* 프로필 사진 업로드 영역: 사진이 없으면 점선 원, 있으면 사진 미리보기 */}
          <Stack spacing={1.5} sx={{ alignItems: 'center', flexShrink: 0 }}>
            {/* 방문자 화면에서는 사진만 보여 주고, 편집 모드에서만 눌러서 사진을 바꿀 수 있습니다 */}
            <Box
              component={IS_EDIT_MODE ? 'label' : 'div'}
              htmlFor={IS_EDIT_MODE ? inputId : undefined}
              sx={{
                position: 'relative',
                width: PHOTO_SIZE,
                height: PHOTO_SIZE,
                borderRadius: '50%',
                overflow: 'hidden',
                display: 'grid',
                placeItems: 'center',
                cursor: IS_EDIT_MODE ? 'pointer' : 'default',
                bgcolor: 'var(--pastel-sky-light)',
                border: '3px solid var(--pastel-sky)',
                color: 'var(--color-text-secondary)',
                transition: 'background-color 0.2s ease',
                '&:hover .photo-hint, &:focus-within .photo-hint': { opacity: 1 },
                '&:focus-within': { outline: '2px solid var(--color-secondary)', outlineOffset: 3 },
              }}
            >
              {/* 사진이 없으면 기본 캐릭터를 보여줍니다 */}
              <Box
                component="img"
                src={basicInfo.photo || profileCharacter}
                alt={basicInfo.photo ? `${basicInfo.name} 프로필 사진` : `${basicInfo.name} 프로필 캐릭터`}
                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              {/* 마우스를 올리면 '사진 바꾸기' 안내가 나타납니다 (편집 모드만) */}
              {IS_EDIT_MODE && (
              <>
              <Stack
                className="photo-hint"
                spacing={0.5}
                aria-hidden="true"
                sx={{
                  position: 'absolute',
                  inset: 0,
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'rgba(59, 36, 20, 0.45)',
                  color: '#FFFFFF',
                  fontSize: 13,
                  fontWeight: 700,
                  opacity: 0,
                  transition: 'opacity 0.2s ease',
                }}
              >
                <AddAPhotoOutlinedIcon />
                <span>{basicInfo.photo ? '사진 바꾸기' : '사진 올리기'}</span>
              </Stack>
              <Box
                component="input"
                id={inputId}
                type="file"
                accept={PHOTO_TYPES.join(',')}
                onChange={handleSelect}
                aria-label="프로필 사진 선택"
                sx={{ position: 'absolute', width: 1, height: 1, opacity: 0, overflow: 'hidden' }}
              />
              </>
              )}
            </Box>

            {IS_EDIT_MODE && basicInfo.photo && (
              <Button size="small" variant="outlined" onClick={() => onPhotoChange(null)}>
                사진 삭제
              </Button>
            )}
            {errorText && (
              <Typography role="alert" sx={{ fontSize: 13, color: 'error.main', maxWidth: 200 }}>
                {errorText}
              </Typography>
            )}
          </Stack>

          {/* 기본 정보 */}
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: 14, fontWeight: 700, letterSpacing: '0.12em', color: 'var(--color-text-primary)', mb: 1 }}>
              HELLO, I&apos;M
            </Typography>
            <Typography
              variant="h2"
              sx={{ fontSize: { xs: '2.2rem', sm: '2.8rem' }, color: 'var(--color-text-primary)', mb: 2.5 }}
            >
              {basicInfo.name}
            </Typography>

            <Stack
              component="dl"
              direction="row"
              useFlexGap
              spacing={1.5}
              sx={{ m: 0, flexWrap: 'wrap', justifyContent: { xs: 'center', sm: 'flex-start' } }}
            >
              {infoItems.map(({ key, label }) => (
                <Stack key={key} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Typography component="dt" sx={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>
                    {label}
                  </Typography>
                  <Chip
                    component="dd"
                    label={basicInfo[key]}
                    sx={{
                      m: 0,
                      fontWeight: 700,
                      bgcolor: 'var(--pastel-yellow)',
                      color: '#231815', // 옐로 칩 위에서는 다크모드에서도 Java Brown 글씨
                    }}
                  />
                </Stack>
              ))}
            </Stack>

            {IS_EDIT_MODE && (
              <Button size="small" startIcon={<EditOutlinedIcon />} onClick={() => setIsEditing(true)} sx={{ mt: 2.5, ml: -1 }}>
                정보 수정
              </Button>
            )}
          </Box>
        </Stack>
      </CardContent>

      {isEditing && <BasicInfoDialog basicInfo={basicInfo} onClose={() => setIsEditing(false)} onSave={updateBasicInfo} />}
    </Card>
  )
}

export default ProfileCard
