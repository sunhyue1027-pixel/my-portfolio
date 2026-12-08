import { usePortfolio } from './use-portfolio'

/**
 * 홈 Hero 의 제목·설명 (About Me 기본 정보로 만듭니다 → '정보 수정' 하면 즉시 반영)
 * @returns {{ title: import('react').ReactNode, description: string }}
 */
export function useHeroProps() {
  const { basicInfo } = usePortfolio().aboutMeData
  return {
    title: (
      <>
        안녕하세요,
        <br />
        {basicInfo.major} {basicInfo.name}입니다
      </>
    ),
    description: basicInfo.tagline,
  }
}
