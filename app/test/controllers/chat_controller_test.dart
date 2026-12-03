// 오름 챗봇 대화 상태 (ChatController) — 가짜 서버.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/chat_controller.dart';
import 'package:jeju_hanbakwi/models/chat.dart';
import 'package:jeju_hanbakwi/storage/chat_store.dart';

import '../support.dart';

void main() {
  test('보내면 질문 · 답이 쌓이고, 다음 질문에는 지난 대화를 함께 보낸다', () async {
    final api = FakeApi();
    final c = ChatController(api: api, store: FakeChatStore());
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
    final c = ChatController(api: api, store: FakeChatStore());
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

  /// 한국 시각 2026-12-03 12:00 을 가리키는 시계
  DateTime noon() => DateTime.utc(2026, 12, 3, 3);

  test('서버 키로는 하루 3번: 답을 받을 때만 세고, 다 쓰면 키를 받기 전에는 보내지 않는다', () async {
    final api = FakeApi();
    final store = FakeChatStore();
    final c = ChatController(api: api, store: store, clock: noon);
    await c.load();
    expect((c.remaining, c.needsKey), (3, false));

    api.chatFail = true;
    await c.send('실패');
    expect(c.remaining, 3); // 오류는 세지 않음
    api.chatFail = false;
    for (final q in ['하나', '둘', '셋']) {
      await c.send(q);
    }
    expect((c.remaining, c.needsKey), (0, true));
    expect(store.values[ChatStore.usageName], '{"date":"2026-12-03","count":3}');

    await c.send('넷');
    expect(api.chatRequests, hasLength(4)); // 키 없이는 더 보내지 않음
  });

  test('본인 키: 모양을 확인해 저장하고, 머리글로 보내며 횟수는 세지 않는다', () async {
    final api = FakeApi();
    final store = FakeChatStore({ChatStore.usageName: '{"date":"2026-12-03","count":3}'});
    final c = ChatController(api: api, store: store, clock: noon);
    await c.load();
    expect(c.needsKey, isTrue);

    expect(c.saveKey('ab c'), isFalse);
    expect(c.saveKey('  my-key  '), isTrue);
    expect((c.hasKey, c.needsKey, store.values[ChatStore.keyName]), (true, false, 'my-key'));

    await c.send('새별 어때?');
    expect(api.chatKeys.single, 'my-key');
    expect(store.values[ChatStore.usageName], '{"date":"2026-12-03","count":3}');

    c.forgetKey();
    expect((c.hasKey, c.needsKey), (false, true));
    expect(store.values.containsKey(ChatStore.keyName), isFalse);
  });

  test('거절된 키는 지우고 오류를 보여 준다, 날이 바뀌면 다시 3번', () async {
    final api = FakeApi();
    final store = FakeChatStore({ChatStore.usageName: '{"date":"2026-12-02","count":3}', ChatStore.keyName: 'wrong'});
    final c = ChatController(api: api, store: store, clock: noon);
    await c.load();
    expect((c.remaining, c.hasKey), (3, true)); // 어제 기록이라 오늘은 다시 3번

    await c.send('안녕');
    expect(c.status, ChatStatus.error);
    expect(c.errorMessage, '입력한 Gemini API 키를 쓸 수 없어요. 키를 다시 확인해 주세요.');
    expect(c.hasKey, isFalse);
    expect(store.values.containsKey(ChatStore.keyName), isFalse);
  });
}
