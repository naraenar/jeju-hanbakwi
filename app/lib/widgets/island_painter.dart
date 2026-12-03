// 제주 지도 그림 (바다 · 물결 · 구름 · 배 · 우도 · 섬 · 중산간 · 시·읍·면 경계 · 한라산).
// 웹의 components/JejuMap.tsx 의 SVG 부분을 Canvas 로 옮겼습니다. 숫자(지도 단위 1000 × 620)는 웹과 같습니다.
// 웹의 "가위로 오린 듯한 가장자리" 필터는 Canvas 에 없어서, 그림자와 바느질 점선으로 펠트 느낌만 살렸습니다.

import 'package:material_ui/material_ui.dart';

import '../map/jeju_map.dart';
import '../map/jeju_regions.dart';
import '../map/map_view.dart';
import '../theme.dart';
import 'felt_paint.dart';

/// 바뀌지 않는 지도 모양을 한 번만 계산해 둡니다
class _Shapes {
  _Shapes._() {
    final coast = projectAll(coastline);
    peak = project(hallasan[0], hallasan[1]);
    island = smoothClosedPath(coast);
    // 바느질 선: 해안에서 어디서나 같은 간격(9단위)으로 안쪽에
    stitch = dashed(smoothClosedPath(inset(coast, 9)), 8, 8);
    final high = shrink(coast, peak, 0.56);
    highland = smoothClosedPath(high);
    highlandStitch = dashed(smoothClosedPath(inset(high, 7)), 7, 7);
    udo = smoothClosedPath(projectAll(udoCoastline));
    borders = [
      for (final line in regionBorders)
        Path()..addPolygon([for (final p in projectAll(line)) Offset(p.x, p.y)], false),
    ];
    final top = udoCoastline.first;
    udoLabel = project(top[0] + 0.009, top[1]);
  }

  static final _Shapes instance = _Shapes._();

  late final MapPoint peak;
  late final Path island;
  late final Path stitch;
  late final Path highland;
  late final Path highlandStitch;
  late final Path udo;
  late final List<Path> borders;
  late final MapPoint udoLabel;
}

class IslandPainter extends CustomPainter {
  IslandPainter({required this.view, required this.regionMode});

  final MapView view;

  /// 섬 전체일 때는 "우도면" 이름표가 있어 그림 글자 "우도"는 감춥니다
  final bool regionMode;

  @override
  void paint(Canvas canvas, Size size) {
    final s = _Shapes.instance;
    canvas.drawRect(Offset.zero & size, Paint()..color = AppColors.mapSea);

    // 지금 보이는 창(view)만 화면을 채우도록: 화면 px = (지도 좌표 - 창 왼쪽 위) × k
    final k = size.width / viewSize(view.scale, view.aspect).w;
    canvas.save();
    canvas.scale(k);
    canvas.translate(-view.x, -view.y);

    final white = Paint()..color = AppColors.white;
    final shadow = Paint()
      ..color = AppColors.soil900.withValues(alpha: 0.16)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 4);

    // 바다 물결 (바느질 선)
    final waves = Path();
    // (시작 x, y, 반 물결 너비, 높이) — 웹의 "M70 120 q20 -14 40 0 t40 0" 들
    const waveList = [(70.0, 120.0, 20.0, 14.0), (820.0, 560.0, 20.0, 14.0), (880.0, 330.0, 16.0, 12.0), (40.0, 420.0, 16.0, 12.0), (560.0, 585.0, 16.0, 12.0)];
    for (final (x, y, h, a) in waveList) {
      waves
        ..moveTo(x, y)
        ..quadraticBezierTo(x + h, y - a, x + 2 * h, y)
        ..quadraticBezierTo(x + 3 * h, y + a, x + 4 * h, y);
    }
    canvas.drawPath(dashed(waves, 6, 7), stitchPaint(3, opacity: 0.9));

    // 구름 두 조각 (그림자 → 흰 펠트)
    final clouds = Path()
      ..addOval(Rect.fromCenter(center: const Offset(150, 60), width: 104, height: 40))
      ..addOval(Rect.fromCenter(center: const Offset(178, 46), width: 60, height: 44))
      ..addOval(Rect.fromCenter(center: const Offset(122, 52), width: 44, height: 32))
      ..addOval(Rect.fromCenter(center: const Offset(830, 72), width: 92, height: 36))
      ..addOval(Rect.fromCenter(center: const Offset(856, 58), width: 52, height: 40));
    canvas.drawPath(clouds.shift(const Offset(0, 5)), shadow);
    canvas.drawPath(clouds, white);

