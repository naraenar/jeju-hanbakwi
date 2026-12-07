// 오름 챗봇 화면 테스트 (가짜 서버): 버튼 → 대화 시트 → 답 · 오름 버튼 · 링크, 오류 → 다시 보내기.

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:jeju_hanbakwi/storage/chat_store.dart';
import 'package:jeju_hanbakwi/widgets/chat_sheet.dart';

import '../support.dart';
import 'screen_support.dart';

void main() {
  testWidgets('예시 질문을 누르면 답 · 링크가 나오고, 오름 버튼은 시트를 닫고 지도에서 상세', (tester) async {
    final api = await pumpApp(tester);
    await tester.tap(find.byType(ChatButton));
    await tester.pumpAndSettle();
    expect(find.text('오름 추천, 오름 이야기, 실제 후기 링크까지 물어보세요.'), findsOneWidget);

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

  testWidgets('오늘 3번을 다 쓰면 입력칸 대신 키 입력, 키를 넣으면 다시 물을 수 있다', (tester) async {
    // seoulAt 시계는 한국 2026-12-02
    final store = FakeChatStore({ChatStore.usageName: '{"date":"2026-12-02","count":3}'});
    final api = await pumpApp(tester, chatStore: store);
    await tester.tap(find.byType(ChatButton));
    await tester.pumpAndSettle();
    expect(find.text('오늘 질문 3번을 다 썼어요'), findsOneWidget);
    expect(find.text('지금 가볍게 오를 오름 추천해 줘'), findsNothing); // 예시 질문도 숨김

    await tester.enterText(find.byType(TextField), 'ab c');
    await tester.pump();
    await tester.tap(find.text('키 넣기'));
    await tester.pump();
    expect(find.text('키 모양이 맞지 않아요. 빈칸 없이 붙여 넣어 주세요.'), findsOneWidget);

    await tester.enterText(find.byType(TextField), 'my-key');
    await tester.pump();
    await tester.tap(find.text('키 넣기'));
    await tester.pumpAndSettle();
    expect(find.textContaining('내 Gemini 키로 묻는 중'), findsOneWidget);

    await tester.enterText(find.byType(TextField), '새별 어때?');
    await tester.testTextInput.receiveAction(TextInputAction.send);
    await tester.pumpAndSettle();
    expect(api.chatKeys.single, 'my-key');
    expect(find.textContaining('왕복 30분이라', findRichText: true), findsOneWidget);
  });

  testWidgets('남은 횟수를 입력칸 아래에 보여 준다', (tester) async {
    await pumpApp(tester, chatStore: FakeChatStore({ChatStore.usageName: '{"date":"2026-12-02","count":1}'}));
    await tester.tap(find.byType(ChatButton));
    await tester.pumpAndSettle();
    expect(find.text('오늘 남은 질문 2번'), findsOneWidget);
  });
}
