// 로그인 상태를 앱 전체에 나눠 주는 컨트롤러 (웹의 components/AuthProvider.tsx 와 같은 일).
// Supabase 는 [AuthGateway] 를 통해서만 부릅니다. 화면은 이 컨트롤러만 봅니다.

import 'dart:async';

import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../auth/auth_gateway.dart';
import '../profile_rules.dart';
import 'safe_notifier.dart';

/// 탈퇴 진행: 구글에서 돌아온 뒤 서버에 요청 중 · 실패 · 끝 (탈퇴 중이 아니면 null)
sealed class DeleteState {
  const DeleteState();
}

class DeleteWorking extends DeleteState {
  const DeleteWorking();
}

class DeleteFailed extends DeleteState {
  const DeleteFailed(this.message);
  final String message;
}

class DeleteDone extends DeleteState {
  const DeleteDone({required this.googleDisconnected});
  final bool googleDisconnected;
}

/// 구글 화면에 다녀오는 데 넉넉한 시간. 이보다 늦게 돌아오면 탈퇴하지 않습니다 (웹 delete-intent.ts 와 같음)
const deleteIntentMaxAge = Duration(minutes: 10);

class AuthController extends ChangeNotifier with SafeNotifier {
  AuthController(this._gateway, {ApiClient? api, DateTime Function() clock = DateTime.now})
      : _api = api,
        _clock = clock,
        user = _gateway.current;

  final AuthGateway _gateway;
  final ApiClient? _api;
  final DateTime Function() _clock;
  StreamSubscription<AuthUser?>? _sub;

  /// "탈퇴하려던 중"으로 구글에 다녀오는 때 (웹은 탭 저장소에, 앱은 메모리에 둡니다)
  DateTime? _deleteIntentAt;

  /// 탈퇴를 시작한 계정의 이메일. 구글 화면에서 다른 계정을 고르고 돌아오면 그 계정을 지우지 않으려고 둡니다
  String? _deleteEmail;

  /// 탈퇴 진행 상황 (탈퇴 중이 아니면 null)
  DeleteState? deleteState;

  /// 로그인한 사람 (로그인 전이면 null)
  AuthUser? user;

  /// 구글 화면을 열지 못했을 때 등의 문구
  String? error;

  bool get configured => _gateway.configured;
  bool get loggedIn => user != null;
  String? get token => user?.token;
  String? get email => user?.email;

  /// 정한 닉네임. 아직 안 정했으면 null (화면은 "오롬 친구")
  String? get nickname => readNickname(user?.metadata);

  /// 고른 아이콘 이름. 아직 안 골랐으면 null (화면은 돌하르방)
  String? get profileIcon => readProfileIcon(user?.metadata);

  /// 로그인 변화를 듣기 시작하고, 남은 로그인이 서버에도 있는지 한 번 확인합니다
  void start() {
    _sub ??= _gateway.changes.listen((next) {
      user = next;
      if (next != null) error = null;
      // 로그아웃하면 탈퇴도 그만둔 것 — 구글 화면에서 취소하고 돌아와 로그아웃 → 다시 로그인했을 때 지워지지 않게
      if (next == null) _clearDeleteIntent();
      notifyListeners();
      // 탈퇴 2단계: 구글 로그인을 한 번 더 하고 돌아왔으면(새 구글 토큰이 있음) 서버에 탈퇴를 요청합니다.
      // 탈퇴를 시작한 계정과 같은 계정일 때만 (다른 계정을 골랐으면 그 계정은 지우지 않음)
      if (next?.googleToken != null && _takeDeleteIntent(next!.email)) unawaited(_finishDelete(next));
    });
    unawaited(_gateway.checkSession());
  }

