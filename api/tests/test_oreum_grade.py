"""난이도 · 탐방 거리 · 시간 규칙 (services/oreum_grade.py). 비고 · 면적 · 표고는 공공데이터의 실제 값입니다."""

from services.oreum_grade import difficulty_of, grade, trail_km, trail_minutes


def test_difficulty_by_climb_height():
    assert difficulty_of(51, 314926, 301.4) == "easy"      # 아부오름: 51m
    assert difficulty_of(119, 522216, 519.3) == "normal"   # 새별오름: 119m, 완만
    assert difficulty_of(227, 800463, 382.4) == "hard"     # 다랑쉬: 227m, 가파름 0.45
    assert difficulty_of(280, 2836857, 334.5) == "hard"    # 군산: 250m 이상


def test_gentle_slope_makes_it_easier():
    # 용눈이오름: 88m 를 오르지만 완만(가파름 0.25)해서 쉬움
    assert difficulty_of(88, 404264, 247.8) == "easy"
    # 같은 높이라도 좁고 가파르면(바닥이 작으면) 보통
    assert difficulty_of(88, 40000, 247.8) == "normal"


def test_high_altitude_goes_up_one_level():
    assert difficulty_of(70, 300000, 500) == "easy"
    assert difficulty_of(70, 300000, 900) == "normal"      # 표고 800m 이상이면 한 단계 위
    assert difficulty_of(300, 2000000, 1169) == "hard"     # 이미 어려움이면 그대로


def test_trail_distance_and_minutes():
    # 다랑쉬: 반지름 약 505m → 왕복 약 1.7km, 60분
    assert trail_km(227, 800463) == 1.7
    assert trail_minutes(227, 800463) == 60
    # 아주 작은 오름도 최소 10분
    assert trail_minutes(5, 1000) == 10
    assert trail_minutes(119, 522216) % 5 == 0


def test_grade_keeps_db_fields_and_adds_computed_ones():
    row = {"id": 1, "name": "다랑쉬", "relative_height": 227, "area_m2": 800463, "elevation": 382.4}
    graded = grade(row)
    assert graded["name"] == "다랑쉬"
    assert graded["difficulty"] == "hard"
    assert {"trail_km", "minutes"} <= set(graded)
