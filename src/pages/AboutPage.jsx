import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import PageHeader from '../components/PageHeader'
import ProfileCard from '../components/about/profile-card'
import AboutTabs from '../components/about/about-tabs'
import SkillsSection from '../components/skills/skills-section'

/**
 * About Me 페이지
 * - 상단: 기본 정보 카드 (프로필 사진 업로드 + 정보 수정)
 * - 중간: 콘텐츠 섹션 탭 (나의 디자인 스토리 / 디자인 철학 / 개인적인 이야기)
 * - 하단: 스킬 그리드 (#skills)
 *
 * 데이터는 모두 PortfolioContext 에 있어서, 여기서 수정하면 홈 탭에 바로 반영됩니다.
 */
function AboutPage() {
  return (
    <>
      <PageHeader title="About Me" />

      {/* 프로필·탭 영역: 홈 About Me 카드와 같은 베이비 핑크 배경 */}
      <Box sx={{ bgcolor: 'var(--baby-pink)', py: { xs: 5, md: 8 } }}>
        <Container maxWidth="md">
          <Stack spacing={{ xs: 3, md: 4 }}>
            <ProfileCard />
            <AboutTabs />
          </Stack>
        </Container>
      </Box>

      <Box sx={{ bgcolor: 'var(--color-bg-primary)', py: { xs: 6, md: 9 } }}>
        <Container maxWidth="lg">
          <SkillsSection />
        </Container>
      </Box>
    </>
  )
}

export default AboutPage
