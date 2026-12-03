import 'dart:async';

import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/oreum.dart';
import '../models/sun_times.dart';
import '../sun_rules.dart';
import 'safe_notifier.dart';

/// 일출 · 일몰 명소 카드의 상태: 받는 중 · 보여 줌 · 감춤(날씨 서비스가 멈췄거나 자료가 없음)
enum SunSpotsStatus { loading, ready, hidden }

/// 카드 한 장에 넘길 값 (웹 useSunSpots 의 card 와 같음)
class SunSpotsCard {
  const SunSpotsCard({required this.plan, required this.time, required this.weather, required this.picks});

  final SpotPlan plan;

  /// 해돋이 · 해넘이 시각 "HH:MM"
  final String time;
  final SunWeatherAt weather;
  final SunPicks<Oreum> picks;
}

/// 일출 · 일몰 명소 추천에 쓰는 두 가지를 들고 있습니다:
/// 서버의 해돋이 · 해넘이 시각과 날씨(GET /sun-times), 사용자의 지금 한국 시각.
/// 지금 시각은 30초마다 다시 읽어 "남은 시간"이 줄어들고, 해가 지면 일출 쪽으로 저절로 바뀝니다.
class SunSpotsController extends ChangeNotifier with SafeNotifier {
  SunSpotsController({required this.api, DateTime Function()? clock}) : _clock = clock ?? DateTime.now {
    now = seoulClock(_clock());
  }

  final ApiClient api;

  /// 시계 (테스트에서 정한 시각을 넣으려고 밖에서 받습니다)
  final DateTime Function() _clock;
  Timer? _timer;

  bool loading = true;
  List<SunDayTimes> days = const [];

  /// 지금 한국 시각 "HH:MM"
  late String now;

  /// 서버에서 받고, 시계를 돌리기 시작합니다 (화면이 열릴 때 한 번)
  Future<void> load() async {
    _timer ??= Timer.periodic(const Duration(seconds: 30), (_) => tick());
    loading = true;
    notifyListeners();
    try {
      final list = await api.getSunTimes();
      if (isDisposed) return;
      days = list;
    } on ApiException {
      if (isDisposed) return;
      // 날씨 서비스가 멈춰도 화면은 그대로: 카드만 감춥니다
      days = const [];
    }
    loading = false;
    notifyListeners();
  }

  /// 시계를 다시 읽어, 분이 바뀌었으면 알립니다
  void tick() {
    final next = seoulClock(_clock());
    if (next == now) return;
    now = next;
    notifyListeners();
  }

  SunSpotsStatus get status {
    if (loading) return SunSpotsStatus.loading;
    return sunNow(now, days) == null ? SunSpotsStatus.hidden : SunSpotsStatus.ready;
  }

  /// 지금 보여 줄 카드. 받는 중이거나 감출 때는 null
  SunSpotsCard? card(List<Oreum> oreums) {
    if (loading) return null;
    final today = sunNow(now, days);
    if (today == null) return null;
    return SunSpotsCard(
      plan: today.plan,
      time: today.time,
      weather: today.weather,
      picks: pickSpots<Oreum>(oreums, (o) => o.name, today.plan.kind, today.weather.sky),
    );
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }
}
