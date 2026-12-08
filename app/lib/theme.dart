import 'package:material_ui/material_ui.dart';

import 'models/oreum.dart';

/// 디자인 토큰 — docs/design.md 의 값을 앱에서는 이곳 한 곳에서만 정의합니다.
/// 웹의 web/src/app/globals.css 와 같은 색입니다. 하나를 바꾸면 둘 다 고치세요.
class AppColors {
  static const white = Color(0xFFFFFFFF);
  static const cream = Color(0xFFFFFCF2); // 페이지 바탕

  // Green — 오름 풀빛. 주 색은 500 (밝은 초록 위에는 흙색 글자)
  static const green100 = Color(0xFFEEF9E6);
  static const green200 = Color(0xFFD5F0C2);
  static const green300 = Color(0xFFB4E394);
  static const green400 = Color(0xFF8FD35F);
  static const green500 = Color(0xFF6CC13A);
  static const green600 = Color(0xFF52A32A);
  static const green700 = Color(0xFF3E8221);
  static const green800 = Color(0xFF2D6119);
  static const green900 = Color(0xFF1D4111);

  // Soil — 흙색 글자. 본문은 900
  static const soil100 = Color(0xFFF8F3EC);
  static const soil200 = Color(0xFFEDE3D5);
  static const soil300 = Color(0xFFDCCBB4);
  static const soil400 = Color(0xFFC2A888);
  static const soil500 = Color(0xFFA3865F);
  static const soil600 = Color(0xFF7E6444);
  static const soil700 = Color(0xFF5F4A32);
  static const soil800 = Color(0xFF463624);
  static const soil900 = Color(0xFF2F2418);

  // 그림자도 흙빛(soil900)에 투명도만 다르게 (docs/design.md "그림자도 흙빛")
  static const shadowMarker = Color(0x2E2F2418); // 지도 오름 아이콘
  static const shadowCard = Color(0x442F2418); // 목록 · 메뉴 카드(Material elevation)
  static const shadowButton = Color(0x552F2418); // 지도 위 둥근 버튼

  // 난이도 — 쉬울수록 연두, 어려울수록 짙은 초록
  static const easy = green300;
  static const normal = green500;
  static const hard = green700;
  static const restricted = soil300;

  // 지도 일러스트
  static const mapSea = Color(0xFFDDF3FA);
  static const mapWave = Color(0xFFBFE6F3);
  static const mapSand = Color(0xFFF6EBD2);
  static const tangerine = Color(0xFFFF9A2E);
  static const tangerineLight = Color(0xFFFFC27A);
  // 감귤 모자 친구 (내 위치): 하늘색 펠트 옷 · 살빛
  static const sky = Color(0xFF7CC4E4);
  static const skin = Color(0xFFF7D7B8);
  static const boat = Color(0xFFFF9F6B);
  static const sun = Color(0xFFFFD15C);

  // 일출 · 일몰 명소 카드 (웹 globals.css 와 같은 값, docs/design.md)
  // 일출: 남색 → 자줏빛 → 붉은색 → 붉은 주황 / 일몰: 남색 → 보라 → 연보라 → 분홍
  static const skyNavy = Color(0xFF4A5894);
  static const sunrisePlum = Color(0xFF9A5A8C);
  static const sunriseRed = Color(0xFFE0605A);
  static const sunriseEmber = Color(0xFFF4874F);
  static const twilightPurple = Color(0xFF8B6CB8);
  static const twilightMauve = Color(0xFFC58FC4);
  static const twilightPink = Color(0xFFF6B3C8);
  static const sunriseSky = Color(0xFFFFE9CF);
  static const sunriseSun = Color(0xFFFFB23F);
  static const sunsetSun = Color(0xFFFF7E5F);
  static const moon = Color(0xFFFFF1C1);
  // 흐림 · 비
  static const cloudySky = Color(0xFFDFE3EA);
  static const cloudGrey = Color(0xFFB9BFCA);
  static const rain = Color(0xFF7FA7CF);
  // 돌하르방 (현무암 펠트)
  static const stone = Color(0xFF8F8E88);
  static const stoneDark = Color(0xFF66655F);
  static const stoneLight = Color(0xFFB5B3AB);
  static const cheek = Color(0xFFF6A7A0);
  // 프로필 아이콘 펠트 (웹 globals.css 와 같은 값)
  static const blackpig = Color(0xFF3F3A38);
  static const blackpigLight = Color(0xFF6B6360);
  static const horse = Color(0xFF9A6A43);
  static const horseMuzzle = Color(0xFFD4A77B);
  static const horseDark = Color(0xFF4A3426);
  static const camellia = Color(0xFFD93A4F);
  static const camelliaLight = Color(0xFFF06E7C);
  static const stamen = Color(0xFFFFD54A);
  static const meadow = Color(0xFFDFF0C8);
  static const autumnSky = Color(0xFFF3E6C4);

  static const error = Color(0xFFD9534F);
}

/// 난이도 색 (지도 아이콘 · 뱃지 바탕)
Color difficultyColor(Difficulty d) => switch (d) {
      Difficulty.easy => AppColors.easy,
      Difficulty.normal => AppColors.normal,
      Difficulty.hard => AppColors.hard,
    };

