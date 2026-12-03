import 'package:flutter/foundation.dart';

import '../location/locator.dart';
import '../map/jeju_map.dart';
import 'safe_notifier.dart';

/// 권한은 있는데 위치를 못 찾았을 때 지도를 대신 맞출 곳: 제주대학교 아라캠퍼스 (사용자 요청)
const LatLng fallbackWhere = (lat: 33.4556, lng: 126.5620);

/// 내 위치 상태: 처음 · 찾는 중 · 찾음 · 제주 밖 · 권한 거절 · 못 찾음 (웹 useMyLocation 과 같음)
enum MyLocationStatus { idle, locating, ok, outside, denied, unavailable }

/// "내 위치" 버튼을 눌렀을 때만 권한을 묻고 위치를 찾습니다. 위치는 서버로 보내지 않습니다.
class MyLocationController extends ChangeNotifier with SafeNotifier {
  MyLocationController({required this.locator});

  final Locator locator;

  MyLocationStatus status = MyLocationStatus.idle;

  /// 찾은 위치 (제주 지도 안일 때만)
  LatLng? where;

  /// 찾을 때마다 올리는 번호: 같은 자리를 다시 찾아도 지도가 그쪽으로 다시 옮겨 가게
  int found = 0;

  /// 찾기를 마칠 때마다 올리는 번호: 같은 결과(거절 등)가 거듭 나와도 화면이 매번 반응하게 (권한 안내 창 · 대신 맞추기)
  int attempts = 0;

  /// 마지막 찾기를 사람이 버튼으로 눌렀는지 (앱을 열 때 저절로 찾은 것과 알리는 방법이 다름)
  bool byUser = false;

  Future<void> locate({bool byUser = false}) async {
    if (status == MyLocationStatus.locating) return;
    this.byUser = byUser;
    status = MyLocationStatus.locating;
    notifyListeners();
    final r = await locator.locate();
    if (isDisposed) return;
    final p = r.where;
    if (r.outcome == LocateOutcome.found && p != null) {
      // 제주 밖(서울 등)이면 지도에 그리지 않고 안내만
      if (isOnMap(p.lat, p.lng)) {
        status = MyLocationStatus.ok;
        where = p;
        found++;
      } else {
        status = MyLocationStatus.outside;
        where = null;
      }
    } else {
      status = r.outcome == LocateOutcome.denied ? MyLocationStatus.denied : MyLocationStatus.unavailable;
      where = null;
    }
    attempts++;
    notifyListeners();
  }
}
