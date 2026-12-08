/**
 * 카테고리 메뉴용 아이콘 (직접 그린 SVG, 64×64)
 * - 깔끔한 플랫 스타일: 브라운 외곽선 + 파스텔 채움 (얼굴·장식 없이 단정하게)
 * - 장식용이라 aria-hidden (메뉴 글자가 이름 역할을 합니다)
 */

const INK = '#3B2414'
const CREAM = '#FFF4EC'
const PINK = '#FFC4CC'
const PINK_DEEP = '#FF9FAE'
const YELLOW = '#FFE38F'
const LEAF = '#B8E2B0'

const strokeProps = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round', strokeLinecap: 'round' }
const svgProps = { viewBox: '0 0 64 64', 'aria-hidden': true, focusable: 'false' }

/** About Me: 사람(머리 + 어깨) */
export function PersonIcon() {
  return (
    <svg {...svgProps}>
      <circle cx="32" cy="23" r="11" fill={CREAM} {...strokeProps} />
      <path d="M13 54 C13 42 21 36 32 36 C43 36 51 42 51 54 Z" fill={CREAM} {...strokeProps} />
    </svg>
  )
}

/** Skill Tree: 화분 속 새싹 */
export function SproutIcon() {
  return (
    <svg {...svgProps}>
      <path d="M32 32 V19" fill="none" {...strokeProps} />
      <path d="M32 24 C24 24 19 18 20.5 12 C27.5 12 32 17 32 24 Z" fill={LEAF} {...strokeProps} />
      <path d="M32 21 C39 21 44 15.5 42.5 10 C36 10 32 14.5 32 21 Z" fill={LEAF} {...strokeProps} />
      <path d="M18 38 H46 L43 53 A3 3 0 0 1 40 55.5 H24 A3 3 0 0 1 21 53 Z" fill={PINK} {...strokeProps} />
      <rect x="15" y="32" width="34" height="7" rx="3" fill={PINK} {...strokeProps} />
    </svg>
  )
}

/** Projects: 별 */
export function StarIcon() {
  return (
    <svg {...svgProps}>
      <path
        d="M32 9 L38.6 23.4 L54 25.2 L42.6 35.8 L45.8 51.4 L32 43.6 L18.2 51.4 L21.4 35.8 L10 25.2 L25.4 23.4 Z"
        fill={YELLOW}
        {...strokeProps}
      />
    </svg>
  )
}

/** Guestbook: 하트 실링이 붙은 편지 */
export function LetterIcon() {
  return (
    <svg {...svgProps}>
      <rect x="10" y="17" width="44" height="32" rx="5" fill="#FFFFFF" {...strokeProps} />
      <path d="M12 20 L32 35 L52 20" fill="none" {...strokeProps} />
      <path d="M32 41 C28.6 38.2 25.6 36 27.2 33.2 C28.4 31.3 31 31.8 32 33.6 C33 31.8 35.6 31.3 36.8 33.2 C38.4 36 35.4 38.2 32 41 Z" fill={PINK_DEEP} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}
