// 지도 위 사라봉 곁의 펠트 동백꽃 (웹의 components/CamelliaFlower.tsx 와 같게).
// 바람에 흔들리듯 잎 밑동을 축으로 살랑살랑 기울어집니다: -4° → 7° → 5° → -4°, 3.2초마다(웹 .camellia-sway 와 같게).
// 오른쪽으로 더 기울었다 돌아와 바람이 한쪽에서 부는 느낌. 비행기의 스톱모션과 달리 부드럽게 움직입니다.
// 누르면 onTap (사라봉 추천 카드). 기기에서 애니메이션 줄이기를 켰으면 흔들지 않고 꽃만 둡니다.

import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../brand.dart';
import '../theme.dart';
import 'felt_paint.dart';

class CamelliaFlower extends StatefulWidget {
  const CamelliaFlower({super.key, required this.onTap});

  final VoidCallback onTap;

  /// 누르는 과녁 크기(px). 손가락으로 누르기 쉬운 크기
  static const double size = 44;

  @override
  State<CamelliaFlower> createState() => _CamelliaFlowerState();
}

class _CamelliaFlowerState extends State<CamelliaFlower> with SingleTickerProviderStateMixin {
  late final AnimationController _clock = AnimationController(vsync: this, duration: const Duration(milliseconds: 3200));

  // 웹 @keyframes camellia-sway 와 같은 각도 · 마디 (0% · 40% · 60% · 100%)
  static final Animatable<double> _sway = TweenSequence<double>([
    TweenSequenceItem(tween: Tween(begin: -4.0, end: 7.0).chain(CurveTween(curve: Curves.easeInOut)), weight: 40),
    TweenSequenceItem(tween: Tween(begin: 7.0, end: 5.0).chain(CurveTween(curve: Curves.easeInOut)), weight: 20),
    TweenSequenceItem(tween: Tween(begin: 5.0, end: -4.0).chain(CurveTween(curve: Curves.easeInOut)), weight: 40),
  ]);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // 애니메이션 줄이기 설정이 바뀌면 멈추거나 다시 돌립니다
    if (MediaQuery.disableAnimationsOf(context)) {
      _clock.stop();
    } else if (!_clock.isAnimating) {
      _clock.repeat();
    }
  }

  @override
  void dispose() {
    _clock.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final still = MediaQuery.disableAnimationsOf(context);
    final art = SizedBox.square(dimension: 36, child: CustomPaint(painter: _CamelliaPainter()));
    return Semantics(
      button: true,
      label: Brand.camelliaSpot.flowerLabel,
      child: Tooltip(
        message: Brand.camelliaSpot.flowerLabel,
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTap: widget.onTap,
          child: SizedBox.square(
            dimension: CamelliaFlower.size,
            child: Center(
              child: still
                  ? art
                  : AnimatedBuilder(
                      animation: _clock,
                      // 잎 밑동(아래 가운데)을 축으로 기울이기
                      builder: (context, child) => Transform.rotate(
                        angle: _sway.evaluate(_clock) * math.pi / 180,
                        alignment: Alignment.bottomCenter,
                        child: child,
                      ),
                      child: art,
                    ),
            ),
          ),
        ),
      ),
    );
  }
}

class _CamelliaPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.translate(size.width / 2, size.height / 2);
    canvas.scale(size.width / 60);
    paintCamellia(canvas);
    canvas.restore();
  }

  @override
  bool shouldRepaint(_CamelliaPainter old) => false;
}

/// 펠트 동백꽃 그림 ((0,0) 이 가운데, 가로 · 세로 약 56단위). 지도와 안내 카드가 함께 씁니다
void paintCamellia(Canvas canvas, {bool shadow = true}) {
  final leftLeaf = Path()
    ..moveTo(-2, 12)
    ..cubicTo(-14, 10, -24, 16, -26, 24)
    ..cubicTo(-16, 26, -6, 22, -2, 12)
    ..close();
  final rightLeaf = Path()
    ..moveTo(2, 12)
    ..cubicTo(14, 10, 24, 16, 26, 24)
    ..cubicTo(16, 26, 6, 22, 2, 12)
    ..close();
  // 꽃잎 다섯 장: 가운데에서 10 떨어진 반지름 10 의 동그라미를 72° 씩 돌려 놓기
  final petals = Path();
  for (var i = 0; i < 5; i++) {
    final a = (i * 72 - 90) * math.pi / 180;
    petals.addOval(Rect.fromCircle(center: Offset(10 * math.cos(a), 10 * math.sin(a)), radius: 10));
  }

  // 천이 한 겹 떠 있는 그림자 → 잎 → 꽃잎 → 안쪽 꽃잎
  if (shadow) {
    final paint = Paint()
      ..color = AppColors.soil900.withValues(alpha: 0.18)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 3);
    canvas.drawPath(
      (Path()..addPath(leftLeaf, Offset.zero)..addPath(rightLeaf, Offset.zero)..addPath(petals, Offset.zero)).shift(const Offset(0, 3)),
      paint,
    );
  }
  canvas.drawPath(leftLeaf, Paint()..color = AppColors.green700);
  canvas.drawPath(rightLeaf, Paint()..color = AppColors.green600);
  canvas.drawPath(petals, Paint()..color = AppColors.camellia);
  canvas.drawCircle(Offset.zero, 9, Paint()..color = AppColors.camelliaLight);

  // 꽃잎 둘레 · 잎맥 흰 바느질, 노란 꽃술
  canvas.drawPath(dashed(Path()..addOval(Rect.fromCircle(center: Offset.zero, radius: 13)), 3, 3), stitchPaint(1.5));
  canvas.drawPath(
    dashed(Path()..moveTo(-4, 13)..cubicTo(-12, 15, -18, 19, -21, 23)..moveTo(4, 13)..cubicTo(12, 15, 18, 19, 21, 23), 2.5, 2.5),
    stitchPaint(1.2),
  );
  final stamen = Paint()..color = AppColors.stamen;
  canvas.drawCircle(Offset.zero, 5, stamen);
  for (var i = 0; i < 6; i++) {
    final a = (i * 60 - 90) * math.pi / 180;
    canvas.drawCircle(Offset(6.5 * math.cos(a), 6.5 * math.sin(a)), 1.6, stamen);
  }
}
