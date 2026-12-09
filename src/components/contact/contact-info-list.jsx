import Box from '@mui/material/Box';

const WHITE = '#FFFFFF';

/**
 * 연락처 목록 (아이콘 + 텍스트 정렬)
 *
 * Props:
 * @param {Array<{ label: string, value: string, href?: string, Icon: object }>} items - 표시할 연락처 [Required]
 * @param {boolean} isOnDark - 어두운(브라운) 카드 위에 놓일 때 true → 글씨를 흰색으로 [Optional, 기본값: false]
 *
 * Example usage:
 * <ContactInfoList items={ CONTACT_ITEMS } isOnDark />
 */
function ContactInfoList({ items, isOnDark = false }) {
  const textColor = isOnDark ? WHITE : 'var(--contact-text)';
  const subColor = isOnDark ? 'rgba(255, 255, 255, 0.75)' : 'var(--contact-text-sub)';

  return (
    <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: 'repeat(auto-fit, minmax(220px, 1fr))' } }}>
      {items.map(({ label, value, href, Icon }) => (
        <Box component="li" key={label} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            aria-hidden="true"
            sx={{
              flexShrink: 0,
              width: 44,
              height: 44,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              bgcolor: isOnDark ? 'var(--pastel-sky)' : 'var(--contact-sky)', // 브라운 카드 위: 스카이블루 원
              border: isOnDark ? 'none' : '1.5px solid var(--contact-border)',
              color: isOnDark ? '#231815' : 'var(--contact-navy)', // 하늘색 원 위 아이콘은 Java Brown
            }}
          >
            <Icon fontSize="small" />
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', color: subColor }}>
              {label.toUpperCase()}
            </Box>
            <Box
              component={href ? 'a' : 'span'}
              href={href}
              // 외부 사이트(GitHub 등)는 새 창으로 열기
              {...(href?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              sx={{
                display: 'inline-block',
                fontSize: { xs: 15, md: 16 },
                fontWeight: 600,
                color: textColor,
                textDecoration: 'none',
                overflowWrap: 'anywhere',
                '&:hover': href ? { color: textColor, textDecoration: 'underline' } : undefined,
              }}
            >
              {value}
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

export default ContactInfoList;
