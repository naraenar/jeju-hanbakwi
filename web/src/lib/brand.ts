// 서비스 이름과 문구를 한 곳에 모았습니다. 브랜드를 바꾸려면 여기만 고치세요.
export const BRAND = {
  name: "오롬",
  tagline: "제주 오름 길잡이",
  greeting: "오늘은 어느 오롬?",
  description: "제주의 오름을 지도에서 골라 보세요. 망설여지면 추천받아도 좋아요.",
  recommend: "추천받기",
  searchPlaceholder: "오름 이름이나 지역을 입력해 보세요",
  /** 해돋이 · 해넘이 안내 말풍선 (SunGuide) */
  sunGuide: {
    sunrise: { title: "곧 해가 떠요!", event: "해돋이", place: "해돋이를 보기 좋은 가까운 오름이에요." },
    sunset: { title: "곧 해가 져요!", event: "해넘이", place: "노을을 보기 좋은 가까운 오름이에요." },
  },
  /** 일출 · 일몰 명소 추천 (SunSpots) — 돌하르방이 말풍선으로 */
  sunSpots: {
    sunrise: { heading: "해돋이 보기 좋은 오름", event: "해돋이", lead: "해 뜨기 전에 동쪽 오름에 올라 해를 맞아 보시게." },
    sunset: { heading: "노을 보기 좋은 오름", event: "해넘이", lead: "해 지기 전에 서쪽 오름에 올라 노을을 보시게." },
    /** 흐리거나 비 올 때 (명소 대신 다른 오름) */
    cloudy: "구름이 해를 가려 보기 어려워요",
    rain: "무렵에 비 소식이 있어요",
    altHeading: "대신 이런 오름은 어떠시오?",
    tipTitle: "돌하르방의 오름 이야기",
  },
  /** 오름 챗봇 (ChatBot) — 돌하르방에게 묻기 */
  chat: {
    open: "돌하르방에게 묻기",
    title: "돌하르방에게 묻기",
    hello: "오름 추천, 오름 이야기, 실제 후기 링크까지 물어보시게.",
    examples: ["지금 가볍게 오를 오름 추천해 줘", "새별오름 후기 블로그 링크 알려줘", "다랑쉬오름은 어떤 오름이야?"],
    placeholder: "오름에 대해 물어보세요",
    thinking: "돌하르방이 생각하는 중…",
    links: "후기 · 더 보기",
    note: "AI 답이라 틀릴 수 있어요. 난이도 · 시간은 어림값이에요.",
    remaining: (n: number) => `오늘 남은 질문 ${n}번`,
    usingKey: "내 Gemini 키로 묻는 중",
    forgetKey: "키 지우기",
    keyTitle: "오늘 질문 3번을 다 썼어요",
    keyBody: "내일 다시 3번 물을 수 있어요. 지금 더 물으려면 본인의 Gemini API 키를 넣어 주세요.",
    keyGet: "Google AI Studio 에서 키 만들기",
    keyGetUrl: "https://aistudio.google.com/apikey",
    keyPlaceholder: "Gemini API 키 붙여 넣기",
    keySave: "키 넣기",
    keyInvalid: "키 모양이 맞지 않아요. 빈칸 없이 붙여 넣어 주세요.",
    keyNote: "키는 이 브라우저에만 저장돼요. 질문할 때 우리 서버를 거쳐 Gemini 에만 쓰이고, 서버에는 남지 않아요.",
  },
  /** 지도 비행기를 누르면 나오는 안내 (PlaneSpotCard) */
  planeSpot: {
    tag: "비행기 구경 명소",
    title: "도두봉에서 이착륙 구경해요",
    body: "제주공항 바로 옆 바닷가 오름이에요. 꼭대기에 서면 머리 위로 비행기가 뜨고 내리는 모습이 아주 가까이 보여요.",
    tip: "계단길이라 15분이면 올라요",
    show: "지도에서 도두봉 보기",
    close: "비행기 구경 안내 닫기",
    planeLabel: "날아가는 비행기 — 누르면 비행기 구경 명소 안내",
  },
  /** 지도 동백꽃을 누르면 나오는 사라봉 추천 (CamelliaSpotCard) */
  camelliaSpot: {
    tag: "동백꽃 산책 추천",
    title: "사라봉에 동백꽃 보러 가요",
    body: "제주항 바로 옆 동네 오름이에요. 겨울부터 이른 봄까지 붉은 동백꽃이 핀 길을 걷고, 꼭대기에서는 제주항 노을도 볼 수 있어요.",
    tip: "산책길이라 30분이면 올라요",
    show: "지도에서 사라봉 보기",
    close: "동백꽃 안내 닫기",
    flowerLabel: "동백꽃 — 누르면 사라봉 추천",
  },
  /** 지도 억새를 누르면 나오는 용눈이오름 추천 (SilverGrass · MapSpotCard) */
  silverGrassSpot: {
    tag: "억새 산책 추천",
    title: "용눈이오름에 억새 보러 가요",
    body: "부드러운 곡선 능선을 따라 가을부터 겨울까지 은빛 억새가 바람에 일렁여요. 꼭대기에서는 다랑쉬오름과 성산일출봉이 한눈에 보여요.",
    tip: "완만한 길이라 왕복 1시간쯤이에요",
    show: "지도에서 용눈이오름 보기",
    close: "억새 안내 닫기",
    label: "억새 — 누르면 용눈이오름 추천",
  },
  /** 지도 말을 누르면 나오는 따라비 추천 (FeltHorse · MapSpotCard) */
  horseSpot: {
    tag: "조랑말 만나는 오름",
    title: "따라비오름에서 말 구경해요",
    body: "'오름의 여왕'이라 불리는 따라비는 굼부리 세 개가 이어진 능선이 아름다워요. 둘레 목장에서 풀을 뜯는 제주 조랑말도 만날 수 있어요.",
    tip: "가을 억새도 좋아요 · 왕복 1시간쯤",
    show: "지도에서 따라비 보기",
    close: "말 안내 닫기",
    label: "말 — 누르면 따라비 추천",
  },
  /** 처음 로그인하면 뜨는 프로필 고르기 (ProfilePicker) */
  profilePicker: {
    title: "프로필을 골라 주세요",
    body: "오롬에서 나를 나타낼 펠트 친구예요.",
    confirm: "이 친구로 할게요",
    saving: "저장하는 중…",
    error: "저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.",
  },
  /** 마이페이지 (/my — MyPage · MyNicknameForm · MyProfileIconForm · MyDeleteAccount) */
  myPage: {
    title: "마이페이지",
    menu: "마이페이지",
    needLogin: "로그인하면 닉네임과 프로필을 정할 수 있어요.",
    login: "로그인",
    notConfigured: "로그인 설정이 아직 없어요. web/.env.local 에 Supabase 주소와 공개 키를 넣어 주세요.",
    nicknameTitle: "닉네임",
    nicknamePlaceholder: "예: 오름산책러",
    /** 닉네임을 아직 안 정했을 때 머리글 · 마이페이지에 보일 이름(구글 이메일은 보이지 않게) */
    noNickname: "오롬 친구",
    profileTitle: "프로필 바꾸기",
    save: "저장",
    saving: "저장하는 중…",
    saved: "저장했어요.",
    saveError: "저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.",
    deleteTitle: "탈퇴",
    deleteHelp: "계정과 닉네임 · 프로필이 모두 지워지고, 구글 계정의 연결된 앱에서도 빠져요.",
  },
  /** 완등 스탬프 (오름 상세의 SummitButton · 지도 깃발) */
  summit: {
    mark: "완등 표시하기",
    done: "완등했어요",
    doneOn: (date: string) => (date ? `${date} 완등 · 다시 누르면 취소돼요` : "다시 누르면 취소돼요"),
    login: "로그인하고 완등 표시하기",
    loading: "완등 기록을 불러오는 중…",
    retry: "다시 불러오기",
    mapLabel: "완등",
  },
  /** 마이페이지의 탈퇴하기와 확인 창 (MyDeleteAccount · DeleteAccountDialog) */
  deleteAccount: {
    menu: "탈퇴하기",
    title: "정말 탈퇴할까요?",
    body: "계정과 고른 프로필이 모두 지워지고, 되돌릴 수 없어요.",
    reauth: "본인 확인과 구글 연결 끊기를 위해 구글 로그인을 한 번 더 해요.",
    confirm: "탈퇴하기",
    cancel: "취소",
    leaving: "구글로 가는 중…",
    working: "탈퇴하는 중…",
    retry: "다시 시도",
    doneTitle: "탈퇴했어요",
    doneBody: "그동안 오롬과 함께해 주셔서 고마워요. 구글 계정의 연결된 앱에서도 빠졌어요.",
    doneNoGoogle: "그동안 오롬과 함께해 주셔서 고마워요. 구글 연결은 끊지 못했어요 — Google 계정 → 보안 → 타사 앱 및 서비스에서 직접 끊을 수 있어요.",
    doneClose: "확인",
  },
  footerNote:
    "오름 정보는 공공데이터포털의 제주특별자치도 오름현황 등을 바탕으로 했어요. 공공데이터에 위치가 없는 오름의 지도 위치는 © OpenStreetMap contributors 의 자료예요. 난이도·거리·시간은 높이와 넓이로 어림한 값이에요. 휴식년 오름은 출입할 수 없어요.",
};
