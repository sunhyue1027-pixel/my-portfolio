import { useCallback, useMemo, useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'

import SkillCard from './skill-card'
import SkillFormDialog from './skill-form-dialog'
import { SKILL_CATEGORIES, SKILL_INK } from '../../data/skill-options'
import { usePortfolio } from '../../hooks/use-portfolio'
import { sortSkillsByLevel } from '../../utils/portfolio'

/**
 * About Me 탭의 스킬 섹션
 * - 반응형 그리드: 모바일 1열 / 태블릿 2열 / 데스크탑 3열
 * - 정렬: 등록순 ↔ 숙련도순
 * - '스킬 추가' 버튼, 카드의 연필 버튼으로 추가·수정·삭제 → 홈 탭에 즉시 반영
 */
function SkillsSection() {
  const { aboutMeData, addSkill, updateSkill, removeSkill } = usePortfolio()
  const [sortBy, setSortBy] = useState('level')
  // dialog: null(닫힘) | { skill: null }(추가) | { skill }(수정)
  const [dialog, setDialog] = useState(null)

  const skills = useMemo(
    () => (sortBy === 'level' ? sortSkillsByLevel(aboutMeData.skills) : aboutMeData.skills),
    [aboutMeData.skills, sortBy],
  )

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
        sx={{ alignItems: { xs: 'stretch', sm: 'flex-end' }, justifyContent: 'space-between', mb: 2 }}
      >
        <Box>
          <Typography id="about-skills-title" variant="h2" sx={{ fontSize: { xs: '1.8rem', md: '2.2rem' }, color: 'var(--color-text-primary)' }}>
            Skills
          </Typography>
          <Typography sx={{ color: 'var(--color-text-secondary)', fontSize: 15, mt: 0.5 }}>
            ⭐ 표시된 메인 스킬 중 숙련도 상위 4개가 홈 화면에 나와요.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={sortBy}
            onChange={(_, value) => value && setSortBy(value)}
            aria-label="스킬 정렬"
            sx={{ flex: { xs: 1, sm: 'none' }, '& .MuiToggleButton-root': { flex: 1, px: 1.5, fontWeight: 700, minHeight: 40 } }}
          >
            <ToggleButton value="level">숙련도순</ToggleButton>
            <ToggleButton value="default">등록순</ToggleButton>
          </ToggleButtonGroup>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialog({ skill: null })} sx={{ flexShrink: 0 }}>
            스킬 추가
          </Button>
        </Stack>
      </Stack>

      {/* 카테고리 색상 안내 */}
      <Stack component="ul" direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap', listStyle: 'none', p: 0, m: 0, mb: 3 }}>
        {Object.entries(SKILL_CATEGORIES).map(([key, { label, fill }]) => (
          <Box
            component="li"
            key={key}
            sx={{ px: 1.5, py: 0.5, borderRadius: 999, bgcolor: fill, color: SKILL_INK, fontSize: 13, fontWeight: 700 }}
          >
            {label}
          </Box>
        ))}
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
