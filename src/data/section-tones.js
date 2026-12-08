/**
 * 홈 섹션 색 조합 (레고트 스타일: 섹션마다 색을 섞어 씁니다)
 * - section: 섹션 바깥 배경 / card: 카드 배경 / text·sub: 카드 안 글자색
 * - 섹션 순서대로 톤을 바꾸면 사이사이 물결 경계(WaveDivider)가 자동으로 이어집니다.
 */
export const SECTION_TONES = {
  // 크림 배경 + 하늘색 배너 (Hero)
  sky: {
    section: 'var(--color-bg-primary)',
    card: 'var(--pastel-sky)',
    text: '#3B2414',
    sub: '#3B2414',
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
    text: '#3B2414',
    sub: '#5E3F30',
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
