// 코스 탭 화면 테스트 (가짜 서버).

import 'package:flutter_test/flutter_test.dart';
import 'screen_support.dart';

void main() {
  testWidgets('코스 탭: 단계를 고르고, 오름을 누르면 지도 탭에서 상세가 열린다', (tester) async {
    await pumpApp(tester);
    await tester.tap(find.text('코스'));
    await tester.pumpAndSettle();
    expect(find.text('1단계 · 쉬움 3곳'), findsOneWidget);
    expect(find.text('동쪽 '), findsNothing); // 쪽 이름은 "동쪽 2곳" 처럼 한 줄
    expect(find.text('아끈다랑쉬'), findsOneWidget);
    await tester.tap(find.text('3단계 · 어려움 1곳'));
    await tester.pumpAndSettle();
    expect(find.text('도전해 볼 만해요.'), findsOneWidget);
    await tester.tap(find.text('다랑쉬'));
    await tester.pumpAndSettle();
    // 지도 탭으로 옮겨 상세 시트
    expect(find.text('오늘은 어느 오롬?'), findsOneWidget);
    expect(find.text('길찾기'), findsOneWidget);
    expect(find.text('제주특별자치도 제주시 구좌읍'), findsOneWidget);
  });
}
