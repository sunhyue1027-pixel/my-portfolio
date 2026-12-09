import { memo } from 'react'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import SkillIcon from './skill-icon'
import { getSkillCategory, SKILL_INK } from '../../data/skill-options'
import { IS_EDIT_MODE } from '../../utils/edit-mode'

/**
 * 스킬 카드 하나 (아이콘 + 이름 + 카테고리)
 * - memo: 다른 스킬을 수정해도 이 카드는 다시 그려지지 않습니다. (onEdit 이 항상 같은 함수일 때)
 *
 * @param {{ id: number, icon: string, name: string, category: string, showInHome: boolean }} skill
 * @param {(skill: object) => void} onEdit - 수정 버튼 클릭 시
 */
function SkillCard({ skill, onEdit }) {
  const category = getSkillCategory(skill.category)

  return (
    <Card sx={{ p: 2.5, height: '100%' }}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <SkillIcon name={skill.name} icon={skill.icon} category={skill.category} size={52} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
            <Typography component="h3" noWrap sx={{ fontWeight: 800, fontSize: 18, color: 'var(--color-text-primary)' }}>
              {skill.name}
            </Typography>
            {skill.showInHome && (
              <Tooltip title="홈 화면 메인 스킬">
                <StarRoundedIcon aria-label="메인 스킬" sx={{ fontSize: 20, color: '#F2B33D' }} />
              </Tooltip>
            )}
          </Stack>
          <Chip
            size="small"
            label={category.label}
            sx={{ mt: 0.5, height: 22, fontSize: 12, fontWeight: 700, bgcolor: category.fill, color: SKILL_INK }}
          />
        </Box>
        {/* 연필(수정) 버튼은 편집 모드(개발 서버)에서만 */}
        {IS_EDIT_MODE && (
          <IconButton aria-label={`${skill.name} 수정`} onClick={() => onEdit(skill)} sx={{ color: 'var(--color-text-secondary)' }}>
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
        )}
      </Stack>
    </Card>
  )
}

export default memo(SkillCard)
