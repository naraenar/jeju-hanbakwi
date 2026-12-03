import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/map/camellia.dart';

void main() {
  test('findCamelliaSpot: 오름 목록에서 사라봉을 찾고, 없으면 null', () {
    expect(camelliaSpotName, '사라봉');
    expect(findCamelliaSpot(['도두봉', '사라봉'], (n) => n), '사라봉');
    expect(findCamelliaSpot(['도두봉'], (n) => n), isNull);
  });
}
