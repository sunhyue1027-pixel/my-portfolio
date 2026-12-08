/**
 * Contact 섹션 공통 스타일 (참고: Loop 습관 앱 UI)
 * - 크림 배경 위에 네이비 테두리 + 아래쪽만 살짝 두꺼운 그림자 선
 */

/** 영문 타이틀 폰트 (index.html 에서 Google Fonts 로 불러옴, 레고트 스타일의 둥근 산세리프) */
export const TITLE_FONT = '"Outfit", "SUIT Variable", "Pretendard", sans-serif';

/** 네이비 테두리 카드 */
export const outlinedCardSx = {
  bgcolor: 'var(--contact-surface)',
  border: '1.5px solid var(--contact-border)',
  borderRadius: 4,
  boxShadow: '0 3px 0 var(--contact-border)',
};
