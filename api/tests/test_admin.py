"""관리자 확인 GET /me/admin 과 문지기 require_admin. docs/api.md 의 약속을 지키는지 확인합니다."""

import pytest
from fastapi import HTTPException

import main
from auth import get_current_user, require_admin
from config import settings
from schemas import User

OWNER = "owner@example.com"


@pytest.fixture(autouse=True)
def owner(monkeypatch):
    """PC 의 .env 와 상관없이 주인 관리자를 시험용 이메일로 둡니다."""
    monkeypatch.setattr(settings, "owner_email", OWNER)


def login_as(email: str | None):
    main.app.dependency_overrides[get_current_user] = lambda: User(id="user-a", email=email)


def test_admin_status_needs_login(client):
    assert client.get("/me/admin").status_code == 401


def test_owner_is_admin_without_db_row(client, repo):
    # 대소문자가 달라도 같은 이메일로 봅니다
    login_as("Owner@Example.com")
    assert client.get("/me/admin").json() == {"is_admin": True}


def test_admins_table_member_is_admin(client, repo):
    repo.admins.add("helper@example.com")
    login_as("HELPER@example.com")
    assert client.get("/me/admin").json() == {"is_admin": True}


@pytest.mark.parametrize("email", ["walker@example.com", None, ""])
def test_others_are_not_admin(client, repo, email):
    login_as(email)
    assert client.get("/me/admin").json() == {"is_admin": False}


def test_admins_table_error_means_not_admin(client, repo, monkeypatch):
    # admins 표가 아직 없을 때(마이그레이션 전) 500 이 아니라 false, 주인은 그대로 관리자
    def broken(email):
        raise RuntimeError("Could not find the table 'public.admins'")

    monkeypatch.setattr(repo, "is_admin_email", broken)
    login_as("walker@example.com")
    assert client.get("/me/admin").json() == {"is_admin": False}
    login_as(OWNER)
    assert client.get("/me/admin").json() == {"is_admin": True}


def test_admin_query_ignores_body_and_query(client, repo):
    # 쿼리로 관리자 이메일을 보내도 토큰 주인의 이메일만 봅니다
    login_as("walker@example.com")
    assert client.get("/me/admin", params={"email": OWNER}).json() == {"is_admin": False}


def test_require_admin_blocks_non_admin(repo):
    with pytest.raises(HTTPException) as caught:
        require_admin(User(id="user-a", email="walker@example.com"), repo)
    assert caught.value.status_code == 403
    assert caught.value.detail == "관리자만 쓸 수 있어요."


def test_require_admin_passes_admin(repo):
    user = User(id="user-a", email=OWNER)
    assert require_admin(user, repo) is user


# ---------- 리뷰 지우기 DELETE /admin/reviews/{id} ----------
JPEG = b"\xff\xd8\xff\xe0" + b"jpeg" * 10


def write_review(client, user_id: str, oreum_id: int = 86, photos=()) -> int:
    """user_id 로 로그인해 완등 · 리뷰를 쓰고 리뷰 번호를 돌려줍니다."""
    main.app.dependency_overrides[get_current_user] = lambda: User(id=user_id, email=f"{user_id}@example.com")
    client.put(f"/me/summits/{oreum_id}")
    files = [("photos", (f"p{i}.jpg", data, "image/jpeg")) for i, data in enumerate(photos)]
    response = client.put(f"/me/reviews/{oreum_id}", data={"body": "정상에서 본 분화구가 정말 둥글어요."}, files=files or None)
    assert response.status_code == 200
    return response.json()["id"]


def test_admin_delete_review_needs_admin(client, repo):
    review_id = write_review(client, "user-b")
    main.app.dependency_overrides.pop(get_current_user)
    assert client.delete(f"/admin/reviews/{review_id}").status_code == 401
    # 쓴 사람 본인이라도 관리자가 아니면 403, 리뷰는 그대로
    login_as("user-b@example.com")
    response = client.delete(f"/admin/reviews/{review_id}")
    assert response.status_code == 403
    assert len(repo.reviews) == 1


