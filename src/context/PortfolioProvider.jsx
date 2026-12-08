import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PortfolioContext } from './portfolio-context'
import { aboutMeData as initialData } from '../data/about-me-data'
import { buildHomeData, getNextSkillId } from '../utils/portfolio'

/** 배열에서 id 가 같은 항목만 patch 로 덮어씁니다. (나머지 항목은 객체를 그대로 재사용 → React.memo 가 효과를 봅니다) */
const patchById = (items, id, patch) => items.map((item) => (item.id === id ? { ...item, ...patch } : item))

/**
 * About Me 탭과 홈 탭이 함께 쓰는 데이터 저장소
 *
 * 리렌더링 최적화
 * - 수정 함수는 useCallback 으로 한 번만 만들어서 항상 같은 함수를 넘깁니다.
 * - homeData 는 aboutMeData 가 바뀔 때만 다시 계산합니다. (useMemo)
 * - Provider 의 value 객체도 useMemo 로 감싸서, 데이터가 그대로면 구독 컴포넌트가 다시 그려지지 않습니다.
 */
export function PortfolioProvider({ children }) {
  const [aboutMeData, setAboutMeData] = useState(initialData)

  const updateBasicInfo = useCallback((patch) => {
    setAboutMeData((prev) => ({ ...prev, basicInfo: { ...prev.basicInfo, ...patch } }))
  }, [])

  const updateSection = useCallback((id, patch) => {
    setAboutMeData((prev) => ({ ...prev, sections: patchById(prev.sections, id, patch) }))
  }, [])

  const addSkill = useCallback((skill) => {
    setAboutMeData((prev) => ({ ...prev, skills: [...prev.skills, { ...skill, id: getNextSkillId(prev.skills) }] }))
  }, [])

  const updateSkill = useCallback((id, patch) => {
    setAboutMeData((prev) => ({ ...prev, skills: patchById(prev.skills, id, patch) }))
  }, [])

  const removeSkill = useCallback((id) => {
    setAboutMeData((prev) => ({ ...prev, skills: prev.skills.filter((skill) => skill.id !== id) }))
  }, [])

  // 업로드한 사진은 브라우저 임시 주소(blob:)로 보여줍니다.
  // Provider 가 앱 전체를 감싸고 있어서 탭을 옮겨도 사진이 유지되고, 사진을 바꿀 때 이전 주소를 정리합니다.
  const blobUrlRef = useRef('')

  const setPhoto = useCallback(
    (file) => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
      blobUrlRef.current = file ? URL.createObjectURL(file) : ''
      updateBasicInfo({ photo: blobUrlRef.current })
    },
    [updateBasicInfo],
  )

  useEffect(() => {
    const blobUrls = blobUrlRef
    return () => {
      if (blobUrls.current) URL.revokeObjectURL(blobUrls.current)
    }
  }, [])

  // 홈 탭용 데이터 자동 생성 (aboutMeData 가 바뀌면 즉시 다시 계산 → 홈 탭에 바로 반영)
  const homeData = useMemo(() => buildHomeData(aboutMeData), [aboutMeData])
  const getHomeData = useCallback(() => homeData, [homeData])

  const value = useMemo(
    () => ({
      aboutMeData,
      setAboutMeData,
      homeData,
      getHomeData,
      updateBasicInfo,
      updateSection,
      addSkill,
      updateSkill,
      removeSkill,
      setPhoto,
    }),
    [aboutMeData, homeData, getHomeData, updateBasicInfo, updateSection, addSkill, updateSkill, removeSkill, setPhoto],
  )

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>
}

export default PortfolioProvider
