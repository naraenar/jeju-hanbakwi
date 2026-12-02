// 서버에서 받는 동안 · 받지 못했을 때 · 결과가 없을 때 보여 주는 모습. 웹의 components/LoadStates.tsx
// 서버가 꺼져 있어도 앱이 죽지 않고 이 모습과 "다시 시도" 버튼을 보여 줍니다.

import 'package:material_ui/material_ui.dart';

import '../map/jeju_map.dart';
import '../theme.dart';
import 'felt_paint.dart';
import 'oreum_art.dart';

/// 지도 자리를 지키는 "불러오는 중" 상자 (지도와 같은 비율이라 화면이 덜컹거리지 않습니다)
class MapLoading extends StatelessWidget {
  const MapLoading({super.key});

  @override
  Widget build(BuildContext context) {
    return AspectRatio(
      aspectRatio: mapWidth / mapHeight,
      child: Semantics(
        label: '오름 지도를 불러오는 중',
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: AppColors.mapSea,
            borderRadius: BorderRadius.circular(AppRadius.card),
            boxShadow: feltShadow,
          ),
          child: Stack(
            children: [
              Center(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const CircularProgressIndicator(color: AppColors.green600),
                    const SizedBox(height: 12),
                    Text('오름을 불러오는 중…', style: displayText(AppText.cardTitle, color: AppColors.soil800)),
                  ],
                ),
              ),
              const Positioned.fill(child: StitchBorder()),
            ],
          ),
        ),
      ),
    );
  }
}

/// 불러오지 못했을 때: 이유 + 다시 시도
class LoadError extends StatelessWidget {
  const LoadError({super.key, required this.message, required this.onRetry});
  final String message;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return FeltCard(
      padding: const EdgeInsets.all(28),
      child: SizedBox(
        width: double.infinity,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.error_outline, size: 32, color: AppColors.error),
            const SizedBox(height: 10),
            Text('잠시 오름을 불러오지 못했어요',
                textAlign: TextAlign.center, style: displayText(AppText.cardTitle)),
            const SizedBox(height: 4),
            Text(message, textAlign: TextAlign.center, style: bodyText(AppText.caption, color: AppColors.soil600)),
            const SizedBox(height: 14),
            OutlinedButton.icon(onPressed: onRetry, icon: const Icon(Icons.refresh, size: 18), label: const Text('다시 시도')),
          ],
        ),
      ),
    );
  }
}

/// 결과가 없을 때 (로고 + 안내 + 아래에 붙일 것)
class EmptyCard extends StatelessWidget {
  const EmptyCard({super.key, required this.message, this.child});
  final String message;
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    return FeltCard(
      color: AppColors.soil100,
      stitch: true,
      padding: const EdgeInsets.all(28),
      child: SizedBox(
        width: double.infinity,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const OreumMark(size: 56),
            const SizedBox(height: 10),
            Text(message, textAlign: TextAlign.center, style: displayText(AppText.cardTitle)),
            if (child != null) ...[const SizedBox(height: 12), child!],
          ],
        ),
      ),
    );
  }
}

/// 넓은 화면(태블릿 · 웹)에서 내용이 너무 퍼지지 않게 가운데로 모아 줍니다.
class CenteredBody extends StatelessWidget {
  const CenteredBody({super.key, required this.child, this.maxWidth = 760});
  final Widget child;
  final double maxWidth;

  @override
  Widget build(BuildContext context) {
    return Align(
      alignment: Alignment.topCenter,
      child: ConstrainedBox(constraints: BoxConstraints(maxWidth: maxWidth), child: child),
    );
  }
}
