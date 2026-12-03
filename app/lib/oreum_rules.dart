// 오름 검색 · 추천 · 지도 필터 규칙을 담은 순수 함수들. 화면 없이 테스트합니다(test/oreum_rules_test.dart).
// 웹의 web/src/lib/oreum.ts 와 같은 규칙 · 같은 결과입니다. 한쪽을 고치면 다른 쪽도 고치세요.

import 'dart:math' as math;

import 'location/locator.dart' show LatLng;
import 'map/jeju_map.dart' show isOnMap;
import 'models/oreum.dart';

// ── 상세 화면 글자 ─────────────────────────────────────────

/// 편의 시설 글자: 있음 · 없음 · 정보 없음(공공데이터에 값이 없을 때)
String facilityText(bool? value) {
  if (value == null) return '정보 없음';
  return value ? '있음' : '없음';
}

/// 상세 화면에 적는 위치 안내. 직접 넣은 대략의 위치만 알려 줍니다.
/// (OpenStreetMap 출처는 오름마다 적지 않고 지도 아래 오른쪽에 한 번)
String? locationNote(LocationSource? source) =>
    source == LocationSource.manual ? '지도 위치는 대략의 위치예요' : null;

/// 길찾기 출발지로 적는 이름 (웹 directions.ts 의 START_NAME)
const String startName = '내 위치';

/// 카카오맵 주소에 넣는 '이름,위도,경도' (좌표는 늘 위도, 경도 순서)
String _place(String name, double lat, double lng) => '${Uri.encodeComponent(name)},$lat,$lng';

/// 지도 앱 길찾기 주소 (카카오맵, 웹 directions.ts 와 같은 규칙).
/// - 오름 좌표가 있고 출발지(from)가 제주 지도 안이면: 출발지 → 오름
/// - 오름 좌표만 있으면: 오름까지 (출발지는 카카오맵이 정함)
/// - 오름 좌표가 없으면: 지역 + 이름으로 찾기
/// 제주 밖(서울 등)의 위치는 섬까지 길이 이어지지 않아 출발지로 쓰지 않습니다.
Uri directionsUrl(Oreum oreum, [LatLng? from]) {
  if (oreum.lat == null || oreum.lng == null) {
    return Uri.parse('https://map.kakao.com/?q=${Uri.encodeComponent('${oreum.region} ${oreum.name}')}');
  }
  final to = _place(oreum.name, oreum.lat!, oreum.lng!);
  if (usesStart(oreum, from)) {
    return Uri.parse('https://map.kakao.com/link/from/${_place(startName, from!.lat, from.lng)}/to/$to');
  }
  return Uri.parse('https://map.kakao.com/link/to/$to');
}

/// 길찾기에 출발지(내 위치)가 들어갔는지 — 화면 안내 문구용
bool usesStart(Oreum oreum, LatLng? from) =>
    oreum.lat != null && oreum.lng != null && from != null && isOnMap(from.lat, from.lng);

// ── 지도 필터 (쉬움 · 보통 · 어려움 · 휴식년, 여러 개를 함께 켬) ──────────

enum MapFilter {
  easy('쉬움'),
  normal('보통'),
  hard('어려움'),
  restricted('휴식년');

  const MapFilter(this.label);
  final String label;
}

/// 처음에는 휴식년(출입 금지)을 뺀 세 난이도를 모두 켜 둡니다
const Set<MapFilter> defaultMapFilters = {MapFilter.easy, MapFilter.normal, MapFilter.hard};

MapFilter _filterOf(Difficulty d) => MapFilter.values.byName(d.name);

/// 이 오름이 켜 둔 필터에 맞는지. 휴식년 오름은 '휴식년'이 켜져 있을 때만 보입니다
bool matchesMapFilter(Oreum oreum, Set<MapFilter> on) =>
    oreum.restricted ? on.contains(MapFilter.restricted) : on.contains(_filterOf(oreum.difficulty));

/// 필터 하나를 켜거나 끕니다 (새 묶음을 돌려주고 원래 묶음은 그대로)
Set<MapFilter> toggleMapFilter(Set<MapFilter> on, MapFilter filter) {
  final next = {...on};
  if (!next.remove(filter)) next.add(filter);
  return next;
}

