import { useLayoutEffect, useRef, useState } from 'react';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';

import { formatDate } from '../../utils/format-date';
import { GUESTBOOK_LIMITS, validateGuestbook, validatePhoto } from '../../utils/validate-guestbook';
import { SILVER_CD } from '../disc/disc-gradients';
import { TITLE_FONT } from './contact-styles';
import { DECK_ID, discNumber, guestbookDiscBackground } from './guestbook-disc';
import PhotoUploadField from './photo-upload-field';

/**
 * 플레이어에 올라간 방명록 CD 의 정보 (플레이어 화면 = 오른쪽 밝은 판)
 * - 번호 · 남긴 말 전체 · 첨부 사진 · 소속 · 남긴 날. 이메일은 담당자만 볼 수 있어 보여주지 않음
 * - ⏏ 꺼내기: CD 를 목록으로 돌려보내고 다시 글쓰기 칸
 *
 * @param {object} entry - 방명록 글
 * @param {number} index - 목록 번호
 * @param {() => void} onEject - 꺼내기
 */
function NowPlaying({ entry, index, onEject }) {
  const rows = [
    { label: '소속', value: entry.affiliation || '적지 않았어요' },
    { label: '남긴 날', value: formatDate(entry.created_at) },
  ];
  return (
    <Box
      aria-live="polite"
      sx={{
        color: 'var(--contact-text)',
        animation: 'now-playing-in 0.4s ease both',
        '@keyframes now-playing-in': { from: { opacity: 0, transform: 'translate3d(0, 10px, 0)' }, to: { opacity: 1, transform: 'none' } },
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, fontFamily: TITLE_FONT, fontSize: 11, letterSpacing: '0.18em', color: 'var(--contact-text-on-sky)' }}>
        <span>NOW PLAYING · {discNumber(index).toUpperCase()}</span>
        <Button onClick={onEject} size="small" sx={{ minWidth: 0, px: 1.5, borderRadius: 999, color: 'var(--contact-navy)', fontSize: 12, letterSpacing: '0.08em' }}>
          ⏏ 꺼내기
        </Button>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: entry.photo_url ? { xs: '1fr', sm: '1fr 160px' } : '1fr', gap: 2.5, alignItems: 'start' }}>
        {/* 남긴 말 전체 (길면 이 안에서 스크롤) */}
        <Box component="p" data-scrollable sx={{ m: 0, maxHeight: 220, overflowY: 'auto', fontSize: { xs: 16, md: 17 }, lineHeight: 1.75, whiteSpace: 'pre-line', overflowWrap: 'anywhere', wordBreak: 'keep-all' }}>
          {entry.message}
        </Box>
        {entry.photo_url && (
          <Box component="img" src={entry.photo_url} alt="방명록에 첨부한 사진" sx={{ display: 'block', width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: '14px', bgcolor: '#E8DECB' }} />
        )}
      </Box>

      <Box component="dl" sx={{ m: 0, mt: 3 }}>
        {rows.map((row) => (
          <Box key={row.label} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1.25, borderTop: '1px solid var(--contact-border)' }}>
            <Box component="dt" sx={{ fontSize: 13, color: 'var(--contact-text-on-sky)', flexShrink: 0 }}>{row.label}</Box>
            <Box component="dd" sx={{ m: 0, fontSize: 15, textAlign: 'right', overflowWrap: 'anywhere' }}>{row.value}</Box>
          </Box>
        ))}
        <Box sx={{ borderTop: '1px solid var(--contact-border)' }} />
      </Box>
    </Box>
  );
}

/** CD 가운데 구멍 (판에서 동그랗게 뚫음) */
const DISC_HOLE_MASK = 'radial-gradient(circle, transparent 0 9%, #000 9.5%)';

const INITIAL_VALUES = { email: '', affiliation: '', message: '' };

