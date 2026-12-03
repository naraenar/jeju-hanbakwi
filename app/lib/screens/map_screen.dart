// 지도 탭: 다른 지도 앱처럼 화면 가득 제주 지도 (앱을 열면 내 위치를 찾아 그쪽으로 확대 — home_shell.dart).
// 지도 위에는 오름 수 · 내 위치 · 난이도 필터(위), 확대 버튼(오른쪽), 추천받기 · 지도 출처(왼쪽 아래)만 둡니다.
// 해돋이 · 해넘이 안내는 바텀 모달로, 자료 출처 바닥글은 목록 탭 끝으로 옮겼습니다.

import 'package:material_ui/material_ui.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/map_controller.dart';
import '../controllers/my_location_controller.dart';
import '../controllers/oreums_controller.dart';
import '../controllers/search_controller.dart';
import '../widgets/jeju_map.dart';
import '../widgets/recommend_sheet.dart';
import '../widgets/state_views.dart';

class MapScreen extends StatelessWidget {
  const MapScreen({
    super.key,
    required this.oreums,
    required this.map,
    required this.search,
    required this.myLocation,
  });
  final OreumsController oreums;
  final JejuMapController map;
  final OreumSearchController search;

  /// 내 위치 (지도에 감귤 모자 인형)
  final MyLocationController myLocation;

  Future<void> _recommend(BuildContext context) async {
    final shell = AppScope.of(context).shell;
    final picked = await showRecommendSheet(context, oreums: oreums.oreums);
    if (picked != null) shell.open([picked.oreum.id], reason: picked.reason);
  }

  @override
  Widget build(BuildContext context) {
    final shell = AppScope.of(context).shell;
    return ListenableBuilder(
      listenable: Listenable.merge([oreums, search, shell]),
      builder: (context, _) {
        if (oreums.loading) return const Center(child: Padding(padding: EdgeInsets.all(16), child: MapLoading()));
        if (oreums.error != null) {
          return Center(
            child: Padding(padding: const EdgeInsets.all(16), child: LoadError(message: oreums.error!, onRetry: oreums.loadOreums)),
          );
        }
        return Stack(children: [
          Positioned.fill(
            child: JejuMap(
              oreums: oreums.oreums,
              controller: map,
              selectedIds: shell.selectedIds,
              highlightIds: {for (final o in search.results(oreums.oreums)) o.id},
              // 같은 아이콘을 다시 누르면 닫힘
              onSelect: (ids) => shell.selectedIds.join() == ids.join() ? shell.close() : shell.open(ids),
              onBackgroundTap: shell.close,
              myLocation: myLocation,
            ),
          ),
          // 추천받기: 왼쪽 아래 (오른쪽 아래는 "돌하르방에게 묻기" 버튼 자리), 지도 출처 바로 위
          Positioned(
            left: 12,
            bottom: 40,
            child: FilledButton.icon(
              onPressed: () => _recommend(context),
              icon: const Icon(Icons.auto_awesome, size: 18),
              label: const Text(Brand.recommend),
            ),
          ),
        ]);
      },
    );
  }
}
