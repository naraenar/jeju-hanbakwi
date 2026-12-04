"""완등 (docs/api.md 의 완등). 오름에 올랐다고 표시하는 스탬프.

여기서 하는 일은 "없는 오름에는 표시하지 않기" 하나뿐이고, 나머지는 repo 가 user_id 조건을 붙여 DB 에 맡깁니다.
"""


class OreumNotFound(Exception):
    """DB 에 없는 오름 번호."""


def list_summits(user_id: str, repo) -> list[dict]:
    return repo.list_summits(user_id)


def mark_summit(user_id: str, oreum_id: int, repo) -> dict:
    """완등 표시. 이미 했으면 처음 표시한 것을 그대로 돌려줍니다. 없는 오름이면 OreumNotFound."""
    if repo.get_oreum(oreum_id) is None:
        raise OreumNotFound()
    return repo.add_summit(user_id, oreum_id)


def unmark_summit(user_id: str, oreum_id: int, repo) -> None:
    """완등 취소. 표시하지 않았던 오름이어도 조용히 끝납니다(두 번 눌러도 같은 결과)."""
    repo.remove_summit(user_id, oreum_id)
