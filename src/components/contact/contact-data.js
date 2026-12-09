import GitHubIcon from '@mui/icons-material/GitHub';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';

/** Contact 아래 이메일 배너에 크게 보여줄 공개 이메일 */
export const CONTACT_EMAIL = 'sunhyue1027@gmail.com';

/**
 * Contact 섹션에 보여줄 연락처 정보
 * - 이메일은 아래 이메일 배너(email-banner.jsx)에 크게 따로 보여줍니다.
 * - href 가 없으면 링크 없이 텍스트만 표시합니다. (http 로 시작하면 새 창으로 열림)
 * - Behance · 노션 등 다른 SNS 가 생기면 같은 모양으로 한 줄 추가하세요.
 */
export const CONTACT_ITEMS = [
  { label: 'GitHub', value: 'github.com/sunhyue1027-pixel', href: 'https://github.com/sunhyue1027-pixel', Icon: GitHubIcon },
  { label: 'Location', value: 'Korea', Icon: LocationOnOutlinedIcon },
];
