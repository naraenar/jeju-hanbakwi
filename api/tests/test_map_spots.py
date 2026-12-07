"""지도 추천 GET /map-spots 와 관리자 편집 /admin/map-spots. docs/api.md 의 "지도 추천" 약속을 지키는지 확인합니다."""

import pytest

import main
from auth import get_current_user
from config import settings
from deps import get_chat_model
from schemas import User
from services.gemini import GeminiUnavailable
from services.map_spots import DraftFailed, read_draft

OWNER = "owner@example.com"


@pytest.fixture(autouse=True)
def owner(monkeypatch):
    monkeypatch.setattr(settings, "owner_email", OWNER)


def login_as(email: str):
    main.app.dependency_overrides[get_current_user] = lambda: User(id="user-a", email=email)


def spot(**changes) -> dict:
    body = {"art": "horse", "oreum_id": 214, "tag": " 말 구경 ", "title": "새별오름에서 말 봐요",
            "body": "초원에서 말이 풀을 뜯어요.", "tip": "왕복 40분쯤"}
    body.update(changes)
    return body


def test_public_list_needs_no_login_and_skips_hidden_oreums(client, repo):
    res = client.get("/map-spots")
    assert res.status_code == 200
    assert [m["art"] for m in res.json()] == ["grass", "plane"]
    repo.oreums[0]["hidden"] = True   # 다랑쉬(86) 숨김 → 비행기 추천 빠짐
    assert [m["art"] for m in client.get("/map-spots").json()] == ["grass"]


def test_admin_map_spots_need_admin(client):
    assert client.get("/admin/map-spots").status_code == 401
    login_as("walker@example.com")
    assert client.get("/admin/map-spots").status_code == 403
    assert client.post("/admin/map-spots", json=spot()).status_code == 403
    assert client.post("/admin/map-spots/draft", json={"art": "grass", "oreum_id": 224}).status_code == 403


def test_create_update_delete(client, repo):
    login_as(OWNER)
    res = client.post("/admin/map-spots", json=spot())
    assert res.status_code == 201
    made = res.json()
    assert made["tag"] == "말 구경"   # 앞뒤 빈칸 뺌
    assert made["id"] == 3

    res = client.put(f"/admin/map-spots/{made['id']}", json=spot(art="camellia", title="동백 보러 가요"))
    assert res.status_code == 200 and res.json()["art"] == "camellia"
    assert any(m["title"] == "동백 보러 가요" for m in client.get("/map-spots").json())

    assert client.delete(f"/admin/map-spots/{made['id']}").status_code == 204
    assert client.delete(f"/admin/map-spots/{made['id']}").status_code == 404
    assert client.put("/admin/map-spots/999", json=spot()).status_code == 404


@pytest.mark.parametrize("changes, reason", [
    ({"tag": "  "}, "이름표"),
    ({"title": "가" * 41}, "제목"),
    ({"body": "가" * 161}, "설명"),
    ({"tip": ""}, "한마디"),
    ({"oreum_id": 9999}, "오름"),
])
def test_rejects_bad_input(client, repo, changes, reason):
    login_as(OWNER)
    res = client.post("/admin/map-spots", json=spot(**changes))
    assert res.status_code == 422
    assert reason in res.json()["detail"]


def test_hidden_oreum_cannot_be_picked(client, repo):
    login_as(OWNER)
    client.delete("/admin/oreums/214")
    assert client.post("/admin/map-spots", json=spot()).status_code == 422


def test_only_one_plane(client, repo):
    login_as(OWNER)
    res = client.post("/admin/map-spots", json=spot(art="plane"))
    assert res.status_code == 409
    assert res.json()["detail"] == "비행기는 하나만 둘 수 있어요."
    # 억새(1)를 비행기로 바꾸는 것도 막음, 비행기(2) 자신은 그대로 고칠 수 있음
    assert client.put("/admin/map-spots/1", json=spot(art="plane")).status_code == 409
    assert client.put("/admin/map-spots/2", json=spot(art="plane", oreum_id=30)).status_code == 200


