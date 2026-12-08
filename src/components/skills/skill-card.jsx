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
import { useInView } from '../../hooks/use-in-view'

/**
 * 스킬 카드 하나 (아이콘 + 이름 + 카테고리 + 애니메이션 프로그래스 바)
 * - 카드가 화면에 보이는 순간 바가 0% → level% 로 차오릅니다.
 * - 레벨을 수정하면 바가 새 값으로 부드럽게 움직입니다.
 * - memo: 다른 스킬을 수정해도 이 카드는 다시 그려지지 않습니다. (onEdit 이 항상 같은 함수일 때)
 *
 * @param {{ id: number, icon: string, name: string, level: number, category: string, showInHome: boolean }} skill
 * @param {(skill: object) => void} onEdit - 수정 버튼 클릭 시
 */
function SkillCard({ skill, onEdit }) {
  const [barRef, isInView] = useInView()
  const category = getSkillCategory(skill.category)

  return (
    <Card sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <SkillIcon icon={skill.icon} category={skill.category} size={52} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
            <Typography component="h3" noWrap sx={{ fontWeight: 800, fontSize: 18, color: 'var(--color-text-primary)' }}>
              {skill.name}
            </Typography>
            {skill.showInHome && (
              <Tooltip title="홈 화면 메인 스킬">
                <StarRoundedIcon aria-label="메인 스킬" sx={{ fontSize: 20, color: '#E3A92C' }} />
              </Tooltip>
            )}
          </Stack>
          <Chip
            size="small"
            label={category.label}
            sx={{ mt: 0.5, height: 22, fontSize: 12, fontWeight: 700, bgcolor: category.fill, color: SKILL_INK }}
          />
        </Box>
        <IconButton aria-label={`${skill.name} 수정`} onClick={() => onEdit(skill)} sx={{ color: 'var(--color-text-secondary)' }}>
          <EditOutlinedIcon fontSize="small" />
        </IconButton>
      </Stack>

      <Box sx={{ mt: 'auto' }}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 1, fontSize: 13, color: 'var(--color-text-secondary)' }}>
          <span>숙련도</span>
          <Box component="span" sx={{ fontWeight: 800, color: 'var(--color-text-primary)' }}>
            {skill.level}%
          </Box>
        </Stack>
        <Box
          ref={barRef}
          role="progressbar"
          aria-label={`${skill.name} 숙련도`}
          aria-valuenow={skill.level}
          aria-valuemin={0}
          aria-valuemax={100}
          sx={{ height: 10, borderRadius: 999, bgcolor: 'var(--color-border-light)', overflow: 'hidden' }}
        >
          <Box
            sx={{
              height: '100%',
              borderRadius: 999,
              bgcolor: category.fill,
              width: isInView ? `${skill.level}%` : 0,
              transition: 'width 1.1s cubic-bezier(0.22, 1, 0.36, 1)',
              '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
            }}
          />
        </Box>
      </Box>
    </Card>
  )
}

export default memo(SkillCard)
