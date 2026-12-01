import { useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';

import ProjectCard from './project-card';

const GAP_PX = 16;

/**
 * 화면에 보이는 카드 수 (소수점 = 다음 카드가 살짝 보여서 "옆으로 넘어간다"는 힌트)
 * 모바일 2~3개 / 태블릿 3~4개 / 데스크톱 5~6개
 */
const VISIBLE_CARDS = { xs: 2.15, sm: 3.3, md: 4.3, lg: 5.4 };

/**
 * 마우스 따라 넘기기 설정
 * - EDGE: 좌우 끝 이만큼(비율) 영역에 마우스가 있으면 맨 처음/맨 끝까지 이동
 * - EASE: 매 프레임 목표 위치로 다가가는 비율 (작을수록 부드럽고 느림)
 */
const EDGE = 0.15;
const EASE = 0.12;

const slideSx = {
  flex: `0 0 calc((100% - (var(--visible) - 1) * ${GAP_PX}px) / var(--visible))`,
  scrollSnapAlign: 'start',
  minWidth: 0,
};

/** 로딩 중에 보여줄 자리표시 카드 */
function SkeletonCard() {
  return (
    <Box sx={{ border: '1px solid var(--color-border)', borderRadius: 3, overflow: 'hidden' }}>
      <Skeleton variant="rectangular" sx={{ aspectRatio: '4 / 3', height: 'auto' }} />
      <Box sx={{ p: 2 }}>
        <Skeleton width="70%" height={26} />
        <Skeleton width="90%" />
        <Skeleton width="60%" />
        <Skeleton variant="rounded" height={40} sx={{ mt: 1.5 }} />
      </Box>
    </Box>
  );
}

/**
 * 마우스 위치를 따라 목록이 옆으로 넘어가게 합니다. (마우스가 있는 기기에서만)
 * - 마우스가 오른쪽으로 갈수록 오른쪽 카드가 보이도록 스크롤 위치를 부드럽게 따라갑니다.
 * - 터치 기기는 기존처럼 손가락 스와이프를 그대로 씁니다.
 * @param {React.RefObject<HTMLElement>} trackRef - 가로 스크롤 영역
 */
function useMouseFollowScroll(trackRef) {
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let target = track.scrollLeft;
    let frame = 0;

    const animate = () => {
      const diff = target - track.scrollLeft;
      if (Math.abs(diff) < 0.5) {
        track.scrollLeft = target;
        frame = 0;
        return;
      }
      track.scrollLeft += diff * EASE;
      frame = requestAnimationFrame(animate);
    };

    const onMouseMove = (event) => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 0) return;

      const rect = track.getBoundingClientRect();
      const ratio = (event.clientX - rect.left) / rect.width;
      const progress = Math.min(1, Math.max(0, (ratio - EDGE) / (1 - EDGE * 2)));
      target = progress * maxScroll;

      if (reduceMotion) {
        track.scrollLeft = target;
      } else if (!frame) {
        frame = requestAnimationFrame(animate);
      }
    };

    track.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener('mousemove', onMouseMove);
    };
  }, [trackRef]);
}

/**
 * 가로 슬라이드 카드 목록
 * - 마우스: 슬라이드 위에서 마우스를 좌우로 움직이면 자동으로 옆으로 넘어갑니다
 * - 터치: 손가락 스와이프 (CSS scroll-snap)
 * - 키보드: 목록에 포커스 후 ← → 키
 *
 * Props:
 * @param {object[]} projects - 프로젝트 목록 [Required]
 * @param {boolean} isLoading - 불러오는 중인지 [Optional, 기본값: false]
 *
 * Example usage:
 * <ProjectSlider projects={ projects } isLoading={ isLoading } />
 */
function ProjectSlider({ projects, isLoading = false }) {
  const trackRef = useRef(null);
  useMouseFollowScroll(trackRef);

  const items = isLoading ? Array.from({ length: 5 }, (_, i) => ({ id: `skeleton-${i}` })) : projects;

  return (
    <Box
      ref={trackRef}
      component="ul"
      role="list"
      aria-label="프로젝트 목록 (마우스를 좌우로 움직이거나 옆으로 넘겨 보세요)"
      aria-busy={isLoading}
      tabIndex={0}
      sx={{
        '--visible': VISIBLE_CARDS,
        display: 'flex',
        gap: `${GAP_PX}px`,
        m: 0,
        // 호버 확대 시 카드가 잘리지 않도록 안쪽 여백 확보
        px: 1.5,
        pt: 2.5,
        pb: 2,
        mx: -1.5,
        listStyle: 'none',
        overflowX: 'auto',
        overscrollBehaviorX: 'contain',
        scrollPaddingInline: '12px',
        WebkitOverflowScrolling: 'touch',
        // 터치 기기에서만 카드 단위로 딱 맞춰 멈춤 (마우스 따라가기와 충돌하지 않도록)
        '@media (hover: none)': { scrollSnapType: 'x mandatory' },
        // 아래 스크롤 바: 얇고 작게
        // (Chrome·Safari·Edge 는 ::-webkit-scrollbar 로 4px. scrollbar-width 를 주면 Chrome 이 이 설정을 무시해서 Firefox 에만 적용)
        '@supports (-moz-appearance: none)': {
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--projects-point-mid) transparent',
        },
        '&::-webkit-scrollbar': { height: 4 },
        '&::-webkit-scrollbar-track': { background: 'transparent' },
        '&::-webkit-scrollbar-thumb': { backgroundColor: 'var(--projects-point-mid)', borderRadius: 999 },
      }}
    >
      {items.map((project, i) => (
        <Box component="li" key={project.id} sx={slideSx}>
          {isLoading ? <SkeletonCard /> : <ProjectCard project={project} isPriority={i < 3} />}
        </Box>
      ))}
    </Box>
  );
}

export default ProjectSlider;
