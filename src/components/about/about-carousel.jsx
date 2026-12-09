import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'

import profileCharacter from '../../assets/profile-character.svg'
import { usePortfolio } from '../../hooks/use-portfolio'
import { useStickyCarousel } from '../../hooks/use-sticky-carousel'
import { DISPLAY_FONT, HOME_TITLE_SX } from '../../theme/theme'

/** 카드 글씨색 (밝은 카드 위에서 잘 보이는 진한 네이비) */
const INK = '#1C1F33'
const INK_SUB = '#4B5066'

/** 소개 섹션 id → 영문 제목 (카드 제목 · 정보표) */
const CHAPTER_LABELS = {
  'dev-story': 'Design Story',
  philosophy: 'Philosophy',
  personal: 'Personal',
}

/** 이름 아래 정보 칩 (값이 비어 있으면 숨김) */
const INFO_FIELDS = [
  { key: 'major', label: '전공' },
  { key: 'education', label: '학력' },
  { key: 'experience', label: '경력' },
]

/** 카드 공통 모양 (위치·기울기는 useStickyCarousel 이 스크롤에 맞춰 바꿈) */
const baseCardSx = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  display: 'flex',
  flexDirection: 'column',
  color: INK,
  transform: 'translate3d(-50%, -50%, 0)',
  backfaceVisibility: 'hidden',
  willChange: 'transform, opacity',
}

/** 카드: 베이비 핑크 (흰 배경 위), 제목만이라 조금 작게 → 아래에 설명 자리 */
const cardSx = {
  ...baseCardSx,
  width: { xs: '62vw', sm: 'clamp(260px, 28vw, 360px)' },
  minHeight: { xs: 'min(34svh, 290px)', sm: 'min(44vh, 390px)' },
  p: { xs: 2.5, sm: 4 },
  borderRadius: { xs: '22px', sm: '28px' },
  bgcolor: 'var(--baby-pink)',
  boxShadow: '0 24px 56px rgba(59, 36, 20, 0.12)',
}

/** 프로필 카드: 작은 영문 라벨 + 사진 + 이름 + 전공 · 경력 */
function ProfileSlide({ basicInfo, infoItems, isCompact }) {
  return (
    <>
      <Box component="h3" sx={{ m: 0, fontFamily: DISPLAY_FONT, fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: INK_SUB }}>
        Profile
      </Box>
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: isCompact ? 1.25 : 2, pt: 1 }}>
        <Box
          component="img"
          src={basicInfo.photo || profileCharacter}
          alt={basicInfo.photo ? `${basicInfo.name} 프로필 사진` : `${basicInfo.name} 프로필 캐릭터`}
          sx={{
            width: isCompact ? { xs: 92, sm: 128 } : { xs: 128, sm: 156 },
            height: isCompact ? { xs: 92, sm: 128 } : { xs: 128, sm: 156 },
            borderRadius: '50%',
            objectFit: 'cover',
            bgcolor: 'var(--pastel-sky)',
            border: '4px solid var(--pastel-sky-light)',
          }}
        />
        <Typography component="p" sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: isCompact ? { xs: 24, sm: 32 } : { xs: 32, sm: 40 }, letterSpacing: '-0.02em', color: INK }}>
          {basicInfo.name}
        </Typography>
        <Box component="dl" sx={{ m: 0, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}>
          {infoItems.map(({ key, label }) => (
            <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box component="dt" sx={{ fontSize: 13, color: INK_SUB }}>{label}</Box>
              <Chip component="dd" size={isCompact ? 'small' : 'medium'} label={basicInfo[key]} sx={{ m: 0, fontWeight: 700, bgcolor: 'var(--pastel-yellow)', color: INK }} />
            </Box>
          ))}
        </Box>
      </Box>
    </>
  )
}

/** 소개 카드: 제목만 중간 크기로 (설명은 카드 아래 배경에) */
function TitleSlide({ label }) {
  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, textAlign: 'center' }}>
      <Box component="h3" sx={{ m: 0, fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 26, sm: 34 }, lineHeight: 1.1, letterSpacing: '-0.02em', color: INK }}>
        {label}
      </Box>
    </Box>
  )
}

