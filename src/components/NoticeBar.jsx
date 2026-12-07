import Box from '@mui/material/Box'

const MESSAGES = [
  'NEW · Projects 탭에서 직접 배포한 작업물을 둘러보세요',
  'GUESTBOOK · 홈 화면 맨 아래 방명록에 다녀간 흔적을 남겨 주세요',
  'PORTFOLIO · React와 MUI로 만든 포트폴리오입니다',
]

/**
 * 페이지 맨 위 브라운 공지 띠 (레고트 쇼핑몰 상단 띠 스타일)
 * - 문구가 오른쪽에서 왼쪽으로 천천히 흐릅니다.
 * - 모션 줄이기 설정을 켠 사용자에게는 멈춰 있습니다.
 */
function NoticeBar() {
  // 끊김 없이 이어지도록 같은 문구를 두 번 붙이고, 두 번째 묶음은 화면 낭독기에서 숨깁니다
  const renderGroup = (isDuplicate) => (
    <Box aria-hidden={isDuplicate || undefined} sx={{ display: 'flex', flexShrink: 0 }}>
      {MESSAGES.map((message) => (
        <Box component="span" key={message} sx={{ px: 4, whiteSpace: 'nowrap' }}>
          {message}
          <Box component="span" aria-hidden="true" sx={{ pl: 8, color: 'var(--pastel-yellow)' }}>✦</Box>
        </Box>
      ))}
    </Box>
  )

  return (
    <Box
      role="region"
      aria-label="공지"
      sx={{
        bgcolor: 'var(--brown)',
        color: '#FBF5EF',
        fontSize: 13,
        fontWeight: 500,
        py: 1,
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          width: 'max-content',
          animation: 'notice-marquee 40s linear infinite',
          '@keyframes notice-marquee': { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
      >
        {renderGroup(false)}
        {renderGroup(true)}
      </Box>
    </Box>
  )
}

export default NoticeBar
