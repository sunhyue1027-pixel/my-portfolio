import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import MenuItem from '@mui/material/MenuItem'
import Slider from '@mui/material/Slider'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'

import { SKILL_CATEGORIES, SKILL_ICONS } from '../../data/skill-options'

const EMPTY_SKILL = { icon: 'sparkles', name: '', level: 50, category: 'Frontend', showInHome: true }

/**
 * 스킬 추가 / 수정 다이얼로그
 * - skill 이 있으면 '수정', 없으면 '추가' 모드입니다.
 * - 부모에서 key 를 바꿔 주면 열릴 때마다 입력값이 새로 채워집니다.
 *
 * @param {boolean} open
 * @param {object|null} skill - 수정할 스킬 (추가 모드면 null)
 * @param {() => void} onClose
 * @param {(values: object) => void} onSubmit - 저장 시 입력값 전달
 * @param {(id: number) => void} [onDelete] - 수정 모드에서 삭제 버튼
 */
function SkillFormDialog({ open, skill, onClose, onSubmit, onDelete }) {
  const isEdit = Boolean(skill)
  const [values, setValues] = useState(() => ({ ...EMPTY_SKILL, ...skill }))
  const [nameError, setNameError] = useState('')

  const setField = (field) => (value) => setValues((prev) => ({ ...prev, [field]: value }))

  const handleSubmit = (event) => {
    event.preventDefault()
    const name = values.name.trim()
    if (!name) {
      setNameError('스킬 이름을 입력해 주세요.')
      return
    }
    onSubmit({ icon: values.icon, name, level: values.level, category: values.category, showInHome: values.showInHome })
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{ paper: { component: 'form', onSubmit: handleSubmit, noValidate: true } }}
    >
      <DialogTitle sx={{ fontWeight: 800 }}>{isEdit ? '스킬 수정' : '스킬 추가'}</DialogTitle>

      <DialogContent>
        <Stack spacing={3} sx={{ pt: 1 }}>
          <TextField
            label="스킬 이름"
            value={values.name}
            onChange={(event) => {
              setField('name')(event.target.value)
              if (nameError) setNameError('')
            }}
            error={Boolean(nameError)}
            helperText={nameError || '예: TypeScript, Photoshop, MySQL'}
            autoFocus
            required
            slotProps={{ htmlInput: { maxLength: 30 } }}
          />

          <TextField select label="카테고리" value={values.category} onChange={(event) => setField('category')(event.target.value)}>
            {Object.entries(SKILL_CATEGORIES).map(([key, { label, fill }]) => (
              <MenuItem key={key} value={key}>
                <Box component="span" sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: fill, mr: 1.5, display: 'inline-block' }} />
                {label}
              </MenuItem>
            ))}
          </TextField>

          <Box>
            <Typography id="skill-icon-label" sx={{ fontSize: 14, color: 'var(--color-text-secondary)', mb: 1 }}>
              아이콘
            </Typography>
            <ToggleButtonGroup
              exclusive
              value={values.icon}
              onChange={(_, icon) => icon && setField('icon')(icon)}
              aria-labelledby="skill-icon-label"
              sx={{ flexWrap: 'wrap', gap: 0.75, '& .MuiToggleButton-root': { border: '1px solid var(--color-border) !important', borderRadius: '12px !important', m: 0 } }}
            >
              {Object.entries(SKILL_ICONS).map(([key, emoji]) => (
                <ToggleButton key={key} value={key} aria-label={key} sx={{ width: 44, height: 44, fontSize: 20 }}>
                  {emoji}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          <Box>
            <Typography id="skill-level-label" sx={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>
              숙련도: <strong>{values.level}%</strong>
            </Typography>
            <Slider
              value={values.level}
              onChange={(_, level) => setField('level')(level)}
              step={5}
              min={0}
              max={100}
              valueLabelDisplay="auto"
              aria-labelledby="skill-level-label"
            />
          </Box>

          <FormControlLabel
            control={<Switch checked={values.showInHome} onChange={(event) => setField('showInHome')(event.target.checked)} />}
            label="홈 화면 메인 스킬로 표시"
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        {isEdit && onDelete && (
          <Button
            color="error"
            onClick={() => {
              onDelete(skill.id)
              onClose()
            }}
            sx={{ mr: 'auto' }}
          >
            삭제
          </Button>
        )}
        <Button onClick={onClose}>취소</Button>
        <Button type="submit" variant="contained">
          {isEdit ? '저장' : '추가'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default SkillFormDialog
