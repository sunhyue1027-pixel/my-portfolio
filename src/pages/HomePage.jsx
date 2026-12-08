import { Fragment } from 'react'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import CategoryNav from '../components/CategoryNav'
import ScrollBlend from '../components/ScrollBlend'
import SectionBlock from '../components/SectionBlock'
import WaveDivider from '../components/WaveDivider'
import ContactSection from '../components/contact/contact-section'
import EmailBanner from '../components/contact/email-banner'
import HomeAboutContent from '../components/home/home-about-content'
import HomeHeroContent from '../components/home/home-hero-content'
import HomeSkillsContent from '../components/home/home-skills-content'
import { getSectionTone } from '../data/section-tones'
import { useHeroProps } from '../hooks/use-hero-props'

/**
 * 홈 화면 섹션들 (위에서 아래 순서)
 * - tone: 섹션 색 조합 (src/data/section-tones.js). 섹션마다 색을 섞어 씁니다.
 *   회색 화이트+하늘 배너(Hero) → 회색 화이트(About Me · Main Skills) → 회색 화이트+네이비퍼플(Projects) → 옐로(Contact)
 * - 앞 섹션과 배경색이 다르면 사이에 물결 경계가 자동으로 들어가 자연스럽게 이어집니다.
 * - Content: 카드 안에 들어갈 컴포넌트 (PortfolioContext 데이터를 실시간으로 보여줍니다)
 */
const SECTIONS = [
  {
    // 제목·설명은 About Me 기본 정보로 채웁니다 (useHeroProps)
    id: 'hero',
    tone: 'sky',
    large: true,
    actions: [{ label: '프로젝트 보기', to: '/projects' }],
    Content: HomeHeroContent,
  },
  {
    id: 'about',
    title: 'About Me',
    tone: 'pinkCard', // 회색기 화이트 배경 + 베이비 핑크 라운드 카드
    isTitleOutside: true, // 제목은 카드 밖 위쪽에 따로
    titleSx: { color: 'var(--heading-pink-strong)', textShadow: 'none', fontWeight: 700, letterSpacing: '-0.02em', fontSize: { xs: '2.2rem', md: '3rem' } }, // Explore by Category 와 같은 색·크기
    actions: [{ label: '더 알아보기', to: '/about' }],
    Content: HomeAboutContent,
  },
  {
    // 홈 카테고리 메뉴의 'Skill Tree'(#skills)가 여기로 이동합니다
    id: 'skills',
    title: 'Main Skills',
    tone: 'white', // 섹션 배경 흰색
    isFullWidth: true, // Hero·Projects 와 같은 넓이로, 스킬 아이콘도 옆까지 꽉 채움
    isPlain: true, // 흰 라운드 카드 없이 아이콘만, 마우스 올려도 크기 변화 없음
    isStraightEdge: true, // 위아래 경계를 물결 대신 직선으로
    titleSx: { color: 'var(--heading-pink-strong)', textShadow: 'none', fontSize: { xs: '2.2rem', sm: '3rem' } }, // 그림자 없이 진한 핑크, 크게
    Content: HomeSkillsContent,
  },
]

/**
 * Projects 섹션: 회색기 화이트 배경 + 네이비퍼플 라운드 카드
 * 배경은 전체와 같은 회색기 화이트. 아래 Contact 는 ScrollBlend 로 회색 화이트 → 옐로로 서서히 섞입니다.
 */
const PROJECTS_SECTION = {
  id: 'projects',
  title: 'Projects',
  description: 'What kind of design are you looking for?',
  isWide: true, // 카드를 더 넓고 크게
  titleSx: { color: 'var(--point-yellow)', mb: { xs: 2, sm: 3 }, fontSize: { xs: '2.9rem', sm: '3.9rem', md: '4.6rem' } }, // 화사한 노란 큰 제목
  // 크게, 안은 비우고 흰 테두리만 (외곽선 글씨)
  descriptionSx: { fontSize: { xs: 24, sm: 34, md: 40 }, fontWeight: 800, lineHeight: 1.25, maxWidth: 960, color: 'transparent', WebkitTextStroke: { xs: '1.5px #FFFFFF', sm: '2px #FFFFFF' } },
  tone: 'navy',
  to: '/projects', // 카드 전체를 누르면 Projects 페이지로 이동 (마우스 올림 효과)
}

/** Hero 아래 카테고리 메뉴 배경 (Hero 섹션과 같은 크림) */
const CATEGORY_BG = 'var(--color-bg-primary)'
const PROJECTS_BG = getSectionTone(PROJECTS_SECTION.tone).section
const CONTACT_BG = 'var(--section-yellow)' // Contact 노란색 (조금 더 진하게)
const EMAIL_BG = 'var(--email-bg)'

function HomePage() {
  // Context 데이터로 만드는 섹션별 props (About Me 탭에서 수정하면 즉시 반영)
  const dynamicProps = { hero: useHeroProps() }
  const lastBg = getSectionTone(SECTIONS.at(-1).tone).section

  return (
    <>
      {SECTIONS.map(({ Content, ...section }, i) => {
        const bg = getSectionTone(section.tone).section
        // 바로 위 배경: Hero 다음은 카테고리 메뉴(크림), 그 밖에는 앞 섹션 배경
        const prevBg = i === 0 ? null : i === 1 ? CATEGORY_BG : getSectionTone(SECTIONS[i - 1].tone).section
        // 이 섹션이나 바로 앞 섹션이 직선 경계(isStraightEdge)면 물결을 넣지 않습니다
        const isWaved = prevBg && prevBg !== bg && !section.isStraightEdge && !SECTIONS[i - 1]?.isStraightEdge

        return (
          <Fragment key={section.id}>
            {isWaved && <WaveDivider from={prevBg} to={bg} variant={i} />}
            <SectionBlock {...section} {...dynamicProps[section.id]}>
              {Content && <Content />}
            </SectionBlock>
            {/* Hero 바로 아래: 카테고리 원형 메뉴 (레고트 'Shop by Category' 스타일) */}
            {section.id === 'hero' && <CategoryNav />}
          </Fragment>
        )
      })}

      {/* Projects: 회색기 화이트 배경 그대로 (색이 섞이지 않음) */}
      {lastBg !== PROJECTS_BG && !SECTIONS.at(-1).isStraightEdge && <WaveDivider from={lastBg} to={PROJECTS_BG} variant={SECTIONS.length} />}
      <SectionBlock {...PROJECTS_SECTION}>
        {/* 카드를 누르면 이동한다는 표시: 배경 없는 흰 화살표 하나 (카드 전체가 링크라 장식으로만) */}
        <ArrowForwardRoundedIcon aria-hidden sx={{ mt: { xs: 2, sm: 3 }, fontSize: { xs: 40, sm: 52 }, color: '#FFFFFF' }} />
      </SectionBlock>

      {/* Projects 바로 아래: 큼직한 이메일 배너 (흰 배경, 직선 경계, 스크롤하면 이메일이 위로 올라옴) */}
      <EmailBanner />

      {/* Contact: 스크롤할수록 흰색 → 옐로로 섞입니다. 위아래 경계는 그라데이션 없이 직선 */}
      <ScrollBlend from={EMAIL_BG} to={CONTACT_BG} isEdgeFaded={false}>
        {/* Contact 섹션: 연락처 + SNS + 방명록 (src/components/contact) */}
        <ContactSection isTransparent />
      </ScrollBlend>
    </>
  )
}

export default HomePage
