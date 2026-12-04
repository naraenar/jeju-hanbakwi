"""리뷰 (docs/api.md 의 리뷰). 모두에게 공개, 완등한 오름에만 한 사람당 하나.

여기서 하는 일:
  · 글자 수 확인(10~500자, 앞뒤 빈칸 빼고)
  · 완등했는지 · 오름이 있는지 확인
  · 쓴 사람의 닉네임 · 아이콘 정하기 — 로그인 계정의 user_metadata 는 사용자가 마음대로 바꿀 수 있어,
    규칙에 맞는 값만 쓰고 아니면 기본값으로 바꿉니다(웹 lib/nickname.ts · lib/profile.ts 와 같은 규칙)
  · DB 칸 이름(author_nickname)을 공개 모양(nickname)으로 바꾸기
"""

import re
from datetime import datetime, timezone

from services.summits import OreumNotFound

BODY_MIN, BODY_MAX = 10, 500
REVIEW_LIST_LIMIT = 100
DEFAULT_NICKNAME = "오롬 친구"
DEFAULT_ICON = "dolharubang"
# 웹 web/src/lib/profile.ts 의 PROFILE_ICONS 와 같은 목록
PROFILE_ICONS = {"dolharubang", "tangerine", "blackpig", "roedeer", "camellia", "sea", "canola", "haenyeo"}
# 웹 web/src/lib/nickname.ts 와 같은 규칙: 2~16자의 한글 · 영문 · 숫자 · _
NICKNAME_RULE = re.compile(r"^[가-힣A-Za-z0-9_]{2,16}$")


class ReviewInvalid(Exception):
    """글자 수가 맞지 않음. str(e) 가 화면에 보여 줄 문구."""


class NotSummited(Exception):
    """완등하지 않은 오름에 리뷰를 쓰려 함."""


class ReviewNotFound(Exception):
    """아직 리뷰를 쓰지 않음."""


def author_of(metadata: dict) -> tuple[str, str]:
    """로그인 계정의 user_metadata → (닉네임, 아이콘). 규칙에 맞지 않으면 기본값."""
    nickname = metadata.get("nickname")
    nickname = nickname.strip() if isinstance(nickname, str) else ""
    icon = metadata.get("profile_icon")
    return (
        nickname if NICKNAME_RULE.match(nickname) else DEFAULT_NICKNAME,
        icon if icon in PROFILE_ICONS else DEFAULT_ICON,
    )


def to_public(row: dict) -> dict:
    """DB 한 줄 → 공개 리뷰 모양"""
    return {
        "id": row["id"],
        "oreum_id": row["oreum_id"],
        "nickname": row["author_nickname"],
        "profile_icon": row["author_icon"],
        "body": row["body"],
        "photos": row.get("photos") or [],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def list_reviews(oreum_id: int, repo) -> list[dict]:
    if repo.get_oreum(oreum_id) is None:
        raise OreumNotFound()
    return [to_public(row) for row in repo.list_reviews(oreum_id, REVIEW_LIST_LIMIT)]


def get_my_review(user_id: str, oreum_id: int, repo) -> dict:
    row = repo.get_review(user_id, oreum_id)
    if row is None:
        raise ReviewNotFound()
    return to_public(row)


def save_review(user_id: str, metadata: dict, oreum_id: int, body: str, repo, now: datetime | None = None) -> dict:
    """쓰기 · 고치기. 처음이면 새로, 있으면 글 · 쓴 사람 표시 · updated_at 만 바꿉니다."""
    text = body.strip()
    if not BODY_MIN <= len(text) <= BODY_MAX:
        raise ReviewInvalid(f"리뷰는 {BODY_MIN}~{BODY_MAX}자로 써 주세요.")
    if repo.get_oreum(oreum_id) is None:
        raise OreumNotFound()
    if not repo.has_summit(user_id, oreum_id):
        raise NotSummited()
    nickname, icon = author_of(metadata)
    fields = {"body": text, "author_nickname": nickname, "author_icon": icon}
    # 처음 쓸 때는 created_at · updated_at 둘 다 DB 시각(기본값)으로 같게 둡니다.
    # 서버 시각을 넣으면 DB 시각과 조금 어긋나 "고친 적 없는데 고쳐진" 리뷰처럼 보이기 때문입니다.
    if repo.get_review(user_id, oreum_id) is not None:
        fields["updated_at"] = (now or datetime.now(timezone.utc)).isoformat()
    return to_public(repo.save_review(user_id, oreum_id, fields))


def delete_review(user_id: str, oreum_id: int, repo) -> None:
    repo.delete_review(user_id, oreum_id)
