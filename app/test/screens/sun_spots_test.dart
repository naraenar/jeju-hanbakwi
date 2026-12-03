// 일출 · 일몰 명소 추천 카드 화면 테스트 (가짜 서버 · 정한 시각).

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/widgets/sun_spots_card.dart';
import 'package:material_ui/material_ui.dart';

import '../support.dart';
import 'screen_support.dart';

/// 명소 · 다른 오름 이름이 든 오름 자료
FakeApi sunApi() => FakeApi(oreums: [
      ...sampleOreums(),
      oreumOf(id: 501, name: '새별오름', difficulty: 'easy', minutes: 30),
      oreumOf(id: 502, name: '거문오름', region: '제주시 조천읍', difficulty: 'normal', minutes: 60, lat: 33.45, lng: 126.71),
    ]);

/// 바텀 모달 안에서 내려 보기 (지도 · 목록이 아니라 모달의 목록을)
Finder get _sheetList => find.descendant(of: find.byType(BottomSheet), matching: find.byType(Scrollable)).first;

void main() {
  testWidgets('앱을 열면 바텀 모달: 낮에는 해넘이까지 남은 시간, 흐리면 명소 대신 다른 오름과 오름 이야기', (tester) async {
    // 해넘이 17:24, 해넘이 무렵 흐림 (support.dart 의 sunDayJson 기본값)
    await pumpApp(tester, api: sunApi(), clock: seoulAt(15, 12), keepSunSheet: true);
    expect(find.byType(BottomSheet), findsOneWidget);
    expect(find.text('오늘 해넘이 오후 5:24'), findsOneWidget);
    await tester.scrollUntilVisible(find.text('대신 이런 오름은 어떠시오?'), 200, scrollable: _sheetList);
    expect(find.textContaining('2시간 12분', findRichText: true), findsOneWidget);
    expect(find.text('오늘 해넘이는 구름이 해를 가려 보기 어려워요.'), findsOneWidget);
    expect(find.text('해넘이 무렵 흐림 · 9℃'), findsOneWidget);
    expect(find.textContaining('거문오름', findRichText: true), findsWidgets);
    expect(find.text('돌하르방의 오름 이야기'), findsOneWidget);
  });

  testWidgets('닫으면 지도만 남고, 탭을 오가도 다시 뜨지 않는다 (앱을 열 때 한 번)', (tester) async {
    await pumpApp(tester, api: sunApi(), keepSunSheet: true);
    await tester.tap(find.byTooltip(Brand.sunSheet.close));
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsNothing);
    await tester.tap(find.text(Brand.tabs.list));
    await tester.pumpAndSettle();
    await tester.tap(find.text(Brand.tabs.map));
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsNothing);
  });

  testWidgets('해 진 뒤에는 내일 해돋이 명소, 명소를 누르면 모달을 닫고 그 오름 상세', (tester) async {
    await pumpApp(tester, api: sunApi(), clock: seoulAt(22, 40), keepSunSheet: true);
    await tester.scrollUntilVisible(find.text('해돋이 보기 좋은 오름'), 200, scrollable: _sheetList);
    expect(find.text('내일 해돋이 오전 7:22'), findsOneWidget);
    final spot = find.descendant(of: find.byType(SunSpotsView), matching: find.text('성산일출봉'));
    await tester.scrollUntilVisible(spot, 200, scrollable: _sheetList);
    await tester.tap(spot);
    await tester.pumpAndSettle();
    expect(find.byType(SunSpotsView), findsNothing);
    expect(find.text('길찾기'), findsOneWidget);
  });

  testWidgets('날씨 서비스가 멈추면 모달을 띄우지 않고 지도는 그대로', (tester) async {
    await pumpApp(tester, api: sunApi()..sunFail = true, keepSunSheet: true);
    expect(find.byType(BottomSheet), findsNothing);
    expect(find.text('지도 위 오름 6곳'), findsOneWidget);
  });

  testWidgets('넓은 화면(900px)에서는 명소 세 칸, 넘침 없음', (tester) async {
    await pumpApp(tester, api: sunApi(), clock: seoulAt(22, 40), width: 900, keepSunSheet: true);
    await tester.scrollUntilVisible(find.text('해돋이 보기 좋은 오름'), 200, scrollable: _sheetList);
    expect(tester.takeException(), isNull);
  });
}
