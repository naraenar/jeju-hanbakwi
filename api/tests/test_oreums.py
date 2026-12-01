"""오름 주소. docs/api.md 의 Oreum 약속을 지키는지 확인합니다."""

OREUM_FIELDS = {
    "id", "name", "city", "region", "area", "address", "lat", "lng", "location_source", "elevation", "relative_height", "area_m2",
    "shape", "summary", "description", "image_url", "image_credit", "image_source_url", "parking", "toilet",
    "restricted", "difficulty", "trail_km", "minutes",
}


def test_oreums_list_all_sorted_by_name(client):
    body = client.get("/oreums").json()
    assert body["total"] == 5
    assert [o["name"] for o in body["items"]] == ["금오름", "다랑쉬", "새별오름", "알오름", "용눈이오름"]
    assert set(body["items"][0]) == OREUM_FIELDS


def test_oreum_without_location_is_still_listed(client):
    al = next(o for o in client.get("/oreums").json()["items"] if o["name"] == "알오름")
    assert al["lat"] is None and al["lng"] is None
    assert al["location_source"] is None
    assert al["parking"] is None


def test_oreum_location_source_passes_through(client, repo):
    # OSM 에서 채운 위치는 화면이 출처를 보여 줘야 하므로 그대로 내려갑니다
    repo.oreums[0]["location_source"] = "osm"
    oid = repo.oreums[0]["id"]
    assert client.get(f"/oreums/{oid}").json()["location_source"] == "osm"


def test_oreums_filter_by_difficulty_and_area(client):
    hard = client.get("/oreums", params={"difficulty": "hard"}).json()
    assert {o["name"] for o in hard["items"]} == {"금오름", "다랑쉬"}
    east_easy = client.get("/oreums", params={"difficulty": "easy", "area": "동"}).json()
    assert {o["name"] for o in east_easy["items"]} == {"용눈이오름", "알오름"}
    assert client.get("/oreums", params={"difficulty": "extreme"}).status_code == 422


def test_oreums_search_name_first_then_region(client):
    # "애월" 은 이름에는 없고 지역에만 있음
    assert [o["name"] for o in client.get("/oreums", params={"q": "애월"}).json()["items"]] == ["새별오름"]
    # "오름" 글자와 빈칸은 무시: "용눈이 오름" = "용눈이"
    assert [o["name"] for o in client.get("/oreums", params={"q": "용눈이 오름"}).json()["items"]] == ["용눈이오름"]
    assert client.get("/oreums", params={"q": "없는오름이름"}).json() == {"items": [], "total": 0}


def test_oreums_empty_db(client, repo):
    repo.oreums = []
    assert client.get("/oreums").json() == {"items": [], "total": 0}


def test_oreum_detail_has_computed_values(client):
    body = client.get("/oreums/86").json()
    assert body["name"] == "다랑쉬"
    assert body["difficulty"] == "hard"
    assert body["trail_km"] == 1.7 and body["minutes"] == 60


def test_oreum_404(client):
    missing = client.get("/oreums/9999")
    assert missing.status_code == 404
    assert "detail" in missing.json()
    assert client.get("/oreums/darangshi").status_code == 422   # id 는 숫자


def test_oreum_courses_grouped_by_level_then_area(client):
    levels = client.get("/oreum-courses").json()["levels"]
    assert [lv["difficulty"] for lv in levels] == ["easy", "normal", "hard"]
    assert [lv["total"] for lv in levels] == [2, 1, 2]
    easy = levels[0]
    assert easy["label"] == "쉬움" and easy["guide"]
    assert [a["area"] for a in easy["areas"]] == ["동"]
    # 같은 쪽 안에서는 짧게 걸리는 순서
    minutes = [o["minutes"] for o in easy["areas"][0]["oreums"]]
    assert minutes == sorted(minutes)
    al = next(o for o in easy["areas"][0]["oreums"] if o["name"] == "알오름")
    assert al["has_location"] is False
    hard_areas = [a["area"] for a in levels[2]["areas"]]
    assert hard_areas == ["동", "서"]   # 동 · 서 · 남 · 북 · 중산간 순서
