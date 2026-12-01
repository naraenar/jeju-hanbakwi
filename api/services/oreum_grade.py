"""오름의 난이도 · 탐방 거리 · 탐방 시간을 공공데이터의 숫자(비고 · 면적 · 표고)로 어림합니다.

공공데이터에는 탐방로 길이나 난이도가 없어서, 오름을 "바닥이 원인 언덕"으로 보고 계산합니다.
실제 탐방로(계단 · 둘레길 · 차로 오르는 길)와는 다를 수 있으니, 화면에는 "어림"이라고 보여 줍니다.
규칙을 바꾸면 tests/test_oreum_grade.py 의 예시도 함께 고칩니다.

  반지름 r   = √(면적 ÷ π)                 오름 바닥을 원으로 보았을 때
  가파름     = 비고 ÷ r                     0.3 이면 100m 걸을 때 30m 오르는 꼴
  탐방 거리  = √(r² + 비고²) × 1.5 × 2      기슭→정상 직선 거리에 굽은 길(1.5배)을 더하고 왕복
  탐방 시간  = 거리(km) × 15분 + 오르는 높이 10m 마다 1분 + 내려오는 높이 20m 마다 1분   (5분 단위, 최소 10분)

  난이도 (비고 = 기슭에서 정상까지 실제로 오르는 높이)
    쉬움    비고 80m 미만, 또는 비고 100m 미만이면서 완만함(가파름 0.3 미만)
    어려움  비고 250m 이상, 또는 비고 150m 이상이면서 가파름(가파름 0.35 이상)
    보통    그 밖
    + 표고 800m 이상(한라산 높은 자락)이면 한 단계 올립니다 — 오가는 길이 길고 날씨가 빨리 바뀝니다.
"""

import math

DIFFICULTIES = ["easy", "normal", "hard"]
DIFFICULTY_LABEL = {"easy": "쉬움", "normal": "보통", "hard": "어려움"}

HIGH_ALTITUDE_M = 800


def base_radius(area_m2: float) -> float:
    return math.sqrt(max(area_m2, 0) / math.pi)


def steepness(relative_height: float, area_m2: float) -> float:
    r = base_radius(area_m2)
    return relative_height / r if r > 0 else 0.0


def difficulty_of(relative_height: float, area_m2: float, elevation: float) -> str:
    s = steepness(relative_height, area_m2)
    if relative_height < 80 or (relative_height < 100 and s < 0.3):
        level = 0
    elif relative_height >= 250 or (relative_height >= 150 and s >= 0.35):
        level = 2
    else:
        level = 1
    if elevation >= HIGH_ALTITUDE_M:
        level = min(level + 1, 2)
    return DIFFICULTIES[level]


def trail_km(relative_height: float, area_m2: float) -> float:
    """왕복 탐방 거리(km, 소수 한 자리)"""
    one_way_m = math.hypot(base_radius(area_m2), relative_height) * 1.5
    return round(one_way_m * 2 / 1000, 1)


def trail_minutes(relative_height: float, area_m2: float) -> int:
    """왕복 탐방 시간(분, 5분 단위, 최소 10분)"""
    minutes = trail_km(relative_height, area_m2) * 15 + relative_height / 10 + relative_height / 20
    return max(10, int(round(minutes / 5)) * 5)


def grade(oreum: dict) -> dict:
    """DB 의 오름 한 줄에 계산한 값(difficulty · trail_km · minutes)을 붙여 돌려줍니다."""
    h, a, e = oreum["relative_height"], oreum["area_m2"], oreum["elevation"]
    return {
        **oreum,
        "difficulty": difficulty_of(h, a, e),
        "trail_km": trail_km(h, a),
        "minutes": trail_minutes(h, a),
    }
