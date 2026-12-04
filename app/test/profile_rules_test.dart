import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/profile_rules.dart';

void main() {
  group('닉네임 규칙 (웹과 같음)', () {
    test('2~16자의 한글 · 영문 · 숫자 · _ 만', () {
      expect(nicknameError('오름왕'), isNull);
      expect(nicknameError('  jeju_01  '), isNull);
      expect(nicknameError(''), '닉네임을 적어 주세요.');
      expect(nicknameError('가'), nicknameRule);
      expect(nicknameError('가' * 17), nicknameRule);
      expect(nicknameError('오름 왕'), nicknameRule);
      expect(nicknameError('ㄱㄴ'), nicknameRule);
    });

    test('계정에 저장된 값은 규칙에 맞을 때만 씁니다', () {
      expect(readNickname({'nickname': ' 오름왕 '}), '오름왕');
      expect(readNickname({'nickname': '!!'}), isNull);
      expect(readNickname({'nickname': 3}), isNull);
      expect(readNickname(null), isNull);
    });
  });

  test('프로필 아이콘은 준비한 여덟 가지 이름만', () {
    expect(profileIcons.length, 8);
    expect(readProfileIcon({'profile_icon': 'haenyeo'}), 'haenyeo');
    expect(readProfileIcon({'profile_icon': 'cat'}), isNull);
    expect(readProfileIcon(const {}), isNull);
  });
}
