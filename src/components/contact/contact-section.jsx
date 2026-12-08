import Box from '@mui/material/Box';
import Container from '@mui/material/Container';

import useGuestbook from '../../hooks/use-guestbook';
import { CONTACT_ITEMS } from './contact-data';
import ContactInfoList from './contact-info-list';
import { outlinedCardSx, TITLE_FONT } from './contact-styles';
import GuestbookForm from './guestbook-form';
import GuestbookList from './guestbook-list';

/** 화면에는 안 보이고 화면 낭독기만 읽는 글씨 */
const visuallyHidden = {
  position: 'absolute',
  width: '1px', // sx 에서 숫자 1 은 100% 라서 px 로 적습니다
  height: '1px',
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
};

/**
 * Home 탭의 Contact 섹션
 * - 위: 연락처(아이콘 + 텍스트)
 * - 아래: 방명록 작성 폼 + 방명록 목록 (Supabase)
 *
 * Props:
 * @param {boolean} isTransparent - 배경을 투명하게 (ScrollBlend 안에서 색이 섞이도록) [Optional, 기본값: false]
 *
 * Example usage:
 * <ContactSection />
 */
function ContactSection({ isTransparent = false }) {
  const { entries, isLoading, loadError, isEnabled, addEntry } = useGuestbook();

  return (
    // data-blend-to: ScrollBlend 가 이 섹션이 올라오는 정도로 배경색을 섞습니다
    <Box component="section" id="contact" data-blend-to aria-labelledby="contact-title" sx={{ scrollMarginTop: 68 }}>
      <Box
        sx={{
          bgcolor: isTransparent ? 'transparent' : 'var(--contact-bg)',
          pt: isTransparent ? { xs: 12, md: 18 } : { xs: 3, md: 5 }, // 색이 섞일 때 Contact 제목 위로 노란 여백 넉넉히
          pb: isTransparent ? { xs: 12, md: 18 } : { xs: 8, md: 12 }, // 아래쪽도 노란 여백 넉넉히
        }}
      >
        <Container maxWidth="md" sx={{ px: { xs: 2, md: 3 } }}>
          {/* 헤더 */}
          <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
            <Box
              component="h2"
              id="contact-title"
              sx={{
                m: 0,
                fontFamily: TITLE_FONT,
                fontWeight: 800,
                letterSpacing: '-0.02em',
                fontSize: { xs: '2.5rem', md: '3.25rem' },
                lineHeight: 1.2,
                color: 'var(--heading-pink)',
                textShadow: 'var(--heading-shadow)',
              }}
            >
              Contact
            </Box>
            <Box component="p" sx={{ m: 0, mt: 1.5, fontSize: { xs: 15, md: 17 }, lineHeight: 1.6, color: 'var(--contact-text-sub)', wordBreak: 'keep-all' }}>
              포트폴리오를 봐 주셔서 감사합니다.
            </Box>
          </Box>

          {/* 연락처 (ID · Location): 브라운 라운드 카드 + 흰 글씨 */}
          <Box sx={{ bgcolor: 'var(--brown)', borderRadius: 4, p: { xs: 3, md: 4 } }}>
            <ContactInfoList items={CONTACT_ITEMS} isOnDark />
          </Box>

          {/* 방명록 (제목·개수 없이 바로 작성 폼 → 목록). 제목은 화면 낭독기용으로만 남겨 둡니다 */}
          <Box component="section" aria-labelledby="guestbook-title" sx={{ mt: { xs: 4, md: 5 } }}>
            <Box component="h3" id="guestbook-title" sx={visuallyHidden}>방명록</Box>

            {isEnabled ? (
              <>
                <GuestbookForm onSubmit={addEntry} />
                <Box sx={{ mt: 5, '&:empty': { display: 'none' } }}>{/* 글이 없으면 빈 여백도 없앰 */}
                  <GuestbookList entries={entries} isLoading={isLoading} errorText={loadError} />
                </Box>
              </>
            ) : (
              <Box sx={{ ...outlinedCardSx, p: 4, textAlign: 'center', color: 'var(--contact-text-sub)', fontSize: 15 }}>
                방명록을 준비하고 있어요.
              </Box>
            )}
          </Box>
        </Container>
      </Box>
    </Box>
  );
}

export default ContactSection;
