/**
 * CD 판 그라데이션 (About Me · Projects 공통)
 * - 진짜 CD 처럼 빛을 받아 결이 빙 도는 무지갯빛 (conic-gradient)
 * - Pinterest 팔레트에서 배경색(Transparent Yellow)을 뺀 4색: Sceptre Red → Cerulean Blue → Potting Soil → Java Brown
 */

/**
 * @param {string[]} tones - [밝은, 중간, 진한, 반짝이는] 색
 */
const cdGradient = ([light, mid, deep, glint]) =>
  `conic-gradient(from 25deg, ${mid}, ${light} 12%, ${deep} 24%, ${glint} 36%, ${mid} 48%, ${light} 60%, ${deep} 72%, ${glint} 86%, ${mid})`

export const RED_CD = cdGradient(['#7A2A30', '#5E1419', '#4D0E12', '#B8737A'])
export const BLUE_CD = cdGradient(['#EEF3F9', '#C9D7E7', '#A5BCD6', '#FFFFFF'])
export const SOIL_CD = cdGradient(['#6A4A42', '#573A32', '#4A2E27', '#A68A7E'])
export const BROWN_CD = cdGradient(['#3A2C28', '#2B1F1B', '#231815', '#8C7B6E'])

/** 위에서부터 한 장씩 차례로 쓰는 순서 (5번째부터는 다시 처음 색) */
export const DISC_GRADIENTS = [RED_CD, BLUE_CD, SOIL_CD, BROWN_CD]

/**
 * 네 색을 모두 섞은 CD (홈 맨 위 CD 플레이어)
 * - 아래층: 와인 빨강 → 장밋빛 → 하늘 → 연하늘 → 모카 → 갈색 → 진한 갈색 → 와인 빨강 으로 부드럽게 이어지는 색 바퀴
 * - 위층: 진짜 CD 처럼 두 군데서 반짝이는 흰 빛줄기 (마주 보는 자리)
 */
export const MIXED_CD = [
  'conic-gradient(from 30deg, rgba(255,255,255,0) 0deg, rgba(255,255,255,0.38) 18deg, rgba(255,255,255,0) 42deg, rgba(255,255,255,0) 180deg, rgba(255,255,255,0.3) 198deg, rgba(255,255,255,0) 222deg, rgba(255,255,255,0) 360deg)',
  'conic-gradient(from 0deg, #4D0E12 0%, #8E3B46 11%, #C98A93 19%, #A5BCD6 30%, #DCE5EF 37%, #A5BCD6 44%, #8A6A5C 54%, #4A2E27 64%, #2E201B 74%, #5E1419 86%, #4D0E12 100%)',
].join(', ')
