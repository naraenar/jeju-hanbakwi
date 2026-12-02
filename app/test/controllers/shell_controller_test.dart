// 탭 이동과 상세 열기 (ShellController). 화면 없이 시험합니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app_scope.dart';

void main() {
  group('ShellController', () {
    test('상세를 열면 지도 탭으로, 요청 번호가 오른다. 닫으면 선택이 지워진다', () {
      final s = ShellController()..goTab(2);
      s.open([86], reason: '이유');
      expect((s.tab, s.reason, s.openRequest), (0, '이유', 1));
      expect(s.selectedIds, [86]);
      s.open([86]);
      expect(s.openRequest, 2);
      s.close();
      expect(s.selectedIds, isEmpty);
      expect(s.reason, isNull);
    });
  });
}
