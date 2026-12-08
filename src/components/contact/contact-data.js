import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';

/** Contact 아래 이메일 배너에 크게 보여줄 공개 이메일 */
export const CONTACT_EMAIL = 'sunhyue1027@gmail.com';

/**
 * Contact 섹션에 보여줄 연락처 정보
 * - 이메일은 아래 이메일 배너(email-banner.jsx)에 크게 따로 보여줍니다.
 * - href 가 없으면 링크 없이 텍스트만 표시합니다.
 */
export const CONTACT_ITEMS = [
  { label: 'ID', value: '0545921', Icon: BadgeOutlinedIcon },
  { label: 'Location', value: 'Seoul, Korea', Icon: LocationOnOutlinedIcon },
];
