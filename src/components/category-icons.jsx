/**
 * 카테고리 메뉴용 귀여운 일러스트 아이콘 (직접 그린 SVG, 64×64)
 * - 브라운 외곽선 + 파스텔 채움 + 작은 얼굴(눈·볼터치·입)
 * - 장식용이라 aria-hidden (메뉴 글자가 이름 역할을 합니다)
 */

const INK = '#3B2414'
const CREAM = '#FFF4EC'
const PINK = '#FFC4CC'
const PINK_DEEP = '#FF9FAE'
const YELLOW = '#FFE38F'
const LEAF = '#B8E2B0'

const strokeProps = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round', strokeLinecap: 'round' }

/** 공통 얼굴: 눈 2개 + 볼터치 + 웃는 입 */
function Face({ cx, cy, gap = 7, blush = true }) {
  return (
    <g>
      <circle cx={cx - gap} cy={cy} r="2.3" fill={INK} />
      <circle cx={cx + gap} cy={cy} r="2.3" fill={INK} />
      <circle cx={cx - gap + 0.8} cy={cy - 0.8} r="0.7" fill="#FFFFFF" />
      <circle cx={cx + gap + 0.8} cy={cy - 0.8} r="0.7" fill="#FFFFFF" />
      {blush && (
        <>
          <ellipse cx={cx - gap - 3.5} cy={cy + 4.5} rx="3.2" ry="2" fill={PINK_DEEP} opacity="0.75" />
          <ellipse cx={cx + gap + 3.5} cy={cy + 4.5} rx="3.2" ry="2" fill={PINK_DEEP} opacity="0.75" />
        </>
      )}
      <path d={`M${cx - 3} ${cy + 4} q1.5 2.2 3 0 q1.5 2.2 3 0`} fill="none" {...strokeProps} strokeWidth="2" />
    </g>
  )
}

const svgProps = { viewBox: '0 0 64 64', 'aria-hidden': true, focusable: 'false' }

/** About Me: 곰돌이 얼굴 */
export function BearIcon() {
  return (
    <svg {...svgProps}>
      <circle cx="17" cy="19" r="8.5" fill={CREAM} {...strokeProps} />
      <circle cx="17" cy="19" r="4" fill={PINK} />
      <circle cx="47" cy="19" r="8.5" fill={CREAM} {...strokeProps} />
      <circle cx="47" cy="19" r="4" fill={PINK} />
      <ellipse cx="32" cy="36" rx="21" ry="18.5" fill={CREAM} {...strokeProps} />
      <Face cx={32} cy={34} gap={7.5} />
    </svg>
  )
}

/** Skill Tree: 화분 속 새싹 */
export function SproutIcon() {
  return (
    <svg {...svgProps}>
      <path d="M32 31 V19" fill="none" {...strokeProps} />
      <path d="M32 23 C23 23 18 16 20 10 C28 10 32 16 32 23 Z" fill={LEAF} {...strokeProps} />
      <path d="M32 20 C40 20 45 14 43 8 C36 8 32 13 32 20 Z" fill={LEAF} {...strokeProps} />
      <path d="M17 36 H47 L44 53 A3 3 0 0 1 41 55.5 H23 A3 3 0 0 1 20 53 Z" fill={PINK} {...strokeProps} />
      <rect x="14" y="30" width="36" height="7" rx="3.5" fill={PINK} {...strokeProps} />
      <Face cx={32} cy={44} gap={6} />
    </svg>
  )
}

/** Projects: 웃는 별 + 반짝이 */
export function StarIcon() {
  return (
    <svg {...svgProps}>
      <path
        d="M32 8 L38.6 22.4 L54 24.2 L42.6 34.8 L45.8 50.4 L32 42.6 L18.2 50.4 L21.4 34.8 L10 24.2 L25.4 22.4 Z"
        fill={YELLOW}
        {...strokeProps}
      />
      <Face cx={32} cy={30} gap={5.5} />
      <path d="M53 6 l1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4 3.6 -1.4 z" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

/** Guestbook: 하트 실링이 붙은 편지 */
export function LetterIcon() {
  return (
    <svg {...svgProps}>
      <rect x="10" y="17" width="44" height="33" rx="6" fill="#FFFFFF" {...strokeProps} />
      <path d="M12 20 L32 34 L52 20" fill="none" {...strokeProps} />
      <path d="M32 38.5 C29 36 26 34 27.5 31.5 C28.6 29.8 31 30.3 32 32 C33 30.3 35.4 29.8 36.5 31.5 C38 34 35 36 32 38.5 Z" fill={PINK_DEEP} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <Face cx={32} cy={43.5} gap={9} blush={false} />
      <path d="M52 14 C49.6 12 47 10.4 48.2 8.2 C49.1 6.6 51.1 7 52 8.6 C52.9 7 54.9 6.6 55.8 8.2 C57 10.4 54.4 12 52 14 Z" fill={PINK} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}
