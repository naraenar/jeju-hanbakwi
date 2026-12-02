# 글꼴

주아 (Jua Regular) — Copyright 2018 The Jua Project Authors
SIL Open Font License 1.1 로 배포되는 글꼴입니다. 라이선스 전문은 `Jua-OFL.txt`.
받은 곳: https://github.com/google/fonts/tree/main/ofl/jua (Google Fonts 공식 저장소)

웹(`web/src/app/layout.tsx`)도 로고와 같은 주아 하나로 제목 · 본문을 모두 쓰므로 앱도 같게 맞췄습니다.
주아는 굵기가 하나뿐이라 앱에서 굵게(bold)를 쓰지 않습니다(`lib/theme.dart`).

앱에 글꼴을 함께 넣는 이유: 웹으로 실행할 때 한글 글꼴이 늦게 내려오면
첫 화면의 칩·버튼 너비가 잘못 계산되어 글자가 잘립니다.