/// 오름 수 앞에 붙일 말: 처음 상태(세 난이도)이거나 하나도 안 켰으면 없음, 아니면 켠 것들 ("쉬움·보통 ")
String mapFilterPrefix(Set<MapFilter> on) {
  if (on.isEmpty) return '';
  final same = on.length == defaultMapFilters.length && defaultMapFilters.every(on.contains);
  if (same) return '';
  return '${MapFilter.values.where(on.contains).map((f) => f.label).join('·')} ';
}

// ── 검색 (F3) ─────────────────────────────────────────────

/// 비교용으로 다듬기: 띄어쓰기와 "오름" 글자를 빼고 소문자로
String normalize(String text) => text.replaceAll(RegExp(r'\s+'), '').replaceAll('오름', '').toLowerCase();

/// 가나다순 (한글 음절은 유니코드 순서가 곧 가나다 순서입니다)
int _byName(Oreum a, Oreum b) => a.name.compareTo(b.name);

/// 오름 이름이나 지역으로 찾기. 이름이 맞는 오름이 먼저, 그다음 지역이 맞는 오름(같으면 가나다순).
/// 검색어가 비면 빈 목록입니다. ("오름" 만 쓴 것도 빈 검색어로 봅니다)
List<Oreum> searchOreums(List<Oreum> oreums, String query) {
  final q = normalize(query);
  if (q.isEmpty) return [];
  final byName = oreums.where((o) => normalize(o.name).contains(q)).toList()..sort(_byName);
  final byRegion = oreums.where((o) => !byName.contains(o) && normalize(o.region).contains(q)).toList()..sort(_byName);
  return [...byName, ...byRegion];
}

// ── 목록 탭: 가까운 순 ─────────────────────────────────────

/// 두 위경도 사이의 거리(km). 지구를 공으로 보는 하버사인 식 — 제주 안 거리에는 충분히 정확합니다
double distanceKm(LatLng a, LatLng b) {
  const earthKm = 6371.0;
  double rad(double deg) => deg * math.pi / 180;
  final dLat = rad(b.lat - a.lat);
  final dLng = rad(b.lng - a.lng);
  final h = math.pow(math.sin(dLat / 2), 2) + math.cos(rad(a.lat)) * math.cos(rad(b.lat)) * math.pow(math.sin(dLng / 2), 2);
  return 2 * earthKm * math.asin(math.sqrt(h));
}

/// 목록의 한 줄: 오름과 내 위치에서의 거리(km, 모르면 null)
typedef NearOreum = ({Oreum oreum, double? km});

/// 목록 탭 순서. 내 위치(here)를 알면 가까운 순, 모르면 가나다순.
/// 지도 위치가 없는 오름은 거리를 잴 수 없어 맨 뒤(가나다순)에 둡니다
List<NearOreum> byDistance(List<Oreum> oreums, LatLng? here) {
  final located = [
    for (final o in oreums)
      if (o.hasLocation) (oreum: o, km: here == null ? null : distanceKm(here, (lat: o.lat!, lng: o.lng!))),
  ];
  if (here == null) {
    located.sort((a, b) => _byName(a.oreum, b.oreum));
  } else {
    located.sort((a, b) => a.km!.compareTo(b.km!));
  }
  final unlocated = oreums.where((o) => !o.hasLocation).toList()..sort(_byName);
  return [...located, for (final o in unlocated) (oreum: o, km: null)];
}

/// 거리 글자: 1km 안은 m 단위(100m 단위로 반올림), 그 위는 소수 첫째 자리까지 km
String distanceText(double km) => km < 1 ? '${(km * 10).round() * 100}m' : '${km.toStringAsFixed(1)}km';

// ── 추천 (F4) ─────────────────────────────────────────────

/// 걸을 수 있는 시간: 30분 · 1시간 · 2시간 이상(제한 없음)
enum WalkLimit {
  min30(30),
  min60(60),
  long(null);

