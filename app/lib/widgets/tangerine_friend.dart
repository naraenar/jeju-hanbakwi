// 감귤 모자 친구: 감귤 모자를 쓴 사람 펠트 인형 — 지도의 '내 위치' 표시.
// 웹 components/TangerineFriend.tsx · MyLocationMarker.tsx 를 같은 좌표(40 × 52)로 옮겼습니다.
// (웹의 펠트 가장자리 흔들림 필터는 Flutter 기본 그리기에 없어 빼고, 바닥 그림자 · 흰 바느질로 펠트 느낌을 냅니다)

import 'package:material_ui/material_ui.dart';

import '../theme.dart';
import 'felt_paint.dart';

/// 내 위치 표시: 감귤 모자 친구 + 발밑 감귤빛 고리. 발끝(아래 가운데)이 내 위치를 가리킵니다
class MyLocationMarker extends StatelessWidget {
  const MyLocationMarker({super.key});

  static const double width = 40;
  static const double height = 52;

  @override
  Widget build(BuildContext context) => Semantics(
        label: '내 위치',
        image: true,
        child: IgnorePointer(
          child: SizedBox(
            width: width,
            height: height + 8,
            child: Stack(clipBehavior: Clip.none, children: [
              // 발밑 고리 (웹은 퍼지는 애니메이션 — 앱은 테스트의 pumpAndSettle 이 끝나지 않아 멈춘 고리로)
              Positioned(
                left: (width - 32) / 2,
                top: height - 8,
                child: Container(
                  width: 32,
                  height: 16,
                  decoration: BoxDecoration(
                    border: Border.all(color: AppColors.tangerine, width: 2),
                    borderRadius: BorderRadius.circular(AppRadius.pill),
                  ),
                ),
              ),
              const CustomPaint(size: Size(width, height), painter: _TangerineFriendPainter()),
            ]),
          ),
        ),
      );
}

class _TangerineFriendPainter extends CustomPainter {
  const _TangerineFriendPainter();

  Paint _fill(Color c, [double opacity = 1]) => Paint()..color = c.withValues(alpha: opacity);

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 40);

    // 바닥 그림자
    canvas.drawOval(Rect.fromCenter(center: const Offset(20, 49.5), width: 16, height: 4), _fill(AppColors.soil900, 0.18));
    // 몸 (하늘색 펠트 옷) + 손
    canvas.drawPath(
      Path()
        ..moveTo(10, 49)
        ..cubicTo(10, 39, 13.5, 33, 20, 33)
        ..cubicTo(26.5, 33, 30, 39, 30, 49)
        ..close(),
      _fill(AppColors.sky),
    );
    canvas.drawCircle(const Offset(10.5, 42), 2.4, _fill(AppColors.skin));
    canvas.drawCircle(const Offset(29.5, 42), 2.4, _fill(AppColors.skin));
    canvas.drawPath(
      dashed(
        Path()
          ..moveTo(13, 47)
          ..cubicTo(13.5, 40, 16, 36, 20, 36)
          ..cubicTo(24, 36, 26.5, 40, 27, 47),
        2,
        2,
      ),
      stitchPaint(1),
    );
    // 얼굴
    canvas.drawCircle(const Offset(20, 25), 8.5, _fill(AppColors.skin));
    canvas.drawCircle(const Offset(17, 25.5), 1.1, _fill(AppColors.soil900));
    canvas.drawCircle(const Offset(23, 25.5), 1.1, _fill(AppColors.soil900));
    canvas.drawCircle(const Offset(15, 28), 1.6, _fill(AppColors.cheek, 0.75));
    canvas.drawCircle(const Offset(25, 28), 1.6, _fill(AppColors.cheek, 0.75));
    canvas.drawPath(
      Path()
        ..moveTo(18.3, 28.6)
        ..quadraticBezierTo(20, 30, 21.7, 28.6),
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 0.9
        ..strokeCap = StrokeCap.round
        ..color = AppColors.soil800,
    );
    // 감귤 모자: 머리 위를 덮는 둥근 감귤 + 꼭지 + 잎
    canvas.drawPath(
      Path()
        ..moveTo(9.5, 22)
        ..cubicTo(9.5, 13, 14, 8.5, 20, 8.5)
        ..cubicTo(26, 8.5, 30.5, 13, 30.5, 22)
        ..cubicTo(27, 20.2, 23.5, 19.6, 20, 19.6)
        ..cubicTo(16.5, 19.6, 13, 20.2, 9.5, 22)
        ..close(),
      _fill(AppColors.tangerine),
    );
    canvas.drawRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(19.1, 5.5, 1.8, 3.6), const Radius.circular(0.9)), _fill(AppColors.soil700));
    canvas.drawPath(
      Path()
        ..moveTo(21, 7.5)
        ..cubicTo(23, 4, 27, 3.6, 29, 5)
        ..cubicTo(27.5, 8, 24, 9, 21, 7.5)
        ..close(),
      _fill(AppColors.green600),
    );
    // 감귤 껍질의 작은 점과 바느질
    for (final (x, y, r) in const [(15.0, 14.0, 0.8), (24.5, 12.5, 0.7), (26.5, 17.0, 0.8), (13.0, 18.0, 0.6)]) {
      canvas.drawCircle(Offset(x, y), r, _fill(AppColors.tangerineLight));
    }
    canvas.drawPath(
      dashed(
        Path()
          ..moveTo(12, 19.5)
          ..cubicTo(12.5, 13.5, 15.5, 10.5, 20, 10.5)
          ..cubicTo(24.5, 10.5, 27.5, 13.5, 28, 19.5),
        1.8,
        1.8,
      ),
      stitchPaint(0.9, opacity: 0.9),
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(_TangerineFriendPainter old) => false;
}
