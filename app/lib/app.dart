import 'package:material_ui/material_ui.dart';

import 'api/api_client.dart';
import 'app_scope.dart';
import 'brand.dart';
import 'screens/home_shell.dart';
import 'theme.dart';

/// 앱의 뿌리. api 를 밖에서 받으므로 테스트에서 가짜 서버를 넣을 수 있습니다.
class OreumApp extends StatefulWidget {
  const OreumApp({super.key, required this.api, this.clock = DateTime.now});
  final ApiClient api;

  /// 지금 시각 (테스트에서는 정한 시각)
  final DateTime Function() clock;

  @override
  State<OreumApp> createState() => _OreumAppState();
}

class _OreumAppState extends State<OreumApp> {
  final ShellController _shell = ShellController();

  @override
  void dispose() {
    _shell.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppScope(
      api: widget.api,
      shell: _shell,
      clock: widget.clock,
      child: MaterialApp(
        title: Brand.name,
        debugShowCheckedModeBanner: false,
        theme: buildTheme(),
        home: const HomeShell(),
      ),
    );
  }
}
