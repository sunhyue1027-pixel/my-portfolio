import { createTheme } from '@mui/material/styles'

/** 영문 제목·메뉴용 폰트 (index.html 에서 Google Fonts 로 불러옴) */
export const DISPLAY_FONT = '"Outfit", "SUIT Variable", "Pretendard", sans-serif'

/**
 * 홈 섹션 제목 공통 스타일 (Explore by Category · About Me · Main Skills 가 똑같은 크기·굵기)
 * - 그림자 없는 진한 베이비 핑크, 모바일 2.2rem → 태블릿 이상 3rem
 */
export const HOME_TITLE_SX = {
  fontFamily: DISPLAY_FONT,
  color: 'var(--heading-pink-strong)',
  textShadow: 'none',
  fontWeight: 800,
  letterSpacing: 'normal',
  fontSize: { xs: '2.2rem', sm: '3rem' },
}

/**
 * MUI 테마
 * - 색상은 src/styles/colors.css 의 CSS 변수와 같은 값입니다. (파스텔 + 브라운, 레고트 스타일)
 * - MUI는 hover 색, 대비 글자색 등을 자동 계산하므로 palette에는 hex 값을 넣고,
 *   버튼처럼 상태 색이 정해진 컴포넌트는 styleOverrides에서 CSS 변수를 직접 씁니다.
 * - colorSchemes: 운영체제가 다크모드면 dark 팔레트가 자동 적용됩니다.
 */
const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'media' },
  colorSchemes: {
    light: {
      palette: {
        // Pinterest 팔레트: Sceptre Red · Cerulean Blue 포인트, Transparent Yellow 배경, Java Brown 글씨
        primary: { main: '#4D0E12', light: '#DCE5EF', dark: '#33090C', contrastText: '#F5EFC6' },
        secondary: { main: '#231815', contrastText: '#F5EFC6' },
        background: { default: '#F5EFC6', paper: '#FBF8E4' },
        text: { primary: '#231815', secondary: '#5C4F49', disabled: '#B8AE90' },
        divider: '#E0D6A8',
      },
    },
    dark: {
      palette: {
        // 다크: Java Brown 배경 + Transparent Yellow 글씨 + Cerulean 포인트
        primary: { main: '#A5BCD6', light: '#2B3746', dark: '#DCE5EF', contrastText: '#231815' },
        secondary: { main: '#A5BCD6', contrastText: '#231815' },
        background: { default: '#231815', paper: '#2B201C' },
        text: { primary: '#F5EFC6', secondary: '#CFC7A6', disabled: '#6F6656' },
        divider: '#3D302A',
      },
    },
  },
  typography: {
    // 한글은 SUIT, 없으면 시스템 한글 폰트
    fontFamily: [
      '"SUIT Variable"',
      'SUIT',
      'Pretendard',
      '-apple-system',
      'BlinkMacSystemFont',
      '"Apple SD Gothic Neo"',
      '"Malgun Gothic"',
      '"Noto Sans KR"',
      'sans-serif',
    ].join(','),
    h1: { fontFamily: DISPLAY_FONT, fontWeight: 800, letterSpacing: '-0.02em' },
    h2: { fontFamily: DISPLAY_FONT, fontWeight: 700, letterSpacing: '-0.02em' },
    h3: { fontFamily: DISPLAY_FONT, fontWeight: 700, letterSpacing: '-0.01em' },
    h4: { fontFamily: DISPLAY_FONT, fontWeight: 700 },
    button: { fontFamily: DISPLAY_FONT, fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        // 터치 영역 44px 이상 확보 (디자인 시스템 모바일 가이드)
        root: { minHeight: 44, paddingInline: 22, borderRadius: 999 },
      },
      // MUI v9 에서는 containedPrimary 같은 조합 키 대신 variants 로 덮어씁니다
      variants: [
        {
          // 파스텔 하늘 채움 + 브라운 글씨 (흰 글씨는 파스텔 위에서 잘 안 보임)
          props: { variant: 'contained', color: 'primary' },
          style: {
            backgroundColor: 'var(--color-button-primary)',
            color: 'var(--color-on-primary)',
            '&:hover': { backgroundColor: 'var(--color-button-hover)' },
            '@media (hover: none)': {
              '&:active': { backgroundColor: 'var(--color-button-hover)' },
            },
          },
        },
        {
          props: { variant: 'outlined', color: 'primary' },
          style: {
            color: 'var(--color-primary)',
            borderColor: 'var(--color-button-primary)',
            '&:hover': { backgroundColor: 'var(--color-primary-light)', borderColor: 'var(--color-primary)' },
          },
        },
      ],
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: 'var(--projects-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 24,
        },
      },
    },
  },
})

export default theme
