# 오롬 — 앱 (Flutter)

제주 오름을 지도에서 고르고, 난이도별 코스 · 검색 · 추천으로 찾아보는 Flutter 앱입니다.
웹(`web/`)의 오롬 화면을 앱으로 옮긴 것이라, 규칙과 문구가 웹과 같습니다.

`main` 브랜치의 `app/`(관광지 · AI 일정 · 로그인 샘플)에서 뼈대(설정 읽기 · `api_client` · 컨트롤러 층 · 상태 화면)를 가져와,
화면은 오롬 웹에 맞게 새로 만들었습니다. 이 브랜치의 서버에는 오름 주소(`/oreums`, `/oreum-courses`)만 있어서 샘플의 일정 · 찜 · 로그인 화면은 뺐습니다.

## 실행 방법

```bash
flutter pub get
cp env.example.json env.json        # Windows PowerShell 은 copy 를 쓰세요
flutter run --dart-define-from-file=env.json                 # 안드로이드 에뮬레이터
flutter run -d chrome --dart-define-from-file=env.json       # 크롬
```

서버(`api/`)를 먼저 켜 두세요. 서버가 꺼져 있으면 지도 자리에 "잠시 오름을 불러오지 못했어요"와 다시 시도 버튼이 나옵니다.

## 배포된 서버에 연결해서 실행

`env.deploy.json` 에 배포 서버 주소(https://jeju-oreum-api.vercel.app)가 들어 있습니다. 공개 주소라 비밀 값은 없습니다.

```bash
flutter run -d emulator-5554 --dart-define-from-file=env.deploy.json
```

## 설정 값 (`env.json`)

- `API_URL`: 서버(FastAPI) 주소. 안드로이드 에뮬레이터에서는 `http://10.0.2.2:8000`, 크롬에서는 `http://localhost:8000`
  (크롬으로 켜면 `10.0.2.2` 를 알아서 `localhost` 로 바꿉니다 — `lib/config.dart`)

## 검사 명령

```bash
flutter analyze   # 정적 분석
flutter test      # 단위 · 화면 테스트
```

## 웹과 앱 화면 맞대기

| 웹 (`web/src/`) | 앱 (`app/lib/`) |
|---|---|
| 한 페이지: 대표 메시지 → 지도 → 코스 → 검색 → 바닥글 | 하단 탭 세 개: **지도**(대표 메시지 · 지도 · 바닥글) · **코스** · **검색** |
| `components/JejuMap.tsx` (SVG + 버튼) | `widgets/jeju_map.dart` + `widgets/island_painter.dart` (Canvas) |
| `components/OreumDetail.tsx` (PC 오른쪽 창 / 휴대폰 아래 시트) | `widgets/oreum_detail.dart` (아래에서 올라오는 시트) |
| `components/CourseSection.tsx` | `screens/course_screen.dart` |
| `components/SearchSection.tsx` + `hooks/useOreumSearch.ts` | `screens/search_screen.dart` + `controllers/search_controller.dart` |
| `components/RecommendDialog.tsx` + `hooks/useRecommend.ts` | `widgets/recommend_sheet.dart` + `controllers/recommend_controller.dart` |
| `lib/oreum.ts` (검색 · 추천 · 필터 규칙) | `oreum_rules.dart` |
| `lib/jeju-map.ts` · `map-view.ts` · `cluster.ts` · `region-group.ts` | `map/jeju_map.dart` · `map/map_view.dart` · `map/grouping.dart` |
| `lib/jeju-regions.ts` (시·읍·면 경계) | `map/jeju_regions.dart` (`tool/copy_jeju_regions.py` 로 웹 파일에서 옮김) |
| `lib/api.ts` | `api/api_client.dart` |
| `lib/brand.ts` · `app/globals.css` | `brand.dart` · `theme.dart` |

앱에서 달라진 점:
- 지도를 손가락으로 끌 때 페이지 스크롤과 엉키지 않게 지도는 자기 탭을 가집니다. 확대했을 때는 지도 탭의 스크롤을 멈춥니다.
- 휴대폰 화면이 좁아서, 웹에서 지도 안에 겹쳐 두던 "지도 위 오름 N곳"과 필터 버튼을 지도 위 · 아래 줄로 뺐습니다.
- 웹의 "가위로 오린 가장자리"(SVG 필터)는 Canvas 에 없어서, 그림자와 바느질 점선으로만 펠트 느낌을 냈습니다.

## 폴더 안내 (`lib/`)

화면은 "그리기"만, 상태와 데이터 불러오기는 "컨트롤러"가 맡습니다. 계산은 순수 함수로 빼서 화면 없이 테스트합니다.

| 폴더·파일 | 하는 일 |
|---|---|
| `main.dart`, `app.dart` | 앱 시작점과 기본 틀(테마, 첫 화면). `app_scope.dart` 는 api 와 탭 · 상세 열기(`ShellController`)를 꺼내 쓰는 통로 |
| `screens/` | `home_shell.dart`(머리글 + 하단 탭, 상세 시트 띄우기) · `map_screen.dart` · `course_screen.dart` · `search_screen.dart` |
| `controllers/` | `oreums_controller`(오름 · 코스 불러오기) · `map_controller`(확대 · 이동 · 필터) · `search_controller` · `recommend_controller` |
| `widgets/` | 지도 · 상세 시트 · 추천 시트 · 난이도 뱃지 · 오름 그림/로고 · 펠트 붓(`felt_paint.dart`) · 상태 화면 |
| `models/oreum.dart` | 서버 응답 모양(Oreum, 코스) |
| `oreum_rules.dart`, `map/` | 순수 함수: 검색 · 추천 · 필터, 지도 좌표 · 확대 · 묶기 |
| `api/api_client.dart` | 서버와 통하는 **유일한 문**. 화면과 컨트롤러는 http 를 직접 부르지 않음 |
| `config.dart`, `brand.dart`, `theme.dart` | 설정 값 읽기 / 서비스 이름 · 문구 / 색 · 모서리 · 글자 크기 |

## 이걸 바꾸려면 어디를 고치나

| 바꾸고 싶은 것 | 고칠 곳 |
|---|---|
| 서비스 이름, 화면 문구 | `lib/brand.dart` (웹 `brand.ts` 도 함께) |
| 색, 모서리, 글자 크기 | `lib/theme.dart` — 값은 이 한 곳에서만 정의 (웹 `globals.css` 도 함께) |
| 검색 · 추천 규칙 | `lib/oreum_rules.dart` (웹 `lib/oreum.ts` 도 함께) + `test/oreum_rules_test.dart` |
| 하단 탭 | `lib/screens/home_shell.dart` 의 `NavigationBar` 와 `IndexedStack` |
| 새 API 메서드 | ① `docs/api.md` ② `lib/models/` ③ `lib/api/api_client.dart` ④ 컨트롤러 ⑤ `test/api_client_test.dart` |
| 시·읍·면 경계 자료 | `data/make_jeju_regions.py` 로 웹 파일을 다시 만든 뒤 `python app/tool/copy_jeju_regions.py` |
