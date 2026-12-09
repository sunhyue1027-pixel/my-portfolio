import { useEffect, useRef, useState } from 'react';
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
 * - 흰 배경 + 베이비 핑크 큰 이메일, 바로 아래에 '메일 보내기' / '주소 복사' (같은 테두리 버튼)
 * - 스크롤해서 배너가 화면에 들어오면 이메일이 아래에서 위로 스르륵 올라옵니다 (스크롤 위치에 연동, --rise: 0 → 1)
 * - 색은 colors.css 의 --email-bg / --email-ink (다크모드 자동 대응)
 * - 이메일을 누르면 메일 앱이 열립니다. (mailto)
 */
/** '메일 보내기' · '주소 복사' 공통: 검정 테두리 버튼 (크기 변화 없이 배경만 살짝) */
const outlineButtonSx = {
  color: 'var(--email-text)',
  borderColor: 'var(--email-text)',
  '&:hover': { borderColor: 'var(--email-text)', bgcolor: 'rgba(0, 0, 0, 0.05)' },
};

function EmailBanner() {
  const [isCopied, setIsCopied] = useState(false);
  const sectionRef = useRef(null);

  // 스크롤 위치에 따라 --rise(0 → 1) 갱신: 배너 윗부분이 화면 맨 아래에 닿을 때 0, 화면 45% 지점까지 올라오면 1
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const viewport = window.innerHeight;
      const { top } = section.getBoundingClientRect();
      const rise = Math.min(Math.max((viewport - top) / (viewport * 0.55), 0), 1);
      section.style.setProperty('--rise', rise.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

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
      ref={sectionRef}
      component="section"
      aria-labelledby="email-banner-title"
      sx={{ '--rise': 1, bgcolor: 'var(--email-bg)', color: 'var(--email-text)', py: { xs: 12, md: 18 }, textAlign: 'center', overflow: 'hidden' }} // 위아래 여백 넉넉히
    >
      <Container
        maxWidth="lg"
        sx={{
          // 아래에서 120px 위로 올라오며 선명해짐
          transform: 'translateY(calc((1 - var(--rise)) * 120px))',
          opacity: 'calc(0.15 + var(--rise) * 0.85)',
          willChange: 'transform, opacity',
          '@media (prefers-reduced-motion: reduce)': { transform: 'none', opacity: 1 },
        }}
      >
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

        <Box sx={{ mt: { xs: 3, md: 4 }, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 1.5 }}>
          <Button
            component="a"
            href={`mailto:${CONTACT_EMAIL}`}
            variant="outlined"
            startIcon={<MailOutlineRoundedIcon />}
            sx={outlineButtonSx} // '주소 복사'와 같은 테두리 버튼
          >
            메일 보내기
          </Button>
          <Button
            variant="outlined"
            onClick={handleCopy}
            startIcon={isCopied ? <CheckRoundedIcon /> : <ContentCopyRoundedIcon />}
            sx={outlineButtonSx}
          >
            <span aria-live="polite">{isCopied ? '복사됐어요!' : '주소 복사'}</span>
          </Button>
        </Box>
      </Container>
    </Box>
  );
}

export default EmailBanner;
