# API 명세 — 제주 한 바퀴

웹(Next.js)과 앱(Flutter)이 함께 쓰는 약속입니다. 서버(FastAPI)는 이 문서대로 응답합니다.

- 로컬 주소: `http://localhost:8000` (안드로이드 에뮬레이터에서는 `http://10.0.2.2:8000`)
- 직접 눌러 보기: `http://localhost:8000/docs`
- 모든 응답은 JSON, 오류는 `{ "detail": "설명" }`
- 로그인이 필요한 주소는 `Authorization: Bearer <Supabase 액세스 토큰>` 헤더가 있어야 하고, 없거나 틀리면 `401`

## 자료 모양

### Spot (관광지)

```json
{
  "id": 1,
  "title": "성산일출봉",
  "category": "관광지",
  "area": "동부",
  "address": "제주특별자치도 서귀포시 성산읍 일출로 284-12",
  "lat": 33.4581,
  "lng": 126.9426,
  "image_url": null,
  "image_credit": null,
  "image_source_url": null,
  "overview": "긴 소개 글",
  "one_liner": "한 줄 소개",
  "theme_tags": ["오름", "바다", "사진"],
  "indoor": false
}
```

- `image_url` 은 `null` 일 수 있습니다(화면은 대체 그림을 보여 줍니다). 값이 있으면 항상 `http` 로 시작하는 완성된 주소입니다. 우리 서버에 있는 사진은 요청이 들어온 서버 주소가 앞에 붙어 옵니다(예: `http://localhost:8000/photos/S001.jpg`, 에뮬레이터에서는 `http://10.0.2.2:8000/photos/S001.jpg`).
- `image_credit` 은 사진의 저작자와 라이선스입니다(예: `"홍길동 · CC BY-SA 4.0"`). 값이 있으면 **상세 화면의 사진 아래에 반드시 보여 줍니다.** `image_source_url` 이 있으면 그 글자를 원본 쪽으로 가는 링크로 만듭니다. 둘 다 `null` 일 수 있습니다.
- `category`: 관광지 · 문화시설 · 축제 · 레포츠 · 쇼핑 · 음식점
- `area`: 제주시 · 서귀포시 · 동부 · 서부

### Itinerary (일정)

```json
[
  {
    "day": 1,
    "date": "2026-12-01",
    "weather": "비",
    "items": [
      { "time": "오전", "spot_id": 12, "title": "아쿠아플라넷 제주", "reason": "비가 와도 즐길 수 있는 실내 코스" }
    ]
  }
]
```

- `time`: 오전 · 점심 · 오후 · 저녁
- `date`, `weather` 는 `null` 일 수 있습니다.

### Oreum (오름) — 오롬

```json
{
  "id": 86,
  "name": "다랑쉬",
  "city": "제주시",
  "region": "제주시 구좌읍",
  "area": "동",
  "address": "제주특별자치도 제주시 구좌읍 세화리 산6",
  "lat": 33.475208,
  "lng": 126.819862,
  "location_source": "public",
  "elevation": 382.4,
  "relative_height": 227.0,
  "area_m2": 800463.0,
  "shape": "원형",
  "description": "긴 소개 글",
  "image_url": null,
  "image_credit": null,
  "image_source_url": null,
  "parking": null,
  "toilet": null,
  "restricted": false,
  "difficulty": "hard",
  "trail_km": 1.7,
  "minutes": 60
}
```

