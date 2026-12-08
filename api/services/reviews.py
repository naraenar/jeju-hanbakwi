"""리뷰 (docs/api.md 의 리뷰). 모두에게 공개, 완등한 오름에만 한 사람당 하나.

여기서 하는 일:
  · 글자 수 확인(10~500자, 앞뒤 빈칸 빼고)
  · 완등했는지 · 오름이 있는지 확인
  · 쓴 사람의 닉네임 · 아이콘 정하기 — 로그인 계정의 user_metadata 는 사용자가 마음대로 바꿀 수 있어,
    규칙에 맞는 값만 쓰고 아니면 기본값으로 바꿉니다(웹 lib/nickname.ts · lib/profile.ts 와 같은 규칙)
  · 사진: 종류(JPEG · PNG · WebP) · 크기(1MB) · 장수(3장) 확인, 보관함에 넣고 빠진 사진은 지우기
  · DB 칸 이름(author_nickname) · 사진 경로를 공개 모양(nickname · 사진 주소)으로 바꾸기
"""

import re
import uuid
from datetime import datetime, timezone

from services.summits import OreumNotFound

BODY_MIN, BODY_MAX = 10, 500
REVIEW_LIST_LIMIT = 100
MY_REVIEW_LIMIT = 500   # 오름이 400개 남짓이라 한 사람이 쓸 수 있는 리뷰도 그보다 적음
DEFAULT_NICKNAME = "오롬 친구"
DEFAULT_ICON = "dolharubang"
# 웹 web/src/lib/profile.ts 의 PROFILE_ICONS 와 같은 목록
PROFILE_ICONS = {"dolharubang", "tangerine", "blackpig", "roedeer", "camellia", "sea", "canola", "haenyeo"}
# 웹 web/src/lib/nickname.ts 와 같은 규칙: 2~16자의 한글 · 영문 · 숫자 · _
NICKNAME_RULE = re.compile(r"^[가-힣A-Za-z0-9_]{2,16}$")
PHOTO_MAX_COUNT = 3
PHOTO_MAX_BYTES = 1024 * 1024   # 1MB — 화면이 긴 변 1280px JPEG 로 줄여 보내면 보통 0.2~0.5MB


class ReviewInvalid(Exception):
    """글자 수 · 사진이 규칙에 맞지 않음. str(e) 가 화면에 보여 줄 문구."""


class PhotoUploadFailed(Exception):
    """사진을 보관함에 넣지 못함 (리뷰는 바뀌지 않음)."""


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


def detect_image(data: bytes) -> tuple[str, str] | None:
    """파일 앞부분(매직 넘버)으로 사진 종류를 알아냅니다 → (확장자, 종류). 사진이 아니면 None.
    화면이 보낸 파일 이름 · 종류(Content-Type)는 바꿔 보낼 수 있어 믿지 않습니다."""
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg", "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png", "image/png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp", "image/webp"
    return None


