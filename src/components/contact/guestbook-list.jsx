import { useState } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';

import GuestbookCard from './guestbook-card';
import GuestbookDetailDialog from './guestbook-detail-dialog';

/**
 * 방명록 목록 = 둥근 포스트잇 격자 (로딩 / 에러 / 빈 상태 포함)
 * - 포스트잇엔 글씨만, 누르면 정보 창(소속 · 날짜 · 사진 · 전체 글)
 *
 * Props:
 * @param {object[]} entries - 방명록 글 목록 [Required]
 * @param {boolean} isLoading - 불러오는 중인지 [Optional, 기본값: false]
 * @param {string} errorText - 불러오기 에러 메시지 [Optional, 기본값: '']
 *
 * Example usage:
 * <GuestbookList entries={ entries } isLoading={ isLoading } />
 */
function GuestbookList({ entries, isLoading = false, errorText = '' }) {
  // 정보 창: 닫히는 동안에도 내용이 남도록 마지막 글은 유지하고 열림 여부만 따로
  const [detail, setDetail] = useState({ isOpen: false, entry: null });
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
    <>
      <Grid container spacing={{ xs: 3, md: 4 }}>
        {entries.map((entry, i) => (
          <Grid key={entry.id} size={{ xs: 6, sm: 4, md: 3 }}>
            <GuestbookCard entry={entry} index={i} onOpen={() => setDetail({ isOpen: true, entry })} />
          </Grid>
        ))}
      </Grid>
      <GuestbookDetailDialog open={detail.isOpen} entry={detail.entry} onClose={() => setDetail((prev) => ({ ...prev, isOpen: false }))} />
    </>
  );
}

export default GuestbookList;
