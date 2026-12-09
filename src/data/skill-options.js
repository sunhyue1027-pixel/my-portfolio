/**
 * 스킬 아이콘 (데이터에는 키 이름만 저장하고, 화면에서는 이모지로 보여줍니다)
 */
export const SKILL_ICONS = {
  'orange-diamond': '🔶',
  palette: '🎨',
  zap: '⚡',
  atom: '⚛️',
  target: '🎯',
  database: '🗄️',
  wrench: '🔧',
  rocket: '🚀',
  sparkles: '✨',
  laptop: '💻',
}

/**
 * 스킬 카테고리별 색상
 * - fill: 아이콘 원·프로그래스 바 채움색 (파스텔)
 * - 파스텔 위 글자는 다크모드에서도 Java Brown(#231815)를 써야 잘 읽힙니다.
 */
export const SKILL_CATEGORIES = {
  Frontend: { label: 'Frontend', fill: 'var(--pastel-sky)' },
  Framework: { label: 'Framework', fill: 'var(--pastel-pink)' },
  Design: { label: 'Design', fill: 'var(--pastel-yellow)' },
  Tools: { label: 'DB · 도구 & 기타', fill: 'var(--taupe)' },
}

export const SKILL_INK = '#231815' // Java Brown

/** 모르는 카테고리가 들어와도 화면이 깨지지 않도록 기본값을 돌려줍니다. */
export const getSkillCategory = (category) => SKILL_CATEGORIES[category] ?? SKILL_CATEGORIES.Tools

export const getSkillIcon = (icon) => SKILL_ICONS[icon] ?? SKILL_ICONS.sparkles
