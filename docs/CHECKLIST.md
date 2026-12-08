# 작업 체크리스트 — 제주 한 바퀴

마지막 갱신: 2026-12-08

## 코드 검토로 찾은 버그 고치기 (2026-12-08, `my-jeju` 브랜치, 하나씩)

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| 앱: 탈퇴 — 구글 화면에서 취소하고 돌아와 로그아웃 → 10분 안에 다시 로그인하면 확인 없이 지워지던 것, 구글 화면에서 다른 계정을 고르면 그 계정이 지워지던 것. 로그아웃 · 그냥 로그인하면 탈퇴 기록을 버리고, 탈퇴를 시작한 계정과 같은 이메일일 때만 지움(`auth_controller.dart`) | ✅ `auth_controller_test.dart` 3건 추가(고치기 전 3건 실패 확인) · analyze 0 · 테스트 233건 | ⏳ 실제 구글 화면에서 취소 · 다른 계정 고르기는 진짜 계정이 지워질 수 있어 에뮬레이터로 하지 않음 |
| 웹: 탈퇴 — 구글 화면에서 취소하고 뒤로 오면(옛 로그인 그대로) 페이지가 열리자마자 지워지던 것, 다른 계정을 고르면 그 계정이 지워지던 것. 탈퇴 기록에 이메일 · 로그인 시각(`last_sign_in_at`)을 함께 적고, 같은 계정이 구글에 새로 다녀와 로그인 시각이 바뀌었을 때만 지움. 로그아웃 · 그냥 로그인하면 기록을 버림(`lib/delete-intent.ts`, `AuthProvider.tsx`) | ✅ `delete-intent.test.ts` 6건(취소하고 돌아옴 · 다른 계정 · 기록 지움 · 이상한 값 추가) · lint · tsc · 테스트 209건 · 빌드 | ✅ 개발 서버: 옛 모양 기록이 남은 채 열어도 기록만 지우고 첫 화면 정상(로그인 전) / ⏳ 실제 구글 화면 취소 · 다른 계정은 진짜 계정이 지워질 수 있어 보지 못함. 토큰 갱신이 `last_sign_in_at` 을 바꾸는지는 확인하지 못함(바꾸더라도 같은 계정 · 10분 안일 때만) |
| 앱: 리뷰 관리 — 두 번째 리뷰를 고치는 중에 첫 번째를 지우면, 고치는 상태가 자리를 따라 세 번째 카드로 옮겨 가 쓰던 글이 엉뚱한 오름에 저장될 수 있던 것. 카드에 리뷰 번호 key, 목록을 감싸는 `_Page` 도 그 key 를 넘김(감싼 칸에 없으면 key 가 소용없음, `my_lists.dart`) | ✅ `review_test.dart` 1건 추가(고치기 전 실패 확인) · analyze 0 · 테스트 234건 | ⏳ 에뮬레이터는 진짜 계정 로그인 · 리뷰 여러 개가 필요해 보지 못함 |
| 앱: 탈퇴 실패 창의 "다시 시도" — 구글을 띄우지 못하면 창만 닫히고 아무 안내가 없던 것. `AuthController.retryDelete` 가 그 문구로 실패 상태를 다시 만들어 홈이 실패 창을 다시 띄움(`delete_account.dart`) | ✅ `my_menu_test.dart` 1건 추가(고치기 전 실패 확인) · analyze 0 · 테스트 235건 | ⏳ 에뮬레이터에서 구글을 못 띄우는 상황을 만들 수 없어 위젯 테스트로만 |
| 웹: 탈퇴 실패 창의 "다시 시도" — 창을 먼저 닫고 구글을 못 띄운 문구는 버리던 것. `AuthProvider.retryDelete` 가 창을 닫지 않고, 구글로 떠나지 못하면 같은 창에 그 문구를 보여 줌(`LoginButton.tsx`) | ✅ lint · tsc · 테스트 209건 · 빌드 (화면 컴포넌트 테스트 틀이 없어 새 테스트는 없음) | ✅ 개발 서버: 첫 화면 정상 / ⏳ 실패 창은 진짜 계정으로 탈퇴를 실패시켜야 떠서 보지 못함 |
| 앱: 닉네임 — 자판 완료(Enter)는 버튼의 막힘 조건(저장 중 · 안 바뀜)을 건너뛰어, 두 번 저장되거나 안 바꿨는데 "저장했어요"가 뜨던 것. `_submit` 이 같은 조건을 먼저 봄(`my_profile_forms.dart`) | ✅ `my_menu_test.dart` 1건 추가(고치기 전 실패 확인) · analyze 0 · 테스트 236건 | ⏳ 에뮬레이터는 진짜 계정 로그인이 필요해 보지 못함 |
| 웹: 완등 취소 — 화면이 먼저 바뀌며 리뷰를 다시 부르는 요청이 서버의 완등 취소(리뷰도 지움)와 동시에 나가, 먼저 끝나면 지운 내 리뷰가 남아 보이던 것. 리뷰는 서버가 확인한 완등 여부(`lib/summits.ts` `confirmedSummit`: 보내는 중이면 누르기 전 값)가 바뀔 때만 다시 부름(`OreumDetail.tsx`) | ✅ `summits.test.ts` `confirmedSummit` 4건 · lint · tsc · 테스트 213건 · 빌드 | ⏳ 로컬 DB 에 `oreums.hidden` 열이 없어(새 마이그레이션 미적용) 로컬 서버 `/oreums` 가 500 → 상세를 열어 보지 못함. 완등 취소는 로그인도 필요 |
| 웹: 지도 추천 카드의 "지도에서 ○○ 보기" — 그 오름 상세가 이미 열려 있으면 오히려 닫히던 것(지도 고르기는 같은 것을 다시 누르면 닫힘). 그 오름 하나가 열려 있으면 부르지 않음(`lib/map-spots.ts` `needsOpen`, `JejuMap.tsx`) | ✅ `map-spots.test.ts` `needsOpen` 2건 · lint · tsc · 테스트 215건 · 빌드 | ⏳ 로컬 서버 `/oreums` 가 500(로컬 DB 에 `oreums.hidden` 없음)이라 지도를 보지 못함 |
| 웹: 마이페이지 목록 — "처리 중" 표시가 오름 번호 하나뿐이라, 두 줄을 잇달아 누르면 앞 줄 버튼이 풀리고 먼저 끝난 쪽이 아직 보내는 줄까지 풀던 것. 줄 번호 집합으로 바꿔 줄마다 따로 막고 풂(`useMyLists.ts`, `MySummitList.tsx`, `MyReviewList.tsx`) | ✅ lint · tsc · 테스트 215건 · 빌드 (훅 · 화면 테스트 틀이 없어 새 테스트는 없음) | ⏳ 마이페이지는 로그인해야 보여 보지 못함 |
| 웹: 완등 저장 실패 문구 — 하나뿐이라 A 오름에서 실패한 문구가 B 오름 상세의 완등 버튼 밑에도 남던 것. 실패한 오름 번호와 함께 두고 그 오름 버튼에만 보임(`lib/summits.ts` `saveErrorOf`, `useSummits.ts` `saveErrorFor`, `SummitButton.tsx`) | ✅ `summits.test.ts` `saveErrorOf` 1건 · lint · tsc · 테스트 216건 · 빌드 | ⏳ 로그인 · 서버 오류가 필요하고 로컬 서버 `/oreums` 가 500 이라 보지 못함 |
| 서버: 리뷰 나눠 받기 — 리뷰 개수가 100(받는 최대)에서 멈추던 것. `GET /oreums/{id}/reviews?limit=&offset=`(1~100, 기본 100 · 0 — 옛 화면은 그대로), 전체 개수는 `X-Total-Count` 머리글(CORS `expose_headers`), 같은 시각이면 id 로 한 번 더 정렬. api.md 먼저 고침 | ✅ `test_reviews.py` 2건(2개씩 나눠 받기 · 끝 너머 빈 배열 · 기본값 · 422, 웹이 머리글을 읽을 수 있음) · pytest 137건 | ✅ 진짜 로컬 DB 로 `repo.list_reviews` 호출(`count` · `range` 받아들임, 로컬에는 리뷰가 없어 0건) |
| 웹: 리뷰 30개씩 — 상세의 "리뷰 N" 은 전체 개수(`X-Total-Count`), 처음 30개 → 목록 맨 아래가 보이면(200px 앞부터) 다음 30개(`hooks/useOnVisible.ts` IntersectionObserver, 받을 때마다 다시 지켜봄). 받는 중 문구 · 실패하면 다시 불러오기. 겹친 리뷰는 id 로 버리고, 새로 붙은 것이 없으면 끝으로 봄(`lib/reviews.ts` `addReviewPage` · `hasMoreReviews`). 리뷰를 쓰면 +1, 지우면 −1. `lib/api.ts` `fetchReviews` → `fetchReviewPage`(머리글 없는 옛 서버면 받은 데까지) | ✅ `reviews.test.ts` 4건 · `api.test.ts` 2건(주소 · 머리글, 옛 서버) · lint · tsc · 테스트 221건 · 빌드 | ⏳ 로컬 서버 `/oreums` 가 500(로컬 DB 에 `oreums.hidden` 없음)이라 상세를 열지 못함. 리뷰가 30개 넘는 오름도 없음 |
| 앱: 리뷰 30개씩 — 웹과 같게. "리뷰 N" 은 전체 개수, 처음 30개 → 상세 시트를 바닥 300px 앞까지 내리면 다음 30개(`review_section.dart` 가 품은 스크롤 위치를 지켜봄, 받은 것이 화면을 못 채우면 그린 뒤 한 번 더 확인). 받는 중 문구 · 실패하면 다시 불러오기. 규칙은 `models/review.dart`(`addReviewPage` · `hasMoreReviews` · `nearListBottom`), `api_client.getReviews` → `getReviewPage` | ✅ `review_rules_test` 3건 · `api_client_test`(머리글 · 주소) · 화면 1건(35개: 처음 offset 0 만, 맨 아래로 내리면 30 → 35번째 보임) · analyze 0 · 테스트 240건 | ⏳ 에뮬레이터는 로컬 서버 `/oreums` 500 이라 보지 못함 |
| 웹: 휴대폰에서 지도 추천 카드 — 375px 폭에서 지도 상자(213px)보다 카드(263px)가 커서 위 25px · "지도에서 보기" 버튼 아래 9px 가 잘리던 것. 휴대폰은 카드가 상자 안을 채우고(여백 8px) 카드 안에서 스크롤, md 이상은 그대로 가운데(`MapSpotCard.tsx`) | ✅ lint · tsc · 테스트 221건 · 빌드 | ✅ 개발 서버(375×812): 같은 클래스 · 실제 씨앗 문구(용눈이오름 억새)로 만든 카드가 상자 안(327×197)에 들고, 맨 아래로 내리면 버튼이 보임. 1100×800: 440px 가운데 그대로 / ⏳ 진짜 지도는 로컬 서버 `/oreums` 500 이라 띄우지 못함 |
| 앱: 리뷰 쓰기 칸이 자판에 가리던 것 — 목록 아래 여백만 자판만큼 늘려 시트는 자판 밑까지 그대로라, 초점이 가도 칸이 자판 뒤에 남음. 시트 전체를 자판 높이만큼 올리고(`showOreumDetail`), 쓰기 칸 `scrollPadding` 을 넉넉히 해 칸 아래쪽 · 글자 수까지 보이게(`review_form.dart`) | ✅ `review_test.dart` 1건 추가(화면 900 · 자판 300: 고치기 전 칸 아래 866 → 고친 뒤 600 안, 시트만 고치면 661 이라 scrollPadding 도 필요) · analyze 0 · 테스트 241건 | ⏳ 에뮬레이터는 로컬 서버 `/oreums` 500 이고 로그인 · 완등이 필요해 보지 못함 |
| 앱: 오름 상세의 휴식년 안내 — 줄 안 글이 남은 폭에 맞춰 줄을 바꾸지 않아, 폭 320px(보통 글자)에서 26px · 폭 360px(글자 1.3배)에서 60px 오른쪽으로 넘치던 것. 글을 `Expanded` 로 감쌈(`oreum_detail.dart`) | ✅ `oreum_info_test.dart` 2건(두 경우, 고치기 전 실패 확인) · analyze 0 · 테스트 243건 | ⏳ 에뮬레이터는 로컬 서버 `/oreums` 500 이라 보지 못함. 같은 시험에서 폭 320 · 글자 1.3배일 때 완등 버튼(`summit_button.dart`)도 2.8px 넘침을 봄 — 따로 남김 |
| 웹: Esc — 지도 카드 · 프로필 메뉴 · 탈퇴 확인 창을 닫은 Esc 가 뒤의 오름 상세까지 함께 닫던 것, 챗봇은 Esc 로 닫히지 않던 것. 먼저 닫은 창이 "처리함"(preventDefault)을 남기고 뒤에서 듣는 쪽은 지나감(`lib/escape.ts` `claimEscape`). 탈퇴 확인은 맨 위 창이라 capture 로 먼저 들음, 챗봇은 열려 있을 때 Esc 로 닫힘(`OreumHome.tsx`, `MapSpotCard.tsx`, `ProfileMenu.tsx`, `DeleteAccountDialog.tsx`, `ChatBot.tsx`) | ✅ `escape.test.ts` 2건 · lint · tsc · 테스트 223건 · 빌드 | ⏳ 개발 서버를 띄웠지만 로컬 서버 `/oreums` 500 으로 지도 · 상세 · 챗봇이 나오지 않아 보지 못함. 탈퇴 확인 · 프로필 메뉴는 로그인도 필요 |
| 웹: 마이페이지 닉네임 · 프로필 아이콘 "저장했어요"가 보이지 않던 것 — 칸에 `key={닉네임}` · `key={아이콘}` 을 달아, 저장해 값이 바뀌면 칸이 새로 만들어지며 저장 상태가 사라짐. key 를 빼고, 바뀐 값이 들어오면 칸이 직접 입력값만 맞춤(`MyPage.tsx`, `MyNicknameForm.tsx`, `MyProfileIconForm.tsx`) | ✅ lint · tsc · 테스트 223건 · 빌드 (화면 컴포넌트 테스트 틀(jsdom)이 없어 새 테스트는 없음) | ✅ 개발 서버의 임시 페이지(확인 뒤 지움)에서 두 칸을 저장 → 부모가 새 값을 내려 줘도 둘 다 "저장했어요" 남음, 밖에서 닉네임을 바꾸면 칸도 따라 바뀜 / ⏳ 진짜 마이페이지는 로그인이 필요해 보지 못함 |
| 앱: 지도 오름 아이콘 — 고른 오름 · 검색 결과의 이름 말풍선이 큰 글자에서 커져, 높이 74 로 정한 아이콘 칸이 글자 1.3배에서 1px · 1.6배에서 6px 아래로 넘치던 것. 아이콘은 칸 아래 자리 그대로, 말풍선만 칸 위로 삐져나가게(`OverflowBox`, `jeju_map.dart`) | ✅ `map_marker_test.dart` 2건(1.3배 · 1.6배, 고치기 전 실패 확인) · analyze 0 · 테스트 245건 | ⏳ 에뮬레이터는 로컬 서버 `/oreums` 500 이라 보지 못함 |
| 앱: 화면 파일에 직접 적은 그림자 색(`Color(0x…2F2418)` 5곳) — 색은 `theme.dart` 한 곳에서만 정한다는 규칙에 어긋남. `AppColors.shadowMarker` · `shadowCard` · `shadowButton` 으로 옮김(값은 그대로라 모양 변화 없음, `list_screen.dart`, `my_menu_screen.dart`, `my_lists.dart`, `jeju_map.dart`) | ✅ `theme.dart` 밖에 `Color(0x` 없음 · analyze 0 · 테스트 245건 | ✅ 값이 같아 화면 변화 없음(따로 띄워 보지 않음) |
| 웹: 지도 그림(`JejuMap.tsx`) · 오름 그림(`OreumArt.tsx`) 에 직접 적은 색(#…) — `globals.css` 토큰의 `fill-*` · `stroke-*` 클래스로(그림자는 `text-soil-900` + `currentColor`). 없던 두 색은 앱과 같은 값으로 `--color-boat` · `--color-sun` 을 더하고 `docs/design.md` 표에 적음 | ✅ 두 파일에 `#…` 없음 · lint · tsc · 테스트 223건 · 빌드 | ✅ 개발 서버의 임시 페이지(확인 뒤 지움)에 지도 · 난이도별 오름 그림을 띄워, 바뀐 모든 칸의 실제 색이 예전 값과 같음(예: 그림자 47,36,24 = #2F2418, 배 #FF9F6B), 화면 모양 그대로 |
| 앱: 완등 버튼 — 폭 320px · 글자 1.3배에서 버튼 글자가 2.8px 넘치던 것. 글자만 버튼 안에 맞게 살짝 줄임(좌우 여백 12, `FittedBox` scaleDown — 보통 크기에서는 그대로, `summit_button.dart`) | ✅ `oreum_info_test.dart` 1건 추가(고치기 전 실패 확인) · analyze 0 · 테스트 246건 | ⏳ 에뮬레이터는 로컬 서버 `/oreums` 500 이라 보지 못함. 같은 조건에서 첫 화면 해돋이 · 해넘이 시트의 시각 칩(`sun_spots_card.dart`)도 22px 넘침을 봄 — 따로 남김 |
| 앱: 첫 화면 해돋이 · 해넘이 시트의 시각 칩 — 폭 320px · 글자 1.3배에서 "오늘 해넘이 오후 5:24" 가 카드 밖으로 22px 넘치던 것. 글을 `Flexible` 로 감싸 남은 폭 안에서 줄을 바꿈(`sun_spots_card.dart`) | ✅ `sun_spots_test.dart` 1건 추가(고치기 전 실패 확인) · analyze 0 · 테스트 247건 | ⏳ 에뮬레이터는 로컬 서버 `/oreums` 500 이라 보지 못함 |
| 배포: 1.0.0 을 Vercel 운영(Production)으로 — `my-jeju` 푸시는 미리보기만 만들어, 서버 · 웹의 최신 미리보기를 `vercel promote` 로 운영에 올림 | — (코드 변경 없음) | ✅ 운영 서버 `/openapi.json` 이 "오롬 API" 1.0.0 · 리뷰 `limit` · `offset`, `/oreums` 368곳, 리뷰 `X-Total-Count` · CORS 노출, `/map-spots` 8곳(분화구 포함), `/health` ok. 운영 웹: 지도 위 오름 250곳, 도두봉 상세가 `?limit=30&offset=0` 으로 받고 "리뷰 1", 콘솔 오류 없음 / ⏳ 운영 DB 에 012(한 줄 소개 칸 지우기)를 실행했는지는 확인하지 못함(새 서버는 그 칸을 쓰지 않아 지워도 됨) |
| 포트폴리오: `portfolio/jeju_oreum_portfolio.pptx` 를 1.0.0 으로 — 숫자(주소 31 · 테스트 607 · 마이그레이션 001~014), 목차 23칸, 명세서 F13 관리자, 장 2개 더함(기능 9 관리자 모드, 1.0.0 다듬기 · 코드 검토), 관리자 화면은 운영 웹 `/admin` 캡처. 주아(Jua) 글꼴을 파일 안에 넣어(테마 한글 글꼴도 Jua) 글꼴이 없는 PC 에서도 같게 보이게 | ✅ pptx 검사(validate) 통과, 파일에 Jua 들어감(`ppt/fonts`) | ✅ PowerPoint 로 24장 모두 그림으로 뽑아 넘침 · 겹침 없음 확인. 운영 웹에서 관리자 로그인 → 오름 정보 탭 368곳 보임 |
| 시연 영상: 운영 웹을 녹화한 `portfolio/jeju_oreum_demo_user.mp4`(일반 사용자, 약 50초) · `jeju_oreum_demo_admin.mp4`(관리자, 약 52초) · 둘을 이은 합본 `jeju_oreum_demo.mp4`(약 1분 42초, 마무리 타이틀 포함). 자막 · 장 표시 · 타이틀을 넣고 이메일은 흐리게 가림 | ✅ 1920x1080 · 30fps 로 만들어짐, 장면 모음 그림으로 자막 · 이음새 · 마무리 타이틀 확인 | ✅ 운영 웹에서 일반 계정으로 도두봉 완등 · 리뷰를 남기고, 관리자 계정으로 그 리뷰를 지우는 것까지 실제로 됨 |

## 오롬 — 오름 카드(상세) 순서 정리 (2026-12-07, `my-jeju` 브랜치, 웹만)

순서: 이름 [난이도] → 소재지 → 오르는 높이 · 왕복 거리 · 왕복 시간 → 설명(description 만) → 주차장 · 화장실 → 길찾기(초록, 가로 꽉) → 완등 → 리뷰. 한 줄 소개(summary) · 어림값 안내 · 대략 위치 안내 · 출발지 안내 문구는 뺌(대략 위치 함수 `locationNote` 는 나중에 다른 곳에 쓰려고 남김).

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| 웹: `OreumDetail.tsx` 순서 · 문구 정리, 소재지 옆 작은 길찾기 → 완등 앞 초록 버튼(묶음 카드도 같은 순서) | ✅ lint · tsc · vitest 201건 (화면 순서만 바뀌어 새 테스트 없음) | ✅ 앱 브라우저(3000, 실제 DB 서버): 따라비 카드가 위 순서로 나옴, 길찾기 초록 / ⏳ 배포 안 함 |
| 웹: 길찾기 버튼 흰 글자 · 조금 진한 초록(green-600), 완등 버튼(로그인 전 · 완등 표시하기 · 완등했어요)도 길찾기와 같은 크기 · 펠트 · 안쪽 점선 바느질(`SummitButton.tsx`) | ✅ lint · tsc · vitest 201건 | ✅ 앱 브라우저: 길찾기 · "로그인하고 완등 표시하기" 둘 다 높이 52px · 글자 17px · 점선 바느질, 길찾기 흰 글자 / ⏳ 로그인한 뒤의 "완등 표시하기" · "완등했어요" 모양은 앱 브라우저에 로그인이 없어 보지 못함 |
| 웹: 지도 추천 카드 넓힘 — 너비 360→440px, 안쪽 여백 · 줄 간격 늘림, 본문 13px · 넉넉한 줄 높이(`MapSpotCard.tsx`) | ✅ lint · tsc · vitest 201건 | ✅ 앱 브라우저(실제 DB 서버): 따라비 말 카드 열어 글이 덜 빽빽한 것 확인 |
| 웹: 글 적는 칸 · 고르는 칸 모두 테두리 하나(포커스 때 겹 테두리 없앰, 초록 테두리만) · select 화살표를 오른쪽에서 1rem 띄움 · 지도 비행기 20초마다(`globals.css`, `plane-flight.ts`) | ✅ lint · tsc · vitest 201건 | ✅ 앱 브라우저: 비행기 반복 20s, 포커스한 칸 outline 없음 · 테두리 초록, select 화살표 여백 확인 / ⏳ 관리자 화면의 실제 칸은 로그인이 없어 같은 클래스로 만든 칸으로 확인 |
| 오름 "한 줄 소개"(summary) 없앰 — 서버 응답 · 관리자 입력 · AI 안내 글(챗봇 · 지도 추천 초안)에서 빼고, 웹 · 앱 · 관리자 편집 칸에서도 지움. 씨앗 스크립트(`make_oreum_seed.py`)로 `seed_oreums.sql` 다시 만듦, DB 칸 지우기는 `012_oreums_drop_summary.sql` | ✅ pytest 132건 · 웹 lint · tsc · vitest 201건 · 앱 analyze · test 200건, 새 서버 코드로 실제 DB 읽기(목록 368곳 · 다랑쉬 상세, summary 없음) | ⏳ 012 실행(새 서버 배포 뒤 사용자가 실행) / ⏳ 관리자 오름 편집 화면은 앱 브라우저에 로그인이 없어 보지 못함 |
| 웹: 머리글 로그인 버튼 앞에 펠트 구글 G(`FeltGoogleLogo.tsx`) — 네 색 펠트 조각 · 보풀 가장자리 · 흰 실 바느질, 화면 읽기 이름 "구글로 로그인", 색은 `globals.css` 의 google-* 토큰 | ✅ lint · tsc · vitest 201건 | ✅ 앱 브라우저: 머리글 버튼에 G + 로그인, 크게 키워 펠트 모양 확인 |
| 웹: 오름 상세 카드 스크롤바를 펠트로(`.felt-scrollbar`) — 연한 흙빛 홈, 아이보리빛(soil-300) 펠트 손잡이 + 흰 실 바느질 · 보풀 결, 막대 8px, 스크롤은 카드 안쪽 칸이 맡고 카드 오른쪽 여백(8px)으로 가장자리 · 지도 테두리 점선과 떨어지게(막대 양 끝 모두 둥글게). 파이어폭스는 색만 | ✅ lint · tsc · vitest 201건 | ✅ 앱 브라우저(크롬): 도두봉(리뷰 1건) 상세 카드에서 확인 / ⏳ 파이어폭스 · 사파리는 보지 못함 |
| 해돋이 · 해넘이 추천 카드 말투를 "~요" 존대말로 통일(웹 `brand.ts` · `sun-weather.ts`, 앱 `brand.dart` · `sun_rules.dart`) — ~시게 · ~시오 · ~하오 섞여 있던 것 | ✅ 웹 lint · tsc · vitest 201건, 앱 analyze · test 200건 | ✅ 앱 브라우저 /preview/sun-spots 모든 경우에서 옛 말투 없음 확인 / 챗봇 첫 인사도 "물어보세요."로 바꿈(앱 브라우저에서 챗봇 열어 확인) |
| 웹: 관리자 화면을 마이페이지처럼 탭으로(`AdminTabs.tsx`) — 오름 정보 · 추천 오름 · 관리자 계정, 넓은 화면은 왼쪽 세로 탭, 탭을 바꿔도 카드는 숨기기만(편집 내용 · 목록 유지), 소개 카드 · 리뷰 안내 문구 없앰 | ✅ lint · tsc · vitest 201건 | ✅ 사용자가 로그인한 브라우저에서 /admin 확인 (앱 브라우저는 로그인이 없어 보지 못함) |
| 추천 오름 그림에 유채꽃(canola) 더함 — 서버 `MapSpotArt` · AI 초안 그림 뜻, `013_map_spots_canola.sql`(art 검사 다시 만듦), 웹 펠트 유채꽃(`CanolaFlower.tsx`, 꽃대 세 줄기 · 노란 송이 · 잎맥 바느질, 살랑살랑) · 관리자 그림 고르기 · 지도 장식 | ✅ pytest 133건 · 웹 lint · tsc · vitest 201건 | ✅ 임시 화면에서 큰 그림 · 카드 동그라미 · 지도 크기(28px) 확인 / ⏳ 013 실행 뒤 실제 DB 에 유채꽃 추천을 만들어 지도에서 보기 (사용자) |
| 추천 오름 그림에 분화구(crater) 더함 — 서버 `MapSpotArt` · AI 초안 그림 뜻, `014_map_spots_crater.sql`(유채꽃 · 분화구 함께), 웹 펠트 분화구(`FeltCrater.tsx`, 초록 오름 · 밝은 둘레 턱 · 짙은 굼부리 · 둘레길 · 오르는 길 바느질, 가만히) · 관리자 그림 고르기 · 지도 장식 | ✅ pytest 134건 · 웹 lint · tsc · vitest 201건 | ✅ 임시 화면에서 큰 그림 · 카드 동그라미 · 지도 크기(28px) 확인 / ⏳ 014 실행 뒤 실제 DB 에 분화구 추천을 만들어 지도에서 보기 (사용자) |
| AI 초안이 고른 그림(주제)을 따르게 — 요청 첫 줄에 "추천 주제: ○○", 시스템 예시를 억새에서 빈 틀(<주제>)로 바꿔 쏠림 없앰, 지도 그림 이야기는 쓰지 않게 | ✅ pytest 135건(주제 줄 · 시스템에 억새 없음) | ✅ 실제 Gemini 로 분화구(다랑쉬) · 유채꽃(새별오름) · 조랑말(용눈이오름) 초안이 모두 그 주제로 나옴 |
| 웹: 넓은 화면 좌우 여백 줄임 — 내용 최대 폭 1200 → 1440px(첫 화면 · 머리글 · 바닥글, `docs/design.md`), 해돋이 · 해넘이 말풍선 620 → 720px · 명소 카드 600 → 700px | ✅ lint · tsc · vitest 201건 | ✅ 앱 브라우저 1920×1080: 내용 1440px · 지도 1392px, 좌우 여백 360 → 240px |
| 웹: 지도 아이콘 조금씩 키움 — 오름 아이콘 24→28px 높이(폭 34→40 · 묶음 38→44), 완등 깃발 · 이름 말풍선 자리 맞춤, 추천 장식 28→32px(말 32→36), 비행기 1.15배 | ✅ lint · tsc · vitest 201건 | ✅ 앱 브라우저 1280px: 섬 전체(장식 · 이름표) · 구좌읍 확대(아이콘 · +2 묶음) 확인 / ⏳ 완등 깃발은 로그인이 없어 보지 못함 |
| 웹: "돌하르방에게 묻기" 버튼을 넓은 화면(md 이상)에서 키움 — 돌하르방 30→42px, 글자 15→22px(title), 여백 · 화면 끝 간격 늘림. 휴대폰은 그대로 | ✅ lint · tsc · vitest 201건 | ✅ 앱 브라우저: 1280px 에서 244×75px · 글자 22px, 375px 휴대폰은 169×55px 그대로 |
| 챗봇 첫 인사를 짧고 다정하게 — "어서 오세요! 오름에 대해 무엇이든 물어보세요." (웹 `brand.ts` · 앱 `brand.dart`) | ✅ 웹 vitest 201건 · 앱 test 200건 | ✅ 앱 브라우저에서 챗봇 열어 문구 확인 |
| 웹: 챗봇 대화 창 키움(md 이상) — 폭 400→480px, 높이 640→760px(화면이 낮으면 화면 높이 - 64px 까지), 자리는 버튼과 같게 오른쪽 아래 32px. 휴대폰은 그대로 | ✅ lint · tsc · vitest 201건 | ✅ 앱 브라우저: 1440×900 에서 480×760, 1280×700 에서 480×636(화면 안에 맞음) |
| 웹: 챗봇 대화 창 머리 — 돌하르방 그림과 "돌하르방에게 묻기" 세로 가운데 맞춤(그림 2px 올림 · 글자 optical-center) | ✅ lint · tsc · vitest 201건 | ✅ 앱 브라우저: 그림 가운데와 글자 눈에 보이는 가운데 차이 3.5px → 0.5px 미만, 화면으로 확인 |
| 웹 관리자: 오름 정보 목록을 15개씩 쪽 나누기(이전 · 다음 · 쪽 번호, 멀리 있는 쪽은 …), 찾기 · 숨긴 것만 · 저장 뒤 1쪽으로. 줄마다 있던 고치기 · 숨기기 버튼은 마우스를 올린(또는 키보드로 들어간) 줄에만 보이고, 마우스 없는 기기에선 늘 보임 | ✅ `admin-oreum.test.ts` pageOf · pageNumbers · lint · tsc · vitest 205건 | ✅ 사용자가 /admin 에서 확인 (나는 관리자 로그인이 없어 직접 못 봄) |
| 웹 관리자: 추천 오름의 '추천할 오름' 고르기 — 드롭다운 대신 가로 꽉 찬 검색 칸 + 밑에 결과 목록(눌러서 고름, 고른 줄은 초록). 목록 높이는 다섯 줄로 고정하고 넘치면 안에서 굴림(펠트 스크롤바) — 결과 수에 따라 아래 칸이 들썩이지 않게 | ✅ lint · tsc · vitest 205건 | ✅ 사용자가 /admin 에서 확인 (나는 관리자 로그인이 없어 직접 못 봄) |
| 앱: 완등 도장 — 오름 상세(주차장 · 화장실 아래, 묶음 카드는 길찾기 아래)에 완등 버튼. 로그인 전 "로그인하고 완등 표시하기", 누르면 빨간 펠트 "완등했어요" + "2026년 12월 7일 완등"(한국 날짜), 다시 누르면 묻고 취소(리뷰도 지워진다고 알림). 층: `widgets/summit_button.dart` → `controllers/summits_controller.dart`(먼저 바꾸고 실패하면 되돌림, 사람이 바뀌면 비움) → `api_client.dart` getSummits · putSummit · deleteSummit | ✅ `summit_test.dart` 3건 · `summits_controller_test.dart` 4건 · api 1건 · 화면 2건 · analyze 0 · 테스트 218건 | ✅ 에뮬레이터(API 37, 로컬 api): 로그인 전 버튼, 로그인 뒤 도두봉 "완등했어요 · 2026년 12월 7일 완등" 화면으로 확인 / ⏳ 에뮬레이터에서 진짜 서버로 표시 · 취소를 눌러 보지는 않음(가짜 서버 화면 테스트로만) |
| 앱: 목록 탭 안에 탭 둘 — 오름 목록(검색) · 완등한 오름(최근 순, 이름 · 지역 · 완등한 날, 누르면 지도에서 상세). 마이 메뉴는 계정 카드 아래 메뉴 버튼 둘: 계정 설정(닉네임 · 프로필 · 로그아웃 · 탈퇴) · 리뷰 관리(내 리뷰 카드, 사진, 누르면 닫고 지도에서 상세). 로그아웃 · 탈퇴하면 연 화면이 저절로 닫힘. `api_client.getMyReviews` · `controllers/my_reviews_controller.dart` · `widgets/my_lists.dart` | ✅ `my_reviews_controller_test.dart` 3건 · 목록 화면 3건 · 마이 메뉴 화면 2건 추가(기존 테스트는 계정 설정을 연 뒤로 고침) · 테스트 218건 | ✅ 에뮬레이터: 진짜 계정으로 완등한 오름(도두봉) · 리뷰 관리(글 · 사진) · 계정 설정 화면, 완등 줄을 누르면 상세가 열림 |
| 웹 · 앱: 챗봇 보내기 버튼 화살표를 흰색으로 | ✅ 웹 tsc · lint · vitest 205건 / 앱 analyze · 테스트 218건 | ✅ 개발 서버에서 계산된 색 흰색 · 화면 캡처, 에뮬레이터 화면 캡처 |
| 웹 · 앱: 초록 바탕 버튼의 글자는 모두 흰색 — 웹 `ui.ts` 주 버튼 · 고른 칩, 챗봇 '지도에서 보기' · 키 넣기 · 추천 오름 카드 버튼 · 추천 질문 고른 답 · 검색 버튼 / 앱 `theme.dart` 초록 버튼(못 누를 때만 흙빛) · 챗봇 '지도에서 보기' · 키 넣기. `design.md` 주 버튼 규칙 고침. 버튼이 아닌 초록 동그라미(순서 번호 · 체크)는 그대로 | ✅ 웹 tsc · lint · vitest 205건 / 앱 analyze · 테스트 218건 | ✅ 개발 서버: 초록 바탕 버튼(추천받기 · 검색) 계산된 글자색 흰색, 에뮬레이터: 목록 검색 버튼 흰 글자 / ⏳ 챗봇 '지도에서 보기'는 실제 답이 있어야 나와서 화면으로 못 봄(클래스 · 코드로만 확인) |
| 앱: 리뷰 — 오름 상세 완등 버튼 아래 "리뷰 N" 칸(`widgets/review_section.dart`): 로그인 전 · 완등 전 안내, 완등 뒤 "리뷰 쓰기", 내 리뷰는 맨 위 연두 카드 + 고치기 · 지우기(한 번 더 물음), 불러오는 중 · 없음 · 오류(다시 불러오기). 카드(`review_card.dart`): 아이콘 · 닉네임 · 날짜 · "고침" · 사진 3칸(누르면 크게). 쓰기 칸(`review_form.dart`): 글자 수 n/500, 10자 미만 알림, 사진 최대 3장(남기기 · 빼기 · 더하기, 고를 때 긴 변 1280px 로 줄임). 리뷰 관리에서도 고치기 · 지우기. 층: 화면 → `controllers/reviews_controller.dart` · `my_reviews_controller.dart` → `api_client.dart` getReviews · getMyReview · saveReview(multipart) · deleteReview. 새 패키지 `image_picker`(갤러리에서 사진 고르기) | ✅ `review_rules_test.dart` · `reviews_controller_test.dart` 3건 · api multipart 1건 · `review_test.dart` 화면 5건(로그인 전, 완등 전 · 없음, 쓰기 · 고치기 · 지우기, 사진 고르기, 리뷰 관리 고치기 · 지우기) · analyze 0 · 테스트 230건 | ✅ 에뮬레이터(로컬 api, 진짜 계정): 도두봉 상세의 "리뷰 1" · 내 리뷰 카드(글 · 사진 · 고치기 · 지우기), 고치기 폼(원래 글 39/500 · 원래 사진 · 사진 추가), 사진 추가 → 안드로이드 사진 고르기 창 열림, 취소하면 카드로 돌아옴 / ⏳ 진짜 서버로 올리기 · 지우기는 누르지 않음 — 사용자의 실제 리뷰가 바뀌어서(가짜 서버 화면 테스트로만) |
| 앱: 마이 메뉴 맨 아래 "자료 안내" 카드(공공데이터 · OpenStreetMap 출처 문구)를 지움 (사용자 요청, `brand.dart` `myMenu.sourceTitle` · `source` 도 뺌) | ✅ analyze 0 · 테스트 230건(목록 화면 테스트의 자료 안내 확인 뺌) | ✅ 에뮬레이터: 마이 메뉴에 계정 카드 · 계정 설정 · 리뷰 관리만 보임 |
| 배포: 웹 https://jeju-oreum-web.vercel.app (사용자가 `npx vercel deploy --prod` 로 직접 배포 — 내 CLI 계정은 Not authorized) | ✅ 배포 전 lint · tsc · vitest 205건 | ✅ 앱 브라우저로 배포 주소: 서버 데이터 250곳, 콘솔 오류 없음, '추천받기' · 챗봇 보내기 버튼 초록 바탕 흰 글자 · 흰 화살표(계산된 색), 거문오름 상세의 완등 · "리뷰 0" 칸(배포 서버 `/oreums/21/reviews` 응답) / ⏳ 관리자 화면 · 로그인 뒤 화면은 내 브라우저에 로그인이 없어 못 봄 |
| 웹: 해넘이 · 해돋이 카드 — 흐린 · 비 오는 해넘이 하늘도 맑은 날처럼 네 겹 펠트 띠(회청색 `cloudy-slate` → 구름 회색 → 옅은 회색 `cloudy-mist` → 흐린 하늘, 아래로 갈수록 밝게; 전에는 회색 한 장). 위쪽 회색 구름 띠는 넓은 화면에서 아래가 잘리던 것(비율 유지 slice)을 카드 너비에 맞춰 늘리게 고침. 색은 `globals.css` · `design.md` | ✅ `sun-sky.test.ts` 흐린 일몰 네 겹 1건 · lint · tsc · vitest 206건 | ✅ 개발 서버 `/preview/sun-spots` 1280px 에서 10가지(낮 · 밤 · 새벽 × 맑음 · 흐림 · 비, 여름 낮) 모두 화면 캡처, 375px 에서 구름 띠 확인 / ⏳ 배포 주소에는 다시 배포해야 반영 |

## 오롬 — 관리자 모드 5단계: 지도 추천 오름 편집 (2026-12-07, `my-jeju` 브랜치, 서버 → 웹)

기획: 화면 코드(brand.ts)에 박혀 있던 지도 장식 추천 4곳을 DB(`map_spots`)로 옮기고 관리자가 `/admin` 에서 넣기 · 고치기 · 지우기. 그림은 미리 그려 둔 억새 · 말 · 동백꽃 · 비행기 중에서 고르고(비행기는 하나만), AI(Gemini)는 문구 초안만 씀(저장은 관리자가 읽고 고친 뒤). 숨긴 오름의 추천은 공개 목록에서 빠짐.

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| DB: `011_map_spots.sql`(표 + 비행기 하나만 인덱스 + 처음 4곳) | — | ✅ 사용자가 Supabase 에서 실행 → `GET /map-spots` 200 |
| 서버: `GET /map-spots`(공개) · `GET/POST /admin/map-spots` · `PUT/DELETE /admin/map-spots/{id}` · `POST /admin/map-spots/draft` (api.md 먼저). 새 `services/map_spots.py`(문구 길이 422, 숨긴 · 없는 오름 422, 비행기 둘 409, AI 초안: DB 사실만 주고 길이에 맞춰 자름, 실패 503/502) → `repo` 지도 추천 함수 5개 | ✅ 새 `test_map_spots.py` 16건 · pytest 133건 | ✅ 로컬 서버(실제 Supabase · 실제 Gemini)에서 크롬으로: `GET /map-spots` · `GET /admin/map-spots` 200, AI 초안 `POST /admin/map-spots/draft` 200 → 새별오름 억새 추천 저장 `POST` 201(공개 목록에 6번으로 나옴), 지우기 `DELETE` 204(실수로 원래 따라비 추천을 지움 → `011` 다시 실행해 5번으로 되살림) / ⏳ 고치기(`PUT`)는 서버 기록에 없음(단위 테스트로만) |
| 웹: 지도(`JejuMap`)가 `hooks/useMapSpots` 로 서버 추천을 받아 장식을 그림(억새 · 말 · 동백꽃은 오름 곁, 비행기는 추천이 있을 때만, 불러오지 못하면 장식만 빠짐). 카드는 `MapSpotCard` 하나로, 그림은 `MapSpotArt.tsx`. 예전 `CamelliaSpotCard` · `PlaneSpotCard` · `lib/camellia.ts` · `findPlaneSpot` · brand 의 추천 문구 지움. 관리자 칸 `AdminMapSpots.tsx` · `AdminMapSpotForm.tsx`(그림 고르기 · 오름 찾기 · 글자 수 · AI 초안) → `hooks/useAdminMapSpots.ts` → `lib/api.ts` | ✅ `map-spots.test.ts` 다시 씀 · `api.test.ts` +2건 · vitest 201건, lint · tsc · build 통과 | ✅ 앱 브라우저(3000): 옛 서버(`/map-spots` 404)에서도 지도 · 이름표 13개 그대로 · 장식만 빠짐. 새 서버에서 억새 · 말 · 동백꽃 버튼과 비행기가 그려지고, 억새를 누르면 용눈이오름 카드(DB 문구) 표시 / ✅ 관리자 칸에서 AI 초안 · 저장 · 지우기(위 서버 기록) / ⏳ 고치기 |

## 오롬 — 관리자 모드 4단계: 오름 정보 편집 (2026-12-07, `my-jeju` 브랜치, 서버 → 웹)

기획: `/admin` "오름 정보 편집" 칸 — 찾기 · 숨긴 것만 · 새 오름 · 고치기 · 숨기기/다시 보이기. **오름은 지우지 않고 숨김**(summits · reviews 가 on delete cascade 라 지우면 사용자 기록이 사라짐 — 사용자가 고름). 숨긴 오름은 누구나 보는 목록 · 상세 · 코스 · 대화 추천에서 빠지고 새 완등 · 리뷰는 404, 기록은 남음. 새 오름 번호는 가장 큰 연번 + 1. 난이도 · 거리 · 시간은 서버 계산 그대로.

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| DB: `010_oreums_hidden.sql`(`oreums.hidden` 칸) | — | ✅ 사용자가 Supabase 에서 실행 |
| 서버: `GET/POST /admin/oreums` · `PUT/DELETE /admin/oreums/{id}` · `POST /admin/oreums/{id}/restore` (api.md 먼저). 새 `services/admin_oreums.py`(입력 규칙 → 422 한국어 이유) → `repo.list_all_oreums` · `get_oreum_any` · `insert_oreum` · `update_oreum`. 누구나 보는 `list_oreums` · `get_oreum` 은 숨긴 오름을 거름 | ✅ 새 `test_admin_oreums.py` 18건: 401 · 403, 새 번호 · 빈칸 정리 · manual 출처, 규칙 10가지 422, 위치 없으면 출처 null, 고치기 · 없는 번호 404, 숨기기(두 번도 204) → 공개 목록 · 상세에서 빠짐 · 완등 기록 남음 → 다시 보이기, 숨긴 오름 완등 404, 관리자 목록 가나다순 · pytest 117건 | ✅ 로컬 서버(실제 Supabase)에서 크롬으로 `GET /admin/oreums` 200, 105번 숨기기 `DELETE` 204 → 홈 목록 200, 다시 보이기 `restore` 200, 새 오름 `POST /admin/oreums` 201(369번 "시범용", 공개 목록에 나옴)(사용자 확인) / ⏳ 고치기(`PUT`)는 서버 기록에 없음(단위 테스트로만) |
| 웹: `AdminOreums.tsx`(찾기 · 숨긴 것만 · 개수 · 줄마다 고치기 · 숨기기 한 번 더 묻기 · 다시 보이기, 불러오는 중 · 없음 · 오류 다시 시도) → 고치는 동안 `AdminOreumForm.tsx`. `hooks/useAdminOreums.ts` → `lib/api.ts`(`fetchAdminOreums` · `saveAdminOreum` · `hideAdminOreum` · `restoreAdminOreum`). 칸 ↔ 서버 모양 · 거르기는 `lib/admin-oreum.ts` | ✅ 새 `admin-oreum.test.ts` 8건 · `api.test.ts` +2건 · vitest 198건, lint · tsc · build 통과 | ✅ 위 숨기기 · 다시 보이기 / ⏳ 저장 칸은 위와 같은 이유, 배포 안 함 |

## 오롬 — 관리자 모드 3단계: 관리자 계정 넣기 · 빼기 (2026-12-07, `my-jeju` 브랜치, 서버 → 웹)

기획: `/admin` 맨 위 "관리자 계정" 칸. 관리자는 누구나 이메일로 다른 관리자를 넣고 뺌. 주인(`OWNER_EMAIL`)은 목록 맨 위 왕관 · 뺄 수 없음, 나 자신도 뺄 수 없음(관리자가 0명이 되는 일을 막음). 아직 가입 안 한 이메일도 넣을 수 있음(그 사람이 로그인하는 순간부터 관리자).

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| 서버: `GET /admin/admins` · `POST /admin/admins`(201) · `DELETE /admin/admins/{email}`(204) (api.md 먼저). `services/admin.py`(이메일 소문자 · 모양 확인 422, 이미 관리자 · 주인 409, 주인 · 나 자신 빼기 409, 없으면 404) → `repo.list_admins` · `add_admin` · `remove_admin` | ✅ `test_admin.py` 더함: 관리자 아니면 403, 목록에 주인 빠짐, 넣기(대문자 → 소문자 · 넣은 사람 기록), 잘못된 이메일 422, 중복 · 주인 409, 주인 · 자신 빼기 409, 없으면 404 · pytest 100건 | ✅ 로컬 서버(실제 Supabase 설정)에서 크롬으로 시험 이메일을 넣고 뺌 → `GET /admin/admins` 200, `POST /admin/admins` 201, `DELETE /admin/admins/…` 204(사용자 확인) |
| 웹: `AdminAccounts.tsx`(주인 줄 · 목록 · "나" 표시 · 빼기 한 번 더 묻기 · 넣기 칸, 불러오는 중 · 오류 다시 시도) → `hooks/useAdminAccounts.ts` → `lib/api.ts`(`fetchAdmins` · `addAdmin` · `removeAdmin`). 이메일 정리 · 모양 확인은 `lib/admin.ts` | ✅ `admin.test.ts` · `api.test.ts` 더함 · vitest 188건, lint · tsc · build 통과 | ✅ 위와 같음 / ⏳ 배포 안 함 |

## 오롬 — 관리자 모드 2단계: 모든 리뷰 삭제 (2026-12-07, `my-jeju` 브랜치, 서버 → 웹)

기획: 관리자는 오름 상세의 남의 리뷰마다 "관리자 삭제" → 카드 안에서 한 번 더 묻고 지움. 리뷰 · 사진만 지우고 완등 기록은 둠.

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| 서버: `DELETE /admin/reviews/{review_id}` (api.md 먼저). 새 `routers/admin.py`(모든 주소에 `require_admin`) → `services/reviews.delete_review_as_admin` → `repo.get_review_by_id` · `delete_review_by_id`. 없는 번호 404 | ✅ `test_admin.py` +3건: 401 · 쓴 사람 본인도 관리자가 아니면 403, 남의 리뷰 · 사진만 지우고 다른 리뷰 · 완등은 그대로, 다시 지우면 404, admins 표의 관리자도 가능 · pytest 91건 | ✅ 로컬 서버(실제 Supabase 설정)에서 크롬으로 다른 계정의 리뷰를 지움 → `DELETE /admin/reviews/8` 204, 목록에서 사라짐(사용자 확인) |
| 서버 고침(1단계): `admins` 표가 없을 때 주인이 아닌 사람의 `GET /me/admin` 이 500 → 표를 읽지 못하면 "관리자 아님"(false)으로 닫음, 주인은 그대로 | ✅ `test_admins_table_error_means_not_admin` | ✅ 위 확인 중 서버 기록에서 500 을 찾음 / ⏳ 고친 뒤 실제 서버로 다시 보지는 않음(단위 테스트로 확인) |
| 웹: `lib/api.ts` `deleteReviewAsAdmin`(404 는 이미 지운 것으로) → `useReviews.removeAsAdmin`(목록에서 바로 뺌) → `ReviewSection` 의 `AdminRemove`(관리자만, 남의 리뷰 카드). `OreumDetail` 이 `useAdmin` 으로 관리자인지 넘김 | ✅ `api.test.ts` +2건 · vitest 184건, lint · tsc · build 통과 | ✅ 위와 같음 / ⏳ 배포 안 함 |

## 오롬 — 관리자 모드 1단계: 관리자 인식 (2026-12-07, `my-jeju` 브랜치, 서버 → 웹)

기획(전체 5단계): 1) 관리자 인식 2) 모든 리뷰 삭제 3) 관리자 계정 추가 · 삭제 4) 오름 정보 CRUD(`oreums`) 5) 지도 추천 오름 편집(기존 4개도 DB 로, 아이콘은 정해 둔 그림에서 고르고 AI 는 멘트만). 관리자 화면은 웹에만.
이번 단계: 주인 관리자(서버 설정 `OWNER_EMAIL`, 기본값 지정, 지울 수 없음) + `admins` 표의 이메일이면 관리자. 화면은 서버에 묻기만 하고, 막는 것은 서버(`require_admin` → 403).

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| 서버: `GET /me/admin` → `{ is_admin }` (api.md 먼저 고침). `services/admin.py` 의 `is_admin`(주인은 DB 를 보지 않음 · 이메일 소문자 비교) → `repo.is_admin_email`. 문지기 `auth.require_admin`(다음 단계 `/admin/...` 용). 표 `admins`(`009_admins.sql`) | ✅ `test_admin.py` 9건: 로그인 없으면 401, 주인은 표 없이도 관리자(대소문자 무시), 표에 있으면 관리자, 그 밖 · 이메일 없음은 false, 쿼리로 보낸 이메일 무시, `require_admin` 403 · 통과 · pytest 87건 | ✅ 로컬 서버(8000, 실제 Supabase 설정): 크롬 로그인 뒤 `GET /me/admin` 200, 토큰 없음 · 틀린 토큰 401 / ⏳ `009_admins.sql` 은 아직 Supabase 에서 실행하지 않음(주인은 표 없이 동작, 3단계 전에 실행), 배포 안 함 |
| 웹: `hooks/useAdmin.ts`(사람이 바뀔 때만 다시 물음) → `lib/api.ts` 의 `fetchAdminStatus`. 계정 메뉴(`ProfileMenu`)에 관리자만 "관리자" 링크. `/admin`(`AdminPage`): 로그인 전 · 확인 중 · 오류(다시 확인) · 관리자 아님 · 관리자(다음 단계 목록 "준비 중") | ✅ `api.test.ts` fetchAdminStatus 2건 · vitest 182건, lint · tsc · build 통과 | ✅ 로그인 전 `/admin` 안내 · 로그인 버튼(앱 브라우저). 크롬에서 주인 계정으로 로그인 → 메뉴에 "관리자", `/admin` 목록 표시(사용자가 눈으로 확인) |

