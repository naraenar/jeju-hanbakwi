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
