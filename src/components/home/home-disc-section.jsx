import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import Box from '@mui/material/Box'

import DiscCarousel, { FLIP_MS } from '../disc/disc-carousel'
import { useAboutDiscItems } from '../about/about-carousel'
import ProfileDialog from '../about/profile-dialog'
import { usePortfolio } from '../../hooks/use-portfolio'
import { useProjectDiscItems } from './home-projects-section'
import { HOME_TITLE_SX } from '../../theme/theme'

/** 탭: 참고 사이트(a24.raviklaassens.com)의 'Films / Television' 처럼 나란히 */
const TAB_OPTIONS = [
  { key: 'about', label: 'About Me' },
  { key: 'projects', label: 'Projects' },
]

/** 글씨 · 선 · 포인트 색 (Pinterest 팔레트 테마 변수) */
const COLORS = {
  bg: 'var(--color-bg-primary)',
  ink: 'var(--color-text-primary)',
  inkSub: 'var(--color-text-secondary)',
  rule: 'var(--color-border-strong)',
  accent: 'var(--heading-pink-strong)', // 고른 탭 · 진행 점 (라이트 Sceptre Red)
}

/** 주소 #about · #projects → 탭 */
const tabFromHash = (hash) => (hash === '#projects' ? 'projects' : hash === '#about' ? 'about' : null)

/**
 * 홈 About Me · Projects CD 섹션 (참고 필수: a24.raviklaassens.com)
 * - 제목 자리에 'About Me / Projects' 탭이 나란히 있고, 누르면 CD 묶음이 바뀝니다.
 * - 바뀔 때 CD 가 세로축으로 뒤집히며(옆으로 돌아 사라짐 → 반대쪽에서 돌아 나타남) 새 CD 로 바뀝니다.
 * - 주소가 /#projects 이면 Projects 탭으로 열립니다. (프로젝트 상세의 뒤로가기 · 예전 /projects 주소)
 */
function HomeDiscSection() {
  const { hash, key: locationKey } = useLocation()
  const [tab, setTab] = useState(() => tabFromHash(hash) ?? 'about')
  const [flipPhase, setFlipPhase] = useState(null)
  const timersRef = useRef([])
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const { basicInfo } = usePortfolio().aboutMeData
  const aboutItems = useAboutDiscItems(() => setIsProfileOpen(true))
  const projects = useProjectDiscItems()

  // 주소의 #about · #projects 가 바뀌면 그 탭으로 (뒤집기 없이 바로)
  useEffect(() => {
    const next = tabFromHash(hash)
    if (next) setTab(next)
  }, [hash, locationKey])

  // 화면을 떠나면 남은 뒤집기 타이머 정리
  useEffect(() => () => timersRef.current.forEach(clearTimeout), [])

  /** 탭 바꾸기: CD 가 돌아 사라짐 → 섹션 맨 앞(첫 CD)으로 → 새 CD 가 돌아 나타남 */
  const changeTab = (next) => {
    if (next === tab || flipPhase) return
    const later = (fn, ms) => timersRef.current.push(setTimeout(fn, ms))
    const swap = () => {
      setTab(next)
      // 새 묶음은 첫 CD 부터 (섹션이 화면 위로 지나가 있을 때만 섹션 맨 위로)
      const section = document.getElementById('about')
      if (section && section.getBoundingClientRect().top < 0) window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY, behavior: 'auto' })
      // 탭이 다시 그려져도 키보드 위치가 고른 탭에 남도록
      requestAnimationFrame(() => document.getElementById(`disc-tab-${next}`)?.focus({ preventScroll: true }))
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      swap()
      return
    }
    setFlipPhase('out')
    later(() => {
      swap()
      setFlipPhase('in')
      later(() => setFlipPhase(null), FLIP_MS.in)
    }, FLIP_MS.out)
  }

  const isProjects = tab === 'projects'

  return (
    <>
      {/* /#projects 로 오면 이 자리(섹션 맨 위)로 스크롤 */}
      <Box id="projects" aria-hidden="true" sx={{ position: 'relative', height: 0 }} />
      <DiscCarousel
        key={tab} // 묶음이 바뀌면 처음부터 다시 배치 (CD 수 · 스크롤 길이가 다름)
        id="about"
        title="About Me · Projects"
        titleSx={HOME_TITLE_SX}
        tabs={{ options: TAB_OPTIONS, activeKey: tab, onChange: changeTab }}
        flipPhase={flipPhase}
        items={isProjects ? projects.items : aboutItems}
        emptyText={isProjects ? projects.message : ''}
        colors={COLORS}
        hasPanel={isProjects} // 정보표(이름 · 번호 · 기술 · 설명)는 Projects 만
        panelFrom="lg"
      />
      {/* Elsie(Profile) CD 를 누르면 뜨는 프로필 창 */}
      <ProfileDialog open={isProfileOpen} onClose={() => setIsProfileOpen(false)} basicInfo={basicInfo} />
    </>
  )
}

export default HomeDiscSection
