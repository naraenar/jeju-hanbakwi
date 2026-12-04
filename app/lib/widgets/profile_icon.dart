// 프로필 아이콘: 동그란 펠트 배지 여덟 가지 (웹 components/ProfileIcon.tsx 와 같은 그림 · 같은 좌표).
// 48×48 칸에 웹 좌표 그대로 그린 뒤 크기만 늘립니다. 웹의 "오린 가장자리" 흔들림 필터는 Canvas 에 없어 뺐습니다.

import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../profile_rules.dart';
import '../theme.dart';
import 'felt_paint.dart';
import 'svg_path.dart';

class ProfileIcon extends StatelessWidget {
  const ProfileIcon({super.key, required this.icon, this.size = 48});

  /// 아이콘 이름 (profile_rules.dart 의 profileIcons). 모르는 이름이면 돌하르방
  final String icon;

  /// 지름
  final double size;

  @override
  Widget build(BuildContext context) => SizedBox.square(
        dimension: size,
        child: CustomPaint(painter: _ProfilePainter(profileIcons.any((p) => p.$1 == icon) ? icon : defaultProfileIcon)),
      );
}

/// 바탕색: 그림이 잘 보이는 밝은 색으로 (웹과 같음)
const _background = {
  'dolharubang': AppColors.green200,
  'tangerine': AppColors.mapSand,
  'blackpig': AppColors.meadow,
  'roedeer': AppColors.autumnSky,
  'camellia': AppColors.green100,
  'sea': AppColors.mapSea,
  'canola': AppColors.mapSea,
  'haenyeo': AppColors.mapSea,
};

class _ProfilePainter extends CustomPainter {
  _ProfilePainter(this.icon);
  final String icon;
  late Canvas _c;

  Paint _fill(Color color, [double opacity = 1]) => Paint()..color = color.withValues(alpha: opacity);
  Paint _line(Color color, double width, [double opacity = 1]) => Paint()
    ..style = PaintingStyle.stroke
    ..strokeWidth = width
    ..strokeCap = StrokeCap.round
    ..color = color.withValues(alpha: opacity);

  void _circle(double x, double y, double r, Color color, [double opacity = 1]) => _c.drawCircle(Offset(x, y), r, _fill(color, opacity));
  void _oval(double x, double y, double rx, double ry, Color color, {double rotate = 0}) {
    _c.save();
    _c.translate(x, y);
    if (rotate != 0) _c.rotate(rotate * math.pi / 180);
    _c.drawOval(Rect.fromCenter(center: Offset.zero, width: rx * 2, height: ry * 2), _fill(color));
    _c.restore();
  }

  void _path(String d, Color color) => _c.drawPath(svgPath(d), _fill(color));
  void _stroke(String d, Color color, double width, [double opacity = 1]) => _c.drawPath(svgPath(d), _line(color, width, opacity));

  /// 흰 점선 바느질 (그림 위에 얹는 실)
  void _stitch(String d, [double width = 0.9]) => _c.drawPath(dashed(svgPath(d), 1.8, 1.8), stitchPaint(width, opacity: 0.9));
  void _stitchCircle(double x, double y, double r, double width, double dash, double opacity) =>
      _c.drawPath(dashed(Path()..addOval(Rect.fromCircle(center: Offset(x, y), radius: r)), dash, dash), stitchPaint(width, opacity: opacity));

  /// 점 눈 두 개 + 볼터치 + 웃는 입 (얼굴 있는 친구들이 함께 씀)
  void _face(double y, double gap, double mouthY, {Color eye = AppColors.soil900, Color mouth = AppColors.soil800}) {
    _circle(24 - gap, y, 1.4, eye);
    _circle(24 + gap, y, 1.4, eye);
    _circle(24 - gap - 2.8, y + 4, 2, AppColors.cheek, 0.8);
    _circle(24 + gap + 2.8, y + 4, 2, AppColors.cheek, 0.8);
    _stroke('M22 $mouthY Q24 ${mouthY + 1.6} 26 $mouthY', mouth, 1);
  }

