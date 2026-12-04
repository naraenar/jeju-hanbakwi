"""완등 /me/summits. docs/api.md 의 약속을 지키는지 확인합니다."""

import main
from auth import get_current_user
from schemas import User


def login_as(user_id: str):
    """로그인 흉내: 토큰 확인(get_current_user)을 가짜로 바꿔 끼웁니다."""
    main.app.dependency_overrides[get_current_user] = lambda: User(id=user_id, email=f"{user_id}@example.com")


def test_summits_need_login(client, repo):
    assert client.get("/me/summits").status_code == 401
    assert client.put("/me/summits/86").status_code == 401
    assert client.delete("/me/summits/86").status_code == 401
    assert repo.summits == []


def test_mark_and_list_my_summits_recent_first(client, repo):
    login_as("user-a")
    first = client.put("/me/summits/86")
    assert first.status_code == 200
    assert first.json()["oreum_id"] == 86
    assert client.put("/me/summits/214").status_code == 200

    response = client.get("/me/summits")
    assert response.status_code == 200
    assert [s["oreum_id"] for s in response.json()] == [214, 86]   # 최근에 완등한 순


def test_mark_twice_keeps_first_time(client, repo):
    login_as("user-a")
    first = client.put("/me/summits/86").json()
    again = client.put("/me/summits/86").json()
    assert again == first                      # 처음 완등한 때 그대로
    assert len(repo.summits) == 1              # 한 줄만


def test_unknown_oreum_is_404(client, repo):
    login_as("user-a")
    response = client.put("/me/summits/99999")
    assert response.status_code == 404
    assert response.json() == {"detail": "오름을 찾을 수 없습니다."}
    assert repo.summits == []


def test_each_user_sees_and_removes_only_own(client, repo):
    login_as("user-a")
    client.put("/me/summits/86")
    login_as("user-b")
    client.put("/me/summits/86")
    client.put("/me/summits/30")

    # user-b 가 86 을 취소해도 user-a 의 86 은 그대로
    assert client.delete("/me/summits/86").status_code == 204
    assert [s["oreum_id"] for s in client.get("/me/summits").json()] == [30]
    login_as("user-a")
    assert [s["oreum_id"] for s in client.get("/me/summits").json()] == [86]


def test_unmark_not_marked_is_still_204(client, repo):
    login_as("user-a")
    assert client.delete("/me/summits/224").status_code == 204
