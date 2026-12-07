// 내가 쓴 리뷰 목록 (목록 탭의 "내 리뷰"). 웹 마이페이지 "리뷰 관리"가 불러오는 것과 같은 GET /me/reviews.
// 완등을 취소하면 서버가 그 오름의 리뷰도 지우므로, 탭을 열 때마다 다시 불러와 맞춥니다.

import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/review.dart';
import 'auth_controller.dart';
import 'safe_notifier.dart';

enum MyReviewsStatus { idle, loading, ready, error }

class MyReviewsController extends ChangeNotifier with SafeNotifier {
  MyReviewsController({required this.api, required this.auth}) {
    auth.addListener(_onAuth);
    _owner = auth.email;
  }

  final ApiClient api;
  final AuthController auth;

  /// 지금 목록의 주인(이메일). 사람이 바뀌면 옛 목록을 버립니다
  String? _owner;

  MyReviewsStatus status = MyReviewsStatus.idle;
  List<Review> list = const [];
  String? error;

  bool get loggedIn => auth.loggedIn;

  void _onAuth() {
    if (auth.email == _owner) return;
    _owner = auth.email;
    list = const [];
    error = null;
    status = MyReviewsStatus.idle;
    notifyListeners();
  }

  /// 불러오기. 이미 받은 목록이 있으면 그대로 보여 주면서 조용히 새로 받습니다
  Future<void> load() async {
    final owner = _owner;
    final token = auth.token;
    if (owner == null || token == null) return;
    if (status != MyReviewsStatus.ready) {
      status = MyReviewsStatus.loading;
      error = null;
      notifyListeners();
    }
    try {
      final got = await api.getMyReviews(token);
      if (isDisposed || owner != _owner) return;
      list = got;
      status = MyReviewsStatus.ready;
      error = null;
    } on ApiException catch (e) {
      if (isDisposed || owner != _owner) return;
      // 이미 보여 주던 목록이 있으면 지우지 않고 그대로 둡니다
      if (status != MyReviewsStatus.ready) status = MyReviewsStatus.error;
      error = e.message;
    }
    notifyListeners();
  }

  /// 고치기 · 지우기 중이면 true (버튼을 막음)
  bool busy = false;

  /// 리뷰 관리에서 고치기. 실패하면 문구, 성공하면 null (목록의 그 자리를 바꿈)
  Future<String?> save(int oreumId, ReviewDraft draft) => _work(() async {
        final saved = await api.saveReview(auth.token!, oreumId, draft);
        list = [for (final r in list) r.oreumId == oreumId ? saved : r];
      });

  /// 리뷰 관리에서 지우기. 실패하면 문구, 성공하면 null (목록에서 뺌)
  Future<String?> remove(int oreumId) => _work(() async {
        await api.deleteReview(auth.token!, oreumId);
        list = [for (final r in list) if (r.oreumId != oreumId) r];
      });

  Future<String?> _work(Future<void> Function() job) async {
    if (auth.token == null) return '로그인한 뒤에 할 수 있어요.';
    busy = true;
    notifyListeners();
    try {
      await job();
      return null;
    } on ApiException catch (e) {
      return e.message;
    } finally {
      busy = false;
      notifyListeners();
    }
  }

  @override
  void dispose() {
    auth.removeListener(_onAuth);
    super.dispose();
  }
}
