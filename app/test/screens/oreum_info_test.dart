// 오름 상세가 좁은 폰 · 큰 글자에서도 넘치지 않는지.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/widgets/oreum_detail.dart';
import 'package:material_ui/material_ui.dart';

import '../support.dart';
import 'screen_support.dart';

void main() {
  // (화면 폭, 글자 배율): 고치기 전에는 둘 다 휴식년 안내가 오른쪽으로 넘쳤습니다(26px · 60px)
  for (final (width, scale) in [(320.0, 1.0), (360.0, 1.3)]) {
    testWidgets('휴식년 안내는 폭 $width · 글자 $scale배에서 넘치지 않고 줄을 바꿈', (tester) async {
      tester.platformDispatcher.textScaleFactorTestValue = scale;
      addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
      await pumpApp(tester, width: width);

      showOreumDetail(tester.element(find.byType(Scaffold).first), oreums: [oreumOf(restricted: true)]);
      await tester.pumpAndSettle();

      expect(find.text('지금은 휴식년이라 들어갈 수 없어요'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });
  }
}
