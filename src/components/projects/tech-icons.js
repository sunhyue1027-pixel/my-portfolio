import {
  siCss,
  siGithubpages,
  siHtml5,
  siMui,
  siPostgresql,
  siReact,
  siSupabase,
  siUnsplash,
  siVite,
} from 'simple-icons';

/**
 * 기술 이름(소문자) → simple-icons 아이콘
 * - 필요한 아이콘만 import 해서 번들 크기를 작게 유지합니다.
 * - 새 기술을 DB에 넣었는데 아이콘이 없으면 글자 뱃지로 표시됩니다. 여기에 한 줄 추가하면 아이콘이 생겨요.
 */
const TECH_ICONS = {
  react: siReact,
  supabase: siSupabase,
  postgresql: siPostgresql,
  mui: siMui,
  css3: siCss,
  css: siCss,
  html5: siHtml5,
  html: siHtml5,
  vite: siVite,
  'unsplash api': siUnsplash,
  unsplash: siUnsplash,
  'github pages': siGithubpages,
};

/**
 * 기술 이름으로 아이콘을 찾습니다.
 * @param {string} name - 기술 이름 (예: "React")
 * @returns {{ path: string, title: string } | undefined}
 */
export function getTechIcon(name) {
  return TECH_ICONS[name.trim().toLowerCase()];
}
