import Box from '@mui/material/Box';

/** CD 판 색: 사이트 팔레트의 밝은 색들을 차례로 (화이트 · 연한 Cerulean · 라떼 · 베이지) */
const DISC_COLORS = ['#FFFFFF', '#DCE5EF', '#EFE3D8', '#E8DECB'];

/** 판마다 빛 반사 방향을 조금씩 다르게 (고정, 마우스를 올려도 크기 · 위치 변화 없음) */
const SHINE_ANGLES = [20, 110, 200, 290];

/** CD 가운데 구멍 (뒤 배경이 비쳐 보임) */
const HOLE_MASK = 'radial-gradient(circle, transparent 0 5.5%, #000 5.8%)';

/**
 * 방명록 글 1개 = 동그란 CD
 * - 팔레트 색 판 + 가는 홈 + 빛 반사 + 가운데 구멍과 은색 고리
 * - 남긴 말은 구멍 위쪽에 (최대 두 줄), 아래쪽엔 작은 번호. 누르면 그 글의 정보 창이 열립니다. (onOpen)
 *
 * Props:
 * @param {{ id: number, message: string }} entry - 방명록 글 [Required]
 * @param {number} index - 목록에서 몇 번째인지 (색 · 번호) [Required]
 * @param {() => void} onOpen - 눌렀을 때 [Required]
 *
 * Example usage:
 * <GuestbookCard entry={ entry } index={ 0 } onOpen={ () => setSelected(entry) } />
 */
function GuestbookCard({ entry, index, onOpen }) {
  const color = DISC_COLORS[index % DISC_COLORS.length];
  const shine = SHINE_ANGLES[index % SHINE_ANGLES.length];

  return (
    <Box
      component="button"
      type="button"
      onClick={onOpen}
      aria-label={`방명록 자세히 보기: ${entry.message.slice(0, 30)}`}
      sx={{
        position: 'relative',
        display: 'block',
        width: '100%',
        aspectRatio: '1',
        p: 0,
        border: 0,
        borderRadius: '50%',
        background: 'none',
        color: '#231815',
        cursor: 'pointer',
        filter: 'drop-shadow(0 10px 16px rgba(0, 0, 0, 0.3))',
        transition: 'filter 0.25s ease',
        '&:hover': { filter: 'drop-shadow(0 14px 22px rgba(0, 0, 0, 0.42))' },
        '&:focus-visible': { outline: '3px solid #FFFFFF', outlineOffset: 4 },
      }}
    >
      {/* 판: 색 + 가는 홈 + 빛 반사 (가운데 구멍은 뚫림) */}
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          background: [
            `conic-gradient(from ${shine}deg, rgba(255,255,255,0) 0deg, rgba(255,255,255,0.75) 26deg, rgba(255,255,255,0) 60deg, rgba(255,255,255,0) 180deg, rgba(255,255,255,0.55) 208deg, rgba(255,255,255,0) 240deg)`,
            'repeating-radial-gradient(circle, rgba(35,24,21,0) 0 3px, rgba(35,24,21,0.035) 3px 4px)',
            `radial-gradient(circle closest-side, rgba(0,0,0,0) 0 97%, rgba(35,24,21,0.12) 98% 100%)`,
            color,
          ].join(', '),
          WebkitMask: HOLE_MASK,
          mask: HOLE_MASK,
        }}
      />
      {/* 가운데 은색 고리 */}
      <Box aria-hidden="true" sx={{ position: 'absolute', left: '50%', top: '50%', width: '22%', aspectRatio: '1', transform: 'translate(-50%, -50%)', borderRadius: '50%', background: 'radial-gradient(circle closest-side, transparent 0 50%, rgba(236, 239, 245, 0.95) 52% 84%, rgba(180, 186, 198, 0.95) 86% 100%)' }} />

      {/* 남긴 말: 구멍 위쪽, 가운데 정렬 */}
      <Box
        component="span"
        sx={{
          position: 'absolute',
          left: '17%',
          right: '17%',
          bottom: '60%',
          display: '-webkit-box',
          WebkitLineClamp: 2, // 동그란 판 위쪽이 좁아서 두 줄까지 (전체 글은 정보 창에서)
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textAlign: 'center',
          fontSize: { xs: 13, sm: 14, md: 15 },
          lineHeight: 1.5,
          whiteSpace: 'pre-line',
          overflowWrap: 'anywhere',
          wordBreak: 'keep-all',
        }}
      >
        {entry.message}
      </Box>
      {/* 아래쪽: 작은 번호 (CD 인쇄 글씨처럼) */}
      <Box component="span" aria-hidden="true" sx={{ position: 'absolute', left: 0, right: 0, top: '66%', textAlign: 'center', fontSize: { xs: 10, md: 11 }, letterSpacing: '0.24em', opacity: 0.55 }}>
        No. {String(index + 1).padStart(2, '0')}
      </Box>
    </Box>
  );
}

export default GuestbookCard;
