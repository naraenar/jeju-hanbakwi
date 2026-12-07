// 오름 하나의 리뷰 컨트롤러: 공개 목록 · 내 리뷰, 완등해야 쓰기, 쓰면 맨 앞, 지우면 빠짐, 완등이 바뀌면 다시 불러오기.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/auth_controller.dart';
import 'package:jeju_hanbakwi/controllers/reviews_controller.dart';
import 'package:jeju_hanbakwi/controllers/summits_controller.dart';
import 'package:jeju_hanbakwi/models/review.dart';
import 'package:jeju_hanbakwi/models/summit.dart';

import '../support.dart';

Future<void> settle() => Future<void>.delayed(Duration.zero);

void main() {
  test('로그인 전: 공개 목록만, 쓸 수 없음', () async {
    final auth = AuthController(FakeAuthGateway())..start();
    final api = FakeApi()..otherReviews = [reviewJson(id: 1, nickname: '바람')];
    final summits = SummitsController(api: api, auth: auth);
    final reviews = ReviewsController(api: api, auth: auth, summits: summits, oreumId: 120);
    await settle();
    expect(reviews.status, ReviewsStatus.ready);
    expect((reviews.list.single.nickname, reviews.mine, reviews.canWrite), ('바람', null, false));
    reviews.dispose();
    summits.dispose();
    auth.dispose();
  });

  test('완등하면 쓰기 → 맨 앞 · 내 리뷰, 고치면 그 자리, 지우면 빠짐', () async {
    final auth = AuthController(FakeAuthGateway(user: testUser))..start();
    final api = FakeApi()
      ..summits = [const Summit(oreumId: 120, createdAt: '2026-12-04T03:00:00+00:00')]
      ..otherReviews = [reviewJson(id: 1, nickname: '바람')];
    final summits = SummitsController(api: api, auth: auth);
    final reviews = ReviewsController(api: api, auth: auth, summits: summits, oreumId: 120);
    await settle();
    await settle();
    expect(reviews.canWrite, isTrue);

    expect(await reviews.save(const ReviewDraft(body: '정상 바람이 시원해요.')), isNull);
    expect(reviews.list.first.body, '정상 바람이 시원해요.');
    expect(reviews.mine?.body, '정상 바람이 시원해요.');
    expect(await reviews.save(const ReviewDraft(body: '다시 가도 좋아요 정말로.')), isNull);
    expect((reviews.list.length, reviews.list.first.body), (2, '다시 가도 좋아요 정말로.'));

    expect(await reviews.remove(), isNull);
    expect((reviews.mine, reviews.list.length), (null, 1));
    reviews.dispose();
    summits.dispose();
    auth.dispose();
  });

  test('저장 실패는 서버 문구, 완등을 취소하면 다시 불러와 쓸 수 없게', () async {
    final auth = AuthController(FakeAuthGateway(user: testUser))..start();
    final api = FakeApi()..summits = [const Summit(oreumId: 120, createdAt: '2026-12-04T03:00:00+00:00')];
    final summits = SummitsController(api: api, auth: auth);
    final reviews = ReviewsController(api: api, auth: auth, summits: summits, oreumId: 120);
    await settle();
    await settle();
    api.reviewFail = true;
    expect(await reviews.save(const ReviewDraft(body: '정상 바람이 시원해요.')), '사진을 올리지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    api.reviewFail = false;

    await summits.toggle(120);
    await settle();
    expect(reviews.canWrite, isFalse);
    expect(reviews.status, ReviewsStatus.ready);
    reviews.dispose();
    summits.dispose();
    auth.dispose();
  });
}
