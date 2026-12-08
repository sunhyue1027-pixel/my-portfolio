/**
 * 홈 섹션 색 조합 (레고트 스타일: 섹션마다 색을 섞어 씁니다)
 * - section: 섹션 바깥 배경 / card: 카드 배경 / text·sub: 카드 안 글자색
 * - 섹션 순서대로 톤을 바꾸면 사이사이 물결 경계(WaveDivider)가 자동으로 이어집니다.
 */
export const SECTION_TONES = {
  // 회색 화이트 배경 + 아주 연한 하늘색 배너 (Hero: About Me 페이지 머리글과 같은 색)
  // 글씨는 테마 글자색 → 라이트는 브라운, 다크모드는 밝은 크림으로 자동 전환
  sky: {
    section: 'var(--color-bg-primary)',
    card: 'var(--pastel-sky-light)',
    text: 'var(--color-text-primary)',
    sub: 'var(--color-text-primary)',
  },
  // 핑크 배경 + 크림 카드
  pink: {
    section: 'var(--section-pink)',
    card: 'var(--projects-surface)',
    text: 'var(--color-text-primary)',
    sub: 'var(--color-text-secondary)',
  },
  // 버터 옐로 배경 + 크림 카드
  yellow: {
    section: 'var(--section-yellow)',
    card: 'var(--projects-surface)',
    text: 'var(--color-text-primary)',
    sub: 'var(--color-text-secondary)',
  },
  // 브라운 배경 + 크림 카드
  brown: {
    section: 'var(--section-brown)',
    card: 'var(--projects-surface)',
    text: 'var(--color-text-primary)',
    sub: 'var(--color-text-secondary)',
  },
  // 회색기 화이트 배경 + 네이비퍼플 카드 (Projects)
  navy: {
    section: 'var(--color-bg-primary)', // 전체 배경과 같은 회색기 화이트
    card: 'var(--navy-purple)',
    text: '#FFF9F2',
    sub: 'rgba(255, 249, 242, 0.85)',
  },
  // 회색기 화이트 배경 + 베이비 핑크 라운드 카드 (홈 About Me)
  // 카드가 핑크라서 제목은 흰 글씨 + 브라운 그림자(스티커 느낌)로 보이게 합니다
  pinkCard: {
    section: 'var(--color-bg-primary)',
    card: 'var(--pastel-pink)',
    title: '#FFFFFF',
    text: '#1C1F33',
    sub: '#3A3F55',
  },
  // 흰 배경 (Main Skills: 카드 없이 섹션 전체가 흰색)
  white: {
    section: 'var(--section-white)',
    card: 'var(--projects-surface)',
    text: 'var(--color-text-primary)',
    sub: 'var(--color-text-secondary)',
  },
  // 크림 배경 + 크림 카드
  cream: {
    section: 'var(--color-bg-primary)',
    card: 'var(--projects-surface)',
    text: 'var(--color-text-primary)',
    sub: 'var(--color-text-secondary)',
  },
}

export const getSectionTone = (tone) => SECTION_TONES[tone] ?? SECTION_TONES.cream
