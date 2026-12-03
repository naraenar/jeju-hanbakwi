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

/// 명소 · 다른 오름 9곳이 다 있고 해돋이 · 해넘이 하늘을 정한 오름 자료 (카드 세 장이 꽉 차는 가장 긴 모달)
FakeApi fullSunApi(String sky) {
  const names = ['지미봉', '용눈이오름', '새별오름', '수월봉', '송악산', '거문오름', '물영아리', '민오름'];
  return FakeApi(oreums: [
    ...sampleOreums(),
    for (var i = 0; i < names.length; i++) oreumOf(id: 600 + i, name: names[i], difficulty: 'normal', minutes: 40),
  ])
    ..sunDays = [sunDayJson(riseSky: sky, setSky: sky), sunDayJson(date: '2026-12-03', sunrise: '07:22', riseSky: sky, setSky: sky)];
}

/// 모달 안 스크롤이 내려갈 거리 (0 이면 스크롤 없이 한눈에 다 보임)
double _sheetOverflow(WidgetTester tester) => tester
    .state<ScrollableState>(find.descendant(of: find.byType(BottomSheet), matching: find.byType(Scrollable)).first)
    .position
    .maxScrollExtent;

void main() {
  testWidgets('앱을 열면 바텀 모달: 낮에는 해넘이까지 남은 시간, 흐리면 명소 대신 다른 오름과 오름 이야기', (tester) async {
    // 해넘이 17:24, 해넘이 무렵 흐림 (support.dart 의 sunDayJson 기본값)
    await pumpApp(tester, api: sunApi(), clock: seoulAt(15, 12), keepSunSheet: true);
    expect(find.byType(BottomSheet), findsOneWidget);
    expect(find.text('오늘 해넘이 오후 5:24'), findsOneWidget);
    // 휴대폰 높이(400×900)에서 스크롤 없이 다 보이고, 닫기 X 버튼은 없음
    expect(_sheetOverflow(tester), 0);
    expect(find.byIcon(Icons.close), findsNothing);
    expect(find.text('대신 이런 오름은 어떠시오?'), findsOneWidget);
    expect(find.textContaining('2시간 12분', findRichText: true), findsOneWidget);
    expect(find.text('오늘 해넘이는 구름이 해를 가려 보기 어려워요.'), findsOneWidget);
    expect(find.text('해넘이 무렵 흐림 · 9℃'), findsOneWidget);
    expect(find.textContaining('거문오름', findRichText: true), findsWidgets);
    expect(find.text('돌하르방의 오름 이야기'), findsOneWidget);
  });

  testWidgets('끌어내려 닫으면 지도만 남고, 탭을 오가도 다시 뜨지 않는다 (앱을 열 때 한 번)', (tester) async {
    await pumpApp(tester, api: sunApi(), keepSunSheet: true);
    await tester.fling(find.byType(BottomSheet), const Offset(0, 500), 2000);
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsNothing);
    await tester.tap(find.text(Brand.tabs.list));
    await tester.pumpAndSettle();
    await tester.tap(find.text(Brand.tabs.map));
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsNothing);
  });

  testWidgets('모달 바깥(지도)을 눌러도 닫힌다', (tester) async {
    await pumpApp(tester, api: sunApi(), keepSunSheet: true);
    await tester.tapAt(const Offset(4, 4));
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsNothing);
  });

  testWidgets('해 진 뒤에는 내일 해돋이 명소, 명소를 누르면 모달을 닫고 그 오름 상세', (tester) async {
    await pumpApp(tester, api: sunApi(), clock: seoulAt(22, 40), keepSunSheet: true);
    expect(_sheetOverflow(tester), 0);
    expect(find.text('해돋이 보기 좋은 오름'), findsOneWidget);
    expect(find.text('내일 해돋이 오전 7:22'), findsOneWidget);
    await tester.tap(find.descendant(of: find.byType(SunSpotsView), matching: find.text('성산일출봉')));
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
    expect(find.text('해돋이 보기 좋은 오름'), findsOneWidget);
    expect(_sheetOverflow(tester), 0);
    expect(tester.takeException(), isNull);
  });

  // 휴대폰 화면(상태바를 뺀 높이)에서 가장 긴 경우(흐린 날 다른 오름 세 곳 + 오름 이야기)도 스크롤 없이 한눈에
  for (final (w, h) in [(375.0, 812.0), (390.0, 763.0), (360.0, 740.0)]) {
    for (final sky in ['clear', 'cloudy']) {
      for (final (hour, minute) in [(15, 12), (22, 40)]) {
        testWidgets('휴대폰 ${w.round()}×${h.round()} · $sky · $hour:$minute: 모달이 스크롤 없이 다 보임', (tester) async {
          await pumpApp(tester, api: fullSunApi(sky), clock: seoulAt(hour, minute), width: w, keepSunSheet: true);
          tester.view.physicalSize = Size(w, h);
          await tester.pumpAndSettle();
          expect(find.byType(SunSpotsView), findsOneWidget);
          expect(_sheetOverflow(tester), 0);
          expect(tester.takeException(), isNull);
        });
      }
    }
  }
}
