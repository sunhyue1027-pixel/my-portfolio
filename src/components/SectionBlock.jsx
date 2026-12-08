import { Link } from 'react-router'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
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
 * @param {'sky'|'pink'|'yellow'|'brown'|'navy'|'pinkCard'|'cream'} [tone] - 색 조합 (src/data/section-tones.js)
 * @param {{ label: string, to: string, variant?: 'contained'|'outlined' }[]} [actions] - 하단 버튼들 (선택)
 * @param {boolean} [large] - Hero처럼 크게 보여줄지
 * @param {boolean} [isTransparent] - 섹션 배경을 투명하게 (ScrollBlend 안에서 사용)
 * @param {object} [descriptionSx] - 설명 문구 스타일 덮어쓰기 (예: 글씨 크게·굵게)
 * @param {string} [to] - 있으면 카드 전체가 링크가 됩니다 (마우스 올림 효과 + 클릭 시 이동)
 * @param {import('react').ReactNode} [children] - 설명 문구와 버튼 사이에 넣을 추가 내용 (선택)
 */
function SectionBlock({ id, title, description, tone = 'cream', actions = [], large = false, isTransparent = false, to, descriptionSx, children }) {
  const headingId = `${id}-title`
  const colors = getSectionTone(tone)
  const isLink = Boolean(to)

  // 카드 마우스 올림 효과: 링크 카드는 더 크게 떠오르고 살짝 밝아지며 화살표가 오른쪽으로 움직입니다
  const hoverSx = large
    ? {}
    : isLink
      ? {
          transform: 'translateY(-8px) scale(1.015)',
          boxShadow: '0 24px 48px rgba(62, 58, 110, 0.35)',
          filter: 'brightness(1.08)',
          '& .card-arrow': { transform: 'translateX(6px)', bgcolor: 'var(--pastel-pink)' },
        }
      : { transform: 'translateY(-4px)', boxShadow: '0 16px 36px var(--color-shadow)' }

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
          {...(isLink ? { component: Link, to } : {})}
          sx={{
            display: 'block',
            textAlign: 'center',
            textDecoration: 'none',
            bgcolor: colors.card,
            border: large || ['brown', 'navy', 'pinkCard'].includes(tone) ? 'none' : '1px solid var(--color-border)',
            borderRadius: large ? { xs: 6, md: 10 } : 6,
            cursor: isLink ? 'pointer' : 'default',
            transition: 'box-shadow 0.3s ease, transform 0.3s ease, filter 0.3s ease',
            '@media (hover: hover)': { '&:hover': hoverSx },
            '&:focus-visible': { outline: '3px solid var(--pastel-pink)', outlineOffset: 4, ...hoverSx },
            '&:active': isLink ? { transform: 'translateY(-2px) scale(0.99)' } : {},
            '@media (prefers-reduced-motion: reduce)': {
              transition: 'none',
              '&:hover, &:active': { transform: 'none' },
              '& .card-arrow': { transition: 'none' },
            },
          }}
        >
          <CardContent sx={{ px: { xs: 3, sm: 6 }, py: large ? { xs: 8, sm: 12 } : { xs: 4, sm: 6 } }}>
            <Typography
              id={headingId}
              variant={large ? 'h2' : 'h4'}
              component="h2"
              sx={{
                color: large ? colors.text : (colors.title ?? 'var(--heading-pink)'),
                textShadow: large ? 'none' : 'var(--heading-shadow)',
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
                ...descriptionSx,
              }}
            >
              {description}
            </Typography>}

            {children}

            {/* 링크 카드: 누를 수 있다는 걸 알려주는 화살표 (마우스를 올리면 오른쪽으로 움직임) */}
            {isLink && (
              <Box
                className="card-arrow"
                aria-hidden="true"
                sx={{
                  mt: 4,
                  mx: 'auto',
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: 'var(--pastel-sky)',
                  color: '#3B2414',
                  transition: 'transform 0.3s ease, background-color 0.3s ease',
                }}
              >
                <ArrowForwardRoundedIcon />
              </Box>
            )}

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