/** 밑줄형 입력창 (참고 이미지 "Enter your name" 스타일) */
const underlineFieldSx = {
  '& .MuiInputBase-root': { color: 'var(--contact-text)', fontSize: 15 },
  '& .MuiInput-underline::before': { borderBottom: '1.5px solid var(--contact-border)' },
  '& .MuiInput-underline:hover:not(.Mui-disabled)::before': { borderBottom: '2px solid var(--contact-navy)' },
  '& .MuiInput-underline::after': { borderBottomColor: 'var(--contact-navy)' },
  '& .MuiInputLabel-root': { color: 'var(--contact-text-on-sky)', fontWeight: 600 },
  '& .MuiInputLabel-root.Mui-focused': { color: 'var(--contact-navy)' },
  '& .MuiFormHelperText-root': { color: 'var(--contact-text-on-sky)', mx: 0 },
  '& .MuiFormHelperText-root.Mui-error, & .MuiInputLabel-root.Mui-error': { color: 'error.main' },
};

/** 메모장 박스형 입력창 (참고 이미지 "Keep your notes here" 스타일) */
const noteFieldSx = {
  '& .MuiInputBase-root': {
    bgcolor: 'var(--contact-surface)',
    color: 'var(--contact-text)',
    borderRadius: 3,
    alignItems: 'flex-start',
  },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--contact-border)', borderWidth: 1.5 },
  '& .MuiInputBase-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--contact-navy)' },
  '& .MuiInputBase-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--contact-navy)' },
  '& .MuiFormHelperText-root': { color: 'var(--contact-text-on-sky)', mx: 0, textAlign: 'right' },
  '& .MuiFormHelperText-root.Mui-error': { color: 'error.main', textAlign: 'left' },
};

/**
 * 방명록 작성 폼 = CD 플레이어 모양
 * - 왼쪽: 투명 뚜껑 아래 CD + 스피커 구멍 + 표시등 (글을 쓰기 시작하면 CD 가 돌고 PLAYING, 보내는 중엔 빠르게)
 * - 오른쪽: 플레이어 화면(LCD) 같은 밝은 판 위에 입력칸, ▶ 재생 버튼 = 방명록 남기기
 * - 아이디/닉네임 입력칸은 없음 (익명으로 저장). 이메일은 DB에만 저장됩니다(비공개).
 *
 * Props:
 * - 아래 목록의 방명록 CD 를 CD 자리(DECK_ID)에 끌어다 놓거나 누르면 그 CD 가 돌고, 오른쪽 화면에 그 글의 정보(NowPlaying)가 나옴. ⏏ 꺼내기로 글쓰기 칸 복귀
 *
 * @param {function} onSubmit - (values, photo) => Promise, 저장 실패 시 throw [Required]
 * @param {{ entry: object, index: number } | null} loaded - 플레이어에 올라간 방명록 CD [Optional, 기본값: null]
 * @param {() => void} onEject - CD 꺼내기 [Optional]
 *
 * Example usage:
 * <GuestbookForm onSubmit={ addEntry } />
 */
