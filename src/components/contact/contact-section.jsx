import { useState } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';

import useGuestbook from '../../hooks/use-guestbook';
import { outlinedCardSx } from './contact-styles';
import { createFloatingDisc, flyDisc, getDeck } from './guestbook-disc';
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
 * - 방명록 작성 폼(CD 플레이어 모양) + 방명록 목록(번호만 적힌 동그란 CD) (Supabase)
 * - 목록의 CD 를 플레이어에 끌어다 놓거나(마우스) 누르면(탭) 플레이어에 올라가 돌고, 옆 화면에 그 글의 정보가 나옴
 * - GitHub · Location 연락처 카드는 사용자 요청으로 뺌
 *
 * Props:
 * @param {boolean} isTransparent - 배경을 투명하게 (ScrollBlend 안에서 색이 섞이도록) [Optional, 기본값: false]
 *
 * Example usage:
 * <ContactSection />
 */
function ContactSection({ isTransparent = false }) {
  const { entries, isLoading, loadError, isEnabled, addEntry } = useGuestbook();
  // 지금 CD 플레이어에 올라간 방명록 { entry, index } (없으면 null = 글쓰기 화면)
  const [loaded, setLoaded] = useState(null);

  /**
   * CD 꺼내기: 글쓰기 칸으로 돌아오면 플레이어가 다시 길어지므로,
   * 아래가 화면 밖으로 잘리지 않게 플레이어 전체가 보이도록 살짝 올려 줌 (위는 상단 메뉴 아래까지만)
   */
  const ejectDisc = () => {
    setLoaded(null);
    requestAnimationFrame(() => {
      const player = getDeck()?.closest('form');
      if (!player) return;
      const rect = player.getBoundingClientRect();
      const overflow = rect.bottom - (window.innerHeight - 24); // 화면 아래로 넘친 만큼
      const room = rect.top - 72; // 상단 메뉴 아래까지 올릴 수 있는 만큼
      const by = Math.min(overflow, room);
      if (by > 0) window.scrollBy({ top: by, behavior: 'smooth' });
    });
  };

  /**
   * 방명록 CD 를 플레이어에 올림
   * - from 이 떠 있는 CD(끌어다 놓은 것)면 그 자리에서, 자리(DOMRect)면 새로 띄워서 플레이어 CD 자리로 날아가 내려앉음
   */
  const loadDisc = (entry, index, from) => {
    const deck = getDeck();
    const land = () => setLoaded({ entry, index });
    if (!deck) {
      if (from instanceof HTMLElement) from.remove();
      land();
      return;
    }
    const fly = (disc) => flyDisc(disc, deck.getBoundingClientRect(), land);
    if (from instanceof HTMLElement) {
      fly(from);
      return;
    }
    // 누르기 · 탭: 플레이어가 화면 밖이면 먼저 보이게 올린 뒤 날아감
    const deckRect = deck.getBoundingClientRect();
    const isDeckVisible = deckRect.top >= 0 && deckRect.bottom <= window.innerHeight;
    if (isDeckVisible) {
      fly(createFloatingDisc(from, index));
      return;
    }
    const card = document.querySelector(`[data-guestbook-id="${entry.id}"]`);
    // 플레이어가 메뉴 바로 아래 오게. 단 이 화면(data-page) 위로는 넘지 않게 (넘으면 한 화면씩 넘기기가 이메일 화면으로 보냄)
    const page = deck.closest('[data-page]');
    const pageTop = page ? page.getBoundingClientRect().top + window.scrollY : 0;
    window.scrollTo({ top: Math.max(window.scrollY + deckRect.top - 70, pageTop + 1), behavior: 'smooth' });
    setTimeout(() => fly(createFloatingDisc(card ? card.getBoundingClientRect() : from, index)), 550);
  };

  return (
    // data-blend-to: ScrollBlend 가 이 섹션이 올라오는 정도로 배경색을 섞습니다
    <Box component="section" id="contact" data-blend-to aria-labelledby="contact-title" sx={{ scrollMarginTop: 68 }}>
      <Box
        sx={{
          bgcolor: isTransparent ? 'transparent' : 'var(--contact-bg)',
          pt: isTransparent ? { xs: 12, md: 18 } : { xs: 3, md: 5 }, // 색이 섞일 때 위로 노란 여백 넉넉히
          pb: isTransparent ? { xs: 4, md: 6 } : { xs: 8, md: 12 }, // 홈: 바로 아래 노란 배경에 스킬 줄이 지나가서 조금만
        }}
      >
        <Container maxWidth="md" sx={{ px: { xs: 2, md: 3 } }}>
          {/* 제목은 화면에서 지우고(사용자 요청) 화면 낭독기용으로만 남겨 둡니다 */}
          <Box component="h2" id="contact-title" sx={visuallyHidden}>Contact</Box>

          {/* 방명록 (제목·개수 없이 바로 작성 폼 → 목록). 제목은 화면 낭독기용으로만 남겨 둡니다 */}
          <Box component="section" aria-labelledby="guestbook-title">
            <Box component="h3" id="guestbook-title" sx={visuallyHidden}>방명록</Box>

            {isEnabled ? (
              <>
                <GuestbookForm onSubmit={addEntry} loaded={loaded} onEject={ejectDisc} />
                <Box sx={{ mt: { xs: 6, md: 8 }, '&:empty': { display: 'none' } }}>{/* 글이 없으면 빈 여백도 없앰 */}
                  <GuestbookList entries={entries} isLoading={isLoading} errorText={loadError} loadedId={loaded?.entry.id ?? null} onLoad={loadDisc} />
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
