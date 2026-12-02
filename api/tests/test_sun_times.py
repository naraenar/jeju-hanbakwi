"""해돋이 · 해넘이 시각과 그 무렵 날씨 (GET /sun-times). 진짜 날씨 서버(Open-Meteo)는 부르지 않습니다."""

import main
from deps import get_sun_times_service
from services.sun_times import SunTimesUnavailable, parse_days, sky_of, weather_at


def _place(daily_key: str, moments: list[str], codes: dict[str, int], temps: dict[str, float]) -> dict:
    """Open-Meteo 한 곳의 응답 모양. 시간별 값은 이틀 48시간을 채우고, 원하는 시간만 바꿉니다."""
    hours = [f"2026-12-0{d}T{h:02d}:00" for d in (2, 3) for h in range(24)]
    return {
        "daily": {"time": ["2026-12-02", "2026-12-03"], daily_key: moments},
        "hourly": {
            "time": hours,
            "weather_code": [codes.get(h, 0) for h in hours],
            "temperature_2m": [temps.get(h, 10.0) for h in hours],
        },
    }


# 동쪽(해돋이): 오늘 07:18 맑음 3.14℃, 내일 07:19 비
EAST = _place(
    "sunrise",
    ["2026-12-02T07:18", "2026-12-03T07:19"],
    {"2026-12-02T07:00": 0, "2026-12-03T07:00": 63},
    {"2026-12-02T07:00": 3.14, "2026-12-03T07:00": 5.0},
)
# 서쪽(해넘이): 오늘 17:24 흐림 9.4℃, 내일 17:25 구름 조금
WEST = _place(
    "sunset",
    ["2026-12-02T17:24", "2026-12-03T17:25"],
    {"2026-12-02T17:00": 3, "2026-12-03T17:00": 2},
    {"2026-12-02T17:00": 9.4},
)


def test_sky_codes():
    # 해가 보이는지가 기준: 구름 조금까지는 clear, 안개는 cloudy, 눈은 rain 과 같이
    assert sky_of(0) == ("clear", "맑음")
    assert sky_of(2) == ("clear", "구름 조금")
    assert sky_of(3) == ("cloudy", "흐림")
    assert sky_of(45) == ("cloudy", "안개")
    assert sky_of(53) == ("rain", "이슬비")
    assert sky_of(63) == ("rain", "비")
    assert sky_of(73) == ("rain", "눈")
    assert sky_of(81) == ("rain", "소나기")
    assert sky_of(96) == ("rain", "뇌우")


def test_weather_at_uses_the_hour_containing_the_moment():
    assert weather_at(EAST, "2026-12-02T07:18") == {"sky": "clear", "label": "맑음", "temp_c": 3.1}
    assert weather_at(WEST, "2026-12-02T17:24") == {"sky": "cloudy", "label": "흐림", "temp_c": 9.4}


def test_parse_days_sunrise_from_east_sunset_from_west():
    days = parse_days(EAST, WEST)
    assert [d["date"] for d in days] == ["2026-12-02", "2026-12-03"]
    assert days[0]["sunrise"] == "07:18" and days[0]["sunset"] == "17:24"
    assert days[1]["sunrise_weather"]["sky"] == "rain"
    assert days[1]["sunset_weather"] == {"sky": "clear", "label": "구름 조금", "temp_c": 10.0}


def test_sun_times_endpoint(client):
    main.app.dependency_overrides[get_sun_times_service] = lambda: lambda: {"days": parse_days(EAST, WEST)}
    body = client.get("/sun-times").json()
    assert set(body) == {"days"}
    assert set(body["days"][0]) == {"date", "sunrise", "sunset", "sunrise_weather", "sunset_weather"}
    assert body["days"][0]["sunrise_weather"] == {"sky": "clear", "label": "맑음", "temp_c": 3.1}


def test_sun_times_unavailable_is_503(client):
    def broken():
        raise SunTimesUnavailable("timeout")

    main.app.dependency_overrides[get_sun_times_service] = lambda: broken
    res = client.get("/sun-times")
    assert res.status_code == 503
    assert res.json()["detail"] == "해돋이 · 해넘이 정보를 잠시 가져올 수 없습니다."
