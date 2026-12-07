// 완등 기록 (lib/models/summit.dart): 서버 모양 읽기, 목록에 더하기 · 빼기, 한국 날짜 글자.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/summit.dart';

void main() {
  test('서버 모양을 읽는다', () {
    final s = Summit.fromJson({'oreum_id': 86, 'created_at': '2026-12-04T03:00:00+00:00'});
    expect((s.oreumId, s.createdAt), (86, '2026-12-04T03:00:00+00:00'));
  });

  test('더하면 맨 앞에, 이미 있으면 처음 기록을 지킨다 · 빼기', () {
    const a = Summit(oreumId: 1, createdAt: 'a');
    const b = Summit(oreumId: 2, createdAt: 'b');
    expect(withSummit([a], b).map((s) => s.oreumId), [2, 1]);
    expect(withSummit([a], const Summit(oreumId: 1, createdAt: 'new')).single.createdAt, 'a');
    expect(withoutSummit([a, b], 1).map((s) => s.oreumId), [2]);
  });

  test('날짜는 한국 시각: UTC 12월 4일 15시는 한국 12월 5일, 연도 붙이기 · 해 넘어가기 · 읽지 못하면 빈 글자', () {
    expect(summitDateText('2026-12-04T03:00:00+00:00'), '12월 4일');
    expect(summitDateText('2026-12-04T15:30:00+00:00'), '12월 5일');
    expect(summitDateText('2026-12-31T16:00:00+00:00', withYear: true), '2027년 1월 1일');
    expect(summitDateText('엉터리'), '');
  });
}
