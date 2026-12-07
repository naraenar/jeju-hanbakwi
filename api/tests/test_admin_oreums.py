"""관리자 오름 편집 /admin/oreums. docs/api.md 의 "오름 정보 편집" 약속을 지키는지 확인합니다."""

import pytest

import main
from auth import get_current_user
from config import settings
from schemas import User

OWNER = "owner@example.com"


@pytest.fixture(autouse=True)
def owner(monkeypatch):
    monkeypatch.setattr(settings, "owner_email", OWNER)


def login_as(email: str):
    main.app.dependency_overrides[get_current_user] = lambda: User(id="user-a", email=email)


def new_oreum(**changes) -> dict:
    body = {
        "name": "  새오름 ", "city": "제주시", "region": "제주시 조천읍", "area": "동",
        "lat": 33.45, "lng": 126.7, "elevation": 300.0, "relative_height": 90.0, "area_m2": 200000.0,
        "image_url": "", "summary": "한 줄 소개",
    }
    body.update(changes)
    return body


def test_admin_oreums_need_admin(client):
    assert client.get("/admin/oreums").status_code == 401
    login_as("walker@example.com")
    assert client.get("/admin/oreums").status_code == 403
    assert client.post("/admin/oreums", json=new_oreum()).status_code == 403
    assert client.delete("/admin/oreums/86").status_code == 403


def test_create_oreum_gets_next_id_and_grade(client, repo):
    login_as(OWNER)
    res = client.post("/admin/oreums", json=new_oreum())
    assert res.status_code == 201
    made = res.json()
    assert made["id"] == 266                      # 가장 큰 연번(265) + 1
    assert made["name"] == "새오름"                # 앞뒤 빈칸 뺌
    assert made["location_source"] == "manual"    # 관리자가 넣은 위치
    assert made["image_url"] is None              # 빈 글자 → 없음
    assert made["hidden"] is False
    assert made["difficulty"] in ("easy", "normal", "hard")
    # 누구나 보는 목록 · 상세에도 바로 나옴
    assert client.get("/oreums/266").status_code == 200


@pytest.mark.parametrize("changes, reason", [
    ({"name": " "}, "이름"),
    ({"city": "제주"}, "행정시"),
    ({"region": "서귀포시 성산읍"}, "지역"),
    ({"area": "가운데"}, "쪽"),
    ({"relative_height": 400.0}, "비고"),
    ({"area_m2": -1.0}, "0 이상"),
    ({"lng": None}, "둘 다"),
    ({"lat": 126.7, "lng": 33.45}, "제주 밖"),
    ({"summary": "가" * 101}, "100자"),
    ({"image_url": "http://example.com/a.jpg"}, "https://"),
])
def test_create_rejects_bad_input_with_reason(client, repo, changes, reason):
    login_as(OWNER)
    res = client.post("/admin/oreums", json=new_oreum(**changes))
    assert res.status_code == 422
    assert reason in res.json()["detail"]
    assert len(repo.oreums) == 5


def test_no_location_clears_source(client, repo):
    login_as(OWNER)
    made = client.post("/admin/oreums", json=new_oreum(lat=None, lng=None, location_source="osm")).json()
    assert made["lat"] is None and made["location_source"] is None


def test_update_oreum(client, repo):
    login_as(OWNER)
    body = new_oreum(name="다랑쉬오름", region="제주시 구좌읍", location_source="public", parking=True)
    res = client.put("/admin/oreums/86", json=body)
    assert res.status_code == 200
    assert res.json()["name"] == "다랑쉬오름"
    assert res.json()["location_source"] == "public"   # 보낸 출처는 그대로
    assert client.get("/oreums/86").json()["parking"] is True
    assert client.put("/admin/oreums/9999", json=body).status_code == 404


def test_hide_keeps_records_and_restore_brings_back(client, repo):
    repo.summits.append({"user_id": "user-b", "oreum_id": 86, "created_at": "2026-12-01T00:00:00+00:00"})
    login_as(OWNER)

    assert client.delete("/admin/oreums/86").status_code == 204
    assert client.delete("/admin/oreums/86").status_code == 204          # 이미 숨겼어도 그대로
    # 누구나 보는 쪽에서는 사라짐
    assert client.get("/oreums/86").status_code == 404
    assert all(o["id"] != 86 for o in client.get("/oreums").json()["items"])
    # 기록은 남고, 관리자 목록에는 숨김 표시로 남음
    assert len(repo.summits) == 1
    hidden = next(o for o in client.get("/admin/oreums").json()["items"] if o["id"] == 86)
    assert hidden["hidden"] is True

    res = client.post("/admin/oreums/86/restore")
    assert res.status_code == 200 and res.json()["hidden"] is False
    assert client.get("/oreums/86").status_code == 200
    assert client.delete("/admin/oreums/9999").status_code == 404
    assert client.post("/admin/oreums/9999/restore").status_code == 404


def test_hidden_oreum_takes_no_new_summit(client, repo):
    login_as(OWNER)
    client.delete("/admin/oreums/86")
    assert client.put("/me/summits/86").status_code == 404


def test_admin_list_is_by_name_with_all(client, repo):
    login_as(OWNER)
    client.delete("/admin/oreums/30")
    body = client.get("/admin/oreums").json()
    assert body["total"] == 5
    names = [o["name"] for o in body["items"]]
    assert names == sorted(names)
