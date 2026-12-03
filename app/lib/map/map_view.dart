// 지도 확대·이동 계산 (순수 함수, test/map_test.dart). 웹의 web/src/lib/map-view.ts 와 같습니다.
//
// "지금 보이는 창"을 지도 좌표(1000 × 620 단위)로 들고 있습니다: 왼쪽 위 (x, y) 와 배율 scale, 화면 상자의 가로:세로 aspect.
// 배율이 2면 지도의 절반 너비(500)가 화면 가로를 채웁니다. 창의 세로는 화면 상자 모양(aspect)을 따릅니다.
// - 상자가 지도 그림과 같은 모양(1000:620, 웹 · 예전 앱)이면 배율 2 에서 500 × 310.
// - 앱의 화면 가득 지도(세로로 긴 휴대폰)는 창도 세로로 길어, 섬 전체일 때 위아래로 바다가 남습니다.
//   지도보다 큰 쪽은 섬을 가운데에 두고 그쪽으로는 옮기지 않습니다(clampView).

import 'dart:math' as math;

import 'jeju_map.dart';

/// 지도 그림의 가로:세로 (1000:620). 화면 상자가 이 모양이면 예전(웹)과 똑같이 움직입니다
const double mapAspect = mapWidth / mapHeight;

class MapView {
  const MapView({required this.x, required this.y, required this.scale, this.aspect = mapAspect});
  final double x;
  final double y;
  final double scale;

  /// 화면 상자의 가로 ÷ 세로
  final double aspect;

  @override
  bool operator ==(Object other) =>
      other is MapView && other.x == x && other.y == y && other.scale == scale && other.aspect == aspect;

  @override
  int get hashCode => Object.hash(x, y, scale, aspect);

  @override
  String toString() => 'MapView(x: $x, y: $y, scale: $scale, aspect: $aspect)';
}

const double minScale = 1;

/// 휴대폰 폭(약 360px)에서도 1km 떨어진 오름(다랑쉬·아끈다랑쉬)이 따로 보이는 배율
const double maxScale = 12;

/// 처음 모습: 섬 전체
const MapView fullView = MapView(x: 0, y: 0, scale: 1);

/// + / − 버튼 한 번에 키우는 비율
const double zoomStep = 1.6;

/// 아이콘(약 34px)이 겹치지 않을 화면 거리(px). 이보다 가까운 오름은 "+2" 처럼 묶습니다
const double clusterPx = 36;

/// 이 배율보다 작으면(섬 전체에 가까우면) 오름을 시·읍·면으로 묶어 이름과 함께 보여 줍니다
const double regionModeMaxScale = 1.5;

/// 시·읍·면 묶음을 눌렀을 때 오름이 하나뿐이거나, 목록에서 고른 오름으로 갈 때의 배율
const double focusScale = 4;

double _clamp(double v, double min, double max) => math.min(max, math.max(min, v));

/// 지금 창의 너비·높이 (지도 단위). 너비는 배율로, 높이는 화면 상자 모양(aspect)으로 정합니다
({double w, double h}) viewSize(double scale, [double aspect = mapAspect]) =>
    // 지도 모양 그대로면 mapHeight / scale 을 그대로 (나눗셈을 한 번 더 해 생기는 아주 작은 오차를 피해서)
    (w: mapWidth / scale, h: aspect == mapAspect ? mapHeight / scale : mapWidth / scale / aspect);

/// 한쪽 축을 맞춥니다: 창이 지도보다 작으면 지도 밖으로 나가지 않게, 크면 섬을 가운데에
double _fitAxis(double at, double window, double map) => window >= map ? (map - window) / 2 : _clamp(at, 0, map - window);

/// 배율을 1~12 로, 창을 지도 밖으로 나가지 않게 맞춥니다 (창이 지도보다 큰 쪽은 가운데로)
MapView clampView(MapView view) {
  final scale = _clamp(view.scale, minScale, maxScale);
  final size = viewSize(scale, view.aspect);
  return MapView(
    scale: scale,
    x: _fitAxis(view.x, size.w, mapWidth),
    y: _fitAxis(view.y, size.h, mapHeight),
    aspect: view.aspect,
  );
}

/// 화면 상자 모양이 바뀌었을 때: 창의 가운데와 배율은 그대로 두고 모양만 바꿉니다
MapView withAspect(MapView view, double aspect) {
  if (aspect == view.aspect || !aspect.isFinite || aspect <= 0) return view;
  final before = viewSize(view.scale, view.aspect);
  final after = viewSize(view.scale, aspect);
  return clampView(MapView(
    scale: view.scale,
    x: view.x + (before.w - after.w) / 2,
    y: view.y + (before.h - after.h) / 2,
    aspect: aspect,
  ));
}

