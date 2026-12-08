// 오름 리뷰 (docs/api.md 의 리뷰). 웹에서 같은 모양은 web/src/lib/reviews.ts 의 Review 입니다.

class Review {
  const Review({
    required this.id,
    required this.oreumId,
    required this.nickname,
    required this.profileIcon,
    required this.body,
    required this.photos,
    required this.createdAt,
    required this.updatedAt,
  });

  final int id;
  final int oreumId;

  /// 쓴 사람은 닉네임 · 아이콘으로만 보입니다 (이메일은 서버가 내보내지 않음)
  final String nickname;
  final String profileIcon;
  final String body;

  /// 사진 주소 (공개 보관함)
  final List<String> photos;
  final String createdAt;
  final String updatedAt;

  factory Review.fromJson(Map<String, dynamic> j) => Review(
        id: j['id'] as int,
        oreumId: j['oreum_id'] as int,
        nickname: j['nickname'] as String? ?? '오롬 친구',
        profileIcon: j['profile_icon'] as String? ?? 'dolharubang',
        body: j['body'] as String? ?? '',
        photos: [for (final p in (j['photos'] as List? ?? const [])) p as String],
        createdAt: j['created_at'] as String? ?? '',
        updatedAt: j['updated_at'] as String? ?? '',
      );
}

// ---------- 규칙 (서버 api/services/reviews.py · 웹 lib/reviews.ts 와 같아야 함) ----------
const reviewMin = 10;
const reviewMax = 500;
const photoMaxCount = 3;

/// 줄일 때 긴 변의 길이(px). 서버가 한 장 1MB 까지 받아서 올리기 전에 줄입니다
const photoMaxSide = 1280.0;

/// 공개 리뷰를 한 번에 받는 개수. 맨 아래까지 내리면 다음 묶음을 받습니다 (서버 limit · offset, 웹과 같음)
const reviewPageSize = 30;

/// 리뷰 한 묶음과 그 오름의 리뷰 전체 개수 (서버 머리글 X-Total-Count)
class ReviewPage {
  const ReviewPage(this.list, this.total);
  final List<Review> list;
  final int total;
}

/// 바닥까지 이만큼(px) 남으면 다음 묶음을 받기 시작합니다 (기다림을 줄이려고 닿기 조금 전에)
const reviewLoadAhead = 300.0;

/// 스크롤이 바닥 가까이 왔는지 (extentAfter: 아래로 더 내릴 수 있는 길이)
bool nearListBottom(double extentAfter) => extentAfter < reviewLoadAhead;

/// 아직 받을 리뷰가 남았는지 (받은 개수 < 전체 개수)
bool hasMoreReviews(int loaded, int total) => loaded < total;

/// 받은 묶음을 뒤에 붙입니다. 받는 사이 새 리뷰가 올라와 겹쳐 온 것은 id 로 버리고,
/// 새로 붙은 것이 하나도 없으면 끝으로 보고 전체 개수를 지금 개수로 맞춥니다 — 같은 묶음을 끝없이 다시 받지 않게 (웹 addReviewPage 와 같음)
ReviewPage addReviewPage(List<Review> list, List<Review> page, int total) {
  final seen = {for (final r in list) r.id};
  final fresh = [for (final r in page) if (!seen.contains(r.id)) r];
  final merged = [...list, ...fresh];
  return ReviewPage(merged, fresh.isEmpty ? merged.length : (total > merged.length ? total : merged.length));
}

/// 글이 규칙(앞뒤 빈칸 빼고 10~500자)에 맞지 않으면 보여 줄 문구, 맞으면 null
String? reviewBodyError(String text) {
  final length = text.trim().length;
  return length < reviewMin || length > reviewMax ? '리뷰는 $reviewMin~$reviewMax자로 써 주세요.' : null;
}

/// 사진을 몇 장 더 넣을 수 있는지 (남길 사진 + 새 사진이 3장까지)
int photosLeft(int kept, int added) => (photoMaxCount - kept - added).clamp(0, photoMaxCount);

/// 고친 적이 있는지 — 서버는 처음 쓸 때 두 시각을 같게 둡니다
bool isEdited(Review r) {
  final created = DateTime.tryParse(r.createdAt);
  final updated = DateTime.tryParse(r.updatedAt);
  return created != null && updated != null && updated.isAfter(created);
}

/// 쓰기 · 고치기에 보낼 것: 글, 남길 기존 사진 주소, 새로 올릴 사진(줄인 JPEG 바이트)
class ReviewDraft {
  const ReviewDraft({required this.body, this.keep = const [], this.photos = const []});
  final String body;
  final List<String> keep;
  final List<List<int>> photos;
}
