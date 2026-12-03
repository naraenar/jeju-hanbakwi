// 검색 컨트롤러. 화면 없이 시험합니다. (추천받기는 앱에서 뺐습니다 — 추천 규칙은 oreum_rules_test.dart)

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/search_controller.dart';
import '../support.dart';

void main() {
  group('OreumSearchController', () {
    final all = sampleOreums();

    test('빈 검색어는 안내, 입력을 고치면 안내를 지운다', () {
      final s = OreumSearchController()..submit('  ');
      expect(s.needsText, isTrue);
      expect(s.submitted, isNull);
      s.typing();
      expect(s.needsText, isFalse);
    });

    test('검색하면 결과, 지우면 처음으로', () {
      final s = OreumSearchController()..submit(' 구좌 ');
      expect(s.submitted, '구좌');
      expect([for (final o in s.results(all)) o.name], ['가메옥', '다랑쉬', '아끈다랑쉬']);
      s.clear();
      expect(s.results(all), isEmpty);
    });
  });
}
