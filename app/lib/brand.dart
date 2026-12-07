/// 서비스 이름과 화면 문구를 한 곳에 모았습니다. 웹의 web/src/lib/brand.ts 와 같은 글입니다.
/// 브랜드를 바꾸려면 여기(앱)와 brand.ts(웹)를 함께 고치세요.
class Brand {
  static const String name = '오롬';
  static const String tagline = '제주 오름 길잡이';
  static const String greeting = '오늘은 어느 오롬?';
  static const String description = '제주의 오름을 지도에서 골라 보세요. 망설여지면 추천받아도 좋아요.';
  static const String searchPlaceholder = '오름 이름이나 지역을 입력해 보세요';
  /// 일출 · 일몰 명소 추천 문구 (웹 brand.ts 의 sunSpots)
  static const sunSpots = (
    sunrise: (heading: '해돋이 보기 좋은 오름', event: '해돋이', lead: '해 뜨기 전에 동쪽 오름에 올라 해를 맞아 보세요.'),
    sunset: (heading: '노을 보기 좋은 오름', event: '해넘이', lead: '해 지기 전에 서쪽 오름에 올라 노을을 보세요.'),
    // 흐리거나 비 올 때 (명소 대신 다른 오름)
    cloudy: '구름이 해를 가려 보기 어려워요',
    rain: '무렵에 비 소식이 있어요',
    altHeading: '대신 이런 오름은 어때요?',
    tipTitle: '돌하르방의 오름 이야기',
  );

  /// 내 위치 버튼 · 안내 (웹 JejuMap 의 MY_LOCATION_NOTE)
  static const myLocation = (
    button: '내 위치',
    locating: '찾는 중…',
    unavailable: '내 위치를 찾지 못했어요. 잠시 뒤 다시 눌러 주세요.',
    // 내 위치 버튼을 눌렀을 때 아래에 잠깐 뜨는 경고 (권한 없음 · 제주 밖)
    deniedToast: '위치 권한이 꺼져 있어요. 설정에서 위치 권한을 허용해 주세요.',
    outsideToast: '제주 밖에 있어서 내 위치를 지도에 보여 줄 수 없어요.',
    // 지도: 권한은 있는데 못 찾았을 때 제주대학교 아라캠퍼스로 맞추고 알림
    fallback: '내 위치를 찾지 못해 제주대학교 아라캠퍼스 기준으로 보여 드려요.',
    // 길찾기 출발지를 내 위치로 넣었을 때만 (웹 OreumDetail)
    startNote: '출발지: 내 위치 · 위치는 카카오맵으로만 넘어가요',
  );

  /// 위치 권한이 꺼져 있을 때 띄우는 안내 창 (home_shell.dart)
  static const permission = (
    title: '위치 권한이 꺼져 있어요',
    body: '내 위치를 보려면 휴대폰 설정에서 오롬의 위치 권한을 허용해 주세요.',
    webBody: '내 위치를 보려면 브라우저 설정에서 이 사이트의 위치 권한을 허용해 주세요.',
    settings: '설정 열기',
    close: '닫기',
  );

  /// 하단 탭 이름과, 목록 · 마이 메뉴 탭의 문구 (앱만)
  static const tabs = (map: '지도', list: '목록', my: '마이 메뉴');
  static const list = (
    near: '내 위치에서 가까운 순이에요',
    byName: '가나다순이에요. 내 위치를 찾으면 가까운 순으로 보여 줘요.',
    locate: '내 위치 찾기',
    // 목록 탭 안의 탭: 전체 오름 · 완등한 오름 (내 리뷰는 마이 메뉴의 "리뷰 관리")
    tabAll: '오름 목록',
    tabSummits: '완등한 오름',
    summitsLogin: '로그인하면 완등한 오름을 모아 볼 수 있어요.',
    login: '구글로 로그인',
    summitsEmpty: "아직 완등한 오름이 없어요. 오름 상세에서 '완등 표시하기'를 눌러 보세요.",
    unknownOreum: '이름을 모르는 오름',
  );
  static const myMenu = (
    title: '마이 메뉴',
    empty: '아직 준비 중이에요. 곧 채울게요.',
    // 로그인 (웹 brand.ts 의 myPage 와 같은 문구)
    needLogin: '로그인하면 완등을 표시하고 리뷰를 남길 수 있어요.',
    login: '구글로 로그인',
    logout: '로그아웃',
    notConfigured: '로그인 설정이 아직 없어요. env.json 에 Supabase 주소와 공개 키를 넣어 주세요.',
    noNickname: '오롬 친구',
    nicknameTitle: '닉네임',
    nicknamePlaceholder: '예: 오름산책러',
    profileTitle: '프로필 바꾸기',
    save: '저장',
    saving: '저장하는 중…',
    saved: '저장했어요.',
    saveError: '저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.',
    // 로그인 뒤 메뉴 버튼 두 개 (웹 마이페이지의 계정 설정 · 리뷰 관리 탭과 같은 이름)
    settings: '계정 설정',
    reviews: '리뷰 관리',
    reviewsEmpty: '아직 쓴 리뷰가 없어요. 완등한 오름에 리뷰를 남겨 보세요.',
    // 자료 출처 안내 (예전 목록 끝 바닥글에서 옮김)
    sourceTitle: '자료 안내',
    source: '오름 정보는 공공데이터포털의 제주특별자치도 오름현황 등을 바탕으로 했어요. '
        '공공데이터에 위치가 없는 오름의 지도 위치는 © OpenStreetMap contributors 의 자료예요. '
        '난이도·거리·시간은 높이와 넓이로 어림한 값이에요. 휴식년 오름은 출입할 수 없어요.',
  );

