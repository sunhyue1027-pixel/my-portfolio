import { usePortfolio } from './use-portfolio'

/**
 * Hero 제목 스타일: 한 줄 + 속이 빈 외곽선 글씨
 * - 테두리 = 지금 글씨색(Java Brown), 속 = 비움
 * - 속을 투명으로 두면 글자 획이 겹치는 곳에 안쪽 선이 보여서, 카드 배경색으로 덮고 테두리를 먼저 칠함 (paint-order)
 *   → 테두리는 바깥쪽 절반만 보이므로 원하는 두께의 두 배로 지정
 * - 휴대폰에서도 한 줄에 들어가도록 화면 너비에 맞춰 글씨 크기 조절
 */
const HERO_TITLE_SX = {
  whiteSpace: 'nowrap',
  fontSize: { xs: 'clamp(1.6rem, 8.4vw, 2.4rem)', sm: '3.4rem', md: '4rem' },
  color: 'var(--pastel-sky-light)', // Hero 카드 배경과 같은 색 = 속이 빈 것처럼 보임
  WebkitTextStroke: { xs: '3px var(--color-text-primary)', md: '4px var(--color-text-primary)' },
  paintOrder: 'stroke fill',
  letterSpacing: '0.01em',
}

/**
 * 홈 Hero 의 제목·설명
 * - 제목: 영어 인사 한 줄 (Hello, I'm Seoeun) — 영문 이름은 About Me 기본 정보의 englishName
 * - 설명: About Me 기본 정보의 한 줄 소개 ('정보 수정' 하면 즉시 반영)
 * @returns {{ title: string, titleSx: object, description: string }}
 */
export function useHeroProps() {
  const { basicInfo } = usePortfolio().aboutMeData
  return {
    title: `Hello, I'm ${basicInfo.englishName}`,
    titleSx: HERO_TITLE_SX,
    description: basicInfo.tagline,
  }
}
