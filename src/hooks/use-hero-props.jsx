import { usePortfolio } from './use-portfolio'

/**
 * 홈 Hero 의 제목·설명
 * - 제목: 영어 인사 (Hello, I'm Seoeun) — 영문 이름은 About Me 기본 정보의 englishName
 * - 설명: About Me 기본 정보의 한 줄 소개 ('정보 수정' 하면 즉시 반영)
 * @returns {{ title: import('react').ReactNode, description: string }}
 */
export function useHeroProps() {
  const { basicInfo } = usePortfolio().aboutMeData
  return {
    title: (
      <>
        Hello,
        <br />
        I&apos;m {basicInfo.englishName}
      </>
    ),
    description: basicInfo.tagline,
  }
}
