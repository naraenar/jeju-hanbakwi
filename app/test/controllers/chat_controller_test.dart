// 오름 챗봇 대화 상태 (ChatController) — 가짜 서버.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/chat_controller.dart';
import 'package:jeju_hanbakwi/models/chat.dart';

import '../support.dart';

void main() {
  test('보내면 질문 · 답이 쌓이고, 다음 질문에는 지난 대화를 함께 보낸다', () async {
    final api = FakeApi();
    final c = ChatController(api: api);
    final first = c.send('  가볍게 오를 곳  ');
    expect((c.status, c.turns.single.text), (ChatStatus.sending, '가볍게 오를 곳'));
    await first;
    expect(c.status, ChatStatus.idle);
    expect([for (final t in c.turns) t.role], [ChatRole.user, ChatRole.model]);
    expect(c.turns.last.oreums.single.id, 120);

    await c.send('후기도');
    expect(api.chatRequests.last.map((m) => m['role']), ['user', 'model', 'user']);
    await c.send('   ');
    expect(api.chatRequests, hasLength(2)); // 빈 질문은 보내지 않음
  });

  test('실패하면 질문을 빼고 오류, 다시 보내기로 같은 질문을 보낸다', () async {
    final api = FakeApi()..chatFail = true;
    final c = ChatController(api: api);
    await c.send('다랑쉬 어때?');
    expect((c.status, c.errorMessage), (ChatStatus.error, '챗봇이 잠시 쉬고 있어요. 조금 뒤에 다시 물어봐 주세요.'));
    expect(c.turns, isEmpty);

    api.chatFail = false;
    await c.retry();
    expect(c.status, ChatStatus.idle);
    expect(c.turns.first.text, '다랑쉬 어때?');

    c.reset();
    expect(c.turns, isEmpty);
  });
}
