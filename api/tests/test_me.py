"""탈퇴 DELETE /me. docs/api.md 의 약속을 지키는지 확인합니다."""

import main
from auth import get_current_user
from schemas import User


def login_as(user_id: str):
    """로그인 흉내: 토큰 확인(get_current_user)을 가짜로 바꿔 끼웁니다. (진짜 Supabase 를 부르지 않음)"""
    main.app.dependency_overrides[get_current_user] = lambda: User(id=user_id, email="walker@example.com")


def test_delete_me_needs_login(client, repo):
    assert client.delete("/me").status_code == 401
    # 토큰이 틀리면(여기서는 Supabase 설정이 비어 확인할 수 없음) 역시 401, 아무도 지우지 않음
    response = client.delete("/me", headers={"Authorization": "Bearer wrong-token"})
    assert response.status_code == 401
    assert repo.deleted_users == []


def test_delete_me_deletes_only_the_token_owner(client, repo):
    login_as("user-a")
    # 본문이나 쿼리로 다른 사람 ID 를 보내도 토큰 주인만 지웁니다
    response = client.request("DELETE", "/me", params={"user_id": "user-b"}, json={"user_id": "user-b"})
    assert response.status_code == 204
    assert response.content == b""
    assert repo.deleted_users == ["user-a"]


def test_delete_me_failure_is_502(client, repo):
    login_as("user-a")
    repo.fail_delete = True
    response = client.delete("/me")
    assert response.status_code == 502
    assert "탈퇴를 처리하지 못했습니다" in response.json()["detail"]
    assert repo.deleted_users == []
