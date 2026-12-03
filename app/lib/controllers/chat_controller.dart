import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/chat.dart';
import '../models/chat_quota.dart';
import '../storage/chat_store.dart';
import 'safe_notifier.dart';

/// 보내는 중 · 쉬는 중 · 오류
enum ChatStatus { idle, sending, error }

/// 오름 챗봇 대화 상태 (웹 hooks/useChat.ts 와 같음). 서버는 대화를 저장하지 않아 여기서 들고 있습니다.
/// 대화 시트를 닫았다 열어도 이어지도록 HomeShell 이 하나를 만들어 계속 씁니다.
/// 서버 키로는 하루 3번(models/chat_quota.dart). 횟수와 본인 키는 이 기기에만 적어 둡니다(서버는 세지도 저장하지도 않음).
class ChatController extends ChangeNotifier with SafeNotifier {
  ChatController({required this.api, this.store = const ChatStore(), this.clock = DateTime.now});

  final ApiClient api;
  final ChatStore store;

  /// 지금 시각 (오늘이 어느 날인지. 테스트에서는 정한 시각)
  final DateTime Function() clock;

  ChatUsage? _usage;
  String? _apiKey;

  /// 기기에 적어 둔 횟수 · 키 읽기. HomeShell 이 만들 때 한 번 부릅니다
  Future<void> load() async {
    final usage = parseUsage(await store.read(ChatStore.usageName));
    final key = await store.read(ChatStore.keyName);
    if (isDisposed) return;
    _usage = usage;
    _apiKey = key;
    notifyListeners();
  }

  int get remaining => remainingToday(_usage, koreaDate(clock()));
  bool get hasKey => _apiKey != null;

  /// 오늘 무료 질문을 다 썼고 본인 키도 없음 → 시트는 입력칸 대신 키 입력을 보여 줍니다
  bool get needsKey => !hasKey && remaining == 0;

  /// 키 넣기. 모양이 틀리면 false
  bool saveKey(String input) {
    final key = cleanKey(input);
    if (key == null) return false;
    _apiKey = key;
    store.write(ChatStore.keyName, key);
    notifyListeners();
    return true;
  }

  void forgetKey() {
    _apiKey = null;
    store.write(ChatStore.keyName, null);
    notifyListeners();
  }

  List<ChatTurn> turns = const [];
  ChatStatus status = ChatStatus.idle;

  /// 오류 안내 글과, '다시 보내기'로 보낼 질문
  String errorMessage = '';
  String _failedQuestion = '';

  /// 질문 보내기. 실패하면 질문은 대화에서 빼 두고 오류를 보여 줍니다
  Future<void> send(String question) async {
    final text = question.trim();
    if (text.isEmpty || status == ChatStatus.sending || needsKey) return;
    final history = turns;
    turns = [...history, ChatTurn(role: ChatRole.user, text: text)];
    status = ChatStatus.sending;
    notifyListeners();
    try {
      final answer = await api.postChat(chatRequest(history, text), apiKey: _apiKey);
      if (isDisposed) return;
      turns = [...turns, answer];
      status = ChatStatus.idle;
      // 답을 받은 질문만 셉니다(오류는 세지 않음). 본인 키로 물은 것은 세지 않습니다
      if (_apiKey == null) {
        _usage = addUse(_usage, koreaDate(clock()));
        store.write(ChatStore.usageName, usageToJson(_usage!));
      }
    } on ApiException catch (e) {
      if (isDisposed) return;
      turns = history;
      // 거절된 키(400)는 지워서 다시 넣게 합니다
      if (e.statusCode == 400 && _apiKey != null) {
        _apiKey = null;
        store.write(ChatStore.keyName, null);
      }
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
