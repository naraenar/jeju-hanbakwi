"""오름 주소. docs/api.md 의 Oreum 약속을 지키는지 확인합니다."""

OREUM_FIELDS = {
    "id", "name", "region", "area", "address", "lat", "lng", "elevation", "relative_height", "shape",
    "minutes", "difficulty", "summary", "description", "image_url", "image_credit", "image_source_url",
    "parking", "toilet", "restricted",
}


def test_oreums_list_is_sorted_by_name(client):
    body = client.get("/oreums").json()
    assert body["total"] == 3
    assert [o["name"] for o in body["items"]] == ["금오름", "다랑쉬오름", "용눈이오름"]
    assert set(body["items"][0]) == OREUM_FIELDS


def test_oreums_empty_db(client, repo):
    repo.oreums = []
    assert client.get("/oreums").json() == {"items": [], "total": 0}


def test_oreum_detail(client):
    body = client.get("/oreums/yongnuni").json()
    assert body["name"] == "용눈이오름"
    assert body["restricted"] is True
    assert body["difficulty"] == "easy"


def test_oreum_404(client):
    missing = client.get("/oreums/no-such-oreum")
    assert missing.status_code == 404
    assert "detail" in missing.json()