  const WalkLimit(this.minutes);
  final int? minutes;
}

/// 어디 쪽: 상관없음 · 제주시 · 서귀포시 · 동 · 서
enum AreaChoice {
  any(''),
  jeju('제주시'),
  seogwipo('서귀포시'),
  east('동'),
  west('서');

  const AreaChoice(this.value);
  final String value;
}

/// 추천 질문 네 개의 답. condition(컨디션)과 fitness(체력)는 0~2 점
class Answers {
  const Answers({required this.condition, required this.fitness, required this.walk, required this.area});
  final int condition; // 0 피곤 · 1 보통 · 2 가뿐
  final int fitness; // 0 거의 안 움직임 · 1 가끔 · 2 자주
  final WalkLimit walk;
  final AreaChoice area;

  Answers copyWith({int? condition, int? fitness, WalkLimit? walk, AreaChoice? area}) => Answers(
        condition: condition ?? this.condition,
        fitness: fitness ?? this.fitness,
        walk: walk ?? this.walk,
        area: area ?? this.area,
      );
}

class Recommendation {
  const Recommendation(this.oreum, this.reason);
  final Oreum oreum;
  final String reason;
}

/// 힘 점수 0~4 = 컨디션 + 체력
int powerScore(Answers a) => a.condition + a.fitness;

/// 힘 점수로 오를 수 있는 난이도들
List<Difficulty> allowedDifficulties(int power) {
  if (power <= 1) return [Difficulty.easy];
  if (power <= 3) return [Difficulty.easy, Difficulty.normal];
  return Difficulty.values;
}

/// 힘 점수에 가장 알맞은 난이도
Difficulty idealDifficulty(int power) {
  if (power <= 1) return Difficulty.easy;
  if (power <= 3) return Difficulty.normal;
  return Difficulty.hard;
}

bool _matchesArea(Oreum oreum, AreaChoice area) => switch (area) {
      AreaChoice.any => true,
      AreaChoice.jeju || AreaChoice.seogwipo => oreum.region.startsWith(area.value),
      _ => oreum.area == area.value,
    };

/// 추천 이유 한 줄
String recommendReason(Oreum oreum, Answers answers) {
  final power = powerScore(answers);
  final lead = answers.condition == 0
      ? '오늘 조금 피곤하다고 하셔서'
      : power >= 4
          ? '오늘 컨디션도 체력도 좋으셔서'
          : '오늘 컨디션에 맞춰';
  final fit = switch (oreum.difficulty) {
    Difficulty.easy => '부담 없이 오를 수 있는 곳',
    Difficulty.normal => '적당히 땀 나는 곳',
    Difficulty.hard => '도전해 볼 만한 곳',
  };
  return '$lead $fit을 골랐어요. 왕복 약 ${oreum.minutes}분이에요.';
}

/// 질문 답으로 오름 최대 3곳 추천. 휴식년 오름은 항상 뺍니다.
List<Recommendation> recommendOreums(List<Oreum> oreums, Answers answers, {int limit = 3}) {
  final power = powerScore(answers);
  final allowed = allowedDifficulties(power);
  final ideal = idealDifficulty(power).rank;
  final maxMinutes = answers.walk.minutes;

  final picked = oreums
      .where((o) =>
          !o.restricted &&
          allowed.contains(o.difficulty) &&
          (maxMinutes == null || o.minutes <= maxMinutes) &&
          _matchesArea(o, answers.area))
      .toList()
    ..sort((a, b) {
      final byFit = (a.difficulty.rank - ideal).abs() - (b.difficulty.rank - ideal).abs();
      if (byFit != 0) return byFit;
      final byTime = a.minutes - b.minutes;
      if (byTime != 0) return byTime;
      return _byName(a, b);
    });
  return [for (final o in picked.take(limit)) Recommendation(o, recommendReason(o, answers))];
}

/// "다랑쉬오름" → "다랑쉬" (추천 결과 제목 "오늘은 다랑쉬오롬!" 에 씁니다)
String withoutOreumSuffix(String name) => name.endsWith('오름') ? name.substring(0, name.length - 2) : name;