로컬에서 로그인을 확인하려면 서버가 웹과 같은 Supabase 프로젝트를 봐야 합니다. `api/.env` 가 로컬 연습 DB 를 가리키면 모든 로그인 주소가 401 입니다.

## 오롬 — 마이페이지에서 내 완등 · 내 리뷰 목록 (2026-12-04, `my-jeju` 브랜치, 서버 → 웹)

기획: 마이페이지 탭 세 개 — "계정 설정"(프로필 카드 · 닉네임 · 아이콘 · 탈퇴) · "완등한 오름 관리" · "리뷰 관리", 넓은 화면은 왼쪽 세로 탭 · 오른쪽 내용. 누르는 기능은 이번에는 없음. 완등 목록은 있던 `GET /me/summits`, 리뷰 목록은 새 `GET /me/reviews`. 오름 이름은 화면이 오름 목록에서 찾음.

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| 서버: `GET /me/reviews` — 내가 쓴 리뷰 전부(최신순, 공개 리뷰 모양 그대로 · user_id 없음). 층: `routers/reviews.py` → `services/reviews.py` 의 `list_my_reviews` → `repo.list_user_reviews`(user_id 조건) | ✅ `test_reviews.py`: 로그인 없으면 401, 내 것만 · 최신순 · user_id 안 내보냄 · 안 썼으면 `[]` · pytest 78건 | ✅ 로컬 서버(8000)를 다시 켜서 `/me/reviews` 401 · openapi 에 주소 있음 / ✅ 로그인한 실제 호출: 웹 "리뷰 관리" 탭에 내 리뷰(도두봉 · 사진 1장)가 옴 |
| 웹: 마이페이지 탭 — 넓은 화면은 왼쪽 위 "마이페이지" 밑에 세로 탭(계정 설정 · 완등한 오름 관리 · 리뷰 관리), 오른쪽에 지금 탭 이름(부제목, `text-title` 로 제목보다 한 단계 작게 · 탭 줄 높이에서 시작)과 내용. 휴대폰은 위아래로 쌓고 탭은 가로. 프로필 카드(아이콘 · 닉네임 · 이메일)는 계정 설정 탭에만. 완등 목록: 붉은 깃발 · 이름 · 지역 · 완등한 날, 리뷰 목록: 리뷰 카드(쓴 사람 대신 오름 이름 — `ReviewCard` 의 `heading`). 불러오는 중 · 비었을 때 · 오류(다시 시도). 층: `MyTabs.tsx` → `hooks/useMyLists.ts` → `lib/api.ts`(`fetchMyReviews`), 이름 붙이기는 `lib/my-lists.ts` | ✅ `my-lists.test.ts` 3건(이름 · 지역 붙이기 · 순서 그대로, 없는 오름은 대신할 이름, 빈 목록) · lint · tsc · 테스트 177건 · build | ✅ 미리 보기(3000, 1100×800 · 375×812)에서 사용자가 로그인 → 계정 설정(프로필 카드 · 닉네임 · 아이콘 · 탈퇴), 완등한 오름 관리(도두봉 · 2026년 12월 4일), 리뷰 관리(도두봉 리뷰 · 사진) 확인, 휴대폰은 탭 세 개가 한 줄 · 가로 넘침 없음 |
| 웹: 마이페이지 왼쪽 제목 · 탭은 스크롤을 따라오지 않게(sticky 뺌). 완등한 오름 관리: 줄마다 붉은 "완등 취소" → 그 줄에서 한 번 더 물음(리뷰가 있으면 "리뷰와 사진도 지워져요"), 취소하면 그 오름 리뷰도 목록에서 뺌. 리뷰 관리: 카드마다 고치기(오름 상세와 같은 `ReviewForm` 을 그 자리에) · 지우기(한 번 더 물음). 다시 불러오지 않고 목록을 바로 고침(`hooks/useMyLists.ts`, 계산은 `lib/my-lists.ts` 의 `afterSummitCancel` · `afterReviewSave` · `afterReviewRemove`) | ✅ `my-lists.test.ts` 3건 더함(완등 취소 → 리뷰도 뺌, 고친 리뷰 · 오름 이름 그대로, 지운 리뷰만 뺌) · lint · tsc · 테스트 180건 · build | ✅ 미리 보기(3000, 1100×800, 로그인): 스크롤하면 왼쪽 칸이 따라오지 않음, 도두봉 "완등 취소" → 확인 칸(리뷰 경고) → 그대로 두기, 리뷰 고치기 칸 열기 → 취소, 지우기 확인 → 취소 / ⏳ 실제 취소 · 저장 · 삭제는 누르지 않음(사용자의 실제 기록이 지워져서) |
| 배포 (Vercel Production, 커밋 c03a9b7, narae13 팀, 사용자 터미널의 vercel 65.14): 서버(`jeju-oreum-api`) → 웹(`jeju-oreum-web`) | — | ✅ 배포 서버: `/health` 200, `/me/reviews` 로그인 없이 401, 웹 주소에서 `/me/reviews` GET · authorization CORS 허용. 배포 웹: `/my` 로그인 전 화면 · 콘솔 오류 없음(배포 직후 한 번 404 → 곧 200) / ⏳ 배포 웹에서 로그인한 탭 화면은 미리 보기 창에 배포 사이트 로그인이 없어 보지 못함 |

