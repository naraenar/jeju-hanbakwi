import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/widgets/camellia_spot_card.dart';
import 'package:material_ui/material_ui.dart';

/// 휴대폰 지도 크기(343 × 213) 안에 카드를 띄웁니다
Widget _inMap(Widget card) => MaterialApp(
      home: Scaffold(body: Center(child: SizedBox(width: 343, height: 213, child: Center(child: card)))),
    );

void main() {
  testWidgets('사라봉 동백꽃 안내를 보여 주고, 보기 · 닫기를 누를 수 있다', (tester) async {
    var shown = 0;
    var closed = 0;
    await tester.pumpWidget(_inMap(CamelliaSpotCard(onShow: () => shown++, onClose: () => closed++)));
    expect(find.text(Brand.camelliaSpot.title), findsOneWidget);
    expect(find.text(Brand.camelliaSpot.tag), findsOneWidget);
    await tester.tap(find.text(Brand.camelliaSpot.show));
    expect(shown, 1);
    await tester.tap(find.byTooltip(Brand.camelliaSpot.close));
    expect(closed, 1);
    // 휴대폰 지도 안에서 넘침 오류가 없음
    expect(tester.takeException(), isNull);
  });
}
