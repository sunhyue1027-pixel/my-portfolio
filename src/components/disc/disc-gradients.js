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
 * Sceptre Red → Cerulean Blue → Potting Soil → Java Brown 이 빛 반사(밝은 색)와 함께 빙 돌며 이어짐
 */
export const MIXED_CD = `conic-gradient(from 20deg, #4D0E12, #B8737A 9%, #C9D7E7 18%, #A5BCD6 26%, #EEF3F9 32%, #6A4A42 42%, #4A2E27 50%, #A68A7E 57%, #231815 66%, #8C7B6E 73%, #5E1419 82%, #A5BCD6 91%, #4D0E12)`
