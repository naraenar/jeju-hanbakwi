// 목록 탭 안의 "완등한 오름" 탭과 마이 메뉴 "리뷰 관리"의 내 리뷰 목록 (웹 마이페이지의 MySummitList · MyReviewList).
// 줄을 누르면 지도 탭으로 옮겨 그 오름 상세를 엽니다. 완등 취소는 상세의 완등 버튼에서, 리뷰 고치기 · 지우기는 카드 아래에서 합니다.

import 'package:material_ui/material_ui.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/my_reviews_controller.dart';
import '../controllers/oreums_controller.dart';
import '../controllers/summits_controller.dart';
import '../models/oreum.dart';
import '../models/review.dart';
import '../models/summit.dart';
import '../theme.dart';
import 'review_form.dart';
import 'state_views.dart';

const _text = Brand.list;

/// 로그인 전 안내 + 구글로 로그인
class _LoginFirst extends StatelessWidget {
  const _LoginFirst({required this.message});
  final String message;

  @override
  Widget build(BuildContext context) => _Page(children: [
        EmptyCard(
          message: message,
          child: FilledButton.icon(
            onPressed: AppScope.of(context).auth.signIn,
            icon: const Icon(Icons.login, size: 18),
            label: Text(_text.login),
          ),
        ),
      ]);
}

/// 탭 하나의 쪽: 가운데 정렬한 세로 목록
class _Page extends StatelessWidget {
  const _Page({required this.children});
  final List<Widget> children;

  @override
  Widget build(BuildContext context) => ListView(
        padding: const EdgeInsets.all(16),
        // 감싸는 칸에도 같은 key: Flutter 는 같은 줄(형제)끼리만 key 를 비교하므로, 감싼 쪽에 없으면 카드의 key 가 쓸모없어집니다
        children: [for (final c in children) CenteredBody(key: c.key, child: c)],
      );
}

Widget _loading() => const Padding(padding: EdgeInsets.all(32), child: Center(child: CircularProgressIndicator()));

Oreum? _find(List<Oreum> oreums, int id) {
  for (final o in oreums) {
    if (o.id == id) return o;
  }
  return null;
}

/// "완등한 오름": 최근에 완등한 순으로 이름 · 지역 · 완등한 날
class MySummitsTab extends StatelessWidget {
  const MySummitsTab({super.key, required this.oreums});
  final OreumsController oreums;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final summits = scope.summits;
    return ListenableBuilder(
      listenable: Listenable.merge([summits, oreums]),
      builder: (context, _) {
        if (!summits.loggedIn) return _LoginFirst(message: _text.summitsLogin);
        if (summits.status == SummitStatus.error) {
          return _Page(children: [LoadError(message: summits.error ?? '', onRetry: summits.load)]);
        }
        if (summits.status != SummitStatus.ready) return _loading();
        if (summits.list.isEmpty) return _Page(children: [EmptyCard(message: _text.summitsEmpty)]);
        return _Page(children: [
          for (final s in summits.list)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: _SummitRow(summit: s, oreum: _find(oreums.oreums, s.oreumId), onOpen: scope.shell.open),
            ),
        ]);
      },
    );
  }
}

class _SummitRow extends StatelessWidget {
  const _SummitRow({required this.summit, required this.oreum, required this.onOpen});
  final Summit summit;
  final Oreum? oreum;
  final void Function(List<int> ids) onOpen;

  @override
  Widget build(BuildContext context) {
    final o = oreum;
    final sub = [if (o != null) o.region, summitDateText(summit.createdAt, withYear: true)].where((t) => t.isNotEmpty).join(' · ');
    return _Card(
      onTap: o == null ? null : () => onOpen([o.id]),
      child: Row(children: [
        // 지도 깃발 · 상세 완등 버튼과 같은 동백꽃 빨강 깃발
        const Icon(Icons.flag, size: 22, color: AppColors.camellia),
        const SizedBox(width: 12),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(o?.name ?? _text.unknownOreum, maxLines: 1, overflow: TextOverflow.ellipsis, style: displayText(AppText.cardTitle)),
            Text(sub, style: bodyText(AppText.caption, color: AppColors.soil600)),
          ]),
        ),
        if (o != null) const Icon(Icons.chevron_right, color: AppColors.soil500),
      ]),
    );
  }
}

/// 내 리뷰: 최신순 리뷰 카드. 열 때마다 다시 불러옵니다(완등을 취소하면 그 리뷰가 지워지므로)
class MyReviewsView extends StatefulWidget {
  const MyReviewsView({super.key, required this.oreums});
  final OreumsController oreums;

  @override
  State<MyReviewsView> createState() => _MyReviewsViewState();
}

