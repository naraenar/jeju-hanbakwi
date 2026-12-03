// 화면 테스트 도우미: 가짜 서버(FakeApi)로 앱 전체를 휴대폰 크기로 띄웁니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:material_ui/material_ui.dart';

import '../support.dart';

/// 한국 시간 hh:mm 을 가리키는 시계 (일출 · 일몰 명소 추천을 정한 시각으로 시험)
DateTime Function() seoulAt(int h, int m) => () => DateTime.utc(2026, 12, 2, h, m).subtract(const Duration(hours: 9));

/// 휴대폰 크기(가로 400)로 앱을 띄우고 첫 불러오기가 끝날 때까지 기다립니다.
/// 시각을 정하지 않으면 한낮(12:00) — 해넘이 카드가 보이는 때입니다.
Future<FakeApi> pumpApp(WidgetTester tester, {bool fail = false, FakeApi? api, DateTime Function()? clock, double width = 400, FakeLocator? locator, FakeChatStore? chatStore}) async {
  tester.view.physicalSize = Size(width, 900);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  // 지도 비행기는 끝없이 반복해서 pumpAndSettle 이 끝나지 않습니다. 화면 테스트는 "애니메이션 줄이기"를 켠 기기로 봅니다
  // (비행기 자체는 felt_plane_test.dart 에서 따로 봄)
  tester.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(disableAnimations: true);
  addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
  api ??= FakeApi(fail: fail);
  await tester.pumpWidget(OreumApp(api: api, clock: clock ?? seoulAt(12, 0), locator: locator ?? FakeLocator(), chatStore: chatStore ?? FakeChatStore()));
  await tester.pumpAndSettle();
  return api;
}

