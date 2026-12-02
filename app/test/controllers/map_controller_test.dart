// 지도 확대 · 이동 · 필터 컨트롤러. 화면 없이 시험합니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/map_controller.dart';
import 'package:jeju_hanbakwi/map/jeju_map.dart';
import 'package:jeju_hanbakwi/map/map_view.dart';
import 'package:jeju_hanbakwi/oreum_rules.dart';

void main() {
  group('JejuMapController', () {
    test('확대 · 축소 · 섬 전체, 섬 전체면 이름표 모드', () {
      final m = JejuMapController();
      expect((m.zoomed, m.regionMode), (false, true));
      m.zoomIn();
      expect(m.view.scale, zoomStep);
      expect(m.regionMode, isFalse);
      m.zoomOut();
      expect(m.view, fullView);
      m.zoomIn();
      m.reset();
      expect(m.view, fullView);
    });

    test('고른 오름이 보이게: 섬 전체면 4배로 그 오름에, 확대해 둔 창 밖이면 그쪽으로', () {
      final m = JejuMapController();
      final darangshi = project(33.475208, 126.819862);
      m.reveal(darangshi);
      expect(m.view.scale, focusScale);
      expect(isInView(m.view, darangshi), isTrue);
      final saebyeol = project(33.3664, 126.3577);
      expect(isInView(m.view, saebyeol), isFalse);
      m.reveal(saebyeol);
      expect(m.view.scale, focusScale);
      expect(isInView(m.view, saebyeol), isTrue);
    });

    test('필터 켜고 끄기', () {
      final m = JejuMapController()..toggleFilter(MapFilter.restricted);
      expect(m.filters, MapFilter.values.toSet());
      m.toggleFilter(MapFilter.easy);
      expect(m.filters.contains(MapFilter.easy), isFalse);
    });
  });
}
