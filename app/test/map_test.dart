// 지도 좌표 · 확대 · 묶기 (lib/map/*). 웹의 jeju-map · map-view · cluster · region-group 테스트와 같은 경우입니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/map/grouping.dart';
import 'package:jeju_hanbakwi/map/jeju_map.dart';
import 'package:jeju_hanbakwi/map/jeju_regions.dart';
import 'package:jeju_hanbakwi/map/map_view.dart';

void main() {
  group('project', () {
    test('동쪽일수록 오른쪽, 북쪽일수록 위', () {
      final east = project(33.45, 126.9), west = project(33.45, 126.2);
      final north = project(33.5, 126.5), south = project(33.25, 126.5);
      expect(east.x, greaterThan(west.x));
      expect(north.y, lessThan(south.y));
    });

    test('해안선이 모두 지도 안에, 한라산은 지도 가운데쯤', () {
      for (final p in projectAll(coastline)) {
        expect(p.x, inExclusiveRange(0, mapWidth));
        expect(p.y, inExclusiveRange(0, mapHeight));
      }
      final f = toViewFraction(fullView, project(hallasan[0], hallasan[1]));
      expect(f.left, inExclusiveRange(0.40, 0.55));
      expect(f.top, inExclusiveRange(0.45, 0.65));
    });

    test('우도 오름 망동산은 우도 안 · 본섬 밖', () {
      final mangdongsan = project(33.5031, 126.9556);
      expect(isInsidePolygon(mangdongsan, projectAll(udoCoastline)), isTrue);
      expect(isInsidePolygon(mangdongsan, projectAll(coastline)), isFalse);
    });

    test('바느질 선(inset)은 해안선 안쪽', () {
      final coast = projectAll(coastline);
      for (final p in inset(coast, 9)) {
        expect(isInsidePolygon(p, coast), isTrue);
      }
    });

    test('제주 밖 위치는 지도 밖', () {
      expect(isOnMap(33.4996, 126.5312), isTrue); // 제주시청
      expect(isOnMap(37.5665, 126.978), isFalse); // 서울
    });
  });

  group('MapView', () {
    test('배율은 1~12, 창은 지도 안에', () {
      expect(clampView(const MapView(x: -50, y: -50, scale: 0.5)), fullView);
      final far = clampView(const MapView(x: 9999, y: 9999, scale: 20));
      expect(far.scale, maxScale);
      expect(far.x, closeTo(1000 - 1000 / maxScale, 1e-9));
      expect(far.y, closeTo(620 - 620 / maxScale, 1e-9));
    });

    test('가리킨 점이 화면에서 제자리에 있다', () {
      const focus = MapPoint(600, 300);
      final before = toViewFraction(fullView, focus);
      final zoomed = zoomAt(fullView, 2, focus);
      expect(zoomed.scale, 2);
      final after = toViewFraction(zoomed, focus);
      expect(after.left, closeTo(before.left, 1e-9));
      expect(after.top, closeTo(before.top, 1e-9));
    });

    test('다 줄이면 섬 전체, 가운데 확대는 창 가운데가 그대로', () {
      final zoomed = zoomAt(fullView, 4, const MapPoint(800, 100));
      expect(zoomAt(zoomed, 1 / 100, const MapPoint(0, 0)), fullView);
      expect(zoomCenter(fullView, 2), const MapView(scale: 2, x: 250, y: 155));
    });

    test('섬 전체일 때는 움직이지 않고, 확대하면 지도 끝까지만 움직인다', () {
      expect(panBy(fullView, 100, 100), fullView);
      const zoomed = MapView(x: 250, y: 155, scale: 2);
      expect(panBy(zoomed, 100, -20), const MapView(scale: 2, x: 350, y: 135));
      expect(panBy(zoomed, 5000, 5000), const MapView(scale: 2, x: 500, y: 310));
    });

    test('고른 오름을 가운데로, 화면 비율 → 지도 좌표', () {
      final v = centerOn(const MapView(x: 0, y: 0, scale: 4), const MapPoint(500, 300));
      final f = toViewFraction(v, const MapPoint(500, 300));
      expect((f.left, f.top), (0.5, 0.5));
      expect(fractionToMap(const MapView(x: 100, y: 50, scale: 2), 0.5, 0.5), const MapPoint(350, 205));
    });

    test('창 밖의 점은 보이지 않는 것으로', () {
      const v = MapView(x: 500, y: 310, scale: 2);
      expect(isInView(v, const MapPoint(600, 400)), isTrue);
      expect(isInView(v, const MapPoint(400, 400)), isFalse);
    });

    test('확대할수록 묶음 거리가 짧아진다', () {
      expect(clusterDistance(fullView, 1000), 36);
      expect(clusterDistance(const MapView(x: 0, y: 0, scale: 4), 1000), 9);
      expect(clusterDistance(fullView, 0), 0);
    });

    test('다랑쉬·아끈다랑쉬(약 1km)는 섬 전체에서는 묶이고, 다 키우면 휴대폰 폭(360px)에서도 따로', () {
      final points = [project(33.475208, 126.819862), project(33.47413717, 126.8306516)];
      expect(clusterPoints(points, (p) => p, clusterDistance(fullView, 360)), hasLength(1));
      expect(
        clusterPoints(points, (p) => p, clusterDistance(const MapView(x: 0, y: 0, scale: maxScale), 360)),
        hasLength(2),
      );
    });
  });

  group('clusterPoints', () {
    test('가까운 점은 묶고 먼 점은 따로, 묶음 자리는 가운데(평균)', () {
      final clusters = clusterPoints(
        const [MapPoint(0, 0), MapPoint(20, 10), MapPoint(300, 300)],
        (p) => p,
        40,
      );
      expect(clusters.map((c) => c.items.length), [2, 1]);
      expect((clusters.first.x, clusters.first.y), (10, 5));
    });
  });

  group('시·읍·면 묶음', () {
    test('읍·면은 그 이름, 동은 시 이름', () {
      expect(regionGroupName('제주시 애월읍'), '애월읍');
      expect(regionGroupName('서귀포시 표선면'), '표선면');
      expect(regionGroupName('제주시 이도2동'), '제주시');
      expect(regionGroupName('서귀포시 호근동'), '서귀포시');
      expect(regionGroupName('제주시'), '제주시');
    });

    test('읍·면 하나, 동 지역은 시 하나로 묶고 가나다순, 자리는 가운데', () {
      final list = [
        ('제주시 애월읍', const MapPoint(100, 100)),
        ('제주시 애월읍', const MapPoint(120, 140)),
        ('제주시 이도2동', const MapPoint(500, 100)),
        ('제주시 노형동', const MapPoint(480, 120)),
        ('서귀포시 호근동', const MapPoint(400, 500)),
      ];
      final groups = groupByRegion(list, (e) => e.$1, (e) => e.$2);
      expect([for (final g in groups) (g.name, g.items.length)], [('서귀포시', 1), ('애월읍', 2), ('제주시', 2)]);
      final aewol = groups.firstWhere((g) => g.name == '애월읍');
      expect((aewol.x, aewol.y), (110, 120));
    });

    test('경계 자료: 경계선 12개, 이름 자리 13곳이 모두 섬 그림 위', () {
      expect(regionBorders, hasLength(12));
      expect(regionCenters, hasLength(13));
      final coast = projectAll(coastline);
      final udo = projectAll(udoCoastline);
      for (final e in regionCenters.entries) {
        final p = project(e.value[0], e.value[1]);
        expect(isInsidePolygon(p, e.key == '우도면' ? udo : coast), isTrue, reason: e.key);
      }
    });

    test('fitView: 묶음의 오름이 모두 창 안에, 하나면 focusScale 배, 없으면 섬 전체', () {
      const points = [MapPoint(100, 300), MapPoint(180, 260), MapPoint(140, 350)];
      final view = fitView(points);
      expect(view.scale, greaterThan(1));
      for (final p in points) {
        expect(isInView(view, p), isTrue);
      }
      expect(fitView(const [MapPoint(500, 300)]).scale, focusScale);
      expect(fitView(const []), fullView);
    });

    bool overlap(LabelBox a, LabelBox b) =>
        (a.x - b.x).abs() < (a.w + b.w) / 2 && (a.y - b.y).abs() < (a.h + b.h) / 2;

    test('겹치던 이름표가 더는 겹치지 않고, 상자 밖으로 나가지 않는다', () {
      final out = spreadLabels(
        [LabelBox(100, 100, 60, 20), LabelBox(110, 105, 60, 20), LabelBox(105, 95, 60, 20)],
        boundsW: 400,
        boundsH: 300,
      );
      for (var i = 0; i < out.length; i++) {
        for (var j = i + 1; j < out.length; j++) {
          expect(overlap(out[i], out[j]), isFalse);
        }
        expect(out[i].x - out[i].w / 2, greaterThanOrEqualTo(0));
        expect(out[i].y - out[i].h / 2, greaterThanOrEqualTo(0));
      }
    });

    test('고정된 요소(버튼 등)와 겹친 이름표는 그 밖으로 비켜난다', () {
      final button = LabelBox(380, 280, 40, 40);
      final l = spreadLabels([LabelBox(370, 270, 60, 20)], boundsW: 400, boundsH: 300, obstacles: [button]).single;
      expect(overlap(l, button), isFalse);
    });

    test('내 위치(toCenter)와 겹친 이름표는 바깥이 아니라 지도 가운데 쪽으로 비켜난다', () {
      // 지도 왼쪽 위의 인형: 이름표가 인형보다 살짝 왼쪽에 있어도 바다 쪽(왼쪽)이 아니라 가운데로
      final me = LabelBox(100, 80, 40, 50, toCenter: true);
      final l = spreadLabels([LabelBox(95, 80, 60, 20)], boundsW: 400, boundsH: 300, obstacles: [me]).single;
      expect(overlap(l, me), isFalse);
      double far(double x, double y) => (Offset(x, y) - const Offset(200, 150)).distance;
      expect(far(l.x, l.y), lessThan(far(95, 80)));
    });
  });
}
