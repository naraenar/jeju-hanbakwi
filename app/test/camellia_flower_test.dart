import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/widgets/camellia_flower.dart';
import 'package:material_ui/material_ui.dart';

Widget _onMap({bool reduceMotion = false, VoidCallback? onTap}) => MediaQuery(
      data: MediaQueryData(size: const Size(400, 248), disableAnimations: reduceMotion),
      child: MaterialApp(home: Center(child: CamelliaFlower(onTap: onTap ?? () {}))),
    );

/// 바람에 흔들리는 꽃 (기울기를 바꾸는 Transform)
double _angle(WidgetTester tester) {
  final t = tester.widget<Transform>(find.descendant(of: find.byType(CamelliaFlower), matching: find.byType(Transform)).first);
  return t.transform.getRotation().entry(1, 0);
}

void main() {
  testWidgets('바람에 흔들리듯 기울기가 시간에 따라 바뀌고, 누르면 onTap', (tester) async {
    var taps = 0;
    await tester.pumpWidget(_onMap(onTap: () => taps++));
    final first = _angle(tester);
    await tester.pump(const Duration(milliseconds: 1200)); // 오른쪽으로 가장 기운 무렵
    expect(_angle(tester), isNot(closeTo(first, 0.01)));
    expect(tester.getSize(find.byType(CamelliaFlower)), const Size(CamelliaFlower.size, CamelliaFlower.size));
    await tester.tap(find.byType(CamelliaFlower));
    expect(taps, 1);
    await tester.pumpWidget(const SizedBox()); // 반복 시계 정리
  });

  testWidgets('애니메이션 줄이기를 켜면 흔들지 않고 꽃만 둔다', (tester) async {
    await tester.pumpWidget(_onMap(reduceMotion: true));
    await tester.pump(const Duration(seconds: 1));
    expect(find.descendant(of: find.byType(CamelliaFlower), matching: find.byType(CustomPaint)), findsWidgets);
    expect(find.descendant(of: find.byType(CamelliaFlower), matching: find.byType(AnimatedBuilder)), findsNothing);
  });
}
