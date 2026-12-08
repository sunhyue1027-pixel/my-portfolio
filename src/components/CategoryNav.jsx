import { Link } from 'react-router'
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import FaceOutlinedIcon from '@mui/icons-material/FaceOutlined'
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'

import { DISPLAY_FONT } from '../theme/theme'

/**
 * 카테고리 목록 (레고트 'Shop by Category' 원형 메뉴)
 * - to: 다른 페이지(라우터 이동) / href: 같은 페이지 안 섹션(앵커 이동)
 * - circle: 원 배경색 / ink: 아이콘 색
 */
const CATEGORIES = [
  { label: 'About Me', description: '자기소개', to: '/about', Icon: FaceOutlinedIcon, circle: 'var(--pastel-sky)', ink: '#3B2414' },
  { label: 'Skill Tree', description: '기술 스택', href: '#skills', Icon: AccountTreeOutlinedIcon, circle: 'var(--pastel-yellow)', ink: '#3B2414' },
  { label: 'Projects', description: '프로젝트', to: '/projects', Icon: AutoAwesomeIcon, circle: 'var(--pastel-pink)', ink: '#3B2414' },
  { label: 'Guestbook', description: '방명록', href: '#contact', Icon: ForumOutlinedIcon, circle: 'var(--brown)', ink: '#FBF5EF' },
]

const itemSx = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 1.5,
  color: 'var(--color-text-primary)',
  textDecoration: 'none',
  borderRadius: 3,
  '&:hover': { color: 'var(--color-text-primary)' },
  '&:hover .category-circle': { transform: 'translateY(-6px)' },
}

/**
 * 홈 화면 카테고리 원형 메뉴 (레고트 'Shop by Category' 스타일)
 * 원을 누르면 해당 페이지나 섹션으로 바로 이동합니다.
 */
function CategoryNav() {
  return (
    <Box component="nav" aria-labelledby="category-title" sx={{ bgcolor: 'var(--color-bg-primary)', py: { xs: 6, md: 9 } }}>
      <Container maxWidth="md">
        <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 5 } }}>
          <Typography id="category-title" variant="h2" sx={{ fontSize: { xs: '1.8rem', md: '2.4rem' }, color: 'var(--heading-pink)', textShadow: 'var(--heading-shadow)' }}>
            Explore by Category
          </Typography>
          <Typography sx={{ mt: 1, color: 'var(--color-text-secondary)', fontSize: { xs: 15, md: 16 } }}>
            궁금한 곳으로 바로 이동해 보세요
          </Typography>
        </Box>

        <Box
          component="ul"
          sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: { xs: 1, sm: 3 }, m: 0, p: 0, listStyle: 'none' }}
        >
          {CATEGORIES.map(({ label, description, to, href, Icon, circle, ink }) => (
            <li key={label}>
              <Box component={to ? Link : 'a'} {...(to ? { to } : { href })} sx={itemSx}>
                <Box
                  className="category-circle"
                  sx={{
                    width: { xs: 64, sm: 96, md: 112 },
                    height: { xs: 64, sm: 96, md: 112 },
                    borderRadius: '50%',
                    bgcolor: circle,
                    color: ink,
                    display: 'grid',
                    placeItems: 'center',
                    transition: 'transform 0.3s ease',
                    '& svg': { fontSize: { xs: 28, sm: 38, md: 44 } },
                    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                  }}
                >
                  <Icon />
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Box sx={{ fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: { xs: 13, sm: 16 }, whiteSpace: 'nowrap' }}>{label}</Box>
                  <Box sx={{ fontSize: { xs: 12, sm: 13 }, color: 'var(--color-text-secondary)' }}>{description}</Box>
                </Box>
              </Box>
            </li>
          ))}
        </Box>
      </Container>
    </Box>
  )
}

export default CategoryNav
