// 마이 메뉴 탭: 사용자 요청으로 일단 비워 둡니다(무엇을 넣을지 정해지면 채움). 지금은 "준비 중" 안내만.

import 'package:material_ui/material_ui.dart';

import '../brand.dart';
import '../widgets/state_views.dart';

class MyMenuScreen extends StatelessWidget {
  const MyMenuScreen({super.key});

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.all(16),
        child: Center(child: CenteredBody(child: EmptyCard(message: Brand.myMenu.empty))),
      );
}
