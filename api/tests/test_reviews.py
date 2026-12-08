"""리뷰 /oreums/{id}/reviews · /me/reviews. docs/api.md 의 약속을 지키는지 확인합니다."""

import main
from auth import get_current_user
from schemas import User
from services.reviews import author_of

GOOD = "정상에서 본 분화구가 정말 둥글어요. 바람이 세요."


def login_as(user_id: str, metadata: dict | None = None):
    """로그인 흉내: 토큰 확인(get_current_user)을 가짜로 바꿔 끼웁니다. metadata 는 로그인 계정의 닉네임 · 아이콘."""
    user = User(id=user_id, email=f"{user_id}@example.com", metadata=metadata or {})
    main.app.dependency_overrides[get_current_user] = lambda: user


def summit_and_review(client, oreum_id=86, body=GOOD):
    client.put(f"/me/summits/{oreum_id}")
    return client.put(f"/me/reviews/{oreum_id}", data={"body": body})


def test_review_writes_need_login(client, repo):
    assert client.get("/me/reviews").status_code == 401
    assert client.get("/me/reviews/86").status_code == 401
    assert client.put("/me/reviews/86", data={"body": GOOD}).status_code == 401
    assert client.delete("/me/reviews/86").status_code == 401


def test_only_summited_oreum_can_be_reviewed(client, repo):
    login_as("user-a")
    response = client.put("/me/reviews/86", data={"body": GOOD})
    assert response.status_code == 409
    assert response.json() == {"detail": "완등한 오름에만 리뷰를 쓸 수 있어요."}
    assert repo.reviews == []


def test_write_review_shows_nickname_and_icon_not_email(client, repo):
    login_as("user-a", {"nickname": "오름산책러", "profile_icon": "haenyeo"})
    response = summit_and_review(client)
    assert response.status_code == 200
    review = response.json()
    assert review["body"] == GOOD
    assert review["nickname"] == "오름산책러"
    assert review["profile_icon"] == "haenyeo"
    assert review["photos"] == []
    # 공개 모양에는 이메일 · 사용자 ID 가 없음
    assert "user_id" not in review and "email" not in str(review)


def test_body_length_rule_10_to_500(client, repo):
    login_as("user-a")
    client.put("/me/summits/86")
    for bad in ["짧아요", "   아홉글자입니다   ", "가" * 501]:
        response = client.put("/me/reviews/86", data={"body": bad})
        assert response.status_code == 422
        assert response.json() == {"detail": "리뷰는 10~500자로 써 주세요."}
    # 경계: 10자 · 500자는 됨, 앞뒤 빈칸은 빼고 저장
    assert client.put("/me/reviews/86", data={"body": "가" * 10}).status_code == 200
    assert client.put("/me/reviews/86", data={"body": "  " + "나" * 500 + "  "}).json()["body"] == "나" * 500


def test_second_write_edits_same_review(client, repo):
    login_as("user-a", {"nickname": "옛이름"})
    first = summit_and_review(client).json()
    login_as("user-a", {"nickname": "새이름"})
    second = client.put("/me/reviews/86", data={"body": "다시 써 본 리뷰예요. 고쳤어요."}).json()
    assert len(repo.reviews) == 1                       # 한 사람당 하나
    assert second["id"] == first["id"]
    assert first["updated_at"] == first["created_at"]   # 처음 쓴 리뷰는 "고친 적 없음"
    assert second["created_at"] == first["created_at"]  # 처음 쓴 때 그대로
    assert second["updated_at"] != first["updated_at"]  # 고친 때만 바뀜
    assert second["nickname"] == "새이름"                # 고칠 때의 닉네임으로
    assert client.get("/me/reviews/86").json()["body"] == "다시 써 본 리뷰예요. 고쳤어요."


def test_public_list_is_newest_first_and_needs_no_login(client, repo):
    login_as("user-a", {"nickname": "첫째"})
    summit_and_review(client)
    login_as("user-b", {"nickname": "둘째"})
    summit_and_review(client)
    main.app.dependency_overrides.pop(get_current_user)   # 로그아웃
    response = client.get("/oreums/86/reviews")
    assert response.status_code == 200
    assert [r["nickname"] for r in response.json()] == ["둘째", "첫째"]
    assert client.get("/oreums/30/reviews").json() == []
    assert client.get("/oreums/99999/reviews").status_code == 404


