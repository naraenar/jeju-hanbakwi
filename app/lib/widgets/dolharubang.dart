// 돌하르방 친구: 현무암 펠트로 만든 작고 동글동글한 돌하르방 인형 (일출 · 일몰 명소 추천의 안내 캐릭터).
// 웹 components/Dolharubang.tsx 를 같은 좌표(40 × 52)로 옮겼습니다.
// 큰 둥근 머리 + 둥글게 굴린 몸, 점 눈 · 볼터치, 벙거지 모자, 동글한 코, 배 위에 얹은 손, 현무암 구멍, 흰 점선 바느질.
// (웹의 펠트 가장자리 흔들림 필터는 Flutter 기본 그리기에 없어 빼고, 바닥 그림자 · 바느질로 펠트 느낌을 냅니다)

import 'package:material_ui/material_ui.dart';

import '../theme.dart';
import 'felt_paint.dart';

class Dolharubang extends StatelessWidget {
  const Dolharubang({super.key, this.width = 40, this.waving = false, this.talking = false, this.onDark = false});

  /// 그림 너비. 높이는 비율대로 (40 : 52)
  final double width;

  /// 한 손을 들어 인사하는 모습
  final bool waving;

  /// 입을 동그랗게 벌린 모습 (말하는 중)
  final bool talking;

  /// 어두운 하늘 위: 테두리를 밝게 해서 모습이 묻히지 않게
  final bool onDark;

  @override
  Widget build(BuildContext context) => ExcludeSemantics(
        child: CustomPaint(
          size: Size(width, width * 52 / 40),
          painter: _DolharubangPainter(waving: waving, talking: talking, onDark: onDark),
        ),
      );
}

class _DolharubangPainter extends CustomPainter {
  _DolharubangPainter({required this.waving, required this.talking, required this.onDark});
  final bool waving;
  final bool talking;
  final bool onDark;

  Paint _fill(Color c, [double opacity = 1]) => Paint()..color = c.withValues(alpha: opacity);

  void _stitch(Canvas canvas, Path path, double dash, double width, double opacity) =>
      canvas.drawPath(dashed(path, dash, dash), stitchPaint(width, opacity: opacity));

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 40);
    final outline = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 0.6
      ..color = onDark ? AppColors.stoneLight : AppColors.stoneDark;

    // 바닥 그림자
    canvas.drawOval(Rect.fromCenter(center: const Offset(20, 49.5), width: 17, height: 4), _fill(AppColors.soil900, 0.18));

    // 몸 (아래까지 둥글게 굴린 통통한 몸)
    final body = Path()
      ..moveTo(10.5, 44.5)
      ..cubicTo(10.5, 38.5, 14.5, 34.5, 20, 34.5)
      ..cubicTo(25.5, 34.5, 29.5, 38.5, 29.5, 44.5)
      ..cubicTo(29.5, 48, 25.5, 49.3, 20, 49.3)
      ..cubicTo(14.5, 49.3, 10.5, 48, 10.5, 44.5)
      ..close();
    canvas.drawPath(body, _fill(AppColors.stone));
    canvas.drawPath(body, outline);
    // 인사하는 팔
    if (waving) {
      final arm = Path()
        ..moveTo(27.5, 38)
        ..cubicTo(30, 35.5, 31.5, 33, 32.5, 30);
      canvas.drawPath(
        arm,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 3.4
          ..strokeCap = StrokeCap.round
          ..color = AppColors.stone,
      );
      canvas.drawCircle(const Offset(33, 29), 2.4, _fill(AppColors.stoneLight));
    }
    // 배 위에 얹은 손: 인사할 때는 한 손, 아니면 포갠 두 손
    canvas.drawOval(Rect.fromCenter(center: const Offset(17.5, 41), width: 9.2, height: 4), _fill(AppColors.stoneLight));
    if (!waving) {
      canvas.drawOval(Rect.fromCenter(center: const Offset(22.5, 44.6), width: 9.2, height: 4), _fill(AppColors.stoneLight));
    }
    _stitch(
      canvas,
      Path()
        ..moveTo(13, 45.5)
        ..cubicTo(13.5, 40.5, 16, 37.3, 20, 37.3)
        ..cubicTo(24, 37.3, 26.5, 40.5, 27, 45.5),
      2,
      0.9,
      0.85,
    );

    // 머리 (크고 동그랗게, 밝은 돌빛)
    canvas.drawCircle(const Offset(20, 24.5), 10, _fill(AppColors.stoneLight));
    canvas.drawCircle(const Offset(20, 24.5), 10, outline);

    // 벙거지 모자: 둥근 꼭대기 + 챙
    final hat = Path()
      ..moveTo(11, 18.5)
      ..cubicTo(11, 11.5, 15, 7.5, 20, 7.5)
      ..cubicTo(25, 7.5, 29, 11.5, 29, 18.5)
      ..cubicTo(29, 19.6, 11, 19.6, 11, 18.5)
      ..close();
    canvas.drawPath(hat, _fill(AppColors.stoneDark));
    canvas.drawOval(Rect.fromCenter(center: const Offset(20, 19), width: 22, height: 4.6), _fill(AppColors.stoneDark));
    _stitch(
      canvas,
      Path()
        ..moveTo(13, 17)
        ..cubicTo(13.5, 11.5, 16.3, 8.8, 20, 8.8)
        ..cubicTo(23.7, 8.8, 26.5, 11.5, 27, 17),
      1.8,
      0.9,
      0.9,
    );

    // 숭숭 뚫린 현무암 구멍
    final hole = _fill(AppColors.stoneDark, 0.5);
    for (final (x, y, r) in const [(12.6, 27.0, 0.5), (27.6, 22.0, 0.45), (26.8, 30.0, 0.5), (12.6, 43.5, 0.55), (27.2, 44.5, 0.5)]) {
      canvas.drawCircle(Offset(x, y), r, hole);
    }
    final hatHole = _fill(AppColors.stone, 0.5);
    canvas.drawCircle(const Offset(16, 12), 0.4, hatHole);
    canvas.drawCircle(const Offset(24.5, 10.5), 0.4, hatHole);

    // 눈: 작은 점 두 개
    canvas.drawCircle(const Offset(16.3, 24.3), 1.15, _fill(AppColors.soil900));
    canvas.drawCircle(const Offset(23.7, 24.3), 1.15, _fill(AppColors.soil900));
    // 동글한 코
    canvas.drawCircle(const Offset(20, 27.3), 1.6, _fill(AppColors.stone));
    // 볼터치
    canvas.drawCircle(const Offset(14.2, 28), 1.7, _fill(AppColors.cheek, 0.8));
    canvas.drawCircle(const Offset(25.8, 28), 1.7, _fill(AppColors.cheek, 0.8));
    // 입: 웃는 입 / 말할 때는 동그랗게
    if (talking) {
      canvas.drawOval(Rect.fromCenter(center: const Offset(20, 30.6), width: 2, height: 1.7), _fill(AppColors.soil800));
    } else {
      canvas.drawPath(
        Path()
          ..moveTo(18.5, 30.2)
          ..quadraticBezierTo(20, 31.5, 21.5, 30.2),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 0.9
          ..strokeCap = StrokeCap.round
          ..color = AppColors.soil800,
      );
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_DolharubangPainter old) => old.waving != waving || old.talking != talking || old.onDark != onDark;
}
