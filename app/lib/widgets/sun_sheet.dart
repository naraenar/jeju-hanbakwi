// 해돋이 · 해넘이 안내 바텀 모달: 앱을 열 때마다 한 번, 지도 위로 아래에서 올라옵니다 (home_shell.dart 가 띄움).
// 예전에 지도 아래 두던 돌하르방 일출 · 일몰 카드(SunSpotsView)를 그대로 담고, 위에 손잡이만 더했습니다(닫기는 끌어내리기 · 바깥 누르기).
// 시계가 넘어가면 남은 시간이 줄도록 SunSpotsController 를 듣습니다. 명소를 누르면 모달을 닫고 그 오름 상세를 엽니다.

import 'package:material_ui/material_ui.dart';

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
    // 내용 높이만큼만 올라오게(화면보다 길 때만 화면 높이까지). 끌어내리거나 바깥을 누르면 닫힙니다 — 그래서 X 버튼은 두지 않습니다
    isScrollControlled: true,
    useSafeArea: true,
    backgroundColor: AppColors.cream,
    // 테마의 손잡이(48px 칸)는 위 여백이 커서 끄고, 아래 _Handle 로 작게 그립니다
    showDragHandle: false,
    builder: (context) => ListenableBuilder(
      listenable: sun,
      builder: (context, _) {
        final card = sun.card(oreums);
        // 아주 작은 화면에서만 넘치니 그때를 위한 스크롤 (보통은 한눈에 다 보여 스크롤이 생기지 않음)
        return SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            const _Handle(),
            // 시계가 넘어가 감출 때가 되면(날씨 자료가 끊기는 등) 손잡이만 남깁니다
            if (card != null)
              SunSpotsView(
                card: card,
                onOpen: (id) {
                  Navigator.of(context).pop();
                  onOpen(id);
                },
              ),
          ]),
        );
      },
    ),
  );
}

/// 끌어내려 닫을 수 있다는 걸 알리는 작은 손잡이 (위 여백을 겸함)
class _Handle extends StatelessWidget {
  const _Handle();

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 6),
        child: Container(
          width: 36,
          height: 4,
          decoration: BoxDecoration(color: AppColors.soil300, borderRadius: BorderRadius.circular(2)),
        ),
      );
}
