// 화면 디자인 확인용 테스트 오름 데이터입니다. (서버를 아직 부르지 않습니다)
// 오름 이름과 대략의 위치는 실제를 따랐지만, 높이·시간·난이도·소개 글·편의 시설·휴식년 여부는
// 화면을 채우려고 어림해 적은 값이라 정확하지 않습니다. 3단계에서 서버 응답으로 바꾸고 이 파일은 지웁니다.
// 사진은 아직 없어서(imageUrl: null) 펠트 언덕 그림으로 대신 보여 줍니다.
import type { Oreum } from "./oreum";

type Row = Omit<Oreum, "imageUrl" | "description"> & { description?: string };

const rows: Row[] = [
  // 서쪽
  { id: "saebyeol", name: "새별오름", region: "제주시 애월읍", area: "서", lat: 33.3661, lng: 126.3577, elevation: 519, relativeHeight: 119, minutes: 40, difficulty: "normal", summary: "억새 물결과 노을이 아름다운 오름", parking: true, toilet: true, restricted: false },
  { id: "geum", name: "금오름", region: "제주시 한림읍", area: "서", lat: 33.3546, lng: 126.306, elevation: 427, relativeHeight: 178, minutes: 40, difficulty: "easy", summary: "분화구 안 작은 연못이 있는 오름", parking: true, toilet: false, restricted: false },
  { id: "jeoji", name: "저지오름", region: "제주시 한경면", area: "서", lat: 33.3494, lng: 126.27, elevation: 239, relativeHeight: 104, minutes: 40, difficulty: "easy", summary: "숲길이 포근한 마을 오름", parking: true, toilet: true, restricted: false },
  { id: "nokkome", name: "노꼬메오름", region: "제주시 애월읍", area: "서", lat: 33.3958, lng: 126.4044, elevation: 834, relativeHeight: 234, minutes: 100, difficulty: "hard", summary: "한라산을 마주 보는 높은 오름", parking: true, toilet: true, restricted: false },
  // 중산간
  { id: "eoseungsaeng", name: "어승생악", region: "제주시 해안동", area: "중산간", lat: 33.3955, lng: 126.494, elevation: 1169, relativeHeight: 350, minutes: 60, difficulty: "normal", summary: "한라산 자락에서 제주시가 내려다보이는 오름", parking: true, toilet: true, restricted: false },
  { id: "sangumburi", name: "산굼부리", region: "제주시 조천읍", area: "중산간", lat: 33.4344, lng: 126.692, elevation: 437, relativeHeight: 100, minutes: 30, difficulty: "easy", summary: "커다란 분화구를 둘러보는 산책길", parking: true, toilet: true, restricted: false },
  { id: "geomun", name: "거문오름", region: "제주시 조천읍", area: "중산간", lat: 33.4545, lng: 126.7171, elevation: 456, relativeHeight: 112, minutes: 120, difficulty: "normal", summary: "세계자연유산, 해설사와 걷는 숲 오름", parking: true, toilet: true, restricted: false },
  { id: "mulyeongari", name: "물영아리오름", region: "서귀포시 남원읍", area: "중산간", lat: 33.3726, lng: 126.6937, elevation: 508, relativeHeight: 128, minutes: 70, difficulty: "hard", summary: "계단 끝에 습지가 숨어 있는 오름", parking: true, toilet: true, restricted: false },
  // 동쪽
  { id: "darangshi", name: "다랑쉬오름", region: "제주시 구좌읍", area: "동", lat: 33.4777, lng: 126.8211, elevation: 382, relativeHeight: 227, minutes: 60, difficulty: "hard", summary: "오름의 여왕, 깊고 둥근 분화구", parking: true, toilet: true, restricted: false },
  { id: "yongnuni", name: "용눈이오름", region: "제주시 구좌읍", area: "동", lat: 33.4597, lng: 126.832, elevation: 248, relativeHeight: 88, minutes: 40, difficulty: "easy", summary: "부드러운 곡선의 오름 (휴식년)", parking: true, toilet: false, restricted: true },
  { id: "baegyagi", name: "백약이오름", region: "서귀포시 표선면", area: "동", lat: 33.4325, lng: 126.7936, elevation: 357, relativeHeight: 132, minutes: 40, difficulty: "normal", summary: "약초가 많아 붙은 이름, 넓은 굼부리", parking: true, toilet: false, restricted: false },
  { id: "ttarabi", name: "따라비오름", region: "서귀포시 표선면", area: "동", lat: 33.387, lng: 126.7493, elevation: 342, relativeHeight: 107, minutes: 50, difficulty: "normal", summary: "가을 억새가 출렁이는 오름의 여왕", parking: true, toilet: true, restricted: false },
  { id: "yeongjusan", name: "영주산", region: "서귀포시 표선면", area: "동", lat: 33.4031, lng: 126.8166, elevation: 326, relativeHeight: 176, minutes: 50, difficulty: "normal", summary: "천국의 계단이라 불리는 나무 계단", parking: true, toilet: false, restricted: false },
  { id: "jimibong", name: "지미봉", region: "제주시 구좌읍", area: "동", lat: 33.5076, lng: 126.9015, elevation: 166, relativeHeight: 160, minutes: 50, difficulty: "hard", summary: "가파르지만 우도와 성산이 한눈에", parking: true, toilet: false, restricted: false },
  { id: "seongsan", name: "성산일출봉", region: "서귀포시 성산읍", area: "동", lat: 33.4581, lng: 126.9425, elevation: 179, relativeHeight: 174, minutes: 50, difficulty: "normal", summary: "바다 위로 솟은 해돋이 오름", parking: true, toilet: true, restricted: false },
  // 북쪽
  { id: "dodubong", name: "도두봉", region: "제주시 도두동", area: "북", lat: 33.507, lng: 126.466, elevation: 65, relativeHeight: 55, minutes: 20, difficulty: "easy", summary: "비행기 뜨고 내리는 게 보이는 작은 오름", parking: true, toilet: true, restricted: false },
  { id: "sarabong", name: "사라봉", region: "제주시 건입동", area: "북", lat: 33.517, lng: 126.5434, elevation: 148, relativeHeight: 98, minutes: 30, difficulty: "easy", summary: "제주항 노을이 예쁜 동네 오름", parking: true, toilet: true, restricted: false },
  // 남쪽
  { id: "gunsan", name: "군산오름", region: "서귀포시 안덕면", area: "남", lat: 33.2541, lng: 126.3725, elevation: 335, relativeHeight: 90, minutes: 20, difficulty: "easy", summary: "차로 거의 올라가는 남쪽 바다 전망대", parking: true, toilet: false, restricted: false },
  { id: "songaksan", name: "송악산", region: "서귀포시 대정읍", area: "남", lat: 33.2, lng: 126.29, elevation: 104, relativeHeight: 99, minutes: 60, difficulty: "easy", summary: "바다를 끼고 한 바퀴 도는 둘레길", parking: true, toilet: true, restricted: false },
  { id: "gogeunsan", name: "고근산", region: "서귀포시 서호동", area: "남", lat: 33.2678, lng: 126.5245, elevation: 396, relativeHeight: 171, minutes: 40, difficulty: "normal", summary: "서귀포 앞바다와 범섬이 보이는 오름", parking: true, toilet: true, restricted: false },
];

export const SAMPLE_OREUMS: Oreum[] = rows.map((row) => ({
  ...row,
  imageUrl: null,
  description:
    row.description ??
    `${row.summary}. 정상까지 오르는 높이는 약 ${row.relativeHeight}m이고, 왕복 ${row.minutes}분 정도 걸려요. (화면 확인용 테스트 소개 글입니다)`,
}));
