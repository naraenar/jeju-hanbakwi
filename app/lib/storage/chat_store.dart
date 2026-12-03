// 챗봇의 "오늘 쓴 질문 수" · "본인 Gemini 키"를 기기에 적어 두는 유일한 문 (shared_preferences 는 이 파일에서만 씁니다).
// 키는 우리 서버에 저장하지 않고, 질문할 때만 서버를 거쳐 Gemini 로 갑니다. 웹에서 같은 일은 hooks/useChat.ts(localStorage)가 합니다.
// 테스트에서는 이 클래스를 가짜로 바꿔 끼웁니다 (test/support.dart 의 FakeChatStore).

import 'package:shared_preferences/shared_preferences.dart';

class ChatStore {
  const ChatStore();

  static const usageName = 'oreum-chat-usage';
  static const keyName = 'oreum-chat-gemini-key';

  /// 저장소를 못 열면(드문 기기 오류) 없는 것으로 봅니다 — 챗봇은 그래도 돌아가야 합니다
  Future<String?> read(String name) async {
    try {
      return await SharedPreferencesAsync().getString(name);
    } catch (_) {
      return null;
    }
  }

  /// value 가 null 이면 지웁니다
  Future<void> write(String name, String? value) async {
    try {
      final prefs = SharedPreferencesAsync();
      if (value == null) {
        await prefs.remove(name);
      } else {
        await prefs.setString(name, value);
      }
    } catch (_) {
      // 저장하지 못해도 이번 실행 동안은 컨트롤러가 기억합니다
    }
  }
}
