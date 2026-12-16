import Box from '@mui/material/Box'

/**
 * 손으로 그린 듯한 두 바퀴 원 (참고 사이트에서 CD 에 마우스를 올리면 둘레에 그려지는 검은 선)
 * - 반지름을 조금씩 흔들어서 사람이 펜으로 두 번 돌려 그린 느낌을 냅니다. (한 번만 계산)
 */
const SCRIBBLE_PATH = (() => {
  const points = []
  const turns = 2.15 // 두 바퀴 조금 넘게
  const steps = 140
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2 * turns
    const wobble = 3.2 * Math.sin(t * 3 + 0.6) + 2.4 * Math.sin(t * 5 + 1.7) + (i / steps) * 5
    const rx = 92 + wobble
    const ry = 90 + wobble * 0.8
    points.push(`${(100 + rx * Math.cos(t - 0.9)).toFixed(1)},${(100 + ry * Math.sin(t - 0.9)).toFixed(1)}`)
  }
  return `M${points.join(' L')}`
})()

/** 둘레 손그림 선 색: 버건디 배경 위 크림 */
const SCRIBBLE_COLOR = '#F5EFC6'

/**
 * 마우스를 올렸을 때 둘레 선 효과 (참고 사이트): 선이 통째로 도는 게 아니라
 * 펜으로 CD 둘레를 따라 그려 나가고(그려짐), 이어서 같은 방향으로 지워지며(지워짐) 계속 빙글빙글 따라 도는 느낌
 * - pathLength 1 · 점선 길이 1: 어긋남 1 = 안 보임 → 0 = 다 그려짐 → -1 = 앞에서부터 지워짐
 */
const SCRIBBLE_TRACE_SX = {
  '@media (hover: hover)': {
    '&:hover path[data-scribble]': { animation: 'cd-scribble-trace 2.4s cubic-bezier(0.45, 0, 0.55, 1) infinite' },
  },
  '@keyframes cd-scribble-trace': {
    '0%': { strokeDashoffset: 1 },
    '55%': { strokeDashoffset: 0 },
    '100%': { strokeDashoffset: -1 },
  },
  '@media (prefers-reduced-motion: reduce)': { '&:hover path[data-scribble]': { animation: 'none' } },
}

/** CD 가운데 구멍 크기 (지름 대비 반지름 %) */
const HOLE = 8

/**
 * CD 모양 (참고: a24.raviklaassens.com 의 디스크)
 * - 둥근 판 위에 그림(image) 또는 색(background) + 글씨(children), 가운데 은색 고리와 뚫린 구멍, 은은한 무지갯빛 반사
 * - 비스듬히 기울어진 입체(perspective)로 보여줍니다.
 * - 둘레 손그림 선은 마우스를 올린 CD 에만 나타납니다. (마우스가 없는 휴대폰은 isHighlighted 인 가운데 CD 에 그려 둠)
 * - 마우스를 올리면 CD 는 그대로, 둘레 선이 펜으로 그려졌다 지워지며 CD 둘레를 계속 따라 돕니다. (참고 사이트)
 *
 * @param {string} [background] - 판 배경 (CSS 색 · 그라데이션)
 * @param {string} [image] - 판 전체를 덮는 그림 주소
 * @param {string} [imageAlt] - 그림 대체 텍스트
 * @param {boolean} [isHighlighted] - 둘레 선 표시
 * @param {string} [scribbleColor] - 둘레 선 색 [기본값: 크림 (버건디 배경)]
 * @param {import('react').ReactNode} [children] - 판 위 글씨 (제목 등)
 * @param {boolean} [isClear] - 그림이 잘 보이는 CD: 가운데 구멍 · 은색 고리 · 반사 무늬 없이, 기울기도 약하게 (프로젝트 화면용)
 */
