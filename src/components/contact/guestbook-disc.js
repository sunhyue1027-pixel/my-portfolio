/**
 * 방명록 CD 공통: 판 색 · 모양, 그리고 CD 를 턴테이블(플레이어)로 옮기는 움직임
 */

/** CD 판 색: 사이트 팔레트의 밝은 색들을 차례로 (화이트 · 연한 Cerulean · 라떼 · 베이지) */
const DISC_COLORS = ['#FFFFFF', '#DCE5EF', '#EFE3D8', '#E8DECB'];
/** 판마다 빛 반사 방향을 조금씩 다르게 */
const SHINE_ANGLES = [20, 110, 200, 290];

/** 플레이어 CD 자리 id (끌어다 놓는 곳) */
export const DECK_ID = 'guestbook-deck';

/**
 * 방명록 CD 판 배경 (빛 반사 + 가는 홈 + 가장자리 + 팔레트 색)
 * @param {number} index - 목록에서 몇 번째인지
 * @returns {string} CSS background
 */
export function guestbookDiscBackground(index) {
  const color = DISC_COLORS[index % DISC_COLORS.length];
  const shine = SHINE_ANGLES[index % SHINE_ANGLES.length];
  return [
    `conic-gradient(from ${shine}deg, rgba(255,255,255,0) 0deg, rgba(255,255,255,0.75) 26deg, rgba(255,255,255,0) 60deg, rgba(255,255,255,0) 180deg, rgba(255,255,255,0.55) 208deg, rgba(255,255,255,0) 240deg)`,
    'repeating-radial-gradient(circle, rgba(35,24,21,0) 0 3px, rgba(35,24,21,0.035) 3px 4px)',
    'radial-gradient(circle closest-side, rgba(0,0,0,0) 0 97%, rgba(35,24,21,0.12) 98% 100%)',
    color,
  ].join(', ');
}

/** 목록 번호 'No. 03' */
export const discNumber = (index) => `No. ${String(index + 1).padStart(2, '0')}`;

/**
 * 손에 든 CD (화면 위에 떠서 마우스를 따라다니는 동그라미)
 * @param {DOMRect} rect - 처음 자리
 * @param {number} index - 색 · 번호
 * @returns {HTMLDivElement}
 */
export function createFloatingDisc(rect, index) {
  const disc = document.createElement('div');
  Object.assign(disc.style, {
    position: 'fixed',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    borderRadius: '50%',
    background: guestbookDiscBackground(index),
    boxShadow: '0 22px 40px rgba(0, 0, 0, 0.45)',
    zIndex: '2000',
    pointerEvents: 'none',
    display: 'grid',
    placeItems: 'center',
    color: 'rgba(35, 24, 21, 0.6)',
    fontSize: '12px',
    letterSpacing: '0.24em',
    willChange: 'transform',
  });
  disc.textContent = discNumber(index);
  document.body.appendChild(disc);
  return disc;
}

/** 플레이어 CD 자리 (없으면 null) */
export const getDeck = () => document.getElementById(DECK_ID);

/** 화면 위 점(x, y)이 플레이어 CD 자리 위에 있는지 (조금 넉넉하게) */
export function isOverDeck(x, y) {
  const deck = getDeck();
  if (!deck) return false;
  const rect = deck.getBoundingClientRect();
  const margin = rect.width * 0.25;
  return x >= rect.left - margin && x <= rect.right + margin && y >= rect.top - margin && y <= rect.bottom + margin;
}

/**
 * 떠 있는 CD 를 목표 자리(rect)로 옮긴 뒤 지움
 * @param {HTMLElement} disc - createFloatingDisc 로 만든 CD
 * @param {DOMRect} target - 도착 자리
 * @param {() => void} [onDone] - 도착하면
 * @param {number} [duration] - 걸리는 시간(ms)
 */
export function flyDisc(disc, target, onDone, duration = 520) {
  const from = disc.getBoundingClientRect();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finish = () => {
    disc.remove();
    onDone?.();
  };
  if (reduced || typeof disc.animate !== 'function') {
    finish();
    return;
  }
  const dx = target.left + target.width / 2 - (from.left + from.width / 2);
  const dy = target.top + target.height / 2 - (from.top + from.height / 2);
  const scale = target.width / from.width;
  disc
    .animate(
      [
        { transform: 'none' }, // 끄는 동안엔 left · top 으로 움직이므로 지금 자리에서 출발
        { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(200deg)` },
      ],
      { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
    )
    .finished.then(finish, finish);
}