def test_draft_gives_ai_only_db_facts_and_trims(client, repo):
    asked = {}

    def fake_gemini(system, contents):
        asked["system"], asked["prompt"] = system, contents[0]["parts"][0]["text"]
        long_body = "가" * 300
        return {"text": f'좋아요!\n```json\n{{"tag": "억새", "title": "용눈이 가요", "body": "{long_body}", "tip": "1시간"}}\n```', "sources": []}

    main.app.dependency_overrides[get_chat_model] = lambda: fake_gemini
    login_as(OWNER)
    res = client.post("/admin/map-spots/draft", json={"art": "grass", "oreum_id": 224})
    assert res.status_code == 200
    assert res.json()["tag"] == "억새"
    assert len(res.json()["body"]) == 160
    assert "용눈이오름" in asked["prompt"] and "억새" in asked["prompt"]
    assert "JSON" in asked["system"]
    assert repo.map_spots[-1]["id"] == 2   # 저장하지 않음


def test_draft_errors(client, repo):
    login_as(OWNER)

    def down(system, contents):
        raise GeminiUnavailable("x")

    main.app.dependency_overrides[get_chat_model] = lambda: down
    res = client.post("/admin/map-spots/draft", json={"art": "grass", "oreum_id": 224})
    assert res.status_code == 503
    assert res.json()["detail"] == "AI 초안을 만들지 못했어요. 직접 적어 주세요."

    main.app.dependency_overrides[get_chat_model] = lambda: (lambda s, c: {"text": "모르겠어요", "sources": []})
    assert client.post("/admin/map-spots/draft", json={"art": "grass", "oreum_id": 224}).status_code == 502
    assert client.post("/admin/map-spots/draft", json={"art": "grass", "oreum_id": 9999}).status_code == 404


@pytest.mark.parametrize("text", ["{}", '{"tag": "a"}', "[1, 2]", "{깨진 json}"])
def test_read_draft_rejects_incomplete(text):
    with pytest.raises(DraftFailed):
        read_draft(text)

def test_canola_is_a_spot_art(client, repo):
    """유채꽃도 고를 수 있는 그림 (013 의 DB 제약과 같게)."""
    login_as(OWNER)
    res = client.post("/admin/map-spots", json=spot(art="canola", title="유채꽃 보러 가요"))
    assert res.status_code == 201 and res.json()["art"] == "canola"
    assert client.post("/admin/map-spots", json=spot(art="tulip")).status_code == 422


def test_crater_is_a_spot_art(client, repo):
    """분화구도 고를 수 있는 그림 (014 의 DB 제약과 같게)."""
    login_as(OWNER)
    res = client.post("/admin/map-spots", json=spot(art="crater", title="분화구 둘레 걸어요"))
    assert res.status_code == 201 and res.json()["art"] == "crater"


def test_draft_prompt_follows_chosen_art(client, repo):
    """AI 초안은 고른 그림(주제)을 따라 씁니다: 요청 첫 줄에 주제, 시스템 예시는 한 주제(억새)에 쏠리지 않게."""
    asked = {}

    def fake_gemini(system, contents):
        asked["system"], asked["prompt"] = system, contents[0]["parts"][0]["text"]
        return {"text": '{"tag": "분화구 산책 추천", "title": "새별오름에 분화구 보러 가요", "body": "둘레를 걸어요.", "tip": "왕복 40분"}', "sources": []}

    main.app.dependency_overrides[get_chat_model] = lambda: fake_gemini
    login_as(OWNER)
    assert client.post("/admin/map-spots/draft", json={"art": "crater", "oreum_id": 224}).status_code == 200
    assert asked["prompt"].startswith("추천 주제: 분화구.")
    assert "억새" not in asked["system"]
