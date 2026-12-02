import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';

import 'api/api_client.dart';
import 'app.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // 한글 글꼴을 먼저 다 불러온 뒤 화면을 그립니다.
  // 글꼴이 늦게 오면 첫 화면의 칩·버튼 너비가 잘못 계산되어 글자가 잘립니다(웹 실행에서 발생).
  final loader = FontLoader('Jua')..addFont(rootBundle.load('assets/fonts/Jua-Regular.ttf'));
  await loader.load();

  runApp(OreumApp(api: ApiClient()));
}
