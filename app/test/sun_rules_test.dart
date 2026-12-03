// 일출 · 일몰 명소 추천 규칙 (lib/sun_rules.dart). 웹 sun.test.ts · sun-weather.test.ts 와 같은 경우를 시험합니다.

import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/sun_times.dart';
import 'package:jeju_hanbakwi/sun_rules.dart';

SpotPlan plan(SunEvent kind, String day, SkyMood sky, int left) => SpotPlan(kind: kind, day: day, sky: sky, minutesLeft: left);

void main() {
  test('formatClock: 오전 · 오후로 바꾸고 앞의 0은 뺀다', () {
    expect(formatClock('07:21'), '오전 7:21');
    expect(formatClock('17:24'), '오후 5:24');
    expect(formatClock('12:05'), '오후 12:05');
    expect(formatClock('00:40'), '오전 12:40');
  });

  test('formatRemaining: 한 시간 안쪽은 분만, 넘으면 시간과 분', () {
    expect(formatRemaining(48), '48분');
    expect(formatRemaining(60), '1시간');
    expect(formatRemaining(72), '1시간 12분');
    expect(formatRemaining(-3), '0분');
  });

  group('spotPlanAt', () {
    const rise = '07:21', set = '17:24';
    test('해 뜨기 전 새벽에는 오늘 일출, 해 뜬 그 분부터 일몰, 해 지는 그 분부터 내일 일출', () {
      expect(spotPlanAt('05:30', rise, set).kind, SunEvent.sunrise);
      expect(spotPlanAt('07:21', rise, set).kind, SunEvent.sunset);
      expect(spotPlanAt('17:24', rise, set), plan(SunEvent.sunrise, '내일', SkyMood.night, 837));
    });
    test('낮에는 노을 하늘과 해넘이까지 남은 분', () {
      expect(spotPlanAt('15:12', rise, set), plan(SunEvent.sunset, '오늘', SkyMood.sunset, 132));
    });
    test('해 진 뒤 밤에는 자정을 넘겨 센다', () {
      expect(spotPlanAt('22:40', rise, set), plan(SunEvent.sunrise, '내일', SkyMood.night, 521));
      expect(spotPlanAt('02:00', rise, set), plan(SunEvent.sunrise, '오늘', SkyMood.night, 321));
    });
    test('해 뜨기 딱 60분 전부터 새벽 하늘', () {
      expect(spotPlanAt('06:20', rise, set).sky, SkyMood.night);
      expect(spotPlanAt('06:21', rise, set), plan(SunEvent.sunrise, '오늘', SkyMood.dawn, 60));
      expect(spotPlanAt('07:20', rise, set).minutesLeft, 1);
    });
  });

  test('seoulClock: UTC 를 한국 시간(+9시간) HH:MM 으로', () {
    expect(seoulClock(DateTime.utc(2026, 12, 1, 22, 5)), '07:05');
    expect(seoulClock(DateTime.utc(2026, 12, 1, 8, 30)), '17:30');
  });

  group('sunNow', () {
    const clear = SunWeatherAt(sky: SkyWeather.clear, label: '맑음', tempC: 3);
    const rain = SunWeatherAt(sky: SkyWeather.rain, label: '이슬비', tempC: 5);
    const cloudy = SunWeatherAt(sky: SkyWeather.cloudy, label: '흐림', tempC: 9);
    const days = [
      SunDayTimes(date: '2026-12-02', sunrise: '07:18', sunset: '17:27', sunriseWeather: clear, sunsetWeather: cloudy),
      SunDayTimes(date: '2026-12-03', sunrise: '07:19', sunset: '17:27', sunriseWeather: rain, sunsetWeather: clear),
    ];

    test('낮에는 오늘 해넘이 시각과 해넘이 무렵 날씨', () {
      final r = sunNow('15:00', days)!;
      expect(r.plan, plan(SunEvent.sunset, '오늘', SkyMood.sunset, 147));
      expect((r.time, r.weather), ('17:27', cloudy));
    });
    test('새벽에는 오늘 해돋이', () {
      final r = sunNow('06:30', days)!;
      expect(r.plan, plan(SunEvent.sunrise, '오늘', SkyMood.dawn, 48));
      expect((r.time, r.weather), ('07:18', clear));
    });
    test('해 진 뒤에는 내일 해돋이 시각 · 날씨로 센다', () {
      final r = sunNow('22:40', days)!;
      expect(r.plan, plan(SunEvent.sunrise, '내일', SkyMood.night, 519));
      expect((r.time, r.weather), ('07:19', rain));
    });
    test('자료가 없으면 null, 내일 자료가 없으면 오늘 것으로 어림', () {
      expect(sunNow('12:00', const []), isNull);
      expect(sunNow('22:40', days.sublist(0, 1))!.time, '07:18');
    });
  });

  group('sunAdvice', () {
    test('맑을 때만 해를 볼 수 있다', () {
      expect(canSeeSun(SkyWeather.clear), isTrue);
      expect(canSeeSun(SkyWeather.cloudy), isFalse);
      expect(canSeeSun(SkyWeather.rain), isFalse);
    });
    test('추우면 패딩 · 따뜻한 음료, 새벽은 3℃ 더 춥게', () {
      expect(sunAdvice(SunEvent.sunset, 2).wear, contains('패딩'));
      expect(sunAdvice(SunEvent.sunset, 2).icon, AdviceIcon.drink);
      expect(sunAdvice(SunEvent.sunset, 7).wear, '두툼한 겉옷');
      expect(sunAdvice(SunEvent.sunrise, 7).wear, contains('패딩'));
      expect(sunAdvice(SunEvent.sunrise, 18).carry, '따뜻한 음료');
      expect(sunAdvice(SunEvent.sunset, 18).carry, '물 한 병');
    });
    test('더우면 손풍기, 비가 오면 우산 · 신발 (옷차림은 기온대로)', () {
      expect(sunAdvice(SunEvent.sunset, 29).icon, AdviceIcon.fan);
      final r = sunAdvice(SunEvent.sunset, 8, SkyWeather.rain);
      expect((r.wear, r.icon), ('두툼한 겉옷', AdviceIcon.umbrella));
      expect(r.carry, contains('우산'));
      expect(sunAdvice(SunEvent.sunset, 8, SkyWeather.cloudy).carry, '따뜻한 음료');
    });
    test('경계 기온: 11℃ 두툼한 겉옷, 12℃ 가벼운 겉옷', () {
      expect(sunAdvice(SunEvent.sunset, 11).wear, '두툼한 겉옷');
      expect(sunAdvice(SunEvent.sunset, 12).wear, '가벼운 겉옷');
    });
  });

  group('pickSpots', () {
    final names = ['성산일출봉', '용눈이오름', '새별오름', '수월봉', '송악산', '거문오름', '도두봉', '사라봉', '별도봉'];
    String id(String s) => s;

    test('맑으면 그쪽 명소만 (자료에 없는 지미봉은 빼고), 다른 오름 · 이야기는 없음', () {
      final r = pickSpots(names, id, SunEvent.sunrise, SkyWeather.clear);
      expect([for (final s in r.spots) s.oreum], ['성산일출봉', '용눈이오름']);
      expect(r.spots.first.facing, '동쪽 바다');
      expect(r.alternatives, isEmpty);
      expect(r.tip, '');
    });
    test('흐리면 숲 오름 · 비 오면 짧은 계단길 오름과 오름 이야기', () {
      final cloudy = pickSpots(names, id, SunEvent.sunset, SkyWeather.cloudy);
      expect([for (final s in cloudy.alternatives) s.oreum], ['거문오름']);
      expect(cloudy.tip, contains('368개'));
      final rain = pickSpots(names, id, SunEvent.sunset, SkyWeather.rain);
      expect([for (final s in rain.alternatives) s.oreum], ['도두봉', '사라봉', '별도봉']);
      expect(rain.spots, hasLength(3));
    });
  });

  group('skyBands (펠트 하늘 띠, 웹 sun-sky.test.ts 와 같은 경우)', () {
    test('남색은 맨 위에만, 카드 높이의 1/3 을 넘지 않는다', () {
      for (final sky in SkyMood.values) {
        for (final clear in [true, false]) {
          final bands = skyBands(sky, clear);
          if (!bands.any((b) => b.tone == SkyTone.navy)) continue;
          expect(bands.first.tone, SkyTone.navy);
          expect(bands[1].top, lessThanOrEqualTo(100 / 3 + 0.5));
        }
      }
    });
    test('일몰은 남색 → 보라 → 분홍, 일출은 붉은 주황으로 끝나고 새벽은 남색이 더 짧다', () {
      expect([for (final b in skyBands(SkyMood.sunset, true)) b.tone],
          [SkyTone.navy, SkyTone.twilightPurple, SkyTone.twilightMauve, SkyTone.twilightPink]);
      expect(skyBands(SkyMood.night, true).last.tone, SkyTone.sunriseEmber);
      expect(skyBands(SkyMood.dawn, true).last.tone, SkyTone.sunriseEmber);
      expect(skyBands(SkyMood.dawn, true)[1].top, lessThan(skyBands(SkyMood.night, true)[1].top));
    });
    test('띠는 위에서 아래로 차례대로', () {
      for (final sky in SkyMood.values) {
        for (final clear in [true, false]) {
          final tops = [for (final b in skyBands(sky, clear)) b.top];
          expect(tops, [...tops]..sort());
        }
      }
    });
  });
}
