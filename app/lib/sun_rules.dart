// 일출 · 일몰 명소 추천의 규칙 (순수 함수, test/sun_rules_test.dart).
// 웹의 web/src/lib/sun.ts · sun-weather.ts · sun-picks.ts 와 같은 경우를 같은 답으로 돌려줍니다.
// - 지금 시각 → 일출/일몰 · 하늘(노을 · 밤 · 새벽) · 남은 시간
// - 그 무렵 날씨 · 기온 → 옷차림 · 챙길 것 · 돌하르방 한마디
// - 해를 볼 수 있으면 명소 3곳, 흐리거나 비 오면 다른 오름 3곳 + 오름 이야기

import 'models/sun_times.dart';

enum SunEvent { sunrise, sunset }

/// 카드의 하늘: 해 뜬 뒤 ~ 해 지기 전은 노을, 해 진 뒤 ~ 해 뜨기 1시간 전은 밤, 그 뒤 해 뜰 때까지는 새벽
enum SkyMood { sunset, night, dawn }

/// 새벽 하늘로 바뀌는 때: 해 뜨기 이만큼(분) 전부터
const dawnMinutes = 60;

/// "07:21" → "오전 7:21", "17:24" → "오후 5:24", "12:05" → "오후 12:05"
String formatClock(String hhmm) {
  final [h, m] = [for (final p in hhmm.split(':')) int.parse(p)];
  final ampm = h < 12 ? '오전' : '오후';
  final hour = h % 12 == 0 ? 12 : h % 12;
  return '$ampm $hour:${m.toString().padLeft(2, '0')}';
}

/// 남은 분 → "48분", "1시간", "1시간 12분"
String formatRemaining(num minutes) {
  final m = minutes.round() < 0 ? 0 : minutes.round();
  final h = m ~/ 60, rest = m % 60;
  if (h == 0) return '$rest분';
  return rest == 0 ? '$h시간' : '$h시간 $rest분';
}

/// "07:21" → 441 (하루 중 몇 분째)
int toMinutes(String hhmm) {
  final [h, m] = [for (final p in hhmm.split(':')) int.parse(p)];
  return h * 60 + m;
}

/// 지금 고른 카드의 줄기: 일출/일몰, 오늘/내일, 하늘, 남은 분(자정을 넘어도 이어서 셉니다)
class SpotPlan {
  const SpotPlan({required this.kind, required this.day, required this.sky, required this.minutesLeft});
  final SunEvent kind;

  /// '오늘' · '내일' (해가 진 뒤에 보는 해돋이는 내일)
  final String day;
  final SkyMood sky;
  final int minutesLeft;

  @override
  bool operator ==(Object other) =>
      other is SpotPlan && other.kind == kind && other.day == day && other.sky == sky && other.minutesLeft == minutesLeft;

  @override
  int get hashCode => Object.hash(kind, day, sky, minutesLeft);

  @override
  String toString() => 'SpotPlan($kind, $day, $sky, $minutesLeft)';
}

/// 지금 시각으로 카드 줄기를 고릅니다.
/// - 해 뜬 뒤 ~ 해 지기 전: 일몰 명소, 노을 하늘 (해 뜨는 그 분부터)
/// - 해 진 뒤 ~ 해 뜨기 1시간 전: 일출 명소, 밤하늘 (해 지는 그 분부터)
/// - 해 뜨기 1시간 전 ~ 해 뜰 때: 일출 명소, 새벽 하늘
SpotPlan spotPlanAt(String now, String sunrise, String sunset) {
  final t = toMinutes(now), rise = toMinutes(sunrise), set = toMinutes(sunset);
  if (t >= rise && t < set) return SpotPlan(kind: SunEvent.sunset, day: '오늘', sky: SkyMood.sunset, minutesLeft: set - t);
  final day = t < rise ? '오늘' : '내일';
  // 해 진 뒤 자정 전이면 내일 해돋이까지: 오늘 남은 분 + 내일 해 뜨는 시각
  final left = day == '내일' ? 24 * 60 - t + rise : rise - t;
  return SpotPlan(kind: SunEvent.sunrise, day: day, sky: left <= dawnMinutes ? SkyMood.dawn : SkyMood.night, minutesLeft: left);
}

/// 지금 보여 줄 것: 카드 줄기 · 그 해돋이/해넘이 시각 · 그 무렵 날씨
typedef SunNow = ({SpotPlan plan, String time, SunWeatherAt weather});

