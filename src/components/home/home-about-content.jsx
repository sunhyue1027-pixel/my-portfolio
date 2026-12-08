import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import SkillIcon from '../skills/skill-icon'
import { usePortfolio } from '../../hooks/use-portfolio'

const INFO_KEYS = ['major', 'education', 'experience']

const clampSx = (lines) => ({
  display: '-webkit-box',
  WebkitLineClamp: lines,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
})

/**
 * 홈 탭 About Me 섹션 내용 (homeData 사용 → About Me 탭에서 수정하면 즉시 반영)
 * - 사이드: 프로필 사진 + 기본 정보 카드
 * - 메인: showInHome 섹션 요약 ('나의 개발 스토리'가 먼저, 2~3줄)
 * - 하단: Main Skills (메인 스킬 전체, 숙련도순) → About Me 와 한 카드로 연결, #skills 앵커
 */
function HomeAboutContent() {
  const { homeData } = usePortfolio()
  const { basicInfo, content, mainSkills } = homeData

  return (
    <Box sx={{ mt: 4, textAlign: 'left' }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '220px 1fr' },
          gap: { xs: 3, md: 4 },
          alignItems: 'start',
        }}
      >
        {/* 사이드: 프로필 카드 */}
        <Stack
          spacing={1.5}
          sx={{ alignItems: 'center', textAlign: 'center', p: 3, borderRadius: 5, bgcolor: 'var(--pastel-sky-light)' }}
        >
          <Avatar
            src={basicInfo.photo || undefined}
            alt={`${basicInfo.name} 프로필 사진`}
            sx={{ width: 104, height: 104, bgcolor: 'var(--pastel-sky)', color: '#3B2414', fontSize: 38, fontWeight: 800, border: '3px solid var(--projects-surface)' }}
          >
            {basicInfo.name.slice(0, 1)}
          </Avatar>
          <Typography sx={{ fontWeight: 800, fontSize: 20, color: 'var(--color-text-primary)' }}>{basicInfo.name}</Typography>
          <Stack direction="row" useFlexGap spacing={0.75} sx={{ flexWrap: 'wrap', justifyContent: 'center' }}>
            {INFO_KEYS.filter((key) => basicInfo[key]).map((key) => (
              <Chip key={key} size="small" label={basicInfo[key]} sx={{ fontWeight: 700, bgcolor: 'var(--pastel-yellow)', color: '#3B2414' }} />
            ))}
          </Stack>
        </Stack>

        {/* 메인: 섹션 요약 */}
        <Stack spacing={2.5}>
          {content.length > 0 ? (
            content.map((item, i) => (
              <Box key={item.id}>
                <Typography component="h3" sx={{ fontWeight: 800, fontSize: i === 0 ? 19 : 17, color: 'var(--color-text-primary)', mb: 0.75 }}>
                  {item.title}
                </Typography>
                <Typography
                  sx={{ color: 'var(--color-text-secondary)', fontSize: i === 0 ? 16 : 15, lineHeight: 1.8, wordBreak: 'keep-all', ...clampSx(i === 0 ? 3 : 2) }}
                >
                  {item.summary}
                </Typography>
              </Box>
            ))
          ) : (
            <Typography sx={{ color: 'var(--color-text-secondary)' }}>About Me 탭에서 홈에 보여줄 이야기를 골라 주세요.</Typography>
          )}
        </Stack>
      </Box>

      {/* 하단: Main Skills (홈 카테고리 메뉴의 'Skill Tree'가 여기로 이동) */}
      <Box
        id="skills"
        component="section"
        aria-labelledby="home-skills-title"
        sx={{ mt: 5, pt: 4, borderTop: '1px dashed var(--color-border-strong)', scrollMarginTop: 96 }}
      >
        <Typography
          id="home-skills-title"
          variant="h4"
          component="h3"
          sx={{ fontSize: { xs: '1.4rem', sm: '1.6rem' }, color: 'var(--color-text-primary)', mb: 0.5 }}
        >
          Main Skills
        </Typography>
        <Typography sx={{ fontSize: 15, color: 'var(--color-text-secondary)', mb: 2.5 }}>자주 사용하는 디자인 · 개발 도구</Typography>

        {mainSkills.length > 0 ? (
          <Box
            component="ul"
            sx={{
              m: 0,
              p: 0,
              listStyle: 'none',
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(3, 1fr)', sm: 'repeat(4, 1fr)', md: 'repeat(7, 1fr)' },
              gap: 1.5,
            }}
          >
            {mainSkills.map((skill) => (
              <Box
                component="li"
                key={skill.id}
                sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, py: 2, borderRadius: 4, bgcolor: 'var(--color-bg-primary)' }}
              >
                <SkillIcon name={skill.name} icon={skill.icon} category={skill.category} size={48} />
                <Box component="span" sx={{ fontWeight: 700, fontSize: { xs: 13, sm: 14 }, color: 'var(--color-text-primary)', textAlign: 'center' }}>
                  {skill.name}
                </Box>
              </Box>
            ))}
          </Box>
        ) : (
          <Typography sx={{ color: 'var(--color-text-secondary)' }}>About Me 탭에서 메인 스킬을 골라 주세요.</Typography>
        )}
      </Box>
    </Box>
  )
}

export default HomeAboutContent
