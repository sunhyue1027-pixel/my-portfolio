import { useContext } from 'react'
import { PortfolioContext } from '../context/portfolio-context'

/**
 * 포트폴리오 데이터 꺼내 쓰기
 * @example const { aboutMeData, homeData, updateSection } = usePortfolio()
 */
export function usePortfolio() {
  const context = useContext(PortfolioContext)
  if (!context) {
    throw new Error('usePortfolio 는 <PortfolioProvider> 안에서만 사용할 수 있어요.')
  }
  return context
}
