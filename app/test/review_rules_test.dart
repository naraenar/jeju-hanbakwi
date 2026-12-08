// 리뷰 규칙 (lib/models/review.dart): 글 10~500자, 사진 3장, 고친 적이 있는지.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/review.dart';

import 'support.dart';

void main() {
  test('글은 앞뒤 빈칸을 빼고 10~500자', () {
    expect(reviewBodyError('   짧아요   '), '리뷰는 10~500자로 써 주세요.');
    expect(reviewBodyError('억새가 바람에 반짝여요.'), isNull);
    expect(reviewBodyError('가' * 501), isNotNull);
  });

  test('사진은 남길 것 + 새것 합쳐 3장까지', () {
    expect(photosLeft(0, 0), 3);
    expect(photosLeft(2, 1), 0);
    expect(photosLeft(3, 2), 0);
  });

  test('고친 적이 있는지: 고친 시각이 쓴 시각보다 뒤면', () {
    final r = Review.fromJson(reviewJson());
    expect(isEdited(r), isFalse);
    expect(isEdited(Review.fromJson({...reviewJson(), 'updated_at': '2026-12-05T03:00:00+00:00'})), isTrue);
  });

  group('리뷰 나눠 받기 (hasMoreReviews · addReviewPage, 웹과 같음)', () {
    Review r(int id) => Review.fromJson(reviewJson(id: id));
    List<int> ids(ReviewPage p) => [for (final x in p.list) x.id];

    test('받은 개수가 전체보다 적으면 더 있다', () {
      expect(hasMoreReviews(30, 75), isTrue);
      expect(hasMoreReviews(75, 75), isFalse);
      expect(hasMoreReviews(0, 0), isFalse);
    });

    test('다음 묶음을 뒤에 붙이고, 겹쳐 온 것은 버린다', () {
      final p = addReviewPage([r(5), r(4)], [r(4), r(3)], 6);
      expect(ids(p), [5, 4, 3]);
      expect(p.total, 6);
    });

    test('새로 붙은 것이 없으면 끝으로 본다', () {
      expect(addReviewPage([r(5), r(4)], [r(4)], 9).total, 2);
      expect(addReviewPage([r(5)], const [], 3).total, 1);
    });
  });
}
