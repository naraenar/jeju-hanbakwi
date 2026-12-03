// 지도 위 동백꽃 (웹의 lib/camellia.ts 와 같게): 사라봉 곁에 바람에 흔들리는 펠트 동백꽃을 두고,
// 누르면 사라봉을 권하는 안내 카드를 띄웁니다 (widgets/camellia_flower.dart · camellia_spot_card.dart).

const String camelliaSpotName = '사라봉';

/// 목록에서 동백꽃 오름 찾기 (자료에 없으면 null — 지도에 꽃을 그리지 않습니다)
T? findCamelliaSpot<T>(Iterable<T> items, String Function(T) nameOf) {
  for (final item in items) {
    if (nameOf(item) == camelliaSpotName) return item;
  }
  return null;
}