class _MyReviewsViewState extends State<MyReviewsView> {
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    // 그리는 도중에 알림이 가지 않게 다음 틈에 부릅니다
    final reviews = AppScope.of(context).myReviews;
    Future.microtask(reviews.load);
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final reviews = scope.myReviews;
    return ListenableBuilder(
      listenable: Listenable.merge([reviews, widget.oreums]),
      builder: (context, _) {
        // 로그아웃하면 마이 메뉴가 이 화면을 닫습니다
        if (!reviews.loggedIn) return const SizedBox.shrink();
        if (reviews.status == MyReviewsStatus.idle) Future.microtask(reviews.load);
        if (reviews.status == MyReviewsStatus.error) {
          return _Page(children: [LoadError(message: reviews.error ?? '', onRetry: reviews.load)]);
        }
        if (reviews.status != MyReviewsStatus.ready) return _loading();
        if (reviews.list.isEmpty) return _Page(children: [EmptyCard(message: Brand.myMenu.reviewsEmpty)]);
        return _Page(children: [
          for (final r in reviews.list)
            Padding(
              // 카드마다 고치는 중 · 쓰던 글을 들고 있어서, 리뷰 번호로 묶어 둡니다.
              // 없으면 위 카드를 지웠을 때 "몇 번째 자리"의 상태가 아래 카드로 옮겨 가 엉뚱한 오름에 저장될 수 있습니다
              key: ValueKey(r.id),
              padding: const EdgeInsets.only(bottom: 12),
              child: _ReviewCard(
                review: r,
                oreum: _find(widget.oreums.oreums, r.oreumId),
                // 마이 메뉴 위에 연 화면이라 먼저 닫고 지도 탭에서 상세를 엽니다.
                // pop 이 아니라 이 화면을 콕 집어 뺍니다 — 곧바로 올라오는 상세 시트를 대신 닫지 않게
                onOpen: (ids) {
                  final route = ModalRoute.of(context);
                  if (route != null) Navigator.of(context).removeRoute(route);
                  scope.shell.open(ids);
                },
              ),
            ),
        ]);
      },
    );
  }
}

/// 리뷰 관리의 카드 한 개: 누르면 지도에서 그 오름, 아래 고치기 · 지우기. 고치기는 그 자리에 쓰기 칸을 엽니다 (웹 MyReviewList 와 같음)
class _ReviewCard extends StatefulWidget {
  const _ReviewCard({required this.review, required this.oreum, required this.onOpen});
  final Review review;
  final Oreum? oreum;
  final void Function(List<int> ids) onOpen;

  @override
  State<_ReviewCard> createState() => _ReviewCardState();
}

class _ReviewCardState extends State<_ReviewCard> {
  bool _editing = false;
  String? _error;

  Future<void> _remove(MyReviewsController reviews) async {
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
    // 성공하면 이 카드가 목록에서 사라집니다
    final failed = await reviews.remove(widget.review.oreumId);
    if (mounted) setState(() => _error = failed);
  }

  @override
  Widget build(BuildContext context) {
    const text = Brand.review;
    final reviews = AppScope.of(context).myReviews;
    final review = widget.review;
    final o = widget.oreum;
    if (_editing) {
      return ReviewForm(
        initial: review,
        busy: reviews.busy,
        onCancel: () => setState(() => _editing = false),
        onSave: (draft) async {
          final failed = await reviews.save(review.oreumId, draft);
          if (failed == null && mounted) setState(() => _editing = false);
          return failed;
        },
      );
    }
    return _Card(
      onTap: o == null ? null : () => widget.onOpen([o.id]),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        // 다 내 것이라 쓴 사람 대신 오름 이름을 제목으로 (웹과 같음). 날짜는 짧게
        Row(children: [
          Expanded(
            child: Text(o?.name ?? _text.unknownOreum, maxLines: 1, overflow: TextOverflow.ellipsis, style: displayText(AppText.cardTitle)),
          ),
          Text('${summitDateText(review.createdAt)}${isEdited(review) ? ' · ${text.edited}' : ''}',
              style: bodyText(AppText.caption, color: AppColors.soil600)),
        ]),
        const SizedBox(height: 6),
        Text(review.body, style: bodyText(AppText.body, color: AppColors.soil800)),
        if (review.photos.isNotEmpty) ...[
          const SizedBox(height: 10),
          Wrap(spacing: 8, runSpacing: 8, children: [
            for (final url in review.photos)
              ClipRRect(
                borderRadius: BorderRadius.circular(AppRadius.inner),
                child: Image.network(
                  url,
                  width: 72,
                  height: 72,
                  fit: BoxFit.cover,
                  // 사진을 못 받아도 카드는 그대로
                  errorBuilder: (_, _, _) => Container(
                    width: 72,
                    height: 72,
                    color: AppColors.soil100,
                    child: const Icon(Icons.image_not_supported, color: AppColors.soil500),
                  ),
                ),
              ),
          ]),
        ],
        const Divider(height: 20, color: AppColors.soil100),
        Row(mainAxisAlignment: MainAxisAlignment.end, children: [
          TextButton(
            onPressed: reviews.busy
                ? null
                : () => setState(() {
                      _editing = true;
                      _error = null;
                    }),
            style: TextButton.styleFrom(foregroundColor: AppColors.soil800),
            child: Text(text.edit),
          ),
          TextButton(
            onPressed: reviews.busy ? null : () => _remove(reviews),
            style: TextButton.styleFrom(foregroundColor: AppColors.error),
            child: Text(text.remove),
          ),
        ]),
        if (_error != null) Text(_error!, style: bodyText(AppText.caption, color: AppColors.error)),
      ]),
    );
  }
}

/// 목록 줄과 같은 흰 카드 (list_screen.dart 의 _ResultRow 모양)
class _Card extends StatelessWidget {
  const _Card({required this.child, required this.onTap});
  final Widget child;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) => Material(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(AppRadius.card),
        elevation: 1,
        shadowColor: const Color(0x442F2418),
        child: InkWell(
          borderRadius: BorderRadius.circular(AppRadius.card),
          onTap: onTap,
          child: Padding(padding: const EdgeInsets.all(16), child: child),
        ),
      );
}
