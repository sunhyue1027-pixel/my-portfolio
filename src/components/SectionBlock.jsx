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
 * @param {'sky'|'pink'|'yellow'|'brown'|'navy'|'pinkCard'|'white'|'cream'} [tone] - 색 조합 (src/data/section-tones.js)
 * @param {{ label: string, to: string, variant?: 'contained'|'outlined' }[]} [actions] - 하단 버튼들 (선택)
 * @param {boolean} [large] - Hero처럼 크게 보여줄지
 * @param {boolean} [isTransparent] - 섹션 배경을 투명하게 (ScrollBlend 안에서 사용)
 * @param {object} [titleSx] - 제목 스타일 덮어쓰기 (예: 색·크기)
 * @param {object} [descriptionSx] - 설명 문구 스타일 덮어쓰기 (예: 글씨 크게·굵게)
 * @param {boolean} [isWide] - 카드를 더 넓고 크게 (Projects 처럼 강조할 섹션)
 * @param {boolean} [isFullWidth] - 카드 너비만 Hero·Projects 와 같은 넓이로 (높이는 내용만큼)
 * @param {boolean} [isPlain] - 카드 모양 없이(배경·테두리·둥근 모서리 없음) 내용만, 마우스 올림 효과도 없음
 * @param {string} [to] - 있으면 카드 전체가 링크가 됩니다 (마우스 올림 효과 + 클릭 시 이동)
 * @param {import('react').ReactNode} [children] - 설명 문구와 버튼 사이에 넣을 추가 내용 (선택)
 */
function SectionBlock({ id, title, description, tone = 'cream', actions = [], large = false, isTransparent = false, to, titleSx, descriptionSx, isWide = false, isFullWidth = false, isPlain = false, children }) {
  const headingId = `${id}-title`
  const colors = getSectionTone(tone)
  const isLink = Boolean(to)

  // 카드 마우스 올림 효과: 링크 카드는 더 크게 떠오르고 살짝 밝아지며 화살표가 오른쪽으로 움직입니다
  const hoverSx = large || isPlain
    ? {}
    : isLink
      ? {
          transform: 'translateY(-8px) scale(1.015)',
          boxShadow: '0 24px 48px rgba(62, 58, 110, 0.35)',
          filter: 'brightness(1.08)',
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
      <Container maxWidth={large || isWide || isFullWidth ? 'lg' : 'md'}>
        <Card
          {...(isLink ? { component: Link, to } : {})}
          sx={{
            display: 'block',
            textAlign: 'center',
            textDecoration: 'none',
            bgcolor: isPlain ? 'transparent' : colors.card,
            border: isPlain || large || ['brown', 'navy', 'pinkCard'].includes(tone) ? 'none' : '1px solid var(--color-border)',
            borderRadius: isPlain ? 0 : large ? { xs: '20px', md: '28px' } : 6, // Hero: 거의 사각형, 모서리만 살짝 둥글게
            cursor: isLink ? 'pointer' : 'default',
            transition: 'box-shadow 0.3s ease, transform 0.3s ease, filter 0.3s ease',
            '@media (hover: hover)': { '&:hover': hoverSx },
            '&:focus-visible': { outline: '3px solid var(--pastel-pink)', outlineOffset: 4, ...hoverSx },
            '&:active': isLink ? { transform: 'translateY(-2px) scale(0.99)' } : {},
            '@media (prefers-reduced-motion: reduce)': {
              transition: 'none',
              '&:hover, &:active': { transform: 'none' },
            },
          }}
        >
          {/* Hero 배너 맨 위 도톰한 브라운 띠 (홈페이지 상단 메뉴처럼, 모서리 둥근 부분의 위~아래 높이만큼)
              data-nav-reveal: 이 띠가 화면 맨 위에 닿는 순간 상단 메뉴가 나타납니다 (use-masthead-scroll) */}
          {large && <Box data-nav-reveal aria-hidden="true" sx={{ height: { xs: '20px', md: '28px' }, bgcolor: 'var(--brown)' }} />}
          <CardContent
            sx={{
              px: { xs: 3, sm: 6 },
              py: large ? { xs: 8, sm: 12 } : isWide ? { xs: 7, sm: 10 } : { xs: 4, sm: 6 },
              // 넓은 카드(isWide): 더 높게 만들고 글씨를 위아래 가운데에 배치
              ...(isWide && {
                minHeight: { xs: 300, sm: 380, md: 440 },
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
              }),
            }}
          >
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
                ...titleSx,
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