def to_public(row: dict, repo) -> dict:
    """DB 한 줄 → 공개 리뷰 모양 (사진 경로는 누구나 열 수 있는 주소로)"""
    return {
        "id": row["id"],
        "oreum_id": row["oreum_id"],
        "nickname": row["author_nickname"],
        "profile_icon": row["author_icon"],
        "body": row["body"],
        "photos": [repo.photo_url(path) for path in row.get("photos") or []],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def list_reviews(oreum_id: int, repo, limit: int = REVIEW_LIST_LIMIT, offset: int = 0) -> tuple[list[dict], int]:
    """그 오름의 리뷰 한 묶음(최신순)과 전체 개수. 화면은 30개씩 받아 맨 아래에 닿으면 다음 묶음을 받습니다."""
    if repo.get_oreum(oreum_id) is None:
        raise OreumNotFound()
    rows, total = repo.list_reviews(oreum_id, limit, offset)
    return [to_public(row, repo) for row in rows], total


def list_my_reviews(user_id: str, repo) -> list[dict]:
    """내가 쓴 리뷰 전부 (마이페이지 목록). 한 오름에 하나뿐이라 오름 수보다 많아질 수 없어, 넉넉히 끊습니다."""
    return [to_public(row, repo) for row in repo.list_user_reviews(user_id, MY_REVIEW_LIMIT)]


def get_my_review(user_id: str, oreum_id: int, repo) -> dict:
    row = repo.get_review(user_id, oreum_id)
    if row is None:
        raise ReviewNotFound()
    return to_public(row, repo)


def save_review(
    user_id: str,
    metadata: dict,
    oreum_id: int,
    body: str,
    repo,
    keep: list[str] | None = None,
    photos: list[bytes] | None = None,
    now: datetime | None = None,
) -> dict:
    """쓰기 · 고치기. 처음이면 새로, 있으면 글 · 사진 · 쓴 사람 표시 · updated_at 을 바꿉니다.

    keep: 남길 기존 사진 주소(내 리뷰에 있는 것만 인정), photos: 새로 올릴 사진 파일 내용.
    순서: 확인 → 새 사진 올리기 → DB 저장 → 빠진 옛 사진 지우기.
    DB 저장 전에 실패하면 방금 올린 사진을 지워, 보관함에 주인 없는 사진이 남지 않게 합니다.
    """
    keep, photos = keep or [], photos or []
    text = body.strip()
    if not BODY_MIN <= len(text) <= BODY_MAX:
        raise ReviewInvalid(f"리뷰는 {BODY_MIN}~{BODY_MAX}자로 써 주세요.")
    if repo.get_oreum(oreum_id) is None:
        raise OreumNotFound()
    if not repo.has_summit(user_id, oreum_id):
        raise NotSummited()

    existing = repo.get_review(user_id, oreum_id)
    old_paths = (existing or {}).get("photos") or []
    # 남길 사진: 화면이 보낸 주소 중 내 리뷰에 실제로 있는 것만 (남의 사진 주소를 붙일 수 없게)
    kept = [path for path in old_paths if repo.photo_url(path) in keep]
    if len(kept) + len(photos) > PHOTO_MAX_COUNT:
        raise ReviewInvalid(f"사진은 {PHOTO_MAX_COUNT}장까지 올릴 수 있어요.")
    kinds = [detect_image(data) if 0 < len(data) <= PHOTO_MAX_BYTES else None for data in photos]
    if None in kinds:
        raise ReviewInvalid("사진은 1MB 이하의 JPEG · PNG · WebP 만 올릴 수 있어요.")

    uploaded: list[str] = []
    try:
        for data, (ext, content_type) in zip(photos, kinds):
            # 이름은 아무도 짐작 못 하게 무작위로, 폴더는 사람/오름 (탈퇴 · 정리할 때 찾기 쉽게)
            path = f"{user_id}/{oreum_id}/{uuid.uuid4().hex}.{ext}"
            repo.upload_photo(path, data, content_type)
            uploaded.append(path)
    except Exception as error:
        _remove_quietly(repo, uploaded)
        raise PhotoUploadFailed() from error

    nickname, icon = author_of(metadata)
    fields = {"body": text, "author_nickname": nickname, "author_icon": icon, "photos": kept + uploaded}
    # 처음 쓸 때는 created_at · updated_at 둘 다 DB 시각(기본값)으로 같게 둡니다.
    # 서버 시각을 넣으면 DB 시각과 조금 어긋나 "고친 적 없는데 고쳐진" 리뷰처럼 보이기 때문입니다.
    if existing is not None:
        fields["updated_at"] = (now or datetime.now(timezone.utc)).isoformat()
    try:
        saved = repo.save_review(user_id, oreum_id, fields)
    except Exception:
        _remove_quietly(repo, uploaded)
        raise
    _remove_quietly(repo, [path for path in old_paths if path not in kept])
    return to_public(saved, repo)


def delete_review(user_id: str, oreum_id: int, repo) -> None:
    """내 리뷰와 그 사진을 지웁니다."""
    existing = repo.get_review(user_id, oreum_id)
    repo.delete_review(user_id, oreum_id)
    _remove_quietly(repo, (existing or {}).get("photos") or [])


def delete_review_as_admin(review_id: int, repo) -> None:
    """관리자: 번호로 누구의 리뷰든 지웁니다(사진도). 없으면 ReviewNotFound. 관리자 확인은 주소의 require_admin 이 합니다."""
    existing = repo.get_review_by_id(review_id)
    if existing is None:
        raise ReviewNotFound()
    repo.delete_review_by_id(review_id)
    _remove_quietly(repo, existing.get("photos") or [])


def _remove_quietly(repo, paths: list[str]) -> None:
    """사진 지우기. 실패해도 리뷰 저장 · 삭제는 끝난 것으로 둡니다(화면에서는 이미 안 보이는 사진이라)."""
    if not paths:
        return
    try:
        repo.remove_photos(paths)
    except Exception:
        pass