def test_admin_deletes_anyones_review_with_photos(client, repo):
    review_id = write_review(client, "user-b", photos=[JPEG])
    other_id = write_review(client, "user-c")
    assert len(repo.storage) == 1
    login_as(OWNER)
    assert client.delete(f"/admin/reviews/{review_id}").status_code == 204
    # 그 리뷰 · 사진만 지우고, 다른 리뷰와 완등 기록은 그대로
    assert [r["id"] for r in repo.reviews] == [other_id]
    assert repo.storage == {}
    assert repo.has_summit("user-b", 86)
    # 이미 지운 번호는 404
    response = client.delete(f"/admin/reviews/{review_id}")
    assert response.status_code == 404
    assert response.json() == {"detail": "리뷰를 찾을 수 없습니다."}


def test_admin_from_table_can_delete(client, repo):
    review_id = write_review(client, "user-b")
    repo.admins.add("helper@example.com")
    login_as("helper@example.com")
    assert client.delete(f"/admin/reviews/{review_id}").status_code == 204
    assert repo.reviews == []


# ---------- 관리자 계정 /admin/admins ----------
def test_admin_accounts_need_admin(client, repo):
    assert client.get("/admin/admins").status_code == 401
    login_as("walker@example.com")
    assert client.get("/admin/admins").status_code == 403
    assert client.post("/admin/admins", json={"email": "walker@example.com"}).status_code == 403
    assert repo.admins == set()


def test_add_and_list_admins(client, repo):
    login_as(OWNER)
    assert client.get("/admin/admins").json() == {"owner": OWNER, "admins": []}
    # 대소문자 · 앞뒤 빈칸은 정리해서 저장, 넣은 사람은 토큰 주인
    response = client.post("/admin/admins", json={"email": "  Helper@Example.com "})
    assert response.status_code == 201
    assert response.json()["email"] == "helper@example.com"
    assert response.json()["added_by"] == OWNER
    listed = client.get("/admin/admins").json()
    assert [a["email"] for a in listed["admins"]] == ["helper@example.com"]
    # 넣은 사람은 바로 관리자
    login_as("helper@example.com")
    assert client.get("/me/admin").json() == {"is_admin": True}


@pytest.mark.parametrize("email", ["", "not-an-email", "a@b", "a b@c.com"])
def test_add_admin_rejects_bad_email(client, repo, email):
    login_as(OWNER)
    response = client.post("/admin/admins", json={"email": email})
    assert response.status_code == 422
    assert repo.admins == set()


def test_add_admin_twice_or_owner_is_409(client, repo):
    login_as(OWNER)
    client.post("/admin/admins", json={"email": "helper@example.com"})
    for email in ["HELPER@example.com", OWNER]:
        response = client.post("/admin/admins", json={"email": email})
        assert response.status_code == 409
        assert response.json() == {"detail": "이미 관리자예요."}


def test_remove_admin(client, repo):
    login_as(OWNER)
    client.post("/admin/admins", json={"email": "helper@example.com"})
    client.post("/admin/admins", json={"email": "second@example.com"})
    # 다른 관리자도 뺄 수 있음 (주인만이 아님)
    login_as("second@example.com")
    assert client.delete("/admin/admins/Helper@example.com").status_code == 204
    assert repo.admins == {"second@example.com"}
    # 없는 사람은 404
    assert client.delete("/admin/admins/helper@example.com").status_code == 404


def test_cannot_remove_owner_or_self(client, repo):
    login_as(OWNER)
    client.post("/admin/admins", json={"email": "helper@example.com"})
    login_as("helper@example.com")
    response = client.delete(f"/admin/admins/{OWNER}")
    assert response.status_code == 409
    assert response.json() == {"detail": "주인 관리자는 뺄 수 없어요."}
    response = client.delete("/admin/admins/helper@example.com")
    assert response.status_code == 409
    assert "나 자신" in response.json()["detail"]
    assert repo.admins == {"helper@example.com"}
