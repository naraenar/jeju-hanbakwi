import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/map/map_view.dart';
import 'package:jeju_hanbakwi/widgets/felt_plane.dart';
import 'package:material_ui/material_ui.dart';

Widget _onMap({bool reduceMotion = false}) => MediaQuery(
      data: MediaQueryData(size: const Size(400, 248), disableAnimations: reduceMotion),
      child: const Directionality(
        textDirection: TextDirection.ltr,
        child: SizedBox(width: 400, height: 248, child: FeltPlane(view: fullView)),
      ),
    );

/// 비행기 그림(CustomPaint)이 있는지. 누르기를 막지 않는 IgnorePointer 안에 있습니다
Finder _plane() => find.descendant(of: find.byType(IgnorePointer), matching: find.byType(CustomPaint));

void main() {
  testWidgets('날아오는 동안 보이고, 공항에 닿으면 사라져 다음 반복까지 쉰다', (tester) async {
    await tester.pumpWidget(_onMap());
    expect(_plane(), findsOneWidget);
    // 1분 반복의 앞 6.4초 동안 날고, 그 뒤로는 숨음
    await tester.pump(const Duration(seconds: 3));
    expect(_plane(), findsOneWidget);
    await tester.pump(const Duration(seconds: 4)); // 7초
    expect(_plane(), findsNothing);
    await tester.pump(const Duration(seconds: 30)); // 37초: 아직 쉬는 중
    expect(_plane(), findsNothing);
    // 1분이 지나 다음 반복에서 다시 나타남
    await tester.pump(const Duration(seconds: 25)); // 62초
    expect(_plane(), findsOneWidget);
    await tester.pumpWidget(const SizedBox()); // 반복 시계 정리
  });

  testWidgets('애니메이션 줄이기를 켜면 그리지 않는다', (tester) async {
    await tester.pumpWidget(_onMap(reduceMotion: true));
    await tester.pump(const Duration(seconds: 2));
    expect(_plane(), findsNothing);
  });
}
