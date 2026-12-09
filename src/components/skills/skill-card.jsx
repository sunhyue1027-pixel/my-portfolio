import { memo } from 'react'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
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
    // 세로형 카드: 아이콘 → 이름 → 카테고리 (카드 더미처럼 겹칠 때 보이도록 살짝 그림자)
    <Card sx={{ position: 'relative', height: '100%', px: 1.5, py: { xs: 2.5, sm: 3 }, boxShadow: '0 6px 18px rgba(28, 31, 51, 0.08)' }}>
      <Stack spacing={1.25} sx={{ alignItems: 'center', textAlign: 'center' }}>
        <SkillIcon name={skill.name} icon={skill.icon} category={skill.category} size={52} />
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', maxWidth: '100%' }}>
          <Typography component="h3" noWrap sx={{ fontWeight: 800, fontSize: { xs: 15, sm: 16 }, color: 'var(--color-text-primary)' }}>
            {skill.name}
          </Typography>
          {skill.showInHome && (
            <Tooltip title="홈 화면 메인 스킬">
              <StarRoundedIcon aria-label="메인 스킬" sx={{ fontSize: 18, color: '#F2B33D', flexShrink: 0 }} />
            </Tooltip>
          )}
        </Stack>
        <Chip
          size="small"
          label={category.label}
          sx={{ height: 22, fontSize: 12, fontWeight: 700, bgcolor: category.fill, color: SKILL_INK }}
        />
      </Stack>
      {/* 연필(수정) 버튼은 편집 모드(개발 서버)에서만, 카드 오른쪽 위 */}
      {IS_EDIT_MODE && (
        <IconButton
          aria-label={`${skill.name} 수정`}
          onClick={() => onEdit(skill)}
          size="small"
          sx={{ position: 'absolute', top: 4, right: 4, color: 'var(--color-text-secondary)' }}
        >
          <EditOutlinedIcon fontSize="small" />
        </IconButton>
      )}
    </Card>
  )
}

export default memo(SkillCard)
