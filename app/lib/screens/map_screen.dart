// 지도 탭: "오늘은 어느 오롬?" → 추천받기 → 제주 지도(오름 아이콘) → 출처 안내.
// 웹 첫 페이지의 위쪽 절반(대표 메시지 + 지도)과 바닥글입니다.

import 'package:material_ui/material_ui.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/map_controller.dart';
import '../controllers/my_location_controller.dart';
import '../controllers/oreums_controller.dart';
import '../controllers/search_controller.dart';
import '../controllers/sun_spots_controller.dart';
import '../theme.dart';
import '../widgets/jeju_map.dart';
import '../widgets/recommend_sheet.dart';
import '../widgets/site_footer.dart';
import '../widgets/state_views.dart';
import '../widgets/sun_spots_card.dart';

class MapScreen extends StatelessWidget {
  const MapScreen({
    super.key,
    required this.oreums,
    required this.map,
    required this.search,
    required this.sun,
    required this.myLocation,
  });
  final OreumsController oreums;
  final JejuMapController map;
  final OreumSearchController search;

  /// 일출 · 일몰 명소 추천 (지도 아래)
  final SunSpotsController sun;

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
      listenable: Listenable.merge([oreums, map, search, shell, sun]),
      builder: (context, _) {
        final ready = !oreums.loading && oreums.error == null;
        return SingleChildScrollView(
          // 확대했을 때는 지도가 손가락을 다 받도록 페이지를 멈춥니다 (웹의 touch-action: none)
          physics: map.zoomed ? const NeverScrollableScrollPhysics() : null,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 24, 16, 40),
                child: CenteredBody(
                  maxWidth: 1200,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      // 대표 메시지
                      Text(Brand.greeting, textAlign: TextAlign.center, style: displayText(AppText.displaySm)),
                      const SizedBox(height: 8),
                      Text(Brand.description, textAlign: TextAlign.center, style: bodyText(AppText.body)),
                      const SizedBox(height: 14),
                      Center(
                        child: FilledButton.icon(
                          onPressed: ready ? () => _recommend(context) : null,
                          icon: const Icon(Icons.auto_awesome, size: 18),
                          label: const Text(Brand.recommend),
                        ),
                      ),
                      const SizedBox(height: 24),
                      if (oreums.loading)
                        const MapLoading()
                      else if (oreums.error != null)
                        LoadError(message: oreums.error!, onRetry: oreums.loadOreums)
                      else
                        JejuMap(
                          oreums: oreums.oreums,
                          controller: map,
                          selectedIds: shell.selectedIds,
                          highlightIds: {for (final o in search.results(oreums.oreums)) o.id},
                          // 같은 아이콘을 다시 누르면 닫힘
                          onSelect: (ids) => shell.selectedIds.join() == ids.join() ? shell.close() : shell.open(ids),
                          onBackgroundTap: shell.close,
                          myLocation: myLocation,
                        ),
                      // 일출 · 일몰 명소 추천 (지도 아래). 오름 자료를 받은 뒤에 보여 줍니다.
                      // 해돋이 · 해넘이 정보를 받는 중이면 자리만 잡고, 날씨 서비스가 멈췄으면 카드를 감춥니다
                      if (ready && oreums.oreums.isNotEmpty)
                        ...switch (sun.card(oreums.oreums)) {
                          final card? => [
                            const SizedBox(height: 40),
                            SunSpotsView(card: card, onOpen: (id) => shell.open([id])),
                          ],
                          null when sun.status == SunSpotsStatus.loading => [
                            const SizedBox(height: 40),
                            const SunSpotsPlaceholder(),
                          ],
                          null => const <Widget>[],
                        },
                    ],
                  ),
                ),
              ),
              // 바닥글: 자료 출처 · 어림값 · 휴식년 안내 (화면 폭 가득, 웹과 같은 흙빛 펠트 띠)
              const SiteFooter(),
            ],
          ),
        );
      },
    );
  }
}
