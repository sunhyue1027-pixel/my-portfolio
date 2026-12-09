import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'

import profileCharacter from '../../assets/profile-character.svg'
import { usePortfolio } from '../../hooks/use-portfolio'
import { useStickyCarousel } from '../../hooks/use-sticky-carousel'
import { DISPLAY_FONT } from '../../theme/theme'

/** 카드 글씨색 (흰 카드 위에서 잘 보이는 진한 네이비) */
const INK = '#1C1F33'
const INK_SUB = '#4B5066'

/** 소개 섹션 id → 영문 챕터 이름 (왼쪽 위 정보표 · 카드 위 작은 제목) */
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

/** 카드 공통 모양: 흰 라운드 카드 + 부드러운 그림자 */
const cardSx = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  width: { xs: '80vw', sm: 'clamp(320px, 38vw, 460px)' },
  minHeight: { xs: 'min(62svh, 500px)', sm: 'min(64vh, 520px)' },
  display: 'flex',
  flexDirection: 'column',
  p: { xs: 3, sm: 4.5 },
  borderRadius: { xs: '24px', sm: '32px' },
  bgcolor: '#FFFFFF',
  border: '1px solid rgba(59, 36, 20, 0.08)',
  boxShadow: '0 30px 70px rgba(59, 36, 20, 0.16)',
  color: INK,
  transform: 'translate3d(-50%, -50%, 0)',
  transformStyle: 'preserve-3d',
  backfaceVisibility: 'hidden',
  willChange: 'transform, opacity',
}

/** 카드 위 작은 영문 라벨 + 큰 번호 */
function CardEyebrow({ index, label }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mb: { xs: 2.5, sm: 3 } }}>
      <Box sx={{ fontFamily: DISPLAY_FONT, fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: INK_SUB }}>
        {label}
      </Box>
      <Box sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 40, sm: 52 }, lineHeight: 1, color: 'var(--heading-pink-strong)' }}>
        {String(index + 1).padStart(2, '0')}
      </Box>
    </Box>
  )
}

/** 1번 카드: 사진 + 이름 + 전공 · 경력 */
function ProfileSlide({ basicInfo, infoItems }) {
  return (
    <>
      <CardEyebrow index={0} label="Profile" />
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 2 }}>
        <Box
          component="img"
          src={basicInfo.photo || profileCharacter}
          alt={basicInfo.photo ? `${basicInfo.name} 프로필 사진` : `${basicInfo.name} 프로필 캐릭터`}
          sx={{ width: { xs: 128, sm: 156 }, height: { xs: 128, sm: 156 }, borderRadius: '50%', objectFit: 'cover', bgcolor: 'var(--pastel-sky)', border: '4px solid var(--pastel-sky-light)' }}
        />
        <Typography component="h3" sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 32, sm: 40 }, letterSpacing: '-0.02em', color: INK }}>
          {basicInfo.name}
        </Typography>
        <Box component="dl" sx={{ m: 0, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1.5 }}>
          {infoItems.map(({ key, label }) => (
            <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Box component="dt" sx={{ fontSize: 14, color: INK_SUB }}>{label}</Box>
              <Chip component="dd" label={basicInfo[key]} sx={{ m: 0, fontWeight: 700, bgcolor: 'var(--pastel-yellow)', color: INK }} />
            </Box>
          ))}
        </Box>
      </Box>
    </>
  )
}

