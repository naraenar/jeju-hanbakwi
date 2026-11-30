// 화면 디자인 확인용 테스트 데이터입니다. (서버를 아직 부르지 않습니다)
// 장소 이름은 실제 제주 해안이지만, 이동 시간·거리·소개 글은 "애월읍에 있다"고 가정해 지어낸 값입니다.
// 사진은 picsum.photos 의 무작위 테스트 사진이라 바다 사진이 아닐 수 있습니다.
// 3단계에서 lib/api.ts 로 서버 응답을 받게 되면 이 파일은 지웁니다.
import type { CoastSpot, SunInfo } from "./coast";

const photo = (seed: string) => `https://picsum.photos/seed/badang-${seed}/800/600`;

// 기준 위치(테스트): 애월읍. 위치 찾기(F1)를 만들면 사용자의 실제 좌표로 바뀝니다.
export const SAMPLE_LOCATION = { label: "애월읍 근처", lat: 33.4636, lng: 126.3305 };

export const SAMPLE_SPOTS: CoastSpot[] = [
  {
    id: "handam", name: "한담해안산책로", kind: "해안도로",
    summary: "바위 사이로 이어지는 짧은 바닷가 산책길",
    imageUrl: photo("handam"), minutes: 4, km: 2.1,
    sunriseSpot: false, sunsetSpot: true, hasStreetView: true,
  },
  {
    id: "aewol-port", name: "애월항", kind: "포구",
    summary: "고깃배가 드나드는 조용한 항구 풍경",
    imageUrl: photo("aewol"), minutes: 6, km: 3.5,
    sunriseSpot: true, sunsetSpot: false, hasStreetView: true,
  },
  {
    id: "gwakji", name: "곽지해수욕장", kind: "해변",
    summary: "맑은 물빛과 용천수 노천탕이 있는 해변",
    imageUrl: photo("gwakji"), minutes: 7, km: 4.2,
    sunriseSpot: false, sunsetSpot: true, hasStreetView: true,
  },
  {
    id: "gonae", name: "고내포구", kind: "포구",
    summary: "작은 방파제 너머로 바다가 탁 트이는 포구",
    imageUrl: null, minutes: 9, km: 5.8,
    sunriseSpot: false, sunsetSpot: false, hasStreetView: false,
  },
  {
    id: "iho", name: "이호테우 말등대", kind: "등대",
    summary: "빨간 말과 하얀 말 모양의 등대 한 쌍",
    imageUrl: photo("iho"), minutes: 16, km: 11.3,
    sunriseSpot: false, sunsetSpot: true, hasStreetView: true,
  },
  {
    id: "hyeopjae", name: "협재해수욕장", kind: "해변",
    summary: "비양도가 보이는 에메랄드빛 얕은 바다",
    imageUrl: photo("hyeopjae"), minutes: 18, km: 12.4,
    sunriseSpot: false, sunsetSpot: true, hasStreetView: true,
  },
  {
    id: "geumneung", name: "금능해수욕장", kind: "해변",
    summary: "야자수와 하얀 모래, 노을이 예쁜 해변",
    imageUrl: photo("geumneung"), minutes: 19, km: 13.0,
    sunriseSpot: false, sunsetSpot: true, hasStreetView: false,
  },
  {
    id: "yongduam", name: "용두암", kind: "해안 절경",
    summary: "용이 머리를 든 모양의 검은 바위",
    imageUrl: photo("yongduam"), minutes: 22, km: 15.6,
    sunriseSpot: true, sunsetSpot: false, hasStreetView: true,
  },
  {
    id: "sinchang", name: "신창 풍차해안", kind: "해안도로",
    summary: "바다 위 풍차를 따라 달리는 해안 드라이브길",
    imageUrl: photo("sinchang"), minutes: 28, km: 20.1,
    sunriseSpot: false, sunsetSpot: true, hasStreetView: true,
  },
];

/** 해 카드 테스트 값. 진짜로는 서버가 기준 위치와 오늘 날짜로 계산해 줍니다. */
export const SAMPLE_SUNSET: SunInfo = {
  type: "sunset",
  time: "18:12",
  remainingMinutes: 64,
  next: { type: "sunrise", time: "07:21" },
};

export const SAMPLE_SUNRISE: SunInfo = {
  type: "sunrise",
  time: "07:21",
  remainingMinutes: 25,
  next: { type: "sunset", time: "18:12" },
};
