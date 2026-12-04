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
    """완등 취소. 표시하지 않았던 오름이어도 조용히 끝납니다(두 번 눌러도 같은 결과).
    그 오름의 내 리뷰는 DB 가 함께 지우지만(on delete cascade) 보관함의 사진 파일은 남으므로 여기서 지웁니다."""
    review = repo.get_review(user_id, oreum_id)
    repo.remove_summit(user_id, oreum_id)
    if review and review.get("photos"):
        try:
            repo.remove_photos(review["photos"])
        except Exception:
            pass   # 사진 파일이 남아도 완등 취소는 끝난 것으로 둡니다(화면에서는 이미 안 보임)
