import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'

import ScrollBlend from '../components/ScrollBlend'
import AboutTabs from '../components/about/about-tabs'
import ProfileCard from '../components/about/profile-card'
import CoverSection from '../components/home/cover-section'
import ContactSection from '../components/contact/contact-section'
import EmailBanner from '../components/contact/email-banner'
import HeroPlayer from '../components/home/hero-player'
import HomeDiscSection from '../components/home/home-disc-section'
import SkillsSection from '../components/skills/skills-section'
import { usePageSnap } from '../hooks/use-page-snap'
import { IS_EDIT_MODE } from '../utils/edit-mode'

const CONTACT_BG = 'var(--contact-section)' // Contact 바깥 Sceptre Red (CD 빨간색)
const EMAIL_BG = 'var(--email-bg)'

/**
 * 홈 = 한 페이지 포트폴리오 (위에서 아래로 스크롤하며 모두 볼 수 있음)
 * 한 화면씩 넘어감(usePageSnap): 턴테이블 인트로 → SEOEUN 로고 → About Me · Projects(탭으로 바꾸는 CD) → 이메일 배너
 * → Contact(방명록: CD 플레이어 폼 + 포스트잇) → 푸터
 * - About Me · Projects 는 한 섹션의 CD 캐러셀, 제목 자리 탭으로 전환 (참고: a24.raviklaassens.com, src/components/disc)
 * - 예전 About Me · Projects 페이지 내용을 모두 홈으로 옮겼습니다. (/about, /projects 는 홈의 해당 섹션으로 이동)
 * - 상단 메뉴에는 Contact 바로가기만 있습니다.
 */
function HomePage() {
  // 한 화면씩 넘어가기: [data-page] 섹션 단위로 휠 한 번 · 한 번 밀기 = 다음 화면
  usePageSnap()

  return (
    <>
      {/* 1. 턴테이블 인트로: 스크롤하면 CD 가 돌고 옆에 이퀄라이저 · 소리 물결 · 음표 */}
      <HeroPlayer />

      {/* 2. 큰 SEOEUN 로고 화면 */}
      <CoverSection />

      {/* About Me · Projects: 제목 자리 탭으로 CD 묶음을 바꿈 (CD 가 뒤집히며 바뀜).
          스크롤하면 다음 CD 가 오른쪽 위에서 넘어오고 (가운데 CD 둘레에 흰 선 + 그 CD 설명) */}
      <HomeDiscSection />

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

      {/* CD 섹션 바로 아래: 큼직한 이메일 배너 (흰 배경, 스크롤하면 이메일이 위로 올라옴) */}
      <EmailBanner />

      {/* Contact: 스크롤할수록 이메일 배너 색 → Sceptre Red 로 섞입니다. 위아래 경계는 직선
          (기술 스택이 흐르는 줄은 MY CD 의 프로필 창 안으로 옮김) */}
      {/* 방명록은 화면보다 길어서 안에서는 휠로 조금씩 내려감 (data-page="free") */}
      <Box data-page="free">
        <ScrollBlend from={EMAIL_BG} to={CONTACT_BG} isEdgeFaded={false}>
          <ContactSection isTransparent />
        </ScrollBlend>
      </Box>
    </>
  )
}

export default HomePage