    // 작은 배 — 남서쪽 바다
    canvas.save();
    canvas.translate(25, 478);
    final hull = Path()..addPolygon(const [Offset(0, 18), Offset(60, 18), Offset(50, 32), Offset(10, 32)], true);
    canvas.drawPath(hull.shift(const Offset(0, 4)), shadow);
    canvas.drawPath(hull, Paint()..color = AppColors.boat);
    canvas.drawPath(Path()..addPolygon(const [Offset(28, 18), Offset(28, -14), Offset(50, 14)], true), white);
    canvas.drawPath(dashed(Path()..moveTo(6, 24)..lineTo(54, 24), 4, 4), stitchPaint(2));
    canvas.restore();

    // 우도: 본섬보다 얇은 모래 테두리 → 낮은 땅
    final sand = Paint()
      ..color = AppColors.mapSand
      ..style = PaintingStyle.stroke
      ..strokeJoin = StrokeJoin.round;
    canvas.drawPath(s.udo.shift(const Offset(0, 3)), shadow);
    canvas.drawPath(s.udo, sand..strokeWidth = 10);
    canvas.drawPath(s.udo, Paint()..color = AppColors.green200);
    if (!regionMode) _label(canvas, '우도', s.udoLabel, 13);

    // 섬: 모래 테두리 → 낮은 땅 → 바느질 → 중산간 → 바느질
    canvas.drawPath(s.island.shift(const Offset(0, 5)), shadow);
    canvas.drawPath(s.island, sand..strokeWidth = 22);
    canvas.drawPath(s.island, Paint()..color = AppColors.green200);
    canvas.drawPath(s.stitch, stitchPaint(3));
    canvas.drawPath(s.highland, Paint()..color = AppColors.green300);
    canvas.drawPath(s.highlandStitch, stitchPaint(2.5, opacity: 0.9));

    // 시·읍·면 경계 점선. 섬 모양으로 잘라 바다로 삐져나가지 않게 하고,
    // 확대해도 화면에서 굵기 · 간격이 그대로이도록 배율(k)로 나눕니다 (웹의 non-scaling-stroke)
    canvas.save();
    canvas.clipPath(s.island);
    final border = stitchPaint(1.6 / k, color: AppColors.soil600, opacity: 0.55)..strokeJoin = StrokeJoin.round;
    for (final line in s.borders) {
      canvas.drawPath(dashed(line, 5 / k, 5 / k), border);
    }
    canvas.restore();

    // 한라산 + 꼭대기 흙빛(백록담 둘레) + 바느질 + 이름
    final p = s.peak;
    final mountain = Path()
      ..moveTo(p.x - 78, p.y + 26)
      ..cubicTo(p.x - 50, p.y - 30, p.x - 22, p.y - 52, p.x, p.y - 52)
      ..cubicTo(p.x + 22, p.y - 52, p.x + 50, p.y - 30, p.x + 78, p.y + 26)
      ..close();
    canvas.drawPath(mountain.shift(const Offset(0, 5)), shadow);
    canvas.drawPath(mountain, Paint()..color = AppColors.green500);
    canvas.drawPath(
      Path()
        ..moveTo(p.x - 26, p.y - 36)
        ..cubicTo(p.x - 14, p.y - 52, p.x + 14, p.y - 52, p.x + 26, p.y - 36)
        ..cubicTo(p.x + 12, p.y - 30, p.x - 12, p.y - 30, p.x - 26, p.y - 36)
        ..close(),
      Paint()..color = AppColors.soil300,
    );
    canvas.drawPath(
      dashed(
        Path()
          ..moveTo(p.x - 64, p.y + 20)
          ..cubicTo(p.x - 40, p.y - 26, p.x - 18, p.y - 42, p.x, p.y - 42)
          ..cubicTo(p.x + 18, p.y - 42, p.x + 40, p.y - 26, p.x + 64, p.y + 20),
        6,
        6,
      ),
      stitchPaint(2.5),
    );
    _label(canvas, '한라산', MapPoint(p.x, p.y + 44), 20);

    canvas.restore();
  }

  /// 지도 위 글자 (가운데 맞춤, 지도 단위 글자 크기)
  void _label(Canvas canvas, String text, MapPoint at, double fontSize) {
    final painter = TextPainter(
      text: TextSpan(text: text, style: displayText(fontSize, color: AppColors.soil700)),
      textDirection: TextDirection.ltr,
    )..layout();
    painter.paint(canvas, Offset(at.x - painter.width / 2, at.y - painter.height / 2));
  }

  @override
  bool shouldRepaint(IslandPainter old) => old.view != view || old.regionMode != regionMode;
}
