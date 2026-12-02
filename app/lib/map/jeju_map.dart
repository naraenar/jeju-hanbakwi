// 제주 지도 일러스트의 좌표 계산. 위도·경도 → 지도 그림 좌표. (test/map_test.dart)
// 웹의 web/src/lib/jeju-map.ts 와 같은 숫자입니다. 한쪽을 고치면 다른 쪽도 고치세요.
//
// 지도 그림은 가로 1000 × 세로 620 단위입니다. 화면 크기와 상관없이 이 단위로 그리고,
// 화면에 그릴 때 지금 보이는 창(map_view.dart)에 맞춰 늘리거나 줄입니다.

import 'dart:math' as math;

const double mapWidth = 1000;
const double mapHeight = 620;

// 지도가 보여 주는 범위. 가로·세로 비율은 제주 위도(약 33.4°)에서 실제 거리 비율에 맞췄습니다.
const double _lngMin = 126.12;
const double _latMax = 33.6;
const double _left = 50;
const double _top = 40;
const double _pxPerLng = 900 / 0.86; // 경도 0.86° 를 900단위에
final double _pxPerLat = _pxPerLng / math.cos(33.4 * math.pi / 180); // 위도 1°는 경도 1°보다 김

/// 지도 그림 위의 점 (지도 단위)
class MapPoint {
  const MapPoint(this.x, this.y);
  final double x;
  final double y;

  @override
  bool operator ==(Object other) => other is MapPoint && other.x == x && other.y == y;

  @override
  int get hashCode => Object.hash(x, y);

  @override
  String toString() => 'MapPoint($x, $y)';
}

double _round1(double v) => (v * 10).round() / 10;

/// 위도·경도 → 지도 좌표
MapPoint project(double lat, double lng) =>
    MapPoint(_round1(_left + (lng - _lngMin) * _pxPerLng), _round1(_top + (_latMax - lat) * _pxPerLat));

/// 제주 해안선을 대충 따라 찍은 점들 (위도, 경도). 서쪽 수월봉에서 시작해 시계 방향.
/// 동화책 그림이라 정확한 지도는 아니고, 섬 모양이 제주처럼 보일 정도입니다.
const List<List<double>> coastline = [
  [33.295, 126.16], [33.34, 126.172], [33.395, 126.235], [33.425, 126.268],
  [33.465, 126.32], [33.49, 126.4], [33.512, 126.48], [33.518, 126.53],
  [33.54, 126.64], [33.558, 126.745], [33.545, 126.83], [33.52, 126.9],
  [33.472, 126.935], [33.458, 126.948], [33.43, 126.925], [33.385, 126.88],
  [33.322, 126.84], [33.282, 126.74], [33.25, 126.64], [33.238, 126.56],
  [33.232, 126.47], [33.238, 126.41], [33.228, 126.33], [33.2, 126.29],
  [33.215, 126.25], [33.25, 126.19],
];

/// 우도 해안선 (위도, 경도). 성산 앞바다의 작은 섬으로, 망동산 같은 우도 오름이 바다 위에 떠 보이지 않게 그립니다.
const List<List<double>> udoCoastline = [
  [33.524, 126.952], [33.521, 126.963], [33.512, 126.97], [33.5, 126.972], [33.49, 126.967],
  [33.487, 126.958], [33.49, 126.947], [33.499, 126.94], [33.51, 126.939], [33.519, 126.944],
];

/// 한라산 꼭대기
const List<double> hallasan = [33.3617, 126.5292];

/// (위도, 경도) 목록 → 지도 좌표 목록
List<MapPoint> projectAll(List<List<double>> latLngs) => [for (final p in latLngs) project(p[0], p[1])];

/// 점이 다각형 안에 있는지 (오름이 섬 그림 위에 놓이는지 확인할 때)
bool isInsidePolygon(MapPoint point, List<MapPoint> polygon) {
  var inside = false;
  for (var i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    final a = polygon[i];
    final b = polygon[j];
    if ((a.y > point.y) != (b.y > point.y) && point.x < (b.x - a.x) * (point.y - a.y) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

/// 닫힌 도형의 테두리를 어디서나 같은 거리(distance)만큼 안쪽으로 들인 점들 (바느질 선).
/// 각 꼭짓점을 양옆 변의 안쪽 방향(법선)의 가운데로 옮기고, 뾰족한 곳에서 너무 멀리 가지 않게 제한합니다.
List<MapPoint> inset(List<MapPoint> points, double distance) {
  final n = points.length;
  if (n < 3) return points;
  // 화면 좌표(y 가 아래로)에서 넓이의 부호로 도는 방향을 알아내, 법선이 늘 안쪽을 향하게 합니다
  var area = 0.0;
  for (var i = 0; i < n; i++) {
    final a = points[i];
    final b = points[(i + 1) % n];
    area += a.x * b.y - b.x * a.y;
  }
  final side = area > 0 ? 1 : -1;
  MapPoint normal(MapPoint a, MapPoint b) {
    final dx = b.x - a.x;
    final dy = b.y - a.y;
    final len = math.sqrt(dx * dx + dy * dy);
    final l = len == 0 ? 1 : len;
    return MapPoint(-dy / l * side, dx / l * side);
  }

  return [
    for (var i = 0; i < n; i++)
      () {
        final p = points[i];
        final n1 = normal(points[(i - 1 + n) % n], p);
        final n2 = normal(p, points[(i + 1) % n]);
        final bx = n1.x + n2.x;
        final by = n1.y + n2.y;
        final blen = math.sqrt(bx * bx + by * by);
        final len = blen == 0 ? 1 : blen;
        // 두 변 모두에서 distance 만큼 떨어지려면 꺾인 정도만큼 더 가야 합니다 (최대 2배)
        final cos = math.max(0.5, (bx * n1.x + by * n1.y) / len);
        final k = distance / cos / len;
        return MapPoint(p.x + bx * k, p.y + by * k);
      }(),
  ];
}

/// 점들을 가운데 쪽으로 줄이기 (중산간 땅을 그릴 때)
List<MapPoint> shrink(List<MapPoint> points, MapPoint center, double ratio) => [
      for (final p in points) MapPoint(center.x + (p.x - center.x) * ratio, center.y + (p.y - center.y) * ratio),
    ];

/// 이 위치가 지도 그림 안에 들어오는지
bool isOnMap(double lat, double lng) {
  final p = project(lat, lng);
  return p.x >= 0 && p.x <= mapWidth && p.y >= 0 && p.y <= mapHeight;
}
