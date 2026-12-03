// 서버(GET /sun-times)가 주는 오늘 · 내일 해돋이 · 해넘이 시각과 그 무렵 날씨 (docs/api.md).
// 웹에서 같은 모양은 web/src/lib/sun.ts 의 SunDayTimes 입니다.

/// 해돋이 · 해넘이 무렵 하늘: 맑음 · 흐림 · 비
enum SkyWeather { clear, cloudy, rain }

/// 그 시각 무렵의 날씨. label 은 서버가 준 이름 그대로("대체로 맑음")
class SunWeatherAt {
  const SunWeatherAt({required this.sky, required this.label, required this.tempC});

  final SkyWeather sky;
  final String label;
  final double tempC;

  factory SunWeatherAt.fromJson(Map<String, dynamic> j) => SunWeatherAt(
        // 모르는 값이 오면 화면이 죽지 않게 흐림으로 봅니다
        sky: SkyWeather.values.asNameMap()[j['sky']] ?? SkyWeather.cloudy,
        label: j['label'] as String? ?? '',
        tempC: (j['temp_c'] as num?)?.toDouble() ?? 0,
      );
}

/// 하루치: 해돋이(동쪽) · 해넘이(서쪽) 시각 "HH:MM"(한국 시간)과 그 무렵 날씨
class SunDayTimes {
  const SunDayTimes({
    required this.date,
    required this.sunrise,
    required this.sunset,
    required this.sunriseWeather,
    required this.sunsetWeather,
  });

  final String date;
  final String sunrise;
  final String sunset;
  final SunWeatherAt sunriseWeather;
  final SunWeatherAt sunsetWeather;

  factory SunDayTimes.fromJson(Map<String, dynamic> j) => SunDayTimes(
        date: j['date'] as String,
        sunrise: j['sunrise'] as String,
        sunset: j['sunset'] as String,
        sunriseWeather: SunWeatherAt.fromJson(j['sunrise_weather'] as Map<String, dynamic>),
        sunsetWeather: SunWeatherAt.fromJson(j['sunset_weather'] as Map<String, dynamic>),
      );
}