/// 사용자의 지금 시각과 서버의 오늘 · 내일 자료로 카드 내용을 고릅니다.
/// 해가 진 뒤에는 내일 해돋이 시각 · 날씨를 씁니다(내일 자료가 없으면 오늘 것으로 어림). 오늘 자료가 없으면 null.
SunNow? sunNow(String now, List<SunDayTimes> days) {
  if (days.isEmpty) return null;
  final today = days.first;
  final plan = spotPlanAt(now, today.sunrise, today.sunset);
  if (plan.kind == SunEvent.sunset) return (plan: plan, time: today.sunset, weather: today.sunsetWeather);
  if (plan.day == '오늘') return (plan: plan, time: today.sunrise, weather: today.sunriseWeather);
  final next = days.length > 1 ? days[1] : today;
  final left = 24 * 60 - toMinutes(now) + toMinutes(next.sunrise);
  return (
    plan: SpotPlan(kind: plan.kind, day: plan.day, sky: left <= dawnMinutes ? SkyMood.dawn : SkyMood.night, minutesLeft: left),
    time: next.sunrise,
    weather: next.sunriseWeather,
  );
}

/// 한국 시간으로 지금 "HH:MM" (휴대폰이 어느 나라 시간에 맞춰져 있든 제주 기준). 한국은 서머타임이 없어 UTC+9 고정
String seoulClock(DateTime time) {
  final kst = time.toUtc().add(const Duration(hours: 9));
  return '${kst.hour.toString().padLeft(2, '0')}:${kst.minute.toString().padLeft(2, '0')}';
}

// ── 날씨 · 옷차림 ──

/// 해를 볼 수 있는 날씨인지 — 흐리거나 비가 오면 일출 · 일몰 명소를 추천하지 않습니다
bool canSeeSun(SkyWeather weather) => weather == SkyWeather.clear;

/// 챙길 것 그림
enum AdviceIcon { drink, water, fan, umbrella }

/// 기온으로 고르는 옷차림 · 챙길 것 · 돌하르방 한마디
typedef SunAdvice = ({String wear, String carry, AdviceIcon icon, String line});

/// 해돋이 · 해넘이 무렵 기온(℃)에 맞는 옷차림과 챙길 것.
/// 오름 꼭대기는 바람이 세서 실제보다 춥게 느껴지므로, 새벽(해돋이)은 3℃ 낮춰 봅니다.
/// 비가 오면 옷차림은 기온대로 두고, 챙길 것을 우산 · 미끄럽지 않은 신발로 바꿉니다.
SunAdvice sunAdvice(SunEvent kind, double tempC, [SkyWeather weather = SkyWeather.clear]) {
  final byTemp = _adviceByTemp(kind, tempC);
  if (weather != SkyWeather.rain) return byTemp;
  return (
    wear: byTemp.wear,
    carry: '우산 · 미끄럽지 않은 신발',
    icon: AdviceIcon.umbrella,
    line: '비 온 뒤 오름 흙길은 미끄러워요. 조심조심 다니세요.',
  );
}

SunAdvice _adviceByTemp(SunEvent kind, double tempC) {
  final sunrise = kind == SunEvent.sunrise;
  final feel = sunrise ? tempC - 3 : tempC;
  if (feel <= 4) {
    return (
      wear: '두꺼운 패딩 · 장갑 · 목도리',
      carry: '보온병에 따뜻한 음료',
      icon: AdviceIcon.drink,
      line: sunrise ? '새벽 꼭대기는 손이 꽁꽁 얼어요. 단단히 싸매고 오세요!' : '해 지면 금방 추워져요. 단단히 싸매고 오세요!',
    );
  }
  if (feel <= 11) {
    return (wear: '두툼한 겉옷', carry: '따뜻한 음료', icon: AdviceIcon.drink, line: '꼭대기 바람이 차가우니 겉옷을 꼭 챙기세요.');
  }
  if (feel <= 19) {
    return (
      wear: '가벼운 겉옷',
      carry: sunrise ? '따뜻한 음료' : '물 한 병',
      icon: sunrise ? AdviceIcon.drink : AdviceIcon.water,
      line: '걷기 좋은 날씨예요. 바람막이 하나면 넉넉해요.',
    );
  }
  if (feel <= 26) {
    return (wear: '반팔 + 얇은 겉옷', carry: '물 한 병', icon: AdviceIcon.water, line: '오르다 보면 땀이 나요. 물을 꼭 챙기세요.');
  }
  return (wear: '가벼운 반팔 · 모자', carry: '손풍기와 시원한 물', icon: AdviceIcon.fan, line: '후텁지근한 날이에요. 손풍기 챙겨서 천천히 오르세요.');
}

// ── 보여 줄 오름 ──

/// 해를 볼 수 있을 때 추천할 명소 3곳: 일출은 동쪽, 일몰은 서쪽을 보는 오름 (이름은 실제 자료의 이름)
const Map<SunEvent, List<({String name, String facing})>> spotPicks = {
  SunEvent.sunrise: [
    (name: '성산일출봉', facing: '동쪽 바다'),
    (name: '지미봉', facing: '동쪽 바다'),
    (name: '용눈이오름', facing: '동쪽 들판'),
  ],
  SunEvent.sunset: [
    (name: '새별오름', facing: '서쪽 들판'),
    (name: '수월봉', facing: '서쪽 바다'),
    (name: '송악산', facing: '남서쪽 바다'),
  ],
};