- 공공데이터 [제주특별자치도_오름현황](https://www.data.go.kr/data/15043497/fileData.do)의 오름 **368곳 모두**가 들어 있습니다. 출처는 `data/public/README.md`.
- `id` 는 오름현황의 연번(숫자)입니다. 같은 이름의 오름이 여러 곳(예: 알오름 3곳) 있어서 이름을 id 로 쓰지 않습니다.
- `lat`, `lng` 는 `null` 일 수 있습니다(368곳 중 250곳에 위치가 있음). `null` 이면 지도에 그리지 않고 목록·검색에만 보여 줍니다.
- `location_source` 는 위치를 어디서 가져왔는지입니다. 위치가 없으면 `null`.
  - `public`(110곳): 공공데이터 오름요약설명 · 서귀포시 이용가능오름현황
  - `osm`(137곳): OpenStreetMap 봉우리 중 이름이 같고 높이가 표고와 20m 안으로 맞는 곳. **화면의 지도 가까이에 "© OpenStreetMap contributors" 출처를 한 번 보여 줍니다(오름마다 적지 않아도 됨).**
  - `manual`(3곳): 어디에도 위치가 없는 유명한 오름에 우리가 넣은 대략의 위치
- `area`: 동 · 서 · 남 · 북 · 중산간 — 읍·면으로 정하고, 표고 600m 이상은 중산간입니다.
- `elevation`(표고)은 바다 수면에서 정상까지, `relative_height`(비고)는 기슭에서 정상까지 실제로 오르는 높이(m), `area_m2` 는 면적(㎡)입니다.
- `shape`: 말굽형 · 원추형 · 원형 · 복합형 (괄호 안에 방향 등이 붙기도 함)
- `parking`, `toilet` 은 모르면 `null` 입니다(서귀포시 자료에 있는 곳만 값이 있음). 화면은 "정보 없음"으로 보여 줍니다.
- `restricted` 가 `true` 이면 휴식년(출입 금지)입니다.
- `image_url`, `image_credit`, `image_source_url` 은 Spot 과 같은 규칙입니다(`null` 이면 대체 그림).
- **`difficulty` · `trail_km` · `minutes` 는 서버가 비고 · 면적 · 표고로 계산한 어림값**입니다. 화면에 "어림"이라고 함께 보여 줍니다.
  - `difficulty`: `easy`(쉬움) · `normal`(보통) · `hard`(어려움)
    - 쉬움: 비고 80m 미만, 또는 비고 100m 미만이면서 완만함
    - 어려움: 비고 250m 이상, 또는 비고 150m 이상이면서 가파름
    - 보통: 그 밖 / 표고 800m 이상이면 한 단계 올림
  - `trail_km`: 왕복 탐방 거리(km), `minutes`: 왕복 탐방 시간(분, 5분 단위)
  - 계산식은 `api/services/oreum_grade.py` 맨 위에 있습니다.

## 주소 목록

| 방법 | 주소 | 로그인 | 설명 |
|---|---|---|---|
| GET | `/health` | - | `{ "status": "ok" }` |
| GET | `/status` | - | 무엇이 연결됐는지 (운영 확인용) |
| GET | `/meta` | - | 화면에서 쓰는 선택지 |
| GET | `/spots` | - | 관광지 목록 |
| GET | `/spots/{id}` | - | 관광지 한 곳 (없으면 404) |
| GET | `/oreums` | - | 오름 목록 (검색 · 쪽 · 난이도로 거르기) |
| GET | `/oreums/{id}` | - | 오름 한 곳 (없으면 404) |
| GET | `/oreums/{id}/reviews` | - | 그 오름의 리뷰 (최신순, `limit` · `offset` 으로 나눠 받기, 전체 개수는 `X-Total-Count` 머리글) |
| GET | `/oreum-courses` | - | 난이도별 등산 코스 (단계 → 쪽 → 오름) |
| GET | `/map-spots` | - | 지도 장식 추천 (억새 · 말 · 동백꽃 · 비행기) |
| GET | `/sun-times` | - | 오늘 · 내일 해돋이 · 해넘이 시각과 그 무렵 날씨 (일출 · 일몰 명소 추천) |
| POST | `/chat` | - | 오름 챗봇 (오름 추천 · 이야기 · 실제 후기 링크) |
| GET | `/weather` | - | 제주시·서귀포시 오늘부터 4일 날씨 |
| POST | `/agent/plan` | - | AI 일정 짜기 |
| GET | `/me` | 필요 | 로그인한 사용자 |
| DELETE | `/me` | 필요 | 탈퇴 — 내 계정과 내 데이터를 지움 |
| GET | `/me/admin` | 필요 | 내가 관리자인지 |
| DELETE | `/admin/reviews/{review_id}` | 관리자 | 아무 리뷰나 지우기 |
| GET | `/admin/admins` | 관리자 | 관리자 목록 |
| POST | `/admin/admins` | 관리자 | 관리자 추가 (이메일) |
| DELETE | `/admin/admins/{email}` | 관리자 | 관리자 삭제 |
| GET | `/admin/oreums` | 관리자 | 오름 전체 (숨긴 것 포함) |
| POST | `/admin/oreums` | 관리자 | 오름 추가 |
| PUT | `/admin/oreums/{oreum_id}` | 관리자 | 오름 정보 고치기 |
| DELETE | `/admin/oreums/{oreum_id}` | 관리자 | 오름 숨기기 (지우지 않음) |
| POST | `/admin/oreums/{oreum_id}/restore` | 관리자 | 숨긴 오름 다시 보이기 |
| GET | `/admin/map-spots` | 관리자 | 지도 추천 전부 |
| POST | `/admin/map-spots` | 관리자 | 지도 추천 넣기 |
| PUT | `/admin/map-spots/{spot_id}` | 관리자 | 지도 추천 고치기 |
| DELETE | `/admin/map-spots/{spot_id}` | 관리자 | 지도 추천 지우기 |
| POST | `/admin/map-spots/draft` | 관리자 | AI(Gemini) 문구 초안 |
| GET | `/me/summits` | 필요 | 내가 완등한 오름 목록 |
| PUT | `/me/summits/{oreum_id}` | 필요 | 완등 표시 |
| DELETE | `/me/summits/{oreum_id}` | 필요 | 완등 취소 |
| GET | `/me/reviews` | 필요 | 내가 쓴 리뷰 목록 |
| GET | `/me/reviews/{oreum_id}` | 필요 | 그 오름에 내가 쓴 리뷰 |
| PUT | `/me/reviews/{oreum_id}` | 필요 | 리뷰 쓰기 · 고치기 |
| DELETE | `/me/reviews/{oreum_id}` | 필요 | 리뷰 지우기 |
| GET | `/me/favorites` | 필요 | 찜한 관광지 목록 |
| POST | `/me/favorites` | 필요 | 찜 추가 |
| DELETE | `/me/favorites/{spot_id}` | 필요 | 찜 삭제 |
| GET | `/me/trips` | 필요 | 저장한 일정 목록 |
| POST | `/me/trips` | 필요 | 일정 저장 |
| DELETE | `/me/trips/{id}` | 필요 | 일정 삭제 |

### GET /status

배포한 뒤 문제가 생기면 가장 먼저 여는 주소입니다. 키 값은 나오지 않고 "있다/없다"만 나옵니다.

```json
{ "database": "ok", "spots": 68, "ai": "ai", "login": "on", "photos": 55 }
```

- `database`: `ok` 또는 `error`(DB 주소·키가 틀렸거나 테이블이 없음). `error` 면 `spots` 는 `null`.
- `spots`: 관광지 수. `0` 이면 데이터를 아직 넣지 않은 것.
- `ai`: `ai`(AI 키가 있어 AI 로 일정을 짬) 또는 `rule`(키가 없어 규칙으로만 짬).
- `login`: `on` 또는 `off`(Supabase 설정이 비어 있음).
- `photos`: 서버에 들어 있는 사진 수.

### GET /meta

```json
{
  "themes": ["바다", "오름", "숲", "폭포", "박물관", "체험", "카페", "시장", "역사", "아이와", "사진", "드라이브"],
  "areas": ["제주시", "서귀포시", "동부", "서부"],
  "categories": ["관광지", "문화시설", "축제", "레포츠", "쇼핑", "음식점"]
}
```

### GET /spots

쿼리(모두 선택):

| 이름 | 예 | 뜻 |
|---|---|---|
| `q` | `폭포` | 이름·한 줄 소개에서 찾기 |
| `theme` | `바다` | 테마 태그 하나 |
| `area` | `동부` | 지역 |
| `category` | `관광지` | 분류 |
| `indoor` | `true` / `false` | 실내 / 실외 |
| `page` | `1` | 쪽 번호(1부터) |
| `size` | `20` | 한 쪽 개수(1~50, 기본 20) |

응답:

```json
{ "items": [ Spot, ... ], "total": 42, "page": 1, "size": 20 }
```

### GET /oreums

쿼리(모두 선택):

| 이름 | 예 | 뜻 |
|---|---|---|
| `q` | `애월` | 이름 · 지역 · 주소에서 찾기 ('오름' 글자와 빈칸은 무시). 이름이 맞는 곳이 먼저 |
| `area` | `동` | 동 · 서 · 남 · 북 · 중산간 |
| `difficulty` | `easy` | easy · normal · hard |

응답: 쪽을 나누지 않고 맞는 오름을 모두 돌려줍니다(검색어가 없으면 이름 가나다순).

```json
{ "items": [ Oreum, ... ], "total": 368 }
```

### GET /oreum-courses

난이도별 등산 코스. 쉬움 → 보통 → 어려움 단계마다, 섬 안의 쪽(동 · 서 · 남 · 북 · 중산간 순)으로 나누고,
쪽 안에서는 짧게 걸리는 오름부터 늘어놓습니다. "쉬운 단계부터 차례로 올라가 보기"용입니다.

```json
{
  "levels": [
    {
      "difficulty": "easy",
      "label": "쉬움",
      "guide": "이 단계가 어떤 오름인지 설명",
      "total": 200,
      "areas": [
        {
          "area": "동",
          "oreums": [
            { "id": 3, "name": "가메옥", "region": "제주시 구좌읍", "relative_height": 28.0, "trail_km": 0.3, "minutes": 10, "has_location": false }
          ]
        }
      ]
    }
  ]
}
```

- 오름이 하나도 없는 쪽은 `areas` 에 나오지 않습니다. `has_location` 이 `false` 면 지도에 위치가 없는 오름입니다.

### GET /map-spots (지도 추천)

지도 위 장식(억새 · 말 · 동백꽃 · 비행기)을 누르면 뜨는 오름 추천 카드입니다. 관리자가 `/admin` 에서 고칩니다(`011_map_spots.sql`, 처음 4곳이 들어 있음).

```json
[
  { "id": 1, "art": "grass", "oreum_id": 224, "tag": "억새 산책 추천", "title": "용눈이오름에 억새 보러 가요",
    "body": "부드러운 곡선 능선을 따라 …", "tip": "완만한 길이라 왕복 1시간쯤이에요" }
]
```

- `art`: `grass`(억새) · `horse`(말) · `camellia`(동백꽃) · `canola`(유채꽃) · `crater`(분화구) · `plane`(비행기). 그림은 화면에 미리 그려 둔 것 중에서 고릅니다.
  - 억새 · 말 · 동백꽃은 그 오름 곁(점의 오른쪽 위)에 그립니다. 같은 그림을 여러 오름에 둘 수 있습니다.
  - 비행기는 늘 북쪽 바다 → 제주공항으로 날아오는 한 대라 **하나만** 둘 수 있고, 카드는 그 오름을 권합니다.
- 먼저 넣은 순서(`id`). 숨긴 오름(`hidden`)의 추천은 빠집니다. 위치가 없는 오름은 화면이 그리지 않습니다.
- "지도에서 ○○ 보기" · 닫기 문구는 화면이 오름 이름으로 만듭니다.

### 지도 추천 편집 (관리자)

- `GET /admin/map-spots` → 위와 같은 모양, 숨긴 오름의 추천까지 모두.
- `POST /admin/map-spots` 요청 `{ "art", "oreum_id", "tag", "title", "body", "tip" }` → `201` 만든 추천
- `PUT /admin/map-spots/1` 같은 요청 → `200` 고친 추천. 없으면 `404` `{ "detail": "지도 추천을 찾을 수 없어요." }`
- `DELETE /admin/map-spots/1` → `204` (추천에는 사용자 기록이 없어 정말 지웁니다). 없으면 `404`.
- 규칙이 맞지 않으면 `422` `{ "detail": "이유" }`:
  - 문구는 모두 앞뒤 빈칸을 빼고 1자 이상, `tag` 20자 · `title` 40자 · `body` 160자 · `tip` 40자까지
  - `oreum_id` 는 있는(숨기지 않은) 오름. `art` 가 네 가지 밖이면 FastAPI 기본 `422`.
- 비행기가 이미 있는데 또 비행기를 넣거나 다른 추천을 비행기로 바꾸면 `409` `{ "detail": "비행기는 하나만 둘 수 있어요." }`

### POST /admin/map-spots/draft (관리자: AI 문구 초안)

- 요청 `{ "art": "grass", "oreum_id": 224 }` → `200` `{ "tag", "title", "body", "tip" }` — 저장하지 않고 초안만 줍니다. 관리자가 고쳐서 저장합니다.
- 서버가 우리 DB 의 오름 정보(이름 · 지역 · 높이 · 소개)와 그림 뜻을 Gemini 에 주고, 위 길이에 맞춰 자릅니다. 그림은 AI 가 만들지 않습니다.
- 없는 오름이면 `404` `{ "detail": "오름을 찾을 수 없습니다." }`
- Gemini 키가 없거나 응답이 없으면 `503`, 답을 읽지 못하면 `502` — 둘 다 `{ "detail": "AI 초안을 만들지 못했어요. 직접 적어 주세요." }`

### GET /sun-times

일출 · 일몰 명소 추천에 쓰는 오늘 · 내일의 해돋이 · 해넘이 시각과, **그 시각 무렵의 날씨 · 기온**입니다.
지금이 해돋이 쪽인지 해넘이 쪽인지, 남은 시간이 얼마인지는 화면이 사용자의 지금 시각으로 계산합니다.

- 자료: [Open-Meteo](https://open-meteo.com/) (무료, 키 없음). 10분 동안은 다시 묻지 않습니다.
- 해돋이는 동쪽 성산(33.4581, 126.9426), 해넘이는 서쪽 수월봉(33.2956, 126.1628) 기준 — 명소가 있는 쪽입니다.
- 시각은 한국 시간 `"HH:MM"`. 날씨는 그 시각이 든 시간(예: 07:21 → 07시)의 예보입니다.

```json
{
  "days": [
    {
      "date": "2026-12-02",
      "sunrise": "07:21",
      "sunset": "17:24",
      "sunrise_weather": { "sky": "clear", "label": "맑음", "temp_c": 3.1 },
      "sunset_weather": { "sky": "cloudy", "label": "흐림", "temp_c": 9.4 }
    },
    { "date": "2026-12-03", "sunrise": "07:22", "sunset": "17:24", "sunrise_weather": { ... }, "sunset_weather": { ... } }
  ]
}
```

- `days` 는 오늘(한국 날짜)과 내일, 두 날입니다. 해가 진 뒤에는 내일 해돋이를 씁니다.
- `sky`: `clear`(해를 볼 수 있음: 맑음 · 대체로 맑음 · 구름 조금) · `cloudy`(흐림 · 안개) · `rain`(이슬비 · 비 · 소나기 · 눈 · 뇌우). `cloudy` · `rain` 이면 화면은 명소 대신 다른 오름을 추천합니다.
- `label`: 날씨 이름(한글). `temp_c`: 기온(℃, 소수 첫째 자리).
- 날씨 서비스가 응답하지 않으면 `503` `{ "detail": "해돋이 · 해넘이 정보를 잠시 가져올 수 없습니다." }`. 화면은 이때 추천 카드를 감춥니다.

### POST /chat

오름 챗봇. 지금 상황에 맞는 오름 추천, 오름 이야기 · 정보, 블로그 · 유튜브 · SNS 에 올라온 실제 후기 링크를 묻고 답합니다.
서버가 Gemini(`GEMINI_API_KEY`)에 **우리 DB 의 오름 목록 · 지금 한국 시각 · 오늘 해돋이 · 해넘이 무렵 날씨**를 함께 주고, Google 검색을 쓰게 합니다.

요청 (대화 전체를 화면이 들고 있다가 보냅니다. 서버는 대화를 저장하지 않습니다):

```json
{ "messages": [
  { "role": "user", "text": "오늘 오후에 아이랑 가볍게 오를 오름 있을까?" },
  { "role": "model", "text": "…" },
  { "role": "user", "text": "거기 후기 링크도 줘" }
] }
```

- `role`: `user`(사용자) · `model`(챗봇). 마지막은 `user`. 1~12개, `text` 는 1~500자.
- 머리글 `X-Gemini-Key`(선택): 사용자 **본인의 Gemini API 키**. 있으면 서버 키 대신 이 키로 Gemini 를 부릅니다.
  서버는 이 키를 저장하거나 기록하지 않고, 이번 요청에만 씁니다. (화면은 Gemini 를 직접 부르지 않으므로 서버를 거칩니다)
  - 질문 횟수 제한(서버 키로는 **하루 3번**, 한국 날짜 기준)은 **화면이 기기에 세어** 지킵니다. 서버는 세지 않습니다.
    3번을 다 쓰면 화면은 본인 키를 받아 이 머리글로 보냅니다.

응답:

```json
{
  "reply": "「새별오름」은 왕복 35분이라 …",
  "oreums": [ { "id": 214, "name": "새별오름" } ],
  "links": [ { "title": "네이버 블로그에서 새별오름 후기 찾기", "url": "https://search.naver.com/search.naver?where=blog&query=…" } ]
}
```

- `reply`: 답 글. 오름 이름은 「」 로 감쌉니다. AI 가 글 안에 쓴 주소(URL)는 지웁니다.
- `oreums`: 답에 나온 오름 중 **DB 에 있는 오름만**(최대 5곳). 화면은 눌러서 상세를 엽니다. AI 가 지어낸 오름은 카드로 만들지 않습니다.
- `links`: AI 가 지어낸 주소는 넣지 않습니다. 두 가지만 이 순서로 담습니다.
  1. Google 검색에서 **실제로 찾은 쪽**(최대 5개, 같은 주소는 한 번). `title` 은 사이트 이름, `url` 은 Google 을 거쳐 그 쪽으로 가는 주소.
     무료 등급 키는 검색 할당량이 없어(429) 검색 없이 답하므로, 이때는 없습니다. (한 번 429 가 나면 10분 동안 검색을 켜지 않음)
  2. 마지막 질문이 후기 · 링크 · 블로그 · 유튜브 · 영상 · 인스타 · SNS 를 물으면, 그 질문에 나온 오름(없으면 답의 첫 오름) 하나의
     **네이버 블로그 · 유튜브 · 인스타그램 검색 페이지**(3개). 서버가 규칙으로 만든 주소입니다.
  - 그 밖의 질문이면 `[]`.
- 모델: `gemini-3.5-flash-lite` (`services/gemini.py`).
- 키가 없거나 Gemini 가 응답하지 않으면 `503` `{ "detail": "챗봇이 잠시 쉬고 있어요. 조금 뒤에 다시 물어봐 주세요." }`.
- `X-Gemini-Key` 의 키를 Gemini 가 받지 않으면(틀린 키 · 권한 없음, Gemini 의 400 · 401 · 403) `400`
  `{ "detail": "입력한 Gemini API 키를 쓸 수 없어요. 키를 다시 확인해 주세요." }`. 100자가 넘는 키도 같은 `400`.

### GET /weather

```json
{
  "rainy_today": true,
  "message": "오늘 제주는 비 소식이 있어요. 실내 코스를 추천해요.",
  "areas": [
    {
      "area": "제주시",
      "days": [
        { "date": "2026-12-01", "label": "비", "icon": "rain", "temp_min": 8.1, "temp_max": 12.4, "rain_prob": 80 }
      ]
    },
    { "area": "서귀포시", "days": [ ... ] }
  ]
}
```

- `icon`: `sun` · `cloud` · `rain` · `snow` · `fog`
- `days` 는 오늘부터 4일. 날씨 서비스가 응답하지 않으면 `503`.

### POST /agent/plan

요청:

```json
{ "message": "부모님과 2박 3일, 많이 걷지 않는 코스", "days": 2, "companions": "부모님", "start_date": "2026-12-01" }
```

- `message` 필수(1~500자). `days` 1~3(기본 2). `companions`, `start_date` 는 선택.

응답:

```json
{
  "mode": "ai",
  "answer": "짧은 설명 글",
  "itinerary": [ ... Itinerary ... ],
  "sources": [ Spot, ... ]
}
```

- `mode`: `ai`(AI 가 짠 일정) 또는 `rule`(AI 를 쓸 수 없을 때 규칙으로 짠 일정). 화면은 `rule` 일 때 "간단 추천" 표시를 붙입니다.
- `sources` 는 일정에 나온 관광지입니다. 일정의 `spot_id` 는 항상 `sources` 안에 있습니다.
- 하루 안의 항목은 오전 → 점심 → 오후 → 저녁 순으로 옵니다.
- 글에서 말한 관광지는 먼저 넣습니다(규칙 방식은 하루 3곳까지). 다 넣지 못하면 `answer` 에 넣지 못한 곳을 적어 줍니다.

### GET /me

```json
{ "id": "사용자 UUID", "email": "user@example.com" }
```

### DELETE /me (탈퇴)

- 요청 본문 없음. 지울 사람은 토큰으로 확인한 사용자뿐입니다(다른 사람 ID 를 받지 않음).
- 머리글 `X-Google-Token: <구글 액세스 토큰>` (선택): 있으면 서버가 계정을 지우기 전에 구글에 "이 앱 연결 끊기"(revoke)를 요청해,
  구글 계정의 "연결된 앱" 목록에서도 빠집니다. 화면은 탈퇴 직전에 구글 로그인을 한 번 더 거쳐 받은 새 토큰(Supabase 세션의 `provider_token`)을 보냅니다.
  연결 끊기에 실패해도(토큰 만료 등) 탈퇴는 그대로 진행합니다. 탈퇴를 막으면 사용자가 계정을 지울 길이 없어지기 때문입니다.
- → `200` `{ "google_disconnected": true }` — 구글 연결까지 끊었으면 `true`, 토큰이 없었거나 끊지 못했으면 `false`.
  로그인 계정이 지워지고, 찜 · 저장한 일정은 DB 가 함께 지웁니다(`on delete cascade`).
- 토큰이 없거나 틀리면 `401`, 계정을 지우지 못하면 `502` `{ "detail": "탈퇴를 처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요." }`
- 화면은 `200` 을 받으면 이 기기의 로그인 정보도 지웁니다(로그아웃).
- `my-jeju` 브랜치 서버에는 `/me` 중 이 주소와 관리자 확인(`/me/admin`) · 완등(`/me/summits`) · 리뷰(`/me/reviews`)만 있습니다.

### GET /me/admin (관리자 확인)

- → `200` `{ "is_admin": true }` — 관리자가 아니면 `false`. 화면은 `true` 일 때만 계정 메뉴에 "관리자"를 보여 줍니다.
- 관리자: 주인 관리자(서버 설정 `OWNER_EMAIL`, 지울 수 없음) 또는 `admins` 표에 이메일이 있는 사람. 토큰으로 확인한 이메일만 봅니다(대소문자 무시).
- 관리자만 쓰는 주소(`/admin/...`, 다음 단계)는 관리자가 아니면 `403` `{ "detail": "관리자만 쓸 수 있어요." }`.
  화면에서 메뉴를 숨기는 것은 편의일 뿐이고, 막는 것은 서버입니다.

### DELETE /admin/reviews/{review_id} (관리자: 리뷰 지우기)

- 리뷰 번호(`Review.id`)로 누구의 리뷰든 지웁니다. 그 리뷰의 사진도 보관함에서 지웁니다(실패해도 리뷰는 지운 것으로 봄).
- → `204` (본문 없음). 없는 번호면 `404` `{ "detail": "리뷰를 찾을 수 없습니다." }` — 다른 관리자가 먼저 지웠을 때 화면이 알 수 있게.
- 로그인 안 했으면 `401`, 관리자가 아니면 `403`. 완등 기록은 그대로 둡니다(리뷰만 지움).

### 관리자 계정 (관리자)

관리자는 누구나 다른 관리자를 넣고 뺄 수 있습니다. 이메일은 소문자로 바꿔 저장 · 비교합니다.
그 이메일로 아직 가입하지 않았어도 넣을 수 있습니다(그 사람이 구글로 로그인하는 순간부터 관리자).

- `GET /admin/admins` → `{ "owner": "주인@example.com", "admins": [ { "email": "a@example.com", "added_by": "주인@example.com", "created_at": "..." } ] }`
  `admins` 는 먼저 넣은 순서. 주인 관리자는 `owner` 에만 있고 목록에는 없습니다(지울 수 없으므로).
- `POST /admin/admins` 요청 `{ "email": "a@example.com" }` → `201` 넣은 관리자 한 줄
  - 이메일 모양이 아니면 `422` `{ "detail": "이메일 주소를 확인해 주세요." }`
  - 이미 관리자(주인 포함)면 `409` `{ "detail": "이미 관리자예요." }`
- `DELETE /admin/admins/a@example.com` → `204`
  - 주인 관리자는 `409` `{ "detail": "주인 관리자는 뺄 수 없어요." }`
  - 나 자신은 `409` `{ "detail": "나 자신은 뺄 수 없어요. 다른 관리자에게 부탁해 주세요." }` (실수로 내 권한을 잃지 않게)
  - 목록에 없으면 `404` `{ "detail": "관리자 목록에 없어요." }`

### 오름 정보 편집 (관리자)

오름은 **지우지 않고 숨깁니다.** 완등 기록 · 리뷰가 달린 오름을 지우면 사용자 기록이 함께 사라지기 때문입니다.
숨긴 오름(`oreums.hidden = true`, `010_oreums_hidden.sql`)은 누구나 보는 주소(`/oreums`, `/oreums/{id}`, `/oreum-courses`, 대화 추천)에서 빠지고,
그 오름에는 새 완등 · 리뷰를 남길 수 없습니다(`404`). 기록은 DB 에 그대로 남아 다시 보이게 하면 돌아옵니다.

- `GET /admin/oreums` → `{ "items": [Oreum + "hidden"], "total": 368 }` — 숨긴 것까지 모두, 이름 가나다순. 검색은 화면이 합니다.
- `POST /admin/oreums` 요청 OreumInput → `201` 만든 오름(Oreum + `hidden: false`). `id` 는 서버가 정합니다(지금 가장 큰 연번 + 1).
- `PUT /admin/oreums/86` 요청 OreumInput → `200` 고친 오름. 없는 번호면 `404` `{ "detail": "오름을 찾을 수 없습니다." }`
- `DELETE /admin/oreums/86` → `204` 숨김(이미 숨겼어도 `204`). `POST /admin/oreums/86/restore` → `200` 다시 보이는 오름. 없는 번호면 `404`.
- 난이도 · 거리 · 시간은 여기서도 서버가 계산합니다(입력받지 않음).

OreumInput — Oreum 에서 `id` · 계산값을 뺀 칸:

```json
{
  "name": "다랑쉬", "city": "제주시", "region": "제주시 구좌읍", "area": "동",
  "address": "", "lat": 33.475208, "lng": 126.819862, "location_source": "public",
  "elevation": 382.4, "relative_height": 227.0, "area_m2": 800463.0,
  "shape": "원형", "description": "",
  "image_url": null, "image_credit": null, "image_source_url": null,
  "parking": null, "toilet": null, "restricted": false
}
```

규칙이 맞지 않으면 `422` `{ "detail": "이유" }` (한 번에 하나):
- 이름 1~30자(앞뒤 빈칸 뺌), `city` 는 제주시 · 서귀포시, `region` 은 `city` 로 시작, `area` 는 동 · 서 · 남 · 북 · 중산간
- 표고 · 비고 · 면적은 0 이상, 비고는 표고보다 클 수 없음
- 위치는 `lat` · `lng` 둘 다 있거나 둘 다 없음. 있으면 제주 안(위도 33.0~33.7, 경도 126.0~127.0).
  위치가 있는데 `location_source` 가 없으면 `manual`, 위치가 없으면 `location_source` 는 `null` 로 저장
- `description` 2000자까지. `image_url` · `image_source_url` 은 `https://` 로 시작
- 타입이 틀린 요청(숫자 칸에 글자 등)은 FastAPI 기본 `422`(detail 이 목록)

### 완등 (오롬)

오름에 올랐다고 표시하는 스탬프입니다. 한 사람이 한 오름에 한 번만 표시합니다. 지울 · 고칠 사람은 토큰으로 확인한 사용자뿐입니다.

- `GET /me/summits` → `[ { "oreum_id": 86, "created_at": "2026-12-04T03:00:00+00:00" }, ... ]` (최근에 완등한 순)
- `PUT /me/summits/86` (본문 없음) → `200` `{ "oreum_id": 86, "created_at": "..." }`
  - 이미 완등했으면 처음 완등한 때를 그대로 돌려줍니다(두 번 눌러도 같은 결과).
  - 없는 오름이면 `404` `{ "detail": "오름을 찾을 수 없습니다." }`. 휴식년 오름도 표시할 수 있습니다(예전에 올랐을 수 있으므로).
- `DELETE /me/summits/86` → `204` (본문 없음). 완등하지 않은 오름이어도 `204`.
- 로그인하지 않았으면 셋 다 `401`. 탈퇴하면 완등 기록도 DB 가 함께 지웁니다(`on delete cascade`).

### 리뷰 (오롬)

오름을 다녀온 이야기입니다. **모두에게 공개**되고, **완등한 오름에만** 한 사람이 **하나** 씁니다(다시 쓰면 고치기).
완등을 취소하면 그 오름의 내 리뷰와 사진도 함께 지워집니다.

```json
{
  "id": 7,
  "oreum_id": 86,
  "nickname": "오름산책러",
  "profile_icon": "haenyeo",
  "body": "정상에서 본 분화구가 정말 둥글어요. 바람이 세니 겉옷 챙기세요.",
  "photos": ["https://<프로젝트>.supabase.co/storage/v1/object/public/review-photos/<사용자>/86/3f2a….jpg"],
  "created_at": "2026-12-04T03:00:00+00:00",
  "updated_at": "2026-12-04T03:00:00+00:00"
}
```

- 쓴 사람은 닉네임과 프로필 아이콘으로만 보입니다(이메일 · 사용자 ID 는 내보내지 않음).
  리뷰를 쓰거나 고칠 때의 로그인 계정 닉네임 · 아이콘을 리뷰에 함께 적어 둡니다. 닉네임이 없거나 규칙(2~16자 한글 · 영문 · 숫자 · `_`)에 맞지 않으면 `"오롬 친구"`,
  아이콘이 우리 것이 아니면 `"dolharubang"`.
- `GET /oreums/86/reviews?limit=30&offset=0` → `[ Review, ... ]` (최신순). 리뷰가 없으면 `[]`, 없는 오름이면 `404`.
  - `limit`: 한 번에 받을 개수(1~100, 기본 100). `offset`: 앞에서 몇 개를 건너뛸지(기본 0). 화면은 30개씩 받고, 맨 아래까지 내리면 `offset` 을 늘려 다음 30개를 받습니다.
  - 응답 머리글 `X-Total-Count`: 그 오름의 리뷰 전체 개수(받은 개수가 아님). 화면의 "리뷰 N" 은 이 값입니다. 웹이 읽을 수 있게 CORS 로 내보냅니다(`expose_headers`).
  - 응답 모양(배열)은 그대로라, 머리글을 안 읽는 옛 화면도 그대로 동작합니다.
  - 받는 사이 새 리뷰가 올라오면 다음 묶음에 이미 받은 리뷰가 한 번 더 올 수 있습니다 — 화면은 `id` 로 겹친 것을 버립니다.
- `GET /me/reviews` → `[ Review, ... ]` 내가 쓴 리뷰 전부 (최신순). 안 썼으면 `[]`. 오름 이름은 담지 않아요 — 화면이 `oreum_id` 로 오름 목록에서 찾습니다(완등 목록과 같음).
- `GET /me/reviews/86` → `200` 내 리뷰, 아직 안 썼으면 `404` `{ "detail": "아직 리뷰를 쓰지 않았어요." }`
- `photos` 는 누구나 열 수 있는 사진 주소(최대 3장, 올린 순서). 사진은 Supabase Storage 의 공개 보관함 `review-photos` 에 있습니다.
- `PUT /me/reviews/86` — **`multipart/form-data`** (사진 파일을 함께 보내야 해서 JSON 이 아님) → `200` 저장된 리뷰
  (처음이면 쓰기, 있으면 고치기 — `created_at` 은 그대로, `updated_at` 만 바뀜)

  | 칸 | 몇 개 | 뜻 |
  |---|---|---|
  | `body` | 1 | 리뷰 글 |
  | `keep` | 0~3 | 고칠 때 **남길** 기존 사진 주소(`photos` 에 있던 값 그대로). 보내지 않은 기존 사진은 지웁니다 |
  | `photos` | 0~3 | 새로 올릴 사진 파일 (JPEG · PNG · WebP, 한 장 **1MB** 이하) |

  - 남길 사진 + 새 사진이 합쳐 **3장**을 넘으면 `422` `{ "detail": "사진은 3장까지 올릴 수 있어요." }`
  - 사진이 아니거나 1MB 를 넘으면 `422` `{ "detail": "사진은 1MB 이하의 JPEG · PNG · WebP 만 올릴 수 있어요." }`
    (화면은 올리기 전에 긴 변 1280px JPEG 로 줄여 보냅니다. 서버(Vercel)가 한 번에 받는 크기가 4.5MB 로 정해져 있어서입니다)
  - `keep` 에 내 리뷰에 없는 주소를 보내면 무시합니다(남의 사진을 내 리뷰에 붙일 수 없게).
  - 사진을 보관함에 넣지 못하면 `502` `{ "detail": "사진을 올리지 못했어요. 잠시 뒤 다시 시도해 주세요." }` (리뷰는 바뀌지 않음)
  - 글은 앞뒤 빈칸을 빼고 **10~500자**. 어기면 `422` `{ "detail": "리뷰는 10~500자로 써 주세요." }`
  - 완등하지 않은 오름이면 `409` `{ "detail": "완등한 오름에만 리뷰를 쓸 수 있어요." }`, 없는 오름이면 `404`
- `DELETE /me/reviews/86` → `204` (안 썼어도 `204`). 그 리뷰의 사진도 보관함에서 지웁니다.
- 로그인이 필요한 셋은 로그인하지 않았으면 `401`. 탈퇴하면 리뷰는 DB 가, 사진은 서버가 함께 지웁니다.

### 찜

- `GET /me/favorites` → `[ Spot, ... ]` (최근에 찜한 순)
- `POST /me/favorites` 요청 `{ "spot_id": 12 }` → `201` `{ "spot_id": 12 }` (이미 찜했어도 201, 없는 관광지면 404)
- `DELETE /me/favorites/12` → `204` (본문 없음)

### 저장한 일정

- `GET /me/trips` → `[ { "id": 3, "title": "부모님과 제주", "itinerary": [ ... ], "created_at": "2026-12-01T03:00:00+00:00" } ]`
- `POST /me/trips` 요청 `{ "title": "부모님과 제주", "itinerary": [ ... ] }` → `201` 저장된 일정
- `DELETE /me/trips/3` → `204` (내 일정이 아니면 404)
