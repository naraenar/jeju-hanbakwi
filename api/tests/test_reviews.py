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
    return client.put(f"/me/reviews/{oreum_id}", json={"body": body})


def test_review_writes_need_login(client, repo):
    assert client.get("/me/reviews/86").status_code == 401
    assert client.put("/me/reviews/86", json={"body": GOOD}).status_code == 401
    assert client.delete("/me/reviews/86").status_code == 401


def test_only_summited_oreum_can_be_reviewed(client, repo):
    login_as("user-a")
    response = client.put("/me/reviews/86", json={"body": GOOD})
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
        response = client.put("/me/reviews/86", json={"body": bad})
        assert response.status_code == 422
        assert response.json() == {"detail": "리뷰는 10~500자로 써 주세요."}
    # 경계: 10자 · 500자는 됨, 앞뒤 빈칸은 빼고 저장
    assert client.put("/me/reviews/86", json={"body": "가" * 10}).status_code == 200
    assert client.put("/me/reviews/86", json={"body": "  " + "나" * 500 + "  "}).json()["body"] == "나" * 500


def test_second_write_edits_same_review(client, repo):
    login_as("user-a", {"nickname": "옛이름"})
    first = summit_and_review(client).json()
    login_as("user-a", {"nickname": "새이름"})
    second = client.put("/me/reviews/86", json={"body": "다시 써 본 리뷰예요. 고쳤어요."}).json()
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
