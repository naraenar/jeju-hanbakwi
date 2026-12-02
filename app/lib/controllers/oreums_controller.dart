import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/oreum.dart';
import 'safe_notifier.dart';

/// 서버에서 받은 자료와 그 상태: 불러오는 중 · 다 받음 · 오류.
/// 오름 전체(지도 · 검색 · 추천이 함께 씀)와 난이도별 코스를 따로 받아, 하나가 실패해도 다른 화면은 그대로 씁니다.
class OreumsController extends ChangeNotifier with SafeNotifier {
  OreumsController({required this.api});

  final ApiClient api;

  bool loading = true;
  String? error;
  List<Oreum> oreums = const [];

  bool coursesLoading = true;
  String? coursesError;
  List<CourseLevel> courses = const [];

  /// 오름 전체와 코스를 함께 불러옵니다 (처음 화면이 열릴 때)
  Future<void> load() => Future.wait([loadOreums(), loadCourses()]);

  Future<void> loadOreums() async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      final list = await api.getOreums();
      if (isDisposed) return;
      oreums = list;
    } on ApiException catch (e) {
      if (isDisposed) return;
      error = e.message;
    }
    loading = false;
    notifyListeners();
  }

  Future<void> loadCourses() async {
    coursesLoading = true;
    coursesError = null;
    notifyListeners();
    try {
      final list = await api.getOreumCourses();
      if (isDisposed) return;
      courses = list;
    } on ApiException catch (e) {
      if (isDisposed) return;
      coursesError = e.message;
    }
    coursesLoading = false;
    notifyListeners();
  }

  /// id 로 오름 찾기 (코스 · 검색에서 고른 오름의 상세를 열 때)
  Oreum? byId(int id) => oreums.where((o) => o.id == id).firstOrNull;
}
