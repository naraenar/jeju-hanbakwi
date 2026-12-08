// 마이 메뉴의 계정 칸: 로그인 전 버튼 → 구글에서 돌아오면 닉네임 · 이메일 → 로그아웃,
// 처음 로그인하면 프로필 고르기 창, 닉네임 · 프로필 바꾸기
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/auth/auth_gateway.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/profile_rules.dart';
import 'package:material_ui/material_ui.dart';

import '../support.dart';
import 'screen_support.dart';

Future<void> openMyMenu(WidgetTester tester) async {
  await tester.tap(find.text(Brand.tabs.my));
  await tester.pumpAndSettle();
}

/// 마이 메뉴 → "계정 설정" 화면
Future<void> openSettings(WidgetTester tester) async {
  await openMyMenu(tester);
  await tester.tap(find.text(Brand.myMenu.settings));
  await tester.pumpAndSettle();
}

/// 계정 카드의 이름 줄 (닉네임 칸에도 같은 글자가 있어 Text 만 셉니다)
Finder nameLine(String text) => find.byWidgetPredicate((w) => w is Text && w.data == text);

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
    expect(nameLine('오름왕'), findsOneWidget);
    expect(find.text('tester@example.com'), findsOneWidget);
    expect(find.text(Brand.myMenu.login), findsNothing);
    // 아이콘을 이미 골랐으면 고르기 창은 뜨지 않음
    expect(find.text(Brand.profilePicker.title), findsNothing);

    // 로그인 뒤 메뉴 버튼 둘
    expect(find.text(Brand.myMenu.reviews), findsOneWidget);
    // 로그아웃은 계정 설정 화면 맨 아래 탈퇴 버튼 바로 위
    await tester.tap(find.text(Brand.myMenu.settings));
    await tester.pumpAndSettle();
    await tester.ensureVisible(find.text(Brand.myMenu.logout));
    expect(tester.getRect(find.text(Brand.myMenu.logout)).bottom, lessThan(tester.getRect(find.text(Brand.deleteAccount.menu)).top));
    await tester.tap(find.text(Brand.myMenu.logout));
    await tester.pumpAndSettle();
    expect(auth.signOutCalls, 1);
    // 로그인이 풀리면 계정 설정 화면이 닫히고 마이 메뉴의 로그인 버튼
    expect(find.text(Brand.myMenu.login), findsOneWidget);
    expect(find.text(Brand.myMenu.settings), findsNothing);
  });

  testWidgets('처음 로그인: 프로필 고르기 창(닫기 없음) → 고르면 저장하고 닫힘, 닉네임 없으면 "오롬 친구"', (tester) async {
    final auth = FakeAuthGateway(user: const AuthUser(email: 'new@example.com', token: 't'));
    await pumpApp(tester, auth: auth);
    expect(find.text(Brand.profilePicker.title), findsOneWidget);
    // 바깥을 눌러도 닫히지 않음
    await tester.tapAt(const Offset(4, 4));
    await tester.pumpAndSettle();
    expect(find.text(Brand.profilePicker.title), findsOneWidget);

    await tester.tap(find.bySemanticsLabel('해녀'));
    await tester.pumpAndSettle();
    await tester.tap(find.text(Brand.profilePicker.confirm));
    await tester.pumpAndSettle();
    expect(auth.saved.last, {'profile_icon': 'haenyeo'});
    expect(find.text(Brand.profilePicker.title), findsNothing);

    await openMyMenu(tester);
    expect(nameLine(Brand.myMenu.noNickname), findsOneWidget);
    expect(find.text('new@example.com'), findsOneWidget);
  });

  testWidgets('닉네임: 규칙은 저장을 누를 때만 알리고, 맞으면 저장', (tester) async {
    final auth = FakeAuthGateway(user: testUser);
    await pumpApp(tester, auth: auth);
    await openSettings(tester);
    final field = find.byType(TextField);
    await tester.enterText(field, '오 름');
    await tester.pump();
    expect(find.text(nicknameRule), findsNothing);
    await tester.tap(find.text(Brand.myMenu.save).first);
    await tester.pumpAndSettle();
    expect(find.text(nicknameRule), findsOneWidget);
    expect(auth.saved, isEmpty);

    await tester.enterText(field, '한라산친구');
    await tester.tap(find.text(Brand.myMenu.save).first);
    await tester.pumpAndSettle();
    expect(auth.saved.last, {'nickname': '한라산친구'});
    // 마이 메뉴로 돌아가면 계정 카드에도 새 닉네임
    await tester.pageBack();
    await tester.pumpAndSettle();
    expect(nameLine('한라산친구'), findsOneWidget);
  });

  testWidgets('닉네임: 자판 완료(Enter)도 안 바꿨으면 저장하지 않고, 연달아 눌러도 한 번만 저장', (tester) async {
    final auth = FakeAuthGateway(user: testUser);
    await pumpApp(tester, auth: auth);
    await openSettings(tester);
    final field = find.byType(TextField);
    await tester.showKeyboard(field);
    await tester.testTextInput.receiveAction(TextInputAction.done);
    await tester.pumpAndSettle();
    expect(auth.saved, isEmpty);
    expect(find.text(Brand.myMenu.saved), findsNothing);

    await tester.enterText(field, '한라산친구');
    await tester.testTextInput.receiveAction(TextInputAction.done);
    await tester.testTextInput.receiveAction(TextInputAction.done);
    await tester.pumpAndSettle();
    expect(auth.saved, [
      {'nickname': '한라산친구'},
    ]);
  });

  testWidgets('프로필 바꾸기: 바꿨을 때만 저장, 실패하면 안내', (tester) async {
    final auth = FakeAuthGateway(user: testUser)..saves = false;
    await pumpApp(tester, auth: auth);
    await openSettings(tester);
    final save = find.text(Brand.myMenu.save).last;
    await tester.ensureVisible(save);
    expect(tester.widget<FilledButton>(find.ancestor(of: save, matching: find.byType(FilledButton))).onPressed, isNull);

    await tester.tap(find.bySemanticsLabel('노루'));
    await tester.pump();
    await tester.tap(save);
    await tester.pumpAndSettle();
    expect(auth.saved.last, {'profile_icon': 'roedeer'});
    expect(find.text(Brand.myMenu.saveError), findsOneWidget);
  });

  testWidgets('구글 화면을 열지 못하면 안내', (tester) async {
    await pumpApp(tester, auth: FakeAuthGateway(opens: false));
    await openMyMenu(tester);
    await tester.tap(find.text(Brand.myMenu.login));
    await tester.pumpAndSettle();
    expect(find.textContaining('구글 로그인을 시작하지 못했어요'), findsOneWidget);
  });
  testWidgets('탈퇴: 확인 창 → 구글 → 돌아오면 진행 창 → 끝 안내, 로그인 전으로', (tester) async {
    final auth = FakeAuthGateway(user: testUser);
    final api = FakeDeleteApi();
    await pumpApp(tester, auth: auth, api: api);
    await openSettings(tester);
    final menu = find.text(Brand.deleteAccount.menu);
    await tester.ensureVisible(menu);
    await tester.tap(menu);
    await tester.pumpAndSettle();
    expect(find.text(Brand.deleteAccount.askTitle), findsOneWidget);
    // 취소하면 아무 일 없음
    await tester.tap(find.text(Brand.deleteAccount.cancel));
    await tester.pumpAndSettle();
    expect(auth.signInCalls, 0);

    await tester.tap(menu);
    await tester.pumpAndSettle();
    await tester.tap(find.descendant(of: find.byType(AlertDialog), matching: find.text(Brand.deleteAccount.confirm)));
    await tester.pumpAndSettle();
    expect(auth.signInCalls, 1);
    expect(find.text(Brand.deleteAccount.askTitle), findsNothing);

    auth.returnFromGoogle();
    await tester.pumpAndSettle();
    expect(api.deletes.single.$2, 'google-token');
    expect(find.text(Brand.deleteAccount.doneTitle), findsOneWidget);
    expect(find.text(Brand.deleteAccount.doneBody), findsOneWidget);
    await tester.tap(find.text(Brand.deleteAccount.doneClose));
    await tester.pumpAndSettle();
    expect(find.text(Brand.deleteAccount.doneTitle), findsNothing);
    expect(find.text(Brand.myMenu.login), findsOneWidget);
  });

  testWidgets('탈퇴 실패: 문구와 다시 시도(구글부터 다시)', (tester) async {
    final auth = FakeAuthGateway(user: testUser);
    await pumpApp(tester, auth: auth, api: FakeDeleteApi(deleteFails: true));
    await openSettings(tester);
    final menu = find.text(Brand.deleteAccount.menu);
    await tester.ensureVisible(menu);
    await tester.tap(menu);
    await tester.pumpAndSettle();
    await tester.tap(find.descendant(of: find.byType(AlertDialog), matching: find.text(Brand.deleteAccount.confirm)));
    await tester.pumpAndSettle();
    auth.returnFromGoogle();
    await tester.pumpAndSettle();
    expect(find.textContaining('(502)'), findsOneWidget);
    await tester.tap(find.text(Brand.deleteAccount.retry));
    await tester.pumpAndSettle();
    expect(auth.signInCalls, 2);
    expect(find.text(Brand.myMenu.logout), findsOneWidget);
  });

  testWidgets('탈퇴 실패 → 다시 시도할 때 구글을 열지 못하면, 창이 그 문구로 다시 뜸', (tester) async {
    final auth = FakeAuthGateway(user: testUser);
    await pumpApp(tester, auth: auth, api: FakeDeleteApi(deleteFails: true));
    await openSettings(tester);
    final menu = find.text(Brand.deleteAccount.menu);
    await tester.ensureVisible(menu);
    await tester.tap(menu);
    await tester.pumpAndSettle();
    await tester.tap(find.descendant(of: find.byType(AlertDialog), matching: find.text(Brand.deleteAccount.confirm)));
    await tester.pumpAndSettle();
    auth.returnFromGoogle();
    await tester.pumpAndSettle();

    auth.opens = false;
    await tester.tap(find.text(Brand.deleteAccount.retry));
    await tester.pumpAndSettle();
    expect(find.textContaining('구글 확인을 시작하지 못했어요'), findsOneWidget);
    expect(find.text(Brand.deleteAccount.retry), findsOneWidget);
  });

  testWidgets('리뷰 관리: 내 리뷰 카드, 없으면 안내, 카드를 누르면 닫고 지도에서 상세', (tester) async {
    final api = FakeApi()..myReviews = [reviewJson(oreumId: 120, body: '억새가 바람에 반짝여요.')];
    await pumpApp(tester, api: api, auth: FakeAuthGateway(user: testUser));
    await openMyMenu(tester);
    await tester.tap(find.text(Brand.myMenu.reviews));
    await tester.pumpAndSettle();
    expect(find.text('억새가 바람에 반짝여요.'), findsOneWidget);
    expect(find.text('12월 4일'), findsOneWidget);
    await tester.tap(find.text('새별'));
    await tester.pumpAndSettle();
    // 리뷰 관리 화면은 닫히고 (상세의 리뷰 칸에는 그 리뷰가 보임)
    expect(find.widgetWithText(AppBar, Brand.myMenu.reviews), findsNothing);
    expect(find.text('길찾기'), findsOneWidget);
  });

  testWidgets('리뷰 관리: 쓴 리뷰가 없으면 안내', (tester) async {
    await pumpApp(tester, auth: FakeAuthGateway(user: testUser));
    await openMyMenu(tester);
    await tester.tap(find.text(Brand.myMenu.reviews));
    await tester.pumpAndSettle();
    expect(find.text(Brand.myMenu.reviewsEmpty), findsOneWidget);
  });
}
