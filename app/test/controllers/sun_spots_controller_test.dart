// 일출 · 일몰 명소 카드 상태 (SunSpotsController). 화면 없이, 시계를 정해 두고 시험합니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/sun_spots_controller.dart';
import 'package:jeju_hanbakwi/sun_rules.dart';
import '../support.dart';

/// 한국 시간 hh:mm 을 가리키는 시계 (UTC 로 9시간 빼서 만듭니다)
DateTime Function() seoulAt(int h, int m) => () => DateTime.utc(2026, 12, 2, h, m).subtract(const Duration(hours: 9));

void main() {
  final oreums = [oreumOf(id: 1, name: '새별오름'), oreumOf(id: 2, name: '성산일출봉'), oreumOf(id: 3, name: '거문오름')];

  test('받는 중 → 낮 15:12 에는 해넘이 카드 (흐림이면 다른 오름)', () async {
    final c = SunSpotsController(api: FakeApi(), clock: seoulAt(15, 12));
    expect(c.status, SunSpotsStatus.loading);
    expect(c.card(oreums), isNull);
    await c.load();
    expect(c.status, SunSpotsStatus.ready);
    final card = c.card(oreums)!;
    expect(card.plan.kind, SunEvent.sunset);
    expect(card.plan.minutesLeft, 132);
    expect(card.time, '17:24');
    // 해넘이 무렵 흐림 → 명소 대신 거문오름 + 오름 이야기
    expect([for (final a in card.picks.alternatives) a.oreum.name], ['거문오름']);
    expect(card.picks.tip, isNotEmpty);
    c.dispose();
  });

  test('해 진 뒤에는 내일 해돋이 (맑음 → 명소)', () async {
    final c = SunSpotsController(api: FakeApi(), clock: seoulAt(22, 40));
    await c.load();
    final card = c.card(oreums)!;
    expect((card.plan.kind, card.plan.day, card.time), (SunEvent.sunrise, '내일', '07:22'));
    expect([for (final s in card.picks.spots) s.oreum.name], ['성산일출봉']);
    expect(card.picks.alternatives, isEmpty);
    c.dispose();
  });

  test('날씨 서비스가 멈추면 카드를 감춘다 (화면은 그대로)', () async {
    final c = SunSpotsController(api: FakeApi()..sunFail = true, clock: seoulAt(15, 0));
    await c.load();
    expect(c.status, SunSpotsStatus.hidden);
    expect(c.card(oreums), isNull);
    c.dispose();
  });

  test('시계가 넘어가면 남은 시간이 줄고, 해가 지면 일출로 바뀐다', () async {
    var minute = 20;
    final c = SunSpotsController(api: FakeApi(), clock: () => seoulAt(17, minute)());
    await c.load();
    expect(c.card(oreums)!.plan.minutesLeft, 4);
    var notified = 0;
    c.addListener(() => notified++);
    c.tick(); // 같은 분이면 알리지 않음
    expect(notified, 0);
    minute = 24;
    c.tick();
    expect(notified, 1);
    expect(c.card(oreums)!.plan.kind, SunEvent.sunrise);
    c.dispose();
  });
}
