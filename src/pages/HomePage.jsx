import { Fragment } from 'react'
import CategoryNav from '../components/CategoryNav'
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
 *   크림+하늘(Hero) → 핑크(About Me) → 옐로(Main Skills) → 브라운(Projects) → 옐로(Contact)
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
    tone: 'pink',
    actions: [{ label: '더 알아보기', to: '/about' }],
    Content: HomeAboutContent,
  },
  {
    // 홈 카테고리 메뉴의 'Skill Tree'(#skills)가 여기로 이동합니다
    id: 'skills',
    title: 'Main Skills',
    description: '자주 사용하는 디자인 · 개발 도구',
    tone: 'yellow',
    actions: [{ label: '전체 스킬 보기', to: '/about#skills', variant: 'outlined' }],
    Content: HomeSkillsContent,
  },
  {
    id: 'projects',
    title: 'Projects 섹션',
    description: "여기는 Projects 섹션입니다. 대표작 썸네일 3-4개와 '더 보기' 버튼이 들어갈 예정입니다.",
    tone: 'brown',
    actions: [{ label: '더 보기', to: '/projects' }],
  },
]

/** Hero 아래 카테고리 메뉴 배경 (Hero 섹션과 같은 크림) */
const CATEGORY_BG = 'var(--color-bg-primary)'
const CONTACT_BG = 'var(--contact-bg)'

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

        return (
          <Fragment key={section.id}>
            {prevBg && prevBg !== bg && <WaveDivider from={prevBg} to={bg} variant={i} />}
            <SectionBlock {...section} {...dynamicProps[section.id]}>
              {Content && <Content />}
            </SectionBlock>
            {/* Hero 바로 아래: 카테고리 원형 메뉴 (레고트 'Shop by Category' 스타일) */}
            {section.id === 'hero' && <CategoryNav />}
          </Fragment>
        )
      })}

      {/* Contact 섹션: 연락처 + SNS + 방명록 (src/components/contact) */}
      <WaveDivider from={lastBg} to={CONTACT_BG} variant={SECTIONS.length} />
      <ContactSection />

      {/* Contact 아래: 큼직한 이메일 배너 (회색기 화이트 + 핑크 이메일) */}
      <WaveDivider from={CONTACT_BG} to="var(--email-bg)" variant={SECTIONS.length + 1} />
      <EmailBanner />
    </>
  )
}

export default HomePage
