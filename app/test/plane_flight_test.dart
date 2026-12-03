import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/map/jeju_map.dart';
import 'package:jeju_hanbakwi/map/plane_flight.dart';

void main() {
  test('공항은 제주시 북쪽 해안 가까이, 섬 그림 안이나 바로 곁에 있다', () {
    final p = project(jejuAirport[0], jejuAirport[1]);
    expect(p.y, lessThan(200));
    expect(p.x, inInclusiveRange(350, mapWidth / 2));
    // 해안선 그림은 대략이라 공항이 해안 바로 밖일 수 있어 10단위 아래 점으로 확인
    expect(isInsidePolygon(MapPoint(p.x, p.y + 10), projectAll(coastline)), isTrue);
  });

  group('planeFrames', () {
    const to = MapPoint(440, 157);
    final frames = planeFrames(planeStart, to, count: 10, flightShare: 40);

    test('지도 위쪽 바깥에서 시작해 공항 자리에서 끝난다', () {
      expect(frames.first.y, lessThan(0));
      expect(frames[9].x, closeTo(to.x, 0.5));
      expect(frames[9].y, closeTo(to.y, 0.5));
      expect(frames[9].at, 40);
    });

    test('공항에 가까워질수록 작아지다가 사라진다', () {
      expect(frames[4].scale, 1);
      for (var i = 5; i < 10; i++) {
        expect(frames[i].scale, lessThan(frames[i - 1].scale));
      }
      expect(frames[9].scale, closeTo(0.2, 0.001));
      expect(frames.take(9).every((f) => f.opacity == 1), isTrue);
      expect(frames[9].opacity, 0);
    });

    test('칸마다 좌우로 번갈아 기울어진다 (스톱모션 흔들림)', () {
      expect(frames[0].rotate, greaterThan(frames[1].rotate));
      expect(frames[2].rotate, greaterThan(frames[1].rotate));
    });

    test('마지막 칸(100%)까지 숨은 채로 쉰다', () {
      expect(frames, hasLength(11));
      expect(frames.last.at, 100);
      expect(frames.last.opacity, 0);
    });
  });

  test('frameAt: 칸 사이에서는 앞 칸을 그대로 둔다 (step-end)', () {
    final frames = planeFrames(planeStart, const MapPoint(440, 157), count: 5, flightShare: 40); // 칸: 0 · 10 · 20 · 30 · 40 · 100%
    expect(frameAt(frames, 0), 0);
    expect(frameAt(frames, 0.099), 0);
    expect(frameAt(frames, 0.1), 1);
    expect(frameAt(frames, 0.35), 3);
    expect(frameAt(frames, 0.9), 4); // 공항 칸(숨음)에서 쉼
    expect(frameAt(frames, 1), 5);
  });

  test('airportFlight: 남쪽(아래)으로 날아 공항에서 사라진다', () {
    final f = airportFlight();
    final airport = project(jejuAirport[0], jejuAirport[1]);
    final landing = f[f.length - 2];
    expect(landing.x, airport.x);
    expect(landing.y, airport.y);
    expect(landing.opacity, 0);
    expect(landing.rotate, inExclusiveRange(45, 90));
  });

  test('findPlaneSpot: 오름 목록에서 도두봉을 찾고, 없으면 null', () {
    expect(findPlaneSpot(['사라봉', '도두봉'], (n) => n), '도두봉');
    expect(findPlaneSpot(['사라봉'], (n) => n), isNull);
  });

  test('1분 반복 가운데 앞 6.4초(약 10.7%)만 날고 나머지는 쉰다', () {
    final f = airportFlight();
    expect(planeCycle, const Duration(minutes: 1));
    expect(f[f.length - 2].at, closeTo(6.4 / 60 * 100, 0.1));
    expect(f.last.at, 100);
    expect(f.last.opacity, 0);
  });
}
