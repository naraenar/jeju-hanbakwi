// 내 완등 기록 (GET /me/summits, docs/api.md 의 완등). 웹에서 같은 일은 web/src/lib/summits.ts 입니다.

/// 완등한 오름 하나: 오름 번호와 처음 완등 표시한 때(서버는 UTC 로 줍니다)
class Summit {
  const Summit({required this.oreumId, required this.createdAt});

  final int oreumId;
  final String createdAt;

  factory Summit.fromJson(Map<String, dynamic> j) =>
      Summit(oreumId: j['oreum_id'] as int, createdAt: j['created_at'] as String? ?? '');
}

/// 목록 맨 앞에 더합니다(최근 순). 이미 있으면 그대로 — 처음 완등한 때를 지킵니다
List<Summit> withSummit(List<Summit> list, Summit summit) =>
    list.any((s) => s.oreumId == summit.oreumId) ? list : [summit, ...list];

List<Summit> withoutSummit(List<Summit> list, int oreumId) => [for (final s in list) if (s.oreumId != oreumId) s];

/// "2026년 12월 4일" — 한국 시각 기준. 폰의 시간대와 상관없이 UTC 에 9시간을 더해 셉니다(제주는 늘 한국 시각).
/// 읽지 못하면 빈 글자 (웹 summitDateText 와 같음)
String summitDateText(String iso, {bool withYear = false}) {
  final parsed = DateTime.tryParse(iso);
  if (parsed == null) return '';
  final kst = parsed.toUtc().add(const Duration(hours: 9));
  final day = '${kst.month}월 ${kst.day}일';
  return withYear ? '${kst.year}년 $day' : day;
}
