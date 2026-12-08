// 오름 상세의 리뷰 칸 · 쓰기 칸 · 리뷰 관리 고치기 · 지우기 (가짜 서버).

import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/models/review.dart';
import 'package:jeju_hanbakwi/models/summit.dart';
import 'package:jeju_hanbakwi/widgets/review_form.dart';
import 'package:material_ui/material_ui.dart';

import '../support.dart';
import 'screen_support.dart';

Future<void> openSaebyeol(WidgetTester tester) async {
  await tester.tap(find.bySemanticsLabel(RegExp('^애월읍 오름')));
  await tester.pumpAndSettle();
  await tester.tap(find.bySemanticsLabel('새별 (쉬움)'));
  await tester.pumpAndSettle();
}

/// 상세 시트 안에서 보이게 끌어올린 뒤 누르기
Future<void> tapIn(WidgetTester tester, Finder finder) async {
  await tester.ensureVisible(finder);
  await tester.pumpAndSettle();
  await tester.tap(finder);
  await tester.pumpAndSettle();
}

const summited = Summit(oreumId: 120, createdAt: '2026-12-04T03:00:00+00:00');

void main() {
  testWidgets('로그인 전: 모두의 리뷰와 "로그인하고 완등하면" 안내', (tester) async {
    final api = FakeApi()..otherReviews = [reviewJson(id: 1, nickname: '바람', body: '노을이 정말 예뻤어요.')];
    await pumpApp(tester, api: api);
    await openSaebyeol(tester);
    await tester.ensureVisible(find.text('노을이 정말 예뻤어요.'));
    expect(find.text(Brand.review.needLogin), findsOneWidget);
    expect(find.text('바람'), findsOneWidget);
  });

  testWidgets('리뷰 개수는 전체 개수, 처음 30개 → 맨 아래까지 내리면 다음 묶음', (tester) async {
    final api = FakeApi()
      ..otherReviews = [
        for (var i = 1; i <= 35; i++) reviewJson(id: i, nickname: '사람$i', body: '$i번째 다녀온 이야기예요.'),
      ];
    await pumpApp(tester, api: api);
    await openSaebyeol(tester);
    expect(find.text('리뷰 35', findRichText: true), findsOneWidget);
    expect(api.reviewPageOffsets, [0]);
    expect(find.text('31번째 다녀온 이야기예요.', skipOffstage: false), findsNothing);

    // 시트 목록을 맨 아래까지 내리면 31~35번째를 받아 붙임
    await tester.scrollUntilVisible(find.text('35번째 다녀온 이야기예요.'), 400, scrollable: find.byType(Scrollable).last);
    await tester.pumpAndSettle();
    expect(api.reviewPageOffsets, [0, 30]);
    expect(find.text('35번째 다녀온 이야기예요.'), findsOneWidget);
  });

  testWidgets('완등 전에는 안내, 리뷰가 없으면 없다는 안내', (tester) async {
    await pumpApp(tester, auth: FakeAuthGateway(user: testUser));
    await openSaebyeol(tester);
    await tester.ensureVisible(find.text(Brand.review.empty));
    expect(find.text(Brand.review.needSummit), findsOneWidget);
  });

  testWidgets('완등하면 쓰기: 짧으면 규칙 안내, 올리면 내 리뷰 → 고치기 → 지우기(묻고)', (tester) async {
    final api = FakeApi()..summits = [summited];
    await pumpApp(tester, api: api, auth: FakeAuthGateway(user: testUser));
    await openSaebyeol(tester);
    await tapIn(tester, find.text(Brand.review.write));

    await tester.enterText(find.byType(TextField).last, '짧아요');
    await tapIn(tester, find.text(Brand.review.save));
    expect(find.text('리뷰는 10~500자로 써 주세요.'), findsOneWidget);
    expect(api.reviewCalls, isEmpty);

    await tester.enterText(find.byType(TextField).last, '억새가 바람에 반짝여요.');
    await tapIn(tester, find.text(Brand.review.save));
    expect(api.reviewCalls, ['PUT 120']);
    expect(find.text(Brand.review.mine), findsOneWidget);
    expect(find.text('억새가 바람에 반짝여요.'), findsOneWidget);
    expect(find.text(Brand.review.write), findsNothing);

    await tapIn(tester, find.text(Brand.review.edit));
    await tester.enterText(find.byType(TextField).last, '다시 가도 좋아요 정말로.');
    await tapIn(tester, find.text(Brand.review.save));
    expect(find.textContaining('고침'), findsOneWidget);

    await tapIn(tester, find.text(Brand.review.remove));
    expect(find.text(Brand.review.removeAsk), findsOneWidget);
    await tester.tap(find.descendant(of: find.byType(AlertDialog), matching: find.text(Brand.review.removeYes)));
    await tester.pumpAndSettle();
    expect(api.reviewCalls.last, 'DELETE 120');
    expect(find.text(Brand.review.write), findsOneWidget);
  });

  testWidgets('쓰기 칸에 초점이 가면 자판에 가리지 않게 시트가 자판 위로 올라감', (tester) async {
    final api = FakeApi()..summits = [summited];
    await pumpApp(tester, api: api, auth: FakeAuthGateway(user: testUser));
    await openSaebyeol(tester);
    await tapIn(tester, find.text(Brand.review.write));

    // 실제 폰처럼 칸에 초점이 먼저 가고, 그다음 자판이 올라옵니다
    await tester.showKeyboard(find.byType(TextField).last);
    const keyboard = 300.0;
    tester.view.viewInsets = FakeViewPadding(bottom: keyboard * tester.view.devicePixelRatio);
    addTearDown(tester.view.resetViewInsets);
    await tester.pumpAndSettle();

    final screenHeight = tester.view.physicalSize.height / tester.view.devicePixelRatio;
    final field = tester.getRect(find.byType(TextField).last);
    expect(field.bottom, lessThanOrEqualTo(screenHeight - keyboard));
  });

  testWidgets('쓰기 칸: 사진은 3장까지, 빼기, 저장할 때 남길 사진 · 새 사진을 함께', (tester) async {
    ReviewDraft? sent;
    final asked = <int>[];
    final photo = Uint8List.fromList(transparentPng);
    await tester.pumpWidget(MaterialApp(
      home: Scaffold(
        body: SingleChildScrollView(
          child: ReviewForm(
            initial: Review.fromJson(reviewJson(photos: ['https://x/old.jpg'])),
            busy: false,
            onCancel: () {},
            onSave: (draft) async {
              sent = draft;
              return null;
            },
            pickPhotos: (max) async {
              asked.add(max);
              return [photo, photo, photo];
            },
          ),
        ),
      ),
    ));
    await tester.tap(find.text(Brand.review.addPhoto));
    await tester.pumpAndSettle();
    // 기존 1장이 있으니 2장까지만 받고, 3장이 차면 추가 칸이 사라짐
    expect(asked, [2]);
    expect(find.text(Brand.review.addPhoto), findsNothing);
    await tester.tap(find.byTooltip(Brand.review.removePhoto).first);
    await tester.pumpAndSettle();
    expect(find.text(Brand.review.addPhoto), findsOneWidget);

    await tester.tap(find.text(Brand.review.save));
    await tester.pumpAndSettle();
    expect(sent!.keep, isEmpty);
    expect(sent!.photos, hasLength(2));
  });

  testWidgets('리뷰 관리: 고치기 · 지우기', (tester) async {
    final api = FakeApi()
      ..summits = [summited]
      ..myReviews = [reviewJson(oreumId: 120, body: '억새가 바람에 반짝여요.')];
    await pumpApp(tester, api: api, auth: FakeAuthGateway(user: testUser));
    await tester.tap(find.text(Brand.tabs.my));
    await tester.pumpAndSettle();
    await tester.tap(find.text(Brand.myMenu.reviews));
    await tester.pumpAndSettle();

    await tester.tap(find.text(Brand.review.edit));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), '다시 가도 좋아요 정말로.');
    await tester.tap(find.text(Brand.review.save));
    await tester.pumpAndSettle();
    expect(find.text('다시 가도 좋아요 정말로.'), findsOneWidget);

    await tester.tap(find.text(Brand.review.remove));
    await tester.pumpAndSettle();
    await tester.tap(find.descendant(of: find.byType(AlertDialog), matching: find.text(Brand.review.removeYes)));
    await tester.pumpAndSettle();
    expect(api.reviewCalls, ['PUT 120', 'DELETE 120']);
    expect(find.text(Brand.myMenu.reviewsEmpty), findsOneWidget);
  });

  testWidgets('리뷰 관리: 두 번째를 고치는 중에 첫 번째를 지워도, 쓰던 글은 두 번째 오름에 저장', (tester) async {
    final api = FakeApi()
      ..myReviews = [
        reviewJson(id: 1, oreumId: 120, body: '첫 번째 리뷰예요 새별.'),
        reviewJson(id: 2, oreumId: 300, body: '두 번째 리뷰예요 성산.'),
        reviewJson(id: 3, oreumId: 86, body: '세 번째 리뷰예요 다랑쉬.'),
      ];
    await pumpApp(tester, api: api, auth: FakeAuthGateway(user: testUser));
    await tester.tap(find.text(Brand.tabs.my));
    await tester.pumpAndSettle();
    await tester.tap(find.text(Brand.myMenu.reviews));
    await tester.pumpAndSettle();

    await tapIn(tester, find.text(Brand.review.edit).at(1));
    await tester.enterText(find.byType(TextField), '성산을 고쳐 쓰는 중이에요.');
    await tapIn(tester, find.text(Brand.review.remove).first);
    await tester.tap(find.descendant(of: find.byType(AlertDialog), matching: find.text(Brand.review.removeYes)));
    await tester.pumpAndSettle();

    // 세 번째 카드는 그대로 보이고, 쓰던 글은 두 번째(성산) 칸에 남아 있음
    expect(find.text('세 번째 리뷰예요 다랑쉬.'), findsOneWidget);
    expect(find.text('성산을 고쳐 쓰는 중이에요.'), findsOneWidget);
    await tapIn(tester, find.text(Brand.review.save));
    expect(api.reviewCalls, ['DELETE 120', 'PUT 300']);
  });
}
