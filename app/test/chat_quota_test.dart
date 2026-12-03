// 챗봇 질문 하루 3번 · 본인 키 다듬기 (웹 chat-quota.test.ts 와 같음)

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/chat_quota.dart';

void main() {
  test('한국 날짜: UTC 15시부터는 한국의 다음 날', () {
    expect(koreaDate(DateTime.utc(2026, 12, 3, 14, 59)), '2026-12-03');
    expect(koreaDate(DateTime.utc(2026, 12, 3, 15, 0)), '2026-12-04');
  });

  test('처음이면 3번, 쓸 때마다 하나씩 줄고 0 아래로는 안 간다', () {
    ChatUsage? usage;
    expect(remainingToday(usage, '2026-12-03'), freePerDay);
    for (var i = 0; i < 4; i++) {
      usage = addUse(usage, '2026-12-03');
    }
    expect(usage, (date: '2026-12-03', count: 4));
    expect(remainingToday(usage, '2026-12-03'), 0);
  });

  test('날이 바뀌면 다시 3번, 그날 첫 사용은 1부터', () {
    const yesterday = (date: '2026-12-02', count: 3);
    expect(remainingToday(yesterday, '2026-12-03'), 3);
    expect(addUse(yesterday, '2026-12-03'), (date: '2026-12-03', count: 1));
  });

  test('저장된 글: 모양이 맞으면 읽고, 망가졌으면 null', () {
    expect(parseUsage(usageToJson((date: '2026-12-03', count: 2))), (date: '2026-12-03', count: 2));
    expect(parseUsage(null), isNull);
    expect(parseUsage('{망가짐'), isNull);
    expect(parseUsage('{"date":3}'), isNull);
  });

  test('키 다듬기: 앞뒤 빈칸은 지우고, 빈 값 · 중간 빈칸 · 100자 넘으면 null', () {
    expect(cleanKey('  abc123  '), 'abc123');
    expect(cleanKey('   '), isNull);
    expect(cleanKey('ab c'), isNull);
    expect(cleanKey('k' * 101), isNull);
  });
}
