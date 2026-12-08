// 오름 하나의 리뷰 상태: 공개 목록 · 내 리뷰 · 쓰기/고치기 · 지우기 (웹 hooks/useReviews.ts 와 같은 일).
// 완등을 취소하면 서버가 내 리뷰를 지우므로, 로그인한 사람이나 이 오름의 완등이 바뀌면 다시 불러옵니다.

import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/review.dart';
import 'auth_controller.dart';
import 'safe_notifier.dart';
import 'summits_controller.dart';

enum ReviewsStatus { loading, ready, error }

class ReviewsController extends ChangeNotifier with SafeNotifier {
  ReviewsController({required this.api, required this.auth, required this.summits, required this.oreumId}) {
    _key = _currentKey();
    auth.addListener(_onChange);
    summits.addListener(_onChange);
    load();
  }

  final ApiClient api;
  final AuthController auth;
  final SummitsController summits;
  final int oreumId;

  /// 지금 값이 어떤 상황(사람 · 완등)에서 받은 것인지. 바뀌면 다시 불러옵니다
  late String _key;

  ReviewsStatus status = ReviewsStatus.loading;

  /// 공개 목록 중 지금까지 받은 것 (최신순, 30개씩, 내 리뷰도 들어 있음)
  List<Review> list = const [];

  /// 그 오름의 리뷰 전체 개수 (받은 개수가 아님 — 화면의 "리뷰 N")
  int total = 0;

  /// 다음 묶음을 받는 중 · 받지 못했을 때 문구
  bool loadingMore = false;
  String? moreError;

  /// 아직 받을 리뷰가 남았는지
  bool get hasMore => status == ReviewsStatus.ready && hasMoreReviews(list.length, total);

  /// 내가 쓴 리뷰 (로그인 전 · 안 썼으면 null)
  Review? mine;
  String? error;

  /// 저장 · 지우기 중이면 true (버튼을 막음)
  bool busy = false;

  bool get loggedIn => auth.loggedIn;

  /// 완등했는지 (완등 기록을 다 불러온 뒤에만 true)
  bool get summited => summits.status == SummitStatus.ready && summits.of(oreumId) != null;

  /// 리뷰를 쓸 수 있는지: 로그인 + 이 오름 완등
  bool get canWrite => loggedIn && summited;

  String _currentKey() => '${auth.email ?? ''}|$summited';

  void _onChange() {
    final next = _currentKey();
    if (next == _key) return;
    _key = next;
    load();
  }

  Future<void> load() async {
    final key = _key;
    final token = auth.token;
    status = ReviewsStatus.loading;
    error = null;
    moreError = null;
    notifyListeners();
    try {
      final results = await Future.wait([
        api.getReviewPage(oreumId),
        if (token != null) api.getMyReview(token, oreumId),
      ]);
      if (isDisposed || key != _key) return; // 그사이 상황이 바뀌었으면 버림 (새로 부른 쪽이 채움)
      final page = results[0] as ReviewPage;
      list = page.list;
      total = page.total;
      mine = results.length > 1 ? results[1] as Review? : null;
      status = ReviewsStatus.ready;
    } on ApiException catch (e) {
      if (isDisposed || key != _key) return;
      error = e.message;
      status = ReviewsStatus.error;
    }
    notifyListeners();
  }

  /// 다음 30개 받기 (맨 아래까지 내렸을 때). 받는 중이거나 더 없으면 아무 일도 안 함.
  /// 받은 개수를 offset 으로 씁니다 (내가 새로 쓴 리뷰도 서버 맨 앞에 있으므로 개수가 맞음)
  Future<void> loadMore() async {
    if (!hasMore || loadingMore) return;
    final key = _key;
    loadingMore = true;
    moreError = null;
    notifyListeners();
    try {
      final page = await api.getReviewPage(oreumId, offset: list.length);
      if (isDisposed || key != _key) return;
      final merged = addReviewPage(list, page.list, page.total);
      list = merged.list;
      total = merged.total;
    } on ApiException catch (e) {
      if (isDisposed || key != _key) return;
      moreError = e.message;
    } finally {
      loadingMore = false;
      notifyListeners();
    }
  }

  /// 쓰기 · 고치기. 실패하면 보여 줄 문구, 성공하면 null
  Future<String?> save(ReviewDraft draft) async {
    final token = auth.token;
    if (token == null) return '로그인한 뒤에 쓸 수 있어요.';
    busy = true;
    notifyListeners();
    try {
      final saved = await api.saveReview(token, oreumId, draft);
      if (isDisposed) return null;
      // 다시 불러오지 않고 목록에 바로 반영 (고쳤으면 그 자리, 새로 썼으면 맨 앞 + 전체 개수 하나 늘림)
      final wasMine = mine != null;
      mine = saved;
      if (list.any((r) => r.id == saved.id)) {
        list = [for (final r in list) r.id == saved.id ? saved : r];
      } else if (!wasMine) {
        list = [saved, ...list];
        total += 1;
      }
      // 고친 내 리뷰가 아직 안 받은 묶음에 있으면 내 칸만 바꿈 (목록에 넣으면 다음 묶음의 offset 이 어긋남)
      return null;
    } on ApiException catch (e) {
      return e.message;
    } finally {
      busy = false;
      notifyListeners();
    }
  }

  /// 내 리뷰 지우기. 실패하면 문구, 성공하면 null
  Future<String?> remove() async {
    final token = auth.token;
    final current = mine;
    if (token == null || current == null) return '로그인한 뒤에 지울 수 있어요.';
    busy = true;
    notifyListeners();
    try {
      await api.deleteReview(token, oreumId);
      if (isDisposed) return null;
      mine = null;
      list = [for (final r in list) if (r.id != current.id) r];
      if (total > 0) total -= 1;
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
    auth.removeListener(_onChange);
    summits.removeListener(_onChange);
    super.dispose();
  }
}
