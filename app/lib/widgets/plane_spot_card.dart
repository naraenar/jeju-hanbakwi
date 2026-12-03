// 지도 비행기를 누르면 지도 위에 뜨는 펠트 안내 카드 (웹의 components/PlaneSpotCard.tsx 와 같게).
// 동그란 하늘 창 안의 작은 펠트 비행기 + 이름표 · 제목 · 설명 + "지도에서 도두봉 보기".
// 도두봉 자료가 없으면(onShow 없음) 보기 버튼만 뺍니다. 휴대폰 지도가 작아 넘치면 카드 안에서 밀어 봅니다.

import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../brand.dart';
import '../theme.dart';
import 'felt_paint.dart';
import 'felt_plane.dart';

class PlaneSpotCard extends StatelessWidget {
  const PlaneSpotCard({super.key, this.onShow, required this.onClose});

  /// 도두봉을 지도에서 보여 주기 (자료에 도두봉이 없으면 null)
  final VoidCallback? onShow;
  final VoidCallback onClose;

  @override
  Widget build(BuildContext context) {
    const text = Brand.planeSpot;
    return Semantics(
      scopesRoute: true,
      explicitChildNodes: true,
      label: text.title,
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 360),
        child: FeltCard(
          stitch: true,
          padding: const EdgeInsets.fromLTRB(12, 12, 4, 12),
          child: SingleChildScrollView(
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // 동그란 하늘 창 안에 펠트 비행기 (살짝 비스듬히 날아오르는 모습)
                ExcludeSemantics(
                  child: Container(
                    width: 52,
                    height: 52,
                    margin: const EdgeInsets.only(top: 2),
                    decoration: const BoxDecoration(color: AppColors.mapSea, shape: BoxShape.circle, boxShadow: feltShadow),
                    child: CustomPaint(painter: _SmallPlanePainter()),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(
                          color: AppColors.tangerineLight.withValues(alpha: 0.6),
                          borderRadius: BorderRadius.circular(AppRadius.pill),
                        ),
                        child: Text(text.tag, style: displayText(11, color: AppColors.soil800)),
                      ),
                      const SizedBox(height: 4),
                      Text(text.title, style: displayText(AppText.body)),
                      const SizedBox(height: 4),
                      Text(text.body, style: bodyText(12)),
                      const SizedBox(height: 4),
                      Row(children: [
                        const Icon(Icons.directions_walk, size: 14, color: AppColors.green800),
                        const SizedBox(width: 3),
                        Flexible(child: Text(text.tip, style: bodyText(12, color: AppColors.green800))),
                      ]),
                      if (onShow != null) ...[
                        const SizedBox(height: 8),
                        FilledButton(
                          onPressed: onShow,
                          style: FilledButton.styleFrom(
                            backgroundColor: AppColors.green500,
                            foregroundColor: AppColors.soil900,
                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                            minimumSize: const Size(0, 36),
                            textStyle: displayText(AppText.caption),
                          ),
                          child: Text(text.show),
                        ),
                      ],
                    ],
                  ),
                ),
                IconButton(
                  onPressed: onClose,
                  tooltip: text.close,
                  icon: const Icon(Icons.close, size: 20, color: AppColors.soil600),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// 하늘 창 안의 작은 비행기 (지도 비행기와 같은 그림, -24° 기울여 날아오르게)
class _SmallPlanePainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.translate(size.width / 2, size.height / 2);
    canvas.rotate(-24 * math.pi / 180);
    canvas.scale(size.width / 100);
    paintPlane(canvas);
    canvas.restore();
  }

  @override
  bool shouldRepaint(_SmallPlanePainter old) => false;
}
