"""탈퇴 DELETE /me. docs/api.md 의 약속을 지키는지 확인합니다."""

import pytest

import main
from auth import get_current_user
from deps import get_google_revoker
from schemas import User


def login_as(user_id: str):
    """로그인 흉내: 토큰 확인(get_current_user)을 가짜로 바꿔 끼웁니다. (진짜 Supabase 를 부르지 않음)"""
    main.app.dependency_overrides[get_current_user] = lambda: User(id=user_id, email="walker@example.com")


@pytest.fixture
def revoked(client):
    """가짜 구글 연결 끊기. 받은 토큰을 적어 두고, "expired" 는 끊지 못한 것으로 흉내 냅니다."""
    calls: list[str] = []

    def fake_revoke(token: str) -> bool:
        calls.append(token)
        return token != "expired"

    main.app.dependency_overrides[get_google_revoker] = lambda: fake_revoke
    return calls


def test_delete_me_needs_login(client, repo, revoked):
    assert client.delete("/me").status_code == 401
    # 토큰이 틀리면(여기서는 Supabase 설정이 비어 확인할 수 없음) 역시 401, 아무도 지우지 않고 구글도 부르지 않음
    response = client.delete("/me", headers={"Authorization": "Bearer wrong-token", "X-Google-Token": "g"})
    assert response.status_code == 401
    assert repo.deleted_users == []
    assert revoked == []


def test_delete_me_deletes_only_the_token_owner(client, repo, revoked):
    login_as("user-a")
    # 본문이나 쿼리로 다른 사람 ID 를 보내도 토큰 주인만 지웁니다
    response = client.request("DELETE", "/me", params={"user_id": "user-b"}, json={"user_id": "user-b"})
    assert response.status_code == 200
    # 구글 토큰이 없으면 구글은 부르지 않음
    assert response.json() == {"google_disconnected": False}
    assert revoked == []
    assert repo.deleted_users == ["user-a"]


def test_delete_me_disconnects_google_first(client, repo, revoked):
    login_as("user-a")
    response = client.delete("/me", headers={"X-Google-Token": "google-abc"})
    assert response.status_code == 200
    assert response.json() == {"google_disconnected": True}
    assert revoked == ["google-abc"]
    assert repo.deleted_users == ["user-a"]


def test_delete_me_goes_on_when_google_fails(client, repo, revoked):
    login_as("user-a")
    response = client.delete("/me", headers={"X-Google-Token": "expired"})
    # 구글 연결을 끊지 못해도 탈퇴는 진행
    assert response.status_code == 200
    assert response.json() == {"google_disconnected": False}
    assert repo.deleted_users == ["user-a"]


def test_delete_me_failure_is_502(client, repo, revoked):
    login_as("user-a")
    repo.fail_delete = True
    response = client.delete("/me")
    assert response.status_code == 502
    assert "탈퇴를 처리하지 못했습니다" in response.json()["detail"]
    assert repo.deleted_users == []


def test_delete_me_also_removes_review_photos(client, repo, revoked):
    login_as("user-a")
    client.put("/me/summits/86")
    client.put("/me/reviews/86", data={"body": "탈퇴하면 사진도 지워져야 해요."},
               files=[("photos", ("a.jpg", b"\xff\xd8\xff" + b"x" * 20, "image/jpeg"))])
    assert len(repo.storage) == 1
    assert client.delete("/me").status_code == 200
    assert repo.storage == {}