/// 난이도 바탕 위 글자색 — 짙은 초록(어려움) 위에는 흰 글자라야 읽힙니다
Color difficultyTextColor(Difficulty d) => d == Difficulty.hard ? AppColors.white : AppColors.soil900;

/// 동글동글한 모서리
class AppRadius {
  static const double card = 28;
  static const double sheet = 32;
  static const double photo = 20;
  static const double inner = 18;
  static const double pill = 999;
}

/// 글자 크기 (웹의 --text-* 와 같음, px)
class AppText {
  static const double display = 34;
  static const double displaySm = 26;
  static const double title = 22;
  static const double cardTitle = 17;
  static const double body = 15;
  static const double caption = 13;
  static const double number = 20;
}

/// 앱 글꼴 이름. 웹과 같이 로고와 같은 주아(Jua) 하나로 제목 · 본문을 모두 씁니다 (pubspec.yaml 의 fonts).
const String appFont = 'Jua';

/// 제목 · 버튼처럼 눈에 띄는 글자 (웹의 font-display).
/// 주아는 굵기가 하나뿐이라 굵게(bold)를 주지 않습니다 — 주면 기계가 억지로 두껍게 만들어 글자가 뭉개집니다.
TextStyle displayText(double size, {Color color = AppColors.soil900}) =>
    TextStyle(fontFamily: appFont, fontSize: size, color: color, height: 1.3);

/// 본문 · 설명 글자
TextStyle bodyText(double size, {Color color = AppColors.soil700}) =>
    TextStyle(fontFamily: appFont, fontSize: size, color: color, height: 1.45);

/// 펠트 조각처럼 살짝 뜬 그림자 (웹의 .felt)
const List<BoxShadow> feltShadow = [
  BoxShadow(color: Color(0x1F2F2418), offset: Offset(0, 3), blurRadius: 8),
];

/// 탭바 위쪽 그림자: 탭바가 지도보다 한 겹 위에 떠 있는 것처럼 경계를 보여 줌
const List<BoxShadow> tabBarShadow = [
  BoxShadow(color: Color(0x262F2418), offset: Offset(0, -2), blurRadius: 12),
];

ThemeData buildTheme() {
  final scheme = ColorScheme.fromSeed(seedColor: AppColors.green500, brightness: Brightness.light).copyWith(
    primary: AppColors.green500,
    onPrimary: AppColors.soil900,
    secondary: AppColors.green700,
    surface: AppColors.white,
    onSurface: AppColors.soil900,
    outline: AppColors.soil200,
    error: AppColors.error,
  );
  const pill = StadiumBorder();
  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: AppColors.cream,
    // textTheme 은 따로 주지 않습니다. Typography.xxx 를 넣으면 그 안의 Roboto 가 fontFamily 를 덮어써 한글 너비가 틀어집니다.
    fontFamily: appFont,
    appBarTheme: const AppBarTheme(
      backgroundColor: AppColors.white,
      foregroundColor: AppColors.soil900,
      elevation: 0,
      scrolledUnderElevation: 0,
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: ButtonStyle(
        shape: const WidgetStatePropertyAll(pill),
        backgroundColor: WidgetStateProperty.resolveWith(
          (s) => s.contains(WidgetState.disabled)
              ? AppColors.green200
              : s.contains(WidgetState.pressed)
                  ? AppColors.green400
                  : AppColors.green500,
        ),
        // 초록 바탕 버튼의 글자는 흰색 (사용자 요청). 못 누를 때는 바탕이 옅어져 흰 글자가 안 보이므로 흙빛
        foregroundColor: WidgetStateProperty.resolveWith(
          (s) => s.contains(WidgetState.disabled) ? AppColors.soil600 : AppColors.white,
        ),
        textStyle: WidgetStatePropertyAll(displayText(AppText.cardTitle)),
        padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: 24, vertical: 14)),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: ButtonStyle(
        shape: const WidgetStatePropertyAll(pill),
        backgroundColor: const WidgetStatePropertyAll(AppColors.white),
        side: const WidgetStatePropertyAll(BorderSide(color: AppColors.soil200, width: 2)),
        foregroundColor: const WidgetStatePropertyAll(AppColors.soil800),
        textStyle: WidgetStatePropertyAll(displayText(AppText.body)),
        padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: 20, vertical: 12)),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: AppColors.white,
      contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
      hintStyle: bodyText(AppText.body, color: AppColors.soil500),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: const BorderSide(color: AppColors.green300, width: 3),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: const BorderSide(color: AppColors.green300, width: 3),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: const BorderSide(color: AppColors.green600, width: 3),
      ),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: AppColors.white,
      indicatorColor: AppColors.green200,
      labelTextStyle: WidgetStatePropertyAll(displayText(AppText.caption, color: AppColors.soil800)),
    ),
    bottomSheetTheme: const BottomSheetThemeData(
      backgroundColor: AppColors.white,
      showDragHandle: true,
      dragHandleColor: AppColors.soil200,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(AppRadius.sheet))),
    ),
  );
}