function CdDisc({ background = '#F4F6FA', image, imageAlt = '', isHighlighted = false, scribbleColor = SCRIBBLE_COLOR, isClear = false, children }) {
  // 판 가운데 구멍 (isClear 면 구멍 없음)
  const holeMask = isClear ? 'none' : `radial-gradient(circle at center, transparent 0 ${HOLE}%, #000 ${HOLE + 0.3}%)`

  return (
    // 비스듬히 기울인 입체 (참고 사이트처럼 타원으로 보이게). 그림이 잘 보여야 하는 CD 는 살짝만 기울임
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        aspectRatio: '1',
        transform: isClear ? 'perspective(1100px) rotateX(10deg) rotateY(-6deg) rotateZ(-3deg)' : 'perspective(1100px) rotateX(24deg) rotateY(-14deg) rotateZ(-6deg)',
        transformStyle: 'preserve-3d',
        // 마우스를 올리면 둘레 선만 돎 (마우스가 있는 화면만)
        ...SCRIBBLE_TRACE_SX,
      }}
    >
      {/* 판: 그림 · 글씨 · 반사. 가운데는 mask 로 뚫어서 뒤 배경이 보임 */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          overflow: 'hidden',
          boxShadow: '0 34px 60px rgba(28, 31, 51, 0.28)',
          WebkitMask: holeMask,
          mask: holeMask,
        }}
      >
        {/* 판: 색 · 그림 · 글씨 (CD 는 돌지 않음 — 마우스를 올리면 둘레 선만 돎) */}
        <Box sx={{ position: 'absolute', inset: 0, borderRadius: '50%', background }}>
        {image && isClear && (
          <>
            {/* 그림이 잘 보이는 CD: 색 판(background) 위 가는 CD 홈(동심원) + 은은한 빛 반사 */}
            <Box
              aria-hidden="true"
              sx={{
                position: 'absolute',
                inset: 0,
                background: [
                  'repeating-radial-gradient(circle, rgba(255, 255, 255, 0) 0 4px, rgba(255, 255, 255, 0.07) 4px 5px)',
                  'conic-gradient(from 40deg, rgba(255,255,255,0) 0deg, rgba(255,255,255,0.22) 45deg, rgba(255,255,255,0) 95deg, rgba(255,255,255,0) 200deg, rgba(255,255,255,0.16) 250deg, rgba(255,255,255,0) 300deg)',
                ].join(', '),
              }}
            />
            {/* 가운데 동그란 라벨 = 프로젝트 화면 미리보기 (CD 라벨처럼 흰 테두리) */}
            <Box
              component="img"
              src={image}
              alt={imageAlt}
              decoding="async"
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '76%',
                height: '76%',
                transform: 'translate(-50%, -50%)',
                borderRadius: '50%',
                objectFit: 'cover',
                objectPosition: 'top center',
                bgcolor: '#FFFFFF',
                border: '4px solid rgba(255, 255, 255, 0.92)',
                boxShadow: '0 0 0 1px rgba(35, 24, 21, 0.12), 0 8px 22px rgba(35, 24, 21, 0.25)',
              }}
            />
          </>
        )}
        {image && !isClear && (
          <Box component="img" src={image} alt={imageAlt} decoding="async" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
        )}
        {children}
        </Box>
        {/* 은은한 무지갯빛 반사 + 가는 홈(트랙). 그림이 잘 보여야 하는 CD 는 생략 */}
        {!isClear && <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            background: [
              'repeating-radial-gradient(circle, rgba(255,255,255,0) 0 3px, rgba(255,255,255,0.05) 3px 4px)',
              'conic-gradient(from 30deg, rgba(255,255,255,0) 0deg, rgba(255,255,255,0.28) 40deg, rgba(255,255,255,0) 80deg, rgba(255,214,224,0.2) 150deg, rgba(255,255,255,0) 200deg, rgba(215,236,251,0.25) 260deg, rgba(255,255,255,0) 320deg)',
            ].join(', '),
            pointerEvents: 'none',
          }}
        />}
        {/* 바깥 테두리: 얇고 살짝 투명한 흰 림 */}
        <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: 'inset 0 0 0 1.5px rgba(255, 255, 255, 0.35), inset 0 0 0 2.5px rgba(28, 31, 51, 0.08)', pointerEvents: 'none' }} />
      </Box>

      {/* 가운데 은색 고리 (구멍 둘레). 구멍 없는 CD 는 생략 */}
      {!isClear && <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: `${HOLE * 3.2}%`,
          height: `${HOLE * 3.2}%`,
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          background: `radial-gradient(circle closest-side, transparent 0 ${(HOLE / (HOLE * 1.6)) * 100}%, rgba(236, 239, 245, 0.96) ${(HOLE / (HOLE * 1.6)) * 100 + 1}% 86%, rgba(190, 196, 208, 0.96) 87% 100%)`,
          pointerEvents: 'none',
        }}
      />}

      {/* 마우스를 올리면: 손으로 그린 듯한 둘레 선이 그려짐 */}
      <Box
        component="svg"
        aria-hidden="true"
        viewBox="0 0 200 200"
        sx={{ position: 'absolute', inset: '-9%', width: '118%', height: '118%', overflow: 'visible', pointerEvents: 'none' }}
      >
        <Box
          component="path"
          data-scribble
          d={SCRIBBLE_PATH}
          pathLength="1"
          sx={{
            fill: 'none',
            stroke: scribbleColor,
            strokeWidth: 0.55, // 가는 선 (참고 사이트)
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            strokeDasharray: 1,
            // 평소엔 안 보이고, 마우스를 올린 CD 에만 펜으로 그려지며 따라 돎 (SCRIBBLE_TRACE_SX)
            // 마우스가 없는 휴대폰 · 태블릿은 올릴 수 없어서 가운데 CD 에 선을 그려 둠
            strokeDashoffset: 1,
            '@media (hover: none)': { strokeDashoffset: isHighlighted ? 0 : 1 },
            transition: 'stroke-dashoffset 0.7s cubic-bezier(0.45, 0, 0.2, 1)',
            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
          }}
        />
      </Box>
    </Box>
  )
}

export default CdDisc