## 오롬 — 구글 로그인 (2026-12-04, `my-jeju` 브랜치, 웹만)

Supabase 는 화면에서 로그인에만 씁니다(`lib/supabase.ts`). 서버 `/me` 확인은 아직 없음 — 사용자 데이터를 다룰 때 서버 작업으로 따로.

| 할 일 | 단위 테스트 | 화면 확인 |
|---|---|---|
| 웹: 머리글 오른쪽 로그인 칸(`LoginButton`) — 로그인 전 "구글로 로그인", 후 "(이메일 앞부분)님 · 로그아웃", 설정이 비면 "로그인 준비 중". 로그인 뒤 보던 화면으로 돌아옴(우리 사이트 경로만 허락, `lib/auth.ts`). 상태는 `AuthProvider`. 공개 키는 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`(예전 `..._ANON_KEY` 도 받음) | ✅ `auth.test.ts`(돌아올 주소 · 남의 사이트 주소 막기 · 짧은 이름) · lint · tsc · 테스트 135건 · 빌드 | ✅ 개발 서버(3000): 설정 없을 때 "로그인 준비 중", 설정 뒤 버튼 → accounts.google.com(돌아올 주소 localhost:3000/). 로그인 뒤 이름 · 로그아웃, 로그아웃 뒤 버튼으로 돌아옴은 **사용자가 자기 크롬에서 직접 확인** / ⏳ 배포 주소는 Supabase Redirect URLs 에 아직 없음 |
| 웹: 처음 로그인하면 프로필 고르기 창(`ProfilePicker`) — 우리가 준비한 펠트 아이콘 7종(돌하르방 · 감귤 · 흑돼지 · 노루 · 동백꽃 · 바다 · 유채꽃, `ProfileIcon.tsx`)만, 돌하르방을 미리 골라 둠, 닫기 없음. 고른 값은 로그인 계정 `user_metadata.profile_icon` 에 이름만(새 테이블 없음). 머리글 이름 옆에 아이콘. 목록 · 읽기 규칙 `lib/profile.ts`, 문구 `brand.ts` `profilePicker`, 색 `blackpig` · `blackpig-light`(design.md 에 더함). 미리 보기 `/preview/profile-picker`(저장 안 함) | ✅ `profile.test.ts`(7종 · 기본 돌하르방 · 저장 값 읽기 · 없는 이름 무시) · lint · tsc · 테스트 140건 · 빌드 | ✅ 개발 서버 `/preview/profile-picker`: 7종 보임, 누르면 큰 아이콘이 바뀜, "이 친구로 할게요" → 고른 아이콘. 실제 계정: 처음 로그인 → 창 → 고르기 → 머리글 아이콘은 **사용자가 자기 크롬에서 직접 확인** / ⏳ 한 번 고른 뒤 바꾸는 화면은 아직 없음(요청 범위 밖) |
| 웹: 머리글 다듬기 — 로그인 버튼은 아이콘 없이 "로그인"만, 로그인 뒤에는 프로필(아이콘 · 이름 · ▾)을 누르면 아래로 메뉴(이메일 · 로그아웃, `ProfileMenu.tsx`). 바깥 누르기 · Esc 로 닫힘. 미리 보기 `/preview/profile-picker` 에도 메뉴를 띄움 | ✅ lint · tsc · 테스트 140건 · 빌드 (순수 함수가 없는 화면 변경이라 새 단위 테스트 없음 — 화면으로 확인) | ✅ 개발 서버: 로그인 전 머리글 "로그인", 미리 보기에서 메뉴 열기 → Esc · 바깥 누르기로 닫힘 → 로그아웃 누르기 동작. 실제 로그인 머리글의 메뉴 · 로그아웃은 **사용자가 자기 크롬에서 직접 확인** |
| 서버: 탈퇴 `DELETE /me` — 토큰으로 확인한 사람만 지움(`auth.py` `get_current_user`, 본문 · 쿼리의 ID 는 무시), `repo.delete_user`(Supabase 관리자 기능, 찜 · 일정은 cascade), 실패하면 502. api.md 먼저 고침 | ✅ `test_me.py` 3건(토큰 없음 · 틀림 401, 토큰 주인만 지움, 실패 502) · pytest 53건 | ✅ 로컬 서버(8000, 진짜 Supabase): 토큰 없음 401, 틀린 토큰 401, `/health` 200 / ⏳ 진짜 계정을 지우는 것은 웹 탈퇴 화면에서 확인 |
| 웹: 탈퇴하기 — 프로필 메뉴의 로그아웃 밑에 붉은 글자 "탈퇴하기", 누르면 확인 창(`DeleteAccountDialog`: 취소 · 붉은 탈퇴하기, Esc · 바깥 누르기로 닫힘, 실패하면 창에 문구). 서버 `DELETE /me`(`lib/api.ts` `deleteMe`) 성공 뒤 이 기기 로그인 정보도 지움(`AuthProvider`). 문구 `brand.ts` `deleteAccount` | ✅ `api.test.ts` `deleteMe` 3건(머리글 · 401 · 502/서버 꺼짐) · lint · tsc · 테스트 143건 · 빌드 | ✅ 미리 보기: 붉은 메뉴 → 확인 창 → 실패 문구 → Esc 닫힘. 처음에 로컬 api 가 연습용 Supabase(api/.env 의 localhost)를 보고 있어 진짜 토큰을 401 로 거절 → `.env.production` 값으로 로컬 api 를 다시 켠 뒤 **사용자가 크롬에서 실제 탈퇴 확인** / ⏳ 구글 "연결된 앱" 목록에는 남음 → 다음 줄에서 연결 끊기 |
| 서버: 탈퇴할 때 구글 연결 끊기 — `X-Google-Token` 머리글이 오면 계정을 지우기 전에 구글 revoke(`services/google_revoke.py`), 끊지 못해도 탈퇴는 진행. 순서 · 규칙은 `services/account.py`. 응답이 `204` → `200 { "google_disconnected": bool }` 로 바뀜(api.md 먼저 고침) | ✅ `test_me.py` 5건(401 이면 구글도 안 부름, 토큰 없으면 구글 안 부름, 구글 먼저 끊고 지움, 구글 실패해도 탈퇴, 502) · pytest 55건 | ✅ 진짜 구글 revoke 주소에 가짜 토큰 → False(끊지 못함으로 처리). 로컬 api 다시 켬 / ⏳ 진짜 구글 토큰으로 끊기는 웹 화면에서 확인 |
| 웹: 탈퇴할 때 구글 로그인을 한 번 더 → 돌아와서 탈퇴 — 확인 창에서 누르면 "탈퇴하려던 중"을 탭 저장소에 적고(`lib/delete-intent.ts`, 10분 · 한 번만, 주소에는 두지 않음) 구글로. 돌아오면 새 구글 토큰(`provider_token`)과 함께 `DELETE /me`, "탈퇴하는 중…" → 실패면 문구 · 다시 시도, 마치면 "탈퇴했어요" 안내(구글 못 끊었으면 직접 끊는 곳 안내, `DeleteAccountDone`) | ✅ `delete-intent.test.ts` 3건 · `api.test.ts` 구글 토큰 머리글 1건 · lint · tsc · 테스트 147건 · 빌드 | ✅ 미리 보기: 확인 창(구글 한 번 더 안내) · 실패 문구 · Esc · 완료 창 두 가지. 로컬 api(진짜 Supabase 설정)로 **사용자가 크롬에서 탈퇴 → 구글 "타사 앱 및 서비스" 목록에서 빠진 것 확인** / ⏳ 배포 서버 · 배포 웹에는 아직 |
| 배포 (Vercel Production, 커밋 64669e4, narae13 팀): 사용자가 Supabase Redirect URLs 에 `https://jeju-oreum-web.vercel.app/**` · Site URL 추가, 구글 OAuth 동의 화면 게시. 웹 Production 환경변수에 `NEXT_PUBLIC_SUPABASE_URL` · `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`(공개 값) 추가 → 서버(`jeju-oreum-api`, 저장소 맨 위에서 VERCEL_PROJECT_ID 로 지정) → 웹 배포 | — | ✅ 배포 서버: `/health` · `/oreums` 200, `DELETE /me` 토큰 없음 · 틀림 401, 웹 주소에 DELETE · `X-Google-Token` CORS 허용. 배포 웹: "로그인" 버튼, 콘솔 오류 없음, 누르면 구글(돌아올 주소 배포 웹). 로그인 → 프로필 고르기 → 로그아웃 → 탈퇴(구글 한 번 더) → "탈퇴했어요" → 구글 연결된 앱에서 빠짐은 **사용자가 크롬에서 직접 확인**. 이 PC 의 Claude 셸 쪽 vercel(65.8)은 다른 계정이라, 사용자 터미널(65.14, naraenar)에서 실행 |
| 웹: 마이페이지 `/my`(`MyPage.tsx`) — 닉네임 정하기(`MyNicknameForm`, `user_metadata.nickname`, 머리글 이름은 닉네임 → 없으면 이메일 앞부분), 프로필 바꾸기(`MyProfileIconForm`, 고르기 칸은 처음 고르기 창과 같은 `ProfileIconGrid`), 탈퇴하기를 프로필 메뉴에서 마이페이지로 옮김(`MyDeleteAccount`). 프로필 메뉴에 "마이페이지" 링크, 머리글 로고 → 홈. 로그인 전 · 설정 없음 상태 문구는 `brand.ts` `myPage` | ✅ `nickname.test.ts`(빈 값 · 다듬기 · 읽기) · lint · tsc · 테스트 · 빌드 | ✅ 개발 서버: `/my` 로그인 전 안내. 실제 계정으로 닉네임 저장 → 머리글 이름 바뀜, 프로필 바꾸기, 마이페이지 탈퇴는 **사용자가 자기 크롬에서 직접 확인** / ⏳ 배포 웹에는 아직 |
| 웹: 닉네임 규칙 2~16자 · 한글 · 영문 · 숫자 · `_` (`lib/nickname.ts`) — 규칙을 미리 적지 않고, 저장을 눌렀는데 어기면 칸이 붉어지고 아래에 경고로 규칙을 알림(다시 치면 사라짐). 펠트 아이콘에 해녀를 더해 8종, 고르기 칸은 4개씩 두 줄(`ProfileIconGrid`). 글 적는 칸을 누르면 테두리가 두 겹으로 보이던 것 → 칸 테두리만 초록으로(`globals.css` 의 전체 포커스 테두리에서 `input[type="text"]` 를 뺌) | ✅ `nickname.test.ts`(2자 · 16자 경계, 띄어쓰기 · `-` · `!` · 이모지 · 자모만 거절, 규칙 문구) · `profile.test.ts`(8종) · lint · tsc · 테스트 153건 · 빌드 | ✅ 개발 서버 `/preview/profile-picker`: 4개씩 두 줄, 해녀 그림. 시험용 글칸을 눌러 바깥 테두리 없음 · 칸 테두리 초록 확인. 실제 마이페이지의 경고 · 두 줄 · 테두리는 **사용자가 자기 크롬에서 직접 확인** / ⏳ 배포 웹에는 아직 |
| 웹: 닉네임 · 프로필 저장이 "저장하지 못했어요"로 실패 → 다른 곳(배포 사이트)에서 탈퇴해 서버엔 없는 로그인이 localhost 브라우저에 남아 있던 것으로 봄. 사이트를 열 때 `getUser` 로 한 번 확인해 없어졌으면 이 기기 로그인 정보를 지움, 저장 실패 때 콘솔에 실제 이유를 남기고 같은 경우면 로그아웃(`lib/auth.ts` `isSessionGone`, `AuthProvider`). 구글 이메일이 보이던 머리글 · 프로필 메뉴를 닉네임으로(마이페이지 카드는 닉네임 밑에 이메일을 그대로 둠 — 사용자 요청), 아직 안 정했으면 "오롬 친구"(`brand.ts` `noNickname`). 이메일로 이름을 만들던 `shortName` 은 뺌 | ✅ `auth.test.ts` `isSessionGone` 2건(세션 · 계정 없음 오류 / 오류 없음 · 서버 못 닿음 · 500 · 422) · lint · tsc · 테스트 153건 · 빌드 | ✅ 개발 서버: 서버에 없는 가짜 로그인을 넣고 `/my` → 저절로 지워지고 로그인 안내, 미리 보기 메뉴에 닉네임만(이메일 없음). 다시 로그인한 뒤 닉네임 · 프로필 저장은 **사용자가 자기 크롬에서 직접 확인** / ⏳ 마이페이지 카드의 이메일 줄은 로그인해야 보여 아직 화면으로 못 봄(tsc · 테스트만). 실패 때의 실제 오류 문구는 크롬 연결이 끊겨 보지 못함(원인은 추정). 배포 웹에는 아직 |

## 오롬 — 앱에도 로그인 · 완등 · 리뷰 (2026-12-04, `my-jeju` 브랜치, 앱만)

기획: 웹과 같은 기능 · 비슷한 디자인. 순서: ① 상세 카드(사진 빼기) → ② 구글 로그인 + 마이 메뉴(`supabase_flutter`) → ③ 완등 버튼 · 지도 깃발 → ④ 리뷰(`image_picker`). 서버는 웹 때 만든 주소를 그대로 씀.

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| 앱: 오름 상세 카드 — 사진(저작권) · 사진 출처 줄 뺌, 이름 크게(`AppText.displaySm`), 소재지 옆 작은 "길찾기"(아이콘 없음, `DirectionsButton`), 맨 아래 큰 길찾기 · 상세의 "출발지: 내 위치" 안내 뺌(묶음 카드는 그대로). 웹 상세와 같은 순서 | ✅ 출발지 테스트 3건을 안내 문구 대신 길찾기 주소(`/link/from/`)로 확인하게 바꿈 · analyze 0 · 테스트 175건 | ✅ `flutter build web` + 미리 보기(3200, 375×812): 송악산 상세에서 사진 없음 · 이름 · 소재지 옆 길찾기 · 숫자 칸 · 소개 · 주차장/화장실 확인 / ⏳ 안드로이드 에뮬레이터는 이번에 켜지 않음(이 PC 에서 장치가 잡히지 않음) |
| 앱: 구글 로그인 · 로그아웃(새 패키지 `supabase_flutter`) — 마이 메뉴 맨 위 계정 칸: 로그인 전 안내 + "구글로 로그인", 로그인 뒤 닉네임(없으면 "오롬 친구") · 이메일 · 로그아웃, 설정 없으면 안내. 층: `screens/my_menu_screen.dart` → `controllers/auth_controller.dart` → `auth/auth_gateway.dart`(진짜는 `supabase_auth_gateway.dart`, 테스트는 가짜). 휴대폰은 `com.goldmagnet.jejuhanbakwi://login-callback` 으로 돌아옴(AndroidManifest intent-filter), 웹 미리 보기는 지금 주소. 남은 로그인이 서버에 없으면 이 기기 정보 지움. 규칙 `profile_rules.dart`(웹 nickname.ts · profile.ts 와 같음). `env.example.json` 에 SUPABASE_URL · SUPABASE_PUBLISHABLE_KEY 이름만 | ✅ `profile_rules_test.dart` 3건 · `auth_controller_test.dart` 4건 · `my_menu_test.dart` 3건(버튼 → 로그인 → 닉네임 · 이메일 → 로그아웃, 기본 이름, 구글을 못 열 때 안내) · analyze 0 · 테스트 185건 | ✅ `flutter build web --dart-define-from-file=env.json` + 미리 보기(3200): 버튼을 누르면 구글 화면(PKCE, 돌아올 주소 localhost:3200). 사용자가 Supabase Redirect URLs 에 `http://localhost:3200` · 앱 주소를 등록하고 **직접 로그인해 확인** / ✅ 안드로이드 에뮬레이터(API 37, `flutter run --dart-define-from-file=env.json`): 사용자가 Redirect URLs 에 앱 주소를 넣고 구글 로그인 → 앱으로 돌아와 마이 메뉴에 닉네임 · 이메일 · 로그아웃(화면 캡처로 확인) |
| 앱: 프로필 아이콘 · 닉네임 — 펠트 배지 여덟 가지를 웹 ProfileIcon.tsx 좌표 그대로 Canvas 로(`widgets/profile_icon.dart`, 좌표 읽기 `svg_path.dart`, 웹의 흔들린 가장자리 필터는 뺌), 색 10가지 `theme.dart` 에 웹과 같은 값. 마이 메뉴: 계정 카드 아이콘 + 닉네임 칸(규칙은 저장 누를 때만) + 프로필 바꾸기(바꿨을 때만 저장). 처음 로그인(아이콘 없음)이면 닫기 없는 고르기 창(`profile_picker.dart`). 저장은 user_metadata(`AuthGateway.updateMetadata`) | ✅ `profile_icon_test.dart` 5건(세모 · T 물결 · 모르는 명령 · 여덟 가지 그리기 · 잘못된 값 저장 안 함) · `my_menu_test.dart` 5건(로그인 → 이름, 처음 로그인 고르기 창 · 바깥 눌러도 안 닫힘 · 저장, 닉네임 규칙 · 저장, 아이콘 바꿨을 때만 저장 · 실패 안내, 구글 못 열 때) · analyze 0 · 테스트 192건 | ✅ 안드로이드 에뮬레이터: 마이 메뉴에 웹에서 고른 아이콘 · 닉네임 · 여덟 칸 확인(캡처), **사용자가 닉네임 · 아이콘 저장을 직접 확인** |
| 앱: 탈퇴 · 로그아웃 자리 — 마이 메뉴 맨 아래 가로로 긴 흰 "로그아웃" + 붉은 바탕 흰 글자 "탈퇴하기"(설명 없이 버튼만, `widgets/delete_account.dart`). 흐름은 웹과 같음: 확인 창 → 구글 로그인 한 번 더 → 10분 안에 돌아오면 `DELETE /me`(구글 토큰을 X-Google-Token 으로) → 이 기기 로그아웃 → 끝 안내(구글 연결을 끊었는지), 실패하면 다시 시도(구글부터) | ✅ `auth_controller_test.dart` 탈퇴 묶음 · `api_client_test.dart` deleteMe · `my_menu_test.dart` 7건(로그아웃이 탈퇴 위, 탈퇴 흐름, 실패 · 다시 시도) · analyze 0 · 테스트 200건 | ✅ 안드로이드 에뮬레이터: 맨 아래 로그아웃 · 탈퇴하기 버튼 모양 · 자리 확인(캡처) / ⏳ 실제 탈퇴는 하지 않음 — 지금 계정의 완등 · 리뷰 · 사진이 진짜로 지워져서, 예비 구글 계정으로 해 볼 것 |

**앱은 여기까지 (2026-12-04 사용자 결정)** — ③ 완등 버튼 · 지도 깃발, ④ 리뷰는 아직 안 함.

## 오롬 — 완등 · 리뷰 (2026-12-04, `my-jeju` 브랜치, 웹만)

