// 마이 메뉴의 계정 칸: 로그인 전 버튼 → 구글에서 돌아오면 닉네임 · 이메일 → 로그아웃
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/auth/auth_gateway.dart';
import 'package:jeju_hanbakwi/brand.dart';

import '../support.dart';
import 'screen_support.dart';

Future<void> openMyMenu(WidgetTester tester) async {
  await tester.tap(find.text(Brand.tabs.my));
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('로그인 전: 안내와 구글 로그인 버튼, 누르면 구글 화면을 엶', (tester) async {
    final auth = FakeAuthGateway();
    await pumpApp(tester, auth: auth);
    await openMyMenu(tester);
    expect(find.text(Brand.myMenu.needLogin), findsOneWidget);
    await tester.tap(find.text(Brand.myMenu.login));
    await tester.pumpAndSettle();
    expect(auth.signInCalls, 1);

    // 구글에서 돌아와 로그인되면 닉네임(크게) · 이메일(작게) · 로그아웃
    auth.login(testUser);
    await tester.pumpAndSettle();
    expect(find.text('오름왕'), findsOneWidget);
    expect(find.text('tester@example.com'), findsOneWidget);
    expect(find.text(Brand.myMenu.login), findsNothing);

    await tester.tap(find.text(Brand.myMenu.logout));
    await tester.pumpAndSettle();
    expect(auth.signOutCalls, 1);
    expect(find.text(Brand.myMenu.login), findsOneWidget);
  });

  testWidgets('닉네임을 안 정했으면 "오롬 친구"', (tester) async {
    await pumpApp(tester, auth: FakeAuthGateway(user: const AuthUser(email: 'new@example.com', token: 't')));
    await openMyMenu(tester);
    expect(find.text(Brand.myMenu.noNickname), findsOneWidget);
    expect(find.text('new@example.com'), findsOneWidget);
  });

  testWidgets('구글 화면을 열지 못하면 안내', (tester) async {
    await pumpApp(tester, auth: FakeAuthGateway(opens: false));
    await openMyMenu(tester);
    await tester.tap(find.text(Brand.myMenu.login));
    await tester.pumpAndSettle();
    expect(find.textContaining('구글 로그인을 시작하지 못했어요'), findsOneWidget);
  });
}
