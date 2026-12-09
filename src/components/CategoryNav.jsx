import { Link } from 'react-router'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'

import Reveal from './Reveal'
import { LetterIcon, PersonIcon, SproutIcon, StarIcon } from './category-icons'
import { DISPLAY_FONT, HOME_TITLE_SX } from '../theme/theme'

/**
 * 카테고리 목록 (레고트 'Shop by Category' 메뉴)
 * - to: 다른 페이지(라우터 이동) / href: 같은 페이지 안 섹션(앵커 이동)
 * - Icon: 직접 그린 깔끔한 아이콘 (category-icons.jsx)
 */
const CATEGORIES = [
  { label: 'About Me', href: '#about', Icon: PersonIcon },
  { label: 'Skill Tree', href: '#skills', Icon: SproutIcon },
  { label: 'Projects', href: '#projects', Icon: StarIcon },
  { label: 'Guestbook', href: '#contact', Icon: LetterIcon },
]

/** 마우스를 올렸을 때 CD 가 반 바퀴 도는 시간 (중간 속도) */
const TURN_MS = 600

const itemSx = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 1.5,
  color: 'var(--color-text-primary)',
  textDecoration: 'none',
  borderRadius: 3,
  WebkitTapHighlightColor: 'transparent',
  '&:hover': { color: 'var(--color-text-primary)' },
  '&:focus-visible': { outline: '3px solid var(--pastel-sky)', outlineOffset: 4 },
  // 마우스를 올리면(키보드로 선택해도) 바깥 CD 만 살짝 커지며 반 바퀴 돌아가고, 가운데 아이콘은 그대로
  '@media (hover: hover)': { '&:hover .category-disc': { transform: 'rotate(180deg) scale(1.08)' } },
  '&:focus-visible .category-disc': { transform: 'rotate(180deg) scale(1.08)' },
}

/** CD 전체 틀: 바깥 디스크(도는 층)와 가운데 라벨(고정 층)을 겹쳐 놓는 자리 */
const cdSx = {
  position: 'relative',
  width: { xs: 76, sm: 128, md: 150 },
  height: { xs: 76, sm: 128, md: 150 },
  display: 'grid',
  placeItems: 'center',
}

/**
 * 바깥 CD 디스크 (도는 층): 은빛 + 무지갯빛 반사 + 가는 홈(트랙)
 * 마우스를 올리면 이 층만 커지며 반 바퀴 돕니다.
 */
const discSx = {
  position: 'absolute',
  inset: 0,
  borderRadius: '50%',
  border: '1px solid var(--color-border)',
  // 무지갯빛 반사(conic) + 은빛 바탕 + 아주 가는 동심원 홈
  background: [
    'repeating-radial-gradient(circle, rgba(255,255,255,0) 0 2px, rgba(0,0,0,0.025) 2px 3px)',
    'conic-gradient(from 20deg, #F4F6FA, #FFD9E2, #F4F6FA 18%, #D7ECFB 30%, #F7F8FB 42%, #FFF1C2 55%, #F4F6FA 66%, #E3DCF7 80%, #F4F6FA)',
  ].join(', '),
  transform: 'rotate(0deg) scale(1)', // 시작 상태를 명시해야 회전·확대가 함께 부드럽게 바뀜
  transition: `transform ${TURN_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`,
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
}

/** 가운데 흰 라벨 (고정 층): 아이콘이 들어가는 동그라미, 디스크 위에 겹쳐서 돌지 않음 */
const labelSx = {
  position: 'relative',
  zIndex: 1,
  width: '58%',
  height: '58%',
  borderRadius: '50%',
  bgcolor: '#FFFFFF',
  boxShadow: '0 0 0 3px rgba(255,255,255,0.7), 0 0 0 4px rgba(59,36,20,0.08)',
  display: 'grid',
  placeItems: 'center',
  '& svg': { width: '72%', height: '72%' },
}

/**
 * 홈 화면 카테고리 메뉴: CD 모양 버튼
 * 마우스를 올리면 바깥 CD 만 커지며 반 바퀴 돌아가고(아이콘은 고정), 누르면 해당 페이지나 섹션으로 바로 이동합니다.
 */
function CategoryNav() {
  return (
    <Box component="nav" aria-labelledby="category-title" sx={{ bgcolor: 'var(--color-bg-primary)', py: { xs: 6, md: 9 } }}>
      <Container maxWidth="md">
        <Reveal sx={{ textAlign: 'center', mb: { xs: 4, md: 5 } }}>
          <Typography id="category-title" variant="h2" sx={HOME_TITLE_SX}>
            Explore by Category
          </Typography>
        </Reveal>

        <Box
          component="ul"
          sx={{ display: 'grid', gridTemplateColumns: `repeat(${CATEGORIES.length}, 1fr)`, gap: { xs: 1, sm: 3 }, m: 0, p: 0, listStyle: 'none' }}
        >
          {CATEGORIES.map(({ label, to, href, Icon }, i) => {
            return (
              // 스크롤 등장: CD 가 왼쪽부터 차례로 떠오름
              <Reveal component="li" key={label} delay={120 + i * 90}>
                <Box
                  component={to ? Link : 'a'}
                  {...(to ? { to } : { href })}
                  sx={itemSx}
                >
                  {/* CD: 도는 바깥 디스크 + 고정된 가운데 흰 라벨(아이콘) */}
                  <Box className="category-circle" sx={cdSx}>
                    <Box className="category-disc" aria-hidden sx={discSx} />
                    <Box sx={labelSx}>
                      <Icon />
                    </Box>
                  </Box>
                  {/* 영문 이름만 (한글 설명은 사용자 요청으로 뺌) */}
                  <Box sx={{ textAlign: 'center', fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: { xs: 13, sm: 16 }, whiteSpace: 'nowrap' }}>{label}</Box>
                </Box>
              </Reveal>
            )
          })}
        </Box>
      </Container>
    </Box>
  )
}

export default CategoryNav
