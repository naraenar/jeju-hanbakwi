// 완등 기록 컨트롤러: 로그인한 사람의 기록만 불러오고, 누르면 먼저 바꾸고, 실패하면 되돌립니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/auth/auth_gateway.dart';
import 'package:jeju_hanbakwi/controllers/auth_controller.dart';
import 'package:jeju_hanbakwi/controllers/summits_controller.dart';
import 'package:jeju_hanbakwi/models/summit.dart';

import '../support.dart';

Future<void> settle() => Future<void>.delayed(Duration.zero);

void main() {
  test('로그인 전에는 부르지 않고, 로그인하면 내 기록을 불러온다', () async {
    final gateway = FakeAuthGateway();
    final auth = AuthController(gateway)..start();
    final api = FakeApi()..summits = [const Summit(oreumId: 86, createdAt: '2026-12-04T03:00:00+00:00')];
    final summits = SummitsController(api: api, auth: auth);
    expect((summits.loggedIn, summits.status), (false, SummitStatus.idle));
    expect(api.summitCalls, isEmpty);

    gateway.login(testUser);
    await settle();
    expect(summits.status, SummitStatus.ready);
    expect(api.summitCalls, ['GET test-token']);
    expect(summits.of(86), isNotNull);

    // 로그아웃하면 옛 기록을 쓰지 않음
    await auth.signOut();
    await settle();
    expect(summits.status, SummitStatus.idle);
    expect(summits.list, isEmpty);
    summits.dispose();
    auth.dispose();
  });

  test('누르면 완등 → 서버 시각으로 바꿈, 다시 누르면 취소', () async {
    final auth = AuthController(FakeAuthGateway(user: testUser))..start();
    final api = FakeApi();
    final summits = SummitsController(api: api, auth: auth);
    await settle();

    await summits.toggle(120);
    expect(summits.of(120)?.createdAt, '2026-12-04T03:00:00+00:00');
    await summits.toggle(120);
    expect(summits.of(120), isNull);
    expect(api.summitCalls, ['GET test-token', 'PUT 120', 'DELETE 120']);
    expect(summits.pending, isEmpty);
    summits.dispose();
    auth.dispose();
  });

  test('저장이 실패하면 되돌리고 문구를 남긴다 · 불러오기 실패는 다시 불러오기', () async {
    final auth = AuthController(FakeAuthGateway(user: testUser))..start();
    final api = FakeApi();
    final summits = SummitsController(api: api, auth: auth);
    await settle();

    api.summitFail = true;
    await summits.toggle(120);
    expect(summits.of(120), isNull);
    expect(summits.error, contains('500'));

    await summits.load();
    expect(summits.status, SummitStatus.error);
    api.summitFail = false;
    await summits.load();
    expect((summits.status, summits.error), (SummitStatus.ready, null));
    summits.dispose();
    auth.dispose();
  });

  test('다른 사람으로 바뀌면 기록을 다시 불러온다', () async {
    final gateway = FakeAuthGateway(user: testUser);
    final auth = AuthController(gateway)..start();
    final api = FakeApi();
    final summits = SummitsController(api: api, auth: auth);
    await settle();
    gateway.login(const AuthUser(email: 'other@example.com', token: 'other-token'));
    await settle();
    expect(api.summitCalls, ['GET test-token', 'GET other-token']);
    summits.dispose();
    auth.dispose();
  });
}
