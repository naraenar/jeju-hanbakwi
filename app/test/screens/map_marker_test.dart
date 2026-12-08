// 지도 오름 아이콘이 큰 글자에서도 넘치지 않는지.

import 'package:flutter_test/flutter_test.dart';

import 'screen_support.dart';

void main() {
  for (final scale in [1.3, 1.6]) {
    testWidgets('글자 $scale배: 고른 오름의 이름 말풍선이 떠도 아이콘 칸이 넘치지 않음', (tester) async {
      tester.platformDispatcher.textScaleFactorTestValue = scale;
      addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
      await pumpApp(tester);
      await tester.tap(find.bySemanticsLabel(RegExp('^애월읍 오름')));
      await tester.pumpAndSettle();
      await tester.tap(find.bySemanticsLabel('새별 (쉬움)'));
      await tester.pumpAndSettle();

      expect(find.text('새별'), findsWidgets);
      expect(tester.takeException(), isNull);
    });
  }
}
