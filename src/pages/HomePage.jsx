import { Fragment } from 'react'
import CategoryNav from '../components/CategoryNav'
import SectionBlock from '../components/SectionBlock'
import ContactSection from '../components/contact/contact-section'
import HomeAboutContent from '../components/home/home-about-content'
import HomeHeroContent from '../components/home/home-hero-content'
import { useHeroProps } from '../hooks/use-hero-props'
import HomeSkillsContent from '../components/home/home-skills-content'

// 홈 화면 섹션 1~4. 순서를 바꾸거나 추가하려면 이 배열만 수정하면 됩니다. (5번 Contact 는 별도 컴포넌트)
// Content: 카드 안에 들어갈 컴포넌트 (About Me · Skill 은 PortfolioContext 데이터를 실시간으로 보여줍니다)
const SECTIONS = [
  {
    // 제목·설명은 About Me 기본 정보로 채웁니다 (useHeroProps)
    id: 'hero',
    label: 'HERO',
    tone: 'accent',
    large: true,
    action: { label: '프로젝트 보기', to: '/projects' },
    Content: HomeHeroContent,
  },
  {
    id: 'about',
    label: 'ABOUT ME',
    title: 'About Me',
    tone: 'white',
    action: { label: '더 알아보기', to: '/about' },
    Content: HomeAboutContent,
  },
  {
    id: 'skills',
    label: 'SKILL TREE',
    title: 'Main Skills',
    description: '가장 자신 있는 기술 TOP 4',
    tone: 'cream',
    action: { label: '전체 스킬 보기', to: '/about#skills' },
    Content: HomeSkillsContent,
  },
  {
    id: 'projects',
    label: 'PROJECTS',
    title: 'Projects 섹션',
    description: "여기는 Projects 섹션입니다. 대표작 썸네일 3-4개와 '더 보기' 버튼이 들어갈 예정입니다.",
    tone: 'white',
    action: { label: '더 보기', to: '/projects' },
  },
]

function HomePage() {
  // Context 데이터로 만드는 섹션별 props (About Me 탭에서 수정하면 즉시 반영)
  const dynamicProps = { hero: useHeroProps() }

  return (
    <>
      {SECTIONS.map(({ Content, ...section }, i) => (
        <Fragment key={section.id}>
          <SectionBlock index={i + 1} {...section} {...dynamicProps[section.id]}>
            {Content && <Content />}
          </SectionBlock>
          {/* Hero 바로 아래: 카테고리 원형 메뉴 (레고트 'Shop by Category' 스타일) */}
          {section.id === 'hero' && <CategoryNav />}
        </Fragment>
      ))}
      {/* Contact 섹션: 연락처 + SNS + 방명록 (src/components/contact) */}
      <ContactSection index={SECTIONS.length + 1} />
    </>
  )
}

export default HomePage
