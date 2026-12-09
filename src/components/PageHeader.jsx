import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'

/**
 * 페이지 상단 머리글 (레고트 스타일)
 * - 연한 하늘 배경 + 브라운 알약 라벨 + 큰 영문 제목
 *
 * @param {string} [eyebrow] - 알약 라벨 (예: "ABOUT ME"). 없으면 표시하지 않음
 * @param {string} title - 페이지 제목
 */
function PageHeader({ eyebrow, title }) {
  return (
    <Box component="header" sx={{ bgcolor: 'var(--pastel-sky-light)', py: { xs: 7, md: 10 }, textAlign: 'center' }}>
      <Container maxWidth="md">
        {eyebrow && <Box
          sx={{
            display: 'inline-block',
            px: 1.75,
            py: 0.5,
            mb: 2,
            borderRadius: 999,
            bgcolor: 'var(--brown)',
            color: '#F5EFC6',
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: '0.12em',
          }}
        >
          {eyebrow}
        </Box>}
        <Typography
          variant="h1"
          sx={{ color: 'var(--heading-pink-strong)', textShadow: 'none', fontSize: { xs: '2.25rem', sm: '3rem', md: '3.5rem' } }}
        >
          {title}
        </Typography>
      </Container>
    </Box>
  )
}

export default PageHeader