기획: 완등(오름에 올랐다는 스탬프) · 리뷰(모두에게 공개, 완등한 오름에만 한 사람당 1개, 글 10~500자 · 사진 최대 3장). 순서: ① 서버 완등 → ② 웹 완등 버튼 · 지도 깃발 → ③ 서버 리뷰 글 → ④ 서버 리뷰 사진 → ⑤ 웹 리뷰.

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| 서버: 완등 `GET · PUT · DELETE /me/summits` (api.md 먼저 고침). 표 `summits`(`005_summits.sql`, 사람 + 오름이 기본 키, 탈퇴하면 cascade, 화면 접근 막음). 층: `routers/summits.py` → `services/summits.py`(없는 오름 404) → `repo.py`(모든 질의에 user_id). 로컬 Docker DB 에도 005 를 붙임 | ✅ `test_summits.py` 6건(로그인 없음 401, 최근 순, 두 번 눌러도 처음 시각, 없는 오름 404, 남의 기록은 그대로, 안 한 것 취소도 204) · pytest 61건 | ✅ 로컬 Docker DB(005 실행) + 서버(8001, 로그인 흉내): 401 · 표시 · 다시 표시(시각 같음) · 최근 순 목록 · 404 · 204 · 204, 확인 뒤 지움 / ✅ 진짜 Supabase 에도 사용자가 SQL Editor 에서 005 실행 → 서버에서 표 확인 |
| 웹: 완등 스탬프 — 오름 상세 이름 아래 버튼(`SummitButton.tsx`): 점선 빈 도장 "완등 표시하기" → 누르면 빨간 도장 "완등했어요" + "12월 4일 완등 · 다시 누르면 취소돼요", 묶음 카드에도 작게. 로그인 전 "로그인하고 완등 표시하기", 불러오는 중 · 실패(다시 불러오기). 누르면 화면을 먼저 바꾸고 실패하면 되돌림(`hooks/useSummits.ts`, 토큰 갱신이 아니라 사람이 바뀔 때만 다시 불러옴). 지도: 완등한 오름 아이콘 꼭대기에 둥근 빨간 깃발(`JejuMap.tsx` `SummitFlag`, 테두리 없음), 이름 말풍선은 깃발 위로, 읽기 이름에 "· 완등". 묶음 "+2" 아이콘은 그대로. 서버 호출 `lib/api.ts`, 계산 `lib/summits.ts`, 문구 `brand.ts` `summit` | ✅ `summits.test.ts` 5건(맨 앞에 넣기 · 중복 그대로 · 빼기 · 한국 날짜 · 못 읽음) · `api.test.ts` 완등 3건(토큰 머리글 · PUT/DELETE 주소 · 401/서버 꺼짐 문구) · lint · tsc · 테스트 161건 · 빌드 | ✅ 개발 서버: 로그인 전 다랑쉬 상세에 "로그인하고 완등 표시하기", 깃발 그림을 따로 크게 띄워 모양 확인. 로그인 뒤 표시 · 날짜 · 지도 깃발 · 새로 고침 유지 · 취소는 **사용자가 자기 크롬에서 직접 확인**(로컬 서버 8000, 진짜 Supabase) / ⏳ 배포 서버 · 웹에는 아직 |
| 서버: 리뷰 글 `GET /oreums/{id}/reviews`(공개, 최신순 100개) · `GET · PUT · DELETE /me/reviews/{oreum_id}` (api.md 먼저 고침). 표 `reviews`(`006_reviews.sql`): 완등 줄을 가리키는 외래 키(완등한 오름에만 · 완등 취소하면 함께 지움), 한 사람당 하나, 글 10~500자 · 사진 3장 제한을 DB 가 지킴. 쓴 사람은 쓸 때의 닉네임 · 아이콘(규칙에 안 맞으면 "오롬 친구" · 돌하르방)으로만, 이메일 · 사용자 ID 는 내보내지 않음. 다시 쓰면 고치기(created_at 그대로). 처음 쓸 때는 updated_at 도 DB 시각으로(서버 시각과 어긋나 "고친 것"처럼 보이던 것 고침). 로컬 Docker DB 에도 006 | ✅ `test_reviews.py` 9건(로그인 401, 완등 전 409, 10자 · 500자 경계 · 빈칸 빼기, 고치기 · 처음 쓴 때 그대로, 최신순 공개 목록 · 없는 오름 404, 내 리뷰 404 · 남의 것 못 지움, 완등 취소하면 리뷰도 없어짐, 이상한 닉네임 · 아이콘은 기본값) · pytest 70건 | ✅ 로컬 Docker DB(006 실행) + 서버(8001, 로그인 흉내) 9가지 왕복: 401 · 409 · 422 · 쓰기 · 고치기(같은 id, created_at 그대로) · 공개 목록 · 내 리뷰 · 완등 취소하면 리뷰 404 · 리뷰만 지우면 완등은 남음, 확인 뒤 지움 / ✅ 진짜 Supabase 에도 사용자가 SQL Editor 에서 006 실행 → 서버에서 표 확인 |
| 서버: 리뷰 사진 — `PUT /me/reviews/{id}` 를 `multipart/form-data`(body · keep · photos)로 바꿈(api.md 먼저). 사진 최대 3장 · 한 장 1MB · JPEG/PNG/WebP(파일 내용으로 확인), 보관함 `review-photos`(`007_review_photos.sql`, 공개 읽기 · 서버만 올림 · 보관함도 1MB · 사진 종류만). 순서: 확인 → 올리기 → DB 저장 → 빠진 사진 지우기, 중간 실패면 방금 올린 것 지움(502). keep 에 남의 사진 주소는 무시. 리뷰 삭제 · 완등 취소 · 탈퇴하면 사진 파일도 지움. 새 패키지 `python-multipart` | ✅ `test_reviews.py` 사진 6건 + `test_me.py` 1건(공개 주소 · 장수 · 종류 · 크기, 고칠 때 남기기 · 지우기, 남의 사진 무시, 올리기 실패 502 · 그대로, 리뷰 삭제 · 완등 취소 · 탈퇴 때 사진 삭제) · pytest 77건 | ✅ 진짜 Supabase(사용자가 006 · 007 실행): 리뷰 표 있음, 시험 사진 올리기 → 공개 주소 200 · 내용 같음, 사진 아닌 파일 · 1MB 넘는 파일은 보관함이 거절, 지운 뒤 폴더 비어 있음 · 처음 여는 주소 400(이미 연 주소는 CDN 캐시로 잠깐 열림). 로컬 서버(8000) 새 코드로 다시 켬 / ⏳ 진짜 로그인으로 사진 리뷰 올리기는 웹 화면(5단계)에서. 로컬 Docker 에는 Storage 가 없어 사진은 진짜 Supabase 로만 확인 |
| 웹: 리뷰 — 오름 상세(하나 열렸을 때) 아래 "리뷰" 칸(`ReviewSection`): 로그인 전 · 완등 전 안내, 완등 뒤 "리뷰 쓰기", 내 리뷰는 맨 위 연두 카드 + 고치기 · 지우기(한 번 더 물음), 불러오는 중 · 없음 · 오류(다시 불러오기). 카드(`ReviewCard`): 아이콘 · 닉네임 · 날짜 · "고침" · 줄바꿈 그대로 · 사진 3칸(누르면 새 탭). 쓰기 칸(`ReviewForm`): 글자 수 n/500, 10자 미만은 올릴 때 알림, 사진 3칸 미리 보기 · 빼기 · 고칠 때 남기기, 고르자마자 긴 변 1280px JPEG 로 줄임(`lib/photo.ts`, 세워 찍은 사진 방향 유지). 완등 취소: 리뷰가 있으면 "리뷰와 사진도 지워져요", 불러오는 중 · 묶음 카드는 "있으면 지워져요"로 묻고, 없다고 확실할 때만 바로 취소. 서버 호출 `lib/api.ts`(서버 한국어 오류 그대로), 규칙 `lib/reviews.ts`, 상태 `hooks/useReviews.ts`, 문구 `brand.ts` `review` | ✅ `reviews.test.ts` 7건(10~500자 · 사진 남은 칸 · 1280px 맞추기 · 키우지 않음 · 고침 판단 · 모르는 아이콘) · `api.test.ts` 리뷰 5건(이름 바꾸기 · 404→null · multipart 칸 · 서버 문구 · DELETE) · lint · tsc · 테스트 173건 · 빌드 | ✅ 개발 서버: 로그인 전 다랑쉬 상세에 "리뷰 0" · 로그인 안내 · 없음 문구, 서버 CORS 가 웹 주소의 PUT 허용. 로그인 뒤 사진 리뷰 쓰기 · 고치기(사진 빼기 · 더하기) · 완등 취소 확인 · 지우기는 **사용자가 자기 크롬에서 직접 확인**(로컬 서버 8000, 진짜 Supabase) / ⏳ 배포 서버 · 웹에는 아직(배포하면 requirements.txt 로 python-multipart 가 깔림, 진짜 Supabase 의 006 · 007 은 이미 실행함) |
| 웹: 오름 상세 카드 다시 짜기 — 오름 사진(저작권)과 사진 출처 줄을 뺌. 순서: 이름(크게, `text-display-sm`) · 난이도 → 소재지 + 오른쪽 작은 "길찾기"(아이콘 없음, 세로 가운데) → 숫자 세 칸 · 어림값 안내 → 소개 → 주차장 · 화장실 → 완등 버튼 → 리뷰. 맨 아래 큰 길찾기 버튼 · 상세의 "출발지: 내 위치" 안내는 뺌(묶음 카드는 그대로). 닫기 X 는 28px 로 줄여 길찾기와 띄움. 완등 아래 문구는 "2026년 12월 4일 완등"만("다시 누르면 취소돼요" 뺌, 리뷰 날짜는 그대로 "12월 4일") | ✅ `summits.test.ts` 연도 붙이기 1건(해 넘어가는 한국 시각 포함) · lint · tsc · 테스트 174건 · 빌드 | ✅ 개발 서버: 로그인 전 송악산 상세에서 순서 · 길찾기 크기 · X 간격 · 사진 없음 확인 / ⏳ 로그인 뒤 "YYYY년 M월 D일 완등" 줄은 로그인이 필요해 내가 화면에서 직접 보지 못함(테스트로만 확인) |

## 오롬 — 앱 화면 다시 짜기 (2026-12-03, `my-jeju` 브랜치, 앱만)

사용자 요청: ① 내 위치 기준으로 화면 가득 지도 ② 해돋이 · 해넘이는 바텀 모달(앱을 열 때마다 한 번) ③ 탭바 지도 · 목록(가까운 순) · 마이 메뉴(일단 빈 화면) ④ 앱에서 비행기 · 동백꽃 통째로 빼기. 웹은 그대로.

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| 앱: 지도 비행기 · 동백꽃과 안내 카드를 통째로 뺌 (`felt_plane` · `plane_spot_card` · `camellia_*` · `map/plane_flight` · `map/camellia` 와 그 테스트, `brand.dart` 문구, `theme.dart` 동백꽃 색). 끝없이 도는 애니메이션이 없어져 화면 테스트의 "애니메이션 줄이기" 설정도 뺌 | ✅ analyze 0 · 테스트 130건 | ✅ 로컬 api 로 빌드한 앱 웹(3200) 375px: 지도에 비행기 · 동백꽃이 없고 지도 · 이름표 · 확대 버튼은 그대로 |
| 앱: 탭바를 지도 · 목록 · 마이 메뉴로. 목록(`screens/list_screen.dart`, 예전 검색 탭을 넓힘): 위에 검색창, 내 위치를 알면 가까운 순 + 줄마다 거리, 모르면 가나다순 + "내 위치 찾기"(못 찾으면 까닭), 위치 없는 오름은 맨 뒤, 빈 검색은 전체로. 순서 · 거리는 `oreum_rules.dart` 의 `distanceKm` · `byDistance` · `distanceText`. 마이 메뉴(`my_menu_screen.dart`)는 "준비 중" 안내만. 코스 탭(`course_screen.dart`)은 뺌. 문구 `brand.dart` `tabs` · `list` · `myMenu` | ✅ `oreum_rules_test.dart` 4건(거리 · 가까운 순 · 가나다순 · 거리 글자), `list_screen_test.dart` 4건(탭 이름 · 마이 메뉴, 가나다순 → 내 위치 → 가까운 순과 거리, 검색 · 없음 · 빈 검색, 지도 고리) · analyze 0 · 테스트 135건 | ✅ 로컬 api 로 빌드한 앱 웹(3200) 375px: 탭 세 개, 목록 368곳 가나다순 · 내 위치 찾기 버튼, 마이 메뉴 준비 중 / ⏳ 브라우저에서 실제 위치 권한으로 가까운 순은 보지 않음(가짜 위치 테스트로만). 서버의 코스 불러오기(`loadCourses`)는 아직 남아 있음 — 쓰지 않으면 다음에 정리 |
| 앱: 화면 가득 지도 + 앱을 열면 내 위치로 + 해돋이 · 해넘이 바텀 모달 (한 커밋: 지도 아래 해넘이 카드를 빼면 모달이 함께 있어야 테스트가 맞아서). 지도 창 계산(`map/map_view.dart`)에 화면 상자의 가로:세로(`aspect`)를 더해 세로로 긴 휴대폰도 꽉 채움 — 섬 전체일 때는 위아래가 바다, 지도보다 큰 쪽은 섬을 가운데에(`clampView` · `withAspect` · `fitView`), 지도 모양(1000:620)이면 예전과 같은 값. 지도 탭은 머리글 없이 지도만, 위에 오름 수 · 내 위치 · 필터, 오른쪽에 확대 버튼(챗봇 버튼 위로), 왼쪽 아래 추천받기 · 지도 출처. 앱을 열면 바로 `locate()` → 찾으면 그쪽으로 4배 확대, 못 찾으면 섬 전체 + 까닭. 바텀 모달(`widgets/sun_sheet.dart`): 오름 · 해 자료가 다 오면 앱을 열 때 한 번, 닫기 · 명소를 누르면 닫고 그 오름 상세, 날씨 서비스가 멈추면 띄우지 않음. 자료 출처 바닥글은 목록 탭 끝으로 | ✅ 화면 테스트 고침 · 더함: 첫 화면(머리글 없음 · 지도가 화면 가득), 출처는 왼쪽 아래 · 추천받기는 그 위, 앱을 열면 제주시청으로 확대해 인형이 가운데쯤, 못 찾으면 섬 전체 → 버튼으로 다시, 바텀 모달 5건(해넘이 · 닫으면 다시 안 뜸 · 해돋이 명소 → 상세 · 날씨 멈춤 · 900px) · analyze 0 · 테스트 137건 | ✅ 로컬 api 로 빌드한 앱 웹(3200) 375px: 지도가 탭바 위 화면을 다 채움, 해넘이 바텀 모달이 올라오고 닫힘, 미리보기 창은 위치 권한이 없어 "위치 권한을 허용하면…" + 섬 전체, 출처 글씨가 챗봇 버튼에 가리지 않음(10px 로 줄임). 확인 뒤 배포 설정으로 다시 빌드 / ⏳ 실제 위치로 내 위치 확대는 화면으로 보지 않음(미리보기 창에 위치 권한이 없음 — 가짜 위치 테스트로만), 안드로이드 · iOS 기기, 가로 방향 화면은 보지 않음 |
| 앱: 추천받기 기능을 뺌 (사용자 요청) — 지도 탭의 버튼, `widgets/recommend_sheet.dart`, `controllers/recommend_controller.dart` 와 그 테스트, `brand.dart` `recommend`. 추천 규칙(`oreum_rules.dart` 의 `recommendOreums` 등)은 웹과 같은 규칙이라 남김 | ✅ analyze 0 · 테스트 133건(지도 탭에 추천받기가 없음을 확인하도록 고침) | ✅ 로컬 api 로 빌드한 앱 웹(3200): 지도 왼쪽 아래에 추천받기가 없고 출처만. 확인 뒤 배포 설정으로 다시 빌드 |
| 앱: 지도 테두리 바느질 점선을 뺌, 지도 자료 출처를 오른쪽 아래 구석에 작게(9px, "돌하르방에게 묻기" 버튼 아래 틈) (사용자 요청, 웹은 그대로) | ✅ analyze 0 · 테스트 133건(출처 테스트를 오른쪽 아래 · 챗봇 버튼과 안 겹침 · 점선 없음으로 고침) | ✅ 로컬 api 로 빌드한 앱 웹(3200) 375px: 테두리 점선이 없고, 출처가 오른쪽 아래 구석에 작게 · 챗봇 버튼에 가리지 않음. 확인 뒤 배포 설정으로 다시 빌드 / ⏳ 실제 기기는 보지 않음 |
| 앱: 해돋이 · 해넘이 바텀 모달에서 X 버튼을 뺌(끌어내리기 · 바깥 누르기로 닫음), 위 여백을 줄이고(테마의 48px 손잡이 칸 대신 작은 손잡이) 내용 높이만큼만 올라오게. 휴대폰 폭에서 한 화면에 다 들어가게 카드를 촘촘히: 말풍선은 폭 가득 · 돌하르방은 작게 섹션 제목 옆, 명소 · 다른 오름은 작은 타일 세 칸(지역 줄 뺌), 오름 이야기는 책 그림 없이 작은 글씨. 넓은 화면(640px~) 모양은 그대로 | ✅ analyze 0 · 테스트 146건: X 없음, 끌어내려 닫기 · 바깥 눌러 닫기, 375×812 · 390×763 · 360×740 에서 맑은 날 · 흐린 날 × 낮 · 밤 모두 스크롤 없음(가장 긴 경우 = 흐린 날 다른 오름 세 곳 + 오름 이야기), 900px 넘침 없음 | ✅ 로컬 api 로 빌드한 앱 웹(3200) 375×812 · 360×740: 해넘이 모달이 손잡이부터 명소 세 칸까지 한 화면에 다 보이고, 끌어내리면 닫힘. 확인 뒤 배포 설정으로 다시 빌드 / ⏳ 375×667(아이폰 SE 크기) 흐린 날은 다음 줄에서 맞춤. 흐린 날 모달은 오늘 실제 날씨가 맑아 화면으로는 못 보고 테스트로만, 실제 기기는 보지 않음 |
| 앱: 해돋이 · 해넘이 모달을 아이폰 SE · 작은 안드로이드에서도 한 화면에 (사용자 요청) — 휴대폰 폭에서 명소 타일 그림을 낮추고(160:44) 돌하르방 34px, 카드 · 말풍선 · 날씨 칸 여백을 2px 씩 줄임. 앞서 "SE 에서 40~80px 넘침"은 테스트 기본 글꼴(글자마다 네모 한 칸)로 잰 값이라 실제보다 컸음 → 새 테스트는 앱 글꼴 Jua 를 불러 실제 줄 수로 잼 | ✅ analyze 0 · 테스트 170건: `sun_sheet_fit_test.dart` 375×647(SE − 상태바) · 360×640 · 390×763 · 375×812 × 맑음 · 흐림 · 비 × 낮 · 밤 · 새벽 36건 모두 스크롤 없음 + 모달 위로 지도가 16px 넘게 보임 | ✅ 로컬 api 로 빌드한 앱 웹(3200) 375×647: 해넘이 모달이 손잡이부터 명소 세 칸까지 한 화면에. 확인 뒤 배포 설정으로 다시 빌드 / ⏳ 흐림 · 비 모달은 오늘 실제 날씨가 맑아 화면으로 못 보고 테스트로만, 실제 기기 · 글자 크기를 키운 휴대폰은 보지 않음 |
| 앱: 지도 바다의 구름 두 조각을 뺌 (`island_painter.dart`, 사용자 요청 · 웹은 그대로) | ✅ analyze 0 · 테스트 170건 (그림 한 조각이라 따로 테스트는 없음 — 화면으로 확인) | ✅ 로컬 api 로 빌드한 앱 웹(3200) 375px: 바다에 구름이 없고 물결 · 배 · 섬은 그대로 |
| 앱: 탭바 위쪽에 그림자(`theme.dart` `tabBarShadow`, 위로 12px 번짐)를 깔아 지도와 경계가 보이게 — 탭바가 지도보다 한 겹 위에 뜬 느낌 | ✅ analyze 0 · 테스트 170건(탭바 그림자가 위쪽으로 번지는지 확인을 더함) | ✅ 로컬 api 로 빌드한 앱 웹(3200) 375px: 탭바 위 지도 쪽으로 옅은 그림자가 보임 |
| 앱: 내 위치 버튼을 지도 왼쪽 아래 둥근 아이콘(44px, 글 없음 · 툴팁 "내 위치")으로. 권한이 꺼져 있으면 "설정에서 허용해 주세요" 안내 창(휴대폰은 "설정 열기" → `Locator.openSettings`, 웹은 안내 글만) — 앱을 열 때 뜨면 해돋이 · 해넘이 모달은 창을 닫은 뒤에. 권한은 있는데 못 찾으면 제주대학교 아라캠퍼스(`fallbackWhere`)로 확대 + 알림 글. 지도 위 "권한을 허용하면…" 글은 창으로 바꿔 뺌. 화면 테스트 기본 위치는 서울(섬 전체 그대로)로 | ✅ analyze 0 · 테스트 174건: 버튼 위치 · 글 없음, 못 찾으면 제주대 기준 확대 · 알림 → 다시 찾기, 권한 없음 창(설정 열기 · 닫기 · 버튼으로 다시 뜸 · 모달 순서), 웹은 설정 열기 없음, 제주 밖 안내, 대신 맞출 곳이 지도 안 | ✅ 로컬 api 로 빌드한 앱 웹(3200) 375px: 미리보기 창은 위치 권한이 없어 앱을 열자 안내 창(웹 문구) → 닫으니 해넘이 모달, 왼쪽 아래 내 위치 아이콘을 누르면 창이 다시 뜸. 확인 뒤 배포 설정으로 다시 빌드 / ⏳ 제주대 기준 확대는 화면으로 못 봄(미리보기 창에서 "권한은 있는데 못 찾음"을 만들 수 없어 테스트로만), 휴대폰의 "설정 열기" 이동은 실제 기기에서 보지 않음 |
| 앱: "지금은 제주 밖에 있어서 지도에 그리지 못했어요" 글을 뺌(지도 · 목록 둘 다, `brand.dart` 의 outside · denied 도). 내 위치 버튼(지도 아이콘 · 목록 "내 위치 찾기")을 눌렀을 때 권한이 없거나 제주 밖이면 화면 아래 토스트 경고만(3초, `MyLocationController.byUser` 로 구분). 앱을 열 때 권한이 없으면 안내 창은 그대로, 제주 밖이면 조용히 섬 전체 | ✅ analyze 0 · 테스트 175건: 앱을 열 때 권한 없음 → 창, 그 뒤 버튼 → 창 없이 토스트 · 3초 뒤 사라짐, 제주 밖은 열 때 조용히 · 버튼 → 토스트, 목록 버튼도 토스트 · 줄엔 가나다순 안내, byUser 구분 | ✅ 로컬 api 로 빌드한 앱 웹(3200) 375px: 안내 창 · 해넘이 모달을 닫고 왼쪽 아래 아이콘을 누르니 창 없이 "위치 권한이 꺼져 있어요…" 토스트, 지도 위 글 없음. 확인 뒤 배포 설정으로 다시 빌드 / ⏳ 제주 밖 토스트는 화면으로 못 봄(미리보기 창은 위치 권한이 없어 테스트로만). 토스트가 떠 있는 3초 동안 확대 버튼 일부를 가림 → 다음 줄에서 탭바 위로 옮김 |
| 앱: 내 위치 토스트를 탭바 위에 겹쳐 띄움 (사용자 요청) — 머티리얼 SnackBar 는 탭바 위 지도 쪽에 떠서 확대 버튼을 가려, `widgets/toast.dart` 의 오버레이 토스트(`showToast`, 3초 · 서서히 나타나고 사라짐 · 누르기를 막지 않아 떠 있어도 탭이 눌림)로 바꿈 | ✅ analyze 0 · 테스트 175건: 토스트가 탭바 안 높이에 겹침 · SnackBar 안 씀 · 3초 뒤 사라짐, 토스트가 떠 있어도 탭 바꾸기 됨 | ✅ 로컬 api 로 빌드한 앱 웹(3200) 375px: 왼쪽 아래 아이콘을 누르니 권한 토스트가 탭바를 덮어 뜨고 확대 버튼은 가리지 않음. 확인 뒤 배포 설정으로 다시 빌드 / ⏳ 실제 기기(아래 안전 여백이 있는 아이폰)는 보지 않음 |
| 앱: 목록 탭 끝의 자료 출처 바닥글을 뺌 (사용자 요청) — `widgets/site_footer.dart` · `brand.dart` 의 `footerNote` 와 그 테스트도 지움(쓰는 곳이 없어짐). 지도 오른쪽 아래 OpenStreetMap 출처는 그대로. 웹은 그대로 | ✅ analyze 0 · 테스트 175건(검색한 목록 끝에 바닥글이 없음을 확인하는 테스트로 바꿈) | ✅ 로컬 api 로 빌드한 앱 웹(3200) 375px: "구좌" 검색 → 맨 끝까지 내려도 마지막 오름 카드에서 끝나고 바닥글이 없음. 확인 뒤 배포 설정으로 다시 빌드 / 출처 안내는 다음 줄에서 마이 메뉴로 옮김 |
| 앱: 마이 메뉴에 "자료 안내" 카드(공공데이터포털 · OpenStreetMap 출처, 어림한 값 · 휴식년 안내)를 "준비 중" 카드 아래에 둠 (사용자 요청, 문구는 `brand.dart` `myMenu.source`) | ✅ analyze 0 · 테스트 175건(마이 메뉴에 자료 안내 제목 · 공공데이터 · OpenStreetMap 글이 준비 중 카드 아래에 있음) | ✅ 로컬 api 로 빌드한 앱 웹(3200) 375px: 마이 메뉴 탭에 준비 중 카드와 그 아래 자료 안내 카드가 보임. 확인 뒤 배포 설정으로 다시 빌드 |
| 앱: "돌하르방에게 묻기" 버튼을 지도 탭에서만 보이게 (사용자 요청 — 목록 · 마이 메뉴에서는 뺌, `home_shell.dart`) | ✅ analyze 0 · 테스트 175건(지도 탭에는 있고 목록 · 마이 메뉴에는 없고, 지도로 돌아오면 다시 있음) | ✅ 로컬 api 로 빌드한 앱 웹(3200) 375px: 지도에만 버튼, 목록 · 마이 메뉴에는 없음. 확인 뒤 배포 설정으로 다시 빌드 |

## 오롬 — 용눈이오름 억새 · 따라비 말 (2026-12-03, `my-jeju` 브랜치, 웹만)

| 할 일 | 단위 테스트 | 화면 확인 |
|---|---|---|
| 웹: 용눈이오름 곁 펠트 억새 — 이삭 세 개가 밑동을 축으로 바람에 흔들림(`.grass-sway`, 이삭마다 시작을 어긋나게, 움직임 줄이기면 멈춤), 누르면 "용눈이오름에 억새 보러 가요" 추천 카드(`MapSpotCard` — 동백꽃 카드와 같은 모양, 문구는 `brand.ts` `silverGrassSpot`) → "지도에서 용눈이오름 보기"는 상세. 이름 찾기 `lib/map-spots.ts`, 색 `grass-stem` · `grass-plume` · `autumn-sky`(design.md 에 더함) | ✅ `map-spots.test.ts`(용눈이오름 · 따라비 찾기, 없으면 null) · lint · tsc · 테스트 131건 | ✅ 로컬에서 빌드한 웹(next start 3102) 547px: 구좌읍 동쪽에 억새가 보이고 흔들림(transform 이 바뀜), 누르니 카드, "지도에서 용눈이오름 보기" → 용눈이오름 상세. 처음 색이 초록 땅에 묻혀 이삭에 줄기 색 테두리를 둠 / ⏳ 휴대폰 터치 · 화면 읽기 프로그램은 보지 않음. 3001 개발 서버는 globals.css 바뀐 것을 다시 읽지 않아(다른 세션이 띄운 서버) 빌드로 확인 |
| 웹: 따라비 곁 펠트 조랑말 — 오른쪽으로 14px 쯤 걸어가 쉬고, 돌아서서 돌아와 쉬기(`.horse-walk` 10초), 걷는 동안 몸이 들썩 · 앞뒤 다리가 번갈아(`.horse-bob` · `.horse-leg-a/b`), 움직임 줄이기면 멈춤. 누르면 "따라비오름에서 말 구경해요" 추천 카드(`MapSpotCard`, 문구 `brand.ts` `horseSpot`) → "지도에서 따라비 보기"는 상세. 색 `horse` · `horse-dark` · `horse-muzzle` · `meadow`(design.md 에 더함) | ✅ `map-spots.test.ts`(따라비 찾기) · lint · tsc · 테스트 131건 | ✅ 로컬에서 빌드한 웹(next start 3102) 547px: 표선면 북쪽에 말이 보이고 걸어다님(transform 이 바뀌고 돌아섬), 누르니 카드, "지도에서 따라비 보기" → 따라비 상세 / ⏳ 휴대폰 터치 · 화면 읽기 프로그램은 보지 않음 |
| 배포: 웹 production (`vercel deploy --prod --yes`) | — | ✅ https://jeju-oreum-web.vercel.app 에서 억새 · 말이 보이고 움직임(grass-sway · horse-walk), 누르면 용눈이오름 · 따라비 추천 카드 / ⏳ 카드 하나를 연 채 다른 장식을 누르면 카드가 겹쳐 뜸(동백꽃 · 비행기도 같음) |
| 웹: 장식 추천 카드는 한 번에 한 장만 — 비행기 · 동백꽃 · 억새 · 말의 열림 상태를 하나(`openSpot`)로 합쳐, 다른 장식을 누르면 앞 카드가 닫히고 바뀜 (`JejuMap.tsx`) | ✅ lint · tsc · 테스트 131건 (상태만 합친 화면 코드라 새 단위 테스트는 없음 — 화면으로 확인) | ✅ 로컬에서 빌드한 웹(next start 3102): 억새 → 말 → 동백꽃을 차례로 누르니 카드가 늘 한 장(앞 카드가 바뀜), 닫기 → 0장, "지도에서 따라비 보기" → 상세. 로컬 api 가 /oreums 에 500(약 23초 뒤)을 돌려줘서, 배포 api 의 /oreums 자료를 임시 로컬 서버에 두고 화면의 불러오기를 그쪽으로 돌려 확인 / ⏳ 비행기 카드는 화면으로 따로 누르지 않음(같은 상태를 씀). 로컬 api 500 원인은 보지 않음 |
| 웹 배포: 카드 한 장만 고침 — Vercel production(jeju-oreum-web.vercel.app) | — | ✅ 배포된 웹에서 억새 → 말 → 동백꽃을 차례로 누르니 카드가 늘 한 장 / ⏳ 비행기 장식은 확인한 때 지도에 없어 누르지 못함 |

## 오롬 — 사라봉 곁 펠트 동백꽃 (2026-12-03, `my-jeju` 브랜치, 웹 → 앱)

