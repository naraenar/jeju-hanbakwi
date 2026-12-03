// 마이 메뉴 탭: 메뉴는 아직 비워 두고("준비 중" 안내), 아래에 자료 출처 안내만 둡니다.
// 자료 안내는 목록 끝 바닥글을 뺀 뒤 사용자 요청으로 여기로 옮겼습니다 (공공데이터 · OpenStreetMap 출처).

import 'package:material_ui/material_ui.dart';

import '../brand.dart';
import '../theme.dart';
import '../widgets/felt_paint.dart';
import '../widgets/state_views.dart';

class MyMenuScreen extends StatelessWidget {
  const MyMenuScreen({super.key});

  @override
  Widget build(BuildContext context) => ListView(
        padding: const EdgeInsets.all(16),
        children: [
          CenteredBody(child: EmptyCard(message: Brand.myMenu.empty)),
          const SizedBox(height: 16),
          const CenteredBody(child: _SourceCard()),
        ],
      );
}

/// 자료 출처 안내 카드
class _SourceCard extends StatelessWidget {
  const _SourceCard();

  @override
  Widget build(BuildContext context) => FeltCard(
        color: AppColors.white,
        padding: const EdgeInsets.all(16),
        child: SizedBox(
          width: double.infinity,
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              const Icon(Icons.info_outline, size: 18, color: AppColors.green700),
              const SizedBox(width: 6),
              Text(Brand.myMenu.sourceTitle, style: displayText(AppText.cardTitle)),
            ]),
            const SizedBox(height: 8),
            Text(Brand.myMenu.source, style: bodyText(AppText.caption, color: AppColors.soil700)),
          ]),
        ),
      );
}