/// focus(지도 좌표)가 화면에서 제자리에 있도록 factor 배 확대(1보다 작으면 축소)
MapView zoomAt(MapView view, double factor, MapPoint focus) {
  final scale = _clamp(view.scale * factor, minScale, maxScale);
  final before = viewSize(view.scale, view.aspect);
  final after = viewSize(scale, view.aspect);
  // focus 가 창의 몇 % 자리에 있었는지 그대로 지킵니다
  final fx = (focus.x - view.x) / before.w;
  final fy = (focus.y - view.y) / before.h;
  return clampView(MapView(scale: scale, x: focus.x - fx * after.w, y: focus.y - fy * after.h, aspect: view.aspect));
}

/// 창의 가운데를 기준으로 확대·축소 (+ / − 버튼)
MapView zoomCenter(MapView view, double factor) {
  final size = viewSize(view.scale, view.aspect);
  return zoomAt(view, factor, MapPoint(view.x + size.w / 2, view.y + size.h / 2));
}

/// 창을 지도 단위로 (dx, dy) 만큼 옮깁니다
MapView panBy(MapView view, double dx, double dy) =>
    clampView(MapView(scale: view.scale, x: view.x + dx, y: view.y + dy, aspect: view.aspect));

/// 배율은 그대로 두고 point 가 가운데 오게 (목록에서 고른 오름이 창 밖에 있을 때)
MapView centerOn(MapView view, MapPoint point) {
  final size = viewSize(view.scale, view.aspect);
  return clampView(MapView(scale: view.scale, x: point.x - size.w / 2, y: point.y - size.h / 2, aspect: view.aspect));
}

/// 화면 상자 안의 자리(0~1 비율) → 지도 좌표 (손가락 자리를 지도 위 점으로)
MapPoint fractionToMap(MapView view, double fx, double fy) {
  final size = viewSize(view.scale, view.aspect);
  return MapPoint(view.x + fx * size.w, view.y + fy * size.h);
}

/// 지도 좌표 → 지도 상자 안의 비율(0~1). 아이콘을 올릴 자리
({double left, double top}) toViewFraction(MapView view, MapPoint point) {
  final size = viewSize(view.scale, view.aspect);
  return (left: (point.x - view.x) / size.w, top: (point.y - view.y) / size.h);
}

/// 점들이 모두 들어오는 창 (시·읍·면 묶음을 누르면 그 지역으로). 가장자리에 padding 비율만큼 여유를 둡니다
MapView fitView(List<MapPoint> points, {double padding = 0.15, double aspect = mapAspect}) {
  if (points.isEmpty) return clampView(MapView(x: 0, y: 0, scale: 1, aspect: aspect));
  final xs = points.map((p) => p.x);
  final ys = points.map((p) => p.y);
  final minX = xs.reduce(math.min), maxX = xs.reduce(math.max);
  final minY = ys.reduce(math.min), maxY = ys.reduce(math.max);
  final w = (maxX - minX) * (1 + 2 * padding);
  final h = (maxY - minY) * (1 + 2 * padding);
  // 점이 하나이거나 아주 좁게 모여 있으면 focusScale 로
  final scale = (w < 1 && h < 1)
      ? focusScale
      : [
          mapWidth / math.max(w, 1),
          // 창 높이(mapWidth / scale / aspect)가 h 이상이 되는 배율. 지도 모양이면 mapHeight / h 그대로
          aspect == mapAspect ? mapHeight / math.max(h, 1) : mapWidth / (math.max(h, 1) * aspect),
          focusScale * 2,
        ].reduce(math.min);
  return centerOn(clampView(MapView(x: 0, y: 0, scale: scale, aspect: aspect)), MapPoint((minX + maxX) / 2, (minY + maxY) / 2));
}

/// 지금 창 안에 있는 점인지 (창 밖 오름은 그리지 않습니다)
bool isInView(MapView view, MapPoint point) {
  final size = viewSize(view.scale, view.aspect);
  return point.x >= view.x && point.x <= view.x + size.w && point.y >= view.y && point.y <= view.y + size.h;
}

/// 묶음 거리(지도 단위). 화면에서 [clusterPx] 보다 가까우면 묶습니다.
/// 확대할수록 같은 화면 거리가 지도에서는 짧아져서, 가까운 오름도 따로따로 보입니다.
double clusterDistance(MapView view, double boxWidthPx) {
  if (boxWidthPx <= 0) return 0;
  return clusterPx * viewSize(view.scale, view.aspect).w / boxWidthPx;
}
