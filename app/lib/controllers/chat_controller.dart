import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/chat.dart';
import 'safe_notifier.dart';

/// 보내는 중 · 쉬는 중 · 오류
enum ChatStatus { idle, sending, error }

/// 오름 챗봇 대화 상태 (웹 hooks/useChat.ts 와 같음). 서버는 대화를 저장하지 않아 여기서 들고 있습니다.
/// 대화 시트를 닫았다 열어도 이어지도록 HomeShell 이 하나를 만들어 계속 씁니다.
class ChatController extends ChangeNotifier with SafeNotifier {
  ChatController({required this.api});

  final ApiClient api;

  List<ChatTurn> turns = const [];
  ChatStatus status = ChatStatus.idle;

  /// 오류 안내 글과, '다시 보내기'로 보낼 질문
  String errorMessage = '';
  String _failedQuestion = '';

  /// 질문 보내기. 실패하면 질문은 대화에서 빼 두고 오류를 보여 줍니다
  Future<void> send(String question) async {
    final text = question.trim();
    if (text.isEmpty || status == ChatStatus.sending) return;
    final history = turns;
    turns = [...history, ChatTurn(role: ChatRole.user, text: text)];
    status = ChatStatus.sending;
    notifyListeners();
    try {
      final answer = await api.postChat(chatRequest(history, text));
      if (isDisposed) return;
      turns = [...turns, answer];
      status = ChatStatus.idle;
    } on ApiException catch (e) {
      if (isDisposed) return;
      turns = history;
      status = ChatStatus.error;
      errorMessage = e.message;
      _failedQuestion = text;
    }
    notifyListeners();
  }

  Future<void> retry() => status == ChatStatus.error ? send(_failedQuestion) : Future.value();

  void reset() {
    if (status == ChatStatus.sending) return;
    turns = const [];
    status = ChatStatus.idle;
    notifyListeners();
  }
}
