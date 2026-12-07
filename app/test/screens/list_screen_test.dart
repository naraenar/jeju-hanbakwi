// 목록 탭 화면 테스트 (가짜 서버 · 가짜 위치): 가나다순 → 내 위치 찾기 → 가까운 순, 검색으로 좁히기.

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/location/locator.dart';
import 'package:jeju_hanbakwi/models/summit.dart';

import '../support.dart';
import 'screen_support.dart';

/// 목록 줄의 오름 이름들 (위에서부터)
List<String> _rowNames(WidgetTester tester) {
  const names = ['다랑쉬', '아끈다랑쉬', '성산일출봉', '새별', '가메옥'];
  final found = [for (final n in names) if (find.text(n).evaluate().isNotEmpty) n];
  found.sort((a, b) => tester.getTopLeft(find.text(a)).dy.compareTo(tester.getTopLeft(find.text(b)).dy));
  return found;
}

void main() {
  testWidgets('탭바는 지도 · 목록 · 마이 메뉴, 마이 메뉴는 계정 칸 + 자료 안내', (tester) async {
    await pumpApp(tester);
    // "돌하르방에게 묻기"는 지도 탭에서만
    expect(find.text(Brand.chat.open), findsOneWidget);
    await tester.tap(find.text(Brand.tabs.list));
    await tester.pumpAndSettle();
    expect(find.text(Brand.chat.open), findsNothing);
    expect(find.text(Brand.tabs.map), findsOneWidget);
    expect(find.text(Brand.tabs.list), findsOneWidget);
    expect(find.text(Brand.tabs.my), findsOneWidget);
    // 탭바 위쪽에 그림자(위로 번짐)가 있어 지도와 경계가 보임
    final bar = tester.widget<DecoratedBox>(find.byKey(const ValueKey('tab-bar')));
    final shadow = (bar.decoration as BoxDecoration).boxShadow!.single;
    expect(shadow.offset.dy, lessThan(0));
    expect(tester.getRect(find.byKey(const ValueKey('tab-bar'))).top, tester.getRect(find.byType(NavigationBar)).top);
    await tester.tap(find.text(Brand.tabs.my));
    await tester.pumpAndSettle();
    // 테스트는 로그인 설정이 없는 앱이라 설정 안내가 나옵니다
    expect(find.text(Brand.myMenu.notConfigured), findsOneWidget);
    expect(find.text(Brand.chat.open), findsNothing);
    // 자료 출처 안내 (목록 끝 바닥글에서 옮겨 옴)
    expect(find.text(Brand.myMenu.sourceTitle), findsOneWidget);
    expect(find.textContaining('공공데이터포털'), findsOneWidget);
    expect(find.textContaining('OpenStreetMap'), findsOneWidget);
    expect(tester.getRect(find.text(Brand.myMenu.sourceTitle)).top, greaterThan(tester.getRect(find.text(Brand.myMenu.notConfigured)).bottom));
    await tester.tap(find.text(Brand.tabs.map));
    await tester.pumpAndSettle();
    expect(find.text(Brand.chat.open), findsOneWidget);
  });

  testWidgets('목록: 위치를 모르면 가나다순, 내 위치를 찾으면 가까운 순과 거리', (tester) async {
    final locator = FakeLocator(result: notFound);
    await pumpApp(tester, locator: locator);
    await tester.tap(find.text(Brand.tabs.list));
    await tester.pumpAndSettle();
    expect(find.text('오름 5곳'), findsOneWidget);
    // 앱을 열 때 위치를 못 찾았으면 그 까닭과 "내 위치 찾기"
    expect(find.text(Brand.myLocation.unavailable), findsOneWidget);
    // 위치 없는 가메옥은 맨 뒤
    expect(_rowNames(tester), ['다랑쉬', '새별', '성산일출봉', '아끈다랑쉬', '가메옥']);

    // 제주시청에서: 서쪽 새별(약 22km)이 동쪽 다랑쉬(약 27km)보다 가까움
    locator.result = (outcome: LocateOutcome.found, where: jejuCityHall);
    await tester.tap(find.text(Brand.list.locate));
    await tester.pumpAndSettle();
    expect(find.text(Brand.list.near), findsOneWidget);
    expect(_rowNames(tester), ['새별', '다랑쉬', '아끈다랑쉬', '성산일출봉', '가메옥']);
    expect(find.textContaining(RegExp(r'^\d+\.\dkm$')), findsNWidgets(4));
  });

  testWidgets('목록: 권한이 없을 때 내 위치 찾기를 누르면 토스트 경고, 줄에는 가나다순 안내만', (tester) async {
    final locator = FakeLocator(result: (outcome: LocateOutcome.denied, where: null));
    await pumpApp(tester, locator: locator);
    // 앱을 열 때 뜬 권한 안내 창을 닫고, 이어 올라온 해돋이 · 해넘이 모달도 닫은 뒤 목록으로
    await tester.tap(find.text(Brand.permission.close));
    await tester.pumpAndSettle();
    await tester.tapAt(const Offset(4, 4));
    await tester.pumpAndSettle();
    await tester.tap(find.text(Brand.tabs.list));
    await tester.pumpAndSettle();
    expect(find.text(Brand.list.byName), findsOneWidget);
    await tester.tap(find.text(Brand.list.locate));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 500));
    expect(find.text(Brand.myLocation.deniedToast), findsOneWidget);
    expect(find.byType(AlertDialog), findsNothing);
    expect(find.text(Brand.list.byName), findsOneWidget);
    // 토스트가 떠 있어도 탭바는 눌림 (토스트는 누르기를 막지 않음)
    await tester.tap(find.text(Brand.tabs.map));
    await tester.pumpAndSettle();
    expect(find.text('지도 위 오름 4곳'), findsOneWidget);
  });

  testWidgets('목록 끝에는 자료 출처 바닥글이 없음 (검색해도)', (tester) async {
    await pumpApp(tester);
    await tester.tap(find.text(Brand.tabs.list));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), '구좌');
    await tester.testTextInput.receiveAction(TextInputAction.search);
    await tester.pumpAndSettle();
    await tester.drag(find.byType(ListView), const Offset(0, -2000));
    await tester.pumpAndSettle();
    expect(find.textContaining('공공데이터포털'), findsNothing);
    expect(find.textContaining('OpenStreetMap'), findsNothing);
  });

  testWidgets('목록: 검색으로 좁히고, 없으면 예시 검색어, 빈 검색은 전체로', (tester) async {
    await pumpApp(tester);
    await tester.tap(find.text(Brand.tabs.list));
    await tester.pumpAndSettle();

    await tester.enterText(find.byType(TextField), '구좌');
    await tester.testTextInput.receiveAction(TextInputAction.search);
    await tester.pumpAndSettle();
    expect(find.text("'구좌' 오름 3곳"), findsOneWidget);
    expect(find.text('제주시 구좌읍 · 지도 위치 없음'), findsOneWidget);

    await tester.enterText(find.byType(TextField), '한라');
    await tester.testTextInput.receiveAction(TextInputAction.search);
    await tester.pumpAndSettle();
    expect(find.text("'한라'에 맞는 오름이 없어요"), findsOneWidget);
    await tester.tap(find.text('애월'));
    await tester.pumpAndSettle();
    expect(find.text("'애월' 오름 1곳"), findsOneWidget);

    await tester.enterText(find.byType(TextField), '');
    await tester.tap(find.widgetWithText(FilledButton, '검색'));
    await tester.pumpAndSettle();
    expect(find.text('오름 5곳'), findsOneWidget);
  });

  testWidgets('검색 결과는 지도 이름표에 고리로 표시된다', (tester) async {
    await pumpApp(tester);
    await tester.tap(find.text(Brand.tabs.list));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), '새별');
    await tester.testTextInput.receiveAction(TextInputAction.search);
    await tester.pumpAndSettle();
    await tester.tap(find.text(Brand.tabs.map));
    await tester.pumpAndSettle();
    expect(find.bySemanticsLabel(RegExp('^애월읍 오름 1곳, 검색 결과 1곳')), findsOneWidget);
  });

  testWidgets('목록 안의 탭 둘: 로그인 전에는 완등 탭에 로그인 안내', (tester) async {
    await pumpApp(tester);
    await tester.tap(find.text(Brand.tabs.list));
    await tester.pumpAndSettle();
    expect(find.text(Brand.list.tabAll), findsOneWidget);
    expect(find.text('오름 5곳'), findsOneWidget);
    await tester.tap(find.text(Brand.list.tabSummits));
    await tester.pumpAndSettle();
    expect(find.text(Brand.list.summitsLogin), findsOneWidget);
  });

  testWidgets('완등한 오름: 로그인하면 내 것만, 누르면 지도에서 상세', (tester) async {
    final api = FakeApi()..summits = [const Summit(oreumId: 120, createdAt: '2026-12-04T03:00:00+00:00')];
    await pumpApp(tester, api: api, auth: FakeAuthGateway(user: testUser));
    await tester.tap(find.text(Brand.tabs.list));
    await tester.pumpAndSettle();

    await tester.tap(find.text(Brand.list.tabSummits));
    await tester.pumpAndSettle();
    expect(find.text('제주시 애월읍 · 2026년 12월 4일'), findsOneWidget);
    await tester.tap(find.text('새별'));
    await tester.pumpAndSettle();
    // 지도 탭으로 옮겨 상세가 올라옴 (상세의 완등 버튼은 완등한 상태)
    expect(find.text('완등했어요'), findsOneWidget);
  });

  testWidgets('완등이 없으면 비었다는 안내', (tester) async {
    await pumpApp(tester, auth: FakeAuthGateway(user: testUser));
    await tester.tap(find.text(Brand.tabs.list));
    await tester.pumpAndSettle();
    await tester.tap(find.text(Brand.list.tabSummits));
    await tester.pumpAndSettle();
    expect(find.text(Brand.list.summitsEmpty), findsOneWidget);
  });
}
