"""관리자인지 판단하고, 관리자 목록을 넣고 빼는 곳 (docs/api.md GET /me/admin · /admin/admins).

주인 관리자(settings.owner_email)는 DB 를 묻지 않고 늘 관리자입니다.
그래서 admins 표가 아직 없거나 비어도 주인은 관리자 화면에 들어가 다른 관리자를 넣을 수 있습니다.
"""

import logging
import re

from config import settings
from schemas import User

log = logging.getLogger(__name__)


def normalize_email(email: str | None) -> str:
    """비교용 이메일: 앞뒤 빈칸을 빼고 소문자로. (구글 이메일은 대소문자를 가리지 않음)"""
    return (email or "").strip().lower()


def is_admin(user: User, repo) -> bool:
    email = normalize_email(user.email)
    if not email:
        return False
    if email == settings.owner_email:
        return True
    try:
        return repo.is_admin_email(email)
    except Exception:
        # admins 표를 읽지 못하면(표를 아직 안 만듦 · DB 오류) 관리자가 아닌 것으로 봅니다.
        # 500 대신 "아님"으로 닫아 두는 쪽이 안전하고, 주인은 위에서 이미 통과했습니다.
        log.exception("admins 표를 읽지 못해 관리자가 아닌 것으로 봅니다")
        return False


# 아주 느슨한 이메일 모양: 빈칸 없이 "무엇@무엇.무엇". 진짜 주소인지는 그 사람이 구글로 로그인할 때 드러납니다.
EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class AdminEmailInvalid(Exception):
    """이메일 모양이 아님."""


class AdminAlready(Exception):
    """이미 관리자(주인 포함)."""


class AdminNotRemovable(Exception):
    """주인 관리자 또는 나 자신이라 뺄 수 없음. message 에 까닭."""


class AdminNotFound(Exception):
    """관리자 목록에 없음."""


def list_admins(repo) -> dict:
    return {"owner": settings.owner_email, "admins": repo.list_admins()}


def add_admin(email: str, by: User, repo) -> dict:
    email = normalize_email(email)
    if not EMAIL_PATTERN.match(email) or len(email) > 254:
        raise AdminEmailInvalid()
    if email == settings.owner_email or repo.is_admin_email(email):
        raise AdminAlready()
    return repo.add_admin(email, normalize_email(by.email))


def remove_admin(email: str, by: User, repo) -> None:
    email = normalize_email(email)
    if email == settings.owner_email:
        raise AdminNotRemovable("주인 관리자는 뺄 수 없어요.")
    if email == normalize_email(by.email):
        raise AdminNotRemovable("나 자신은 뺄 수 없어요. 다른 관리자에게 부탁해 주세요.")
    if not repo.is_admin_email(email):
        raise AdminNotFound()
    repo.remove_admin(email)
