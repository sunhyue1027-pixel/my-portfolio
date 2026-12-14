import Box from '@mui/material/Box'

import { usePortfolio } from '../../hooks/use-portfolio'
import { DISPLAY_FONT } from '../../theme/theme'

/** 한 바퀴 지나가는 시간 (길수록 천천히) */
const LOOP_SECONDS = 28

/**
 * 모양 2가지
 * - section: 홈 넓은 띠 (큰 흰 외곽선 글씨)
 * - compact: 프로필 창 안 작은 외곽선 글씨 (Sceptre Red 외곽선, 창 배경색 속) — 흐르지 않고 고정, 여러 줄로 한눈에
 */
const VARIANTS = {
  section: { fontSize: 'clamp(52px, 9vw, 128px)', stroke: { xs: '3px #FFFFFF', md: '4px #FFFFFF' }, fill: 'var(--contact-section)', line: '#FFFFFF', gap: { xs: 2.5, md: 4 }, dot: { xs: 10, md: 14 }, dotBorder: { xs: '1.5px', md: '2px' }, seconds: LOOP_SECONDS },
  compact: { fontSize: { xs: 20, sm: 22 }, stroke: '2.2px var(--heading-pink-strong)', fill: 'var(--color-bg-primary)', line: 'var(--heading-pink-strong)', dot: 5, dotBorder: '1.2px' },
}

/** 화면에는 안 보이고 화면 낭독기만 읽는 글씨 */
const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
}

/**
 * 홈 Main Skills: 스킬 이름이 한 줄로 기차처럼 계속 지나갑니다 (Contact 아래 파스텔 옐로 배경 위)
 * - 글씨는 흰 테두리 + 속이 빈 외곽선 글씨, 아이콘 · 분류 꼬리표 없이 이름만
 * - 같은 줄을 두 번 이어 붙이고 왼쪽으로 절반(-50%)만큼 움직여서 끊김 없이 반복됩니다.
 * - transform 으로만 움직여 가볍고, 마우스를 올리면 잠깐 멈춥니다. 움직임 줄이기 설정이면 멈춘 채로 보여요.
 * - 스킬 목록은 PortfolioContext (About Me 데이터의 skills)
 *
 * @param {'section' | 'compact'} [variant] - section: 홈 넓은 띠, compact: 프로필 창 안 작은 줄 [기본값: 'section']
 */
function SkillsMarquee({ variant = 'section' }) {
  const { skills } = usePortfolio().aboutMeData
  if (skills.length === 0) return null
  const look = VARIANTS[variant]
  const isCompact = variant === 'compact'

  // 프로필 창 안: 흐르지 않고 고정, 작은 외곽선 글씨로 여러 줄에 걸쳐 한눈에
  if (isCompact) {
    return (
      <Box
        component='ul'
        sx={{
          display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1.25, rowGap: 0.75, m: 0, p: 0, listStyle: 'none',
          fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: look.fontSize, lineHeight: 1.2, letterSpacing: '0.03em',
          color: look.fill, WebkitTextStroke: look.stroke, paintOrder: 'stroke fill',
        }}
      >
        {skills.map((skill, i) => (
          <Box component='li' key={skill.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, whiteSpace: 'nowrap' }}>
            {skill.name}
            {i < skills.length - 1 && (
              <Box component='span' aria-hidden='true' sx={{ width: look.dot, height: look.dot, borderRadius: '50%', borderStyle: 'solid', borderWidth: look.dotBorder, borderColor: look.line, flexShrink: 0 }} />
            )}
          </Box>
        ))}
      </Box>
    )
  }

  /** 한 줄: 스킬 이름 사이에 작은 점 */
  const renderRow = (isCopy) => (
    <Box component='ul' aria-hidden={isCopy || undefined} sx={{ display: 'flex', alignItems: 'center', flexShrink: 0, m: 0, p: 0, listStyle: 'none' }}>
      {skills.map((skill) => (
        <Box component='li' key={skill.id} sx={{ display: 'flex', alignItems: 'center' }}>
          <Box component='span' sx={{ px: look.gap }}>{skill.name}</Box>
          <Box component='span' aria-hidden='true' sx={{ width: look.dot, height: look.dot, borderRadius: '50%', borderStyle: 'solid', borderWidth: look.dotBorder, borderColor: look.line, flexShrink: 0 }} />
        </Box>
      ))}
    </Box>
  )

  return (
    <SectionWrapper>
      <Box
        sx={{
          display: 'flex',
          width: 'max-content',
          fontFamily: DISPLAY_FONT,
          fontWeight: 800,
          fontSize: look.fontSize,
          lineHeight: 1.1,
          letterSpacing: '0.03em', // 글자끼리 붙지 않게 살짝 띄움
          whiteSpace: 'nowrap',
          // 흰 테두리 + 속이 빈 글씨: 테두리를 먼저 칠하고(paint-order) 배경과 같은 색 글자를 위에 덮어서
          // 글자 안쪽에서 선이 겹쳐 보이던 부분을 가립니다. (테두리 절반이 가려지므로 두께는 두 배로)
          color: look.fill,
          WebkitTextStroke: look.stroke,
          paintOrder: 'stroke fill',
          animation: `skills-train ${look.seconds}s linear infinite`,
          '@keyframes skills-train': { from: { transform: 'translate3d(0, 0, 0)' }, to: { transform: 'translate3d(-50%, 0, 0)' } },
          '&:hover': { animationPlayState: 'paused' },
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
      >
        {renderRow(false)}
        {renderRow(true)}
      </Box>
    </SectionWrapper>
  )
}

/** 홈 넓은 띠: 섹션 + 화면 낭독기용 제목 */
function SectionWrapper({ children }) {
  return (
    <Box component='section' id='skills' aria-labelledby='skills-title' sx={{ overflow: 'hidden', py: { xs: 5, md: 8 }, scrollMarginTop: 72 }}>
      <Box component='h2' id='skills-title' sx={visuallyHidden}>Main Skills</Box>
      {children}
    </Box>
  )
}

export default SkillsMarquee
