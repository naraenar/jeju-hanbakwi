// 리뷰 한 개 (웹 components/ReviewCard.tsx 와 같은 일): 쓴 사람(아이콘 · 닉네임) · 날짜 · 글 · 사진(최대 3장).
// 사진을 누르면 크게 봅니다. 내 리뷰면 연두 바탕에 "내 리뷰" 표시, 아래에 고치기 · 지우기 칸(footer)을 붙입니다.

import 'package:material_ui/material_ui.dart';

import '../brand.dart';
import '../models/review.dart';
import '../models/summit.dart';
import '../theme.dart';
import 'profile_icon.dart';

class ReviewCard extends StatelessWidget {
  const ReviewCard({super.key, required this.review, this.mine = false, this.heading, this.footer});
  final Review review;
  final bool mine;

  /// 주면 쓴 사람 대신 이 제목 — 리뷰 관리 목록은 다 내 것이라 오름 이름을 씀
  final String? heading;
  final Widget? footer;

  @override
  Widget build(BuildContext context) {
    const text = Brand.review;
    // 날짜는 한국 시각으로(완등 날짜와 같은 모양), 고쳤으면 "· 고침"
    final date = '${summitDateText(review.createdAt)}${isEdited(review) ? ' · ${text.edited}' : ''}';
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: mine ? AppColors.green100 : AppColors.soil100,
        borderRadius: BorderRadius.circular(AppRadius.card),
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          if (heading == null) ...[ProfileIcon(icon: review.profileIcon, size: 36), const SizedBox(width: 10)],
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                Flexible(
                  child: Text(heading ?? review.nickname,
                      maxLines: 1, overflow: TextOverflow.ellipsis, style: displayText(heading == null ? AppText.body : AppText.cardTitle)),
                ),
                if (mine && heading == null) ...[
                  const SizedBox(width: 6),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                    decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(AppRadius.pill)),
                    child: Text(text.mine, style: displayText(AppText.caption, color: AppColors.green800)),
                  ),
                ],
              ]),
              Text(date, style: bodyText(AppText.caption, color: AppColors.soil600)),
            ]),
          ),
        ]),
        const SizedBox(height: 10),
        Text(review.body, style: bodyText(AppText.body, color: AppColors.soil800)),
        if (review.photos.isNotEmpty) ...[
          const SizedBox(height: 12),
          // 세 칸으로 나눈 정사각형 (사진이 적어도 한 칸 크기는 같게)
          Row(children: [
            for (var i = 0; i < photoMaxCount; i++) ...[
              if (i > 0) const SizedBox(width: 8),
              Expanded(
                child: i < review.photos.length
                    ? AspectRatio(aspectRatio: 1, child: _Photo(url: review.photos[i]))
                    : const SizedBox.shrink(),
              ),
            ],
          ]),
        ],
        if (footer != null) footer!,
      ]),
    );
  }
}

class _Photo extends StatelessWidget {
  const _Photo({required this.url});
  final String url;

  @override
  Widget build(BuildContext context) => GestureDetector(
        onTap: () => showDialog<void>(
          context: context,
          builder: (context) => Dialog(
            insetPadding: const EdgeInsets.all(12),
            clipBehavior: Clip.antiAlias,
            child: GestureDetector(
              onTap: () => Navigator.pop(context),
              // 두 손가락으로 벌려 크게
              child: InteractiveViewer(child: Image.network(url, fit: BoxFit.contain)),
            ),
          ),
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(AppRadius.inner),
          child: Image.network(
            url,
            fit: BoxFit.cover,
            // 사진을 못 받아도 카드는 그대로
            errorBuilder: (_, _, _) => Container(
              color: AppColors.soil200,
              child: const Icon(Icons.image_not_supported, color: AppColors.soil500),
            ),
          ),
        ),
      );
}
