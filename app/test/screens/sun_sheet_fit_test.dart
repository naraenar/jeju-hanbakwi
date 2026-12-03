// 해돋이 · 해넘이 바텀 모달이 휴대폰 한 화면에 스크롤 없이 다 들어가는지 (사용자 요청: "스크롤 해야 다 보이면 안 돼").
// 테스트 기본 글꼴은 글자마다 네모 한 칸이라 실제보다 넓게 잡혀 줄이 더 접힙니다. 그래서 앱이 쓰는 Jua 글꼴을 불러 실제와 같은 줄 수로 잽니다.
// 높이는 상태바를 뺀 실제로 쓸 수 있는 높이: 아이폰 SE(667-20), 작은 안드로이드(640), 보통 휴대폰(812, 763).

import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/theme.dart';
import 'package:jeju_hanbakwi/widgets/sun_spots_card.dart';
import 'package:material_ui/material_ui.dart';

import 'screen_support.dart';
import 'sun_spots_test.dart' show fullSunApi;

void main() {
  setUpAll(() async {
    final font = FontLoader(appFont)..addFont(rootBundle.load('assets/fonts/Jua-Regular.ttf'));
    await font.load();
  });

  const phones = [Size(375, 647), Size(360, 640), Size(390, 763), Size(375, 812)];
  // 낮(해넘이 명소) · 밤(내일 해돋이) · 새벽(해돋이 직전)
  const times = [(15, 12), (22, 40), (6, 40)];
  for (final phone in phones) {
    for (final sky in ['clear', 'cloudy', 'rain']) {
      for (final (hour, minute) in times) {
        testWidgets('${phone.width.round()}×${phone.height.round()} · $sky · $hour:$minute: 스크롤 없이 다 보이고 위로 지도가 조금 보임', (tester) async {
          await pumpApp(tester, api: fullSunApi(sky), clock: seoulAt(hour, minute), width: phone.width, keepSunSheet: true);
          tester.view.physicalSize = phone;
          await tester.pumpAndSettle();
          expect(find.byType(SunSpotsView), findsOneWidget);
          final scroll = tester.state<ScrollableState>(find.descendant(of: find.byType(BottomSheet), matching: find.byType(Scrollable)).first);
          expect(scroll.position.maxScrollExtent, 0);
          // 모달 위로 지도가 16px 넘게 보여야 "지도 위에 뜬 창"으로 읽힘
          expect(tester.getRect(find.byType(BottomSheet)).top, greaterThan(16));
          expect(tester.takeException(), isNull);
        });
      }
    }
  }
}
