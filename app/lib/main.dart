import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';
import 'package:supabase_flutter/supabase_flutter.dart' show Supabase;

import 'api/api_client.dart';
import 'app.dart';
import 'auth/auth_gateway.dart';
import 'auth/supabase_auth_gateway.dart';
import 'config.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // 한글 글꼴을 먼저 다 불러온 뒤 화면을 그립니다.
  // 글꼴이 늦게 오면 첫 화면의 칩·버튼 너비가 잘못 계산되어 글자가 잘립니다(웹 실행에서 발생).
  final loader = FontLoader('Jua')..addFont(rootBundle.load('assets/fonts/Jua-Regular.ttf'));
  await loader.load();

  // 구글 로그인(Supabase)은 설정이 있을 때만 켭니다. 없어도 앱은 로그인 없이 그대로 씁니다.
  AuthGateway auth = const NoAuthGateway();
  if (Config.supabaseConfigured) {
    try {
      await Supabase.initialize(url: Config.supabaseUrl, publishableKey: Config.supabaseKey);
      auth = SupabaseAuthGateway();
    } catch (_) {
      // 켜지 못하면 로그인만 빠지고 나머지는 그대로
    }
  }

  runApp(OreumApp(api: ApiClient(), auth: auth));
}
