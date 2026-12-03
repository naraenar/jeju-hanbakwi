// 지도 위 펠트 비행기: 북쪽 바다에서 제주국제공항으로 날아오는 스톱모션 칸들. (test/plane_flight_test.dart)
// 웹의 web/src/lib/plane-flight.ts 와 같은 숫자입니다. 한쪽을 고치면 다른 쪽도 고치세요.
//
// 스톱모션처럼 보이게 매끄럽게 미끄러지지 않고, 몇 칸의 자세(위치 · 기울기 · 크기)를 띄엄띄엄 찍어
// 한 칸씩 건너뜁니다(frameAt). 칸마다 조금씩 흔들려 손으로 옮겨 찍은 느낌을 냅니다.

import 'dart:math' as math;

import 'jeju_map.dart';

/// 제주국제공항 (제주시 용담동) — 위도, 경도
const List<double> jejuAirport = [33.507, 126.493];

/// 비행기가 처음 나타나는 곳: 지도 위쪽 바깥(북쪽 바다), 공항보다 조금 서쪽
const MapPoint planeStart = MapPoint(360, -60);

/// 비행기를 누르면 권하는 오름: 공항 바로 옆이라 이착륙이 가까이 보입니다 (웹의 PLANE_SPOT_NAME)
const String planeSpotName = '도두봉';

/// 오름 목록에서 비행기 구경 오름 찾기 (자료가 없으면 null — 안내 카드에서 "지도에서 보기" 버튼만 뺍니다)
T? findPlaneSpot<T>(Iterable<T> oreums, String Function(T) nameOf) {
  for (final o in oreums) {
    if (nameOf(o) == planeSpotName) return o;
  }
  return null;
}

/// 비행기가 나타나는 간격: 1분에 한 번 (웹의 PLANE_CYCLE_SECONDS · globals.css 의 .felt-plane 과 같음)
const Duration planeCycle = Duration(seconds: 60);

/// 한 번 날아오는 데 걸리는 시간. 나머지는 숨어서 쉽니다
const Duration planeFlight = Duration(milliseconds: 6400);

/// 한 칸의 자세. at 은 전체 반복 시간 가운데 몇 % 지점인지, rotate 는 도(°)
class PlaneFrame {
  const PlaneFrame({required this.at, required this.x, required this.y, required this.rotate, required this.scale, required this.opacity});
  final double at;
  final double x;
  final double y;
  final double rotate;
  final double scale;
  final double opacity;
}

/// 공항에 가까워지며 작아지기 시작하는 지점 (가는 길의 몇 분의 몇)
const double _shrinkFrom = 0.55;

/// 사라지기 직전 크기
const double _smallest = 0.2;

double _round1(double v) => (v * 10).round() / 10;

/// 비행기 스톱모션 칸들.
/// - 처음 count 칸은 from → to 를 고르게 나눈 자리, 칸마다 위아래로 살짝 흔들리고 좌우로 번갈아 기울어집니다.
/// - 가는 길의 55% 부터는 점점 작아지고, 공항 칸에서 사라집니다(opacity 0).
/// - flightShare(%) 뒤로는 반복 끝까지 보이지 않게 쉽니다.
List<PlaneFrame> planeFrames(MapPoint from, MapPoint to, {int count = 18, double flightShare = 40}) {
  // 그림은 코가 오른쪽(+x)을 보게 그렸으므로, 가는 방향의 각도만큼 돌립니다
  final heading = math.atan2(to.y - from.y, to.x - from.x) * 180 / math.pi;
  final frames = <PlaneFrame>[];
  for (var i = 0; i < count; i++) {
    final t = i / (count - 1);
    final last = i == count - 1;
    // 흔들림은 정해진 무늬(i 로 계산)라 매번 같고 테스트할 수 있습니다. 공항 칸은 흔들지 않습니다
    final wobble = last ? 0 : (i.isEven ? 1 : -1);
    final shrink = t <= _shrinkFrom ? 1.0 : 1 - (t - _shrinkFrom) / (1 - _shrinkFrom) * (1 - _smallest);
    frames.add(PlaneFrame(
      at: _round1(t * flightShare),
      x: _round1(from.x + (to.x - from.x) * t + wobble * 1.5),
      y: _round1(from.y + (to.y - from.y) * t + (i % 3 == 1 ? -2.5 : 0)),
      rotate: _round1(heading + wobble * 4),
      scale: (shrink * 100).round() / 100,
      opacity: last ? 0 : 1,
    ));
  }
  // 다음 반복 전까지 숨어 있기
  final l = frames.last;
  frames.add(PlaneFrame(at: 100, x: l.x, y: l.y, rotate: l.rotate, scale: l.scale, opacity: 0));
  return frames;
}

/// 반복 중 progress(0~1) 지점에 보일 칸의 번호. 칸 사이를 잇지 않고 앞 칸을 그대로 둡니다 (웹의 step-end)
int frameAt(List<PlaneFrame> frames, double progress) {
  final percent = progress * 100;
  var index = 0;
  for (var i = 0; i < frames.length; i++) {
    if (frames[i].at <= percent) index = i;
  }
  return index;
}

/// 지도에 쓰는 비행 칸: 북쪽 바다 → 제주국제공항, 1분에 한 번
List<PlaneFrame> airportFlight() => planeFrames(
      planeStart,
      project(jejuAirport[0], jejuAirport[1]),
      flightShare: planeFlight.inMilliseconds / planeCycle.inMilliseconds * 100,
    );
