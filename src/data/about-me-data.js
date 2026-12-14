/**
 * 포트폴리오 초기 데이터 (About Me + Skills)
 * - PortfolioProvider 가 이 값을 상태(useState)의 시작값으로 사용합니다.
 * - basicInfo: 프로필 카드 기본 정보 (빈 값인 항목은 화면에 표시하지 않습니다)
 * - sections: About Me 탭 콘텐츠. showInHome 이 true 면 홈 화면 About Me 영역에도 요약이 나옵니다.
 * - skills: 스킬 목록 (배열 순서대로 표시). showInHome 이 true 인 스킬이 홈 화면 Main Skills 에 나옵니다.
 *
 * ✏️ content 에서 \n 은 줄바꿈, 빈 줄(\n\n)은 문단 나누기입니다.
 */
export const aboutMeData = {
  basicInfo: {
    name: '배서은',
    englishName: 'Seoeun', // 홈 Hero 영어 인사에 쓰는 이름
    discName: 'MY', // 홈 About Me 첫 번째(Profile) CD 에 적히는 글씨 (누르면 프로필 창)
    // 홈 About Me 첫 번째(Profile) CD 위 · 아래에 나뉘어 보이는 짧은 소개 (\n 앞은 CD 위, 뒤는 CD 아래)
    discIntro: '화면을 그리고, 직접 만듭니다.\n디자인과 구현을 잇는 신입 웹디자이너예요.',
    education: '',
    major: '웹디자이너',
    experience: '신입', // 프로필 창에는 '신입 디자이너' 로 표시
    age: '2006년생 (만 20세)',// 프로필 창 '나이' 줄 (비워 두면 표시 안 함)
    photo: '',
    // 홈 Hero 에 나오는 한 줄 소개 (About Me 탭 '정보 수정'에서 바꿀 수 있어요)
    tagline: 'Figma로 그린 디자인을 HTML · CSS · React로 직접 구현하는 웹디자이너입니다.',
  },
  sections: [
    {
      id: 'dev-story',
      title: '나의 디자인 스토리',
      content:
        '보기 좋은 화면을 넘어, 사용하는 사람이 헤매지 않는 화면을 만들고 싶어 웹디자인을 시작했습니다.\n아이디어를 Figma로 먼저 그려 보고, HTML · CSS · React로 직접 구현하며 디자인이 실제 화면에서 어떻게 움직이는지 확인합니다.\n디자인과 구현 사이의 간격을 줄이는 웹디자이너로 한 걸음씩 성장하고 있습니다.',
      showInHome: true,
    },
    {
      id: 'philosophy',
      title: '디자인 철학',
      content:
        '좋은 디자인은 눈에 띄는 장식보다,\n처음 보는 사람도 설명 없이 바로 쓸 수 있는 명확함에서 시작한다고 생각합니다.\n색 · 여백 · 글자 크기를 하나의 규칙으로 맞춰, 화면 전체가 같은 목소리를 내도록 디자인합니다.',
      showInHome: true,
    },
    {
      id: 'personal',
      title: '개인적인 이야기',
      content: '일과 삶의 균형을 중요하게 생각하며, 다양한 경험을 통해 시야를 넓혀가고 있습니다.',
      showInHome: false,
    },
  ],
  // 아이콘: 알려진 기술 이름(HTML, Figma, Photoshop …)은 브랜드 로고가 자동으로 나오고,
  //         그 밖의 스킬은 icon(SKILL_ICONS 키) 이모지가 나옵니다. / category: SKILL_CATEGORIES 키
  // showInHome: 홈 화면 '메인 스킬'로 표시할지 여부
  skills: [
    { id: 1, icon: 'orange-diamond', name: 'HTML', category: 'Frontend', showInHome: true },
    { id: 2, icon: 'palette', name: 'CSS', category: 'Frontend', showInHome: true },
    { id: 3, icon: 'zap', name: 'JavaScript', category: 'Frontend', showInHome: true },
    { id: 4, icon: 'atom', name: 'React', category: 'Framework', showInHome: true },
    { id: 5, icon: 'target', name: 'Figma', category: 'Design', showInHome: true },
    { id: 6, icon: 'palette', name: 'Photoshop', category: 'Design', showInHome: true },
    { id: 7, icon: 'sparkles', name: 'Illustrator', category: 'Design', showInHome: true },
  ],
}
