// 내 리뷰 목록 컨트롤러: 로그인한 사람 것만, 다시 불러올 때는 보던 목록을 그대로 두고, 사람이 바뀌면 비웁니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/auth/auth_gateway.dart';
import 'package:jeju_hanbakwi/controllers/auth_controller.dart';
import 'package:jeju_hanbakwi/controllers/my_reviews_controller.dart';

import '../support.dart';

void main() {
  test('로그인 전에는 부르지 않고, 로그인하면 내 리뷰를 읽는다', () async {
    final gateway = FakeAuthGateway();
    final auth = AuthController(gateway)..start();
    final api = FakeApi()..myReviews = [reviewJson(photos: ['https://x/1.jpg'])];
    final reviews = MyReviewsController(api: api, auth: auth);
    await reviews.load();
    expect((reviews.status, api.myReviewCalls), (MyReviewsStatus.idle, 0));

    gateway.login(testUser);
    await Future<void>.delayed(Duration.zero);
    await reviews.load();
    expect(reviews.status, MyReviewsStatus.ready);
    expect((reviews.list.single.oreumId, reviews.list.single.photos.single), (120, 'https://x/1.jpg'));
    reviews.dispose();
    auth.dispose();
  });

  test('처음 불러오기가 실패하면 오류, 보던 목록이 있으면 다시 불러오기가 실패해도 그대로', () async {
    final auth = AuthController(FakeAuthGateway(user: testUser))..start();
    final api = FakeApi()..reviewFail = true;
    final reviews = MyReviewsController(api: api, auth: auth);
    await reviews.load();
    expect(reviews.status, MyReviewsStatus.error);

    api
      ..reviewFail = false
      ..myReviews = [reviewJson()];
    await reviews.load();
    expect(reviews.list, hasLength(1));
    api.reviewFail = true;
    await reviews.load();
    expect((reviews.status, reviews.list.length), (MyReviewsStatus.ready, 1));
    expect(reviews.error, contains('500'));
    reviews.dispose();
    auth.dispose();
  });

  test('다른 사람으로 바뀌면 옛 목록을 비운다', () async {
    final gateway = FakeAuthGateway(user: testUser);
    final auth = AuthController(gateway)..start();
    final api = FakeApi()..myReviews = [reviewJson()];
    final reviews = MyReviewsController(api: api, auth: auth);
    await reviews.load();
    gateway.login(const AuthUser(email: 'other@example.com', token: 'other'));
    await Future<void>.delayed(Duration.zero);
    expect(reviews.status, MyReviewsStatus.idle);
    expect(reviews.list, isEmpty);
    reviews.dispose();
    auth.dispose();
  });
}
