import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/auth/auth_gateway.dart';
import 'package:jeju_hanbakwi/controllers/auth_controller.dart';
import 'package:jeju_hanbakwi/profile_rules.dart';
import 'package:jeju_hanbakwi/widgets/profile_icon.dart';
import 'package:jeju_hanbakwi/widgets/svg_path.dart';
import 'package:material_ui/material_ui.dart';

import 'support.dart';

void main() {
  group('svgPath (웹 그림 좌표 옮기기)', () {
    test('M L Z 로 닫힌 세모', () {
      final b = svgPath('M11 20 L13.5 8.5 L21.5 14.5 Z').getBounds();
      expect((b.left, b.top, b.right, b.bottom), (11, 8.5, 21.5, 20));
    });

    test('T 는 앞 Q 의 조절점을 뒤집어 이어 그림 (물결이 0~48 을 덮음)', () {
      final wave = svgPath('M0 27 Q6 23 12 27 T24 27 T36 27 T48 27 V48 H0 Z');
      final b = wave.getBounds();
      expect((b.left, b.right, b.bottom), (0, 48, 48));
      // 물마루 높이는 조절점(23)과 끝점(27)의 가운데(25). 뒤집힌 다음 칸(x=18)은 물골(29)
      expect((wave.contains(const Offset(6, 25.3)), wave.contains(const Offset(6, 24.7))), (true, false));
      expect((wave.contains(const Offset(18, 29.3)), wave.contains(const Offset(18, 28.7))), (true, false));
    });

    test('모르는 명령은 오류', () {
      expect(() => svgPath('M0 0 A1 1 0 0 1 2 2'), throwsFormatException);
    });
  });

  testWidgets('여덟 가지 아이콘이 모두 오류 없이 그려짐 (모르는 이름은 돌하르방)', (tester) async {
    await tester.pumpWidget(Directionality(
      textDirection: TextDirection.ltr,
      child: Wrap(children: [for (final (id, _) in profileIcons) ProfileIcon(icon: id, size: 48), const ProfileIcon(icon: 'cat')]),
    ));
    expect(tester.takeException(), isNull);
    expect(find.byType(ProfileIcon), findsNWidgets(9));
  });

  test('컨트롤러: 규칙에 맞지 않는 닉네임 · 모르는 아이콘은 저장하지 않음', () async {
    final gateway = FakeAuthGateway(user: const AuthUser(email: 'a@example.com', token: 't'));
    final auth = AuthController(gateway)..start();
    expect(auth.needsProfile, isTrue);
    expect(await auth.saveNickname('!'), isFalse);
    expect(await auth.saveProfileIcon('cat'), isFalse);
    expect(gateway.saved, isEmpty);
    expect(await auth.saveNickname(' 오름왕 '), isTrue);
    expect(gateway.saved.single, {'nickname': '오름왕'});
    auth.dispose();
  });
}
