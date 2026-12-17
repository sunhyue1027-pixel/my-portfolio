import { useRef } from 'react';
import Box from '@mui/material/Box';

import { createFloatingDisc, discNumber, getDeck, guestbookDiscBackground, isOverDeck } from './guestbook-disc';

/** 이만큼(px) 넘게 움직여야 끌기로 봄 (살짝 떨린 클릭은 그냥 누르기) */
const DRAG_START_PX = 6;

/**
 * 방명록 글 1개 = 동그란 CD (판 색 + 번호만, 글은 플레이어에 올려야 보임)
 * - 마우스: CD 를 끌어서 위 CD 플레이어(턴테이블)에 놓으면 재생되며 옆 화면에 정보가 나옴
 * - 그냥 누르기 · 손가락 탭 · 키보드 Enter: CD 가 스스로 플레이어로 날아가 올라감
 * - 지금 플레이어에 올라가 있는 CD 는 목록에서 빈 자리(점선 동그라미)로 보임
 *
 * Props:
 * @param {{ id: number }} entry - 방명록 글 [Required]
 * @param {number} index - 목록에서 몇 번째인지 (색 · 번호) [Required]
 * @param {boolean} isLoaded - 지금 플레이어에 올라가 있는지 [Optional, 기본값: false]
 * @param {(entry: object, index: number, from: DOMRect | HTMLElement) => void} onLoad - 플레이어에 올리기 (from: 출발 자리 또는 이미 도착한 떠 있는 CD) [Required]
 *
 * Example usage:
 * <GuestbookCard entry={ entry } index={ 0 } onLoad={ loadDisc } />
 */
function GuestbookCard({ entry, index, isLoaded = false, onLoad }) {
  const dragRef = useRef(null); // { pointerId, startX, startY, offsetX, offsetY, disc, wasDrag }
  const label = discNumber(index);

  const handlePointerDown = (event) => {
    // 끌기는 마우스 · 펜만 (손가락은 화면 스크롤과 겹쳐서 탭으로 올림)
    if (isLoaded || event.button !== 0 || event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top, disc: null, wasDrag: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!drag.disc) {
      if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < DRAG_START_PX) return;
      // 끌기 시작: 손에 든 CD 를 띄우고 원래 자리는 비움
      drag.disc = createFloatingDisc(event.currentTarget.getBoundingClientRect(), index);
      drag.disc.style.transition = 'transform 0.2s ease';
      drag.disc.style.transform = 'scale(1.08)';
      event.currentTarget.style.opacity = '0.25';
    }
    drag.disc.style.left = `${event.clientX - drag.offsetX}px`;
    drag.disc.style.top = `${event.clientY - drag.offsetY}px`;
    // 플레이어 위에 오면 플레이어가 반짝 (놓아도 된다는 표시)
    getDeck()?.toggleAttribute('data-drop-hover', isOverDeck(event.clientX, event.clientY));
  };

  const handlePointerUp = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (!drag.disc) return; // 끌지 않았으면 click 이 처리
    const card = event.currentTarget;
    getDeck()?.removeAttribute('data-drop-hover');
    drag.disc.style.transition = 'none';
    drag.disc.style.transform = 'none';
    card.dataset.wasDrag = 'true'; // 뒤따르는 click 무시
    if (event.type === 'pointerup' && isOverDeck(event.clientX, event.clientY)) {
      card.style.opacity = '';
      onLoad(entry, index, drag.disc); // 플레이어에 놓음 → 부모가 자리에 맞춰 내려놓음
      return;
    }
    // 플레이어 밖에 놓으면 제자리로 돌아감
    const home = card.getBoundingClientRect();
    const from = drag.disc.getBoundingClientRect();
    const back = drag.disc.animate(
      [{ transform: 'none' }, { transform: `translate(${home.left - from.left}px, ${home.top - from.top}px)` }],
      { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
    );
    const done = () => {
      drag.disc.remove();
      card.style.opacity = '';
    };
    back.finished.then(done, done);
  };

  /** 그냥 누르기 · 탭 · Enter: CD 가 스스로 플레이어로 */
  const handleClick = (event) => {
    const card = event.currentTarget;
    if (card.dataset.wasDrag) {
      delete card.dataset.wasDrag;
      return;
    }
    if (!isLoaded) onLoad(entry, index, card.getBoundingClientRect());
  };

  return (
    <Box
      component="button"
      type="button"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={handleClick}
      data-guestbook-id={entry.id}
      aria-label={isLoaded ? `방명록 ${label}: 지금 플레이어에서 재생 중` : `방명록 ${label}: 플레이어에 올려 읽기`}
      aria-disabled={isLoaded || undefined}
      sx={{
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        width: '100%',
        aspectRatio: '1',
        p: 0,
        borderRadius: '50%',
        color: '#231815',
        // 플레이어에 올라간 CD: 빈 자리(점선 동그라미)만 남음
        ...(isLoaded
          ? { border: '1.5px dashed rgba(245, 239, 198, 0.45)', background: 'transparent', cursor: 'default' }
          : {
              border: 0,
              background: guestbookDiscBackground(index),
              cursor: 'grab',
              boxShadow: '0 10px 22px rgba(0, 0, 0, 0.3)',
              '&:hover': { boxShadow: '0 14px 30px rgba(0, 0, 0, 0.42)' },
            }),
        touchAction: 'manipulation',
        userSelect: 'none',
        transition: 'box-shadow 0.25s ease, opacity 0.2s ease',
        '&:focus-visible': { outline: '3px solid #FFFFFF', outlineOffset: 4 },
      }}
    >
      {/* 번호만 (CD 인쇄 글씨처럼) */}
      <Box component="span" aria-hidden="true" sx={{ fontSize: { xs: 11, md: 13 }, letterSpacing: '0.24em', opacity: isLoaded ? 0.6 : 0.6, color: isLoaded ? '#F5EFC6' : 'inherit' }}>
        {label}
      </Box>
    </Box>
  );
}

export default GuestbookCard;
