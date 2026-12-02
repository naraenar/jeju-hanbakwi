// 검색 · 추천 단계 컨트롤러. 화면 없이 시험합니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/recommend_controller.dart';
import 'package:jeju_hanbakwi/controllers/search_controller.dart';
import 'package:jeju_hanbakwi/oreum_rules.dart';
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

  group('RecommendController', () {
    test('네 질문에 답하면 결과, 뒤로 가기 · 다시 고르기', () {
      final r = RecommendController()..start();
      r.answerCondition(2);
      r.answerFitness(2);
      expect(r.step, 2);
      r.back();
      expect(r.step, 1);
      r.answerFitness(2);
      r.answerWalk(WalkLimit.long);
      r.answerArea(AreaChoice.east, sampleOreums());
      expect(r.done, isTrue);
      expect(r.results.first.oreum.name, '다랑쉬'); // 힘 4점 → 어려움이 먼저
      r.start();
      expect(r.step, 0);
      expect(r.results, isEmpty);
    });

    test('맞는 오름이 없으면 결과가 비고, 걷는 시간 질문으로 돌아간다', () {
      final r = RecommendController()..start();
      r.answerCondition(0);
      r.answerFitness(0);
      r.answerWalk(WalkLimit.min30);
      r.answerArea(AreaChoice.seogwipo, sampleOreums());
      expect(r.results, isEmpty);
      r.retryWalk();
      expect(r.step, 2);
    });
  });
}
