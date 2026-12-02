// 추천받기 시트 화면 테스트 (가짜 서버).

import 'package:flutter_test/flutter_test.dart';
import 'screen_support.dart';

void main() {
  testWidgets('추천받기: 네 질문에 답하면 결과, 고르면 추천 이유와 함께 상세', (tester) async {
    await pumpApp(tester);
    await tester.tap(find.text('추천받기'));
    await tester.pumpAndSettle();
    expect(find.text('오늘 컨디션은 어때요?'), findsOneWidget);
    await tester.tap(find.text('가뿐해요'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('자주 걷거나 운동해요'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('2시간도 괜찮아요'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('동쪽'));
    await tester.pumpAndSettle();
    expect(find.text('오늘은 다랑쉬오롬!'), findsOneWidget);
    await tester.tap(find.text('다랑쉬').first);
    await tester.pumpAndSettle();
    expect(find.textContaining('오늘 컨디션도 체력도 좋으셔서'), findsOneWidget);
    expect(find.text('길찾기'), findsOneWidget);
  });

  testWidgets('추천 결과가 없으면 걷는 시간 다시 고르기', (tester) async {
    await pumpApp(tester);
    await tester.tap(find.text('추천받기'));
    await tester.pumpAndSettle();
    for (final answer in ['조금 피곤해요', '거의 안 움직여요', '30분 정도', '서귀포 쪽']) {
      await tester.tap(find.text(answer));
      await tester.pumpAndSettle();
    }
    expect(find.text('조건에 꼭 맞는 오름이 없어요'), findsOneWidget);
    await tester.tap(find.text('걷는 시간 다시 고르기'));
    await tester.pumpAndSettle();
    expect(find.text('얼마나 걸을 수 있어요?'), findsOneWidget);
  });
}
