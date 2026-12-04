// 웹 SVG 의 path 글자(d="M7 50 C8 43 ...")를 Flutter Path 로 바꿉니다.
// 웹 그림(ProfileIcon.tsx)의 좌표를 그대로 옮겨 써서, 손으로 다시 옮기다 틀리는 일을 줄이려는 것입니다.
// 웹 그림에 쓰는 절대 좌표 명령(M L H V C Q T Z)만 압니다.

import 'dart:ui';

Path svgPath(String d) {
  final tokens = RegExp(r'[A-Za-z]|-?\d*\.?\d+').allMatches(d).map((m) => m.group(0)!).toList();
  final path = Path();
  var i = 0;
  var cmd = '';
  var x = 0.0, y = 0.0;
  // T(이어지는 곡선)는 바로 앞 Q 의 조절점을 뒤집어 씁니다
  double? qx, qy;
  double n() => double.parse(tokens[i++]);
  bool isNum() => i < tokens.length && !RegExp(r'^[A-Za-z]$').hasMatch(tokens[i]);

  while (i < tokens.length) {
    if (!isNum()) cmd = tokens[i++];
    switch (cmd) {
      case 'M':
        x = n();
        y = n();
        path.moveTo(x, y);
        cmd = 'L'; // M 뒤에 이어진 숫자는 L 로 봅니다 (SVG 규칙)
        qx = null;
      case 'L':
        x = n();
        y = n();
        path.lineTo(x, y);
        qx = null;
      case 'H':
        x = n();
        path.lineTo(x, y);
        qx = null;
      case 'V':
        y = n();
        path.lineTo(x, y);
        qx = null;
      case 'C':
        final (x1, y1, x2, y2) = (n(), n(), n(), n());
        x = n();
        y = n();
        path.cubicTo(x1, y1, x2, y2, x, y);
        qx = null;
      case 'Q':
        qx = n();
        qy = n();
        x = n();
        y = n();
        path.quadraticBezierTo(qx, qy, x, y);
      case 'T':
        final cx = qx == null ? x : 2 * x - qx;
        final cy = qy == null || qx == null ? y : 2 * y - qy;
        qx = cx;
        qy = cy;
        x = n();
        y = n();
        path.quadraticBezierTo(cx, cy, x, y);
      case 'Z':
        path.close();
        qx = null;
      default:
        throw FormatException('모르는 path 명령: $cmd');
    }
    if (cmd == 'Z') cmd = '';
  }
  return path;
}