지도에서 사라봉 오름 곁에 펠트 동백꽃(붉은 꽃잎 다섯 장 · 노란 꽃술 · 잎 두 장 · 흰 바느질)이 바람에 흔들리듯 잎 밑동을 축으로 살랑입니다. 누르면 비행기 안내처럼 "사라봉에 동백꽃 보러 가요" 카드가 뜨고, "지도에서 사라봉 보기"로 사라봉 상세를 엽니다. (처음엔 서우봉 · 금산 · 금오름의 유채꽃을 하다가, 사용자 요청으로 사라봉 동백꽃으로 바꿈)

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| 웹: `lib/camellia.ts`(`findCamelliaSpot` — 자료에 없으면 꽃을 그리지 않음), `components/CamelliaFlower.tsx`(그림 `CamelliaArt` + 44px HTML 버튼, 키보드로도 고름, 사라봉 점의 오른쪽 위, z-[11]), `components/CamelliaSpotCard.tsx`(분홍 창 속 동백꽃 · 이름표 · 제목 · 설명 · 30분 산책길 · 보기 · 닫기 · Esc), `globals.css` 색 토큰 `camellia` · `camellia-light` · `stamen` 과 `.camellia-sway`(3.2초 ease-in-out, 움직임 줄이기면 멈춤 — 꽃은 남김), 문구 `brand.ts` `camelliaSpot` | ✅ `camellia.test.ts` 2건 · 테스트 129건 · lint · tsc 0 · 빌드 | ✅ 빌드한 웹(3100) PC 1280px: 섬 전체 지도 북쪽 해안에 동백꽃, 흔들림(계산된 회전이 시간에 따라 바뀜), 눌러 카드가 뜨고 포커스 이동, "지도에서 사라봉 보기" → 지도가 사라봉으로 확대되고 상세 열림(꽃이 사라봉 아이콘 바로 오른쪽) / 375px: 꽃이 보이고 눌림 / ⏳ 375px 에서 꽃 위쪽 절반이 "내 위치" 버튼에 살짝 가려짐(아래쪽 절반으로 누름), 움직임 줄이기 설정을 실제로 켜 보지 않음, 진짜 휴대폰 터치는 보지 않음 |
| 웹 · 앱: 동백꽃 그림을 조금 작게 (36 → 28px, 누르는 과녁 44px 은 그대로 — 사용자 요청) | ✅ 웹 테스트 129건 · lint · tsc · 빌드 / 앱 analyze 0 · 테스트 148건 | ✅ 빌드한 웹(3100) PC 에서 꽃 그림 28px · 과녁 44px 을 재어 봄 / 앱 웹은 화면으로 다시 보지 않음(크기 숫자 하나만 바꿈) ⏳ |
| 앱: 웹과 같게 — `map/camellia.dart`(`findCamelliaSpot`), `widgets/camellia_flower.dart`(44px 과녁 · 툴팁 · Semantics, 잎 밑동을 축으로 -4° → 7° → 5° → -4° 3.2초 반복, 애니메이션 줄이기면 멈춤, 그림 `paintCamellia` 를 카드와 함께 씀), `widgets/camellia_spot_card.dart`, `jeju_map.dart`(사라봉 점 오른쪽 위, 이름표 · 아이콘 위 · 비행기 아래 층, 카드는 지도 가운데), 색 `theme.dart` `camellia` · `camelliaLight` · `stamen` · `sunsetSky`, 문구 `brand.dart` `camelliaSpot` | ✅ `camellia_test.dart`, `camellia_flower_test.dart` 2건(시간에 따라 기울기가 바뀜 · 누르면 onTap · 줄이기면 흔들지 않음), `camellia_spot_card_test.dart`(보기 · 닫기, 휴대폰 지도 크기에서 넘침 없음) · analyze 0 · 테스트 148건 | ✅ 로컬 api 를 부르게 빌드한 앱 웹(3200) 375px: 섬 전체 지도 북쪽 해안에 동백꽃, 실제로 눌러 카드가 지도 위에 뜸, "지도에서 사라봉 보기" → 사라봉 상세. 확인 뒤 배포 설정으로 다시 빌드 / ⏳ 안드로이드 · iOS 기기 터치, 화면 읽기 프로그램은 보지 않음 |
| 배포 (Vercel narae13): 웹 production 다시 배포 (`jeju-oreum-web.vercel.app`) | — | ✅ 배포 웹 PC: 지도 북쪽 해안에 동백꽃(그림 28px), 눌러 "사라봉에 동백꽃 보러 가요" 카드가 뜸, 콘솔 오류 없음 / ⏳ 앱 웹은 배포 프로젝트가 없어 올리지 않음, 배포 웹을 실제 휴대폰으로는 보지 않음 |

## 오롬 — 지도 위 펠트 비행기 (2026-12-03, `my-jeju` 브랜치, 웹 → 앱)

북쪽 바다에서 제주국제공항(33.507, 126.493)으로 펠트 비행기가 스톱모션처럼 띄엄띄엄 날아와, 공항 가까이에서 점점 작아지다 사라집니다. 1분마다 한 번(앞 6.4초 비행, 나머지는 숨어 쉼 — 처음엔 16초마다였다가 사용자 요청으로 1분). 움직임 줄이기 설정이면 그리지 않습니다.

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| 웹: 순수 함수 `lib/plane-flight.ts`(공항 좌표, 칸 18개 — 칸마다 좌우 기울기 · 위아래 흔들림, 길의 55% 부터 작아져 공항 칸에서 0.2 · 사라짐, @keyframes 글 만들기), `components/FeltPlane.tsx`(지도 `<svg>` 안 — 확대 · 이동을 따라가고 누르기를 막지 않음, 흰 몸통 · 감귤빛 날개 · 하늘빛 조종석 · 점선 바느질, 지도의 펠트 가장자리 · 그림자 필터), `globals.css` `.felt-plane`(step-end 로 칸 건너뛰기, 움직임 줄이기면 display none) | ✅ `plane-flight.test.ts` 7건(공항이 제주시 북쪽 해안 · 위쪽 바깥에서 시작해 공항에서 끝 · 작아지다 사라짐 · 번갈아 기울기 · 100% 까지 숨기 · keyframes 글 · 남쪽으로 날아 공항에서 끝) · 테스트 124건 · lint · tsc 0 · 빌드 | ✅ 로컬 웹(3001) PC: 애니메이션을 멈춰 칸별로 봄 — 위쪽 바다에서 나타남, 펠트 비행기 모양, 해안 가까이에서 작아짐, 콘솔 오류 없음 / 375px: 지도 위쪽에 보이고 가로 넘침 없음 / ⏳ 움직임 줄이기 설정을 실제로 켜서 사라지는지는 보지 않음(미리보기 창에서 그 설정을 흉내 낼 수 없음 — CSS 규칙만 넣음) |
| 웹: 1분에 한 번으로 — `PLANE_CYCLE_SECONDS` 60 · `PLANE_FLIGHT_SECONDS` 6.4 로 비행 칸을 반복의 앞 10.7% 에 몰고, `.felt-plane` 반복 60s | ✅ `plane-flight.test.ts` 1건 추가(1분 가운데 앞 6.4초만 날기) · 테스트 125건 · lint · tsc 0 · 빌드 | ✅ 빌드한 웹(`next start` 3100)에서 애니메이션 시간을 옮겨 봄: 반복 60초, 3 · 6초 보임, 7 · 30초 숨음, 63초 다시 보임, 콘솔 오류 없음 / ⏳ 다른 세션의 dev 서버(3001)는 globals.css 바뀜을 다시 읽지 않아(16초 그대로) 빌드본으로 대신 확인 |
| 웹: 비행기를 누르면 도두봉 안내 — `components/PlaneSpotCard.tsx`(지도 가운데 펠트 카드: 하늘 창 속 작은 펠트 비행기, "비행기 구경 명소" 이름표, "도두봉에서 이착륙 구경해요", 공항 옆 바닷가 오름 설명, 15분 계단길, "지도에서 도두봉 보기" → 카드 닫고 도두봉 상세 · 지도 이동, 닫기 · Esc, 열리면 카드로 포커스). 문구 `brand.ts` `planeSpot`. `lib/plane-flight.ts` `findPlaneSpot`(없으면 보기 버튼 뺌), 숨은 칸은 visibility hidden(쉬는 동안 보이지 않는 비행기가 누르기를 가로채지 않게). 비행기는 따로 한 겹 svg(z-[12])로 이름표 위를 지나가고, 넓은 투명 과녁(r 48), 확대해도 화면 크기 그대로(1/배율). `useMapView` 빈 곳 누름에서 `[data-map-button]` 제외. 왼쪽 위 줄(오름 수 · 내 위치)은 빈 틈이 누르기를 통과(버튼만 받음) | ✅ `plane-flight.test.ts` 2건 추가(숨은 칸 visibility, 도두봉 찾기) · 테스트 127건 · lint · tsc 0 · 빌드 | ✅ 빌드한 웹(3100), 애니메이션을 멈춰 실제 마우스로 누름: PC · 375px 비행기 → 카드, "지도에서 도두봉 보기" → 지도가 도두봉으로 확대되고 상세 열림, Esc 로 닫힘, 쉬는 동안(20초)은 누르기 안 받음, "내 위치" 버튼 그대로 눌림, 375px 가로 넘침 없음 · 콘솔 오류 없음 / ⏳ 휴대폰에서 비행 끝 무렵(약 4.5초 지점)은 "내 위치" 버튼에 가려 못 누름, 키보드로는 비행기를 고를 수 없음(몇 초만 보이며 움직이는 과녁이라 일부러 뺌), 진짜 손가락 터치는 보지 않음 |
| 앱 (웹과 같게): 순수 함수 `map/plane_flight.dart`(웹과 같은 숫자 + `frameAt` — 칸 사이에서는 앞 칸 그대로), `widgets/felt_plane.dart`(16초 반복 시계, 칸이 바뀔 때만 다시 그림, IgnorePointer, 지도 창 맞춤으로 확대 · 이동을 따라감, 애니메이션 줄이기면 그리지 않음), `jeju_map.dart` 섬 그림 바로 위 층. 화면 테스트 도우미(`screen_support.dart`)는 끝없는 반복 때문에 pumpAndSettle 이 끝나지 않아 "애니메이션 줄이기" 기기로 띄움 | ✅ `plane_flight_test.dart` 7건, `felt_plane_test.dart` 2건(날다가 사라지고 다음 반복에 다시 · 애니메이션 줄이기면 없음) · analyze 0 · 테스트 139건 | ✅ 로컬 api 를 부르게 빌드한 앱 웹(3200) 375px: 지도 위쪽 바다에서 나타나 제주시 쪽으로 한 칸씩 내려가다 사라짐, 콘솔 오류 없음. 확인 뒤 배포 설정으로 다시 빌드 / ⏳ 안드로이드 · iOS 기기, 기기의 애니메이션 줄이기 설정은 보지 않음(위젯 테스트로 대신) |
| 앱: 1분에 한 번으로 — `planeCycle` 60초 · `planeFlight` 6.4초로 비행 칸을 반복의 앞 10.7% 에 | ✅ `plane_flight_test.dart` 1건 추가(1분 가운데 앞 6.4초만), `felt_plane_test.dart` 7 · 37초 숨음 → 62초 다시 보임 · analyze 0 · 테스트 140건 | ✅ 로컬 api 를 부르게 빌드한 앱 웹(3200) 375px: 연 뒤 2~6초에 지도 위쪽에서 한 칸씩 내려옴, 20초에는 없음, 콘솔 오류 없음. 확인 뒤 배포 설정으로 다시 빌드 / ⏳ 정확히 1분 뒤 다시 나오는 것은 화면에서 맞추지 못함(지도가 자료를 받은 뒤 그려져 시작 시각이 조금 늦음 — 위젯 테스트로 대신) |
| 앱: 비행기를 누르면 도두봉 안내 (웹과 같게) — `widgets/plane_spot_card.dart`(하늘 창 속 작은 펠트 비행기 · 이름표 · 제목 · 설명 · 15분 계단길, "지도에서 도두봉 보기" → 카드 닫고 도두봉 상세, 닫기 버튼, 넘치면 카드 안에서 밀기), 문구 `brand.dart` `planeSpot`, `findPlaneSpot`. `felt_plane.dart`: 비행기 자리에 48px 과녁(쉬는 동안 없음), 화면 크기 그대로(확대해도), 그림을 카드와 함께 쓰는 `paintPlane`. `jeju_map.dart`: 비행기를 이름표 · 아이콘 위 층으로 | ✅ `plane_flight_test.dart` 도두봉 찾기, `felt_plane_test.dart` 누르면 onTap · 쉬는 동안 과녁 없음, `plane_spot_card_test.dart` 2건(보기 · 닫기, 휴대폰 지도 크기에서 넘침 없음, 자료 없으면 보기 버튼 없음) · analyze 0 · 테스트 144건 | ✅ 로컬 api 를 부르게 빌드한 앱 웹(3200) 375px: 날아오는 비행기를 실제로 눌러 카드가 지도 위에 뜸, "지도에서 도두봉 보기" → 도두봉 상세, 콘솔 오류 없음. 확인 뒤 배포 설정으로 다시 빌드 / ⏳ 안드로이드 · iOS 기기 터치, 화면 읽기 프로그램으로 카드 읽기는 보지 않음 |
| 배포 (Vercel narae13): 웹 production 다시 배포 (`jeju-oreum-web.vercel.app`) | — | ✅ 배포 웹 PC: 비행기 반복 60초, 지도 위 오름 250곳, 날아오는 비행기를 실제로 눌러 도두봉 카드가 뜸, "지도에서 도두봉 보기" → 지도가 도두봉으로 확대되고 상세 열림(확대해도 비행기 크기 그대로), 콘솔 오류 없음 / ⏳ 앱 웹은 배포 프로젝트가 없어 올리지 않음, 배포 웹을 휴대폰 크기 · 실제 휴대폰으로는 보지 않음. 참고: 이 PC 의 CLI 가 사용자 터미널과 다른 계정 정보를 읽어서 배포는 사용자 터미널에서 실행 |

## 오롬 — 챗봇 질문 하루 3번 · 그다음은 본인 Gemini 키 (2026-12-03, `my-jeju` 브랜치, 서버 → 웹 → 앱)

무분별한 사용을 막으려고 서버 키로는 하루(한국 날짜) 3번만 묻게 합니다. 횟수는 화면이 기기에 셉니다(사용자가 고른 방식 — 시크릿 창 · 데이터 지우기로 피할 수 있음). 3번을 쓰면 본인 키를 넣어 계속 묻습니다. 키는 화면이 Gemini 를 직접 부르지 않도록 서버를 거쳐 갑니다.

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| 서버: `POST /chat` 머리글 `X-Gemini-Key`(선택) → 그 키로 Gemini 를 부름(저장 · 기록 안 함). 본인 키가 거절되면(Gemini 400 · 401 · 403) `GeminiKeyRejected` → `400` 안내, 100자 넘는 키도 `400`. 본인 키의 검색 429 는 서버 키의 "검색 10분 끄기"를 건드리지 않음. `docs/api.md` 먼저 고침 | ✅ `test_chat.py` 4건 추가(본인 키로 부름 · 429 뒤 검색 끄기 안 함, 거절 키 → 따로 오류 · 서버 키 거절은 503, 머리글 → 키 전달 · 빈 머리글 · 긴 키 400, 거절 → 400 문구) · pytest 50건 | ✅ 진짜 Gemini(TestClient): 머리글 없음 200 · 2.6초, 머리글에 진짜 키 200 · 1.5초(아부오름 카드), 틀린 키 400 + 안내 문구 |
| 웹: 순수 함수 `lib/chat-quota.ts`(하루 3번 · 한국 날짜 · 저장 글 읽기 · 키 다듬기), `postChat(messages, apiKey?)` 머리글 · 400 → `ChatKeyRejected`, `useChat` 이 횟수 · 키를 이 브라우저(localStorage, 막혀도 동작)에 적고 서버 키로 답을 받은 질문만 셈, 거절된 키는 지움. `components/ChatKeyForm.tsx`: 3번을 다 쓰면 입력칸 대신 안내 + Google AI Studio 링크 + 가린 키 입력. 입력칸 아래 "오늘 남은 질문 N번" / "내 Gemini 키로 묻는 중 · 키 지우기". 문구는 `brand.ts` | ✅ `chat-quota.test.ts` 5건(한국 날짜 바뀜, 3번 · 0 아래 없음, 다음 날 다시, 망가진 저장 글, 키 다듬기), `api.test.ts` 2건(키 있을 때만 머리글, 400 → 따로 오류) · 테스트 117건 · lint · tsc 0 · 빌드 | ✅ 로컬 api(8000, 진짜 Gemini) + 웹(3001): 2번 쓴 것으로 두고 열기 → "남은 질문 1번", 질문 → 답 · 다랑쉬 카드 + 키 입력으로 바뀜(저장 3번), 가짜 키 넣기 → "내 Gemini 키로 묻는 중", 질문 → 400 안내 + 다시 보내기, 키는 지워지고 키 입력이 다시 나옴, 전날 기록 → "남은 질문 3번", 375px: 키 입력이 화면에 맞음(가로 넘침 없음), 콘솔 오류는 일부러 낸 400 하나뿐 / ⏳ 화면에 진짜 키를 넣어 답을 받는 것은 하지 않음(진짜 키를 화면에 입력하지 않으려고 — 같은 길은 서버 실측에서 확인), 배포 전 |
| 앱 (웹과 같게): 새 패키지 `shared_preferences`(사용자 승인 — 기기에 횟수 · 키 저장, 부르는 곳은 `lib/storage/chat_store.dart` 하나, 못 열면 없는 것으로). 순수 함수 `models/chat_quota.dart`, `ApiClient.postChat(messages, apiKey:)` 머리글 · 400 안내, `ChatController` 가 store · clock 을 받아 `load` · `remaining` · `needsKey` · `saveKey` · `forgetKey`(서버 키로 답을 받은 질문만 셈, 400 이면 키 지움), `widgets/chat_key_form.dart`(가린 입력 · AI Studio 링크), 시트 아래 "오늘 남은 질문 N번" / "내 Gemini 키로 묻는 중 · 키 지우기". OreumApp · AppScope 에 `chatStore`(테스트는 `FakeChatStore`) | ✅ `chat_quota_test.dart` 5건, `chat_controller_test.dart` 3건(3번 · 오류는 안 셈 · 다 쓰면 안 보냄, 본인 키 저장 · 머리글 · 안 셈 · 지우기, 거절 키 지움 · 다음 날 3번), `api_client_test.dart` 머리글 · 400, `chat_screen_test.dart` 2건(다 쓰면 키 입력 · 틀린 모양 안내 · 키 넣고 질문, 남은 횟수 표시) · analyze 0 · 테스트 130건 | ✅ 로컬 api 를 부르게 빌드한 앱 웹(3200) 375px: "남은 질문 1번" → 다랑쉬 질문 → 답 · 다랑쉬 버튼 + 키 입력으로 바뀜(기기에 3번 저장), 가짜 키 → "내 Gemini 키로 묻는 중 · 키 지우기", 질문 → 400 안내 + 다시 보내기, 키 지워지고 키 입력 다시. 콘솔 오류는 일부러 낸 400 하나뿐. 확인 뒤 배포 설정으로 다시 빌드 / ⏳ 안드로이드 · iOS 기기 저장소, 진짜 키로 답 받기(서버 실측으로 대신), 배포 전 |
| 배포 (Vercel narae13): api · 웹 production 다시 배포 | — | ✅ 배포 api `POST /chat`: 머리글 없음 200 · 3.9초, 가짜 키 머리글 400 + 안내 문구 · 1.5초 / 배포 웹: 2번 쓴 것으로 두고 열기 → "남은 질문 1번", 새별오름 후기 질문 → 답 · 카드 · 링크 + 키 입력으로 바뀜, 가짜 키 → 400 안내 · 키 지워짐. 확인 뒤 기록 지움 / ⏳ 배포 앱(앱 웹 · 휴대폰)은 열어 보지 않음 |

## 오롬 — 오름 챗봇 (2026-12-03, `my-jeju` 브랜치, 서버 → 웹)

오름 추천 · 이야기 · 실제 후기 링크를 묻는 챗봇. 서버만 Gemini 를 부르고(`GEMINI_API_KEY` 는 `api/.env` 에만), 웹은 `POST /chat` 을 부릅니다.

| 할 일 | 단위 테스트 | 로컬 확인 |
|---|---|---|
| 서버 `POST /chat` (`routers/chat.py` → `services/chat.py` → `services/gemini.py`, 새 패키지 없이 httpx): DB 오름 목록 · 지금 한국 시각 · 해돋이 · 해넘이 무렵 예보를 붙여 묻기, 답의 주소(URL) 지우기(빈 껍데기 줄도), 「」 오름 중 DB 에 있는 것만 카드(최대 5), 링크는 Google 검색 실제 결과 + 후기를 물으면 그 오름의 네이버 블로그 · 유튜브 · 인스타그램 검색 페이지. 검색 할당량 429 → 검색 없이 다시 · 10분 끔. 키 없음 · Gemini 오류 → 503, 날씨 오류는 "알 수 없음"으로 계속. `.env.example` 에는 이름만 | ✅ `tests/test_chat.py` 17건(가짜 Gemini: 넘기는 목록 · 시각 · 날씨, 날씨 실패, DB 오름만 카드, 주소 지우기, 후기 검색 링크, 링크 없는 질문 · 없는 오름, 긴 이름 먼저, 429 뒤 검색 없이, 응답 읽기, 키 없음, 주소 422 · 503) · pytest 45건 | ✅ 진짜 키 · 진짜 DB 로 `/chat` 호출(TestClient, 13:3x): 추천 → 도두봉 · 사라봉 · 수월봉 카드(2.8초), 새별오름 후기 → 네이버 블로그 · 유튜브 · 인스타그램 검색 링크 3개(2.3초), 다랑쉬 · 백약이오름 정보, 맛집 질문 → 오름으로 돌림. `gemini-2.5-flash` 는 404(새 사용자 막힘), `gemini-3.8-flash` 는 503 이라 `gemini-3.5-flash-lite` 로 / ⏳ 이 키는 Google 검색 연결 할당량이 없어(429) 실제 글 링크(grounding)는 못 봄 — 결제를 켜면 확인, 답 글에 "- 블로그 검색 결과" 같은 줄이 가끔 남음, `.claude/launch.json` 에 api 서버 설정이 없어(이 세션은 못 고침) uvicorn 서버는 띄우지 않음, 배포(Vercel 환경 변수)는 아직 |
| 서버 고침: 웹 실측에서 14시인데 "해가 기울고 있으니 내일"이라고 답함 → 서버가 지금 해가 떠 있는지 · 해넘이(해돋이)까지 남은 시간을 계산해 Gemini 에게 줌 (`sun_state`) | ✅ `test_chat.py` 1건 추가(해 뜨기 전 · 떠 있음 · 진 뒤 · 다른 날) · pytest 46건 | ✅ 같은 질문 다시: "해넘이까지 시간이 넉넉하지만…" 도두봉 · 수월봉 |
| 웹 챗봇 (`components/ChatBot.tsx` → `hooks/useChat.ts` → `lib/api.ts` `postChat`, 순수 함수 `lib/chat.ts`): 오른쪽 아래 "돌하르방에게 묻기" 버튼 → 대화 창(PC 400px · 휴대폰 화면 폭), 예시 질문 3개, 답의 「오름」 굵게, DB 오름 "지도에서 보기"(누르면 창을 닫고 지도에서 상세), 후기 · 더 보기 링크(새 창), 생각하는 중 · 오류 + 다시 보내기, 새 대화. 대화는 화면만 들고 12줄 · 500자로 잘라 보냄. 휴대폰에서 상세가 열리면 떠 있는 버튼을 숨김(길찾기 버튼을 가려서). 문구는 `brand.ts` | ✅ `chat.test.ts` 5건(보낼 대화 · 12줄 · 500자 · 「」 나누기) · 테스트 110건 · lint · tsc 0 · 빌드 | ✅ 로컬 api(8000, 진짜 키 · DB) + 웹(3001): PC 에서 새별오름 후기 → 답 + 카드 + 링크 3개, "다랑쉬오름 어때?" → "거기 주차장 · 유튜브" 이어진 질문을 다랑쉬로 이해 + 다랑쉬오름 링크, 카드 → 지도 확대 · 상세 / 375px: 창이 화면에 맞음, 도두봉 카드 → 창 닫히고 상세, 서버 끔 → "서버에 연결하지 못했어요" + 다시 보내기 → 서버 켜고 성공 / ⏳ 답에 "- 아래 링크에서…" 같은 군말 줄이 가끔 남음, 실제 글 링크(검색 연결)는 키 등급 때문에 못 봄, 배포 전(Vercel 의 api 프로젝트에 `GEMINI_API_KEY` 를 넣어야 함) |
| 앱 챗봇 (웹과 같게): `ApiClient.postChat`(POST /chat, 60초 기다림, 503 → 쉬는 중 안내), 모양 · 순수 함수 `models/chat.dart`(12줄 · 500자 자르기, 「」 나누기), `ChatController`(보내는 중 · 오류 · 다시 보내기 · 새 대화, HomeShell 이 하나를 들고 있어 시트를 닫았다 열어도 대화가 이어짐), `widgets/chat_sheet.dart`(오른쪽 아래 "돌하르방에게 묻기" 버튼 → 아래에서 올라오는 대화 시트, 예시 질문, 「오름」 초록 굵게, "지도에서 보기" → 시트 닫고 지도 탭에서 상세, 링크는 바깥 앱으로). 버튼은 오름 자료를 받은 뒤에만. 문구는 brand.dart | ✅ `chat_test.dart` 6건, `chat_controller_test.dart` 2건, `api_client_test.dart` postChat 1건, `chat_screen_test.dart` 3건(예시 → 답 · 링크 → 오름 버튼 → 상세, 503 → 다시 보내기 · 닫았다 열어도 대화 남음, 오름 못 받으면 버튼 없음) · analyze 0 · 테스트 120건 | ✅ 로컬 api(8000, 진짜 Gemini · DB)를 부르게 빌드한 앱 웹(3200) 375px: 버튼 → 시트, "다랑쉬오름은 어떤 오름이야?" → 답(이름 초록 굵게) + 다랑쉬 버튼, "거기 유튜브 후기 링크 줘" → 다랑쉬오름 블로그 · 유튜브 · 인스타그램 링크 3개, 다랑쉬 버튼 → 시트 닫히고 상세, 콘솔 오류 없음. 확인 뒤 배포 설정으로 다시 빌드 / ⏳ 링크를 눌러 바깥 앱이 열리는 것 · 휴대폰 키보드 · 안드로이드 에뮬레이터는 보지 않음, 배포 서버에 /chat 이 올라가기 전에는 배포 앱에서 "쉬는 중"이 아니라 404 오류 안내가 나옴 |
| 배포 (Vercel, narae13 팀): `jeju-oreum-api` 의 Production 환경 변수에 `GEMINI_API_KEY` 가 있는지 이름만 확인 → api · 웹 production 배포. 루트 `.gitignore` 에 `vercel link` 가 만드는 `.env.local`(토큰) 추가 | — (코드 바뀜 없음) | ✅ 배포 api `POST /chat`: 추천 → 200 · 3.6초 · 도두봉 · 수월봉 · 아부오름 카드, 새별오름 유튜브 후기 → 200 · 2.6초 · 링크 3개 + 카드, 웹 주소에 대한 CORS 허용 / 배포 웹(jeju-oreum-web.vercel.app): 돌하르방 버튼 → 예시 질문 → 답 + 도두봉 · 수월봉 · 사라봉 카드, 콘솔 오류 없음 / ⏳ 배포 앱(앱 웹 · 휴대폰)은 같은 api 를 부르지만 직접 열어 보지 않음 |

