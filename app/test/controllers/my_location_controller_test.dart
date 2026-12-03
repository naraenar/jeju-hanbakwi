// 내 위치 상태 (MyLocationController). 가짜 위치 기능으로 화면 없이 시험합니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/my_location_controller.dart';
import 'package:jeju_hanbakwi/location/locator.dart';
import 'package:jeju_hanbakwi/map/jeju_map.dart';
import '../support.dart';

void main() {
  test('처음에는 위치를 읽지 않고, 누르면 찾는 중 → 제주 안이면 찾음', () async {
    final locator = FakeLocator();
    final c = MyLocationController(locator: locator);
    expect((c.status, locator.locateCalls), (MyLocationStatus.idle, 0));
    final seen = <MyLocationStatus>[];
    c.addListener(() => seen.add(c.status));
    await c.locate();
    expect(seen, [MyLocationStatus.locating, MyLocationStatus.ok]);
    expect(c.where, jejuCityHall);
    expect(c.found, 1);
  });

  test('제주 밖이면 그리지 않고 안내, 거절 · 못 찾음도 각각', () async {
    final locator = FakeLocator(result: (outcome: LocateOutcome.found, where: seoulCityHall));
    final c = MyLocationController(locator: locator);
    await c.locate();
    expect((c.status, c.where), (MyLocationStatus.outside, null));
    locator.result = (outcome: LocateOutcome.denied, where: null);
    await c.locate();
    expect(c.status, MyLocationStatus.denied);
    locator.result = (outcome: LocateOutcome.unavailable, where: null);
    await c.locate();
    expect(c.status, MyLocationStatus.unavailable);
    expect(c.found, 0);
    // 찾기를 마칠 때마다 번호가 올라 같은 결과가 거듭 나와도 화면이 반응할 수 있음
    expect(c.attempts, 3);
    // 앱을 열 때 저절로 찾은 것과 버튼으로 누른 것을 구분
    expect(c.byUser, isFalse);
    await c.locate(byUser: true);
    expect(c.byUser, isTrue);
  });

  test('못 찾았을 때 대신 맞출 곳(제주대학교 아라캠퍼스)은 제주 지도 안', () {
    expect(isOnMap(fallbackWhere.lat, fallbackWhere.lng), isTrue);
  });
}
