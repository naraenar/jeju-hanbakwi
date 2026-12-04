// 로그인 상태를 앱 전체에 나눠 주는 컨트롤러 (웹의 components/AuthProvider.tsx 와 같은 일).
// Supabase 는 [AuthGateway] 를 통해서만 부릅니다. 화면은 이 컨트롤러만 봅니다.

import 'dart:async';

import 'package:flutter/foundation.dart';

import '../auth/auth_gateway.dart';
import '../profile_rules.dart';
import 'safe_notifier.dart';

class AuthController extends ChangeNotifier with SafeNotifier {
  AuthController(this._gateway) : user = _gateway.current;

  final AuthGateway _gateway;
  StreamSubscription<AuthUser?>? _sub;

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
      notifyListeners();
    });
    unawaited(_gateway.checkSession());
  }

  Future<void> signIn() async {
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

  @override
  void dispose() {
    _sub?.cancel();
    super.dispose();
  }
}
