/** 홈 화면에 보여줄 주요 스킬 개수 */
export const HOME_SKILL_COUNT = 4

/** 홈 화면 요약 글자 수 */
const SUMMARY_LENGTH = 100

/**
 * 앞에서부터 N개 스킬 (등록 순서 기준, 원본 배열은 건드리지 않습니다)
 * @param {object[]} skills
 * @param {number} count - 몇 개를 고를지
 * @param {{ mainOnly?: boolean }} [options] - mainOnly: showInHome 이 true 인 스킬만 (기본값 true)
 */
export const getTopSkills = (skills, count, { mainOnly = true } = {}) =>
  (mainOnly ? skills.filter((skill) => skill.showInHome) : skills).slice(0, count)

/** 글이 길면 앞부분만 잘라 '...'을 붙입니다. 줄바꿈은 공백으로 바꿉니다. */
export const summarize = (text, maxLength = SUMMARY_LENGTH) => {
  const flat = text.replace(/\s*\n+\s*/g, ' ').trim()
  return flat.length > maxLength ? `${flat.slice(0, maxLength).trimEnd()}...` : flat
}

/**
 * 홈 탭용 데이터 만들기
 * - content: showInHome 섹션의 제목 + 요약
 * - skills: 메인 스킬 중 앞에서부터 N개
 * - mainSkills: 메인 스킬 전체, 등록 순서 (홈 Main Skills)
 * - basicInfo: 프로필 기본 정보
 */
export const buildHomeData = ({ basicInfo, sections, skills }, skillCount = HOME_SKILL_COUNT) => {
  const mainSkills = getTopSkills(skills, Infinity)
  return {
    basicInfo,
    content: sections
      .filter((section) => section.showInHome)
      .map(({ id, title, content }) => ({ id, title, summary: summarize(content) })),
    skills: mainSkills.slice(0, skillCount),
    mainSkills,
  }
}

/** 새 스킬 id: 지금 있는 id 중 가장 큰 값 + 1 */
export const getNextSkillId = (skills) => Math.max(0, ...skills.map((skill) => skill.id)) + 1
