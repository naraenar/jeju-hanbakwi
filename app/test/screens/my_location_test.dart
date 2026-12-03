// 지도의 "내 위치" 버튼 화면 테스트 (가짜 서버 · 가짜 위치).

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/location/locator.dart';
import 'package:jeju_hanbakwi/widgets/tangerine_friend.dart';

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

  testWidgets('처음에 못 찾았으면 섬 전체로 두고, 내 위치 버튼으로 다시 찾는다', (tester) async {
    final locator = FakeLocator(result: notFound);
    await pumpApp(tester, locator: locator);
    expect(locator.locateCalls, 1);
    expect(find.byType(MyLocationMarker), findsNothing);
    expect(find.text('내 위치를 찾지 못했어요. 잠시 뒤 다시 눌러 주세요.'), findsOneWidget);
    locator.result = (outcome: LocateOutcome.found, where: jejuCityHall);
    await tester.tap(find.text('내 위치'));
    await tester.pumpAndSettle();
    expect(locator.locateCalls, 2);
    expect(find.byType(MyLocationMarker), findsOneWidget);
  });

  testWidgets('제주 밖 · 거절 · 못 찾음은 안내 글만', (tester) async {
    final locator = FakeLocator(result: (outcome: LocateOutcome.found, where: seoulCityHall));
    await pumpApp(tester, locator: locator);
    await tester.tap(find.text('내 위치'));
    await tester.pumpAndSettle();
    expect(find.text('지금은 제주 밖에 있어서 지도에 그리지 못했어요.'), findsOneWidget);
    expect(find.byType(MyLocationMarker), findsNothing);
    expect(find.text('지도 위 오름 4곳'), findsOneWidget);

    locator.result = (outcome: LocateOutcome.denied, where: null);
    await tester.tap(find.text('내 위치'));
    await tester.pumpAndSettle();
    expect(find.text('위치 권한을 허용하면 내 위치가 보여요.'), findsOneWidget);

    locator.result = (outcome: LocateOutcome.unavailable, where: null);
    await tester.tap(find.text('내 위치'));
    await tester.pumpAndSettle();
    expect(find.text('내 위치를 찾지 못했어요. 잠시 뒤 다시 눌러 주세요.'), findsOneWidget);
  });

  // 길찾기 출발지: 권한 창은 띄우지 않고(locate 안 부름), 이미 허용한 위치가 제주 안일 때만 안내
  Future<void> openSaebyeol(WidgetTester tester) async {
    await tester.tap(find.bySemanticsLabel(RegExp('^애월읍 오름')));
    await tester.pumpAndSettle();
    await tester.tap(find.bySemanticsLabel('새별 (쉬움)'));
    await tester.pumpAndSettle();
  }

  const startNote = '출발지: 내 위치 · 위치는 카카오맵으로만 넘어가요';

  testWidgets('위치를 이미 허용했으면 길찾기 출발지가 내 위치', (tester) async {
    final locator = FakeLocator(result: notFound, granted: jejuCityHall);
    await pumpApp(tester, locator: locator);
    await openSaebyeol(tester);
    // 길찾기는 권한 창을 띄우지 않습니다 (locate 는 앱을 열 때의 한 번뿐)
    expect((locator.grantedCalls, locator.locateCalls), (1, 1));
    expect(find.text(startNote), findsOneWidget);
  });

  testWidgets('허용하지 않았으면 도착지만 (안내 없음)', (tester) async {
    final locator = FakeLocator(result: notFound);
    await pumpApp(tester, locator: locator);
    await openSaebyeol(tester);
    expect((locator.grantedCalls, locator.locateCalls), (1, 1));
    expect(find.text('길찾기'), findsOneWidget);
    expect(find.text(startNote), findsNothing);
  });

  testWidgets('허용했어도 제주 밖이면 도착지만', (tester) async {
    await pumpApp(tester, locator: FakeLocator(result: notFound, granted: seoulCityHall));
    await openSaebyeol(tester);
    expect(find.text('길찾기'), findsOneWidget);
    expect(find.text(startNote), findsNothing);
  });
}
