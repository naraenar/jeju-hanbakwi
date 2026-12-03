// 챗봇 질문 횟수 제한의 순수 함수들 (웹 lib/chat-quota.ts 와 같음, test/chat_quota_test.dart).
// 서버 키로는 하루(한국 날짜) 3번만 묻고, 다 쓰면 사용자 본인 Gemini 키로 묻습니다. (docs/api.md POST /chat)

import 'dart:convert';

const freePerDay = 3;

/// 서버가 받는 키 길이 한도 (docs/api.md)
const maxKeyLength = 100;

/// 기기에 적어 두는 사용량: 어느 날(한국 날짜) 몇 번 물었는지
typedef ChatUsage = ({String date, int count});

/// 지금 → 한국 날짜 "YYYY-MM-DD". 해외에서 열어도 제주 기준 하루로 셉니다
String koreaDate(DateTime now) {
  final k = now.toUtc().add(const Duration(hours: 9));
  String two(int n) => n.toString().padLeft(2, '0');
  return '${k.year}-${two(k.month)}-${two(k.day)}';
}

/// 오늘 남은 무료 질문 수. 다른 날의 기록이면 새 하루라 3번
int remainingToday(ChatUsage? usage, String today) {
  final used = usage?.date == today ? usage!.count : 0;
  return (freePerDay - used).clamp(0, freePerDay);
}

/// 서버 키로 한 번 답을 받은 뒤의 사용량
ChatUsage addUse(ChatUsage? usage, String today) =>
    (date: today, count: (usage?.date == today ? usage!.count : 0) + 1);

String usageToJson(ChatUsage usage) => jsonEncode({'date': usage.date, 'count': usage.count});

/// 저장된 글 → 사용량. 망가졌거나 없으면 null (처음 쓰는 것처럼)
ChatUsage? parseUsage(String? raw) {
  if (raw == null || raw.isEmpty) return null;
  try {
    final value = jsonDecode(raw);
    if (value is Map && value['date'] is String && value['count'] is int) {
      return (date: value['date'] as String, count: value['count'] as int);
    }
  } on FormatException {
    // 망가진 글
  }
  return null;
}

/// 입력한 키 다듬기: 앞뒤 빈칸을 지우고, 비었거나 · 중간에 빈칸이 있거나 · 너무 길면 null
String? cleanKey(String input) {
  final key = input.trim();
  if (key.isEmpty || key.contains(RegExp(r'\s')) || key.length > maxKeyLength) return null;
  return key;
}
