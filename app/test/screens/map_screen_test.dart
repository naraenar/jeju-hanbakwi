// 지도 탭 · 상세 시트 화면 테스트 (가짜 서버).

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/widgets/felt_paint.dart';
import 'package:material_ui/material_ui.dart';

import '../support.dart';
import 'screen_support.dart';

void main() {
  testWidgets('첫 화면: 화면 가득 지도(머리글 없음), 지도 위 오름 수, 시·읍·면 이름표', (tester) async {
    await pumpApp(tester);
    // 지도 탭은 머리글을 감추고 지도가 탭바 위 화면을 다 채웁니다 (가로 400, 탭바 위까지)
    expect(find.byType(AppBar), findsNothing);
    final map = tester.getRect(find.bySemanticsLabel('제주 오름 지도. 두 손가락으로 벌려 확대하고 끌어서 옮겨요.'));
    expect(map.top, 0);
    expect(map.width, 400);
    expect(map.height, greaterThan(700));
    // 위치가 있는 4곳만 지도에 (가메옥은 위치 없음)
    expect(find.text('지도 위 오름 4곳'), findsOneWidget);
    expect(find.bySemanticsLabel(RegExp('^구좌읍 오름 2곳')), findsOneWidget);
    expect(find.bySemanticsLabel(RegExp('^애월읍 오름 1곳')), findsOneWidget);
  });

  testWidgets('서버가 꺼져 있으면 안내와 다시 시도, 다시 시도하면 지도가 나온다', (tester) async {
    final api = await pumpApp(tester, fail: true);
    expect(find.text('잠시 오름을 불러오지 못했어요'), findsOneWidget);
    expect(find.textContaining('서버에 연결하지 못했어요'), findsOneWidget);
    api.fail = false;
    await tester.tap(find.text('다시 시도'));
    await tester.pumpAndSettle();
    expect(find.text('지도 위 오름 4곳'), findsOneWidget);
  });

  testWidgets('필터: 어려움을 끄면 오름 수가 줄고, 모두 끄면 안내', (tester) async {
    await pumpApp(tester);
    await tester.tap(find.text('어려움'));
    await tester.pumpAndSettle();
    expect(find.text('지도 위 쉬움·보통 오름 3곳'), findsOneWidget);
    await tester.tap(find.text('쉬움'));
    await tester.tap(find.text('보통'));
    await tester.pumpAndSettle();
    expect(find.text('보고 싶은 난이도를 골라 주세요'), findsOneWidget);
  });

  testWidgets('이름표를 누르면 확대되고, 오름 아이콘을 누르면 상세가 올라온다', (tester) async {
    await pumpApp(tester);
    await tester.tap(find.bySemanticsLabel(RegExp('^애월읍 오름')));
    await tester.pumpAndSettle();
    expect(find.text('이 화면의 오름 1곳'), findsOneWidget);
    await tester.tap(find.bySemanticsLabel('새별 (쉬움)'));
    await tester.pumpAndSettle();
    expect(find.text('길찾기'), findsOneWidget);
    expect(find.text('거리·시간은 높이와 넓이로 어림한 값이에요.'), findsOneWidget);
    expect(find.text('화장실 있음'), findsOneWidget);
    expect(find.text('주차장 정보 없음'), findsOneWidget);
  });

  testWidgets('지도 확대 · 섬 전체 보기 버튼', (tester) async {
    await pumpApp(tester);
    expect(find.byTooltip('섬 전체 보기'), findsNothing);
    await tester.tap(find.byTooltip('지도 확대'));
    await tester.pumpAndSettle();
    expect(find.textContaining('이 화면의'), findsOneWidget);
    // 확대하면 위에서부터 섬 전체 보기 → + → − (웹과 같은 순서)
    final whole = tester.getCenter(find.byTooltip('섬 전체 보기')).dy;
    final plus = tester.getCenter(find.byTooltip('지도 확대')).dy;
    final minus = tester.getCenter(find.byTooltip('지도 축소')).dy;
    expect(whole < plus && plus < minus, isTrue);
    await tester.tap(find.byTooltip('섬 전체 보기'));
    await tester.pumpAndSettle();
    expect(find.text('지도 위 오름 4곳'), findsOneWidget);
  });

  testWidgets('지도 자료 출처는 지도 오른쪽 아래 구석에 작게, 테두리 점선 · 추천받기는 없음', (tester) async {
    await pumpApp(tester);
    final credit = find.text('© OpenStreetMap contributors');
    expect(credit, findsOneWidget);
    final map = tester.getRect(find.bySemanticsLabel('제주 오름 지도. 두 손가락으로 벌려 확대하고 끌어서 옮겨요.'));
    final rect = tester.getRect(credit);
    expect(map.right - rect.right, lessThan(12));
    expect(map.bottom - rect.bottom, lessThan(6));
    // "돌하르방에게 묻기" 버튼과 겹치지 않음
    expect(tester.getRect(find.byType(FloatingActionButton)).overlaps(rect), isFalse);
    expect(find.byType(StitchBorder), findsNothing);
    expect(find.text('추천받기'), findsNothing);
  });

  Future<void> openSaebyeol(WidgetTester tester) async {
    await tester.tap(find.bySemanticsLabel(RegExp('^애월읍 오름')));
    await tester.pumpAndSettle();
    await tester.tap(find.bySemanticsLabel('새별 (쉬움)'));
    await tester.pumpAndSettle();
  }

  testWidgets('상세의 완등 버튼: 로그인 전에는 로그인 안내', (tester) async {
    await pumpApp(tester);
    await openSaebyeol(tester);
    expect(find.text('로그인하고 완등 표시하기'), findsOneWidget);
  });

  testWidgets('상세의 완등 버튼: 로그인하면 누르고 · 묻고 취소', (tester) async {
    final api = FakeApi();
    await pumpApp(tester, api: api, auth: FakeAuthGateway(user: testUser));
    await openSaebyeol(tester);
    await tester.ensureVisible(find.text('완등 표시하기'));
    await tester.tap(find.text('완등 표시하기'));
    await tester.pumpAndSettle();
    expect(find.text('완등했어요'), findsOneWidget);
    expect(find.text('2026년 12월 4일 완등'), findsOneWidget);

    await tester.tap(find.text('완등했어요'));
    await tester.pumpAndSettle();
    expect(find.text('완등을 취소할까요?'), findsOneWidget);
    await tester.tap(find.text('완등 취소'));
    await tester.pumpAndSettle();
    expect(find.text('완등 표시하기'), findsOneWidget);
    expect(api.summitCalls, ['GET test-token', 'PUT 120', 'DELETE 120']);
  });
}
