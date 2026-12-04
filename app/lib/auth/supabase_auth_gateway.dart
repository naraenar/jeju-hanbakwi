// 진짜 로그인 문: supabase_flutter 로 구글 로그인 · 로그아웃을 합니다.
// 휴대폰은 브라우저에서 구글 로그인을 마친 뒤 [mobileRedirect] 주소로 앱에 돌아옵니다(AndroidManifest 의 intent-filter).
// 이 주소와 웹 미리 보기 주소는 Supabase 대시보드 → Authentication → URL Configuration → Redirect URLs 에 있어야 합니다.

import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:supabase_flutter/supabase_flutter.dart' hide AuthUser;

import 'auth_gateway.dart';

/// 앱으로 돌아오는 주소. 주소 앞부분(scheme)에는 밑줄(_)을 쓸 수 없어 앱 ID 에서 밑줄을 뺐습니다.
const mobileRedirect = 'com.goldmagnet.jejuhanbakwi://login-callback';

class SupabaseAuthGateway implements AuthGateway {
  GoTrueClient get _auth => Supabase.instance.client.auth;

  @override
  bool get configured => true;

  @override
  AuthUser? get current => _user(_auth.currentSession);

  @override
  // 구글 토큰은 "방금 로그인함(signedIn)" 알림에만 실어 보냅니다.
  // 저장해 둔 세션의 오래된 구글 토큰이 토큰 갱신 알림에 섞여 탈퇴 2단계가 잘못 시작되지 않게 하려는 것입니다.
  Stream<AuthUser?> get changes => _auth.onAuthStateChange
      .map((state) => _user(state.session, withGoogle: state.event == AuthChangeEvent.signedIn));

  @override
  Future<void> signOutLocal() async {
    try {
      await _auth.signOut(scope: SignOutScope.local);
    } catch (_) {
      // 이 기기 정보 지우기는 서버에 묻지 않아 실패할 일이 거의 없습니다
    }
  }

  @override
  Future<void> checkSession() async {
    if (_auth.currentSession == null) return;
    try {
      await _auth.getUser();
    } on AuthException catch (e) {
      // 다른 곳(웹 등)에서 탈퇴 · 로그아웃해 서버엔 없는 로그인이면 저장이 계속 실패하므로 이 기기 정보도 지웁니다.
      // 서버에 닿지 못한 것(status 없음)은 잠깐의 문제일 수 있어 그대로 둡니다.
      final status = int.tryParse(e.statusCode ?? '');
      if (status == 401 || status == 403 || e.code == 'user_not_found' || e.code == 'session_not_found') {
        await _auth.signOut(scope: SignOutScope.local);
      }
    } catch (_) {
      // 서버에 닿지 못함: 로그인 상태는 그대로
    }
  }

  @override
  Future<bool> signInWithGoogle() async {
    try {
      return await _auth.signInWithOAuth(
        OAuthProvider.google,
        // 크롬(웹 미리 보기)은 지금 주소로, 휴대폰은 앱 주소로 돌아옵니다
        redirectTo: kIsWeb ? Uri.base.origin : mobileRedirect,
      );
    } catch (_) {
      return false;
    }
  }

  @override
  Future<void> signOut() async {
    try {
      await _auth.signOut();
    } catch (_) {
      // Supabase 에 닿지 못해도 이 기기 로그인 정보만큼은 지워, 로그아웃을 눌렀는데 계속 로그인돼 있지 않게 합니다
      await _auth.signOut(scope: SignOutScope.local);
    }
  }

  // 저장하면 onAuthStateChange(USER_UPDATED)가 새 세션을 알려 줘서 화면이 저절로 바뀝니다 (웹과 같음)
  @override
  Future<bool> updateMetadata(Map<String, String> data) async {
    try {
      await _auth.updateUser(UserAttributes(data: data));
      return true;
    } on AuthException catch (e) {
      // 서버에 이미 없는 로그인이면 다시 눌러도 계속 실패하므로 이 기기 정보를 지워 다시 로그인하게 합니다
      final status = int.tryParse(e.statusCode ?? '');
      if (status == 401 || status == 403) await _auth.signOut(scope: SignOutScope.local);
      return false;
    } catch (_) {
      return false;
    }
  }

  static AuthUser? _user(Session? session, {bool withGoogle = false}) {
    if (session == null) return null;
    return AuthUser(
      email: session.user.email ?? '',
      token: session.accessToken,
      metadata: session.user.userMetadata ?? const {},
      googleToken: withGoogle ? session.providerToken : null,
    );
  }
}
