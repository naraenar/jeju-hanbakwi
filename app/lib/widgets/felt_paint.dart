// 펠트 그림에 쓰는 붓 도구: 부드러운 닫힌 곡선, 바느질 점선, 바느질 테두리.
// 웹은 SVG(stroke-dasharray)로 그리고, 앱은 Canvas 에 같은 모양을 그립니다.

import 'dart:ui' as ui;

import 'package:material_ui/material_ui.dart';

import '../map/jeju_map.dart';
import '../theme.dart';

/// 점들을 지나는 부드러운 닫힌 곡선. 꼭짓점이 둥글어져 펠트를 오려 낸 듯 보입니다.
/// (Catmull-Rom 곡선을 베지어 곡선으로 바꾸는 흔한 방법 — 웹의 smoothClosedPath 와 같음)
Path smoothClosedPath(List<MapPoint> points) {
  final path = Path();
  final n = points.length;
  if (n < 3) return path;
  MapPoint at(int i) => points[(i + n) % n];
  path.moveTo(at(0).x, at(0).y);
  for (var i = 0; i < n; i++) {
    final p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    path.cubicTo(
      p1.x + (p2.x - p0.x) / 6,
      p1.y + (p2.y - p0.y) / 6,
      p2.x - (p3.x - p1.x) / 6,
      p2.y - (p3.y - p1.y) / 6,
      p2.x,
      p2.y,
    );
  }
  return path..close();
}

/// 선을 점선으로 자릅니다 (바느질 땀). dash: 땀 길이, gap: 땀 사이
Path dashed(Path source, double dash, double gap) {
  final out = Path();
  for (final ui.PathMetric metric in source.computeMetrics()) {
    var d = 0.0;
    while (d < metric.length) {
      out.addPath(metric.extractPath(d, d + dash), Offset.zero);
      d += dash + gap;
    }
  }
  return out;
}

/// 흰 실 바느질 점선 붓
Paint stitchPaint(double width, {Color color = AppColors.white, double opacity = 1}) => Paint()
  ..style = PaintingStyle.stroke
  ..strokeWidth = width
  ..strokeCap = StrokeCap.round
  ..color = color.withValues(alpha: opacity);

/// 상자 테두리 안쪽에 두르는 흙빛 바느질 점선 (웹의 .stitch-soil). 누르기는 통과합니다.
class StitchBorder extends StatelessWidget {
  const StitchBorder({super.key, this.radius = AppRadius.card, this.color = AppColors.soil300, this.inset = 8});
  final double radius;
  final Color color;
  final double inset;

  @override
  Widget build(BuildContext context) => IgnorePointer(
        child: CustomPaint(painter: _StitchBorderPainter(radius, color, inset), size: Size.infinite),
      );
}

class _StitchBorderPainter extends CustomPainter {
  _StitchBorderPainter(this.radius, this.color, this.inset);
  final double radius;
  final Color color;
  final double inset;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = (Offset.zero & size).deflate(inset);
    final path = Path()..addRRect(RRect.fromRectAndRadius(rect, Radius.circular(radius - inset)));
    canvas.drawPath(dashed(path, 6, 5), stitchPaint(2, color: color));
  }

  @override
  bool shouldRepaint(_StitchBorderPainter old) => old.radius != radius || old.color != color || old.inset != inset;
}

/// 펠트 카드: 흰(또는 다른 색) 바탕 + 둥근 모서리 + 살짝 뜬 그림자 (+ 바느질 테두리)
class FeltCard extends StatelessWidget {
  const FeltCard({
    super.key,
    required this.child,
    this.color = AppColors.white,
    this.padding = const EdgeInsets.all(16),
    this.radius = AppRadius.card,
    this.stitch = false,
  });

  final Widget child;
  final Color color;
  final EdgeInsetsGeometry padding;
  final double radius;
  final bool stitch;

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(radius), boxShadow: feltShadow),
      child: Stack(
        children: [
          Padding(padding: padding, child: child),
          if (stitch) Positioned.fill(child: StitchBorder(radius: radius)),
        ],
      ),
    );
  }
}
