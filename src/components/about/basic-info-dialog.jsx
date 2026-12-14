import { useState } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'

const FIELDS = [
  { key: 'name', label: '이름', required: true },
  { key: 'major', label: '전공' },
  { key: 'education', label: '학력', helperText: '비워 두면 화면에 표시되지 않아요.' },
  { key: 'experience', label: '경력' },
  { key: 'age', label: '나이', helperText: '홈 Elsie CD 프로필 창에 표시돼요.' },
  { key: 'tagline', label: '한 줄 소개', helperText: '홈 화면 Hero 에 표시돼요.', multiline: true },
]

/**
 * 기본 정보 수정 다이얼로그 (부모에서 열 때만 그려서, 열 때마다 현재 값으로 채워집니다)
 *
 * @param {object} basicInfo - 현재 기본 정보
 * @param {() => void} onClose
 * @param {(patch: object) => void} onSave
 */
function BasicInfoDialog({ basicInfo, onClose, onSave }) {
  const [values, setValues] = useState(() => Object.fromEntries(FIELDS.map(({ key }) => [key, basicInfo[key]])))
  const isNameEmpty = !values.name?.trim()

  const handleSubmit = (event) => {
    event.preventDefault()
    if (isNameEmpty) return
    onSave(Object.fromEntries(Object.entries(values).map(([key, value]) => [key, (value ?? '').trim()])))
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{ paper: { component: 'form', onSubmit: handleSubmit, noValidate: true } }}
    >
      <DialogTitle sx={{ fontWeight: 800 }}>기본 정보 수정</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          {FIELDS.map(({ key, label, required, helperText, multiline }, i) => (
            <TextField
              key={key}
              label={label}
              multiline={multiline}
              minRows={multiline ? 2 : undefined}
              value={values[key] ?? ''}
              onChange={(event) => setValues((prev) => ({ ...prev, [key]: event.target.value }))}
              required={required}
              error={required && isNameEmpty}
              helperText={required && isNameEmpty ? '이름을 입력해 주세요.' : helperText}
              autoFocus={i === 0}
              slotProps={{ htmlInput: { maxLength: multiline ? 120 : 40 } }}
            />
          ))}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose}>취소</Button>
        <Button type="submit" variant="contained" disabled={isNameEmpty}>
          저장
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default BasicInfoDialog
