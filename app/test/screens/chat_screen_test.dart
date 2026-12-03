// 오름 챗봇 화면 테스트 (가짜 서버): 버튼 → 대화 시트 → 답 · 오름 버튼 · 링크, 오류 → 다시 보내기.

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:jeju_hanbakwi/widgets/chat_sheet.dart';

import 'screen_support.dart';

void main() {
  testWidgets('예시 질문을 누르면 답 · 링크가 나오고, 오름 버튼은 시트를 닫고 지도에서 상세', (tester) async {
    final api = await pumpApp(tester);
    await tester.tap(find.byType(ChatButton));
    await tester.pumpAndSettle();
    expect(find.text('오름 추천, 오름 이야기, 실제 후기 링크까지 물어보시게.'), findsOneWidget);

    await tester.tap(find.text('지금 가볍게 오를 오름 추천해 줘'));
    await tester.pumpAndSettle();
    expect(api.chatRequests.single.single['text'], '지금 가볍게 오를 오름 추천해 줘');
    expect(find.textContaining('왕복 30분이라', findRichText: true), findsOneWidget);
    expect(find.text('네이버 블로그에서 새별오름 후기 찾기'), findsOneWidget);
    expect(find.text('지금 가볍게 오를 오름 추천해 줘'), findsOneWidget); // 예시 칩은 사라지고 내 말풍선만

    await tester.tap(find.text('새별 지도에서 보기'));
    await tester.pumpAndSettle();
    expect(find.byType(ChatView), findsNothing);
    expect(find.text('길찾기'), findsOneWidget);
  });

  testWidgets('챗봇이 쉬면 안내 + 다시 보내기, 대화는 시트를 닫았다 열어도 이어진다', (tester) async {
    final api = await pumpApp(tester);
    api.chatFail = true;
    await tester.tap(find.byType(ChatButton));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), '다랑쉬 어때?');
    await tester.testTextInput.receiveAction(TextInputAction.send);
    await tester.pumpAndSettle();
    expect(find.text('챗봇이 잠시 쉬고 있어요. 조금 뒤에 다시 물어봐 주세요.'), findsOneWidget);

    api.chatFail = false;
    await tester.tap(find.text('다시 보내기'));
    await tester.pumpAndSettle();
    expect(find.text('다랑쉬 어때?'), findsOneWidget);
    expect(find.textContaining('왕복 30분이라', findRichText: true), findsOneWidget);

    await tester.tap(find.byTooltip('닫기'));
    await tester.pumpAndSettle();
    await tester.tap(find.byType(ChatButton));
    await tester.pumpAndSettle();
    expect(find.text('다랑쉬 어때?'), findsOneWidget);
  });

  testWidgets('오름을 못 받으면 챗봇 버튼을 보이지 않는다', (tester) async {
    await pumpApp(tester, fail: true);
    expect(find.byType(ChatButton), findsNothing);
  });
}
