// 지도 동백꽃을 누르면 지도 위에 뜨는 펠트 안내 카드 (웹의 components/CamelliaSpotCard.tsx 와 같게).
// 비행기 안내(plane_spot_card.dart)와 같은 모양에, 동그란 분홍 창 안의 펠트 동백꽃 + "지도에서 사라봉 보기".
// 휴대폰 지도가 작아 넘치면 카드 안에서 밀어 봅니다.

import 'package:material_ui/material_ui.dart';

import '../brand.dart';
import '../theme.dart';
import 'camellia_flower.dart';
import 'felt_paint.dart';

class CamelliaSpotCard extends StatelessWidget {
  const CamelliaSpotCard({super.key, required this.onShow, required this.onClose});

  /// 사라봉을 지도에서 보여 주기
  final VoidCallback onShow;
  final VoidCallback onClose;

  @override
  Widget build(BuildContext context) {
    const text = Brand.camelliaSpot;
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
                // 동그란 분홍 창 안에 펠트 동백꽃
                ExcludeSemantics(
                  child: Container(
                    width: 52,
                    height: 52,
                    margin: const EdgeInsets.only(top: 2),
                    decoration: const BoxDecoration(color: AppColors.sunsetSky, shape: BoxShape.circle, boxShadow: feltShadow),
                    child: CustomPaint(painter: _SmallCamelliaPainter()),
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
                          color: AppColors.sunsetSky,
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

/// 분홍 창 안의 작은 동백꽃 (지도 꽃과 같은 그림, 창보다 조금 작게)
class _SmallCamelliaPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.translate(size.width / 2, size.height / 2);
    canvas.scale(size.width / 72);
    paintCamellia(canvas, shadow: false);
    canvas.restore();
  }

  @override
  bool shouldRepaint(_SmallCamelliaPainter old) => false;
}
