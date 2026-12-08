// 오름 상세 아래의 "리뷰" 칸 (웹 components/ReviewSection.tsx 와 같은 일):
// 내 리뷰 쓰기 · 고치기 · 지우기와 모두의 리뷰 목록. 상태와 저장은 controllers/reviews_controller.dart.
// 로그인 전 · 완등 전 · 불러오는 중 · 없음 · 오류를 각각 보여 줍니다.

import 'package:material_ui/material_ui.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/reviews_controller.dart';
import '../models/review.dart';
import '../theme.dart';
import 'review_card.dart';
import 'review_form.dart';

class ReviewSection extends StatefulWidget {
  const ReviewSection({super.key, required this.oreumId, this.pickPhotos = pickPhotosFromGallery});
  final int oreumId;
  final PhotoPicker pickPhotos;

  @override
  State<ReviewSection> createState() => _ReviewSectionState();
}

class _ReviewSectionState extends State<ReviewSection> {
  ReviewsController? _reviews;
  bool _editing = false;
  String? _actionError;

  /// 이 칸을 품은 스크롤(상세 시트의 목록). 바닥 가까이 오면 다음 리뷰 30개를 받습니다
  ScrollPosition? _position;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final position = Scrollable.maybeOf(context)?.position;
    if (position != _position) {
      _position?.removeListener(_checkBottom);
      _position = position?..addListener(_checkBottom);
    }
    if (_reviews != null) return;
    final scope = AppScope.of(context);
    _reviews = ReviewsController(api: scope.api, auth: scope.auth, summits: scope.summits, oreumId: widget.oreumId);
  }

  @override
  void dispose() {
    _position?.removeListener(_checkBottom);
    _reviews?.dispose();
    super.dispose();
  }

  /// 바닥 가까이면 다음 묶음 (받는 중 · 더 없음은 컨트롤러가 막음). 실패했으면 버튼으로만 다시 받습니다
  void _checkBottom() {
    final position = _position;
    final reviews = _reviews;
    if (position == null || reviews == null || !position.hasContentDimensions || reviews.moreError != null) return;
    if (nearListBottom(position.extentAfter)) reviews.loadMore();
  }

  Future<void> _remove() async {
    const text = Brand.review;
    final yes = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        content: Text(text.removeAsk, style: bodyText(AppText.body, color: AppColors.soil800)),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context, false), child: Text(text.removeNo)),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            style: TextButton.styleFrom(foregroundColor: AppColors.error),
            child: Text(text.removeYes),
          ),
        ],
      ),
    );
    if (yes != true || !mounted) return;
    final failed = await _reviews!.remove();
    if (mounted) setState(() => _actionError = failed);
  }

  @override
  Widget build(BuildContext context) {
    const text = Brand.review;
    final reviews = _reviews!;
    return ListenableBuilder(
      listenable: reviews,
      builder: (context, _) {
        final ready = reviews.status == ReviewsStatus.ready;
        // 받은 30개가 화면을 다 채우지 못하면 스크롤이 일어나지 않으므로, 그린 뒤 한 번 더 바닥을 확인합니다
        if (reviews.hasMore && !reviews.loadingMore) WidgetsBinding.instance.addPostFrameCallback((_) => _checkBottom());
        final mine = reviews.mine;
        // 완등을 취소해 쓸 수 없게 되면 쓰던 칸은 접습니다
        final editing = _editing && reviews.canWrite;
        return Container(
          margin: const EdgeInsets.only(top: 24),
          padding: const EdgeInsets.only(top: 20),
          decoration: const BoxDecoration(border: Border(top: BorderSide(color: AppColors.soil200, width: 2))),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Text.rich(
              TextSpan(children: [
                TextSpan(text: text.title),
                if (ready) TextSpan(text: ' ${reviews.total}', style: displayText(AppText.cardTitle, color: AppColors.soil600)),
              ]),
              style: displayText(AppText.cardTitle),
            ),
            const SizedBox(height: 12),
            // 내 자리: 쓸 수 있는지에 따라 안내 · 쓰기 버튼 · 쓰기 칸
            if (!reviews.loggedIn)
              _note(text.needLogin)
            else if (!reviews.summited)
              _note(text.needSummit)
            else if (ready && editing)
              ReviewForm(
                initial: mine,
                busy: reviews.busy,
                pickPhotos: widget.pickPhotos,
                onCancel: () => setState(() => _editing = false),
                onSave: (draft) async {
                  final failed = await reviews.save(draft);
                  if (failed == null && mounted) setState(() => _editing = false);
                  return failed;
                },
              )
            else if (ready && mine == null)
              OutlinedButton.icon(
                onPressed: () => setState(() {
                  _editing = true;
                  _actionError = null;
                }),
                icon: const Icon(Icons.edit, size: 16),
                label: Text(text.write),
              ),
            const SizedBox(height: 12),
            // 모두의 리뷰 (내 리뷰는 맨 위, 고치는 중이면 목록에서 잠깐 뺌)
            ..._list(reviews, editing),
          ]),
        );
      },
    );
  }

  Widget _note(String message) => Text(message, style: bodyText(AppText.caption, color: AppColors.soil600));

  Widget _box(Widget child) => Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(color: AppColors.soil100, borderRadius: BorderRadius.circular(AppRadius.card)),
        child: child,
      );

  List<Widget> _list(ReviewsController reviews, bool editing) {
    const text = Brand.review;
    switch (reviews.status) {
      case ReviewsStatus.loading:
        return [_box(Text(text.loading, textAlign: TextAlign.center, style: bodyText(AppText.caption, color: AppColors.soil600)))];
      case ReviewsStatus.error:
        return [
          _box(Column(children: [
            Text(reviews.error ?? '', textAlign: TextAlign.center, style: bodyText(AppText.caption, color: AppColors.error)),
            const SizedBox(height: 8),
            OutlinedButton.icon(onPressed: reviews.load, icon: const Icon(Icons.refresh, size: 16), label: Text(text.retry)),
          ])),
        ];
      case ReviewsStatus.ready:
        if (reviews.list.isEmpty) {
          return [_box(Text(text.empty, textAlign: TextAlign.center, style: bodyText(AppText.caption, color: AppColors.soil600)))];
        }
        final mine = reviews.mine;
        return [
          if (mine != null && !editing)
            ReviewCard(
              review: mine,
              mine: true,
              footer: reviews.canWrite ? _mineFooter(reviews) : null,
            ),
          for (final r in reviews.list)
            if (r.id != mine?.id) ...[const SizedBox(height: 12), ReviewCard(review: r)],
          // 다음 묶음: 받는 중 문구, 실패하면 다시 불러오기
          if (reviews.loadingMore) ...[
            const SizedBox(height: 12),
            Text(text.loadingMore, textAlign: TextAlign.center, style: bodyText(AppText.caption, color: AppColors.soil600)),
          ],
          if (reviews.moreError != null) ...[
            const SizedBox(height: 12),
            _box(Column(children: [
              Text(reviews.moreError!, textAlign: TextAlign.center, style: bodyText(AppText.caption, color: AppColors.error)),
              const SizedBox(height: 8),
              OutlinedButton.icon(onPressed: reviews.loadMore, icon: const Icon(Icons.refresh, size: 16), label: Text(text.retry)),
            ])),
          ],
        ];
    }
  }

  /// 내 리뷰 아래 고치기 · 지우기
  Widget _mineFooter(ReviewsController reviews) {
    const text = Brand.review;
    return Padding(
      padding: const EdgeInsets.only(top: 8),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        const Divider(color: AppColors.green200),
        Row(mainAxisAlignment: MainAxisAlignment.end, children: [
          TextButton(
            onPressed: reviews.busy
                ? null
                : () => setState(() {
                      _editing = true;
                      _actionError = null;
                    }),
            style: TextButton.styleFrom(foregroundColor: AppColors.soil800),
            child: Text(text.edit),
          ),
          TextButton(
            onPressed: reviews.busy ? null : _remove,
            style: TextButton.styleFrom(foregroundColor: AppColors.error),
            child: Text(text.remove),
          ),
        ]),
        if (_actionError != null) Text(_actionError!, style: bodyText(AppText.caption, color: AppColors.error)),
      ]),
    );
  }
}
