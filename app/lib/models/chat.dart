// 오름 챗봇 (POST /chat, docs/api.md) 주고받는 모양과 순수 함수. 웹의 web/src/lib/chat.ts 와 같습니다.

/// 사용자 · 챗봇
enum ChatRole { user, model }

class ChatOreum {
  const ChatOreum({required this.id, required this.name});
  final int id;
  final String name;

  factory ChatOreum.fromJson(Map<String, dynamic> j) => ChatOreum(id: (j['id'] as num).toInt(), name: j['name'] as String);
}

class ChatLink {
  const ChatLink({required this.title, required this.url});
  final String title;

  /// Google 검색 실제 결과, 또는 서버가 규칙으로 만든 블로그 · 유튜브 · 인스타그램 검색 페이지
  final String url;

  factory ChatLink.fromJson(Map<String, dynamic> j) => ChatLink(title: j['title'] as String, url: j['url'] as String);
}

/// 대화 한 줄. 챗봇 답에는 오름 카드 · 링크가 붙습니다 (서버에 보낼 때는 role · text 만)
class ChatTurn {
  const ChatTurn({required this.role, required this.text, this.oreums = const [], this.links = const []});
  final ChatRole role;
  final String text;
  final List<ChatOreum> oreums;
  final List<ChatLink> links;

  /// 서버의 답 { reply, oreums, links }
  factory ChatTurn.fromReply(Map<String, dynamic> j) => ChatTurn(
        role: ChatRole.model,
        text: j['reply'] as String,
        oreums: [for (final o in (j['oreums'] as List? ?? const [])) ChatOreum.fromJson(o as Map<String, dynamic>)],
        links: [for (final l in (j['links'] as List? ?? const [])) ChatLink.fromJson(l as Map<String, dynamic>)],
      );
}

/// 서버가 받는 한도 (docs/api.md): 12줄, 한 줄 500자
const int maxChatMessages = 12;
const int maxChatText = 500;

/// 지난 대화 + 새 질문 → 서버에 보낼 대화 (JSON).
/// 오래된 것부터 버려 12줄 안으로, 챗봇의 긴 답은 500자로 자르고, 맨 앞은 늘 사용자 말로 둡니다.
List<Map<String, String>> chatRequest(List<ChatTurn> history, String question) {
  final all = [...history, ChatTurn(role: ChatRole.user, text: question)];
  var recent = all.length > maxChatMessages ? all.sublist(all.length - maxChatMessages) : all;
  while (recent.length > 1 && recent.first.role != ChatRole.user) {
    recent = recent.sublist(1);
  }
  return [
    for (final t in recent)
      {'role': t.role.name, 'text': t.text.length > maxChatText ? t.text.substring(0, maxChatText) : t.text},
  ];
}

/// 답 글을 보통 글 · 「오름 이름」 조각으로 나눕니다 (이름만 눈에 띄게 그리려고)
List<({String text, bool oreum})> replyParts(String text) {
  final parts = <({String text, bool oreum})>[];
  var last = 0;
  for (final m in RegExp(r'「([^」]{1,30})」').allMatches(text)) {
    if (m.start > last) parts.add((text: text.substring(last, m.start), oreum: false));
    parts.add((text: m.group(1)!, oreum: true));
    last = m.end;
  }
  if (last < text.length) parts.add((text: text.substring(last), oreum: false));
  return parts;
}
