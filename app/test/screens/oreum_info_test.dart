// 오름 상세가 좁은 폰 · 큰 글자에서도 넘치지 않는지.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/widgets/oreum_detail.dart';
import 'package:jeju_hanbakwi/widgets/summit_button.dart';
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

  testWidgets('완등 버튼 글자는 폭 320 · 글자 1.3배에서도 버튼을 넘치지 않음', (tester) async {
    await pumpApp(tester, width: 320);
    // 큰 글자는 첫 화면의 해돋이 · 해넘이 시트가 닫힌 뒤에 (그 시트의 시각 칩은 따로 남긴 문제)
    tester.platformDispatcher.textScaleFactorTestValue = 1.3;
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);

    showOreumDetail(tester.element(find.byType(Scaffold).first), oreums: [oreumOf()]);
    await tester.pumpAndSettle();

    expect(find.byType(SummitButton), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
