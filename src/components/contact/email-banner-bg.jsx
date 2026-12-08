import { useEffect, useRef } from 'react';
import Box from '@mui/material/Box';

import { TITLE_FONT } from './contact-styles';

/** 배경에 흐르는 줄: 문구와 흐르는 방향 (1 = 왼쪽으로, -1 = 오른쪽으로) */
const ROWS = [
  { text: "LET'S WORK TOGETHER", direction: 1 },
  { text: 'CONTACT ME', direction: -1 },
];
/** 한 묶음에 문구를 몇 번 반복할지 (화면보다 길어야 끊김 없이 흐름) */
const COPIES_PER_GROUP = 4;
/** 가만히 있어도 흐르는 속도 (px/초) */
const BASE_SPEED = 30;
/** 스크롤 1px 당 배경 글자가 옆으로 움직이는 거리 (px) */
const SCROLL_FACTOR = 0.6;

/** 한 줄: 같은 묶음 2개를 이어 붙여서, 한 묶음 너비만큼 움직이면 처음으로 돌아가도 끊김이 없음 */
function MarqueeRow({ text, trackRef, groupRef }) {
  const renderGroup = (ref) => (
    <Box ref={ref} sx={{ display: 'flex', flexShrink: 0 }}>
      {Array.from({ length: COPIES_PER_GROUP }, (_, i) => (
        <Box key={i} component="span" sx={{ display: 'inline-flex', alignItems: 'center' }}>
          {text}
          <Box component="span" sx={{ mx: '0.4em', fontSize: '0.55em' }}>✦</Box>
        </Box>
      ))}
    </Box>
  );

  return (
    <Box ref={trackRef} sx={{ display: 'flex', width: 'max-content', willChange: 'transform' }}>
      {renderGroup(groupRef)}
      {renderGroup(null)}
    </Box>
  );
}

/**
 * 이메일 배너 뒤 배경 (레고트 하단의 크게 흐르는 글자 참고)
 * - 연한 큰 글자 두 줄이 서로 반대 방향으로 천천히 흐르고, 마우스로 스크롤하면 그만큼 더 움직입니다
 * - 이메일·버튼은 이 배경 위에 고정되어 있습니다 (장식이라 화면 읽기 프로그램에서는 숨김)
 * - 배너가 화면에 보일 때만 움직이고, '동작 줄이기' 설정이면 멈춰 있습니다
 */
function EmailBannerBg() {
  const wrapRef = useRef(null);
  const trackRefs = useRef([]);
  const groupRefs = useRef([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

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

      ROWS.forEach(({ direction }, i) => {
        const track = trackRefs.current[i];
        const width = groupRefs.current[i]?.offsetWidth || 1;
        const x = (((distance * direction) % width) + width) % width; // 0 ~ 한 묶음 너비 사이에서 반복
        if (track) track.style.transform = `translate3d(${-x}px, 0, 0)`;
      });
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

  return (
    <Box
      ref={wrapRef}
      aria-hidden
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: { xs: 1, md: 2 },
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        userSelect: 'none',
        fontFamily: TITLE_FONT,
        fontWeight: 800,
        letterSpacing: '-0.02em',
        lineHeight: 1,
        fontSize: 'clamp(3.5rem, 11vw, 9rem)',
        color: 'var(--email-bg-text)', // 아주 연한 글자 (앞의 이메일이 잘 보이도록)
      }}
    >
      {ROWS.map(({ text }, i) => (
        <MarqueeRow
          key={text}
          text={text}
          trackRef={(el) => { trackRefs.current[i] = el; }}
          groupRef={(el) => { groupRefs.current[i] = el; }}
        />
      ))}
    </Box>
  );
}

export default EmailBannerBg;
