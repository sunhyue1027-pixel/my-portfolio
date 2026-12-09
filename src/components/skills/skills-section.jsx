import { useCallback, useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import SkillCard from './skill-card'
import SkillFormDialog from './skill-form-dialog'
import { usePortfolio } from '../../hooks/use-portfolio'
import { useStackSpread } from '../../hooks/use-stack-spread'
import { IS_EDIT_MODE } from '../../utils/edit-mode'

/**
 * About Me 탭의 스킬 섹션
 * - 세로형 카드: 모바일 2열 / 넓은 화면은 칸 수 자동 (데스크톱 한 줄 7개)
 * - 평소에는 카드가 가운데에 모여 있고, 마우스를 올리면 옆으로 펼쳐집니다. (휴대폰은 탭, 키보드는 포커스)
 *   ※ '마우스 올림 시 위치 변화 없음' 원칙의 예외: 사용자 요청 (카테고리 CD 회전과 같음)
 * - '스킬 추가' 버튼, 카드의 연필 버튼으로 추가·수정·삭제 → 홈 탭에 즉시 반영
 */
function SkillsSection() {
  const { aboutMeData, addSkill, updateSkill, removeSkill } = usePortfolio()
  const { skills } = aboutMeData
  // dialog: null(닫힘) | { skill: null }(추가) | { skill }(수정)
  const [dialog, setDialog] = useState(null)
  // 카드가 가운데에 모여 있다가, 마우스를 올리면(휴대폰은 탭) 옆으로 펼쳐지는 효과
  const listRef = useStackSpread(skills.length)
  const [isOpen, setIsOpen] = useState(false) // 터치 기기에서 탭으로 펼친 상태

  /** 마우스가 없는 기기(휴대폰·태블릿)만 탭으로 펼치기/모으기 */
  const handleTap = () => {
    if (window.matchMedia('(hover: none)').matches) setIsOpen((prev) => !prev)
  }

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
          {/* 펼치는 방법 안내: 마우스가 있으면 Hover, 휴대폰이면 Tap */}
          <Typography sx={{ mt: 0.5, fontSize: 13, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
            <Box component="span" sx={{ '@media (hover: none)': { display: 'none' } }}>Hover to spread</Box>
            <Box component="span" sx={{ '@media (hover: hover)': { display: 'none' } }}>Tap to spread</Box>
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
          ref={listRef}
          component="ul"
          data-open={isOpen}
          onClick={handleTap}
          sx={{
            '--spread': 0, // 0 = 모여 있음, 1 = 펼쳐짐
            '@media (hover: hover)': { '&:hover': { '--spread': 1 } },
            '&:focus-within, &[data-open="true"]': { '--spread': 1 },
            cursor: 'pointer',
            WebkitTapHighlightColor: 'transparent',
            position: 'relative', // 카드 위치(offsetLeft/Top)를 목록 기준으로 재기 위해
            display: 'grid',
            // 모바일 2열 → 넓어지면 칸 수가 자동으로 늘어남 (데스크톱은 한 줄에 7개)
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(auto-fill, minmax(140px, 1fr))' },
            gap: { xs: 1.5, sm: 2 },
            listStyle: 'none',
            p: 0,
            m: 0,
          }}
        >
          {skills.map((skill, i) => (
            <Box
              component="li"
              key={skill.id}
              // 겹쳐 있을 때: 앞 카드가 위, 카드마다 살짝 다른 기울기 (카드 더미처럼)
              style={{ '--tilt': `${(i % 2 ? 1 : -1) * (3 + (i % 3) * 2)}deg`, zIndex: skills.length - i }}
              sx={{
                position: 'relative',
                // 가운데에 겹쳐 있다가(--spread 0) 마우스를 올리면 옆으로 펼쳐져 제자리(--spread 1)
                transform:
                  'translate3d(calc(var(--dx, 0px) * (1 - var(--spread))), calc(var(--dy, 0px) * (1 - var(--spread))), 0) rotate(calc(var(--tilt) * (1 - var(--spread))))',
                transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'transform',
                '@media (prefers-reduced-motion: reduce)': { transform: 'none' },
              }}
            >
              <SkillCard skill={skill} onEdit={handleEdit} />
            </Box>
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
