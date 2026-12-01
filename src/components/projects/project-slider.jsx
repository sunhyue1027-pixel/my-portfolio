import { useCallback, useEffect, useRef, useState } from 'react';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';

import ProjectCard from './project-card';

const GAP_PX = 16;

/**
 * 화면에 보이는 카드 수 (소수점 = 다음 카드가 살짝 보여서 "옆으로 넘길 수 있다"는 힌트)
 * 모바일 2~3개 / 태블릿 3~4개 / 데스크톱 5~6개
 */
const VISIBLE_CARDS = { xs: 2.15, sm: 3.3, md: 4.3, lg: 5.4 };

const slideSx = {
  flex: `0 0 calc((100% - (var(--visible) - 1) * ${GAP_PX}px) / var(--visible))`,
  scrollSnapAlign: 'start',
  minWidth: 0,
};

const arrowSx = {
  border: '1px solid var(--color-border)',
  bgcolor: 'var(--projects-surface)',
  color: 'var(--projects-point)',
  transition: 'transform 0.12s ease',
  '&:hover': { bgcolor: 'var(--projects-point-soft)' },
  '&:active': { transform: 'scale(0.9)' },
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
 * 가로 슬라이드 카드 목록
 * - CSS scroll-snap 기반이라 모바일에서 손가락 스와이프가 기본으로 동작합니다 (라이브러리 없음 → 가벼움)
 * - 좌우 화살표 버튼으로도 넘길 수 있습니다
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
  const [edges, setEdges] = useState({ atStart: true, atEnd: true });

  /** 현재 스크롤 위치로 화살표 활성/비활성을 계산합니다. */
  const updateEdges = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const atStart = track.scrollLeft <= 2;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    setEdges((prev) => (prev.atStart === atStart && prev.atEnd === atEnd ? prev : { atStart, atEnd }));
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateEdges);
    };
    const resizeObserver = new ResizeObserver(onScroll);

    track.addEventListener('scroll', onScroll, { passive: true });
    resizeObserver.observe(track);
    updateEdges();
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener('scroll', onScroll);
      resizeObserver.disconnect();
    };
  }, [updateEdges, projects.length, isLoading]);

  /** 한 화면만큼 앞/뒤로 이동 */
  const scrollByPage = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: direction * track.clientWidth * 0.9, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const items = isLoading ? Array.from({ length: 5 }, (_, i) => ({ id: `skeleton-${i}` })) : projects;
  const hasOverflow = !(edges.atStart && edges.atEnd);

  return (
    <Box>
      {hasOverflow && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mb: 1 }}>
          <IconButton aria-label="이전 프로젝트 보기" onClick={() => scrollByPage(-1)} disabled={edges.atStart} sx={arrowSx}>
            <ChevronLeftIcon />
          </IconButton>
          <IconButton aria-label="다음 프로젝트 보기" onClick={() => scrollByPage(1)} disabled={edges.atEnd} sx={arrowSx}>
            <ChevronRightIcon />
          </IconButton>
        </Box>
      )}

      <Box
        ref={trackRef}
        component="ul"
        role="list"
        aria-label="프로젝트 목록 (가로로 넘겨 보세요)"
        aria-busy={isLoading}
        tabIndex={0}
        sx={{
          '--visible': VISIBLE_CARDS,
          display: 'flex',
          gap: `${GAP_PX}px`,
          m: 0,
          // 호버 확대 시 카드가 잘리지 않도록 안쪽 여백 확보
          px: 1.5,
          py: 2.5,
          mx: -1.5,
          listStyle: 'none',
          overflowX: 'auto',
          overscrollBehaviorX: 'contain',
          scrollSnapType: 'x mandatory',
          scrollPaddingInline: '12px',
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--projects-point-mid) transparent',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {items.map((project, i) => (
          <Box component="li" key={project.id} sx={slideSx}>
            {isLoading ? <SkeletonCard /> : <ProjectCard project={project} isPriority={i < 3} />}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export default ProjectSlider;