/** 왼쪽 위 정보표 한 줄 (참고 사이트의 DIRECTED BY / YEAR 표 스타일) */
function InfoRow({ label, value }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2, py: 0.75, borderTop: '1px solid rgba(28, 31, 51, 0.35)' }}>
      <Box component="span" sx={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: INK_SUB }}>{label}</Box>
      <Box component="span" sx={{ fontSize: 14, fontWeight: 600, color: INK, textAlign: 'right' }}>{value}</Box>
    </Box>
  )
}

/**
 * 홈 About Me 섹션: 소개 카드 캐러셀 (반원 선을 따라 넘어감, 참고: a24.raviklaassens.com)
 * - 카드 4장: Profile(사진·이름·전공·경력) → Design Story → Philosophy → Personal
 * - 세로로 스크롤하면 카드가 큰 원의 윗부분(반원 선)을 따라 옆으로 넘어가고, 가운데 카드가 살짝 커집니다.
 * - 카드에는 제목만 있고, 가운데 카드의 설명은 카드 아래 배경에 써집니다. (참고 사이트의 리뷰 문구 자리)
 * - 위 가운데 'About Me' 제목, 왼쪽 위 정보표(넓은 화면), 아래 이전/다음 버튼
 * - 데이터는 PortfolioContext (About Me 기본 정보 + 소개 섹션)
 */