/// 흐리거나 비가 올 때 명소 대신 권하는 오름 3곳과 그 까닭
const Map<SkyWeather, List<({String name, String note})>> altPicks = {
  SkyWeather.cloudy: [
    (name: '거문오름', note: '삼나무 숲길이라 흐린 날에도 운치 있어요'),
    (name: '물영아리', note: '물안개 낀 습지 오름이 더 신비로워요'),
    (name: '민오름', note: '숲 그늘 따라 천천히 걷기 좋아요'),
  ],
  SkyWeather.rain: [
    (name: '도두봉', note: '15분이면 다녀오는 짧은 계단길'),
    (name: '사라봉', note: '시내에서 가깝고 길이 잘 닦여 있어요'),
    (name: '별도봉', note: '비 그친 뒤 바다 산책길로 이어져요'),
  ],
};

/// 흐리거나 비 올 때 돌하르방이 들려주는 오름 이야기
const Map<SkyWeather, String> oreumTips = {
  SkyWeather.cloudy: '오름은 화산이 터질 때 생긴 작은 산이에요. 제주에는 368개나 있답니다.',
  SkyWeather.rain: '비 온 뒤 오름 흙길은 미끄러워요. 나무 계단이 놓인 오름이 더 안전해요.',
};

/// 카드에 보여 줄 오름
typedef SunPicks<T> = ({List<({T oreum, String facing})> spots, List<({T oreum, String note})> alternatives, String tip});

/// 해돋이 · 해넘이 쪽과 날씨로 카드에 보여 줄 오름을 고릅니다. 이름이 자료에 없는 오름은 뺍니다(화면이 죽지 않게).
/// [nameOf] 로 이름을 꺼내 어떤 오름 모양에도 씁니다.
SunPicks<T> pickSpots<T>(List<T> oreums, String Function(T) nameOf, SunEvent kind, SkyWeather weather) {
  T? find(String name) {
    for (final o in oreums) {
      if (nameOf(o) == name) return o;
    }
    return null;
  }

  final clear = canSeeSun(weather);
  final bad = weather == SkyWeather.rain ? SkyWeather.rain : SkyWeather.cloudy;
  return (
    spots: [
      for (final p in spotPicks[kind]!)
        if (find(p.name) case final o?) (oreum: o, facing: p.facing),
    ],
    alternatives: clear
        ? const []
        : [
            for (final p in altPicks[bad]!)
              if (find(p.name) case final o?) (oreum: o, note: p.note),
          ],
    tip: clear ? '' : oreumTips[bad]!,
  );
}

// ── 카드 하늘 ──

/// 하늘 띠 색 이름 (실제 색은 theme.dart 에서 고릅니다)
enum SkyTone { navy, sunrisePlum, sunriseRed, sunriseEmber, twilightPurple, twilightMauve, twilightPink, cloudySky, stone, cloudGrey }

/// 하늘을 이루는 펠트 띠: 위에서부터 겹쳐 오린 천 조각. top 은 띠가 시작하는 높이(카드 높이의 %). 웹 sun-sky.ts 와 같습니다.
/// 남색은 맨 위 1/3 안에만 둡니다(어두운 색이 많으면 무거워 보여서). 흐림 · 비는 해 쪽 색 대신 회색 띠.
typedef SkyBand = ({SkyTone tone, double top});

List<SkyBand> skyBands(SkyMood sky, bool clear) {
  const navy = (tone: SkyTone.navy, top: 0.0);
  if (sky == SkyMood.sunset) {
    return clear
        ? const [
            navy,
            (tone: SkyTone.twilightPurple, top: 30.0),
            (tone: SkyTone.twilightMauve, top: 54.0),
            (tone: SkyTone.twilightPink, top: 76.0),
          ]
        : const [(tone: SkyTone.cloudySky, top: 0.0)];
  }
  final start = sky == SkyMood.night ? 33.0 : 25.0;
  if (!clear) return [navy, (tone: SkyTone.stone, top: start), (tone: SkyTone.cloudGrey, top: start + 27)];
  return sky == SkyMood.night
      ? const [navy, (tone: SkyTone.sunrisePlum, top: 33.0), (tone: SkyTone.sunriseRed, top: 60.0), (tone: SkyTone.sunriseEmber, top: 82.0)]
      : const [navy, (tone: SkyTone.sunrisePlum, top: 25.0), (tone: SkyTone.sunriseRed, top: 45.0), (tone: SkyTone.sunriseEmber, top: 65.0)];
}