def test_public_list_in_pages_with_total_count_header(client, repo):
    for n in range(5):
        login_as(f"user-{n}", {"nickname": f"사람{n}"})
        summit_and_review(client)
    main.app.dependency_overrides.pop(get_current_user)

    # 나눠 받기: 최신순으로 2개씩, 전체 개수는 머리글(받은 개수가 아님)
    first = client.get("/oreums/86/reviews?limit=2&offset=0")
    second = client.get("/oreums/86/reviews?limit=2&offset=2")
    last = client.get("/oreums/86/reviews?limit=2&offset=4")
    assert [r["nickname"] for r in first.json()] == ["사람4", "사람3"]
    assert [r["nickname"] for r in second.json()] == ["사람2", "사람1"]
    assert [r["nickname"] for r in last.json()] == ["사람0"]
    assert {first.headers["X-Total-Count"], last.headers["X-Total-Count"]} == {"5"}
    # 끝을 지나면 빈 배열, 개수는 그대로
    beyond = client.get("/oreums/86/reviews?limit=2&offset=10")
    assert beyond.json() == [] and beyond.headers["X-Total-Count"] == "5"
    # 아무것도 안 주면 예전처럼(최대 100개), 리뷰 없는 오름은 0
    assert len(client.get("/oreums/86/reviews").json()) == 5
    assert client.get("/oreums/30/reviews").headers["X-Total-Count"] == "0"
    # 범위 밖 값은 422
    for bad in ["limit=0", "limit=101", "offset=-1"]:
        assert client.get(f"/oreums/86/reviews?{bad}").status_code == 422


def test_total_count_header_is_readable_by_web(client, repo):
    """웹(다른 주소)에서 머리글을 읽으려면 CORS 로 내보내야 합니다"""
    response = client.get("/oreums/86/reviews", headers={"Origin": "http://localhost:3000"})
    assert "x-total-count" in response.headers.get("access-control-expose-headers", "").lower()


def test_my_review_404_and_delete_only_mine(client, repo):
    login_as("user-a")
    assert client.get("/me/reviews/86").status_code == 404
    summit_and_review(client)
    login_as("user-b")
    summit_and_review(client)
    assert client.delete("/me/reviews/86").status_code == 204
    assert client.delete("/me/reviews/86").status_code == 204    # 안 썼어도 204
    login_as("user-a")
    assert client.get("/me/reviews/86").status_code == 200        # user-a 리뷰는 그대로


def test_my_reviews_list_is_only_mine_newest_first(client, repo):
    login_as("user-a")
    assert client.get("/me/reviews").json() == []
    summit_and_review(client, 86)
    summit_and_review(client, 30)
    login_as("user-b")
    summit_and_review(client, 86)
    login_as("user-a")
    response = client.get("/me/reviews")
    assert response.status_code == 200
    assert [r["oreum_id"] for r in response.json()] == [30, 86]   # 나중에 쓴 것이 먼저, user-b 것은 없음
    assert "user_id" not in response.json()[0]


def test_unmark_summit_also_removes_review(client, repo):
    login_as("user-a")
    summit_and_review(client)
    client.delete("/me/summits/86")
    assert client.get("/me/reviews/86").status_code == 404
    assert client.get("/oreums/86/reviews").json() == []


def test_author_of_ignores_bad_metadata():
    # 사용자가 계정 정보를 마음대로 바꿔도 규칙에 맞지 않으면 기본값
    assert author_of({}) == ("오롬 친구", "dolharubang")
    assert author_of({"nickname": "<script>", "profile_icon": "unicorn"}) == ("오롬 친구", "dolharubang")
    assert author_of({"nickname": "가" * 17}) == ("오롬 친구", "dolharubang")
    assert author_of({"nickname": " jeju_walk7 ", "profile_icon": "sea"}) == ("jeju_walk7", "sea")


