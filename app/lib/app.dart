import 'package:material_ui/material_ui.dart';

import 'api/api_client.dart';
import 'app_scope.dart';
import 'auth/auth_gateway.dart';
import 'brand.dart';
import 'controllers/auth_controller.dart';
import 'controllers/my_reviews_controller.dart';
import 'controllers/summits_controller.dart';
import 'location/locator.dart';
import 'screens/home_shell.dart';
import 'storage/chat_store.dart';
import 'theme.dart';

/// 앱의 뿌리. api 를 밖에서 받으므로 테스트에서 가짜 서버를 넣을 수 있습니다.
class OreumApp extends StatefulWidget {
  const OreumApp({super.key, required this.api, this.clock = DateTime.now, this.locator = const Locator(), this.chatStore = const ChatStore(), this.auth = const NoAuthGateway()});
  final ApiClient api;

  /// 구글 로그인 (설정이 없거나 테스트면 빈 문)
  final AuthGateway auth;

  /// 지금 시각 (테스트에서는 정한 시각)
  final DateTime Function() clock;

  /// 위치 기능 (테스트에서는 가짜)
  final Locator locator;

  /// 챗봇 횟수 · 본인 키 저장 (테스트에서는 가짜)
  final ChatStore chatStore;

  @override
  State<OreumApp> createState() => _OreumAppState();
}

class _OreumAppState extends State<OreumApp> {
  final ShellController _shell = ShellController();
  late final AuthController _auth = AuthController(widget.auth, api: widget.api, clock: widget.clock)..start();
  late final SummitsController _summits = SummitsController(api: widget.api, auth: _auth);
  late final MyReviewsController _myReviews = MyReviewsController(api: widget.api, auth: _auth);

  @override
  void dispose() {
    _shell.dispose();
    _summits.dispose();
    _myReviews.dispose();
    _auth.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppScope(
      api: widget.api,
      shell: _shell,
      clock: widget.clock,
      locator: widget.locator,
      chatStore: widget.chatStore,
      auth: _auth,
      summits: _summits,
      myReviews: _myReviews,
      child: MaterialApp(
        title: Brand.name,
        debugShowCheckedModeBanner: false,
        theme: buildTheme(),
        home: const HomeShell(),
      ),
    );
  }
}
