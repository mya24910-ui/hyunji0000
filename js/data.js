/**
 * Kim Hyunji Webtoon Portfolio Data Archive (High-Definition Edition)
 */
const PORTFOLIO_DATA = {
  profile: {
    name: "김현지",
    major: "웹툰애니메이션전공",
    school: "정화예술대학교 2학년",
    studentId: "252105017",
    aim: "웹툰작가지망",
    mainGenres: ["일상", "코믹", "로맨스"],
    roleCapability: "1인 작가 or 선화, 보정 파트작가",
    completedWorks: [
      {
        title: "순애클럽 1화",
        cuts: 102,
        desc: "정규 단독 완결본 (스토리·콘티·선화·채색·보정 1인 전 공정 완작)"
      },
      {
        title: "할로윈 팀작업",
        cuts: 50,
        desc: "팀 프로젝트 파트 작화 (선화 및 보정 협업)"
      }
    ],
    inProgressWorks: [
      {
        title: "외계인탐구동아리",
        status: "1~3화 연재 작업 중",
        tag: "신작 시리즈"
      },
      {
        title: "헤비메탈 저는 몰라요!",
        status: "신작 기획 및 콘티 작업 중",
        tag: "신작 기획"
      }
    ]
  },
  story: {
    title: "순애클럽",
    tagline: "순애club 1화 감정선 전개 (3-Beat)",
    beats: [
      {
        num: "01",
        title: "만남과 도움의 손길",
        text: "친구들과 싸운 문제로 힘들어하던 우리에게 서하가 도움의 손길을 내민다. 이때까지만 해도 우리는 서하에게 아무 생각이 없었는데…",
        keywords: ["우리", "서하", "도움의 손길"]
      },
      {
        num: "02",
        title: "진중한 조언과 위로",
        text: "엄마와의 갈등 문제로 스트레스를 받던 우리에게 서하가 자신의 가족이야기를 들려주며 진중하게 조언을 하자",
        keywords: ["엄마와의 갈등", "가족이야기", "진중한 조언"]
      },
      {
        num: "03",
        title: "묘한 감정의 시작",
        text: "우리는 서하에게 묘한 감정을 느끼기 시작한다.",
        keywords: ["서하", "묘한 감정", "마음의 변화"]
      }
    ],
    keywords: ["서하", "엄마와의_갈등", "가족이야기", "묘한_감정", "청춘로맨스"]
  },
  // HD High-Definition Crisp Strips
  works: [
    { id: 1, no: "No. 01", src: "assets/works_hd/strip-01.png", alt: "순애클럽 작업 이미지 No. 01 (고화질 HD)" },
    { id: 2, no: "No. 02", src: "assets/works_hd/strip-02.png", alt: "순애클럽 작업 이미지 No. 02 (고화질 HD)" },
    { id: 3, no: "No. 03", src: "assets/works_hd/strip-03.png", alt: "순애클럽 작업 이미지 No. 03 (고화질 HD)" },
    { id: 4, no: "No. 04", src: "assets/works_hd/strip-04.png", alt: "순애클럽 작업 이미지 No. 04 (고화질 HD)" },
    { id: 5, no: "No. 05", src: "assets/works_hd/strip-05.png", alt: "순애클럽 작업 이미지 No. 05 (고화질 HD)" },
    { id: 6, no: "No. 06", src: "assets/works_hd/strip-06.png", alt: "순애클럽 작업 이미지 No. 06 (고화질 HD)" },
    { id: 7, no: "No. 07", src: "assets/works_hd/strip-07.png", alt: "순애클럽 작업 이미지 No. 07 (고화질 HD)" },
    { id: 8, no: "No. 08", src: "assets/works_hd/strip-08.png", alt: "순애클럽 작업 이미지 No. 08 (고화질 HD)" },
    { id: 9, no: "No. 09", src: "assets/works_hd/strip-09.png", alt: "순애클럽 작업 이미지 No. 09 (고화질 HD)" },
    { id: 10, no: "No. 10", src: "assets/works_hd/strip-10.png", alt: "순애클럽 작업 이미지 No. 10 (고화질 HD)" }
  ],
  originalPages: {
    page1: "assets/pages/page-01.jpg",
    page2: "assets/pages/page-02.jpg",
    page3: "assets/pages/page-03.jpg",
    page4: "assets/pages/page-04.jpg",
    page5: "assets/pages/page-05.jpg",
    page6: "assets/pages/page-06.jpg",
    page7: "assets/pages/page-07.jpg"
  }
};
