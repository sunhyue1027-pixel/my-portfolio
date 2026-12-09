import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import PageHeader from '../components/PageHeader'
import AboutCarousel from '../components/about/about-carousel'
import ProfileCard from '../components/about/profile-card'
import AboutTabs from '../components/about/about-tabs'
import SkillsSection from '../components/skills/skills-section'
import { IS_EDIT_MODE } from '../utils/edit-mode'

/**
 * About Me 페이지
 * - 상단: 소개 카드 캐러셀 (프로필 → 나의 디자인 스토리 → 디자인 철학 → 개인적인 이야기)
 *   세로로 스크롤하면 카드가 옆으로 넘어갑니다.
 * - 편집 모드(개발 서버)에서만: 기본 정보 · 소개 글을 고치는 편집 카드
 * - 하단: 스킬 카드 (#skills)
 *
 * 데이터는 모두 PortfolioContext 에 있어서, 여기서 수정하면 홈 탭에 바로 반영됩니다.
 */
function AboutPage() {
  return (
    <>
      <PageHeader title="About Me" />

      <AboutCarousel />

      {/* 편집 도구는 내 컴퓨터(개발 서버)에서만 보입니다 */}
      {IS_EDIT_MODE && (
        <Box sx={{ bgcolor: 'var(--baby-pink)', py: { xs: 5, md: 8 } }}>
          <Container maxWidth="md">
            <Stack spacing={{ xs: 3, md: 4 }}>
              <ProfileCard />
              <AboutTabs />
            </Stack>
          </Container>
        </Box>
      )}

      <Box sx={{ bgcolor: 'var(--color-bg-primary)', py: { xs: 6, md: 9 } }}>
        <Container maxWidth="lg">
          <SkillsSection />
        </Container>
      </Box>
    </>
  )
}

export default AboutPage
