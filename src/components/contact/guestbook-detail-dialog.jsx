import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';

import { formatDate } from '../../utils/format-date';
import { TITLE_FONT } from './contact-styles';

/**
 * 방명록 포스트잇을 누르면 뜨는 정보 창
 * - 남긴 사람의 공개 정보(소속 · 남긴 날짜 · 첨부 사진) + 전체 글
 * - 이메일은 사이트 주인에게만 보이도록 방문자(anon)는 DB 에서 읽을 수 없게 막혀 있어 여기서 보여주지 않습니다. (주인은 Supabase 대시보드 guestbook 표에서 확인)
 *
 * Props:
 * @param {boolean} open - 창이 열려 있는지 [Required]
 * @param {object | null} entry - 보여줄 방명록 글 (닫히는 동안에도 내용이 남도록 부모가 마지막 값을 유지) [Required]
 * @param {() => void} onClose - 닫기 [Required]
 */
function GuestbookDetailDialog({ open, entry, onClose }) {
  const rows = entry
    ? [
        { label: '소속', value: entry.affiliation || '적지 않았어요' },
        { label: '남긴 날', value: formatDate(entry.created_at) },
      ]
    : [];

  return (
    <Dialog
      open={open && Boolean(entry)}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="guestbook-detail-title"
      slotProps={{ paper: { sx: { position: 'relative', bgcolor: '#F5EFC6', color: '#231815', borderRadius: '26px', px: { xs: 3, sm: 4 }, pt: { xs: 5, sm: 5.5 }, pb: { xs: 3.5, sm: 4 } } } }}
    >
      {entry && (
        <>
          <IconButton onClick={onClose} aria-label="방명록 창 닫기" sx={{ position: 'absolute', top: 12, right: 12, color: '#231815' }}>
            <CloseRoundedIcon />
          </IconButton>

          <Box id="guestbook-detail-title" sx={{ fontFamily: TITLE_FONT, fontSize: 11, fontWeight: 800, letterSpacing: '0.2em', color: '#5C4F49', mb: 1.5 }}>
            GUESTBOOK · {entry.nickname || '익명'}
          </Box>

          <Box component="p" sx={{ m: 0, fontSize: { xs: 16, sm: 17 }, fontWeight: 600, lineHeight: 1.7, whiteSpace: 'pre-line', overflowWrap: 'anywhere', wordBreak: 'keep-all' }}>
            {entry.message}
          </Box>

          {entry.photo_url && (
            <Box
              component="img"
              src={entry.photo_url}
              alt="방명록에 첨부한 사진"
              sx={{ display: 'block', width: '100%', mt: 2.5, aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: '16px', bgcolor: '#E8DECB' }}
            />
          )}

          <Box component="dl" sx={{ m: 0, mt: 3 }}>
            {rows.map((row) => (
              <Box key={row.label} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1.25, borderTop: '1px solid #C9B99C' }}>
                <Box component="dt" sx={{ fontSize: 13, fontWeight: 700, color: '#5C4F49', flexShrink: 0 }}>{row.label}</Box>
                <Box component="dd" sx={{ m: 0, fontSize: 15, fontWeight: 700, textAlign: 'right', overflowWrap: 'anywhere' }}>{row.value}</Box>
              </Box>
            ))}
            <Box sx={{ borderTop: '1px solid #C9B99C' }} />
          </Box>
        </>
      )}
    </Dialog>
  );
}

export default GuestbookDetailDialog;
