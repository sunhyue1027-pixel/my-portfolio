import Box from '@mui/material/Box';

/** 포스트잇 색: 사이트 팔레트의 밝은 색들을 차례로 (크림 옐로 · 연한 Cerulean · 라떼 · 베이지) */
const NOTE_COLORS = ['#F5EFC6', '#DCE5EF', '#EFE3D8', '#E8DECB'];

/** 살짝 비뚤게 붙인 느낌 (고정된 기울기, 마우스를 올려도 크기 · 위치 변화 없음) */
const NOTE_TILTS = [-1.6, 1.2, -0.8, 1.8];

/**
 * 방명록 글 1개 = 둥근 포스트잇
 * - 글씨(남긴 말)만 보이고, 누르면 그 글의 정보 창이 열립니다. (onOpen)
 * - 긴 글은 여섯 줄까지만 보이고 나머지는 창에서
 *
 * Props:
 * @param {{ id: number, message: string }} entry - 방명록 글 [Required]
 * @param {number} index - 목록에서 몇 번째인지 (색 · 기울기 고르기) [Required]
 * @param {() => void} onOpen - 눌렀을 때 [Required]
 *
 * Example usage:
 * <GuestbookCard entry={ entry } index={ 0 } onOpen={ () => setSelected(entry) } />
 */
function GuestbookCard({ entry, index, onOpen }) {
  const color = NOTE_COLORS[index % NOTE_COLORS.length];
  const tilt = NOTE_TILTS[index % NOTE_TILTS.length];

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
        p: { xs: 2.5, md: 3 },
        border: 0,
        borderRadius: '22px',
        bgcolor: color,
        color: '#231815',
        textAlign: 'left',
        cursor: 'pointer',
        transform: `rotate(${tilt}deg)`,
        boxShadow: '0 10px 22px rgba(0, 0, 0, 0.28)',
        transition: 'box-shadow 0.25s ease',
        '&:hover': { boxShadow: '0 14px 30px rgba(0, 0, 0, 0.38)' },
        '&:focus-visible': { outline: '3px solid #F5EFC6', outlineOffset: 4 },
        // 위쪽 가운데 반투명 테이프
        '&::before': {
          content: '""',
          position: 'absolute',
          top: -10,
          left: '50%',
          width: 64,
          height: 20,
          transform: 'translateX(-50%) rotate(-3deg)',
          borderRadius: '6px',
          bgcolor: 'rgba(255, 255, 255, 0.55)',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12)',
        },
      }}
    >
      <Box
        component="span"
        sx={{
          display: '-webkit-box',
          WebkitLineClamp: 6,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          fontSize: { xs: 15, md: 16 },
          fontWeight: 600,
          lineHeight: 1.6,
          whiteSpace: 'pre-line',
          overflowWrap: 'anywhere',
          wordBreak: 'keep-all',
        }}
      >
        {entry.message}
      </Box>
    </Box>
  );
}

export default GuestbookCard;
