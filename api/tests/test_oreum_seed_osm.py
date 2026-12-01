"""data/make_oreum_seed.py 의 OpenStreetMap 위치 맞추기 규칙.

틀린 곳에 오름을 찍는 것보다 안 찍는 게 낫기 때문에, "이름 + 높이" 가 맞고 후보가 딱 하나일 때만 씁니다.
"""

import importlib.util
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[2] / "data" / "make_oreum_seed.py"
spec = importlib.util.spec_from_file_location("make_oreum_seed", SCRIPT)
seed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(seed)


def status(name: str, elevation: float) -> dict:
    return {"오름명": name, "표고": str(elevation)}


def peak(lat: float, ele: float) -> dict:
    return {"lat": lat, "lng": 126.5, "ele": ele}


def test_name_and_height_match():
    osm = {"감은이": [peak(33.42, 317.0)]}
    assert seed.find_osm(status("감은이오름", 317.2), osm) == (33.42, 126.5)


def test_height_too_different_is_not_used():
    # 같은 이름이라도 표고가 20m 넘게 다르면 다른 오름으로 봅니다
    osm = {"알": [peak(33.30, 200.0)]}
    assert seed.find_osm(status("알오름", 145.9), osm) is None


def test_two_candidates_are_not_guessed():
    # 이름과 높이가 맞는 곳이 둘이면 어느 쪽인지 모르므로 비워 둡니다
    osm = {"당": [peak(33.30, 300.0), peak(33.45, 305.0)]}
    assert seed.find_osm(status("당오름", 302.0), osm) is None


def test_same_point_listed_twice_counts_once():
    # name 과 name:ko 로 같은 봉우리가 두 번 들어와도 하나로 봅니다
    osm = {"거미": [peak(33.47, 343.0), peak(33.47, 343.0)]}
    assert seed.find_osm(status("거미오름", 340.0), osm) == (33.47, 126.5)


def test_real_snapshot_fills_only_height_matched_oreums():
    rows = seed.build_rows()
    sources = [r["location_source"] for r in rows]
    assert len(rows) == 368
    assert sources.count("public") == 110
    assert sources.count("osm") == 137
    assert sources.count("manual") == 3
    # 위치가 있으면 반드시 출처도 있습니다
    assert all((r["lat"] is None) == (r["location_source"] is None) for r in rows)
