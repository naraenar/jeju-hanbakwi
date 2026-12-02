// 화면 테스트 도우미: 가짜 서버(FakeApi)로 앱 전체를 휴대폰 크기로 띄웁니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:material_ui/material_ui.dart';

import '../support.dart';

/// 휴대폰 크기(가로 400)로 앱을 띄우고 첫 불러오기가 끝날 때까지 기다립니다.
Future<FakeApi> pumpApp(WidgetTester tester, {bool fail = false}) async {
  tester.view.physicalSize = const Size(400, 900);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  final api = FakeApi(fail: fail);
  await tester.pumpWidget(OreumApp(api: api));
  await tester.pumpAndSettle();
  return api;
}

