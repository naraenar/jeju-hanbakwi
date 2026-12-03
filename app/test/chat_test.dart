// 오름 챗봇 모양 · 순수 함수 (lib/models/chat.dart). 웹 chat.test.ts 와 같은 경우입니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/chat.dart';

void main() {
  group('chatRequest (서버에 보낼 대화)', () {
    test('지난 대화 뒤에 새 질문을 붙이고, 카드 · 링크는 보내지 않는다', () {
      final history = [
        const ChatTurn(role: ChatRole.user, text: '추천해 줘'),
        const ChatTurn(role: ChatRole.model, text: '「새별오름」 어때요?', oreums: [ChatOreum(id: 214, name: '새별오름')]),
      ];
      expect(chatRequest(history, '후기 링크도'), [
        {'role': 'user', 'text': '추천해 줘'},
        {'role': 'model', 'text': '「새별오름」 어때요?'},
        {'role': 'user', 'text': '후기 링크도'},
      ]);
    });

    test('12줄을 넘으면 오래된 것부터 버리고, 사용자 말로 시작한다', () {
      final history = [
        for (var i = 0; i < 20; i++) ChatTurn(role: i.isOdd ? ChatRole.model : ChatRole.user, text: '$i'),
      ];
      final req = chatRequest(history, '새 질문');
      expect(req.length, lessThanOrEqualTo(maxChatMessages));
      expect(req.first['role'], 'user');
      expect(req.last, {'role': 'user', 'text': '새 질문'});
    });

    test('챗봇의 긴 답은 500자로 자른다 (서버 한도)', () {
      final req = chatRequest([
        const ChatTurn(role: ChatRole.user, text: 'q'),
        ChatTurn(role: ChatRole.model, text: '가' * 800),
      ], '다음');
      expect(req[1]['text'], hasLength(500));
    });
  });

  group('replyParts (「오름」 나누기)', () {
    test('「」 안은 오름 조각, 괄호는 뺀다', () {
      expect(replyParts('「새별오름」과 「다랑쉬」를 추천해요.'), [
        (text: '새별오름', oreum: true),
        (text: '과 ', oreum: false),
        (text: '다랑쉬', oreum: true),
        (text: '를 추천해요.', oreum: false),
      ]);
    });

    test('「」 가 없으면 통째로 한 조각', () {
      expect(replyParts('안녕하세요'), [(text: '안녕하세요', oreum: false)]);
    });
  });

  test('서버의 답 읽기 (빈 목록도)', () {
    final t = ChatTurn.fromReply({
      'reply': '네',
      'oreums': [
        {'id': 86, 'name': '다랑쉬'},
      ],
      'links': [],
    });
    expect((t.role, t.text, t.oreums.single.name), (ChatRole.model, '네', '다랑쉬'));
    expect(t.links, isEmpty);
  });
}
