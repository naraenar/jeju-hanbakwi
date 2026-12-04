# 오롬 — 제주 오름 길잡이

제주 오름 368곳을 펠트 그림 지도에서 고르고, 해돋이 · 노을 시각과 날씨에 맞춰 추천받고, 돌하르방 챗봇에게 묻는 오름 길잡이 서비스.
구글로 로그인하면 오른 오름에 완등 도장을 찍고 사진과 함께 리뷰를 남길 수 있습니다.
웹과 앱이 **같은 서버, 같은 DB** 를 씁니다.

> 이 브랜치(`my-jeju`)는 수업용 샘플 「제주 한 바퀴」(`main`)의 뼈대를 가져와 주제를 오름으로 바꾼 개인 프로젝트입니다.

```
[web  Next.js] ─┐                     ┌─ Supabase (PostgreSQL · 구글 로그인 · 리뷰 사진 보관함)
                ├─→ [api  FastAPI] ───┼─ Gemini (돌하르방 챗봇)
[app  Flutter] ─┘                     └─ Open-Meteo (해돋이 · 해넘이 · 날씨)

[data/make_oreum_seed.py]  공공데이터 오름현황 + OpenStreetMap 위치 → 우리 기준으로 고치기 → supabase/seed_oreums.sql
```

| 폴더 | 내용 |
|---|---|
| `web/` | 웹 화면 (Next.js, Tailwind) |
| `app/` | 앱 화면 (Flutter — 안드로이드 · 웹) |
| `api/` | 서버 (FastAPI) · 테스트 |
| `data/` | 공공데이터 · OpenStreetMap 원본과 오름 데이터를 만드는 도구 |
| `supabase/` | DB 테이블 정의 (SQL) · 오름 데이터 |
| `docs/` | 문서 (아래 "문서" 표) |
| `portfolio/` | 소개 영상 · 포트폴리오 |
| `dev/` | (강사용) Docker 로 띄우는 로컬 DB |

## 주요 기능

| 번호 | 기능 | 웹 | 앱 |
|---|---|---|---|
| 1 | 펠트 그림 지도 — 시 · 읍 · 면으로 묶어 보고, 누르면 확대 | ✅ | ✅ |
| 2 | 오름 상세 · 검색 — 오르는 높이 · 왕복 거리 · 시간, 길찾기 | ✅ | ✅ |
| 3 | 추천받기 · 지도 속 이야기 — 질문 4개, 비행기 · 동백꽃 · 억새 · 조랑말 장식 | ✅ | — |
| 4 | 일출 · 일몰 명소 추천 — 실제 해 시각과 날씨로 | ✅ | ✅ |
| 5 | 돌하르방 챗봇 — DB 에 있는 오름만 카드로, 하루 3번 뒤에는 본인 Gemini 키 | ✅ | ✅ |
| 6 | 구글 로그인 · 내 계정 — 닉네임, 펠트 프로필 아이콘 8가지, 탈퇴 | ✅ | ✅ |
| 7 | 완등 도장 · 리뷰 — 지도에 빨간 깃발, 사진 3장까지 | ✅ | — |
| 8 | 마이페이지 — 계정 설정 · 완등한 오름 관리 · 리뷰 관리 | ✅ | — |

## 제출물 — 영상 · 포트폴리오 · 배포 주소

| 번호 | 무엇 | 어디 |
|---|---|---|
| 1 | 기능 소개 영상 (2분 25초, 배포 웹을 실제로 쓰며 자막으로 설명) | [portfolio/jeju_oreum_intro.mp4](portfolio/jeju_oreum_intro.mp4) |
| 2 | 포트폴리오 pptx (22장) | [portfolio/jeju_oreum_portfolio.pptx](portfolio/jeju_oreum_portfolio.pptx) |
| 3 | Vercel 배포 주소 | 웹 <https://jeju-oreum-web.vercel.app> · 서버 <https://jeju-oreum-api.vercel.app/docs> |

