import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import Box from '@mui/material/Box'

import DiscCarousel, { FLIP_MS } from '../disc/disc-carousel'
import { useAboutDiscItems } from '../about/about-carousel'
import ProfileDialog from '../about/profile-dialog'
import ProjectDialog from './project-dialog'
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

/** 첫 CD 로 되감기기 시작한 뒤 뒤집기까지 기다리는 시간(ms): CD 가 거의 첫 자리에 왔을 때 뒤집히기 시작 */
const REWIND_MS = 450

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
  const isSwitchingRef = useRef(false) // 되감기 · 뒤집기 중에는 탭을 또 눌러도 무시
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const { basicInfo } = usePortfolio().aboutMeData
  const aboutItems = useAboutDiscItems(() => setIsProfileOpen(true))
  // 프로젝트 창: 닫히는 동안에도 내용이 남도록 마지막 프로젝트는 유지하고 열림 여부만 따로
  const [projectView, setProjectView] = useState({ isOpen: false, project: null, index: 0 })
  const projects = useProjectDiscItems((project, index) => setProjectView({ isOpen: true, project, index }))

  // 주소의 #about · #projects 가 바뀌면 그 탭으로 (뒤집기 없이 바로)
  useEffect(() => {
    const next = tabFromHash(hash)
    if (next) setTab(next)
  }, [hash, locationKey])

  // 프로젝트 결과물 화면을 미리 불러 둠 → View 로 창을 열 때 그림이 바로 보이게
  const projectImages = projects.projects.map((project) => project.thumbnail_url).filter(Boolean).join('|')
  useEffect(() => {
    if (!projectImages) return
    projectImages.split('|').forEach((src) => {
      const image = new Image()
      image.decoding = 'async'
      image.src = src
    })
  }, [projectImages])

  // 화면을 떠나면 남은 뒤집기 타이머 정리
  useEffect(() => () => timersRef.current.forEach(clearTimeout), [])

  /**
   * 섹션 맨 위(= 첫 CD 자리)로 스크롤. CD 는 useStickyCarousel 의 EASE 로 첫 CD 까지 미끄러지듯 되감김
   * @returns {boolean} 첫 CD 가 아니어서 되감기가 일어났는지
   */
  const rewindToFirst = () => {
    const section = document.getElementById('about')
    if (!section || section.getBoundingClientRect().top >= -2) return false
    window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY, behavior: 'instant' })
    return true
  }

  /**
   * 탭 바꾸기: 지금 묶음의 첫 CD 로 되감기며 → 첫 CD 가 돌아 사라짐 → 새 묶음의 첫 CD 가 돌아 나타남
   * - 보고 있던 CD 가 첫 CD 가 아니면, CD 들이 첫 CD 쪽으로 되감기기 시작한 뒤(REWIND_MS) 뒤집힘 → 되감기는 동안 뒤집힘
   */
  const changeTab = (next) => {
    if (next === tab || isSwitchingRef.current) return
    isSwitchingRef.current = true
    const later = (fn, ms) => timersRef.current.push(setTimeout(fn, ms))
    const swap = () => {
      setTab(next)
      rewindToFirst() // 혹시 남은 스크롤이 있어도 새 묶음은 첫 CD 부터
      // 탭이 다시 그려져도 키보드 위치가 고른 탭에 남도록
      requestAnimationFrame(() => document.getElementById(`disc-tab-${next}`)?.focus({ preventScroll: true }))
    }
    const didRewind = rewindToFirst()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      swap()
      isSwitchingRef.current = false
      return
    }
    later(() => {
      setFlipPhase('out')
      later(() => {
        swap()
        setFlipPhase('in')
        later(() => {
          setFlipPhase(null)
          isSwitchingRef.current = false
        }, FLIP_MS.in)
      }, FLIP_MS.out)
    }, didRewind ? REWIND_MS : 0)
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
        hasPanel={false} // About Me · Projects 둘 다 CD 만 (프로젝트 정보는 View 로 여는 창에)
        hasLabel={false} // 프로젝트 이름은 CD 아래 글씨 덩어리 안에 있음
      />
      {/* Elsie(Profile) CD 를 누르면 뜨는 프로필 창 */}
      <ProfileDialog open={isProfileOpen} onClose={() => setIsProfileOpen(false)} basicInfo={basicInfo} />
      {/* Projects CD 의 View 를 누르면 뜨는 프로젝트 창 */}
      <ProjectDialog
        open={projectView.isOpen}
        project={projectView.project}
        counter={`${String(projectView.index + 1).padStart(2, '0')} / ${String(projects.projects.length).padStart(2, '0')}`}
        onClose={() => setProjectView((prev) => ({ ...prev, isOpen: false }))}
      />
    </>
  )
}

export default HomeDiscSection
