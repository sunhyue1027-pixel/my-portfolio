import { Fragment } from 'react'
import CategoryNav from '../components/CategoryNav'
import SectionBlock from '../components/SectionBlock'
import ContactSection from '../components/contact/contact-section'
import HomeAboutContent from '../components/home/home-about-content'
import HomeHeroContent from '../components/home/home-hero-content'
import { useHeroProps } from '../hooks/use-hero-props'

// 홈 화면 섹션들. 순서를 바꾸거나 추가하려면 이 배열만 수정하면 됩니다. (Contact 는 별도 컴포넌트)
// Content: 카드 안에 들어갈 컴포넌트 (PortfolioContext 데이터를 실시간으로 보여줍니다)
const SECTIONS = [
  {
    // 제목·설명은 About Me 기본 정보로 채웁니다 (useHeroProps)
    id: 'hero',
    tone: 'accent',
    large: true,
    actions: [{ label: '프로젝트 보기', to: '/projects' }],
    Content: HomeHeroContent,
  },
  {
    // About Me + Main Skills 를 한 카드로 연결 (스킬 영역은 #skills 앵커)
    id: 'about',
    title: 'About Me',
    tone: 'white',
    actions: [
      { label: '더 알아보기', to: '/about' },
      { label: '전체 스킬 보기', to: '/about#skills', variant: 'outlined' },
    ],
    Content: HomeAboutContent,
  },
  {
    id: 'projects',
    title: 'Projects 섹션',
    description: "여기는 Projects 섹션입니다. 대표작 썸네일 3-4개와 '더 보기' 버튼이 들어갈 예정입니다.",
    tone: 'cream',
    actions: [{ label: '더 보기', to: '/projects' }],
  },
]

function HomePage() {
  // Context 데이터로 만드는 섹션별 props (About Me 탭에서 수정하면 즉시 반영)
  const dynamicProps = { hero: useHeroProps() }

  return (
    <>
      {SECTIONS.map(({ Content, ...section }) => (
        <Fragment key={section.id}>
          <SectionBlock {...section} {...dynamicProps[section.id]}>
            {Content && <Content />}
          </SectionBlock>
          {/* Hero 바로 아래: 카테고리 원형 메뉴 (레고트 'Shop by Category' 스타일) */}
          {section.id === 'hero' && <CategoryNav />}
        </Fragment>
      ))}
      {/* Contact 섹션: 연락처 + SNS + 방명록 (src/components/contact) */}
      <ContactSection />
    </>
  )
}

export default HomePage