## 문서

| 문서 | 내용 |
|---|---|
| [기능 명세서](docs/spec.md) | 오롬의 사용자, 기능 목록, 오름 데이터, 범위 밖인 것 |
| [구조와 설계](docs/architecture.md) | 층 나누기, 쓰인 설계 패턴, 자료가 흐르는 길, 테스트 전략 |
| [API 명세](docs/api.md) | 서버 주소와 응답 모양 (웹·앱이 함께 쓰는 약속) |
| [화면·디자인 기준](docs/design.md) | 펠트 디자인 토큰(색 · 모서리 · 글꼴), 화면 구성 |
| [배포 안내](docs/deploy.md) | Supabase + Vercel 무료 등급에 올리는 순서 |
| [운영과 수정](docs/operations.md) | 올린 뒤 살펴보기, 데이터 바꾸기, "이걸 바꾸려면 어디를", 사고 대응 |
| [체크리스트](docs/CHECKLIST.md) | 기능마다 무엇을 확인했고 무엇이 남았는지 |
| [앱 안내](app/README.md) | 앱 실행 방법, 배포된 서버에 연결해서 실행 |
| [공공데이터 원본](data/public/README.md) · [OpenStreetMap 원본](data/osm/README.md) | 오름 데이터의 출처와 이용 조건 |

## 지키는 규칙

1. 화면(web, app)은 DB·AI·외부 API 를 직접 부르지 않고 **반드시 서버(api)를 거칩니다.**
2. **로그인만 예외**입니다. 화면이 Supabase 로 구글 로그인을 하고, 받은 토큰을 서버에 보내 확인받습니다. 서버는 토큰으로 확인한 사람의 기록만 다룹니다.
3. **비밀 키는 `api/.env` 에만** 둡니다. `.env` 파일은 git 에 올라가지 않습니다.
   - 챗봇에 넣는 **자기 Gemini 키**는 그 사람의 브라우저에만 두고, 물을 때만 서버로 보냅니다. 서버는 저장하지도 로그에 남기지도 않습니다.
4. 외부 데이터는 미리 받아 **우리 기준으로 고쳐 DB 에** 둡니다. AI 가 지어낸 오름은 화면에 내보내지 않습니다.

## 처음 실행하기

준비물: Node.js 22 이상 · Python 3.12 이상 · Flutter 3.35 이상 · Supabase 프로젝트
폴더는 `C:\work\jeju-hanbakwi` 처럼 **영문 경로**에 두세요.

### 1. DB 만들기

Supabase 대시보드 > SQL Editor 에 [`supabase/migrations/`](supabase/migrations) 의 SQL 파일을 **번호 순서대로**(001 → 007) 붙여 넣고 실행합니다.
이어서 [`supabase/seed_oreums.sql`](supabase/seed_oreums.sql) 을 실행하면 오름 368곳이 들어갑니다.

### 2. 서버 (api)

```bash
cd api
python -m venv .venv
.venv\Scripts\activate            # macOS·Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
copy .env.example .env            # 그다음 .env 를 열어 값을 채웁니다
uvicorn main:app --reload
```

`http://localhost:8000/docs` 에서 주소를 직접 눌러 볼 수 있습니다. 테스트는 `pytest`.
`GEMINI_API_KEY` 가 비어 있어도 서버는 켜지고, 챗봇(`/chat`)만 "잠시 쉬고 있어요"(503)로 답합니다.

### 3. 웹 (web)

```bash
cd web
npm install
copy .env.local.example .env.local
npm run dev
```

`http://localhost:3000` — 검사는 `npm run lint` · `npx tsc --noEmit` · `npm test` · `npm run build`.

### 4. 앱 (app)

**서버(2번)를 먼저 켜 둡니다.** 서버가 꺼져 있으면 "잠시 오름을 불러오지 못했어요"와 다시 시도 버튼만 나옵니다.