  @override
  void paint(Canvas canvas, Size size) {
    _c = canvas;
    canvas.scale(size.width / 48);
    // 바닥 그림자 (웹 drop-shadow)
    canvas.drawCircle(const Offset(24, 25), 23, Paint()
      ..color = AppColors.soil900.withValues(alpha: 0.25)
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 1));
    _circle(24, 24, 23, _background[icon]!);
    canvas.save();
    canvas.clipPath(Path()..addOval(Rect.fromCircle(center: const Offset(24, 24), radius: 23)));
    switch (icon) {
      case 'tangerine':
        _tangerine();
      case 'blackpig':
        _blackpig();
      case 'roedeer':
        _roedeer();
      case 'camellia':
        _camellia();
      case 'sea':
        _sea();
      case 'canola':
        _canola();
      case 'haenyeo':
        _haenyeo();
      default:
        _dolharubang();
    }
    canvas.restore();
    // 배지 둘레 바느질
    canvas.drawPath(dashed(Path()..addOval(Rect.fromCircle(center: const Offset(24, 24), radius: 21.3)), 2, 2), _line(AppColors.soil400, 0.9));
  }

  // 돌하르방: 벙거지 모자 · 동글한 코 · 현무암 구멍 (상반신)
  void _dolharubang() {
    _path('M7 50 C8 43 14 40.5 24 40.5 C34 40.5 40 43 41 50 Z', AppColors.stone);
    _circle(24, 29.5, 11.5, AppColors.stoneLight);
    _c.drawCircle(const Offset(24, 29.5), 11.5, _line(AppColors.stoneDark, 0.6));
    _path('M12.5 21 C12.5 12.5 17.5 7.5 24 7.5 C30.5 7.5 35.5 12.5 35.5 21 Z', AppColors.stoneDark);
    _oval(24, 21, 13.5, 2.6, AppColors.stoneDark);
    _stitch('M15 19 C15.5 13 19 9.3 24 9.3 C29 9.3 32.5 13 33 19');
    for (final (x, y, r) in [(14.8, 31.0, 0.55), (33.0, 26.0, 0.5), (32.4, 34.0, 0.55), (13.0, 45.0, 0.6), (35.0, 45.5, 0.55)]) {
      _circle(x, y, r, AppColors.stoneDark, 0.5);
    }
    _face(28.6, 4.6, 36);
    _circle(24, 32, 2, AppColors.stone);
  }

  // 감귤: 동그란 감귤에 꼭지 · 잎, 껍질의 작은 점
  void _tangerine() {
    _circle(24, 27.5, 14, AppColors.tangerine);
    _c.drawRRect(RRect.fromLTRBR(23, 10, 25, 14.5, const Radius.circular(1)), _fill(AppColors.soil700));
    _path('M25 12.2 C27.5 6.5 33.5 6 36 8 C34 12.3 28.8 14 25 12.2 Z', AppColors.green600);
    _stroke('M26.5 11.6 C29 10.2 31.5 9.2 34 8.6', AppColors.white, 0.6, 0.8);
    for (final (x, y, r) in [(16.0, 21.0, 0.9), (31.0, 19.5, 0.8), (34.5, 27.0, 0.9), (14.0, 30.0, 0.7), (29.0, 37.0, 0.8)]) {
      _circle(x, y, r, AppColors.tangerineLight);
    }
    _stitch('M13 24 C14 18 18.5 15 24 15 C29.5 15 34 18 35 24');
    _face(27, 5, 32.5);
  }

  // 흑돼지: 검은 털 · 세모 귀 · 분홍 코. 어두운 얼굴이라 눈에 밝은 흰자를 둡니다
  void _blackpig() {
    _path('M11 20 L13.5 8.5 L21.5 14.5 Z', AppColors.blackpig);
    _path('M37 20 L34.5 8.5 L26.5 14.5 Z', AppColors.blackpig);
    _path('M13.2 17 L14.6 11.6 L18.6 14.6 Z', AppColors.blackpigLight);
    _path('M34.8 17 L33.4 11.6 L29.4 14.6 Z', AppColors.blackpigLight);
    _oval(24, 28, 14.5, 13, AppColors.blackpig);
    _stitch('M12.5 25 C13.5 19 18 16.5 24 16.5 C30 16.5 34.5 19 35.5 25');
    _circle(18.5, 25, 2.2, AppColors.cream);
    _circle(29.5, 25, 2.2, AppColors.cream);
    _circle(18.8, 25.3, 1.2, AppColors.soil900);
    _circle(29.2, 25.3, 1.2, AppColors.soil900);
    _circle(14.5, 31, 2, AppColors.cheek, 0.6);
    _circle(33.5, 31, 2, AppColors.cheek, 0.6);
    _oval(24, 32, 6, 4.3, AppColors.cheek);
    _oval(22, 32, 0.9, 1.3, AppColors.soil800);
    _oval(26, 32, 0.9, 1.3, AppColors.soil800);
  }

  // 노루: 짧은 뿔 · 큰 귀 · 밝은 주둥이와 까만 코
  void _roedeer() {
    _stroke('M19 15 L16.5 5.5 M17.3 9 L13.5 7.3', AppColors.soil700, 1.7);
    _stroke('M29 15 L31.5 5.5 M30.7 9 L34.5 7.3', AppColors.soil700, 1.7);
    _oval(11.5, 19, 5.5, 2.8, AppColors.horse, rotate: -30);
    _oval(36.5, 19, 5.5, 2.8, AppColors.horse, rotate: 30);
    _oval(11.8, 19, 3.4, 1.4, AppColors.horseMuzzle, rotate: -30);
    _oval(36.2, 19, 3.4, 1.4, AppColors.horseMuzzle, rotate: 30);
    _oval(24, 27.5, 11.5, 12.5, AppColors.horse);
    _stitch('M15 24 C15.8 19 19.3 16.5 24 16.5 C28.7 16.5 32.2 19 33 24');
    _oval(24, 34, 6.2, 4.6, AppColors.horseMuzzle);
    _face(25.5, 4.6, 36, mouth: AppColors.horseDark);
    _oval(24, 32, 2.1, 1.5, AppColors.horseDark);
  }

  // 동백꽃: 붉은 꽃잎 다섯 장 · 노란 꽃술 · 짙은 초록 잎 두 장
  void _camellia() {
    _path('M24 27 C14 30 9 38 10 43 C17 43 23 36 24 27 Z', AppColors.green700);
    _path('M24 27 C34 30 39 38 38 43 C31 43 25 36 24 27 Z', AppColors.green600);
    _stitch('M23 30 C19 34 15 38 12.5 41', 0.7);
    _stitch('M25 30 C29 34 33 38 35.5 41', 0.7);
    for (final (x, y) in [(24.0, 14.0), (30.2, 18.5), (27.8, 25.8), (20.2, 25.8), (17.8, 18.5)]) {
      _circle(x, y, 6.3, AppColors.camellia);
    }
    _circle(24, 20.5, 5, AppColors.camelliaLight);
    _stitchCircle(24, 20.5, 7.5, 0.8, 1.6, 0.8);
    _circle(24, 20.5, 2.8, AppColors.stamen);
    for (final (x, y) in [(21.0, 18.0), (27.0, 18.0), (21.5, 23.5), (26.5, 23.5)]) {
      _circle(x, y, 0.9, AppColors.stamen);
    }
  }

  // 바다: 해와 겹겹의 물결, 물마루마다 흰 바느질
  void _sea() {
    _circle(31, 17, 5.5, AppColors.sunriseSun);
    _path('M0 27 Q6 23 12 27 T24 27 T36 27 T48 27 V48 H0 Z', AppColors.mapWave);
    _path('M0 34 Q6 30 12 34 T24 34 T36 34 T48 34 V48 H0 Z', AppColors.sky);
    _path('M0 41 Q6 37 12 41 T24 41 T36 41 T48 41 V48 H0 Z', AppColors.rain);
    _stitch('M2 27.5 Q6 24.5 12 27.5 T24 27.5 T36 27.5 T46 27.5');
    _stitch('M2 34.5 Q6 31.5 12 34.5 T24 34.5 T36 34.5 T46 34.5');
    _stitch('M2 41.5 Q6 38.5 12 41.5 T24 41.5 T36 41.5 T46 41.5');
    // 갈매기 한 마리
    _stroke('M12 15 Q14 13 16 15 Q18 13 20 15', AppColors.soil600, 1);
  }

  /// 유채꽃 한 송이: 작은 노란 꽃잎 덩이
  void _canolaCluster(double x, double y) {
    const dots = [(0.0, -3.2), (3.0, -1.0), (2.0, 2.6), (-2.0, 2.6), (-3.0, -1.0)];
    for (final (dx, dy) in dots) {
      _circle(x + dx, y + dy, 2.3, AppColors.stamen);
    }
    _circle(x, y, 1.6, AppColors.tangerine);
  }

  // 유채꽃: 초록 들판 위로 노란 꽃송이 셋
  void _canola() {
    _path('M0 35 C12 31 36 31 48 35 V48 H0 Z', AppColors.green300);
    for (final d in ['M16 40 C16 32 15.5 26 15.5 22', 'M25 40 C25 30 26 22 26.5 16', 'M33 40 C33 34 33.5 29 34 26', 'M25.5 30 C28 28 29.5 27.5 31 27.8']) {
      _stroke(d, AppColors.green600, 1.4);
    }
    _canolaCluster(15.5, 20);
    _canolaCluster(26.5, 14);
    _canolaCluster(34, 24.5);
    _stitch('M3 37 C14 34 34 34 45 37');
  }

  // 해녀: 검은 고무옷 두건 · 이마에 올린 물안경 · 물 위에 띄운 주황 테왁(그물 바느질)
  void _haenyeo() {
    _path('M9 50 C10 41 15.5 37.5 24 37.5 C32.5 37.5 38 41 39 50 Z', AppColors.blackpig);
    _circle(24, 24.5, 12.5, AppColors.blackpig);
    _stitch('M13.5 27 C13.5 18 18 13.5 24 13.5 C30 13.5 34.5 18 34.5 27');
    _oval(24, 27, 8.6, 8.2, AppColors.skin);
    // 이마에 올린 물안경: 둥근 유리 한 장 + 테
    final goggles = RRect.fromLTRBR(15.5, 15.5, 32.5, 22.5, const Radius.circular(3.5));
    _c.drawRRect(goggles, _fill(AppColors.sky));
    _c.drawRRect(goggles, _line(AppColors.blackpigLight, 1.2));
    _stroke('M18 17.6 L21 17.6', AppColors.white, 1, 0.9);
    _face(27, 3.6, 31);
    // 물결
    _path('M0 42 Q6 39 12 42 T24 42 T36 42 T48 42 V48 H0 Z', AppColors.sky);
    _stitch('M2 42.5 Q6 39.5 12 42.5 T24 42.5 T36 42.5 T46 42.5');
    // 테왁: 물 위에 뜬 주황 공 + 그물
    _circle(37.5, 39, 6, AppColors.tangerine);
    for (final d in ['M31.8 37.5 Q37.5 35 43.2 37.5', 'M31.6 40.5 Q37.5 43 43.4 40.5', 'M35 33.6 Q33.5 39 35 44.4', 'M40 33.6 Q41.5 39 40 44.4']) {
      _stroke(d, AppColors.soil700, 0.6, 0.7);
    }
    _stitchCircle(37.5, 39, 4.4, 0.7, 1.5, 0.85);
  }

  @override
  bool shouldRepaint(_ProfilePainter old) => old.icon != icon;
}