  /// 처음 로그인하면 뜨는 프로필 고르기 (웹 brand.ts 의 profilePicker)
  static const profilePicker = (
    title: '프로필을 골라 주세요',
    body: '오롬에서 나를 나타낼 펠트 친구예요.',
    confirm: '이 친구로 할게요',
    saving: '저장하는 중…',
    error: '저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.',
  );

  /// 탈퇴 (웹 brand.ts 의 deleteAccount · myPage.deleteTitle · deleteHelp)
  static const deleteAccount = (
    menu: '탈퇴하기',
    askTitle: '정말 탈퇴할까요?',
    askBody: '계정과 고른 프로필이 모두 지워지고, 되돌릴 수 없어요.',
    reauth: '본인 확인과 구글 연결 끊기를 위해 구글 로그인을 한 번 더 해요.',
    confirm: '탈퇴하기',
    cancel: '취소',
    leaving: '구글로 가는 중…',
    working: '탈퇴하는 중…',
    retry: '다시 시도',
    doneTitle: '탈퇴했어요',
    doneBody: '그동안 오롬과 함께해 주셔서 고마워요. 구글 계정의 연결된 앱에서도 빠졌어요.',
    doneNoGoogle: '그동안 오롬과 함께해 주셔서 고마워요. 구글 연결은 끊지 못했어요 — Google 계정 → 보안 → 타사 앱 및 서비스에서 직접 끊을 수 있어요.',
    doneClose: '확인',
  );

  /// 완등 도장 (웹 brand.ts 의 summit — 상세의 완등 버튼)
  static const summit = (
    mark: '완등 표시하기',
    done: '완등했어요',
    login: '로그인하고 완등 표시하기',
    loading: '완등 기록을 불러오는 중…',
    retry: '다시 불러오기',
    cancelAsk: '완등을 취소할까요?',
    cancelMaybeReview: '이 오름에 쓴 리뷰가 있으면 함께 지워져요.',
    cancelYes: '완등 취소',
    cancelNo: '그대로 두기',
  );

  /// 오름 리뷰 (웹 brand.ts 의 review — 상세의 리뷰 칸 · 마이 메뉴 리뷰 관리)
  static const review = (
    title: '리뷰',
    write: '리뷰 쓰기',
    edit: '고치기',
    remove: '지우기',
    removeAsk: '내 리뷰를 지울까요? 사진도 함께 지워져요.',
    removeYes: '지우기',
    removeNo: '취소',
    needLogin: '로그인하고 완등하면 리뷰를 쓸 수 있어요.',
    needSummit: '완등하면 리뷰를 쓸 수 있어요.',
    empty: '아직 리뷰가 없어요. 다녀온 이야기를 처음으로 남겨 보세요.',
    loading: '리뷰를 불러오는 중…',
    retry: '다시 불러오기',
    mine: '내 리뷰',
    edited: '고침',
    placeholder: '오름은 어땠나요? 길 · 풍경 · 준비물 이야기를 들려주세요.',
    addPhoto: '사진 추가',
    removePhoto: '사진 빼기',
    preparing: '사진 줄이는 중…',
    save: '올리기',
    saving: '올리는 중…',
    cancel: '취소',
  );

  /// "2026년 12월 4일 완등"
  static String summitDoneOn(String date) => '$date 완등';

  /// 오름 챗봇 (웹 brand.ts 의 chat)
  static const chat = (
    open: '돌하르방에게 묻기',
    title: '돌하르방에게 묻기',
    hello: '어서 오세요! 오름에 대해 무엇이든 물어보세요.',
    examples: ['지금 가볍게 오를 오름 추천해 줘', '새별오름 후기 블로그 링크 알려줘', '다랑쉬오름은 어떤 오름이야?'],
    placeholder: '오름에 대해 물어보세요',
    thinking: '돌하르방이 생각하는 중…',
    links: '후기 · 더 보기',
    note: 'AI 답이라 틀릴 수 있어요. 난이도 · 시간은 어림값이에요.',
    // 하루 3번 · 본인 키 (웹 brand.ts 와 같음)
    remaining: '오늘 남은 질문',
    usingKey: '내 Gemini 키로 묻는 중',
    forgetKey: '키 지우기',
    keyTitle: '오늘 질문 3번을 다 썼어요',
    keyBody: '내일 다시 3번 물을 수 있어요. 지금 더 물으려면 본인의 Gemini API 키를 넣어 주세요.',
    keyGet: 'Google AI Studio 에서 키 만들기',
    keyGetUrl: 'https://aistudio.google.com/apikey',
    keyPlaceholder: 'Gemini API 키 붙여 넣기',
    keySave: '키 넣기',
    keyInvalid: '키 모양이 맞지 않아요. 빈칸 없이 붙여 넣어 주세요.',
    keyNote: '키는 이 기기에만 저장돼요. 질문할 때 우리 서버를 거쳐 Gemini 에만 쓰이고, 서버에는 남지 않아요.',
  );
}
