import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'

import { LetterIcon, PersonIcon, SproutIcon, StarIcon } from './category-icons'
import { DISPLAY_FONT } from '../theme/theme'

/**
 * 카테고리 목록 (레고트 'Shop by Category' 메뉴)
 * - to: 다른 페이지(라우터 이동) / href: 같은 페이지 안 섹션(앵커 이동)
 * - Icon: 직접 그린 깔끔한 아이콘 (category-icons.jsx)
 */
const CATEGORIES = [
  { label: 'About Me', description: '자기소개', to: '/about', Icon: PersonIcon },
  { label: 'Skill Tree', description: '기술 스택', href: '#skills', Icon: SproutIcon },
  { label: 'Projects', description: '프로젝트', to: '/projects', Icon: StarIcon },
  { label: 'Guestbook', description: '방명록', href: '#contact', Icon: LetterIcon },
]

/** CD 가 한 바퀴 도는 시간 (ms). 다 돈 뒤에 페이지/섹션으로 이동합니다 */
const SPIN_MS = 700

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
}

/**
 * CD 모양: 은빛 디스크 + 무지갯빛 반사 + 가는 홈(트랙) + 가운데 흰 라벨(아이콘) + 라벨 안쪽 테두리
 * isSpinning 이면 한 바퀴 빠르게 돌다가 천천히 멈춥니다.
 */
const discSx = (isSpinning) => ({
  position: 'relative',
  width: { xs: 76, sm: 128, md: 150 },
  height: { xs: 76, sm: 128, md: 150 },
  borderRadius: '50%',
  border: '1px solid var(--color-border)',
  // 무지갯빛 반사(conic) + 은빛 바탕 + 아주 가는 동심원 홈
  background: [
    'repeating-radial-gradient(circle, rgba(255,255,255,0) 0 2px, rgba(0,0,0,0.025) 2px 3px)',
    'conic-gradient(from 20deg, #F4F6FA, #FFD9E2, #F4F6FA 18%, #D7ECFB 30%, #F7F8FB 42%, #FFF1C2 55%, #F4F6FA 66%, #E3DCF7 80%, #F4F6FA)',
  ].join(', '),
  display: 'grid',
  placeItems: 'center',
  animation: isSpinning ? `cd-spin ${SPIN_MS}ms cubic-bezier(0.25, 0.8, 0.35, 1)` : 'none',
  '@keyframes cd-spin': { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
})

/** 가운데 흰 라벨: 아이콘이 들어가는 동그라미 (CD 가운데 투명 링 느낌으로 테두리 두 겹) */
const labelSx = {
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
 * 누르면 CD 가 한 바퀴 돌고 나서 해당 페이지나 섹션으로 이동합니다.
 * ('동작 줄이기' 설정이면 돌지 않고 바로 이동, Ctrl/⌘+클릭은 원래대로 새 탭)
 */
function CategoryNav() {
  const navigate = useNavigate()
  const [spinning, setSpinning] = useState(null) // 지금 돌고 있는 카테고리 label
  const timerRef = useRef(0)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const go = ({ to, href }) => {
    if (to) {
      navigate(to)
      return
    }
    document.getElementById(href.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleClick = (event, category) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return // 새 탭 열기 등은 그대로
    event.preventDefault()
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      go(category)
      return
    }
    clearTimeout(timerRef.current)
    setSpinning(category.label)
    timerRef.current = setTimeout(() => {
      setSpinning(null)
      go(category)
    }, SPIN_MS)
  }

  return (
    <Box component="nav" aria-labelledby="category-title" sx={{ bgcolor: 'var(--color-bg-primary)', py: { xs: 6, md: 9 } }}>
      <Container maxWidth="md">
        <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 5 } }}>
          <Typography id="category-title" variant="h2" sx={{ fontSize: { xs: '2.2rem', md: '3rem' }, color: 'var(--heading-pink-strong)', textShadow: 'none' }}>
            Explore by Category
          </Typography>
        </Box>

        <Box
          component="ul"
          sx={{ display: 'grid', gridTemplateColumns: `repeat(${CATEGORIES.length}, 1fr)`, gap: { xs: 1, sm: 3 }, m: 0, p: 0, listStyle: 'none' }}
        >
          {CATEGORIES.map((category) => {
            const { label, description, to, href, Icon } = category
            return (
              <li key={label}>
                <Box
                  component={to ? Link : 'a'}
                  {...(to ? { to } : { href })}
                  onClick={(event) => handleClick(event, category)}
                  sx={itemSx}
                >
                  {/* CD 디스크 + 가운데 흰 라벨에 아이콘 */}
                  <Box className="category-circle" sx={discSx(spinning === label)}>
                    <Box sx={labelSx}>
                      <Icon />
                    </Box>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Box sx={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: { xs: 13, sm: 16 }, whiteSpace: 'nowrap' }}>{label}</Box>
                    <Box sx={{ fontSize: { xs: 12, sm: 13 }, color: 'var(--color-text-secondary)' }}>{description}</Box>
                  </Box>
                </Box>
              </li>
            )
          })}
        </Box>
      </Container>
    </Box>
  )
}

export default CategoryNav
