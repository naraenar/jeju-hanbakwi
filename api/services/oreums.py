"""오름 일: 목록 거르기 · 상세 · 난이도별 코스 묶기.

DB 에서 받은 오름에 난이도 · 거리 · 시간을 붙이고(oreum_grade.grade), 화면이 원하는 모양으로 정리합니다.
오름은 수백 곳이라 DB 에서 한 번에 받아 파이썬에서 거릅니다.
"""

from services.oreum_grade import DIFFICULTIES, DIFFICULTY_LABEL, grade

AREAS = ["동", "서", "남", "북", "중산간"]

# 코스 단계마다 화면에 보여 줄 설명 (규칙은 oreum_grade.py 맨 위 설명과 같습니다)
LEVEL_GUIDE = {
    "easy": "기슭에서 80m 안쪽만 오르거나, 완만하게 100m 안쪽을 오르는 오름. 산책하듯 처음 오르기 좋아요.",
    "normal": "쉬움과 어려움 사이. 숨이 조금 차지만 한 시간 안팎이면 다녀와요.",
    "hard": "250m 넘게 오르거나, 150m 넘게 가파르게 오르는 오름. 표고 800m 넘는 한라산 자락은 한 단계 올렸어요.",
}


def _normalize(text: str) -> str:
    """검색 비교용: 빈칸과 '오름' 글자를 빼고 소문자로 (웹의 검색 규칙과 같음)"""
    return text.replace(" ", "").replace("오름", "").lower()


def list_oreums(repo, q: str = "", area: str | None = None, difficulty: str | None = None) -> list[dict]:
    """조건에 맞는 오름(이름 가나다순). 검색어가 있으면 이름이 맞는 곳 먼저, 그다음 지역이 맞는 곳."""
    # 파이썬의 글자 비교는 한글을 가나다순으로 놓습니다. (같은 이름은 연번 순)
    oreums = sorted((grade(o) for o in repo.list_oreums()), key=lambda o: (o["name"], o["id"]))
    if area:
        oreums = [o for o in oreums if o["area"] == area]
    if difficulty:
        oreums = [o for o in oreums if o["difficulty"] == difficulty]

    keyword = _normalize(q)
    if keyword:
        by_name = [o for o in oreums if keyword in _normalize(o["name"])]
        by_region = [o for o in oreums if o not in by_name and keyword in _normalize(o["region"] + o["address"])]
        oreums = by_name + by_region
    return oreums


def get_oreum(repo, oreum_id: int) -> dict | None:
    oreum = repo.get_oreum(oreum_id)
    return grade(oreum) if oreum else None


def courses(repo) -> list[dict]:
    """난이도 단계 → 섬 안의 쪽 → 오름(짧게 걸리는 순). 처음엔 쉬움부터 차례로 올라가 보라는 뜻의 묶음입니다."""
    oreums = [grade(o) for o in repo.list_oreums()]
    levels = []
    for level in DIFFICULTIES:
        in_level = [o for o in oreums if o["difficulty"] == level]
        areas = []
        for area in AREAS:
            picked = sorted((o for o in in_level if o["area"] == area), key=lambda o: (o["minutes"], o["name"]))
            if picked:
                areas.append({"area": area, "oreums": [_brief(o) for o in picked]})
        levels.append({
            "difficulty": level,
            "label": DIFFICULTY_LABEL[level],
            "guide": LEVEL_GUIDE[level],
            "total": len(in_level),
            "areas": areas,
        })
    return levels


def _brief(o: dict) -> dict:
    return {
        "id": o["id"],
        "name": o["name"],
        "region": o["region"],
        "relative_height": o["relative_height"],
        "trail_km": o["trail_km"],
        "minutes": o["minutes"],
        "has_location": o["lat"] is not None,
    }
