import 'package:flutter/foundation.dart';

import '../map/jeju_map.dart';
import '../map/map_view.dart';
import '../oreum_rules.dart';

/// 지도에서 지금 보이는 창(확대 · 이동)과 켜 둔 필터. 웹의 hooks/useMapView.ts + JejuMap 의 필터 상태입니다.
/// 계산은 모두 map/map_view.dart 의 순수 함수가 하고, 여기서는 값을 들고 알리기만 합니다.
class JejuMapController extends ChangeNotifier {
  MapView view = fullView;

  /// 켜 둔 필터 (처음엔 휴식년만 꺼 둠)
  Set<MapFilter> filters = defaultMapFilters;

  bool get zoomed => view.scale > minScale;

  /// 섬 전체(에 가까울) 때는 시·읍·면 이름표로 묶습니다
  bool get regionMode => view.scale < regionModeMaxScale;

  void _set(MapView next) {
    if (next == view) return;
    view = next;
    notifyListeners();
  }

  void zoomIn() => _set(zoomCenter(view, zoomStep));
  void zoomOut() => _set(zoomCenter(view, 1 / zoomStep));
  void reset() => _set(clampView(MapView(x: 0, y: 0, scale: minScale, aspect: view.aspect)));

  /// 시·읍·면 이름표를 누르면 그 지역 오름이 모두 보이게
  void fitTo(List<MapPoint> points) => _set(fitView(points, aspect: view.aspect));

  /// 손가락 두 개로 벌리고 끌 때: 시작할 때의 창에서 계산한 새 창으로 바꿉니다
  void setView(MapView next) => _set(clampView(next));

  /// 목록 · 검색 · 코스에서 고른 오름이 보이게: 섬 전체면 그 오름으로 확대, 창 밖이면 그쪽으로 옮기기
  void reveal(MapPoint point) {
    if (regionMode) {
      _set(centerOn(clampView(MapView(x: view.x, y: view.y, scale: focusScale, aspect: view.aspect)), point));
    } else if (!isInView(view, point)) {
      _set(centerOn(view, point));
    }
  }

  /// 지도 상자의 가로:세로를 알려 줍니다 (화면 가득 지도라 기기 · 방향마다 다름). 가운데와 배율은 그대로
  void setAspect(double aspect) => _set(withAspect(view, aspect));

  void toggleFilter(MapFilter filter) {
    filters = toggleMapFilter(filters, filter);
    notifyListeners();
  }
}
