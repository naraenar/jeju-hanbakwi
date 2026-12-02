// 오름 · 코스 불러오기 상태 (OreumsController). 화면 없이 시험합니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/oreums_controller.dart';
import '../support.dart';

void main() {
  group('OreumsController', () {
    test('불러오는 중 → 다 받음, id 로 찾기', () async {
      final c = OreumsController(api: FakeApi());
      expect(c.loading, isTrue);
      await c.load();
      expect(c.loading, isFalse);
      expect(c.error, isNull);
      expect(c.oreums, hasLength(5));
      expect(c.courses, hasLength(3));
      expect(c.byId(86)?.name, '다랑쉬');
      expect(c.byId(999), isNull);
    });

    test('서버가 꺼져 있으면 오류 글을 담고, 다시 시도하면 받아 온다', () async {
      final api = FakeApi(fail: true);
      final c = OreumsController(api: api);
      await c.load();
      expect(c.error, contains('서버에 연결하지 못했어요'));
      expect(c.coursesError, isNotNull);
      api.fail = false;
      await c.loadOreums();
      expect(c.error, isNull);
      expect(c.oreums, isNotEmpty);
    });

    test('화면이 닫힌 뒤 늦게 온 응답은 버린다 (오류 없음)', () async {
      final c = OreumsController(api: FakeApi());
      final pending = c.load();
      c.dispose();
      await pending;
    });
  });
}
