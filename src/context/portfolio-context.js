import { createContext } from 'react'

/**
 * 포트폴리오 전역 데이터 컨텍스트
 * - 값은 PortfolioProvider 가 넣어 주고, 컴포넌트에서는 usePortfolio() 로 꺼내 씁니다.
 */
export const PortfolioContext = createContext(null)
