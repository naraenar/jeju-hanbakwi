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