## 오롬 앱 — 웹 화면 옮기기: 지도 출처 · 버튼 순서 · 바닥글 · 일출 · 일몰 추천 · 내 위치 (2026-12-03, `my-jeju` 브랜치, 앱)

웹 화면을 앱에 옮기는 순서(1 출처 · 버튼 → 2 바닥글 → 3 · 4 일출 · 일몰 명소 → 5 내 위치 → 6 길찾기 출발지)의 1단계입니다.

| 할 일 | 단위 테스트 | 로컬 화면 확인 |
|---|---|---|
| 지도 자료 출처를 지도 안 확대 버튼 밑에서 **지도 상자 바로 아래 오른쪽**으로 ("지도 자료 © OpenStreetMap contributors", 위 여백 4px · 흙빛 soil600 · 저작권 안내 링크). 좁으면 둘째 줄로 내려감. 이름표가 비키던 출처 자리는 뺌 | ✅ `map_screen_test.dart` 1건(지도 밖 아래 · 오른쪽 끝 맞춤) · analyze 0 · 테스트 66건 | ✅ app-web(3200, 배포 서버 연결) 375px: 지도 상자 바로 밑 오른쪽 한 줄, 지도 안 출처 없음, 이름표 13개 겹침 없음 / ⏳ 출처 링크는 누르지 않음 |
| 확대했을 때 버튼 순서를 위에서부터 섬 전체 보기 → + → − | ✅ 같은 파일, 버튼 세 개의 위아래 순서 | ✅ 확대 뒤 섬 전체 보기 → + → − |
| 안드로이드 에뮬레이터 | — | ⏳ 이번에는 크롬(앱 웹 빌드)에서만 봄 |
| 3단계 일출 · 일몰 추천 ① 규칙 · 상태 (화면은 4단계): `ApiClient.getSunTimes()`(GET /sun-times, 모델 `models/sun_times.dart`), 웹 `sun.ts` · `sun-weather.ts` · `sun-picks.ts` 를 옮긴 `sun_rules.dart`(시각 글자 · 지금 시각으로 일출/일몰 · 하늘 · 남은 시간 · 한국 시각 UTC+9 · 옷차림 · 명소/다른 오름 고르기), `SunSpotsController`(받는 중 · 보여 줌 · 날씨 서비스 멈추면 감춤, 30초마다 시계 다시 읽기). 예시 경우(`sun-preview.ts`)는 웹 디자인 확인용이라 옮기지 않음 | ✅ `sun_rules_test.dart` 18건(웹 테스트와 같은 경우), `api_client_test.dart` 1건(응답 읽기 · 503), `sun_spots_controller_test.dart` 4건 · analyze 0 · 테스트 89건 | ✅ 배포 서버 `/sun-times` 실제 응답을 앱 모델 · 규칙으로 읽음: 한국 11:29 → 오늘 해넘이 17:27 · 5시간 58분 남음 · 맑음 14.8℃ · 가벼운 겉옷 / 물 한 병 / ⏳ 화면이 없어 화면 확인은 4단계에서 |
| 4단계 일출 · 일몰 추천 ② 카드 화면 (`widgets/sun_spots_card.dart` · `widgets/dolharubang.dart`): 지도 아래에 펠트 하늘 띠(`skyBands`, 웹 `sun-sky.ts`) · 별 · 초승달 · 새벽 빛 · 흐림 구름 · 빗줄기, 돌하르방 + 말풍선(시각 칩 · 남은 시간 · 그 무렵 날씨 · 옷차림 · 챙길 것 · 한마디), 명소 3곳(바다 위 해 장면) / 흐림 · 비면 다른 오름 3곳 + 오름 이야기, 카드 누르면 상세. 640px 아래는 말풍선 위 · 돌하르방 아래 · 카드 한 줄씩, 넓으면 돌하르방 옆 말풍선 · 세 칸. 받는 중은 자리만, 날씨 서비스가 멈추면 감춤. 색 토큰 · 문구는 theme.dart · brand.dart. 시계는 `OreumApp(clock:)` 로 받아 테스트에서 정함 | ✅ `sun_rules_test.dart` skyBands 3건, `sun_spots_test.dart` 4건(낮 흐림 → 다른 오름 · 이야기, 밤 → 내일 해돋이 명소 → 상세, 503 → 감춤, 900px 넘침 없음) · analyze 0 · 테스트 96건 | ✅ app-web(3200, 배포 서버) 375px: 11:3x 에 "오늘 해넘이 오후 5:27 · 해넘이까지 5시간 52분", "해넘이 무렵 맑음 · 15℃", 가벼운 겉옷 · 물 한 병, 새별오름 · 수월봉 · 송악산 카드, 새별오름 누르면 상세 / 1280px: 돌하르방 옆 말풍선 · 세 칸, 콘솔 오류 없음 / ⏳ 밤 · 새벽 · 흐림 · 비 하늘은 지금 시각 · 날씨가 아니라 화면으로는 못 보고 테스트로만, 웹의 펠트 가장자리 흔들림 필터는 Flutter 기본 그리기에 없어 뺌, 에뮬레이터는 보지 않음 |
| 5단계 내 위치: 새 패키지 `geolocator`(위치 읽기 · 권한 확인, 부르는 곳은 `location/locator.dart` 한 곳) + 안드로이드 위치 권한 2줄. 지도 위 줄에 "내 위치" 버튼 — 누를 때만 권한을 묻고(위치는 서버로 보내지 않음), 찾으면 감귤 모자 친구 인형(`widgets/tangerine_friend.dart`, 발밑 고리는 멈춘 모양)을 그리고 그쪽으로 4배 확대. 제주 밖 · 거절 · 못 찾음(10초)은 안내 글. 섬 전체일 때 인형과 겹친 시·읍·면 이름표는 지도 가운데 쪽으로 비킴(`spreadLabels` 의 `toCenter`), 이름표가 인형 위 · 확대하면 인형이 아이콘 위. 테스트용 가짜 위치는 `OreumApp(locator:)` | ✅ `map_test.dart` toCenter 1건, `my_location_controller_test.dart` 2건, `my_location_test.dart` 2건(누르기 전엔 안 읽음 · 제주시청 → 확대 · 인형, 서울 · 거절 · 못 찾음 안내) · analyze 0 · 테스트 101건 | ✅ app-web(3200) 375px 에서 브라우저 위치를 흉내 내(geolocation · permissions 를 바꿔 끼움): 제주시청 → "이 화면의 오름 19곳" 확대 · 인형, 섬 전체 보기 → 제주시 이름표가 인형 아래(가운데 쪽)로 겹침 없음, 서울 → "제주 밖" 안내, 거절 → 권한 안내, 시간 초과 → 다시 눌러 달라는 안내, 콘솔 오류 없음 / ⏳ 실제 휴대폰 GPS · 권한 창 · 안드로이드 에뮬레이터는 보지 않음, iOS 폴더가 없어 iOS 위치 설정은 하지 않음 |
| 6단계 길찾기 출발지: 웹 `directions.ts` 를 `oreum_rules.dart` 의 `directionsUrl(oreum, from)` · `usesStart` 로. 상세 시트를 열 때 `Locator.grantedLocation()`(권한 창 없이 이미 허용했을 때만 대략 위치)으로 출발지를 채우고, 제주 안이면 `from/내 위치,…/to/오름,…` + "출발지: 내 위치 · 위치는 카카오맵으로만 넘어가요"(묶음 카드에도), 허용 안 함 · 제주 밖 · 오름 좌표 없음은 예전처럼 | ✅ `oreum_rules_test.dart` 길찾기 5건(웹 테스트와 같은 경우, 예전 1건 대체), `my_location_test.dart` 3건(허용 + 제주시청 → 안내 · 권한 묻기 0번, 허용 안 함 · 서울 → 안내 없음) · analyze 0 · 테스트 108건 | ✅ app-web(3200) 375px, 브라우저 위치 흉내 + 바깥 열기(window.open)를 가로채 주소 확인: 허용 + 제주시청 → 새별오름 상세에 안내, 길찾기 주소 `https://map.kakao.com/link/from/내 위치,33.4996,126.5312/to/새별오름,33.366255,126.357688` / 거절 → 안내 없음 · `link/to/괴오름,…` / 허용 → 묶음(6곳) 카드에도 안내, 콘솔 오류 없음 / ⏳ 실제 휴대폰에서 카카오맵 앱으로 넘어가는 것 · 휴대폰 GPS 는 보지 않음 |
| 2단계 바닥글: 지도 탭 맨 아래를 웹 `SiteFooter` 처럼 화면 폭 가득한 흙빛(soil200) 띠 + 위쪽 바느질 점선(soil400)으로 (`widgets/site_footer.dart`). "오롬"은 줄바꿈 없이 한 줄, 768px 아래는 이름 아래 안내문 · 넓으면 옆에 | ✅ `map_screen_test.dart` 1건(이름 한 줄 · 안내문이 아래) · analyze 0 · 테스트 67건 | ✅ app-web(3200) 375px: 오롬 한 줄, 아래 안내문 / 1280px: 이름 옆 안내문 한 줄 / ⏳ 에뮬레이터는 보지 않음 |

## 오롬 — 검색창 테두리 · 바닥글 · 내 위치 이름표 · 섬 전체 보기 버튼 (2026-12-03, `my-jeju` 브랜치, 웹)

| 할 일 | 단위 테스트 | 로컬 화면 확인 |
|---|---|---|
| 검색 글칸을 누르면 생기던 네모 초록 테두리 없애기 (전체 포커스 규칙에서 `input[type=search]` 만 빼기, 둥근 검색 상자 테두리로 포커스 표시) | lint · tsc 0 · 빌드 | ✅ 글칸 포커스 테두리 없음, "검색" 버튼(바느질 점선) 키보드 포커스 테두리는 그대로 |
| 바닥글 "오롬"이 세로로 꺾이지 않게 (`shrink-0` · `whitespace-nowrap`) | — | ✅ 한 줄 가로 |
| 내 위치 인형과 겹친 시·읍·면 이름표는 지도 가운데 쪽으로 비키기 (`spreadLabels` 의 `toCenter` 장애물, 지도가 움직이는 동안에도 다시 재기) | ✅ `region-group.test.ts` 1건 추가 · 테스트 105건 | ✅ 내 위치(흉내)를 제주시 이름표 위에 두고 섬 전체 보기 → 이름표가 인형 아래(가운데 쪽)로, 겹침 없음 |
| 확대했을 때 "섬 전체 보기" 버튼을 + 위로 | — | ✅ 위에서부터 섬 전체 보기 → + → − |
| 실제 휴대폰 GPS 로 이름표 비키기 | — | ⏳ 브라우저 위치를 흉내 내어서만 확인 |

## 오롬 — 길찾기 출발지를 내 위치로 (2026-12-02, `my-jeju` 브랜치, 웹)

오름 상세의 "길찾기"(카카오맵)에서, 위치 권한을 **이미 허용한** 사람은 지금 위치를 출발지로 넘깁니다. 권한 창은 띄우지 않습니다.
주소 모양은 카카오 지도 API 안내(지도 URL)의 `/link/from/이름,위도,경도/to/이름,위도,경도` — 이동 수단은 카카오맵에서 고름.

| 할 일 | 단위 테스트 | 로컬 화면 확인 |
|---|---|---|
| 길찾기 주소 (`lib/directions.ts`): 제주 안 내 위치가 있으면 출발지 → 오름, 없거나 제주 밖이면 도착지만, 오름 좌표가 없으면 지역 + 이름 찾기 | ✅ `directions.test.ts` 5건 · 테스트 104건 · lint · tsc 0 · 빌드 | ✅ |
| 권한을 이미 허용했을 때만 위치 읽기 (`useGrantedLocation`: permissions.query 가 granted 일 때만 getCurrentPosition, 대략 위치 · 5분 안 위치 재사용) | — | ✅ 권한 없음(거절 상태): 위치를 한 번도 안 읽음 · 도착지만 · 안내 없음 / 허용 + 제주시청(흉내): `from/내 위치,33.4996,126.5312/to/새별오름,…` + "출발지: 내 위치 · 위치는 카카오맵으로만 넘어가요" / 허용 + 서울: 도착지만 |
| 카카오맵이 이 주소를 받아 주는지 | — | ✅ 카카오맵에서 출발 "내 위치" · 도착 "새별오름", 자동차 길 39분 24.5km 로 바로 열림 / ⏳ 실제 휴대폰 GPS · 카카오맵 앱으로 넘어가는 것은 못 봄 |
| 배포 (Vercel Production, 커밋 59b052c, 웹만): https://jeju-oreum-web.vercel.app | — | ✅ 배포 주소에서 권한 없음 → 위치를 읽지 않고 도착지만, 허용(흉내) + 제주시청 → `from/내 위치,…/to/새별오름,…` + 안내, 콘솔 오류 없음 |
| 앱(Flutter) 길찾기 | ✅ 2026-12-03 앱으로 옮김 (위 "오롬 앱 — 웹 화면 옮기기" 6단계) | ✅ 앱 웹 빌드에서 흉내 위치로 확인 / ⏳ 실제 휴대폰 |

## 오롬 — 일출 · 일몰 명소 추천: 디자인 (2026-12-02, `my-jeju` 브랜치, 웹)

돌하르방이 펠트 말풍선으로 지금 시각에 맞는 명소를 추천합니다. 해돋이 · 해넘이 시각과 그 무렵 날씨는 서버(`GET /sun-times`, Open-Meteo)에서 받고, 오름은 실제 자료입니다. (`/preview/sun-spots` 의 경우들은 예시 값)
모든 경우는 `/preview/sun-spots` 에서 한 화면에, 하나씩은 `/?preview=spots`(지금 시각) · `/?preview=spots-night-rain` 처럼 봅니다.

| 할 일 | 단위 테스트 | 로컬 화면 확인 |
|---|---|---|
| 지금 시각 → 일출/일몰 · 하늘(노을 · 밤 · 새벽) · 남은 시간 (`spotPlanAt`: 해 뜬 뒤 ~ 해 지기 전 일몰, 해 진 뒤 ~ 해 뜨기 1시간 전 밤, 그 뒤 새벽) | ✅ `sun.test.ts`: 자정 넘김(22:40 → 8시간 41분), 새벽 경계(06:20 밤 · 06:21 새벽), 해 뜨는 그 분은 일몰 | ✅ |
| 날씨 → 해를 볼 수 있는지, 기온 → 옷차림 · 챙길 것 · 돌하르방 한마디 (새벽은 3℃ 더 춥게, 비는 우산 · 신발, 더우면 손풍기) | ✅ `sun-weather.test.ts` | ✅ |
| 예시 값 · 경우 10가지 (`lib/sun-preview.ts`): 노을 · 밤 · 새벽 × 맑음 · 흐림 · 비 + 여름 더운 날 | ✅ `sun-preview.test.ts`: 9가지 조합이 모두 있음, 자료에 없는 이름은 빼고 그림 | ✅ |
| 돌하르방 펠트 인형 (`Dolharubang.tsx`, 아래에서 귀엽게 다시 그림), 어두운 하늘에서는 테두리를 밝게 | — | ✅ |
| 카드 (`SunSpots.tsx`): 시각 칩, 남은 시간(가장 크게), 그 무렵 날씨 · 옷차림 · 챙길 것, 명소 3곳(바다 위 해 장면) / 흐림 · 비면 회색 구름(+빗줄기)과 다른 오름 3곳 + 오름 이야기 | — | ✅ `/preview/sun-spots` 10가지 모두(카드 30장), 카드 누르면 상세 |
| 새벽 하늘 번짐이 안 보이던 것 — `.felt` 의 펠트 결(background-image)이 `bg-linear-*` 를 덮어씀 → 결과 번짐을 한 background-image 로 | — | ✅ |
| 하늘을 펠트 띠로: 일출은 남색 → 자줏빛 → 붉은빛 도는 주황, 일몰은 남색 → 보라 → 분홍. 물결로 오린 띠 겹치기 · 띠 경계 바느질 · 띠 그림자 · 펠트 결 · 카드 테두리 바느질 (밤은 주황 띠가 아래에 조금, 새벽은 크게) | lint 0 · tsc 0 · 테스트 89건 · 빌드 | ✅ 10가지 · 375px(가로 스크롤 없음) |
| 하늘이 너무 거뭇한 것 고침: 남색은 맨 위 1/3 까지만(새벽은 1/4), 일몰 남색 → 보라 → 연보라 → 분홍, 일출 남색 → 자줏빛 → 붉은색 → 붉은 주황, 띠 그림자 14% → 5% · 펠트 결 50% · 밝은 남색(`sky-navy`). 띠 규칙을 `lib/sun-sky.ts` 로 | ✅ `sun-sky.test.ts` 4건: 모든 하늘 · 날씨에서 남색 ≤ 1/3, 일몰 끝은 분홍, 일출 끝은 붉은 주황, 새벽 남색이 밤보다 짧음 · 테스트 93건 | ✅ 10가지 |
| 돌하르방을 감귤 친구처럼 귀엽게: 같은 비율(큰 둥근 머리 · 둥글게 굴린 몸), 점 눈(흰자 · 반짝임 없이), 볼터치, 둥근 모자 · 코 · 손, 손 흔들기 | — | ✅ 밝은 바탕 · 남색 바탕에서 크게 띄워 확인 |
| 섹션 제목("노을 보기 좋은 오름" 등)은 어떤 띠 위에서도 읽히게 흰 펠트 알약으로, 말풍선에 가려 안 보이던 노을 해 장식은 뺌 | — | ✅ |
| 휴대폰 375px: 말풍선 위 · 돌하르방 아래(꼬리 아래로), 명소 카드는 가로형 | — | ✅ 가로 스크롤 없음 (처음엔 말풍선이 좁아 "남았어/요" 로 끊겨 고침) |
| 색 토큰 sky-navy · sunrise-plum · sunrise-red · sunrise-ember · twilight-purple · twilight-mauve · twilight-pink · cloudy-sky · cloud-grey · rain · stone · stone-dark · stone-light (design.md · globals.css), 문구 brand.ts | — | ✅ |
| 검사 | lint 0 · tsc 0 · 테스트 89건 · `npm run build` 성공 | 확인은 빌드 결과(`npm start -p 3100`)로 — 켜져 있던 개발 서버(3000)는 새 색 토큰을 못 읽어 돌하르방이 검게 보였음(서버를 다시 켜면 됨) |
| 하늘에 검은 기운이 섞이던 것 — 원인: 흙빛 펠트 결(`--felt-grain`, 거의 검은 점)과 띠 경계의 검은 그림자가 진한 색 위에서 거뭇하게 보임 → 흰 실 결(`--felt-grain-light`) · 밝은 띠 테두리로 | lint · tsc 0 · 테스트 99건 · 빌드 | ✅ 고치기 전후 같은 자리 비교: 보라 · 분홍 · 주황이 맑아짐 |
| 명소 · 다른 오름 카드에 오름 상세 팝업과 같은 흙빛 바느질 테두리(`stitch-soil`) | — | ✅ 1280px · 375px(가로 스크롤 없음) |
| 명소 · 다른 오름 카드의 "지도에서 보기" 글자 빼기 (카드 전체를 누르면 상세가 뜨므로) | — | ✅ 30장 모두 빠짐, 누르면 새별오름 상세 |
| 메인 화면: 난이도별 오름 코스를 빼고, 지도 바로 아래에 일출 · 일몰 명소 추천을 늘 보여 줌 (지금 한국 시각으로 고름, `?preview=spots-<경우>` 로 바꿔 보기). 코스 파일(`CourseSection.tsx` · `useOreumCourses.ts`)은 지금 쓰는 곳이 없음 | lint · tsc 0 · 테스트 93건 · 빌드 | ✅ 순서: 대표 메시지 → 지도 → 명소 추천 → 검색, 코스 글자 없음. 오후 → "해넘이까지 2시간 11분", `spots-dawn-clear` → "해돋이까지 46분", 375px 가로 스크롤 없음, 카드 → 성산일출봉 상세 / ⏳ 해돋이 · 해넘이 시각 · 날씨는 아직 예시 값(맑음 9℃)이라 실제와 다를 수 있음 |
| 서버 `GET /sun-times` (docs/api.md): Open-Meteo 에서 오늘 · 내일 해돋이(동쪽 성산) · 해넘이(서쪽 수월봉) 시각과 그 시각이 든 시간의 날씨 · 기온, 10분 캐시. 날씨 번호 → clear(맑음 · 대체로 맑음 · 구름 조금) · cloudy(흐림 · 안개) · rain(이슬비 · 비 · 소나기 · 눈 · 뇌우), 멈추면 503 | ✅ `test_sun_times.py` 5건 (날씨 번호, 그 시각이 든 시간, 동쪽 해돋이 · 서쪽 해넘이, 주소 모양, 503) · pytest 29건 | ✅ 로컬 서버에서 실제 응답: 오늘 해돋이 07:18 · 해넘이 17:27, 내일 해돋이 무렵 이슬비 |
| 웹: 서버의 시각 · 날씨 + 사용자의 지금 한국 시각(30초마다 다시 읽음)으로 카드 고르기 (`sunNow`: 해 진 뒤에는 내일 해돋이 시각 · 날씨), 서버가 준 날씨 이름("대체로 맑음") 그대로, 받는 중에는 자리만, 날씨 서비스가 멈추면 카드 감춤. 추천 오름 목록은 `lib/sun-picks.ts` 로 (예시 값은 `sun-preview.ts` 에 남김) | ✅ `sun.test.ts` sunNow 4건, `api.test.ts` fetchSunTimes 2건 · 테스트 99건 · lint · tsc 0 · 빌드 | ✅ 15:19 에 "해넘이까지 2시간 8분", "해넘이 무렵 대체로 맑음 · 19℃", 가벼운 겉옷 · 물 한 병, 브라우저가 `/sun-times` 200. `?preview=spots-…` · `/preview/sun-spots` 그대로 / ⏳ 날씨 서비스가 멈췄을 때 카드가 감춰지는 것은 단위 테스트(503 → 오류)로만, 해가 지는 순간 일출로 바뀌는 것은 화면으로 기다려 보지 않음 |
| 배포 (Vercel Production, 커밋 b4d7072): 서버 https://jeju-oreum-api.vercel.app · 웹 https://jeju-oreum-web.vercel.app | — | ✅ 배포 서버 `/sun-times` 응답(오늘 해돋이 07:18 · 해넘이 17:27), `/oreums` 368곳 그대로. 배포 웹: 지도 아래 "해넘이까지 1시간 59분" · "해넘이 무렵 대체로 맑음 · 19℃" · 명소 3곳, 코스 없음, 콘솔 오류 없음. CLI 배포는 프로젝트 주인 계정(narae13 팀)으로 로그인된 터미널에서 — 이 PC 의 다른 vercel 설치는 다른 계정이라 Not authorized |
| 지도 자료 출처(© OpenStreetMap contributors)를 지도 안 확대 버튼 밑에서 **지도 상자 바로 아래 오른쪽**으로, 위 여백 4px · 흙빛(soil-600) 글자 | lint · tsc 0 · 테스트 99건 · 빌드 | ✅ 지도 상자 바로 밑(틈 0 + 위 여백 4px), 오른쪽 끝 맞춤, 색 #7E6444, 지도 안에는 출처 없음, 1280px · 375px / ⏳ 앱(Flutter)은 아직 지도 안 오른쪽 아래 |
| 일출 · 일몰 명소 추천 카드 바깥 테두리 바느질 점선: 하늘 그림에 가려 안 보이던 것 → 맨 위 층에 따로 (어두운 하늘은 흰 실, 흐린 낮의 밝은 회색 하늘은 흙빛 실) | — | ✅ 맑은 낮(흰 점선) · 흐린 낮(흙빛 점선), 375px 가로 스크롤 없음 |
| 배포 (Vercel Production, 커밋 f638f7a, 웹만 — 서버는 바뀐 것 없음): https://jeju-oreum-web.vercel.app | — | ✅ 배포 주소에서 출처가 지도 상자 바로 밑(틈 0 · 위 여백 4px) 오른쪽 끝 · #7E6444, 지도 안 출처 0, 명소 카드 바깥 점선(dashed), "해넘이까지 1시간 50분", 콘솔 오류 없음 |
| 방향(동쪽 · 서쪽)에 맞는 명소를 오름 위치로 자동으로 고르기 | ⏳ 지금은 골라 둔 목록(`sun-picks.ts`) | ⏳ |
| 앱(Flutter)에 옮기기 | ⏳ 웹 디자인 확정 뒤 | ⏳ |

## 오롬 — 앱(Flutter)으로 옮기기 (2026-12-02, `my-jeju` 브랜치)

`main` 의 `app/`(관광지 · AI 일정 · 로그인 샘플)을 가져와 뼈대(설정 · `api_client` · 컨트롤러 층 · 상태 화면 · 글꼴)는 살리고,
화면은 웹의 오롬 화면을 옮겨 새로 만들었습니다. 이 브랜치 서버에는 오름 주소만 있어 샘플의 일정 · 찜 · 로그인 화면과 그 패키지(supabase · flutter_map · webview 등)는 뺐습니다.
Flutter 3.50 에서 `flutter/material.dart` 가 사라질 예정이라 `material_ui` 패키지로 바꿨습니다. 자세한 대응표는 `app/README.md`.