function AboutCarousel() {
  const { aboutMeData } = usePortfolio()
  const { basicInfo, sections } = aboutMeData
  const infoItems = INFO_FIELDS.filter(({ key }) => basicInfo[key])

  const slides = [
    {
      key: 'profile',
      chapter: 'Profile',
      description: basicInfo.tagline,
      content: <ProfileSlide basicInfo={basicInfo} infoItems={infoItems} isCompact />,
    },
    ...sections.map((section) => {
      const label = CHAPTER_LABELS[section.id] ?? 'Story'
      return { key: section.id, chapter: label, description: section.content, content: <TitleSlide label={label} /> }
    }),
  ]
  const count = slides.length
  const { sectionRef, setCardRef, activeIndex, goTo } = useStickyCarousel(count)
  const active = slides[activeIndex]
  const counter = `${String(activeIndex + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`

  return (
    <Box
      ref={sectionRef}
      component="section"
      id="about"
      aria-roledescription="carousel"
      aria-labelledby="about-title"
      // 카드 한 장당 약 65vh 만큼 스크롤하면 다음 카드로 넘어갑니다
      sx={{ position: 'relative', height: `calc(100svh + ${(count - 1) * 65}vh)`, bgcolor: 'var(--color-bg-primary)' }}
    >
      {/* 화면에 고정되는 무대 */}
      <Box sx={{ position: 'sticky', top: 0, height: '100svh', overflow: 'hidden' }}>
        {/* 위쪽 가운데 'About Me' 제목 (다른 홈 섹션 제목과 같은 크기) */}
        <Box component="h2" id="about-title" sx={{ position: 'absolute', zIndex: 20, top: { xs: 56, sm: 64 }, left: 0, right: 0, m: 0, textAlign: 'center', ...HOME_TITLE_SX }}>
          About Me
        </Box>

        {/* 왼쪽 위 정보표 (넓은 화면만, 모바일은 제목과 겹치지 않게 숨김) */}
        <Box sx={{ display: { xs: 'none', md: 'block' }, position: 'absolute', zIndex: 20, top: 76, left: 32, width: 260 }}>
          <Box sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 22, sm: 34 }, lineHeight: 1.1, letterSpacing: '-0.02em', color: INK, mb: 1.25, textTransform: 'uppercase' }}>
            {active.chapter}
          </Box>
          <InfoRow label="No." value={counter} />
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <InfoRow label="Name" value={basicInfo.name} />
          </Box>
          <Box sx={{ borderTop: '1px solid rgba(28, 31, 51, 0.35)' }} />
        </Box>

        {/* 카드 무대: 제목 아래 ~ 설명 위 */}
        <Box
          component="ol"
          sx={{
            m: 0,
            p: 0,
            listStyle: 'none',
            position: 'absolute',
            left: 0,
            right: 0,
            top: { xs: '12%', sm: '12%' },
            bottom: { xs: '34%', sm: '30%' },
          }}
        >
          {/* 카드가 따라 움직이는 반원 선 (원의 맨 위가 가운데 카드 중심) */}
          <Box
            aria-hidden="true"
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: 'calc(var(--arc-r, 900px) * 2)',
              height: 'calc(var(--arc-r, 900px) * 2)',
              transform: 'translateX(-50%)',
              borderRadius: '50%',
              border: '1.5px solid rgba(255, 158, 177, 0.7)',
              pointerEvents: 'none',
            }}
          />
          {slides.map((slide, i) => (
            <Box
              component="li"
              key={slide.key}
              ref={setCardRef(i)}
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${count}`}
              sx={cardSx}
            >
              {slide.content}
            </Box>
          ))}
        </Box>

        {/* 가운데 카드의 설명을 카드 아래 배경에 (참고 사이트의 리뷰 문구 자리). 카드가 바뀌면 살짝 떠오르며 바뀜 */}
        {active.description && (
          <Box
            key={active.key}
            aria-live="polite"
            sx={{
              position: 'absolute',
              zIndex: 20,
              left: { xs: 20, sm: 32 },
              right: { xs: 20, sm: 32 },
              bottom: { xs: 88, sm: 104 },
              textAlign: 'center',
              animation: 'about-desc-in 0.5s ease both',
              '@keyframes about-desc-in': { from: { opacity: 0, transform: 'translate3d(0, 12px, 0)' }, to: { opacity: 1, transform: 'none' } },
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
            }}
          >
            <Box sx={{ fontFamily: DISPLAY_FONT, fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: INK_SUB, mb: 1.25 }}>
              {active.chapter}
            </Box>
            <Box
              component="p"
              sx={{ m: 0, mx: 'auto', maxWidth: 760, fontSize: { xs: 15, sm: 19 }, fontWeight: 500, lineHeight: 1.75, color: INK, whiteSpace: 'pre-line', wordBreak: 'keep-all' }}
            >
              {active.description}
            </Box>
          </Box>
        )}

        {/* 아래: 이전 / 진행 점 / 다음 */}
        <Box sx={{ position: 'absolute', zIndex: 20, left: 0, right: 0, bottom: { xs: 20, sm: 32 }, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
          <IconButton aria-label="이전 카드" onClick={() => goTo(activeIndex - 1)} disabled={activeIndex === 0} sx={navButtonSx}>
            <ArrowBackRoundedIcon />
          </IconButton>
          <Box sx={{ display: 'flex', gap: 1 }} aria-hidden="true">
            {slides.map((slide, i) => (
              <Box
                key={slide.key}
                sx={{ width: i === activeIndex ? 22 : 8, height: 8, borderRadius: 999, bgcolor: i === activeIndex ? 'var(--heading-pink-strong)' : 'rgba(28, 31, 51, 0.2)', transition: 'width 0.3s ease, background-color 0.3s ease' }}
              />
            ))}
          </Box>
          <IconButton aria-label="다음 카드" onClick={() => goTo(activeIndex + 1)} disabled={activeIndex === count - 1} sx={navButtonSx}>
            <ArrowForwardRoundedIcon />
          </IconButton>
        </Box>
      </Box>
    </Box>
  )
}

/** 이전/다음 버튼: 흰 동그라미 (크기 변화 없이 색만) */
const navButtonSx = {
  width: 44,
  height: 44,
  bgcolor: '#FFFFFF',
  color: INK,
  border: '1px solid rgba(59, 36, 20, 0.12)',
  '&:hover': { bgcolor: 'var(--pastel-sky-light)' },
  '&.Mui-disabled': { bgcolor: 'rgba(255, 255, 255, 0.5)', color: 'rgba(28, 31, 51, 0.3)' },
}

export default AboutCarousel
