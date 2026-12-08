import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/auth/auth_gateway.dart';
import 'package:jeju_hanbakwi/controllers/auth_controller.dart';

import '../support.dart';

void main() {
  test('남은 로그인을 읽고, 시작하면 서버에 한 번 확인합니다', () {
    final gateway = FakeAuthGateway(user: testUser);
    final auth = AuthController(gateway)..start();
    expect(auth.loggedIn, isTrue);
    expect((auth.nickname, auth.profileIcon, auth.token), ('오름왕', 'camellia', 'test-token'));
    expect(gateway.checkCalls, 1);
    auth.dispose();
  });

  test('구글에서 돌아오면 로그인, 로그아웃하면 로그인 전', () async {
    final gateway = FakeAuthGateway();
    final auth = AuthController(gateway)..start();
    expect(auth.loggedIn, isFalse);
    await auth.signIn();
    expect(gateway.signInCalls, 1);
    gateway.login(testUser);
    await Future<void>.delayed(Duration.zero);
    expect(auth.email, 'tester@example.com');
    await auth.signOut();
    await Future<void>.delayed(Duration.zero);
    expect(auth.loggedIn, isFalse);
    auth.dispose();
  });

  test('구글 화면을 열지 못하면 안내 문구', () async {
    final auth = AuthController(FakeAuthGateway(opens: false))..start();
    await auth.signIn();
    expect(auth.error, contains('구글 로그인을 시작하지 못했어요'));
    auth.dispose();
  });

  test('닉네임 · 아이콘을 안 정했으면 null (화면은 기본값)', () {
    final auth = AuthController(FakeAuthGateway(user: const AuthUser(email: 'new@example.com', token: 't')))..start();
    expect((auth.nickname, auth.profileIcon), (null, null));
    auth.dispose();
  });
  group('탈퇴 (구글 한 번 더 → 서버에 요청 → 이 기기 로그아웃)', () {
    test('돌아오면 새 구글 토큰과 함께 서버에 요청하고 로그아웃', () async {
      final gateway = FakeAuthGateway(user: testUser);
      final api = FakeDeleteApi();
      final auth = AuthController(gateway, api: api)..start();
      expect(await auth.deleteAccount(), isNull);
      expect(gateway.signInCalls, 1);
      gateway.returnFromGoogle(googleToken: 'fresh');
      await pumpEventQueue();
      expect(api.deletes.single, ('test-token', 'fresh'));
      expect(gateway.signOutLocalCalls, 1);
      expect(auth.loggedIn, isFalse);
      expect(auth.deleteState, isA<DeleteDone>().having((d) => d.googleDisconnected, 'google', true));
      auth.dispose();
    });

    test('탈퇴하려던 중이 아니면 구글에서 돌아와도 지우지 않음 · 10분이 지나면 지우지 않음', () async {
      var now = DateTime(2026, 12, 4, 12);
      final gateway = FakeAuthGateway(user: testUser);
      final api = FakeDeleteApi();
      final auth = AuthController(gateway, api: api, clock: () => now)..start();
      gateway.returnFromGoogle();
      await pumpEventQueue();
      expect(api.deletes, isEmpty);

      await auth.deleteAccount();
      now = now.add(const Duration(minutes: 11));
      gateway.returnFromGoogle();
      await pumpEventQueue();
      expect(api.deletes, isEmpty);
      expect(auth.loggedIn, isTrue);
      auth.dispose();
    });

    test('토큰 갱신 같은 알림(구글 토큰 없음)으로는 2단계가 시작되지 않음', () async {
      final gateway = FakeAuthGateway(user: testUser);
      final api = FakeDeleteApi();
      final auth = AuthController(gateway, api: api)..start();
      await auth.deleteAccount();
      gateway.login(testUser);
      await pumpEventQueue();
      expect(api.deletes, isEmpty);
      auth.dispose();
    });

    test('구글 화면에서 취소하고 돌아와 로그아웃 → 다시 로그인하면 지우지 않음', () async {
      final gateway = FakeAuthGateway(user: testUser);
      final api = FakeDeleteApi();
      final auth = AuthController(gateway, api: api)..start();
      await auth.deleteAccount(); // 구글 화면에서 취소했다고 침(돌아오는 알림 없음)
      await auth.signOut();
      await pumpEventQueue();
      gateway.login(const AuthUser(email: 'tester@example.com', token: 'test-token', googleToken: 'google-token'));
      await pumpEventQueue();
      expect(api.deletes, isEmpty);
      expect(auth.loggedIn, isTrue);
      auth.dispose();
    });

    test('탈퇴 기록이 남아 있어도 그냥 로그인 버튼으로 다시 로그인하면 지우지 않음', () async {
      final gateway = FakeAuthGateway(user: testUser);
      final api = FakeDeleteApi();
      final auth = AuthController(gateway, api: api)..start();
      await auth.deleteAccount();
      await auth.signIn();
      gateway.returnFromGoogle();
      await pumpEventQueue();
      expect(api.deletes, isEmpty);
      auth.dispose();
    });

    test('구글 화면에서 다른 계정을 고르고 돌아오면 그 계정은 지우지 않음', () async {
      final gateway = FakeAuthGateway(user: testUser);
      final api = FakeDeleteApi();
      final auth = AuthController(gateway, api: api)..start();
      await auth.deleteAccount();
      gateway.login(const AuthUser(email: 'other@example.com', token: 'other-token', googleToken: 'google-token'));
      await pumpEventQueue();
      expect(api.deletes, isEmpty);
      expect(auth.deleteState, isNull);
      expect(auth.email, 'other@example.com');
      auth.dispose();
    });

    test('서버가 실패하면 로그인은 그대로, 문구', () async {
      final gateway = FakeAuthGateway(user: testUser);
      final auth = AuthController(gateway, api: FakeDeleteApi(deleteFails: true))..start();
      await auth.deleteAccount();
      gateway.returnFromGoogle();
      await pumpEventQueue();
      expect(auth.loggedIn, isTrue);
      expect(gateway.signOutLocalCalls, 0);
      expect(auth.deleteState, isA<DeleteFailed>().having((d) => d.message, 'message', contains('(502)')));
      auth.dispose();
    });

    test('구글을 열지 못하면 문구 (기록도 지움)', () async {
      final gateway = FakeAuthGateway(user: testUser, opens: false);
      final api = FakeDeleteApi();
      final auth = AuthController(gateway, api: api)..start();
      expect(await auth.deleteAccount(), contains('구글 확인을 시작하지 못했어요'));
      gateway.returnFromGoogle();
      await pumpEventQueue();
      expect(api.deletes, isEmpty);
      auth.dispose();
    });
  });
}
