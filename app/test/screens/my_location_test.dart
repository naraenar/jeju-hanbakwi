// 지도의 "내 위치" 버튼 화면 테스트 (가짜 서버 · 가짜 위치).

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/location/locator.dart';
import 'package:jeju_hanbakwi/widgets/oreum_detail.dart';
import 'package:jeju_hanbakwi/widgets/tangerine_friend.dart';
import 'package:material_ui/material_ui.dart';

import '../support.dart';
import 'screen_support.dart';

void main() {
  testWidgets('앱을 열면 바로 내 위치를 찾아 제주시청으로 확대해 감귤 모자 인형', (tester) async {
    final locator = FakeLocator();
    await pumpApp(tester, locator: locator);
    expect(locator.locateCalls, 1);
    expect(find.byType(MyLocationMarker), findsOneWidget);
    // 섬 전체가 아니라 내 위치로 확대 (이 화면의 …), 인형은 화면 가운데쯤
    expect(find.textContaining('이 화면의'), findsOneWidget);
    final me = tester.getCenter(find.byType(MyLocationMarker));
    expect((me.dx - 200).abs(), lessThan(40));
  });

  testWidgets('내 위치 버튼은 지도 왼쪽 아래 둥근 아이콘만 (글 없음)', (tester) async {
    await pumpApp(tester);
    final button = find.byTooltip(Brand.myLocation.button);
    expect(button, findsOneWidget);
    expect(find.text(Brand.myLocation.button), findsNothing);
    final map = tester.getRect(find.bySemanticsLabel('제주 오름 지도. 두 손가락으로 벌려 확대하고 끌어서 옮겨요.'));
    final rect = tester.getRect(button);
    expect(rect.left - map.left, lessThan(20));
    expect(map.bottom - rect.bottom, lessThan(40));
    expect(rect.width, rect.height);
  });

  testWidgets('권한은 있는데 못 찾으면 제주대학교 아라캠퍼스 기준으로 확대하고 알림, 버튼으로 다시 찾는다', (tester) async {
    final locator = FakeLocator(result: notFound);
    await pumpApp(tester, locator: locator);
    expect(locator.locateCalls, 1);
    expect(find.byType(MyLocationMarker), findsNothing);
    expect(find.text(Brand.myLocation.fallback), findsOneWidget);
    // 섬 전체가 아니라 확대 (이 화면의 …), 권한 안내 창은 뜨지 않음
    expect(find.textContaining('이 화면의'), findsOneWidget);
    expect(find.byType(AlertDialog), findsNothing);
    locator.result = (outcome: LocateOutcome.found, where: jejuCityHall);
    await tester.tap(find.byTooltip(Brand.myLocation.button));
    await tester.pumpAndSettle();
    expect(locator.locateCalls, 2);
    expect(find.byType(MyLocationMarker), findsOneWidget);
    expect(find.text(Brand.myLocation.fallback), findsNothing);
  });

  testWidgets('앱을 열 때 권한이 없으면 안내 창(설정 열기 · 닫기), 그 뒤 버튼을 누르면 창 대신 토스트 경고만', (tester) async {
    final locator = FakeLocator(result: (outcome: LocateOutcome.denied, where: null));
    await pumpApp(tester, locator: locator, keepSunSheet: true);
    // 앱을 열 때: 안내 창이 먼저, 해돋이 · 해넘이 모달은 아직 (겹치지 않게)
    expect(find.text(Brand.permission.title), findsOneWidget);
    expect(find.text(Brand.permission.body), findsOneWidget);
    expect(find.byType(BottomSheet), findsNothing);
    await tester.tap(find.text(Brand.permission.settings));
    await tester.pumpAndSettle();
    expect(locator.settingsCalls, 1);
    expect(find.byType(AlertDialog), findsNothing);
    // 창을 닫으면 그때 해돋이 · 해넘이 모달
    expect(find.byType(BottomSheet), findsOneWidget);
    await tester.tapAt(const Offset(4, 4));
    await tester.pumpAndSettle();
    // 지도는 섬 전체 그대로, 지도 위 글 안내는 없음
    expect(find.text('지도 위 오름 4곳'), findsOneWidget);
    expect(find.text(Brand.myLocation.deniedToast), findsNothing);

    await tester.tap(find.byTooltip(Brand.myLocation.button));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 500));
    expect(find.byType(AlertDialog), findsNothing);
    expect(find.text(Brand.myLocation.deniedToast), findsOneWidget);
    // 토스트는 탭바 위에 겹쳐 뜸 (지도 쪽 확대 버튼을 가리지 않게)
    final toast = tester.getRect(find.text(Brand.myLocation.deniedToast));
    final bar = tester.getRect(find.byType(NavigationBar));
    expect(toast.top, greaterThan(bar.top));
    expect(toast.bottom, lessThan(bar.bottom));
    // 머티리얼 SnackBar(탭바 위 지도 쪽에 뜸)는 쓰지 않음
    expect(find.byType(SnackBar), findsNothing);
    // 3초 뒤 저절로 사라짐
    await tester.pump(const Duration(seconds: 4));
    await tester.pumpAndSettle();
    expect(find.text(Brand.myLocation.deniedToast), findsNothing);
    expect(locator.settingsCalls, 1);
  });

  testWidgets('웹처럼 설정을 열 수 없으면 안내 글만 (설정 열기 버튼 없음)', (tester) async {
    final locator = FakeLocator(result: (outcome: LocateOutcome.denied, where: null))..settingsAvailable = false;
    await pumpApp(tester, locator: locator, keepSunSheet: true);
    expect(find.text(Brand.permission.webBody), findsOneWidget);
    expect(find.text(Brand.permission.settings), findsNothing);
  });

  testWidgets('제주 밖: 앱을 열 때는 조용히 섬 전체, 버튼을 누르면 토스트 경고만 (지도 위 글 없음)', (tester) async {
    final locator = FakeLocator(result: (outcome: LocateOutcome.found, where: seoulCityHall));
    await pumpApp(tester, locator: locator);
    expect(find.text(Brand.myLocation.outsideToast), findsNothing);
    expect(find.textContaining('제주 밖'), findsNothing);
    await tester.tap(find.byTooltip(Brand.myLocation.button));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 500));
    expect(find.text(Brand.myLocation.outsideToast), findsOneWidget);
    expect(find.textContaining('지도에 그리지 못했어요'), findsNothing);
    expect(find.byType(MyLocationMarker), findsNothing);
    expect(find.text('지도 위 오름 4곳'), findsOneWidget);
  });

  // 길찾기 출발지: 권한 창은 띄우지 않고(locate 안 부름), 이미 허용한 위치가 제주 안일 때만 안내
  // (앱을 열 때는 서울에서 연 것으로 — 지도가 섬 전체라 애월읍 이름표를 누를 수 있게)
  Future<void> openSaebyeol(WidgetTester tester) async {
    await tester.tap(find.bySemanticsLabel(RegExp('^애월읍 오름')));
    await tester.pumpAndSettle();
    await tester.tap(find.bySemanticsLabel('새별 (쉬움)'));
    await tester.pumpAndSettle();
  }

  // 상세 하나일 때는 출발지 안내 문구를 빼서(웹과 같음), 길찾기 버튼이 여는 주소로 확인합니다
  String directions(WidgetTester tester) => tester.widget<DirectionsButton>(find.byType(DirectionsButton)).uri.toString();

  testWidgets('위치를 이미 허용했으면 길찾기 출발지가 내 위치', (tester) async {
    final locator = FakeLocator(result: inSeoul, granted: jejuCityHall);
    await pumpApp(tester, locator: locator);
    await openSaebyeol(tester);
    // 길찾기는 권한 창을 띄우지 않습니다 (locate 는 앱을 열 때의 한 번뿐)
    expect((locator.grantedCalls, locator.locateCalls), (1, 1));
    expect(directions(tester), contains('/link/from/'));
  });

  testWidgets('허용하지 않았으면 도착지만 (안내 없음)', (tester) async {
    final locator = FakeLocator(result: inSeoul);
    await pumpApp(tester, locator: locator);
    await openSaebyeol(tester);
    expect((locator.grantedCalls, locator.locateCalls), (1, 1));
    expect(find.text('길찾기'), findsOneWidget);
    expect(directions(tester), isNot(contains('/link/from/')));
  });

  testWidgets('허용했어도 제주 밖이면 도착지만', (tester) async {
    await pumpApp(tester, locator: FakeLocator(result: inSeoul, granted: seoulCityHall));
    await openSaebyeol(tester);
    expect(find.text('길찾기'), findsOneWidget);
    expect(directions(tester), isNot(contains('/link/from/')));
  });
}
