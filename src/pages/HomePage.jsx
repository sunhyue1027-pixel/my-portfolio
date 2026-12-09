import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'

import ScrollBlend from '../components/ScrollBlend'
import SectionBlock from '../components/SectionBlock'
import AboutCarousel from '../components/about/about-carousel'
import AboutTabs from '../components/about/about-tabs'
import ProfileCard from '../components/about/profile-card'
import ContactSection from '../components/contact/contact-section'
import EmailBanner from '../components/contact/email-banner'
import HomeProjectsSection from '../components/home/home-projects-section'
import SkillsMarquee from '../components/skills/skills-marquee'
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

const CONTACT_BG = 'var(--contact-section)' // Contact 바깥 파스텔 옐로
const EMAIL_BG = 'var(--email-bg)'

/**
 * 홈 = 한 페이지 포트폴리오 (위에서 아래로 스크롤하며 모두 볼 수 있음)
 * Hero → About Me(소개 CD) → Projects(네이비, 프로젝트 CD) → 이메일 배너
 * → Contact(파스텔 옐로, 방명록) → Main Skills(같은 옐로 배경, 이름이 기차처럼 흐르는 줄) → 푸터
 * - About Me · Projects 는 CD 캐러셀 (참고: a24.raviklaassens.com, src/components/disc)
 * - 예전 About Me · Projects 페이지 내용을 모두 홈으로 옮겼습니다. (/about, /projects 는 홈의 해당 섹션으로 이동)
 * - 상단 메뉴에는 Contact 바로가기만 있습니다.
 */
function HomePage() {
  const heroProps = useHeroProps()

  return (
    <>
      <SectionBlock {...HERO_SECTION} {...heroProps} />

      {/* About Me: 소개 CD. 스크롤하면 반원 선을 따라 넘어가고, 마우스를 올리면 둘레에 선 + 그 CD 설명 */}
      <AboutCarousel />

      {/* 편집 도구: 기본 정보 · 소개 글 고치기 (내 컴퓨터 개발 서버에서만 보임) */}
      {IS_EDIT_MODE && (
        <Box sx={{ bgcolor: 'var(--baby-pink)', py: { xs: 5, md: 8 } }}>
          <Container maxWidth="md">
            <Stack spacing={{ xs: 3, md: 4 }}>
              <ProfileCard />
              <AboutTabs />
              {/* 스킬 추가 · 수정 (홈에는 이름만 흐르는 줄로 보임) */}
              <SkillsSection />
            </Stack>
          </Container>
        </Box>
      )}

      {/* Projects: 네이비 배경 + 프로젝트 CD (About Me 와 같은 방식) */}
      <HomeProjectsSection />

      {/* Projects 바로 아래: 큼직한 이메일 배너 (흰 배경, 스크롤하면 이메일이 위로 올라옴) */}
      <EmailBanner />

      {/* Contact: 스크롤할수록 흰색 → 파스텔 옐로로 섞입니다. 위아래 경계는 직선
          Contact 아래로 옐로 배경을 늘려서 Main Skills 이름이 기차처럼 지나감 (흰 외곽선 글씨) */}
      <ScrollBlend from={EMAIL_BG} to={CONTACT_BG} isEdgeFaded={false}>
        <ContactSection isTransparent />
        <SkillsMarquee />
      </ScrollBlend>
    </>
  )
}

export default HomePage
