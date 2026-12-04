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
}