# ---------- 사진 ----------
JPEG = b"\xff\xd8\xff\xe0" + b"jpeg" * 10
PNG = b"\x89PNG\r\n\x1a\n" + b"png" * 10


def put_with_photos(client, oreum_id=86, body=GOOD, photos=(), keep=()):
    files = [("photos", (f"p{i}.jpg", data, "image/jpeg")) for i, data in enumerate(photos)]
    return client.put(f"/me/reviews/{oreum_id}", data={"body": body, "keep": list(keep)}, files=files or None)


def test_upload_photos_returns_public_urls(client, repo):
    login_as("user-a")
    client.put("/me/summits/86")
    response = put_with_photos(client, photos=[JPEG, PNG])
    assert response.status_code == 200
    urls = response.json()["photos"]
    assert len(urls) == 2 and len(repo.storage) == 2
    assert all(u.startswith("https://storage.test/review-photos/user-a/86/") for u in urls)
    assert urls[0].endswith(".jpg") and urls[1].endswith(".png")   # 종류는 파일 내용으로 알아냄
    # 공개 목록에도 같은 주소
    assert client.get("/oreums/86/reviews").json()[0]["photos"] == urls


def test_photo_rules_count_kind_size(client, repo):
    login_as("user-a")
    client.put("/me/summits/86")
    too_many = put_with_photos(client, photos=[JPEG] * 4)
    assert too_many.status_code == 422
    assert too_many.json() == {"detail": "사진은 3장까지 올릴 수 있어요."}
    for bad in [b"GIF89a not allowed", b"\xff\xd8\xff" + b"x" * (1024 * 1024)]:   # 사진 아님 · 1MB 넘음
        response = put_with_photos(client, photos=[bad])
        assert response.status_code == 422
        assert response.json() == {"detail": "사진은 1MB 이하의 JPEG · PNG · WebP 만 올릴 수 있어요."}
    assert repo.storage == {} and repo.reviews == []


def test_edit_keeps_chosen_photos_and_removes_the_rest(client, repo):
    login_as("user-a")
    client.put("/me/summits/86")
    first = put_with_photos(client, photos=[JPEG, PNG]).json()["photos"]
    # 첫 장만 남기고 새로 한 장 더
    second = put_with_photos(client, keep=[first[0]], photos=[JPEG]).json()["photos"]
    assert len(second) == 2 and second[0] == first[0] and first[1] not in second
    assert len(repo.storage) == 2                                # 빠진 사진은 보관함에서도 지움
    # 남길 사진 2 + 새 사진 2 = 4장이면 거절, 아무것도 바뀌지 않음
    assert put_with_photos(client, keep=second, photos=[JPEG, JPEG]).status_code == 422
    assert client.get("/me/reviews/86").json()["photos"] == second


def test_keep_ignores_photos_not_in_my_review(client, repo):
    login_as("user-b")
    client.put("/me/summits/86")
    others = put_with_photos(client, photos=[JPEG]).json()["photos"]
    login_as("user-a")
    client.put("/me/summits/86")
    mine = put_with_photos(client, keep=others).json()
    assert mine["photos"] == []                                  # 남의 사진은 내 리뷰에 붙지 않음


def test_upload_failure_is_502_and_changes_nothing(client, repo):
    login_as("user-a")
    client.put("/me/summits/86")
    repo.fail_upload = True
    response = put_with_photos(client, photos=[JPEG])
    assert response.status_code == 502
    assert response.json() == {"detail": "사진을 올리지 못했어요. 잠시 뒤 다시 시도해 주세요."}
    assert repo.reviews == [] and repo.storage == {}


def test_delete_review_or_unmark_summit_removes_photos(client, repo):
    login_as("user-a")
    client.put("/me/summits/86")
    put_with_photos(client, photos=[JPEG])
    client.delete("/me/reviews/86")
    assert repo.storage == {}
    put_with_photos(client, photos=[JPEG, PNG])
    client.delete("/me/summits/86")
    assert repo.storage == {} and repo.reviews == []
