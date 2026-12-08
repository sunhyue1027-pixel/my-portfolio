import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import PageHeader from './PageHeader'

/**
 * 아직 개발 전인 페이지의 공통 틀 (레고트 스타일)
 * - 위쪽: PageHeader (연한 하늘 배경 + 브라운 알약 라벨 + 큰 영문 제목)
 * - 아래쪽: 연한 옐로 배경 위에 안내 문구 카드
 */
function PagePlaceholder({ eyebrow, title, description, children }) {
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} />

      <Box sx={{ bgcolor: 'var(--color-bg-secondary)', py: { xs: 6, md: 10 } }}>
        <Container maxWidth="md">
          <Card sx={{ textAlign: 'center' }}>
            <CardContent sx={{ px: { xs: 3, sm: 6 }, py: { xs: 5, sm: 7 } }}>
              <Typography
                sx={{
                  color: 'var(--color-text-secondary)',
                  fontSize: { xs: 16, sm: 18 },
                  lineHeight: 1.8,
                  maxWidth: 560,
                  mx: 'auto',
                  wordBreak: 'keep-all',
                }}
              >
                {description}
              </Typography>
              {children}
            </CardContent>
          </Card>
        </Container>
      </Box>
    </>
  )
}

export default PagePlaceholder
