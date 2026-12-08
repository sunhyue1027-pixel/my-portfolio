/**
 * 포트폴리오 초기 데이터 (About Me + Skills)
 * - PortfolioProvider 가 이 값을 상태(useState)의 시작값으로 사용합니다.
 * - basicInfo: 프로필 카드 기본 정보 (빈 값인 항목은 화면에 표시하지 않습니다)
 * - sections: About Me 탭 콘텐츠. showInHome 이 true 면 홈 화면 About Me 영역에도 요약이 나옵니다.
 * - skills: 스킬 목록. showInHome 이 true 인 스킬 중 숙련도 상위 4개가 홈 화면에 나옵니다.
 *
 * ✏️ content 에서 \n 은 줄바꿈, 빈 줄(\n\n)은 문단 나누기입니다.
 */
export const aboutMeData = {
  basicInfo: {
    name: '배서은',
    education: '',
    major: '웹디자이너',
    experience: '신입',
    photo: '',
    // 홈 Hero 에 나오는 한 줄 소개 (About Me 탭 '정보 수정'에서 바꿀 수 있어요)
    tagline: '새로운 기술을 배우고 직접 적용하며, 매일 한 걸음씩 성장하고 있습니다.',
  },
  sections: [
    {
      id: 'dev-story',
      title: '나의 개발 스토리',
      content:
        '개발을 통해 아이디어를 실제로 구현하고, 불편한 문제를 해결하는 과정에 매력을 느껴 개발을 시작했습니다.\n단순히 기능을 만드는 것에 그치지 않고, 더 나은 방법을 고민하며 하나씩 경험을 쌓아가고 있습니다.\n새로운 기술을 배우고 직접 적용하면서 끊임없이 성장하는 개발자가 되고 싶습니다.',
      showInHome: true,
    },
    {
      id: 'philosophy',
      title: '개발 철학',
      content:
        '좋은 코드는 단순히 동작하는 코드가 아니라,\n다른 사람도 쉽게 이해하고 유지보수할 수 있는 코드라고 생각합니다.',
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
    { id: 1, icon: 'orange-diamond', name: 'HTML', level: 80, category: 'Frontend', showInHome: true },
    { id: 2, icon: 'palette', name: 'CSS', level: 75, category: 'Frontend', showInHome: true },
    { id: 3, icon: 'zap', name: 'JavaScript', level: 70, category: 'Frontend', showInHome: true },
    { id: 4, icon: 'atom', name: 'React', level: 60, category: 'Framework', showInHome: true },
    { id: 5, icon: 'target', name: 'Figma', level: 65, category: 'Design', showInHome: true },
    { id: 6, icon: 'palette', name: 'Photoshop', level: 70, category: 'Design', showInHome: true },
    { id: 7, icon: 'sparkles', name: 'Illustrator', level: 65, category: 'Design', showInHome: true },
  ],
}
