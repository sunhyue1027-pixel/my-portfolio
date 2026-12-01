import { useState } from 'react';
import Box from '@mui/material/Box';

/**
 * 4:3 썸네일 (커스텀 디자인: 브라우저 창 모양 프레임)
 * - thum.io 가 첫 요청 때 캡처하느라 느릴 수 있어서, 이미지가 뜰 때까지 반짝이는 자리표시를 보여줍니다.
 * - 이미지를 못 불러오면 제목 첫 글자로 대체 화면을 보여줍니다.
 *
 * Props:
 * @param {string} src - 썸네일 URL [Required]
 * @param {string} title - 프로젝트 제목 (대체 텍스트) [Required]
 * @param {boolean} isPriority - 첫 화면 이미지라 바로 불러올지 [Optional, 기본값: false]
 *
 * Example usage:
 * <ProjectThumbnail src={ project.thumbnail_url } title={ project.title } />
 */
function ProjectThumbnail({ src, title, isPriority = false }) {
  const [status, setStatus] = useState('loading'); // 'loading' | 'loaded' | 'error'

  return (
    <Box sx={{ bgcolor: 'var(--color-bg-gray)', borderBottom: '1px solid var(--color-border)' }}>
      {/* 브라우저 상단 바 */}
      <Box aria-hidden="true" sx={{ display: 'flex', gap: 0.5, px: 1.25, py: 0.75, bgcolor: 'var(--color-primary-light)' }}>
        {['#FF6B6B', '#FFC857', '#5ACB8A'].map((color) => (
          <Box key={color} sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: color }} />
        ))}
      </Box>

      <Box sx={{ position: 'relative', aspectRatio: '4 / 3', overflow: 'hidden' }}>
        {status !== 'loaded' && (
          <Box
            aria-hidden="true"
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              color: 'var(--color-primary)',
              fontSize: 32,
              fontWeight: 800,
              background: status === 'error'
                ? 'linear-gradient(135deg, var(--color-primary-light), var(--color-bg-secondary))'
                : 'linear-gradient(90deg, var(--color-bg-gray) 25%, var(--color-border-light) 50%, var(--color-bg-gray) 75%)',
              backgroundSize: status === 'error' ? 'auto' : '200% 100%',
              animation: status === 'error' ? 'none' : 'thumb-shimmer 1.4s linear infinite',
              '@keyframes thumb-shimmer': { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } },
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
            }}
          >
            {status === 'error' ? title.slice(0, 1) : null}
          </Box>
        )}

        {status !== 'error' && (
          <Box
            component="img"
            src={src}
            alt={`${title} 화면 미리보기`}
            width={400}
            height={300}
            loading={isPriority ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
            sx={{
              display: 'block',
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'top',
              opacity: status === 'loaded' ? 1 : 0,
              transition: 'opacity 0.3s ease, transform 0.35s ease',
            }}
          />
        )}
      </Box>
    </Box>
  );
}

export default ProjectThumbnail;
