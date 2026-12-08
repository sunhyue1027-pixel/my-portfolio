import { Link } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'

/**
 * 섹션 배경 톤 (레고트 스타일: 크림·옐로를 번갈아 쓰고, Hero는 하늘색 배너)
 * - section: 섹션 바깥 배경 / card: 카드 배경 / text·sub: 카드 안 글자색
 */
const TONES = {
  accent: {
    section: 'var(--color-bg-primary)',
    card: 'var(--pastel-sky)',
    text: '#3B2414',
    sub: '#3B2414',
  },
  white: {
    section: 'var(--color-bg-primary)',
    card: 'var(--projects-surface)',
    text: 'var(--color-text-primary)',
    sub: 'var(--color-text-secondary)',
  },
  cream: {
    section: 'var(--color-bg-secondary)',
    card: 'var(--projects-surface)',
    text: 'var(--color-text-primary)',
    sub: 'var(--color-text-secondary)',
  },
}

/** Hero 배너 장식 점 (옐로 · 핑크 · 브라운) */
const HERO_DOTS = ['var(--pastel-yellow)', 'var(--pastel-pink)', 'var(--brown)']

/**
 * 홈 화면의 섹션 하나
 * - 가로 전체 배경(Box) 안에 중앙 정렬된 카드(Card)를 둡니다.
 * - large(Hero)는 쇼핑몰 메인 배너처럼 하늘색으로 꽉 채운 큰 카드로 보여줍니다.
 *
 * @param {string} id - 섹션 앵커 id (예: "hero")
 * @param {number} index - 섹션 번호
 * @param {string} label - 영문 라벨 (예: "HERO")
 * @param {string} title - 섹션 제목
 * @param {string} [description] - 섹션 설명 문구 (선택)
 * @param {'accent'|'white'|'cream'} [tone] - 배경 톤
 * @param {{ label: string, to: string }} [action] - 하단 버튼 (선택)
 * @param {boolean} [large] - Hero처럼 크게 보여줄지
 * @param {import('react').ReactNode} [children] - 설명 문구와 버튼 사이에 넣을 추가 내용 (선택)
 */
function SectionBlock({ id, index, label, title, description, tone = 'white', action, large = false, children }) {
  const headingId = `${id}-title`
  const colors = TONES[tone] ?? TONES.white

  return (
    <Box
      component="section"
      id={id}
      aria-labelledby={headingId}
      sx={{
        bgcolor: colors.section,
        py: large ? { xs: 3, md: 5 } : { xs: 6, md: 10 },
        scrollMarginTop: 72, // 고정 네비게이션에 가려지지 않게
      }}
    >
      <Container maxWidth={large ? 'lg' : 'md'}>
        <Card
          sx={{
            textAlign: 'center',
            bgcolor: colors.card,
            border: large ? 'none' : '1px solid var(--color-border)',
            borderRadius: large ? { xs: 6, md: 10 } : 6,
            transition: 'box-shadow 0.2s ease, transform 0.2s ease',
            '@media (hover: hover)': {
              '&:hover': large ? {} : { transform: 'translateY(-4px)', boxShadow: '0 16px 36px var(--color-shadow)' },
            },
            '@media (prefers-reduced-motion: reduce)': { transition: 'none', '&:hover': { transform: 'none' } },
          }}
        >
          <CardContent sx={{ px: { xs: 3, sm: 6 }, py: large ? { xs: 8, sm: 12 } : { xs: 4, sm: 6 } }}>
            {large && (
              <Box aria-hidden="true" sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 3 }}>
                {HERO_DOTS.map((color) => (
                  <Box key={color} sx={{ width: 16, height: 16, borderRadius: '50%', bgcolor: color }} />
                ))}
              </Box>
            )}

            {/* 섹션 번호 뱃지: 브라운 알약 + 크림 글씨 */}
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 1.75,
                py: 0.5,
                mb: 2,
                borderRadius: 999,
                bgcolor: 'var(--brown)',
                color: '#FBF5EF',
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: '0.1em',
              }}
            >
              {String(index).padStart(2, '0')} · {label}
            </Box>

            <Typography
              id={headingId}
              variant={large ? 'h2' : 'h4'}
              component="h2"
              sx={{
                color: colors.text,
                fontWeight: 800,
                fontSize: large ? { xs: '2.4rem', sm: '3.4rem', md: '4rem' } : { xs: '1.6rem', sm: '2rem' },
                mb: 2,
              }}
            >
              {title}
            </Typography>

            {description && <Typography
              sx={{
                color: colors.sub,
                opacity: large ? 0.85 : 1,
                fontSize: { xs: 16, sm: large ? 19 : 17 },
                lineHeight: 1.8,
                maxWidth: 560,
                mx: 'auto',
                wordBreak: 'keep-all', // 한글 단어 중간에서 줄바꿈되지 않게
              }}
            >
              {description}
            </Typography>}

            {children}

            {action && (
              <Button component={Link} to={action.to} variant="contained" sx={{ mt: 4 }}>
                {action.label}
              </Button>
            )}
          </CardContent>
        </Card>
      </Container>
    </Box>
  )
}

export default SectionBlock
