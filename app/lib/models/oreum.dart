// 서버가 돌려주는 오름 자료의 모양 (docs/api.md 의 Oreum · /oreum-courses).
// 서버는 snake_case(relative_height), 앱은 camelCase(relativeHeight)라서 fromJson 에서 이름을 바꿉니다.
// 웹의 web/src/lib/oreum.ts 의 Oreum 타입과 같은 칸입니다.

/// 난이도 (서버의 easy · normal · hard)
enum Difficulty {
  easy('쉬움'),
  normal('보통'),
  hard('어려움');

  const Difficulty(this.label);

  /// 화면에 적는 이름
  final String label;

  /// 난이도 순서 (쉬움 0 → 어려움 2). 추천에서 "알맞은 난이도"와의 거리를 잴 때 씁니다.
  int get rank => index;

  /// 서버 글자 → 난이도. 모르는 값이면 '보통'으로 봅니다(화면이 죽지 않게).
  static Difficulty parse(Object? value) =>
      Difficulty.values.firstWhere((d) => d.name == value, orElse: () => Difficulty.normal);
}

/// 위치를 어디서 가져왔나: public(공공데이터) · osm(OpenStreetMap) · manual(직접 넣은 대략의 위치)
enum LocationSource { public, osm, manual }

double _toDouble(Object? v) => v is num ? v.toDouble() : 0;
double? _toDoubleOrNull(Object? v) => v is num ? v.toDouble() : null;
String _toStr(Object? v) => v is String ? v : '';

class Oreum {
  const Oreum({
    required this.id,
    required this.name,
    required this.city,
    required this.region,
    required this.area,
    required this.address,
    required this.lat,
    required this.lng,
    required this.locationSource,
    required this.elevation,
    required this.relativeHeight,
    required this.areaM2,
    required this.shape,
    required this.difficulty,
    required this.trailKm,
    required this.minutes,
    required this.summary,
    required this.description,
    required this.imageUrl,
    required this.imageCredit,
    required this.imageSourceUrl,
    required this.parking,
    required this.toilet,
    required this.restricted,
  });

  /// 공공데이터 오름현황의 연번 (같은 이름의 오름이 있어 이름 대신 씁니다)
  final int id;
  final String name;

  /// 행정시: 제주시 · 서귀포시
  final String city;

  /// "제주시 애월읍" 처럼 시 + 읍·면·동
  final String region;

  /// 섬 안의 쪽: 동 · 서 · 남 · 북 · 중산간
  final String area;
  final String address;

  /// 위도·경도 — 없으면 null 이고 지도에 그리지 않습니다
  final double? lat;
  final double? lng;
  final LocationSource? locationSource;

  /// 표고(m): 바다 수면에서 정상까지
  final double elevation;

  /// 비고(m): 기슭에서 정상까지 — 실제로 오르는 높이
  final double relativeHeight;
  final double areaM2;
  final String shape;

  /// 난이도 · 왕복 거리(km) · 왕복 시간(분) — 서버가 비고·면적·표고로 계산한 어림값
  final Difficulty difficulty;
  final double trailKm;
  final int minutes;

  /// 한 줄 소개 (없으면 빈 글자)
  final String summary;
  final String description;
  final String? imageUrl;
  final String? imageCredit;
  final String? imageSourceUrl;

  /// 주차장 · 화장실 — 모르면 null
  final bool? parking;
  final bool? toilet;

  /// 휴식년(출입 금지)
  final bool restricted;

  /// 지도에 그릴 수 있는지 (위경도가 있는지)
  bool get hasLocation => lat != null && lng != null;

  factory Oreum.fromJson(Map<String, dynamic> j) => Oreum(
        id: (j['id'] as num).toInt(),
        name: _toStr(j['name']),
        city: _toStr(j['city']),
        region: _toStr(j['region']),
        area: _toStr(j['area']),
        address: _toStr(j['address']),
        lat: _toDoubleOrNull(j['lat']),
        lng: _toDoubleOrNull(j['lng']),
        locationSource: LocationSource.values.where((s) => s.name == j['location_source']).firstOrNull,
        elevation: _toDouble(j['elevation']),
        relativeHeight: _toDouble(j['relative_height']),
        areaM2: _toDouble(j['area_m2']),
        shape: _toStr(j['shape']),
        difficulty: Difficulty.parse(j['difficulty']),
        trailKm: _toDouble(j['trail_km']),
        minutes: (j['minutes'] as num? ?? 0).toInt(),
        summary: _toStr(j['summary']),
        description: _toStr(j['description']),
        imageUrl: j['image_url'] as String?,
        imageCredit: j['image_credit'] as String?,
        imageSourceUrl: j['image_source_url'] as String?,
        parking: j['parking'] as bool?,
        toilet: j['toilet'] as bool?,
        restricted: j['restricted'] == true,
      );
}

/// 난이도별 코스 안의 오름 하나 (GET /oreum-courses)
class CourseOreum {
  const CourseOreum({
    required this.id,
    required this.name,
    required this.region,
    required this.relativeHeight,
    required this.trailKm,
    required this.minutes,
    required this.hasLocation,
  });

  final int id;
  final String name;
  final String region;
  final double relativeHeight;
  final double trailKm;
  final int minutes;
  final bool hasLocation;

  factory CourseOreum.fromJson(Map<String, dynamic> j) => CourseOreum(
        id: (j['id'] as num).toInt(),
        name: _toStr(j['name']),
        region: _toStr(j['region']),
        relativeHeight: _toDouble(j['relative_height']),
        trailKm: _toDouble(j['trail_km']),
        minutes: (j['minutes'] as num? ?? 0).toInt(),
        hasLocation: j['has_location'] == true,
      );
}

/// 코스 단계 안의 쪽 하나 (동 · 서 · 남 · 북 · 중산간)
class CourseArea {
  const CourseArea({required this.area, required this.oreums});
  final String area;
  final List<CourseOreum> oreums;

  factory CourseArea.fromJson(Map<String, dynamic> j) => CourseArea(
        area: _toStr(j['area']),
        oreums: [for (final o in (j['oreums'] as List? ?? const [])) CourseOreum.fromJson(o as Map<String, dynamic>)],
      );
}

/// 코스 한 단계 (쉬움 → 보통 → 어려움)
class CourseLevel {
  const CourseLevel({
    required this.difficulty,
    required this.label,
    required this.guide,
    required this.total,
    required this.areas,
  });

  final Difficulty difficulty;
  final String label;
  final String guide;
  final int total;
  final List<CourseArea> areas;

  factory CourseLevel.fromJson(Map<String, dynamic> j) => CourseLevel(
        difficulty: Difficulty.parse(j['difficulty']),
        label: _toStr(j['label']),
        guide: _toStr(j['guide']),
        total: (j['total'] as num? ?? 0).toInt(),
        areas: [for (final a in (j['areas'] as List? ?? const [])) CourseArea.fromJson(a as Map<String, dynamic>)],
      );
}
