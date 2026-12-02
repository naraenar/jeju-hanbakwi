import 'package:flutter/foundation.dart';

import '../models/oreum.dart';
import '../oreum_rules.dart';

/// 추천 질문 단계와 답, 결과 (F4). 웹의 hooks/useRecommend.ts 와 같은 흐름입니다.
/// 질문 순서: 0 컨디션 → 1 체력 → 2 걷는 시간 → 3 어디 쪽 → 4 결과
class RecommendController extends ChangeNotifier {
  static const int questionCount = 4;

  /// 0~3: 질문 번호, 4: 결과
  int step = 0;
  int? condition;
  int? fitness;
  WalkLimit? walk;
  AreaChoice? area;
  List<Recommendation> results = const [];

  bool get done => step >= questionCount;

  void start() {
    step = 0;
    condition = null;
    fitness = null;
    walk = null;
    area = null;
    results = const [];
    notifyListeners();
  }

  void answerCondition(int value) {
    condition = value;
    _next();
  }

  void answerFitness(int value) {
    fitness = value;
    _next();
  }

  void answerWalk(WalkLimit value) {
    walk = value;
    _next();
  }

  /// 마지막 질문: 답하면 [all] 에서 추천을 고릅니다
  void answerArea(AreaChoice value, List<Oreum> all) {
    area = value;
    results = recommendOreums(
      all,
      Answers(condition: condition ?? 1, fitness: fitness ?? 1, walk: walk ?? WalkLimit.long, area: value),
    );
    step = questionCount;
    notifyListeners();
  }

  void _next() {
    step = step + 1;
    notifyListeners();
  }

  void back() {
    if (step == 0) return;
    step -= 1;
    notifyListeners();
  }

  /// 걷는 시간 질문(3번)으로 돌아가기 — 결과가 없을 때
  void retryWalk() {
    step = 2;
    notifyListeners();
  }
}
