// 검색 탭 화면 테스트 (가짜 서버).

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'screen_support.dart';

void main() {
  testWidgets('검색 탭: 빈 검색 안내, 결과, 결과 없음과 예시 검색어', (tester) async {
    await pumpApp(tester);
    await tester.tap(find.text('검색').last);
    await tester.pumpAndSettle();

    await tester.tap(find.widgetWithText(FilledButton, '검색'));
    await tester.pumpAndSettle();
    expect(find.text('오름 이름이나 지역을 입력해 주세요.'), findsOneWidget);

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
  });

  testWidgets('검색 결과는 지도 이름표에 고리로 표시된다', (tester) async {
    await pumpApp(tester);
    await tester.tap(find.text('검색').last);
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), '새별');
    await tester.testTextInput.receiveAction(TextInputAction.search);
    await tester.pumpAndSettle();
    await tester.tap(find.text('지도'));
    await tester.pumpAndSettle();
    expect(find.bySemanticsLabel(RegExp('^애월읍 오름 1곳, 검색 결과 1곳')), findsOneWidget);
  });
}
