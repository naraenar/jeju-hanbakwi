// 흙빛 펠트 바닥글 — 위쪽에 바느질 선 (웹 SiteFooter.tsx 와 같은 모습)
// 휴대폰 폭에서는 "오롬" 아래에 안내문, 넓은 화면에서는 옆에 둡니다.

import 'package:material_ui/material_ui.dart';

import '../brand.dart';
import '../theme.dart';
import 'felt_paint.dart';
import 'oreum_art.dart';
import 'state_views.dart';

class SiteFooter extends StatelessWidget {
  const SiteFooter({super.key});

  @override
  Widget build(BuildContext context) {
    // "오롬"은 줄바꿈 없이 한 줄로 (옆 안내문이 길어도 글자가 세로로 꺾이지 않게)
    final name = Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        const OreumMark(size: 32),
        const SizedBox(width: 8),
        Text(Brand.name, softWrap: false, style: displayText(AppText.cardTitle, color: AppColors.soil900)),
      ],
    );
    final note = Text(Brand.footerNote, style: bodyText(AppText.caption, color: AppColors.soil700));

    return ColoredBox(
      color: AppColors.soil200,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const SizedBox(height: 2, child: CustomPaint(painter: _TopStitch())),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 32),
            child: CenteredBody(
              maxWidth: 1200,
              child: LayoutBuilder(
                builder: (context, box) => box.maxWidth < 768
                    ? Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [name, const SizedBox(height: 8), note],
                      )
                    : Row(
                        children: [
                          name,
                          const SizedBox(width: 16),
                          Expanded(child: note),
                        ],
                      ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// 바닥글 위쪽 흙빛 바느질 선 (웹의 border-dashed soil-400)
class _TopStitch extends CustomPainter {
  const _TopStitch();

  @override
  void paint(Canvas canvas, Size size) {
    final line = Path()
      ..moveTo(0, 1)
      ..lineTo(size.width, 1);
    canvas.drawPath(dashed(line, 6, 4), stitchPaint(2, color: AppColors.soil400)..strokeCap = StrokeCap.butt);
  }

  @override
  bool shouldRepaint(_TopStitch old) => false;
}