  Future<void> signIn() async {
    // 그냥 로그인하는 것은 탈퇴가 아닙니다 (남은 탈퇴 기록이 있어도 버림)
    _clearDeleteIntent();
    error = null;
    notifyListeners();
    final opened = await _gateway.signInWithGoogle();
    if (!opened) {
      error = '구글 로그인을 시작하지 못했어요. 잠시 뒤 다시 눌러 주세요.';
      notifyListeners();
    }
  }

  Future<void> signOut() => _gateway.signOut();

  /// 로그인했는데 아이콘을 아직 안 골랐으면 true → 처음 고르기 창 (웹 ProfilePicker 와 같음)
  bool get needsProfile => loggedIn && profileIcon == null;

  /// 닉네임 저장. 규칙에 맞지 않으면 저장하지 않고 false (화면은 nicknameError 로 먼저 알려 줌)
  Future<bool> saveNickname(String value) =>
      nicknameError(value) != null ? Future.value(false) : _gateway.updateMetadata({'nickname': value.trim()});

  /// 아이콘 저장. 준비한 여덟 가지 이름만
  Future<bool> saveProfileIcon(String icon) =>
      profileIcons.any((p) => p.$1 == icon) ? _gateway.updateMetadata({'profile_icon': icon}) : Future.value(false);

  /// 탈퇴 1단계: "탈퇴하려던 중"을 적어 두고 구글 로그인을 한 번 더 하러 갑니다(구글 연결을 끊을 새 토큰을 받으려고).
  /// 구글을 띄우지 못하면 보여 줄 문구, 떠나면 null. 돌아오면 2단계가 저절로 이어집니다 (웹과 같음)
  Future<String?> deleteAccount() async {
    if (!loggedIn || _api == null) return '로그인한 뒤에 탈퇴할 수 있어요.';
    _deleteIntentAt = _clock();
    _deleteEmail = email;
    deleteState = null;
    final opened = await _gateway.signInWithGoogle();
    if (!opened) {
      _clearDeleteIntent(); // 떠나지 못했으니 기록도 지움
      return '구글 확인을 시작하지 못했어요. 잠시 뒤 다시 눌러 주세요.';
    }
    return null;
  }

  /// 실패 창의 "다시 시도": 구글부터 다시. 구글을 띄우지 못하면 그 문구로 실패 창을 다시 띄웁니다(홈이 deleteState 를 보고 엶)
  Future<void> retryDelete() async {
    final message = await deleteAccount();
    if (message == null) return;
    deleteState = DeleteFailed(message);
    notifyListeners();
  }

  void _clearDeleteIntent() {
    _deleteIntentAt = null;
    _deleteEmail = null;
  }

  /// 기록이 있고, 새것이고, 탈퇴를 시작한 계정(email)이면 true. 한 번 읽으면 지웁니다
  bool _takeDeleteIntent(String email) {
    final at = _deleteIntentAt;
    final startedBy = _deleteEmail;
    _clearDeleteIntent();
    if (at == null || startedBy != email) return false;
    final age = _clock().difference(at);
    return !age.isNegative && age <= deleteIntentMaxAge;
  }

  // 계정 삭제는 비밀 키가 필요해 앱이 아니라 서버가 합니다. 앱은 토큰만 보냅니다.
  Future<void> _finishDelete(AuthUser current) async {
    deleteState = const DeleteWorking();
    notifyListeners();
    try {
      final disconnected = await _api!.deleteMe(current.token, googleToken: current.googleToken);
      // 계정은 이미 지워졌으므로 Supabase 에 묻지 않고 이 기기의 로그인 정보만 지웁니다
      await _gateway.signOutLocal();
      user = null;
      deleteState = DeleteDone(googleDisconnected: disconnected);
    } catch (e) {
      deleteState = DeleteFailed(e is ApiException ? e.message : '탈퇴를 처리하지 못했어요.');
    }
    notifyListeners();
  }

  void clearDeleteState() {
    deleteState = null;
    notifyListeners();
  }

  @override
  void dispose() {
    _sub?.cancel();
    super.dispose();
  }
}
