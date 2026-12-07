"""관리자 일: 오름 정보 넣기 · 고치기 · 숨기기. docs/api.md 의 "오름 정보 편집".

오름은 지우지 않고 숨깁니다. summits · reviews 가 oreums 를 on delete cascade 로 물고 있어
지우면 사용자의 완등 · 리뷰가 함께 사라지기 때문입니다.
"""

from services.oreum_grade import grade
from services.oreums import AREAS

CITIES = ["제주시", "서귀포시"]

# 제주 섬(마라도 · 우도 포함)을 넉넉히 감싸는 네모. 위도 · 경도를 서로 바꿔 넣는 실수를 막으려는 정도의 확인입니다.
LAT_RANGE = (33.0, 33.7)
LNG_RANGE = (126.0, 127.0)


class OreumInvalid(Exception):
    """규칙에 맞지 않는 입력. 메시지가 화면에 그대로 나갑니다."""


class OreumMissing(Exception):
    """없는 오름 번호"""


def clean_input(data: dict) -> dict:
    """입력을 확인하고 DB 에 넣을 모양으로 다듬습니다. 맞지 않으면 OreumInvalid(이유)."""
    fields = dict(data)
    fields["name"] = fields["name"].strip()
    fields["region"] = fields["region"].strip()
    fields["address"] = fields["address"].strip()
    fields["shape"] = fields["shape"].strip()
    fields["summary"] = fields["summary"].strip()
    fields["description"] = fields["description"].strip()
    # 사진 칸은 빈 글자를 "없음"(null)으로 맞춥니다. 화면은 null 일 때 대체 그림을 씁니다.
    for key in ("image_url", "image_credit", "image_source_url"):
        value = (fields.get(key) or "").strip()
        fields[key] = value or None

    if not 1 <= len(fields["name"]) <= 30:
        raise OreumInvalid("이름은 1~30자로 적어 주세요.")
    if fields["city"] not in CITIES:
        raise OreumInvalid("행정시는 제주시 · 서귀포시 중에서 골라 주세요.")
    if not fields["region"].startswith(fields["city"]):
        raise OreumInvalid("지역은 행정시로 시작해야 해요. (예: 제주시 구좌읍)")
    if fields["area"] not in AREAS:
        raise OreumInvalid("섬 안의 쪽은 동 · 서 · 남 · 북 · 중산간 중에서 골라 주세요.")
    if min(fields["elevation"], fields["relative_height"], fields["area_m2"]) < 0:
        raise OreumInvalid("표고 · 비고 · 면적은 0 이상이어야 해요.")
    if fields["relative_height"] > fields["elevation"]:
        raise OreumInvalid("비고(오르는 높이)는 표고보다 클 수 없어요.")

    lat, lng = fields.get("lat"), fields.get("lng")
    if (lat is None) != (lng is None):
        raise OreumInvalid("위도와 경도는 둘 다 넣거나 둘 다 비워 주세요.")
    if lat is None:
        fields["location_source"] = None
    else:
        if not (LAT_RANGE[0] <= lat <= LAT_RANGE[1] and LNG_RANGE[0] <= lng <= LNG_RANGE[1]):
            raise OreumInvalid("위치가 제주 밖이에요. 위도 33.0~33.7, 경도 126.0~127.0 인지 확인해 주세요.")
        # 관리자가 직접 찍은 위치는 출처가 우리 손이므로 manual 로 남깁니다(OSM 출처 표시와 구분하려고).
        fields["location_source"] = fields.get("location_source") or "manual"

    if len(fields["summary"]) > 100:
        raise OreumInvalid("한 줄 소개는 100자까지 적을 수 있어요.")
    if len(fields["description"]) > 2000:
        raise OreumInvalid("긴 소개는 2000자까지 적을 수 있어요.")
    for key in ("image_url", "image_source_url"):
        if fields[key] is not None and not fields[key].startswith("https://"):
            raise OreumInvalid("사진 주소는 https:// 로 시작해야 해요.")
    return fields


def _admin_view(row: dict) -> dict:
    return {**grade(row), "hidden": bool(row.get("hidden"))}


def list_all(repo) -> list[dict]:
    """숨긴 것까지 모두, 이름 가나다순 (같은 이름은 연번 순 — 누구나 보는 목록과 같은 규칙)"""
    return sorted((_admin_view(o) for o in repo.list_all_oreums()), key=lambda o: (o["name"], o["id"]))


def create(data: dict, repo) -> dict:
    fields = clean_input(data)
    # 연번은 공공데이터 오름현황의 번호라, 새로 넣는 오름은 그 뒤 번호를 씁니다.
    # 관리자 몇 명이 드물게 쓰는 기능이라 동시에 넣어 번호가 겹치는 일은 DB 의 primary key 오류로 막히는 것으로 충분합니다.
    next_id = max((o["id"] for o in repo.list_all_oreums()), default=0) + 1
    repo.insert_oreum({**fields, "id": next_id})
    return _admin_view(repo.get_oreum_any(next_id))


def update(oreum_id: int, data: dict, repo) -> dict:
    if repo.get_oreum_any(oreum_id) is None:
        raise OreumMissing()
    repo.update_oreum(oreum_id, clean_input(data))
    return _admin_view(repo.get_oreum_any(oreum_id))


def set_hidden(oreum_id: int, hidden: bool, repo) -> dict:
    if repo.get_oreum_any(oreum_id) is None:
        raise OreumMissing()
    repo.update_oreum(oreum_id, {"hidden": hidden})
    return _admin_view(repo.get_oreum_any(oreum_id))