function GuestbookForm({ onSubmit, loaded = null, onEject }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handlePhotoChange = (file) => {
    const photoError = file ? validatePhoto(file) : '';
    setErrors((prev) => ({ ...prev, photo: photoError }));
    setPhoto(photoError ? null : file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateGuestbook(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setStatus({ type: '', message: '' });
    try {
      await onSubmit(values, photo);
      setValues(INITIAL_VALUES);
      setPhoto(null);
      setStatus({ type: 'success', message: '방명록이 등록되었어요. 남겨 주셔서 감사합니다!' });
    } catch {
      setStatus({ type: 'error', message: '등록하지 못했어요. 잠시 후 다시 시도해 주세요.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  /** 공통 TextField 속성 */
  const fieldProps = (name, label, maxLength) => ({
    name,
    label,
    value: values[name],
    onChange: handleChange,
    error: Boolean(errors[name]),
    disabled: isSubmitting,
    fullWidth: true,
    slotProps: { htmlInput: { maxLength } },
  });

  // 플레이어 화면(오른쪽 판) 높이: 글쓰기 칸일 때 높이를 기억해 두고, CD 정보로 바뀌어도 같은 높이 유지 (화면이 덜컥 줄지 않게)
  const screenRef = useRef(null);
  const [screenHeight, setScreenHeight] = useState(0);
  useLayoutEffect(() => {
    if (loaded || !screenRef.current) return;
    const height = screenRef.current.offsetHeight;
    if (height !== screenHeight) setScreenHeight(height);
  });

  const isPlaying = Boolean(loaded) || values.message.trim().length > 0 || isSubmitting;
  const statusText = loaded ? `PLAYING ${discNumber(loaded.index)}` : isSubmitting ? 'SENDING' : isPlaying ? 'PLAYING' : 'READY';

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit}
      aria-label="방명록 남기기"
      sx={{
        // CD 플레이어 몸체: 진한 갈색 둥근 기계 + 위쪽 얇은 하이라이트
        position: 'relative',
        bgcolor: '#231815',
        borderRadius: { xs: '28px', md: '36px' },
        p: { xs: 2, sm: 3, md: 3.5 },
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 24px 50px rgba(0,0,0,0.35)',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '260px 1fr' },
        gap: { xs: 2.5, md: 3.5 },
        alignItems: 'center',
      }}
    >
      {/* 왼쪽: 투명 뚜껑 아래 CD (글을 쓰기 시작하면 돌아감) + 스피커 구멍 */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, alignItems: 'center', justifyContent: 'center', gap: { xs: 2.5, md: 2.5 } }}>
        {/* CD 자리 = 방명록 CD 를 끌어다 놓는 곳 (DECK_ID). 끌고 위에 오면 둘레가 빛남 */}
        <Box
          id={DECK_ID}
          aria-hidden="true"
          sx={{
            position: 'relative',
            flexShrink: 0,
            width: { xs: 132, sm: 160, md: 230 },
            aspectRatio: '1',
            borderRadius: '50%',
            p: { xs: '8px', md: '12px' },
            bgcolor: '#14100E',
            boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.08), inset 0 10px 24px rgba(0,0,0,0.6)',
            transition: 'box-shadow 0.2s ease',
            '&[data-drop-hover]': { boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.08), inset 0 10px 24px rgba(0,0,0,0.6), 0 0 0 4px #F5EFC6, 0 0 28px rgba(245, 239, 198, 0.6)' },
          }}
        >
          <Box
            key={loaded ? loaded.entry.id : 'empty'} // 새 CD 가 올라오면 내려앉는 움직임 다시
            sx={{
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              // 방명록 CD 가 올라오면 그 CD 색, 아니면 맨 위 Hero 와 같은 은빛 CD
              background: loaded ? guestbookDiscBackground(loaded.index) : SILVER_CD,
              WebkitMask: DISC_HOLE_MASK,
              mask: DISC_HOLE_MASK,
              boxShadow: '0 6px 16px rgba(0,0,0,0.4)',
              animation: `player-spin 4s linear infinite${loaded ? ', player-land 0.45s cubic-bezier(0.22, 1, 0.36, 1)' : ''}`,
              animationPlayState: isPlaying ? 'running' : 'paused',
              animationDuration: isSubmitting ? '1.2s' : loaded ? '4s, 0.45s' : '4s',
              '@keyframes player-spin': { from: { rotate: '0deg' }, to: { rotate: '360deg' } },
              '@keyframes player-land': { from: { scale: '1.06' }, to: { scale: '1' } },
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
            }}
          />
          {/* 가운데 축 */}
          <Box sx={{ position: 'absolute', left: '50%', top: '50%', width: '11%', aspectRatio: '1', transform: 'translate(-50%, -50%)', borderRadius: '50%', bgcolor: '#3A2C28', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.25)' }} />
        </Box>

        {/* 스피커 구멍 + 재생 표시등 */}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: 'center', gap: 1.5 }}>
          <Box
            aria-hidden="true"
            sx={{ width: { xs: 64, md: 120 }, height: { xs: 40, md: 28 }, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.22) 1.6px, transparent 2px)', backgroundSize: '9px 9px', borderRadius: 2 }}
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', color: 'rgba(255, 255, 255,0.75)', fontFamily: TITLE_FONT }}>
            <Box component="span" aria-hidden="true" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: isPlaying ? '#F2B8BF' : 'rgba(255, 255, 255,0.25)', boxShadow: isPlaying ? '0 0 8px #F2B8BF' : 'none', transition: 'all 0.3s ease' }} />
            {statusText}
          </Box>
        </Box>
      </Box>

      {/* 오른쪽: 화면(LCD) 같은 밝은 판 위에 입력칸 */}
      <Box ref={screenRef} sx={{ bgcolor: 'var(--pastel-sky-light)', borderRadius: { xs: '20px', md: '24px' }, p: { xs: 2.5, md: 3 }, boxShadow: 'inset 0 2px 6px rgba(35,24,21,0.18)', boxSizing: 'border-box', minHeight: loaded && screenHeight ? screenHeight : undefined }}>
        {/* 방명록 CD 가 올라와 있으면: 그 글의 정보 (꺼내면 다시 글쓰기 칸) */}
        {loaded ? (
          <NowPlaying entry={loaded.entry} index={loaded.index} onEject={onEject} />
        ) : (
        <>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 1.5, fontFamily: TITLE_FONT, fontSize: 11, fontWeight: 800, letterSpacing: '0.18em', color: 'var(--contact-text-on-sky)' }}>
          <span>TRACK 01 · GUESTBOOK</span>
          <span>{String(values.message.length).padStart(3, '0')} / {GUESTBOOK_LIMITS.message}</span>
        </Box>

        <Grid container columnSpacing={3} rowSpacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              {...fieldProps('affiliation', '소속 / 직업 (선택)', GUESTBOOK_LIMITS.affiliation)}
              variant="standard"
              sx={underlineFieldSx}
              helperText={errors.affiliation || ' '}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              {...fieldProps('email', '이메일 (선택)', 254)}
              variant="standard"
              type="email"
              sx={underlineFieldSx}
              helperText={errors.email || '담당자만 볼 수 있어요.'}
            />
          </Grid>
          <Grid size={12}>
            <TextField
              {...fieldProps('message', '', GUESTBOOK_LIMITS.message)}
              placeholder="남기실 말을 적어 주세요..."
              slotProps={{ htmlInput: { maxLength: GUESTBOOK_LIMITS.message, 'aria-label': '남기실 말' } }}
              required
              multiline
              minRows={3}
              sx={noteFieldSx}
              helperText={errors.message || ' '}
            />
          </Grid>
          <Grid size={12}>
            <PhotoUploadField file={photo} onChange={handlePhotoChange} errorText={errors.photo} isDisabled={isSubmitting} />
          </Grid>
        </Grid>

        {status.message && (
          <Alert severity={status.type} sx={{ mt: 2, borderRadius: 3 }}>
            {status.message}
          </Alert>
        )}

        {/* 아래: 재생(▶) 버튼 = 방명록 남기기 (오른쪽, 휴대폰은 꽉 차게). 이메일 안내는 이메일 칸 아래에만 */}
        <Box sx={{ mt: 2.5, display: 'flex', flexDirection: 'column', alignItems: { xs: 'stretch', sm: 'flex-end' } }}>
          <Button
            type="submit"
            disabled={isSubmitting}
            startIcon={
              isSubmitting ? (
                <CircularProgress size={18} sx={{ color: 'inherit' }} />
              ) : (
                <Box component="span" sx={{ width: 30, height: 30, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'var(--contact-on-navy)', color: 'var(--contact-navy)' }}>
                  <PlayArrowRoundedIcon sx={{ fontSize: 22 }} />
                </Box>
              )
            }
            sx={{
              pl: 1,
              pr: 3,
              borderRadius: 999,
              bgcolor: 'var(--contact-navy)',
              color: 'var(--contact-on-navy)',
              fontWeight: 800,
              '&:hover': { bgcolor: 'var(--contact-navy-hover)' },
              '&.Mui-disabled': { bgcolor: 'var(--contact-navy-soft)', color: 'var(--contact-text-sub)' },
            }}
          >
            방명록 남기기
          </Button>
        </Box>
        </>
        )}
      </Box>
    </Box>
  );
}

export default GuestbookForm;
