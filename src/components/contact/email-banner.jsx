import { useEffect, useState } from 'react';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';

import { CONTACT_EMAIL } from './contact-data';
import { TITLE_FONT } from './contact-styles';

/**
 * Contact 아래 큼직한 이메일 배너 (레고트 하단 '@legodt.official' 블록 스타일)
 * - 회색기 있는 화이트 배경 + 핑크색 큰 이메일, 아래에 '메일 보내기' / '주소 복사' 버튼
 * - 색은 colors.css 의 --email-bg / --email-ink (다크모드 자동 대응)
 * - 이메일을 누르면 메일 앱이 열립니다. (mailto)
 */
function EmailBanner() {
  const [isCopied, setIsCopied] = useState(false);

  // '복사됨' 표시는 2초 뒤 원래대로
  useEffect(() => {
    if (!isCopied) return undefined;
    const timer = setTimeout(() => setIsCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setIsCopied(true);
    } catch {
      window.location.href = `mailto:${CONTACT_EMAIL}`; // 복사가 막힌 브라우저는 메일 앱으로
    }
  };

  return (
    <Box
      component="section"
      aria-labelledby="email-banner-title"
      sx={{ bgcolor: 'var(--email-bg)', color: 'var(--color-text-primary)', py: { xs: 8, md: 12 }, textAlign: 'center' }}
    >
      <Container maxWidth="lg">
        <Box sx={{ fontSize: { xs: 13, md: 14 }, fontWeight: 700, letterSpacing: '0.2em', color: 'var(--color-text-secondary)', mb: 2 }}>
          LET&apos;S WORK TOGETHER
        </Box>

        <Box component="h2" id="email-banner-title" sx={{ m: 0 }}>
          <Box
            component="a"
            href={`mailto:${CONTACT_EMAIL}`}
            sx={{
              display: 'inline-block',
              fontFamily: TITLE_FONT,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.1,
              // 화면 폭에 맞춰 커지되, 모바일에서도 한 줄에 들어가도록
              fontSize: 'clamp(1.6rem, 7.2vw, 5.5rem)',
              color: 'var(--email-ink)',
              textDecoration: 'none',
              overflowWrap: 'anywhere',
              backgroundImage: 'linear-gradient(var(--email-ink-hover), var(--email-ink-hover))',
              backgroundSize: '0% 0.12em',
              backgroundPosition: '0 100%',
              backgroundRepeat: 'no-repeat',
              transition: 'background-size 0.35s ease, color 0.2s ease',
              '&:hover': { color: 'var(--email-ink-hover)', backgroundSize: '100% 0.12em' },
              '&:focus-visible': { outline: '3px solid var(--email-ink)', outlineOffset: 6, borderRadius: 1 },
              '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
            }}
          >
            {CONTACT_EMAIL}
          </Box>
        </Box>

        <Box component="p" sx={{ mt: 2.5, mb: 0, fontSize: { xs: 15, md: 17 }, color: 'var(--color-text-secondary)', wordBreak: 'keep-all' }}>
          채용 · 협업 제안이나 궁금한 점이 있다면 언제든 편하게 메일 주세요.
        </Box>

        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 1.5 }}>
          <Button
            component="a"
            href={`mailto:${CONTACT_EMAIL}`}
            variant="contained"
            startIcon={<MailOutlineRoundedIcon />}
            sx={{ bgcolor: 'var(--pastel-pink)', color: '#3B2414', '&:hover': { bgcolor: 'var(--contact-pink-strong)' } }}
          >
            메일 보내기
          </Button>
          <Button
            variant="outlined"
            onClick={handleCopy}
            startIcon={isCopied ? <CheckRoundedIcon /> : <ContentCopyRoundedIcon />}
            sx={{ color: 'var(--color-text-primary)', borderColor: 'var(--color-border-strong)', '&:hover': { borderColor: 'var(--color-text-primary)', bgcolor: 'rgba(59, 36, 20, 0.05)' } }}
          >
            <span aria-live="polite">{isCopied ? '복사됐어요!' : '주소 복사'}</span>
          </Button>
        </Box>
      </Container>
    </Box>
  );
}

export default EmailBanner;
