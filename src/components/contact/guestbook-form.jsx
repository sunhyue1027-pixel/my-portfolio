import { useState } from 'react';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';

import { GUESTBOOK_LIMITS, validateGuestbook, validatePhoto } from '../../utils/validate-guestbook';
import { BLUE_CD } from '../disc/disc-gradients';
import { TITLE_FONT } from './contact-styles';
import PhotoUploadField from './photo-upload-field';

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
 * @param {function} onSubmit - (values, photo) => Promise, 저장 실패 시 throw [Required]
 *
 * Example usage:
 * <GuestbookForm onSubmit={ addEntry } />
 */
function GuestbookForm({ onSubmit }) {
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

  const isPlaying = values.message.trim().length > 0 || isSubmitting;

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
        <Box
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
          }}
        >
          <Box
            sx={{
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              background: BLUE_CD,
              WebkitMask: DISC_HOLE_MASK,
              mask: DISC_HOLE_MASK,
              boxShadow: '0 6px 16px rgba(0,0,0,0.4)',
              animation: 'player-spin 4s linear infinite',
              animationPlayState: isPlaying ? 'running' : 'paused',
              animationDuration: isSubmitting ? '1.2s' : '4s',
              '@keyframes player-spin': { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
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
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', color: 'rgba(245,239,198,0.75)', fontFamily: TITLE_FONT }}>
            <Box component="span" aria-hidden="true" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: isPlaying ? '#F2B8BF' : 'rgba(245,239,198,0.25)', boxShadow: isPlaying ? '0 0 8px #F2B8BF' : 'none', transition: 'all 0.3s ease' }} />
            {isSubmitting ? 'SENDING' : isPlaying ? 'PLAYING' : 'READY'}
          </Box>
        </Box>
      </Box>

      {/* 오른쪽: 화면(LCD) 같은 밝은 판 위에 입력칸 */}
      <Box sx={{ bgcolor: 'var(--pastel-sky-light)', borderRadius: { xs: '20px', md: '24px' }, p: { xs: 2.5, md: 3 }, boxShadow: 'inset 0 2px 6px rgba(35,24,21,0.18)' }}>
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
              helperText={errors.affiliation || '예: OO대학교, 디자이너'}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              {...fieldProps('email', '이메일 (선택)', 254)}
              variant="standard"
              type="email"
              sx={underlineFieldSx}
              helperText={errors.email || '공개되지 않아요. 답장이 필요할 때만 사용해요.'}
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

        {/* 아래: 비공개 안내 + 재생(▶) 버튼 = 방명록 남기기 */}
        <Box sx={{ mt: 2.5, display: 'flex', flexDirection: { xs: 'column-reverse', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' }, justifyContent: 'space-between', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, fontSize: 13, color: 'var(--contact-text-on-sky)' }}>
            <LockOutlinedIcon sx={{ fontSize: 16 }} aria-hidden="true" />
            이메일은 비공개로 저장돼요.
          </Box>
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
      </Box>
    </Box>
  );
}

export default GuestbookForm;
