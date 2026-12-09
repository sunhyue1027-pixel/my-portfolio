import { useCallback, useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import SkillCard from './skill-card'
import SkillFormDialog from './skill-form-dialog'
import { usePortfolio } from '../../hooks/use-portfolio'
import { IS_EDIT_MODE } from '../../utils/edit-mode'

/**
 * About Me 탭의 스킬 섹션
 * - 반응형 그리드: 모바일 1열 / 태블릿 2열 / 데스크탑 3열 (등록 순서대로)
 * - '스킬 추가' 버튼, 카드의 연필 버튼으로 추가·수정·삭제 → 홈 탭에 즉시 반영
 */
function SkillsSection() {
  const { aboutMeData, addSkill, updateSkill, removeSkill } = usePortfolio()
  const { skills } = aboutMeData
  // dialog: null(닫힘) | { skill: null }(추가) | { skill }(수정)
  const [dialog, setDialog] = useState(null)

  // 모든 카드에 같은 함수를 넘겨야 SkillCard 의 memo 가 동작합니다
  const handleEdit = useCallback((skill) => setDialog({ skill }), [])

  const handleSubmit = (values) => {
    if (dialog?.skill) updateSkill(dialog.skill.id, values)
    else addSkill(values)
  }

  return (
    <Box component="section" id="skills" aria-labelledby="about-skills-title" sx={{ scrollMarginTop: 88 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ alignItems: { xs: 'stretch', sm: 'flex-end' }, justifyContent: 'space-between', mb: 3 }}
      >
        <Box>
          <Typography id="about-skills-title" variant="h2" sx={{ fontSize: { xs: '1.8rem', md: '2.2rem' }, color: 'var(--heading-pink-strong)', textShadow: 'none' }}>
            Skills
          </Typography>
          {/* 관리용 안내·'스킬 추가' 버튼은 편집 모드(개발 서버)에서만 */}
          {IS_EDIT_MODE && (
            <Typography sx={{ color: 'var(--color-text-secondary)', fontSize: 15, mt: 0.5 }}>
              ⭐ 표시된 메인 스킬이 홈 화면에 나와요.
            </Typography>
          )}
        </Box>

        {IS_EDIT_MODE && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialog({ skill: null })} sx={{ flexShrink: 0 }}>
            스킬 추가
          </Button>
        )}
      </Stack>

      {skills.length > 0 ? (
        <Box
          component="ul"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            gap: 2.5,
            listStyle: 'none',
            p: 0,
            m: 0,
          }}
        >
          {skills.map((skill) => (
            <li key={skill.id}>
              <SkillCard skill={skill} onEdit={handleEdit} />
            </li>
          ))}
        </Box>
      ) : (
        <Typography sx={{ py: 6, textAlign: 'center', color: 'var(--color-text-secondary)' }}>
          아직 등록된 스킬이 없어요. &apos;스킬 추가&apos; 버튼을 눌러 보세요.
        </Typography>
      )}

      {dialog && (
        <SkillFormDialog
          key={dialog.skill?.id ?? 'new'}
          open
          skill={dialog.skill}
          onClose={() => setDialog(null)}
          onSubmit={handleSubmit}
          onDelete={removeSkill}
        />
      )}
    </Box>
  )
}

export default SkillsSection
