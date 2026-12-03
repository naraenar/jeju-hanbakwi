// 지도에서 오름 아이콘을 묶는 순수 함수 (test/map_test.dart).
// 웹의 web/src/lib/cluster.ts · region-group.ts 와 같은 규칙입니다.
//
// - 섬 전체일 때: 시 · 읍 · 면 이름표("애월읍 26")로 묶기 → [groupByRegion]
// - 확대했을 때: 화면에서 가까이 붙은 오름끼리 "+2" 로 묶기 → [clusterPoints]

import 'dart:math' as math;

import 'jeju_map.dart';

/// 가까운 점끼리의 묶음. x, y 는 묶인 점들의 가운데(지도 좌표)
class Cluster<T> {
  Cluster(this.items, this.x, this.y);
  final List<T> items;
  double x;
  double y;
}

/// 앞에서부터 하나씩 보며, 이미 만든 묶음의 가운데와 가까우면 그 묶음에 넣고 아니면 새 묶음을 만듭니다.
/// 같은 순서로 넣으면 늘 같은 결과가 나옵니다.
List<Cluster<T>> clusterPoints<T>(List<T> items, MapPoint Function(T) pointOf, double distance) {
  final clusters = <Cluster<T>>[];
  for (final item in items) {
    final p = pointOf(item);
    Cluster<T>? near;
    for (final c in clusters) {
      final dx = c.x - p.x, dy = c.y - p.y;
      if (math.sqrt(dx * dx + dy * dy) < distance) {
        near = c;
        break;
      }
    }
    if (near != null) {
      near.items.add(item);
      final n = near.items.length;
      // 가운데를 새 점 쪽으로 조금 옮깁니다 (평균)
      near.x += (p.x - near.x) / n;
      near.y += (p.y - near.y) / n;
    } else {
      clusters.add(Cluster<T>([item], p.x, p.y));
    }
  }
  return clusters;
}

/// "제주시 애월읍" → "애월읍", "서귀포시 호근동" → "서귀포시".
/// 동(洞)은 하나하나가 작고 수가 많아(시내) 시 이름 하나로 모읍니다.
String regionGroupName(String region) {
  final parts = region.trim().split(RegExp(r'\s+'));
  final city = parts.first;
  final town = parts.length > 1 ? parts[1] : '';
  return town.isNotEmpty && !town.endsWith('동') ? town : city;
}

/// 시 · 읍 · 면 묶음. x, y 는 묶인 오름들의 가운데 (지도 좌표)
class RegionGroup<T> {
  const RegionGroup(this.name, this.items, this.x, this.y);
  final String name;
  final List<T> items;
  final double x;
  final double y;
}

/// 오름을 시·읍·면으로 묶고, 이름표 자리는 그 오름들의 가운데. 이름 가나다순
List<RegionGroup<T>> groupByRegion<T>(
  List<T> items,
  String Function(T) regionOf,
  MapPoint Function(T) pointOf,
) {
  final groups = <String, ({List<T> items, double sx, double sy})>{};
  for (final item in items) {
    final name = regionGroupName(regionOf(item));
    final p = pointOf(item);
    final g = groups[name] ?? (items: <T>[], sx: 0.0, sy: 0.0);
    g.items.add(item);
    groups[name] = (items: g.items, sx: g.sx + p.x, sy: g.sy + p.y);
  }
  final list = [
    for (final e in groups.entries)
      RegionGroup<T>(e.key, e.value.items, e.value.sx / e.value.items.length, e.value.sy / e.value.items.length),
  ]..sort((a, b) => a.name.compareTo(b.name));
  return list;
}

/// 화면 위 이름표 상자 (px). x, y 는 가운데
class LabelBox {
  LabelBox(this.x, this.y, this.w, this.h, {this.toCenter = false});
  double x;
  double y;
  final double w;
  final double h;

  /// 장애물일 때: 겹친 이름표를 덜 겹친 쪽이 아니라 지도 가운데 쪽으로 비키게 (내 위치 인형 — 바깥으로 밀면 바다로 나가서)
  final bool toCenter;
}

/// 이름표 l 이 장애물 o 를 넘어 가운데 쪽으로 비켜날 때 x · y 로 각각 옮길 양 (작은 쪽을 고릅니다)
({double dx, double dy}) _moveTowardCenter(LabelBox l, LabelBox o, double boundsW, double boundsH, double gap) {
  final reachX = (l.w + o.w) / 2 + gap;
  final reachY = (l.h + o.h) / 2 + gap;
  final dx = boundsW / 2 >= o.x ? o.x + reachX - l.x : o.x - reachX - l.x;
  final dy = boundsH / 2 >= o.y ? o.y + reachY - l.y : o.y - reachY - l.y;
  return dy.abs() <= dx.abs() ? (dx: 0, dy: dy) : (dx: dx, dy: 0);
}

/// 겹치는 이름표끼리 조금씩 밀어내 자리를 폅니다 (작은 화면에서 구좌읍 · 성산읍 · 조천읍처럼 가까운 지역).
/// 겹친 만큼의 절반씩 서로 반대로 옮기기를 몇 번 되풀이하고, 상자(bounds) 밖으로는 나가지 않게 합니다.
/// obstacles: 움직이지 않는 다른 요소(확대 버튼 등). 이름표가 겹치면 그 밖으로 비켜납니다.
List<LabelBox> spreadLabels(
  List<LabelBox> labels, {
  required double boundsW,
  required double boundsH,
  List<LabelBox> obstacles = const [],
  double gap = 2,
  int rounds = 60,
}) {
  final out = [for (final l in labels) LabelBox(l.x, l.y, l.w, l.h)];
  void keepInside(LabelBox l) {
    l.x = math.min(math.max(l.x, l.w / 2), boundsW - l.w / 2);
    l.y = math.min(math.max(l.y, l.h / 2), boundsH - l.h / 2);
  }

  for (var round = 0; round < rounds; round++) {
    var moved = false;
    // 고정된 요소와 겹치면 이름표만 그 밖으로 (덜 겹친 쪽으로) 다 비켜납니다
    for (final l in out) {
      for (final o in obstacles) {
        final ox = (l.w + o.w) / 2 + gap - (l.x - o.x).abs();
        final oy = (l.h + o.h) / 2 + gap - (l.y - o.y).abs();
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        if (o.toCenter) {
          final m = _moveTowardCenter(l, o, boundsW, boundsH, gap);
          l.x += m.dx;
          l.y += m.dy;
        } else if (oy < ox) {
          l.y += l.y < o.y ? -oy : oy;
        } else {
          l.x += l.x < o.x ? -ox : ox;
        }
        keepInside(l);
      }
    }
    for (var i = 0; i < out.length; i++) {
      for (var j = i + 1; j < out.length; j++) {
        final a = out[i];
        final b = out[j];
        final ox = (a.w + b.w) / 2 + gap - (a.x - b.x).abs();
        final oy = (a.h + b.h) / 2 + gap - (a.y - b.y).abs();
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        // 덜 겹친 쪽(보통 위아래)으로 밀어야 덜 움직입니다
        if (oy < ox) {
          final dir = a.y <= b.y ? -1 : 1;
          a.y += dir * oy / 2;
          b.y -= dir * oy / 2;
        } else {
          final dir = a.x <= b.x ? -1 : 1;
          a.x += dir * ox / 2;
          b.x -= dir * ox / 2;
        }
        keepInside(a);
        keepInside(b);
      }
    }
    if (!moved) break;
  }
  return out;
}
