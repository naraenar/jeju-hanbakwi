"""해돋이 · 해넘이 시각과 그 무렵 날씨 (일출 · 일몰 명소 추천, docs/api.md 의 GET /sun-times).

Open-Meteo(무료, 키 없음)에서 오늘 · 내일 두 날의 해돋이 · 해넘이 시각과 시간별 날씨를 받아,
"해돋이 시각 무렵 날씨", "해넘이 시각 무렵 날씨" 로 정리합니다.

- 해돋이는 동쪽 성산, 해넘이는 서쪽 수월봉 기준입니다. 명소가 그쪽에 있고, 섬 동서 끝은 해 뜨고 지는 시각이 몇 분씩 다릅니다.
- 지금이 해돋이 쪽인지 해넘이 쪽인지는 화면이 사용자의 지금 시각으로 고릅니다. 서버는 시각과 날씨만 줍니다.
"""

import time

import httpx

URL = "https://api.open-meteo.com/v1/forecast"

# (위도, 경도) — 해돋이는 성산일출봉, 해넘이는 수월봉
SUNRISE_PLACE = (33.4581, 126.9426)
SUNSET_PLACE = (33.2956, 126.1628)

CACHE_SECONDS = 600  # 10분 동안은 다시 묻지 않습니다 (속도 + 상대 서버 배려)
_cache: dict = {"at": 0.0, "value": None}

# 응답이 5초 넘게 없으면 포기합니다. 이 정보가 없어도 화면은 추천 카드만 감추면 됩니다.
_http = httpx.Client(timeout=5)


class SunTimesUnavailable(Exception):
    """날씨 서비스가 응답하지 않거나 모양이 이상할 때."""


def sky_of(code: int) -> tuple[str, str]:
    """날씨 번호(WMO 코드) → (하늘: clear · cloudy · rain, 한글 이름).

    해가 보이는지가 중요해서, 구름 조금(2)까지는 clear 로 봅니다. 안개는 해를 가려 cloudy, 눈은 rain 과 같이 다룹니다.
    """
    if code == 0:
        return "clear", "맑음"
    if code == 1:
        return "clear", "대체로 맑음"
    if code == 2:
        return "clear", "구름 조금"
    if code == 3:
        return "cloudy", "흐림"
    if code in (45, 48):
        return "cloudy", "안개"
    if 51 <= code <= 57:
        return "rain", "이슬비"
    if 61 <= code <= 67:
        return "rain", "비"
    if 71 <= code <= 77 or code in (85, 86):
        return "rain", "눈"
    if 80 <= code <= 82:
        return "rain", "소나기"
    if code >= 95:
        return "rain", "뇌우"
    return "cloudy", "흐림"


def weather_at(place: dict, moment: str) -> dict:
    """그 시각("2026-12-02T07:18")이 든 시간("2026-12-02T07:00")의 날씨 · 기온."""
    hour = moment[:13] + ":00"
    hourly = place["hourly"]
    i = hourly["time"].index(hour)
    sky, label = sky_of(int(hourly["weather_code"][i]))
    return {"sky": sky, "label": label, "temp_c": round(float(hourly["temperature_2m"][i]), 1)}


def parse_days(sunrise_place: dict, sunset_place: dict) -> list[dict]:
    """Open-Meteo 두 곳의 응답 → 날짜마다 해돋이(동쪽) · 해넘이(서쪽) 시각과 그 무렵 날씨."""
    days = []
    for i, date in enumerate(sunrise_place["daily"]["time"]):
        rise = sunrise_place["daily"]["sunrise"][i]
        sett = sunset_place["daily"]["sunset"][i]
        days.append(
            {
                "date": date,
                "sunrise": rise[11:16],
                "sunset": sett[11:16],
                "sunrise_weather": weather_at(sunrise_place, rise),
                "sunset_weather": weather_at(sunset_place, sett),
            }
        )
    return days


def _fetch() -> list[dict]:
    """두 곳을 한 번에 묻습니다. 위도 · 경도를 쉼표로 이으면 Open-Meteo 가 곳마다 하나씩 목록으로 돌려줍니다."""
    response = _http.get(
        URL,
        params={
            "latitude": f"{SUNRISE_PLACE[0]},{SUNSET_PLACE[0]}",
            "longitude": f"{SUNRISE_PLACE[1]},{SUNSET_PLACE[1]}",
            "daily": "sunrise,sunset",
            "hourly": "weather_code,temperature_2m",
            "timezone": "Asia/Seoul",
            "forecast_days": 2,
        },
    )
    response.raise_for_status()
    places = response.json()
    if not isinstance(places, list) or len(places) != 2:
        raise ValueError("두 곳의 응답이 오지 않았습니다.")
    return places


def get_sun_times() -> dict:
    """오늘 · 내일 해돋이 · 해넘이 시각과 그 무렵 날씨."""
    if _cache["value"] and time.time() - _cache["at"] < CACHE_SECONDS:
        return _cache["value"]
    try:
        sunrise_place, sunset_place = _fetch()
        value = {"days": parse_days(sunrise_place, sunset_place)}
    except (httpx.HTTPError, KeyError, ValueError, IndexError, TypeError) as error:
        raise SunTimesUnavailable(str(error)) from error
    _cache.update(at=time.time(), value=value)
    return value
