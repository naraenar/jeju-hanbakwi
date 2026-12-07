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

  @override
  void dispose() {
    auth.removeListener(_onAuth);
    super.dispose();
  }
}
