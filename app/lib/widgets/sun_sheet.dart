// 해돋이 · 해넘이 안내 바텀 모달: 앱을 열 때마다 한 번, 지도 위로 아래에서 올라옵니다 (home_shell.dart 가 띄움).
// 예전에 지도 아래 두던 돌하르방 일출 · 일몰 카드(SunSpotsView)를 그대로 담고, 위에 손잡이와 닫기 버튼만 더했습니다.
// 시계가 넘어가면 남은 시간이 줄도록 SunSpotsController 를 듣습니다. 명소를 누르면 모달을 닫고 그 오름 상세를 엽니다.

import 'package:material_ui/material_ui.dart';

import '../brand.dart';
import '../controllers/sun_spots_controller.dart';
import '../models/oreum.dart';
import '../theme.dart';
import 'sun_spots_card.dart';

Future<void> showSunSheet(
  BuildContext context, {
  required SunSpotsController sun,
  required List<Oreum> oreums,
  required ValueChanged<int> onOpen,
}) {
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    backgroundColor: AppColors.cream,
    builder: (context) => DraggableScrollableSheet(
      expand: false,
      initialChildSize: 0.78,
      minChildSize: 0.3,
      maxChildSize: 0.95,
      builder: (context, scroll) => ListenableBuilder(
        listenable: sun,
        builder: (context, _) {
          final card = sun.card(oreums);
          return ListView(
            controller: scroll,
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
            children: [
              Align(
                alignment: Alignment.centerRight,
                child: IconButton(
                  tooltip: Brand.sunSheet.close,
                  onPressed: () => Navigator.of(context).pop(),
                  icon: const Icon(Icons.close, color: AppColors.soil600),
                ),
              ),
              // 시계가 넘어가 감출 때가 되면(날씨 자료가 끊기는 등) 빈칸 대신 닫기만 남깁니다
              if (card != null)
                SunSpotsView(
                  card: card,
                  onOpen: (id) {
                    Navigator.of(context).pop();
                    onOpen(id);
                  },
                ),
            ],
          );
        },
      ),
    ),
  );
}
