import { Link } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'

import { getSectionTone } from '../data/section-tones'

/**
 * 홈 화면의 섹션 하나
 * - 가로 전체 배경(Box) 안에 중앙 정렬된 카드(Card)를 둡니다.
 * - large(Hero)는 쇼핑몰 메인 배너처럼 하늘색으로 꽉 채운 큰 카드로 보여줍니다.
 *
 * @param {string} id - 섹션 앵커 id (예: "hero")
 * @param {string} title - 섹션 제목
 * @param {string} [description] - 섹션 설명 문구 (선택)
 * @param {'sky'|'pink'|'yellow'|'brown'|'navy'|'cream'} [tone] - 색 조합 (src/data/section-tones.js)
 * @param {{ label: string, to: string, variant?: 'contained'|'outlined' }[]} [actions] - 하단 버튼들 (선택)
 * @param {boolean} [large] - Hero처럼 크게 보여줄지
 * @param {boolean} [isTransparent] - 섹션 배경을 투명하게 (ScrollBlend 안에서 사용)
 * @param {import('react').ReactNode} [children] - 설명 문구와 버튼 사이에 넣을 추가 내용 (선택)
 */
function SectionBlock({ id, title, description, tone = 'cream', actions = [], large = false, isTransparent = false, children }) {
  const headingId = `${id}-title`
  const colors = getSectionTone(tone)

  return (
    <Box
      component="section"
      id={id}
      aria-labelledby={headingId}
      sx={{
        bgcolor: isTransparent ? 'transparent' : colors.section, // ScrollBlend 안에서는 배경을 감싸는 쪽이 칠합니다
        py: large ? { xs: 3, md: 5 } : { xs: 6, md: 10 },
        scrollMarginTop: 72, // 고정 네비게이션에 가려지지 않게
      }}
    >
      <Container maxWidth={large ? 'lg' : 'md'}>
        <Card
          sx={{
            textAlign: 'center',
            bgcolor: colors.card,
            border: large || tone === 'brown' || tone === 'navy' ? 'none' : '1px solid var(--color-border)',
            borderRadius: large ? { xs: 6, md: 10 } : 6,
            transition: 'box-shadow 0.2s ease, transform 0.2s ease',
            '@media (hover: hover)': {
              '&:hover': large ? {} : { transform: 'translateY(-4px)', boxShadow: '0 16px 36px var(--color-shadow)' },
            },
            '@media (prefers-reduced-motion: reduce)': { transition: 'none', '&:hover': { transform: 'none' } },
          }}
        >
          <CardContent sx={{ px: { xs: 3, sm: 6 }, py: large ? { xs: 8, sm: 12 } : { xs: 4, sm: 6 } }}>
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

            {actions.length > 0 && (
              <Box sx={{ mt: 4, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1.5 }}>
                {actions.map((action) => (
                  <Button key={action.to} component={Link} to={action.to} variant={action.variant ?? 'contained'}>
                    {action.label}
                  </Button>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>
      </Container>
    </Box>
  )
}

export default SectionBlock