/** 2~4번 카드: 소개 글 (나의 디자인 스토리 / 디자인 철학 / 개인적인 이야기) */
function StorySlide({ index, section }) {
  return (
    <>
      <CardEyebrow index={index} label={CHAPTER_LABELS[section.id] ?? 'Story'} />
      <Typography component="h3" sx={{ fontWeight: 800, fontSize: { xs: 22, sm: 26 }, letterSpacing: '-0.02em', color: INK, mb: 2, wordBreak: 'keep-all' }}>
        {section.title}
      </Typography>
      <Typography sx={{ fontSize: { xs: 15, sm: 16 }, lineHeight: 1.9, color: INK_SUB, whiteSpace: 'pre-line', wordBreak: 'keep-all' }}>
        {section.content}
      </Typography>
    </>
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
 * About Me 소개 카드 캐러셀
 * - 카드 4장: 프로필(사진·이름·전공·경력) → 나의 디자인 스토리 → 디자인 철학 → 개인적인 이야기
 * - 세로로 스크롤하면 카드가 대각선(왼쪽 아래 → 오른쪽 위)을 따라 옆으로 넘어갑니다. (useStickyCarousel)
 * - 왼쪽 위에는 지금 카드의 정보표, 아래에는 번호와 이전/다음 버튼
 * - 데이터는 PortfolioContext (About Me 기본 정보 + 소개 섹션)
 */
function AboutCarousel() {
  const { aboutMeData } = usePortfolio()
  const { basicInfo, sections } = aboutMeData
  const infoItems = INFO_FIELDS.filter(({ key }) => basicInfo[key])

  const slides = [
    { key: 'profile', chapter: 'Profile', title: '프로필', content: <ProfileSlide basicInfo={basicInfo} infoItems={infoItems} /> },
    ...sections.map((section, i) => ({
      key: section.id,
      chapter: CHAPTER_LABELS[section.id] ?? 'Story',
      title: section.title,
      content: <StorySlide index={i + 1} section={section} />,
    })),
  ]
  const count = slides.length
  const { sectionRef, setCardRef, activeIndex, goTo } = useStickyCarousel(count)
  const active = slides[activeIndex]
  const counter = `${String(activeIndex + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`

  return (
    <Box
      ref={sectionRef}
      component="section"
      aria-roledescription="carousel"
      aria-label="자기소개 카드"
      // 카드 한 장당 약 70vh 만큼 스크롤하면 다음 카드로 넘어갑니다
      sx={{ position: 'relative', height: `calc(100svh + ${(count - 1) * 70}vh)`, bgcolor: 'var(--baby-pink)' }}
    >
      {/* 화면에 고정되는 무대 */}
      <Box sx={{ position: 'sticky', top: 0, height: '100svh', overflow: 'hidden', perspective: '1400px' }}>
        {/* 왼쪽 위 정보표: 지금 보고 있는 카드 (모바일은 위쪽 가운데 한 줄) */}
        <Box
          aria-live="polite"
          sx={{
            position: 'absolute',
            zIndex: 20,
            top: { xs: 64, sm: 76 },
            left: { xs: 20, sm: 32 },
            right: { xs: 20, sm: 'auto' },
            width: { sm: 240, md: 300 }, // 태블릿은 좁게 (가운데 카드와 겹치지 않게)
          }}
        >
          <Box sx={{ fontFamily: DISPLAY_FONT, fontWeight: 800, fontSize: { xs: 24, sm: 34 }, lineHeight: 1.1, letterSpacing: '-0.02em', color: INK, mb: 1.25, textTransform: 'uppercase' }}>
            {active.chapter}
          </Box>
          <InfoRow label="No." value={counter} />
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <InfoRow label="Chapter" value={active.title} />
            <InfoRow label="Name" value={basicInfo.name} />
          </Box>
          <Box sx={{ borderTop: '1px solid rgba(28, 31, 51, 0.35)' }} />
        </Box>

        {/* 카드들 (위치·기울기는 useStickyCarousel 이 스크롤에 맞춰 바꿈) */}
        <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', position: 'absolute', inset: 0, top: { xs: '8%', sm: '6%' } }}>
          {slides.map((slide, i) => (
            <Box
              component="li"
              key={slide.key}
              ref={setCardRef(i)}
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${count}`}
              aria-hidden={i !== activeIndex}
              sx={cardSx}
            >
              {slide.content}
            </Box>
          ))}
        </Box>

        {/* 아래: 이전 / 번호 / 다음 */}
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
