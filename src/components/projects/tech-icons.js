import {
  siCss,
  siFigma,
  siGithubpages,
  siJavascript,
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
  javascript: siJavascript,
  js: siJavascript,
  figma: siFigma,
};

/** 아이콘 원 배경: 기본은 흰색, 밝은 브랜드 색은 어두운 원 (공식 로고 표기 방식) */
const LIGHT_CIRCLE = '#FFFFFF';
const DARK_CIRCLE = '#1F2329';

/** 아이콘이 잘 보이는 최소 대비 (WCAG 비텍스트 기준 3:1) */
const MIN_ICON_CONTRAST = 3;

/**
 * hex 색의 상대 휘도 (WCAG 공식)
 * @param {string} hex - 'RRGGBB'
 * @returns {number}
 */
function getLuminance(hex) {
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * 기술 이름으로 아이콘과 표시 색을 찾습니다.
 * - color: 브랜드 원래 색
 * - background: 흰 원에서 대비가 3:1 미만인 밝은 색(React, Supabase 등)만 어두운 원
 * @param {string} name - 기술 이름 (예: "React")
 * @returns {{ path: string, color: string, background: string } | undefined}
 */
export function getTechIcon(name) {
  const icon = TECH_ICONS[name.trim().toLowerCase()];
  if (!icon) return undefined;

  const contrastOnWhite = 1.05 / (getLuminance(icon.hex) + 0.05);
  return {
    path: icon.path,
    color: `#${icon.hex}`,
    background: contrastOnWhite < MIN_ICON_CONTRAST ? DARK_CIRCLE : LIGHT_CIRCLE,
  };
}