| 할 일 | 단위 테스트 | 로컬 화면 확인 |
|---|---|---|
| 검색 · 추천 · 지도 필터 규칙 (`oreum_rules.dart`, 웹 `oreum.ts` 와 같은 경우) | ✅ `oreum_rules_test.dart` 18건 | ✅ 크롬(375px, 로컬 서버): '성산' 22곳 = 서버 `/oreums?q=성산` 22곳, 이름 맞는 성산일출봉이 먼저 |
| 지도 좌표 · 확대 · 묶기 · 시·읍·면 이름표 · 이름표 밀어 펴기 (`map/`) | ✅ `map_test.dart` 20건 (망동산은 우도 안, 경계 이름 자리 13곳 모두 섬 위 등) | ✅ 섬 전체 250곳 · 이름표 13개, 확대 버튼과 겹침 0 (처음엔 버튼이 성산읍을 가려 버튼 크기를 맞춰 고침) |
| 지도 그림(바다 · 구름 · 배 · 우도 · 섬 · 중산간 · 경계 점선 · 한라산), 펠트 바느질 | — | ✅ 크롬 375px |
| 이름표 누르면 확대, 오름 아이콘(+N 묶음) → 상세 시트, 확대 · 축소 · 섬 전체 버튼, 마우스 끌기로 옮기기 | ✅ 화면 테스트 | ✅ 구좌읍 → 이 화면 65곳 → 둔지봉 상세, 끌어서 65 → 73곳 / ⏳ 두 손가락 벌리기는 실제 휴대폰 · 에뮬레이터에서 못 봄 |
| 상세 시트: 사진(없으면 그림) · 난이도 · 소재지 · 숫자 세 칸 · 어림값 안내 · 소개 · 주차장 · 화장실 · 길찾기 | ✅ 화면 테스트 | ✅ / ⏳ 길찾기(카카오맵 열기)는 누르지 않음 |
| 코스 탭: 단계 고르기 · 쪽별 목록 · 더 보기 · 누르면 지도 탭에서 상세 | ✅ 화면 테스트 (400px 에서 3단계 탭이 화면 밖으로 밀린 것을 찾아 줄바꿈으로 고침) | ✅ 쉬움 200 · 보통 128 · 어려움 40곳 |
| 검색 탭: 빈 검색 안내 · 결과 · 결과 없음 + 예시 검색어, 검색 결과는 지도 이름표 · 아이콘에 고리 | ✅ 화면 테스트 | ✅ |
| 추천받기: 질문 4개 → 결과 3곳 → 추천 이유와 함께 상세, 결과 없음 → 걷는 시간 다시 | ✅ 컨트롤러 · 화면 테스트 | ✅ 가뿐 · 자주 · 1시간 · 상관없음 → 골머리 · 능화오름 · 불칸디오름 (골머리는 위치가 없어 지도는 그대로, 상세만) |
| 불러오는 중 · 서버 꺼짐(다시 시도) · 코스만 실패해도 지도는 그대로 | ✅ 컨트롤러 · 화면 테스트 | ⏳ 서버를 끈 상태로 실제 앱은 띄워 보지 않음 (테스트로만) |
| 검사 | analyze 0 · 테스트 65건 · `flutter build web` 성공 | ✅ 안드로이드 에뮬레이터(Medium Phone API 37, `10.0.2.2:8000` 로컬 서버): 디버그 APK 빌드 · 실행, 지도 위 오름 250곳 · 이름표 13개 · 주아 글꼴, 애월읍 누르면 이 화면 55곳으로 확대 |
| 배포 서버에 연결: `app/env.deploy.json`(`API_URL` = https://jeju-oreum-api.vercel.app, 공개 주소라 비밀 값 없음)으로 실행 | — | ✅ 에뮬레이터(Medium Phone API 37): 지도 위 오름 250곳 · 이름표 13개, 코스 쉬움 200 · 보통 128 · 어려움 40곳. 앱이 연 연결 상대가 `216.198.79.195:443` = 배포 서버 IP 중 하나 (로컬 `10.0.2.2:8000` 아님) |
| 안드로이드 빌드 설정을 Java 25 에 맞춤 — 샘플의 Gradle 8.12 는 Java 25 에서 빌드 실패 → Flutter 3.50 기본값(Gradle 9.5.0 · AGP 9.3.1 · Kotlin 2.4.20 · Java 17 대상)으로. 앱 이름 `com.goldmagnet.jeju_hanbakwi` 는 샘플 그대로. NDK 28.2.13676358 설치 | — | ✅ 위 에뮬레이터 실행 |
| 글꼴을 웹과 같은 주아(Jua) 하나로 — Google Fonts 저장소의 `Jua-Regular.ttf`(OFL, 라이선스 `Jua-OFL.txt`)를 넣고 샘플의 Pretendard 는 뺌. 주아는 굵기가 하나라 굵게 쓰지 않음 | analyze 0 · 테스트 65건 | ✅ 크롬 375px: 머리글 · 본문 · 지도 이름표 13개 · 버튼 모두 주아, 이름표 잘림 · 겹침 0 |
| 해돋이 · 해넘이 말풍선 · 일출 · 일몰 명소 · 내 위치 | — | ⏳ 웹에서도 `?preview` 디자인 단계(예시 값)이거나 위치 권한 패키지가 필요해 이번에는 옮기지 않음 |

## 오롬 — 해돋이 · 해넘이 안내 말풍선: 디자인만 (2026-12-01, `my-jeju` 브랜치)

감귤 모자 친구가 오름 언덕 앞에서 손을 흔들며 펠트 말풍선으로 오늘 해돋이 · 해넘이 시각과 가까운 오름을 알려 줍니다.
**디자인 단계라 시각 · 남은 시간은 예시 값**이고, 주소 끝 `?preview=sunrise` · `?preview=sunset` 에서만 보입니다. 추천 오름은 실제 오름 자료(성산일출봉 · 새별오름)를 씁니다.

| 할 일 | 단위 테스트 | 로컬 화면 확인 |
|---|---|---|
| 감귤 모자 인형을 공용 부품으로 (`TangerineFriend`: 인사 · 말하는 모습), 지도 '내 위치'도 이 부품 | — | ✅ 내 위치 인형 그대로 |
| 말풍선 카드 `SunGuide`: 아침(살구빛) · 저녁(분홍빛) 하늘, 해 · 오름 언덕 · 구름, 시각 칩, 남은 시간, 추천 오름 줄, 닫기 | ✅ `sun.test.ts` (오전/오후 시각, 남은 시간 글자) | ✅ 해돋이 · 해넘이, 1280px(말풍선 최대 620px, 오른쪽 장식 언덕) · 375px(말풍선 위 · 캐릭터 아래, 꼬리 아래로) |
| 추천 오름 누르면 지도 상세, 닫기 누르면 카드 사라짐, `?preview` 없으면 안 보임 | — | ✅ |
| 색 토큰 sunrise-sky · sunrise-sun · sunset-sky · sunset-sun (design.md · globals.css), 문구는 brand.ts | — | ✅ |
| `.optical-center` 를 components 층으로 (hidden · sm:inline 이 이기게) | — | ✅ 휴대폰에서 "지도에서 보기" 숨김 |
| 글꼴을 로고와 같은 주아(Jua) 하나로 통일 — 본문 고운돋움을 빼고 불러오지도 않음 | — | ✅ 화면의 모든 글자 Jua, 375px 에서 상세 한 줄 정렬 · 이름표 겹침 0 그대로 |
| 실제 해돋이 · 해넘이 시각, 지금 시각과 비교, 가까운 오름 고르기 (서버) | ⏳ 다음 단계 | ⏳ |

## 오롬 — 지도 확대·이동 (2026-12-01, `my-jeju` 브랜치)

보이는 창을 지도 좌표(x, y, 배율 1~12)로 들고, SVG 는 그 창을 `viewBox` 로 그립니다. 아이콘은 **창 안의 오름만** 올리고, 묶음 거리를 **화면 px(36px)** 로 정해 확대하면 붙어 있던 오름이 하나씩 나뉩니다. (`lib/map-view.ts` → `hooks/useMapView.ts` → `JejuMap.tsx`)

| 기능 | 단위 테스트 | 로컬 화면 확인 |
|---|---|---|
| 배율·창 범위 맞추기, 가리킨 점 기준 확대, 옮기기, 가운데로 | ✅ `map-view.test.ts` 12건 | — |
| + / − 버튼, 섬 전체 보기(확대했을 때만) | — | ✅ 섬 전체 250곳(아이콘 36개) → 확대 49곳(34개) |
| 창 밖 오름은 그리지 않음, "이 화면의 오름 N곳" | ✅ `isInView` | ✅ |
| 확대하면 묶음이 나뉨 | ✅ 다랑쉬·아끈다랑쉬: 섬 전체 묶음 → 최대 배율·360px 폭에서 따로 | ✅ |
| 끌어서 옮기기 (아이콘 위에서 시작해도 상세가 열리지 않음) | — | ✅ |
| 아이콘 그냥 누르기 → 상세 | — | ✅ 논고악 |
| Ctrl(⌘) + 휠 확대·축소, 그냥 휠은 페이지 스크롤 | — | ✅ (휠 이벤트를 만들어 확인) |
| 두 번 누르면 그 자리 2배, 화살표 · + · − 키 | — | ✅ |
| 두 손가락 벌리기 | — | ✅ 손가락 두 개 입력을 만들어 확인: 5배, 가운데 점 제자리 / ⏳ 실제 휴대폰 손가락으로는 못 봄 |
| 목록·검색에서 고른 오름이 창 밖이면 그쪽으로 옮김 | ✅ `centerOn` | ✅ 확대 상태에서 수월봉 |
| PC: 상세 창(오른쪽)과 버튼이 겹치지 않게 왼쪽에 | — | ✅ 1280px |
| 휴대폰 375px: 가로 스크롤 없이 화면 폭에 맞춤 | — | ✅ |
| 이름 말풍선이 이웃 아이콘에 가려지지 않게 (마우스·키보드로 고른 아이콘은 맨 앞, 선택·검색 결과는 다른 아이콘 위) | — | ✅ "거문오름 외 6곳" 이 위쪽 이웃(알오름 · +3)을 덮고 맨 앞에 보임 |
| 말풍선과 아이콘 사이 간격 줄이기 (약 24px → 3px) | — | ✅ |
| 확대해도 지도 테두리 바느질 점선이 섬 그림에 가려지지 않게 (상자 outline → 그림 위 z-[5] 층) | — | ✅ 약 10배 확대에서 진한 초록 위에도 점선 보임 |
| 지도의 나무 그림 빼기(어수선함), 남서쪽 배를 섬에서 더 떼기 | — | ✅ 섬 전체 화면에서 배가 해안과 떨어져 범례 위 바다에 있음 |
| 우도 그리기 — 우도 오름 망동산이 바다 위에 떠 보이던 것 (본섬 밖에 찍히는 오름은 망동산뿐, 붉은오름·제지기오름은 본섬 해안) | ✅ `jeju-map.test.ts`: 망동산은 우도 안 · 본섬 밖, 우도는 본섬과 안 겹침 | ✅ 섬 전체·우도 확대 화면. 작은 섬용 필터 범위를 넓혀 모래 테두리가 네모나게 잘리던 것 고침 |
| 휴대폰 폭에서 확대 버튼을 오른쪽 아래(바다)로 — 오른쪽 위의 우도를 가려서 | — | ✅ 649px 폭 |
| 섬 전체(배율 1.5 미만)일 때는 시·읍·면 이름표로 묶기 — 읍·면은 각각, 동 지역은 제주시·서귀포시 (13곳) | ✅ `region-group.test.ts` | ✅ 13개 이름표, 개수 합 250 |
| 이름표를 누르면 그 지역 오름이 모두 들어오게 확대 (`fitView`) | ✅ | ✅ 애월읍 → 약 3.5배, 그 뒤로는 오름 아이콘 |
| 검색 결과가 든 지역 이름표에 고리 표시, 목록에서 고르면 그 오름으로 4배 확대 | — | ✅ 수월봉 → 한경면 이름표 고리, 고르면 수월봉으로 확대·선택 |
| 작은 화면: 이름표 글자 작게 + 겹치면 밀어 펴기(`spreadLabels`), 범례 자리 피하기 | ✅ 겹침 없음 · 그대로 · 상자 안 | ✅ 375px · 1280px 모두 이름표 겹침 0, 범례와 겹침 0 |
| 시·읍·면 경계 점선 + 이름표를 구역 가운데에 (OpenStreetMap 행정 경계 → `data/make_jeju_regions.py` → `jeju-regions.ts`, 경계선 12개 · 점 335개) | ✅ `jeju-regions.test.ts`: 13개 구역 가운데 자리, 섬 그림 위 | ✅ 섬 전체 · 375px 이름표 겹침 0, 확대해도 점선 굵기 그대로 |
| 섬의 흰 바느질 선이 삐뚤던 것 — 한라산 기준으로 줄이던 것을 해안에서 같은 간격으로 들이기(`inset`) | ✅ 네모 · 반대 방향 · 제주 해안선 간격 6~12 | ✅ 동쪽(성산) · 서쪽 모두 고른 간격 |
| PC 상세 창이 지도 아래로 삐져나오던 것 — 기준 상자에 지도 아래 안내 문구가 들어 있었음 → 지도 상자만 기준 | — | ✅ 1280px: 창 아래 777 ≤ 지도 804, 820px: 지도 안 + 창 안에서 스크롤 |
| 지도의 빈 곳을 누르면 상세 닫기 (끌기 직후 · 아이콘 · 버튼 누름은 빼고) | — | ✅ 빈 곳 → 닫힘, 끌기 → 그대로, 아이콘 → 열림, 확대 버튼 → 그대로 |
| 내 위치: "내 위치" 버튼을 눌렀을 때만 권한을 묻고, 감귤 모자를 쓴 사람 펠트 인형으로 표시 · 그쪽으로 확대 (위치는 서버로 보내지 않음) | ✅ `isOnMap`: 제주 시내 · 성산 · 우도 · 모슬포 안, 서울 · 부산 · 마라도 남쪽 밖 | ✅ 브라우저 위치를 흉내 내 확인: 제주시청 → 4배 확대 · 인형, 서울 → "제주 밖" 안내, 거절 → 권한 안내, 시간 초과 → 다시 시도 안내, 375px 배치 / ⏳ 실제 기기 GPS 로는 못 봄 |
| 섬 전체일 때 내 위치 인형과 시·읍·면 이름표가 겹치면 이름표가 앞 (인형 z-[8] < 이름표 z-10, 확대했을 때는 인형이 오름 아이콘 위 z-[12]) | — | ✅ 빌드 결과에서 내 위치를 애월읍 가운데로 흉내 → 이름표가 인형 앞 |
| 확대 버튼을 모든 폭에서 오른쪽 아래로. PC 에서 상세 창이 열리면 그 왼쪽 옆으로 비켜남 | — | ✅ 1280px: 닫힘 → 구석 12px, 열림 → 상세 창 왼쪽 16px 옆(겹침 없음) |
| 지도 가장자리 요소(오름 수 · 내 위치 · 범례 · 확대 버튼)와 바느질 점선 사이 여백 2px → 6px (테두리에서 12 → 16px) | — | ✅ 빌드 결과에서 네 요소 모두 점선 안쪽에서 6px |
| 아이콘 설명(범례)을 필터 버튼으로: 전체(기본) · 쉬움 · 보통 · 어려움 · 휴식년. 지도 아이콘 · 시·읍·면 이름표 · 오름 수에 적용, 목록에서 고른 오름은 남김 | ✅ `matchesMapFilter` 4건 | ✅ 쉬움 127 · 보통 93 · 어려움 30 · 휴식년 0 (공공데이터에 휴식년 정보 없음), 이름표 합 = 오름 수, 확대 시 어려움만 |
| 필터를 여러 개 고르기로: '전체' 빼고 쉬움 · 보통 · 어려움 · 휴식년을 켜고 끔, 처음엔 휴식년만 꺼짐. 모두 끄면 "보고 싶은 난이도를 골라 주세요" | ✅ 켜기·끄기, 처음 상태, 휴식년 규칙, 앞말 | ✅ 250 → 보통 끔 157(쉬움·어려움) → 쉬움만 127, 모두 끔 안내, 보통만 93, 이름표 합 = 오름 수 |
| 상세 창 글자 정렬: 주아 글자가 0.065em 위로 떠 보이던 것 → `.optical-center` (이름 · 뱃지 · 숫자 · 묶음 번호 · 길찾기 · 휴식년 안내) | — | ✅ 글꼴 측정(100px 에서 한글·숫자 모두 6.5px 위) 후 보정, 화면으로 확인 |
| 상세 창 줄바꿈: "오르는 높이" 두 줄 → 한 줄, 묶음 카드의 주차장·화장실 칩 두 줄 → 한 줄 | — | ✅ 800px 단일 · 묶음(3곳), 375px 단일에서 두 줄 0 |
| 상세 창: 표고·형태·넓이 줄 빼기, 어림값 안내 한 줄("거리·시간은 높이와 넓이로 어림한 값이에요."), 소재지를 이름 바로 아래로 | — | ✅ 800px 다랑쉬 · 375px 거린(족은)오름: 안내 한 줄 · 잘림 없음, 소재지 한 번만 |
| OpenStreetMap 출처를 상세마다 적지 않고 지도 바로 아래에 한 번 ("지도 자료 © OpenStreetMap contributors", 저작권 안내 링크). 바닥글 출처는 그대로, 직접 넣은 위치의 '대략의 위치' 안내는 상세에 남김 | ✅ `locationNote`: osm → 없음, manual → 안내 | ✅ 지도 아래 링크, 감은이오름(OSM) 상세에 출처 없음, 산굼부리(직접) 상세에 안내 있음 |
| 지도 아래 안내 문구(오름 개수 · 확대 방법) 빼고 OSM 출처 한 줄만 / 테두리 바느질 점선을 지도 안 맨 위(z-50, 지도 상자 isolate) | — | ✅ 확대 시 위·아래 가장자리 아이콘 위로 점선, 머리글 · 상세 창은 점선보다 위 |
| OSM 출처를 지도 안 오른쪽 아래(확대 버튼 밑)로. 휴대폰은 짧은 표기 "© OpenStreetMap", PC 는 "지도 자료 © OpenStreetMap contributors" | — | ✅ 1280px 구석 16px, 375px 필터 줄과 겹침 0 |
| 시·읍·면 이름표가 실제로 그려진 크기와 고정 요소(오름 수 · 내 위치 · 필터 · 확대 버튼 · 출처)의 자리를 재서 피함, 휴대폰은 이름표를 한 단계 작게 | ✅ `spreadLabels` 고정 요소 피하기 | ✅ 375px · 1280px 이름표끼리 · 고정 요소와 겹침 0 |
| 난이도별 코스 단계 탭: 고른 단계는 초록(green-700) 바탕에 흰 글자, 나머지는 아래 코스 판과 같은 흰 바탕 | — | ✅ |
| 배포: 웹 https://jeju-oreum-web.vercel.app (커밋 f98883f, 서버 · DB 는 바뀐 것이 없어 그대로) | — | ✅ 배포 주소에서 서버 데이터 250곳 · 이름표 13개(겹침 0) · 필터 처음 상태 · 출처 오른쪽 아래 · 코스 탭 흰 글자, 올라간 파일에 비밀 값 없음 / ⏳ 내 위치는 실제 기기 GPS 로 못 봄 |
| 고른 필터는 꾹 눌린 양모펠트(`.felt-pressed`: 보풀 결 + 위쪽 안 그림자) | — | ✅ 375px · 1024px |
| 휴대폰: 필터 줄 글자 11px, 확대 버튼과 안 겹치게 폭 제한 / 시·읍·면 이름표가 위쪽 오름 수 · 내 위치 줄도 피함 | — | ✅ 375px 겹침 0 |

웹 테스트 **69건** 통과, lint · tsc · build 통과.
찾았지만 이번에 고치지 않은 것: 휴대폰 375px 에서 난이도 코스 탭 세 개가 화면 밖으로 조금 넘침 (전부터 있던 것).

## 오롬 — 위치 없는 오름을 OpenStreetMap 으로 채우기 (2026-12-01, `my-jeju` 브랜치)

공공데이터 「오름현황」에는 위도·경도가 없어, 위치가 있는 공공데이터 두 개로는 110곳만 채워졌습니다. OpenStreetMap 봉우리 403곳 중 **이름이 같고 높이가 표고와 20m 안으로 맞으며 후보가 하나뿐인 곳**만 썼습니다. 위치마다 `location_source`(public / osm / manual)를 적습니다.

| 할 일 | 단위 테스트 | 로컬 실행·확인 |
|---|---|---|
| OSM 봉우리 받기 (`data/fetch_osm_peaks.py` → `data/osm/jeju-peaks.json`) | — | ✅ 403곳 |
| 시드에 OSM 위치 더하기 (높이 안 맞음 · 후보 둘 · 같은 점 중복 처리) | ✅ `test_oreum_seed_osm.py` 5건 | ✅ public 110 · osm 137 · manual 3 · 없음 118 → 지도 250곳 |
| 이미 공공데이터 위치가 있는 곳으로 검산 | — | ✅ 같은 방법으로 맞춘 90곳이 공공데이터 위치와 1km 안 |
| OSM 위치가 주소의 행정시·읍면과 맞는지 | — | ✅ 137곳 모두 해당 읍면 범위 (경계 근처 7곳 따로 봄) |
| DB 칸 `location_source` (`004_oreum_location_source.sql`), 서버 응답에 포함 | ✅ `test_oreums.py` | ✅ 로컬 Docker DB, `/oreums/214` 새별오름 `osm` |
| 직접 넣었던 6곳 중 3곳(새별오름 · 어승생 · 사라봉)을 OSM 위치로 바꿈 | ✅ | ✅ 원래 값과 수백 m 안 |
| 웹: 지도 250곳 | ✅ 기존 지도 테스트 | ✅ 로컬에서 아이콘 66개에 250곳, 지도 밖으로 나간 아이콘 0 |
| 웹: OSM 위치 오름 상세에 "지도 위치 © OpenStreetMap contributors" (저작권 안내 링크), 바닥글 출처 | ✅ `locationNote` · `toOreum` | ✅ 감은이오름 상세, 바닥글 |

서버 테스트 **24건**, 웹 테스트 **31건** 통과, `npm run lint` · `npx tsc --noEmit` · `npm run build` 통과.

| 배포 | 결과 |
|---|---|
| Supabase 클라우드: `004` 를 SQL Editor 에서 실행 → 368곳 덮어쓰기 | ✅ public 110 · osm 137 · manual 3 · 없음 118 |
| 서버 https://jeju-oreum-api.vercel.app | ✅ `/oreums` 같은 개수, `/oreums/11` 감은이오름 `osm`, CORS 웹 주소 허용 |
| 웹 https://jeju-oreum-web.vercel.app | ✅ 지도 250곳(아이콘 66개), 감은이오름 상세에 OSM 출처 링크, 바닥글 출처 |
| 올라간 파일에 비밀 값 없음 | ✅ `.env` 는 예시 파일뿐 |

배포 중 찾아 고친 것: 맨 위 `.vercelignore` 의 `app` 이 `web/src/app` 까지 빼서 웹 빌드가 실패함 → `/app` · `/data` 로 "맨 위 폴더만" 가리키게 고침.

## 오롬 — 배포: Supabase + Vercel (2026-12-01, `my-jeju` 브랜치)

| 층 | 주소 | 어떻게 올렸나 |
|---|---|---|
| DB | Supabase 클라우드 프로젝트 | SQL Editor 에서 `001` → `002` → `003` → `seed_step2.sql` → `seed_oreums.sql` 실행 |
| 서버 | https://jeju-oreum-api.vercel.app | Vercel 프로젝트 `jeju-oreum-api` (Root Directory `api`), 환경변수 `SUPABASE_URL` · `SUPABASE_SERVICE_ROLE_KEY` · `ALLOWED_ORIGINS` |
| 웹 | https://jeju-oreum-web.vercel.app | Vercel 프로젝트 `jeju-oreum-web` (예전 이름 `my-jeju-test`, Root Directory `web`), 환경변수 `NEXT_PUBLIC_API_URL`. 예전 주소 `my-jeju-test.vercel.app` 은 새 주소로 넘어감(308) |

비밀 키는 내 PC 의 `api/.env.production`(git 에 안 올라감)에서 읽어 Vercel 환경변수로만 넘겼습니다.
두 프로젝트 모두 Root Directory 가 하위 폴더라 CLI 배포는 **저장소 맨 위에서** 합니다. 맨 위 `.vercelignore` 가 `.env*` · `.venv` · `node_modules` 를 빼고, 올라간 파일 목록에 `.env` 는 예시 파일뿐인 것을 확인했습니다.
(처음에 웹을 새 프로젝트에 올렸다가 지우고 기존 `my-jeju-test` 로 옮겼습니다. 그 뒤 프로젝트 이름을 `jeju-oreum-web` 으로 바꿨는데, Vercel 은 이름을 바꿔도 주소를 바꾸지 않아 Settings → Domains 에 새 주소를 따로 붙였습니다)

| 확인한 것 | 결과 |
|---|---|
| Supabase 에 데이터 | ✅ 비밀 키로 `oreums` 368 · `spots` 12 |
| 서버 `/health` · `/oreums` · `/oreums/86` · `/oreum-courses` · `/spots` | ✅ 로컬과 같은 값 (동쪽·어려움 5곳, 코스 200·128·40, 다랑쉬 60분) |
| 서버 CORS (웹 주소에서 부를 때) | ✅ `ALLOWED_ORIGINS` 를 `jeju-oreum-web.vercel.app` 으로 바꿔 다시 배포, 그 주소만 허용 |
| 예전 주소 | ✅ `my-jeju-test.vercel.app` → 308 → 새 주소에서 368곳 · 코스 200·128·40 표시 |
| 웹 화면 (배포 주소) | ✅ 오름 368곳 중 116곳 지도, 코스 200·128·40, "다랑쉬" 검색 2곳, 콘솔 오류 없음 (같은 빌드로 먼저 올린 주소에서 3단계 탭 → 다랑쉬 상세, "애월" 50곳도 확인) |
| GitHub 푸시로 자동 배포 | ✅ `my-jeju` 푸시 → 서버·웹 미리보기(Preview) 빌드 Ready / ⏳ 환경변수는 Production 에만 넣어 미리보기 주소는 DB·서버에 붙지 않음, 운영(Production) 자동 배포는 `main` 에 합칠 때 |
| 구글 로그인 (`NEXT_PUBLIC_SUPABASE_*`) | ⏳ 오롬 화면에는 로그인이 없어 넣지 않음 → 2026-12-04 로컬 웹에 넣음(맨 위 표), 배포에는 아직 |
| `/status` | ⏳ 이 단계의 서버에는 주소가 없음 (404) — docs/deploy.md 의 표는 이후 단계 기준 |

## 오롬 — 웹을 서버 데이터에 연결 (2026-12-01, `my-jeju` 브랜치)

웹이 테스트 데이터(`sample-oreums.ts`, 지움) 대신 서버의 `/oreums` · `/oreum-courses` 를 부릅니다. (`app` → `hooks/useOreums`·`useOreumCourses` → `lib/api.ts`)

| 화면 기능 | 단위 테스트 | 로컬 실행·화면 확인 |
|---|---|---|
| 서버 응답 → 화면 모양 바꾸기, 서버 꺼짐·오류 메시지 | ✅ `api.test.ts` | ✅ |
| 지도: 위치를 아는 116곳만 아이콘, 나머지 안내 문구 | ✅ `cluster.test.ts` · `jeju-map.test.ts` | ✅ 아이콘 47개에 116곳, 지도 밖으로 나간 아이콘 0 |
| 난이도별 코스 (1~3단계 탭, 쪽마다 짧은 순, 8곳 넘으면 더 보기) | — | ✅ 쉬움 200 · 보통 128 · 어려움 40, 3단계 쪽별 개수가 서버와 같음 |
| 상세: 오르는 높이·왕복 거리·시간(어림), 표고·형태·넓이, 편의 시설 "정보 없음" | ✅ `formatArea` · `facilityText` | ✅ 위치 없는 오름(거린(큰)오름)도 상세가 열림 |
| 검색 결과에 "지도 위치 없음" 표시 | ✅ 기존 검색 테스트 | ✅ "알오름" 12곳 |
| 추천 (서버 데이터로) | ✅ 기존 추천 테스트 | ✅ 질문 4개 → 3곳 결과 화면 |
| 불러오는 중 · 오류 · 다시 시도 | — | ✅ 서버를 실제로 끄고 오류 화면, 다시 켜고 "다시 시도"로 회복 |
| 휴대폰 폭 | — | ✅ 621px 폭 창에서 지도·코스·상세 시트 / ⏳ 375px 은 따로 보지 않음 |
| 넓은 화면(PC) 배치 | — | ⏳ 이번에는 좁은 미리보기 창에서만 봄 |
| 앱(Flutter) | — | ⏳ 따로 작업 |

웹 테스트 **29건 통과**, `npm run lint` · `npx tsc --noEmit` · `npm run build` 통과.

## 오롬 — 서버: 공공데이터 오름 368곳 · 난이도별 코스 (2026-12-01, `my-jeju` 브랜치)

공공데이터 오름현황의 오름을 모두 로컬 Docker DB 에 넣고, 비고 · 면적 · 표고로 난이도 · 탐방 거리 · 시간을 계산해 난이도별 코스로 묶었습니다. 기준 문서: [api.md](api.md) 의 Oreum · `/oreum-courses`

| 서버 기능 | 단위 테스트 | 로컬 실행 확인 |
|---|---|---|
| 공공데이터 CSV 3개 (`data/public/`, 이용 제한 없음) | — | ✅ 오름현황 368 · 요약설명 90 · 서귀포 68건 |
| 오름 테이블 `003_oreums.sql` + 데이터 `seed_oreums.sql` 368곳 (`data/make_oreum_seed.py` 로 만듦) | — | ✅ Docker DB 368건 · 새 DB 를 만들면 자동으로 들어감 |
| 위경도: 이름 + (위치 또는 표고)가 같을 때만 다른 파일에서 가져옴 | — | ✅ 116곳, 한 원본 줄이 두 오름에 쓰이지 않음 확인 / ⏳ 252곳은 위치 없음 |
| 난이도 · 탐방 거리 · 시간 규칙 (`services/oreum_grade.py`) | ✅ `test_oreum_grade.py` | ✅ 쉬움 200 · 보통 128 · 어려움 40 |
| `GET /oreums` 검색 · 쪽 · 난이도 거르기, 가나다순 | ✅ `test_oreums.py` | ✅ 368곳 · 동+어려움 5곳 · "애월" 50곳 · 잘못된 쪽 422 |
| `GET /oreums/{id}` · 없으면 404 | ✅ | ✅ 86(다랑쉬) · 9999 → 404 |
| `GET /oreum-courses` 난이도 → 쪽 → 짧은 순 | ✅ | ✅ 세 단계, 쪽마다 개수 확인 |
| 기존 `/spots` | ✅ | ✅ 12건 그대로 |
| 탐방 거리 · 시간 · 난이도의 정확도 | — | ⏳ 오름을 원뿔로 본 어림값. 실제 탐방로(차로 오르는 군산·금오름 등)와 다를 수 있음 |
| 주차장 · 화장실 · 휴식년 | — | ⏳ 서귀포 52곳만 편의 시설 값이 있음, 휴식년 자료는 없음(모두 false) |
| 사진 · 진짜 Supabase 적재 | — | ⏳ 아직 |

서버 테스트 **18건 통과** (`pytest`).

## 오롬 — 웹 첫 화면 (2026-11-30, `my-jeju` 브랜치)

주제를 "오롬"(제주 오름 소개)으로 바꾼 1단계입니다. 서버는 부르지 않고 테스트 오름 20곳으로 화면만 만들었습니다. 기준 문서: [spec.md](spec.md) · [design.md](design.md)

| 화면 기능 | 단위 테스트 | 로컬 실행·화면 확인 |
|---|---|---|
| 펠트 동화책 스타일 (결 · 바느질 · 오린 가장자리), 주아·고운돋움 글꼴 | — | ✅ 넓은 화면 |
| 제주 지도 일러스트 + 오름 아이콘 (위경도 → 지도 좌표) | ✅ `jeju-map.test.ts` | ✅ |
| 난이도 색: 쉬움 연두 → 어려움 짙은 초록 | — | ✅ |
| 가까운 오름 묶음 아이콘 "+2", 누르면 여러 곳 상세 | ✅ `cluster.test.ts` | ✅ 다랑쉬·용눈이 묶음 눌러 봄 |
| 상세: PC 오른쪽 패널 / 휴대폰 아래 시트 | — | ✅ 넓은 화면 · 휴대폰 폭(375px, 묶음 생기기 전) |
| 검색 (이름·지역, '오름'·띄어쓰기 무시) | ✅ `oreum.test.ts` | ✅ "애월" → 2곳, 지도 이름표 |
| 추천 (질문 4개 → 규칙으로 3곳 + 이유) | ✅ `oreum.test.ts` | ⏳ 질문 화면만 봄 — 결과 화면은 직접 확인하지 못함 |
| 검색 불러오는 중 · 결과 없음 · 오류 모습 | — | ⏳ `?preview=loading` · `error` 로 만들어 두었으나 이번에 화면으로 보지 않음 |
| 휴대폰 폭에서 묶음 아이콘 | — | ⏳ 묶음을 만든 뒤 휴대폰 폭으로 다시 보지 않음 |
| 실제 오름 데이터 · 사진 | — | ✅ 데이터는 위 "웹을 서버 데이터에 연결"에서 공공데이터로 바꿈 / ⏳ 사진은 아직 펠트 그림 |
| 앱(Flutter) 화면 | — | ⏳ 웹 디자인 확정 뒤 따로 작업 |

웹 테스트 **21건 통과**, `npm run lint` · `npx tsc --noEmit` · `npm run build` 통과.

## 바당 보레 — 웹 첫 화면 (2026-11-30, `my-jeju` 브랜치)

> 이 주제는 위의 "오롬"으로 바뀌어 코드에서 지웠습니다. 기록으로만 남깁니다 (커밋 `ea3f7e5`).

새 주제 "바당 보레"로 바꾸는 1단계입니다. 서버는 부르지 않고 테스트 데이터로 화면만 만들었습니다. 기준 문서: [spec.md](spec.md) · [design.md](design.md)

| 화면 기능 | 단위 테스트 | 로컬 실행·화면 확인 |
|---|---|---|
| 메인 배치 (위치 줄 · 인사말 · 해 카드 · 목록 조절판 · 명소 카드) | — | ✅ 넓은 화면 · 휴대폰 폭(375px), 가로 넘침 없음 |
| 거리 단계 5·10·20·30분, 종류 칩 거르기 | ✅ `coast.test.ts` | ✅ 눌러서 목록 바뀜, 결과 없음 → "넓혀 보기" |
| 불러오는 중 · 결과 없음 · 오류 모습 | — | ✅ `?preview=loading` · `error` 로 확인 |
| 일출·일몰 시각 계산, 해 시간대·밤 판단 | ✅ `sun.test.ts` (하지·동지·춘분 어림값과 5분 안쪽) | ✅ 접속 시각대로 낮 배경 |
| 배경: 새벽 · 낮 · 노을 · 밤 | ✅ `moodOf` | ✅ `?preview=sunrise·day·sunset·night` |
| 날씨 하늘: 맑음 · 구름 많음 · 흐림 · 비 | ✅ `weather.test.ts` | ✅ 네 시각 × 날씨 조합 화면 확인, 비는 카드 뒤로만 |
| 물결 로고 · 탭 아이콘 | — | ✅ |
| 실제 위치 찾기 (F1) | — | ⏳ 아직 만들지 않음 — 애월읍 테스트 좌표 사용 |
| 실제 장소·사진 | — | ⏳ 테스트 데이터·무작위 사진(picsum) — 2단계 서버 작업 뒤 |
| 실제 날씨 연결 | — | ⏳ 서버 `/weather` 를 네 가지 값으로 바꾸는 작업 전. 지금은 주소 `?weather=` 로만 고름 |
| 앱(Flutter) 화면 | — | ⏳ 웹 디자인 확정 뒤 따로 작업 |

웹 테스트 **32건 통과**, `npm run lint` · `npx tsc --noEmit` · `npm run build` 통과.

## 일하는 순서 (기능 하나마다)

1. **기능 단위로 나눈다** — 서버 기능과 화면(웹·앱)은 따로 작업한다.
2. **단위 테스트** — 서버 `pytest`, 웹 `npm test`, 앱 `flutter test`
3. **기능 확인** — 로컬에서 실제로 실행해 본다 (서버 `/docs`, 실제 DB, 실제 외부 API)
4. **실측 점검** — `python -m tools.check_live --token local-dev-token` (켜져 있는 서버 + DB)
5. **화면 확인** — 웹은 브라우저(휴대폰 폭 + 넓은 화면), 앱은 에뮬레이터 또는 크롬
6. **커밋 → 푸시** — 확인이 끝난 것만. 커밋 메시지에 무엇을 확인했는지 적는다.
7. 이 문서의 표를 갱신한다.

VS Code 에서는 `Ctrl+Shift+P` → `Tasks: Run Task` 의 "검사: …" 작업으로 2·4번을, "서버 + 웹 함께 실행" 으로 3·5번을 합니다.

표의 기호: ✅ 확인함 · ⏳ 아직 못 함(이유) · — 해당 없음

"로컬 DB"는 `dev/docker-compose.yml` 로 띄운 PostgreSQL 입니다. 진짜 Supabase 프로젝트로는 아직 확인하지 않았습니다.

## 서버 기능

| 기능 | 단위 테스트 | 기능 확인 (로컬 실행) | 실측 점검 (HTTP → 서버 → DB) |
|---|---|---|---|
| 관광지 목록·검색·필터·쪽 나눔 `GET /spots` | ✅ 5건 | ✅ | ✅ 전체 68건, 테마 '바다' 23건, 실내 19건, 검색, 쪽 겹침 없음 |
| 검색어로 필터 조작 차단 | ✅ | ✅ | ✅ |
| 관광지 상세 `GET /spots/{id}` | ✅ 404 포함 | ✅ | ✅ |
| 선택지 `GET /meta` | ✅ | ✅ | ✅ |
| 날씨 `GET /weather` | ✅ 5건 | ✅ | ✅ 실제 Open-Meteo, 제주시·서귀포시 4일치 |
| 외부 데이터 가공 `transform.py` | ✅ 11건 | ✅ 샘플 68건 변환·적재, 다시 실행해도 68건 | — |
| TourAPI 받아 오기 `tools/sync_spots.py` | — | ⏳ 키가 없어 한 번도 호출하지 못함 | ⏳ |
| 로그인 확인 (토큰 없음·틀림 → 401) | ✅ 3건 | ✅ | ✅ / ⏳ 진짜 구글 토큰으로는 미확인 (로컬은 로그인 흉내) |
| 찜 `/me/favorites` | ✅ 4건 | ✅ | ✅ 추가 → 목록 → 없는 관광지 404 → 삭제 |
| 저장한 일정 `/me/trips` | ✅ 3건 | ✅ | ✅ 저장 → 그대로 조회 → 삭제 → 다시 삭제 404 |
| AI 일정 `POST /agent/plan` — 규칙 방식 | ✅ 5건 | ✅ | — |
| AI 일정 — AI 방식 | ✅ 7건 | ✅ | ✅ 실제 Gemini, DB 장소만 사용, 1일 일정 8.6초 |
| 다른 주소 화면 허용(CORS) | — | ✅ | ✅ 웹(3000)·에뮬레이터에서 호출됨 |

서버 테스트 합계 **93건 통과**, 실측 점검 **26개 통과**(2026-11-20 구조 정리 뒤, 로컬 DB). 표의 건수는 기능을 처음 만들 때의 것입니다.

응답 시간(로컬): DB 조회 5~7ms, 찜·일정 190~280ms(로그인 확인 왕복 포함), 날씨 첫 호출 2.3초(이후 10분 캐시), AI 일정 1일 8.6초 · 2~3일 14~21초.

## 웹 화면 (Next.js)

검사: lint 0건 · 타입 오류 0건 · 테스트 41건 통과 · 빌드 성공

| 화면·기능 | 휴대폰 폭 (375) | 넓은 화면 | 서버·DB 연결 |
|---|---|---|---|
| 홈 (검색·날씨 배너·테마 칩·추천) | ✅ | ✅ | ✅ |
| 탐색 — 목록·필터 | ✅ | ✅ | ✅ |
| 탐색 — 지도 | — | ✅ | ✅ |
| 상세 / 없는 번호 안내 | ✅ | ✅ | ✅ |
| AI 플래너 — 일정 생성 | — | ✅ | ✅ 실제 AI 응답 |
| 내 여행 — 로그인 전 | ✅ | — | — |
| 내 여행 — 로그인 후 (이메일·찜한 곳) | — | ✅ | ✅ 로컬 DB + 로그인 흉내 |
| 찜하기 버튼 (상세) | — | ✅ "찜하기" → "찜한 곳" | ✅ DB 에 들어간 것 확인 |
| 일정 저장 (제목 입력 → 저장) | — | ✅ | ✅ |
| 저장한 일정 — 펼쳐 보기·삭제 | — | ✅ | ✅ 삭제 후 DB 0건 |
| 구글 로그인 버튼 → 구글 → 돌아오기 | ⏳ | ⏳ | ⏳ Supabase·Google OAuth 설정 필요 |
| 로그아웃 | ⏳ | ⏳ | ⏳ 로그인 흉내로는 확인 불가 |

로그인 후 화면은 브라우저 저장소에 가짜 로그인 정보를 넣어 확인했습니다(코드에는 그런 경로가 없습니다). 진짜 구글 로그인은 Supabase 설정 뒤 다시 확인해야 합니다.

## 앱 화면 (Flutter)

검사: analyze 문제 0건 · 테스트 64건 통과 · 디버그 APK 빌드 성공

| 화면·기능 | 크롬(웹 빌드) | 안드로이드 에뮬레이터 (Pixel 4) | 서버 연결 |
|---|---|---|---|
| 홈 | ✅ | ✅ | ✅ `10.0.2.2:8000` |
| 탐색 — 목록·필터 | ✅ | ✅ | ✅ |
| 탐색 — 지도 | ⏳ | ✅ 핀·지도 타일 표시 | ✅ |
| 상세 (지도 포함) | ✅ | ✅ | ✅ |
| AI 플래너 — 일정 생성 | ⏳ 입력 화면만 | ✅ 1일 일정 결과 표시 | ✅ 실제 AI 응답 |
| 내 여행 — 로그인 전 | ✅ | ✅ | — |
| 구글 로그인(앱으로 돌아오기)·찜·일정 저장 | ⏳ | ⏳ | ⏳ Supabase·Google OAuth 설정 필요 |
| 한글 직접 입력 | — | ⏳ adb 로는 영문만 입력해 확인 | — |

## 사진과 예시 데이터 (2026-11-20)

| 항목 | 단위 테스트 | 기능·실측 확인 | 화면 확인 |
|---|---|---|---|
| 사진 출처 칸 `image_credit` · `image_source_url` (DB 002, API) | ✅ 서버 3건 추가(합계 50건) | ✅ 로컬 DB 에 002 적용, 실측 21개 통과(AI 제외), `/spots/1` 응답에 출처 포함 | — |
| 공개 라이선스 사진 적용 (위키미디어 공용) | — | ✅ 55 / 68곳. 사진 주소 55개 모두 200 응답 | ✅ 웹 탐색·상세, 에뮬레이터 탐색·상세에 사진 표시 |
| 사진 출처 표시 | ✅ 웹 3건·앱 2건 추가 | — | ✅ 웹: 사진 아래 "사진: 저작자 · 라이선스" 링크(새 탭) / 앱: 사진 아래 글자 |
| 예시 찜·일정 넣기 `tools/seed_demo.py` | — | ✅ 비우기 → 찜 6개·일정 2개 → 다시 실행해도 중복 없음 → 틀린 토큰 거부 | — |

- 사진은 후보를 자동으로 모은 뒤 사람이 그림을 보고 골랐습니다. 장소가 확실하지 않은 후보는 쓰지 않았습니다(13곳은 대체 그림).
- 출처 목록: [photo-credits.md](photo-credits.md)
- ⏳ 사진이 없는 13곳: 본태박물관, 빛의 벙커, 휴애리, 아부오름, 스누피가든, 이중섭미술관, 절물자연휴양림, 한담해안산책로, 테디베어뮤지엄, 제주도립미술관, 흑돼지거리, 아랑조을거리, 9.81파크
- 사진 55장(11MB)을 `api/static/photos/` 에 넣고 우리 서버가 내주도록 바꿨습니다. 응답의 사진 주소에는 요청이 들어온 서버 주소가 붙습니다.
  - ✅ 서버 테스트 6건 추가(합계 56건), 실측 23개 통과(사진이 실제로 받아지는지 포함)
  - ✅ 웹: 사진이 `localhost:8000` 에서 옴 / 에뮬레이터: 앱 저장 공간을 비운 뒤에도 사진 표시(`10.0.2.2:8000`)
  - ⏳ Vercel 에 올렸을 때 사진 파일이 함께 올라가고 주소가 https 로 나오는지는 배포 후 확인 (`PUBLIC_API_URL` 로 고정 가능)

## 코드 분석 — 리팩토링 · 메모리 · 비동기 (2026-11-20)

탐색 3축 → 반박 검증 2렌즈 → 3표 중 2표 이상만 확정. 전체 기록(보류·기각 이유 포함): [code-analysis-2026-11-20.md](code-analysis-2026-11-20.md)

| 구분 | 건수 | 확인 |
|---|---|---|
| 후보 | 20 | — |
| 고친 것 | 12 | 테스트를 먼저 추가해 실패 확인 후 수정: 서버 +18건(합계 74), 웹 +7건(합계 23), 앱 +11건(합계 37) |
| 보류 | 8(일부 포함) | 아래 "결정이 필요한 것" |
| 기각 | 11(일부 포함) | 기록 문서에 이유 |

| 실측 (로컬) | 전 | 후 |
|---|---|---|
| `/me` (로그인 확인) | 213ms | 2ms |
| 찜 추가 | 253ms | 50ms |
| 일정 저장 | 267ms | 51ms |
| 날씨 첫 호출 | 2.3초 | 1.2초 |

- ✅ 실측 점검 25개 통과(수정 후)
- ✅ 웹: "더 보기"(20 → 40곳), "더 보기 직후 필터 변경"에서 멈추지 않고 새 결과 표시, 날씨 배너
- ✅ 에뮬레이터: 수정된 앱으로 AI 일정 요청, 날짜가 웹과 같은 "1일차 · 11월 20일 (금)" 로 표시
- ⏳ 배포 서버가 실제로 세계 표준시인지, AI 20초 제한이 배포 환경에서 맞는지는 배포 후 확인

### 보류했던 것의 처리

- [x] 규칙 방식 일정에서 말한 장소가 일수보다 많을 때 → 하루 3곳까지 넣고, 못 넣은 곳은 답변에 "넣지 못한 곳"으로 알림
- [x] `transform.py` 의 오분류 → `CORRECTIONS` 예외표로 수정 (한림공원·제주돌문화공원 실외, 새별오름·금오름·산방산 '바다' 제거, 흑돼지거리 '시장' 제거)
- [x] 로그인 뒤에도 짜 둔 일정 되살리기 → 웹: 브라우저 탭 저장소에 30분 보관, 로그인 뒤 `/planner` 로 돌아옴
- [x] 배포 안내서에 "Vercel 함수 지역을 Supabase 지역과 맞춘다" → [deploy.md](deploy.md) 2단계, `api/vercel.json` 의 `icn1`
- [ ] 앱 카드 사진을 작게 디코딩할지(저사양 기기에서 문제가 보이면)
- [ ] AI 가 일수보다 적은 날짜만 돌려준 경우의 처리
- [ ] AI 가 날씨 도구를 부르는 왕복 줄이기

## 구조 정리 · 남은 기능 · 문서 (2026-11-20)

수업에서 "만들고 · 올리고 · 운영하고 · 고치는" 전 과정을 보여 주기 위해 구조를 층으로 나눴습니다. 설명: [architecture.md](architecture.md)

| 묶음 | 한 일 | 검사 | 실제로 켜서 본 것 |
|---|---|---|---|
| 서버 | `routers/`(주소) · `services/`(일) · `repo.py`(DB)로 나눔. 일정 짜기에 전략 패턴(`AiPlanner` · `RulePlanner`). `GET /status` 추가 | pytest 93건 | 실측 점검 26개 통과(실제 Gemini 포함) |
| 웹 | `app/`(화면) · `hooks/`(상태) · `lib/`(순수 함수·서버 호출)로 나눔. 짠 일정 되살리기 | lint 0 · 타입 0 · 테스트 41건 · 빌드 | 일정 생성 → 새로고침해도 남음 → 로그인 상태에서 저장 → 보관분 삭제 |
| 앱 | `screens/`(화면) · `controllers/`(상태) · `api/`(서버 호출)로 나눔. 상세 화면 여는 코드 한 곳으로 | analyze 0 · 테스트 64건 · 디버그 APK | 에뮬레이터에서 홈 · 탐색 · 상세 |
| 문서 | [구조와 설계](architecture.md) · [배포 안내](deploy.md) · [운영과 수정](operations.md) 새로 씀 | — | — |

- ⏳ [배포 안내](deploy.md)의 절차는 실제 배포로 끝까지 확인하지 않았습니다. 첫 배포 때 막힌 곳을 문서에 반영할 것
- ⏳ 구조 정리 뒤 앱의 AI 플래너 · 내 여행 화면은 에뮬레이터에서 다시 열어 보지 않음(테스트 통과까지)

### 강사가 직접 해야 하는 일 (계정·키가 필요)

- [ ] 공공데이터포털에서 TourAPI 키 신청 → `python -m tools.sync_spots --dry-run` 으로 실제 응답 확인
- [ ] Supabase 프로젝트 만들기(서울) → SQL 001 → 002 실행 → 샘플 데이터 넣기
- [ ] Google OAuth 클라이언트 + Supabase 로그인 설정 (Redirect URLs 에 `/my` · `/planner` · 앱 주소)
- [ ] Vercel 프로젝트: 서버(`api`) · 웹(`web`) · 앱 웹 빌드
- [ ] 배포 후 `/status` 와 `python -m tools.check_live --api <서버 주소>` 로 확인

## 일차별 브랜치 (2026-11-20)

완성본에서 거꾸로 덜어 내어 만들었습니다. 안내: [steps.md](steps.md)

| 브랜치 | 남은 것 | 검사 (그 브랜치에서 직접 실행) |
|---|---|---|
| `step-6` | `main` 과 같음 | 서버 93 · 웹 41 · 앱 64건 |
| `step-5` | 서버·웹 전부, 앱 홈·탐색·상세 | 앱 analyze 0·테스트 32건 (서버·웹은 `main` 과 같음) |
| `step-4` | 서버(로그인·찜까지), 웹(홈·탐색·상세·내 여행) | 서버 59건, 웹 lint·타입·테스트 28건·빌드 |
| `step-3` | 서버(데이터·날씨·사진), 웹(서버 연결) | 서버 48건, 웹 lint·타입·테스트 28건·빌드 |
| `step-2` | 웹(임시 데이터 12건), 서버 첫 API, DB SQL | 서버 5건, 웹 lint·타입·테스트 13건·빌드, `seed_step2.sql` 을 일회용 DB 에서 두 번 실행(12건) |
| `step-1` | 웹 첫 화면 한 장 | 웹 lint·타입·빌드 |

- ✅ 2026-11-20 밤: 구조 정리(층 나누기) 뒤 새 구조에 맞춰 `step-5` ~ `step-1` 을 다시 만들어 덮어씀. 각 브랜치도 `routers/` · `hooks/` · `controllers/` 층을 그대로 유지
- ✅ 브랜치가 차례로 이어져 있는지(각 브랜치의 부모 = 번호가 하나 큰 브랜치), 깨진 문자(제어 문자) 0건
- ⏳ 다시 만든 `step-1` ~ `step-5` 는 화면을 띄워 보지 않음(검사 통과까지만). 개강 전 리허설 때 브랜치마다 한 번씩 실행해 볼 것
- ⏳ 수강생 흐름(포크 → 강사 브랜치 받기) 리허설
- `main` 을 고치면 브랜치를 다시 만들어야 합니다.

## 확인하다 찾아 고친 것

| 날짜 | 문제 | 원인과 수정 |
|---|---|---|
| 11-19 | 앱 웹 실행에서 칩·버튼 한글이 잘림 | 테마 `textTheme` 이 글꼴 지정을 덮어씀 → Pretendard 포함, 테마 수정 |
| 11-20 | 저장한 일정 날짜가 하루 전으로 표시 (웹·앱) | 서버 시각(UTC) 글자를 그대로 잘라 씀 → 사용자 시간대로 변환. 단위 테스트는 통과하던 상태였고, 아침에 화면으로 확인하다 발견 |

## 작업 환경

| 항목 | 확인 |
|---|---|
| VS Code 작업(Tasks)과 같은 명령을 PowerShell 에서 실행 | ✅ |
| VS Code 창에서 Tasks·F5 를 직접 눌러 보기 | ⏳ 사람이 확인 |
| 터미널 한글 출력 (`PYTHONUTF8=1`) | ✅ |
| 비밀 파일이 git 에서 제외되는지, 공개 전 비밀 값 검사 | ✅ |
| 로컬 DB(Docker) 기동, 테이블 생성, PC 를 껐다 켠 뒤 다시 기동 | ✅ |
| 에뮬레이터 기동 | ✅ 단, 저장된 상태로 켜면 꺼짐 → README "에뮬레이터가 바로 꺼질 때" |

## 사람이 해야 하는 일

- [ ] 공공데이터포털에서 한국관광공사 국문 관광정보 서비스(TourAPI) 키 신청 → `api/.env` 의 `TOUR_API_KEY`
- [ ] Supabase 프로젝트 만들기 → SQL Editor 에서 `supabase/migrations/` 의 SQL 을 번호 순서대로(001 → 002) 실행
- [ ] Google Cloud OAuth 클라이언트 만들기 → Supabase 구글 로그인 켜기 (README "구글 로그인 켜기")
- [ ] Vercel 계정에 프로젝트 3개(web · api · app 웹 빌드) 연결

## 남은 작업

- [ ] TourAPI 실제 호출 확인 후 `sync_spots` 보정 (사진이 들어오면 카드 화면 다시 확인)
- [ ] 진짜 Supabase 로 실측 점검 다시 실행, 구글 로그인 → 찜·일정 저장 흐름 확인 (웹·앱)
- [ ] 앱: 로그인 후 앱으로 돌아오기(딥링크), 한글 입력
- [ ] Vercel 배포 3종과 배포 주소 등록(CORS, 로그인 돌아올 주소), 배포 서버에 실측 점검
- [ ] AI 일정 2~3일(14~21초)이 Vercel 함수 제한 안에 드는지 확인
- [ ] 일차별 교안·실습지·요청문 카드, 구글 로그인 설정 안내서(화면 캡처)
