import { useEffect, useRef, useState } from 'react';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';

import { CONTACT_EMAIL } from './contact-data';
import { TITLE_FONT } from './contact-styles';

/** 한 묶음에 이메일을 몇 번 반복할지 (화면보다 길어야 끊김 없이 흐름) */
const COPIES_PER_GROUP = 3;
/** 가만히 있어도 흐르는 속도 (px/초) */
const BASE_SPEED = 60;
/** 스크롤 1px 당 이메일이 옆으로 움직이는 거리 (px) */
const SCROLL_FACTOR = 0.8;

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * 레고트 하단 마키처럼 화면 끝에서 끝까지 가로로 흐르는 큰 이메일
 * - 가만히 있어도 천천히 왼쪽으로 흐르고, 아래로 스크롤하면 그만큼 더 빨리 따라 움직입니다 (위로 올리면 반대로)
 * - 같은 묶음 2개를 이어 붙이고, 한 묶음 너비만큼 움직이면 처음으로 돌아가서 끊김이 없습니다
 * - 화면에 보일 때만 움직여서 성능 부담이 없고, '동작 줄이기' 설정이면 멈춰 있습니다
 */
function EmailMarquee() {
  const wrapRef = useRef(null);
  const trackRef = useRef(null);
  const groupRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    const group = groupRef.current;
    if (!wrap || !track || !group || prefersReducedMotion()) return undefined;

    let frame = 0;
    let isVisible = false;
    let distance = 0; // 지금까지 흐른 거리 (px)
    let lastTime = 0;
    let lastScroll = window.scrollY;

    const tick = (time) => {
      const delta = lastTime ? Math.min(time - lastTime, 100) : 0; // 탭을 오래 떠났다 와도 튀지 않게
      lastTime = time;
      const scrollY = window.scrollY;
      distance += (delta / 1000) * BASE_SPEED + (scrollY - lastScroll) * SCROLL_FACTOR;
      lastScroll = scrollY;

      const width = group.offsetWidth || 1;
      const x = ((distance % width) + width) % width; // 0 ~ 한 묶음 너비 사이에서 반복
      track.style.transform = `translate3d(${-x}px, 0, 0)`;
      frame = isVisible ? requestAnimationFrame(tick) : 0;
    };

    // 화면에 들어올 때만 애니메이션 실행
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible && !frame) {
        lastTime = 0;
        lastScroll = window.scrollY;
        frame = requestAnimationFrame(tick);
      }
    });
    observer.observe(wrap);

    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const renderGroup = (ref, isCopy) => (
    <Box ref={ref} aria-hidden={isCopy || undefined} sx={{ display: 'flex', flexShrink: 0 }}>
      {Array.from({ length: COPIES_PER_GROUP }, (_, i) => (
        <Box key={i} component="span" aria-hidden={i > 0 || undefined} sx={{ display: 'inline-flex', alignItems: 'center' }}>
          {CONTACT_EMAIL}
          <Box component="span" sx={{ mx: '0.45em', fontSize: '0.5em', color: 'var(--email-ink-hover)' }}>✦</Box>
        </Box>
      ))}
    </Box>
  );

  return (
    <Box
      ref={wrapRef}
      component="a"
      href={`mailto:${CONTACT_EMAIL}`}
      aria-label={`${CONTACT_EMAIL} 로 메일 보내기`}
      sx={{
        display: 'block',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        py: 1,
        fontFamily: TITLE_FONT,
        fontWeight: 800,
        letterSpacing: '-0.03em',
        lineHeight: 1.1,
        fontSize: 'clamp(3rem, 9vw, 7.5rem)',
        color: 'var(--email-ink)',
        textDecoration: 'none',
        transition: 'color 0.2s ease',
        '&:hover': { color: 'var(--email-ink-hover)' },
        '&:focus-visible': { outline: '3px solid var(--email-ink)', outlineOffset: -3 },
      }}
    >
      <Box ref={trackRef} sx={{ display: 'flex', width: 'max-content', willChange: 'transform' }}>
        {renderGroup(groupRef, false)}
        {renderGroup(null, true)}
      </Box>
    </Box>
  );
}

/** 설명·버튼: 배너가 화면에 들어오면 아래에서 위로 스르륵 올라옴 (--rise: 0 → 1) */
const riseSx = {
  transform: 'translateY(calc((1 - var(--rise)) * 60px))',
  opacity: 'calc(0.15 + var(--rise) * 0.85)',
  willChange: 'transform, opacity',
  '@media (prefers-reduced-motion: reduce)': { transform: 'none', opacity: 1 },
};

/**
 * Contact 위 큼직한 이메일 배너 (레고트 하단 흐르는 로고 + '@legodt.official' 블록 스타일)
 * - 흰 배경 + 베이비 핑크 큰 이메일이 가로로 흐름 (스크롤하면 같이 움직임)
 * - 아래 검정 설명 글씨와 '메일 보내기' / '주소 복사' 버튼
 * - 색은 colors.css 의 --email-bg / --email-ink (다크모드 자동 대응)
 */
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
      sx={{ '--rise': 1, bgcolor: 'var(--email-bg)', color: 'var(--email-text)', py: { xs: 8, md: 12 }, textAlign: 'center', overflow: 'hidden' }}
    >
      {/* 레고트 하단처럼 화면 끝에서 끝까지 가로로 흐르는 큰 이메일 */}
      <Box component="h2" id="email-banner-title" sx={{ m: 0 }}>
        <EmailMarquee />
      </Box>

      <Container maxWidth="lg" sx={riseSx}>
        <Box component="p" sx={{ mt: 3, mb: 0, fontSize: { xs: 15, md: 17 }, color: 'var(--email-text)', wordBreak: 'keep-all' }}>
          채용 · 협업 제안이나 궁금한 점이 있다면 언제든 편하게 메일 주세요.
        </Box>

        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 1.5 }}>
          <Button
            component="a"
            href={`mailto:${CONTACT_EMAIL}`}
            variant="contained"
            startIcon={<MailOutlineRoundedIcon />}
            sx={{ bgcolor: 'var(--pastel-pink)', color: '#1C1F33', '&:hover': { bgcolor: 'var(--contact-pink-strong)' } }}
          >
            메일 보내기
          </Button>
          <Button
            variant="outlined"
            onClick={handleCopy}
            startIcon={isCopied ? <CheckRoundedIcon /> : <ContentCopyRoundedIcon />}
            sx={{ color: 'var(--email-text)', borderColor: 'var(--email-text)', '&:hover': { borderColor: 'var(--email-text)', bgcolor: 'rgba(0, 0, 0, 0.05)' } }}
          >
            <span aria-live="polite">{isCopied ? '복사됐어요!' : '주소 복사'}</span>
          </Button>
        </Box>
      </Container>
    </Box>
  );
}

export default EmailBanner;
