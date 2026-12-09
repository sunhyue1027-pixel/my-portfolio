import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'

import CategoryNav from '../components/CategoryNav'
import ScrollBlend from '../components/ScrollBlend'
import SectionBlock from '../components/SectionBlock'
import AboutCarousel from '../components/about/about-carousel'
import AboutTabs from '../components/about/about-tabs'
import ProfileCard from '../components/about/profile-card'
import ContactSection from '../components/contact/contact-section'
import EmailBanner from '../components/contact/email-banner'
import HomeProjectsSection from '../components/home/home-projects-section'
import SkillsSection from '../components/skills/skills-section'
import { useHeroProps } from '../hooks/use-hero-props'
import { IS_EDIT_MODE } from '../utils/edit-mode'

/** Hero: 제목·설명은 About Me 기본 정보로 채웁니다 (useHeroProps) */
const HERO_SECTION = {
  id: 'hero',
  tone: 'sky',
  large: true,
  actions: [{ label: '프로젝트 보기', to: '/#projects' }],
}

const CONTACT_BG = 'var(--section-yellow)' // Contact 노란색
const EMAIL_BG = 'var(--email-bg)'

/**
 * 홈 = 한 페이지 포트폴리오 (위에서 아래로 스크롤하며 모두 볼 수 있음)
 * Hero → 카테고리(CD) → About Me(반원 카드 캐러셀) → Main Skills(모였다 펼쳐지는 카드)
 * → Projects(네이비, 프로젝트 슬라이더) → 이메일 배너 → Contact(옐로, 방명록) → 푸터
 * - 예전 About Me · Projects 페이지 내용을 모두 홈으로 옮겼습니다. (/about, /projects 는 홈의 해당 섹션으로 이동)
 * - 상단 메뉴에는 Contact 바로가기만 있습니다.
 */
function HomePage() {
  const heroProps = useHeroProps()

  return (
    <>
      <SectionBlock {...HERO_SECTION} {...heroProps} />

      {/* Hero 바로 아래: 카테고리 CD 메뉴 (About Me · Skill Tree · Projects · Guestbook → 홈의 각 섹션) */}
      <CategoryNav />

      {/* About Me: 스크롤하면 카드가 반원 선을 따라 넘어가고, 설명은 카드 아래에 */}
      <AboutCarousel />

      {/* 편집 도구: 기본 정보 · 소개 글 고치기 (내 컴퓨터 개발 서버에서만 보임) */}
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

      {/* Main Skills: 카드가 모여 있다가 마우스를 올리면(휴대폰은 탭) 펼쳐짐 */}
      <Box sx={{ bgcolor: 'var(--color-bg-primary)', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <SkillsSection />
        </Container>
      </Box>

      {/* Projects: 네이비 배경 + 프로젝트 카드 슬라이더 */}
      <HomeProjectsSection />

      {/* Projects 바로 아래: 큼직한 이메일 배너 (흰 배경, 스크롤하면 이메일이 위로 올라옴) */}
      <EmailBanner />

      {/* Contact: 스크롤할수록 흰색 → 옐로로 섞입니다. 위아래 경계는 직선 */}
      <ScrollBlend from={EMAIL_BG} to={CONTACT_BG} isEdgeFaded={false}>
        <ContactSection isTransparent />
      </ScrollBlend>
    </>
  )
}

export default HomePage
