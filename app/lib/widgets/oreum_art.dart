// 오롬 로고와 오름 사진 자리. 웹의 components/OreumLogo.tsx · OreumArt.tsx 와 같은 그림입니다.

import 'package:material_ui/material_ui.dart';

import '../models/oreum.dart';
import '../theme.dart';
import 'felt_paint.dart';

/// 오롬 로고: 둥근 언덕 두 개가 겹친 펠트 조각 (뒤 언덕 연두, 앞 언덕 초록) + 흰 실 바느질
class OreumMark extends StatelessWidget {
  const OreumMark({super.key, this.size = 36});
  final double size;

  @override
  Widget build(BuildContext context) =>
      CustomPaint(size: Size(size, size * 32 / 48), painter: _MarkPainter());
}

class _MarkPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 48);
    final stitch = stitchPaint(1.4);
    // 뒤 언덕
    canvas.drawPath(
      Path()
        ..moveTo(2, 30)
        ..cubicTo(2, 14, 12, 6, 20, 6)
        ..cubicTo(28, 6, 36, 14, 36, 30)
        ..close(),
      Paint()..color = AppColors.green300,
    );
    canvas.drawPath(
      dashed(Path()..moveTo(6, 28)..cubicTo(7, 16, 14, 10, 20, 10)..cubicTo(26, 10, 32, 16, 33, 28), 3, 3),
      stitch,
    );
    // 앞 언덕
    canvas.drawPath(
      Path()
        ..moveTo(14, 30)
        ..cubicTo(14, 18, 22, 11, 31, 11)
        ..cubicTo(40, 11, 46, 19, 46, 30)
        ..close(),
      Paint()..color = AppColors.green500,
    );
    canvas.drawPath(
      dashed(Path()..moveTo(18, 28)..cubicTo(19, 19, 25, 15, 31, 15)..cubicTo(37, 15, 42, 20, 42.5, 28), 3, 3),
      stitch,
    );
  }

  @override
  bool shouldRepaint(_MarkPainter old) => false;
}

/// 오름 사진 자리. 사진이 있으면 사진을, 없으면(또는 못 받으면) 동화책 같은 펠트 언덕 그림을 보여 줍니다.
/// 그림의 언덕 색은 난이도 색을 따라가서, 사진이 없어도 오름마다 조금씩 달라 보입니다.
class OreumArt extends StatelessWidget {
  const OreumArt({super.key, required this.oreum, this.width, this.height, this.radius = AppRadius.photo});
  final Oreum oreum;
  final double? width;
  final double? height;
  final double radius;

  @override
  Widget build(BuildContext context) {
    final art = CustomPaint(painter: _HillPainter(difficultyColor(oreum.difficulty)), child: const SizedBox.expand());
    final url = oreum.imageUrl;
    return Semantics(
      label: url != null ? oreum.name : '${oreum.name} 그림',
      image: true,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(radius),
        child: SizedBox(
          width: width,
          height: height,
          child: url == null
              ? art
              : Image.network(url, fit: BoxFit.cover, errorBuilder: (_, _, _) => art),
        ),
      ),
    );
  }
}

class _HillPainter extends CustomPainter {
  _HillPainter(this.hill);
  final Color hill;

  @override
  void paint(Canvas canvas, Size size) {
    // 그림은 160 × 100 단위. 아래쪽을 맞추고 넘치는 쪽을 잘라 냅니다 (SVG 의 xMidYMax slice)
    canvas.drawRect(Offset.zero & size, Paint()..color = AppColors.mapSea);
    final k = [size.width / 160, size.height / 100].reduce((a, b) => a > b ? a : b);
    canvas.save();
    canvas.translate((size.width - 160 * k) / 2, size.height - 100 * k);
    canvas.scale(k);
    // 해와 구름
    canvas.drawCircle(const Offset(128, 24), 11, Paint()..color = AppColors.sun);
    final white = Paint()..color = AppColors.white;
    canvas.drawOval(Rect.fromCenter(center: const Offset(38, 22), width: 32, height: 14), white);
    canvas.drawOval(Rect.fromCenter(center: const Offset(50, 19), width: 20, height: 14), white);
    // 뒤 언덕
    canvas.drawPath(
      Path()
        ..moveTo(-10, 100)
        ..cubicTo(10, 52, 46, 46, 70, 64)
        ..cubicTo(90, 50, 120, 54, 170, 100)
        ..close(),
      Paint()..color = AppColors.green200,
    );
    // 앞 오름 (난이도 색)
    canvas.drawPath(
      Path()
        ..moveTo(30, 100)
        ..cubicTo(40, 58, 64, 40, 84, 40)
        ..cubicTo(104, 40, 126, 58, 136, 100)
        ..close(),
      Paint()..color = hill,
    );
    // 꼭대기 분화구
    canvas.drawOval(
      Rect.fromCenter(center: const Offset(84, 43), width: 24, height: 7),
      Paint()..color = AppColors.green600.withValues(alpha: 0.6),
    );
    // 바느질 선
    canvas.drawPath(
      dashed(Path()..moveTo(38, 98)..cubicTo(47, 62, 66, 47, 84, 47)..cubicTo(102, 47, 120, 62, 128, 98), 4, 4),
      stitchPaint(1.6),
    );
    // 작은 나무
    canvas.drawCircle(const Offset(22, 86), 7, Paint()..color = AppColors.green700);
    canvas.drawRect(const Rect.fromLTWH(21, 90, 2, 8), Paint()..color = AppColors.soil600);
    canvas.restore();
  }

  @override
  bool shouldRepaint(_HillPainter old) => old.hill != hill;
}
