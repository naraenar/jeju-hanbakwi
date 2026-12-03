// 지도의 "내 위치" 버튼 화면 테스트 (가짜 서버 · 가짜 위치).

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/location/locator.dart';
import 'package:jeju_hanbakwi/widgets/tangerine_friend.dart';

import '../support.dart';
import 'screen_support.dart';

void main() {
  testWidgets('누르기 전에는 위치를 읽지 않고, 누르면 제주시청으로 확대해 감귤 모자 인형', (tester) async {
    final locator = FakeLocator();
    await pumpApp(tester, locator: locator);
    expect(locator.locateCalls, 0);
    expect(find.byType(MyLocationMarker), findsNothing);
    await tester.tap(find.text('내 위치'));
    await tester.pumpAndSettle();
    expect(locator.locateCalls, 1);
    expect(find.byType(MyLocationMarker), findsOneWidget);
    // 섬 전체 → 확대 (이 화면의 …)
    expect(find.textContaining('이 화면의'), findsOneWidget);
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
}
