// 오름 상세의 "완등" 도장 버튼 (웹 components/SummitButton.tsx 와 같은 일).
// 누르면 빨간 깃발 도장(완등), 한 번 더 누르면 묻고 취소합니다. 상태와 저장은 controllers/summits_controller.dart 가 합니다.
// 로그인 전에는 "로그인하고 완등 표시하기", 불러오는 중 · 실패도 각각 보여 줍니다.

import 'package:material_ui/material_ui.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/summits_controller.dart';
import '../models/summit.dart';
import '../theme.dart';
import 'felt_paint.dart';

class SummitButton extends StatelessWidget {
  const SummitButton({super.key, required this.oreumId, this.compact = false});
  final int oreumId;

  /// 묶음 카드처럼 좁은 곳: 조금 작게
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final summits = scope.summits;
    const text = Brand.summit;
    final height = compact ? 44.0 : 52.0;
    return ListenableBuilder(
      listenable: summits,
      builder: (context, _) {
        if (!summits.loggedIn) {
          return _FeltPill(height: height, icon: Icons.login, label: text.login, onTap: scope.auth.signIn);
        }
        if (summits.status == SummitStatus.loading || summits.status == SummitStatus.idle) {
          return Container(
            height: height,
            alignment: Alignment.center,
            decoration: BoxDecoration(color: AppColors.soil100, borderRadius: BorderRadius.circular(AppRadius.pill)),
            child: Text(text.loading, style: bodyText(AppText.body, color: AppColors.soil600)),
          );
        }
        if (summits.status == SummitStatus.error) {
          return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            if (summits.error != null)
              Text(summits.error!, textAlign: TextAlign.center, style: bodyText(AppText.caption, color: AppColors.error)),
            const SizedBox(height: 4),
            _FeltPill(height: height, icon: Icons.refresh, label: text.retry, onTap: summits.load),
          ]);
        }
        final record = summits.of(oreumId);
        final done = record != null;
        final date = done ? summitDateText(record.createdAt, withYear: true) : '';
        return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          _FeltPill(
            height: height,
            icon: Icons.flag,
            label: done ? text.done : text.mark,
            done: done,
            onTap: summits.pending.contains(oreumId)
                ? null
                : () async {
                    // 취소하면 그 오름의 내 리뷰 · 사진도 지워지므로 먼저 묻습니다
                    if (done && !await _askCancel(context)) return;
                    summits.toggle(oreumId);
                  },
          ),
          if (date.isNotEmpty) ...[
            const SizedBox(height: 4),
            Text(Brand.summitDoneOn(date), textAlign: TextAlign.center, style: bodyText(AppText.caption, color: AppColors.soil600)),
          ],
          if (summits.error != null) ...[
            const SizedBox(height: 4),
            Text(summits.error!, textAlign: TextAlign.center, style: bodyText(AppText.caption, color: AppColors.error)),
          ],
        ]);
      },
    );
  }

  Future<bool> _askCancel(BuildContext context) async {
    const text = Brand.summit;
    final yes = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(text.cancelAsk, style: displayText(AppText.cardTitle)),
        content: Text(text.cancelMaybeReview, style: bodyText(AppText.body, color: AppColors.soil700)),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context, false), child: Text(text.cancelNo)),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            style: TextButton.styleFrom(foregroundColor: AppColors.error),
            child: Text(text.cancelYes),
          ),
        ],
      ),
    );
    return yes == true;
  }
}

/// 펠트 알약 버튼: 완등하면 동백꽃 빨강에 흰 실, 아니면 흰 펠트에 흙빛 실 (웹 felt · stitch-sm)
class _FeltPill extends StatelessWidget {
  const _FeltPill({required this.height, required this.icon, required this.label, required this.onTap, this.done = false});
  final double height;
  final IconData icon;
  final String label;
  final VoidCallback? onTap;
  final bool done;

  @override
  Widget build(BuildContext context) {
    final fg = done ? AppColors.white : AppColors.soil800;
    return Opacity(
      opacity: onTap == null ? 0.6 : 1,
      child: Container(
        height: height,
        decoration: BoxDecoration(borderRadius: BorderRadius.circular(AppRadius.pill), boxShadow: feltShadow),
        child: Material(
          color: done ? AppColors.camellia : AppColors.white,
          shape: const StadiumBorder(),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            onTap: onTap,
            child: Stack(children: [
              Positioned.fill(
                child: StitchBorder(radius: AppRadius.pill, inset: 4, color: done ? AppColors.white : AppColors.soil300),
              ),
              // 좁은 폰 · 큰 글자에서는 글자가 버튼보다 길어져 넘치므로, 글자만 버튼 안에 맞게 살짝 줄입니다(잘리지 않게)
              Center(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  child: Row(mainAxisSize: MainAxisSize.min, children: [
                    Icon(icon, size: 18, color: fg),
                    const SizedBox(width: 8),
                    Flexible(
                      child: FittedBox(
                        fit: BoxFit.scaleDown,
                        child: Text(label, maxLines: 1, style: displayText(AppText.body, color: fg)),
                      ),
                    ),
                  ]),
                ),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}
