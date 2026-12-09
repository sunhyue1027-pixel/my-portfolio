/**
 * 편집 모드: 내 컴퓨터에서 개발 서버(npm run dev)로 볼 때만 true
 * - About Me 의 '정보 수정' · '수정' · '스킬 추가' · 사진 올리기 버튼은 편집 모드에서만 보입니다.
 * - 배포된 사이트(방문자 화면)에서는 수정해도 저장되지 않으므로 버튼을 숨깁니다.
 */
export const IS_EDIT_MODE = import.meta.env.DEV
