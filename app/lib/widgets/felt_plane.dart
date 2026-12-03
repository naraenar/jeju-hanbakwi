// 지도 위 펠트 비행기 (웹의 components/FeltPlane.tsx 와 같게).
// 북쪽 바다에서 제주국제공항으로 스톱모션처럼 띄엄띄엄 날아와 작아지며 사라집니다.
// 칸(자세)들은 map/plane_flight.dart 가 계산하고, 여기서는 지금 칸을 그리기만 합니다.
// - 칸이 바뀔 때만 다시 그립니다(매 화면마다가 아니라). 그래서 움직임도 한 칸씩 끊어집니다.
// - 누르기는 아래 지도로 통과합니다(IgnorePointer). 지도 좌표로 그려 확대 · 이동을 따라갑니다.
// - 기기에서 애니메이션 줄이기를 켰으면 그리지 않습니다.

import 'package:material_ui/material_ui.dart';

import '../map/map_view.dart';
import '../map/plane_flight.dart';
import '../theme.dart';
import 'felt_paint.dart';

class FeltPlane extends StatefulWidget {
  const FeltPlane({super.key, required this.view});

  /// 지금 지도에 보이는 창
  final MapView view;

  @override
  State<FeltPlane> createState() => _FeltPlaneState();
}

class _FeltPlaneState extends State<FeltPlane> with SingleTickerProviderStateMixin {
  static final List<PlaneFrame> _frames = airportFlight();
  late final AnimationController _clock = AnimationController(vsync: this, duration: planeCycle)..addListener(_onTick);
  int _index = 0;

  void _onTick() {
    final next = frameAt(_frames, _clock.value);
    if (next != _index) setState(() => _index = next);
  }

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
    final frame = _frames[_index];
    if (MediaQuery.disableAnimationsOf(context) || frame.opacity == 0) return const SizedBox.shrink();
    return IgnorePointer(
      child: CustomPaint(size: Size.infinite, painter: _PlanePainter(view: widget.view, frame: frame)),
    );
  }
}

class _PlanePainter extends CustomPainter {
  _PlanePainter({required this.view, required this.frame});

  final MapView view;
  final PlaneFrame frame;

  @override
  void paint(Canvas canvas, Size size) {
    // IslandPainter 와 같은 창 맞춤: 화면 px = (지도 좌표 - 창 왼쪽 위) × k
    final k = size.width / viewSize(view.scale).w;
    canvas.save();
    canvas.scale(k);
    canvas.translate(-view.x, -view.y);
    // 칸의 자리 · 기울기 · 크기. 그림은 코가 오른쪽(+x)이고 (0,0) 이 가운데
    canvas.translate(frame.x, frame.y);
    canvas.rotate(frame.rotate * 3.141592653589793 / 180);
    canvas.scale(frame.scale);

    final wings = Path()
      ..addPolygon(const [Offset(8, -5), Offset(-10, -32), Offset(-19, -32), Offset(-7, -5)], true)
      ..addPolygon(const [Offset(8, 5), Offset(-10, 32), Offset(-19, 32), Offset(-7, 5)], true);
    final tail = Path()
      ..addPolygon(const [Offset(-24, -4), Offset(-32, -15), Offset(-38, -15), Offset(-33, -4)], true)
      ..addPolygon(const [Offset(-24, 4), Offset(-32, 15), Offset(-38, 15), Offset(-33, 4)], true);
    final body = Path()
      ..moveTo(-36, 0)
      ..cubicTo(-36, -6, -30, -7, -22, -7)
      ..lineTo(22, -7)
      ..cubicTo(32, -7, 38, -3, 38, 0)
      ..cubicTo(38, 3, 32, 7, 22, 7)
      ..lineTo(-22, 7)
      ..cubicTo(-30, 7, -36, 6, -36, 0)
      ..close();

    // 천이 한 겹 떠 있는 그림자 (그림 아래쪽으로) → 날개 · 꼬리 · 몸통 펠트
    final shadow = Paint()
      ..color = AppColors.soil900.withValues(alpha: 0.18)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 3);
    canvas.drawPath((Path()..addPath(wings, Offset.zero)..addPath(tail, Offset.zero)..addPath(body, Offset.zero)).shift(const Offset(0, 3)), shadow);
    canvas.drawPath(wings, Paint()..color = AppColors.tangerine);
    canvas.drawPath(tail, Paint()..color = AppColors.tangerineLight);
    canvas.drawPath(body, Paint()..color = AppColors.white);

    // 조종석 창 · 몸통 바느질(흙빛 실) · 날개 바느질(흰 실)
    canvas.drawPath(
      Path()
        ..moveTo(27, -4)
        ..cubicTo(32, -3, 35, -1.5, 35, 0)
        ..cubicTo(35, 1.5, 32, 3, 27, 4)
        ..close(),
      Paint()..color = AppColors.sky,
    );
    canvas.drawPath(dashed(Path()..moveTo(-28, 0)..lineTo(22, 0), 3, 3), stitchPaint(1.5, color: AppColors.soil400));
    canvas.drawPath(dashed(Path()..moveTo(2, -9)..lineTo(-11, -28)..moveTo(2, 9)..lineTo(-11, 28), 3, 3), stitchPaint(1.5));
    canvas.restore();
  }

  @override
  bool shouldRepaint(_PlanePainter old) => old.view != view || old.frame != frame;
}