```bash
cd app
flutter pub get
copy env.example.json env.json

flutter run -d chrome --dart-define-from-file=env.json   # 크롬으로 (가장 빠름)
flutter run --dart-define-from-file=env.json             # 안드로이드 에뮬레이터 (먼저 켜 두기)
flutter run --dart-define-from-file=env.deploy.json      # 배포된 서버에 연결
```

- `env.json` 의 `API_URL` 이 `http://10.0.2.2:8000` 이면 에뮬레이터는 그 주소(에뮬레이터 안에서 본 내 PC)를, 크롬은 알아서 `http://localhost:8000` 을 부릅니다.
- 검사는 `flutter analyze` · `flutter test`.

## VS Code 에서 작업하기

1. VS Code 에서 **이 저장소 폴더 하나**를 엽니다. (`파일 > 폴더 열기`) 오른쪽 아래에 뜨는 "권장 확장 설치"를 누릅니다.
2. `Ctrl+Shift+P` → `Tasks: Run Task` 에서 고릅니다.

| 작업 | 하는 일 |
|---|---|
| 서버 + 웹 함께 실행 | 터미널 두 개에 서버(8000)와 웹(3000)을 띄움 |
| 검사: 서버 테스트 (pytest) | 서버를 고친 뒤 깨진 곳이 없는지 확인 |
| 검사: 웹 (lint · 타입 · 테스트) | 웹을 고친 뒤 깨진 곳이 없는지 확인 |

3. 로컬에서 확인하는 주소: 웹 `http://localhost:3000` · 서버 `http://localhost:8000/docs`

## 오름 데이터 만들기

`supabase/seed_oreums.sql` 은 이미 만들어 두었습니다. 원본을 바꿨을 때만 다시 만듭니다. (저장소 맨 위 폴더에서)

```bash
python data/fetch_osm_peaks.py     # OpenStreetMap 에서 제주 봉우리 위치 받기 → data/osm/jeju-peaks.json
python data/make_oreum_seed.py     # 공공데이터 CSV + 봉우리 위치 → supabase/seed_oreums.sql
```

- 이름 · 주소 · 표고 · 비고 · 면적은 공공데이터 「제주특별자치도_오름현황」(368곳)에서 가져옵니다.
- 위치는 공공데이터 두 개에서 110곳, 이름과 높이가 맞는 OpenStreetMap 봉우리에서 137곳, 직접 적은 3곳을 채웠습니다. 나머지 118곳은 위치가 없어 목록 · 검색에만 나옵니다.
- 난이도 · 왕복 거리 · 시간은 비고(실제 오르는 높이) · 면적으로 계산한 **어림값**입니다. 규칙은 [`api/services/oreum_grade.py`](api/services/oreum_grade.py).

## 구글 로그인 켜기

화면별 자세한 순서는 [docs/deploy.md](docs/deploy.md) 4단계에 있습니다.

1. Google Cloud Console 의 "Google 인증 플랫폼"에서 동의 화면과 OAuth 클라이언트(웹 애플리케이션)를 만들고, 승인된 리디렉션 URI 에 `https://<프로젝트>.supabase.co/auth/v1/callback` 을 넣습니다.
2. Supabase > Authentication > Sign In / Providers > Google 을 켜고 클라이언트 ID 와 비밀을 넣습니다.
3. Supabase > Authentication > URL Configuration 의 Redirect URLs 에 추가합니다.
   - 웹: `http://localhost:3000/**` (배포 후에는 배포 주소도) — 로그인 뒤 보던 화면으로 돌아옵니다
   - 앱: `com.goldmagnet.jejuhanbakwi://login-callback`
4. `web/.env.local` 과 `app/env.json` 에 Supabase URL 과 공개 키(publishable)를 넣습니다. 비밀 키는 넣지 않습니다.

## 쓰는 외부 서비스 (모두 무료 등급)

공공데이터포털(제주 오름현황) · OpenStreetMap(지도 · 봉우리 위치) · Open-Meteo · Google Gemini · Supabase · Vercel
