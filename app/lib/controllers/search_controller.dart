import 'package:flutter/foundation.dart';

import '../models/oreum.dart';
import '../oreum_rules.dart';

/// 검색 탭의 상태 (F3). 서버에서 받은 오름 전체를 앱에서 거릅니다. (서버의 GET /oreums?q= 와 같은 규칙)
/// 웹의 hooks/useOreumSearch.ts 와 같은 일을 합니다.
/// (Flutter 에 이미 SearchController 가 있어서 이름을 OreumSearchController 로 했습니다)
class OreumSearchController extends ChangeNotifier {
  /// 마지막으로 검색한 말. null 이면 아직 검색 안 함
  String? submitted;

  /// 빈 검색어로 검색을 눌렀을 때 안내를 띄우기 위한 표시
  bool needsText = false;

  /// 지금 검색어에 맞는 오름 (all 은 서버에서 받은 오름 전체)
  List<Oreum> results(List<Oreum> all) => submitted == null ? const [] : searchOreums(all, submitted!);

  void submit(String value) {
    if (value.trim().isEmpty) {
      needsText = true;
      submitted = null;
    } else {
      needsText = false;
      submitted = value.trim();
    }
    notifyListeners();
  }

  /// 입력을 고치기 시작하면 "입력해 주세요" 안내를 지웁니다
  void typing() {
    if (!needsText) return;
    needsText = false;
    notifyListeners();
  }

  void clear() {
    submitted = null;
    needsText = false;
    notifyListeners();
  }
}
