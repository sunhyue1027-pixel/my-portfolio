import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';

import GuestbookCard from './guestbook-card';

/**
 * 방명록 목록 = 동그란 CD 격자 (로딩 / 에러 / 빈 상태 포함)
 * - CD 엔 판 색 · 번호만. 위 CD 플레이어에 올리면(끌어다 놓기 · 누르기) 옆 화면에 글 · 사진 · 소속 · 날짜가 나옴
 *
 * Props:
 * @param {object[]} entries - 방명록 글 목록 [Required]
 * @param {boolean} isLoading - 불러오는 중인지 [Optional, 기본값: false]
 * @param {string} errorText - 불러오기 에러 메시지 [Optional, 기본값: '']
 * @param {number | null} loadedId - 지금 플레이어에 올라간 글 id [Optional, 기본값: null]
 * @param {(entry: object, index: number, from: DOMRect | HTMLElement) => void} onLoad - 플레이어에 올리기 [Required]
 *
 * Example usage:
 * <GuestbookList entries={ entries } onLoad={ loadDisc } />
 */
function GuestbookList({ entries, isLoading = false, errorText = '', loadedId = null, onLoad }) {
  const messageSx = { py: 6, textAlign: 'center', fontSize: 15, color: 'var(--contact-text-sub)' };

  if (isLoading) {
    return (
      <Box sx={{ ...messageSx, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress size={28} sx={{ color: 'var(--contact-navy)' }} aria-label="방명록 불러오는 중" />
      </Box>
    );
  }

  if (errorText) return <Box role="alert" sx={messageSx}>{errorText}</Box>;

  // 글이 없으면 안내 문구 없이 아무것도 보여주지 않습니다
  if (entries.length === 0) return null;

  return (
    <Grid container spacing={{ xs: 3, md: 4 }}>
      {entries.map((entry, i) => (
        <Grid key={entry.id} size={{ xs: 6, sm: 4, md: 3 }}>
          <GuestbookCard entry={entry} index={i} isLoaded={entry.id === loadedId} onLoad={onLoad} />
        </Grid>
      ))}
    </Grid>
  );
}

export default GuestbookList;
