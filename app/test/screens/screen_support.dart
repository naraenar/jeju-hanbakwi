// 화면 테스트 도우미: 가짜 서버(FakeApi)로 앱 전체를 휴대폰 크기로 띄웁니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/location/locator.dart';
import 'package:material_ui/material_ui.dart';

import '../support.dart';

/// 한국 시간 hh:mm 을 가리키는 시계 (일출 · 일몰 명소 추천을 정한 시각으로 시험)
DateTime Function() seoulAt(int h, int m) => () => DateTime.utc(2026, 12, 2, h, m).subtract(const Duration(hours: 9));

/// 휴대폰 크기(가로 400)로 앱을 띄우고 첫 불러오기가 끝날 때까지 기다립니다.
/// 시각을 정하지 않으면 한낮(12:00) — 해넘이 안내가 나오는 때입니다.
/// - 앱은 열자마자 내 위치를 찾습니다. 위치를 정하지 않으면 "못 찾음"으로 두어 섬 전체 지도로 시작합니다.
/// - 앱을 열면 해돋이 · 해넘이 바텀 모달이 올라옵니다. 그 모달을 보는 테스트가 아니면(keepSunSheet: false) 닫고 시작합니다.
Future<FakeApi> pumpApp(
  WidgetTester tester, {
  bool fail = false,
  FakeApi? api,
  DateTime Function()? clock,
  double width = 400,
  FakeLocator? locator,
  FakeChatStore? chatStore,
  bool keepSunSheet = false,
}) async {
  tester.view.physicalSize = Size(width, 900);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  api ??= FakeApi(fail: fail);
  await tester.pumpWidget(OreumApp(
    api: api,
    clock: clock ?? seoulAt(12, 0),
    locator: locator ?? FakeLocator(result: notFound),
    chatStore: chatStore ?? FakeChatStore(),
  ));
  await tester.pumpAndSettle();
  final close = find.byTooltip(Brand.sunSheet.close);
  if (!keepSunSheet && close.evaluate().isNotEmpty) {
    await tester.tap(close);
    await tester.pumpAndSettle();
  }
  return api;
}

/// 위치를 못 찾은 결과 (앱을 열 때 섬 전체로 시작하게)
const LocateResult notFound = (outcome: LocateOutcome.unavailable, where: null);

