// 내 완등 기록 상태: 불러오기 · 표시 · 취소 (웹 hooks/useSummits.ts 와 같은 일).
// 누르면 화면을 먼저 바꾸고(기다리지 않게) 서버가 실패하면 되돌립니다.

import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/summit.dart';
import 'auth_controller.dart';
import 'safe_notifier.dart';

enum SummitStatus { idle, loading, ready, error }

class SummitsController extends ChangeNotifier with SafeNotifier {
  SummitsController({required this.api, required this.auth}) {
    auth.addListener(_onAuth);
    _onAuth();
  }

  final ApiClient api;
  final AuthController auth;

  /// 지금 기록의 주인(이메일). 토큰은 한 시간마다 바뀌므로 토큰이 아니라 사람이 바뀔 때만 다시 불러옵니다
  String? _owner;

  SummitStatus status = SummitStatus.idle;
  List<Summit> list = const [];

  /// 불러오기 · 저장이 실패했을 때 문구
  String? error;

  /// 서버에 보내는 중인 오름 번호 (버튼을 잠깐 막음)
  final Set<int> pending = {};

  bool get loggedIn => auth.loggedIn;

  Summit? of(int oreumId) {
    for (final s in list) {
      if (s.oreumId == oreumId) return s;
    }
    return null;
  }

  void _onAuth() {
    final owner = auth.email;
    if (owner == _owner) return;
    _owner = owner;
    // 로그아웃하거나 사람이 바뀌면 옛 기록을 쓰지 않습니다
    list = const [];
    pending.clear();
    error = null;
    status = SummitStatus.idle;
    if (owner == null) {
      notifyListeners();
    } else {
      load();
    }
  }

  Future<void> load() async {
    final owner = _owner;
    final token = auth.token;
    if (owner == null || token == null) return;
    status = SummitStatus.loading;
    error = null;
    notifyListeners();
    try {
      final got = await api.getSummits(token);
      if (isDisposed || owner != _owner) return; // 그사이 사람이 바뀌었으면 버림
      list = got;
      status = SummitStatus.ready;
    } on ApiException catch (e) {
      if (isDisposed || owner != _owner) return;
      error = e.message;
      status = SummitStatus.error;
    }
    notifyListeners();
  }

  /// 완등 ↔ 취소. 취소하면 서버가 그 오름의 내 리뷰 · 사진도 지우므로, 묻는 것은 화면이 먼저 합니다
  Future<void> toggle(int oreumId) async {
    final owner = _owner;
    final token = auth.token;
    if (owner == null || token == null || status != SummitStatus.ready || pending.contains(oreumId)) return;
    final before = of(oreumId);
    final on = before == null;
    error = null;
    pending.add(oreumId);
    // 먼저 화면을 바꿉니다 (시각은 서버 값으로 곧 바꿈)
    list = on
        ? withSummit(list, Summit(oreumId: oreumId, createdAt: DateTime.now().toUtc().toIso8601String()))
        : withoutSummit(list, oreumId);
    notifyListeners();
    try {
      if (on) {
        final saved = await api.putSummit(token, oreumId);
        if (isDisposed || owner != _owner) return;
        list = withSummit(withoutSummit(list, oreumId), saved);
      } else {
        await api.deleteSummit(token, oreumId);
      }
    } on ApiException catch (e) {
      if (isDisposed || owner != _owner) return;
      // 실패하면 누르기 전으로 되돌립니다
      list = on ? withoutSummit(list, oreumId) : withSummit(list, before);
      error = e.message;
    }
    if (isDisposed || owner != _owner) return;
    pending.remove(oreumId);
    notifyListeners();
  }

  @override
  void dispose() {
    auth.removeListener(_onAuth);
    super.dispose();
  }
}
