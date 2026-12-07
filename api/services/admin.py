"""관리자인지 판단하는 유일한 곳 (docs/api.md GET /me/admin).

주인 관리자(settings.owner_email)는 DB 를 묻지 않고 늘 관리자입니다.
그래서 admins 표가 아직 없거나 비어도 주인은 관리자 화면에 들어가 다른 관리자를 넣을 수 있습니다.
"""

from config import settings
from schemas import User


def normalize_email(email: str | None) -> str:
    """비교용 이메일: 앞뒤 빈칸을 빼고 소문자로. (구글 이메일은 대소문자를 가리지 않음)"""
    return (email or "").strip().lower()


def is_admin(user: User, repo) -> bool:
    email = normalize_email(user.email)
    if not email:
        return False
    if email == settings.owner_email:
        return True
    return repo.is_admin_email(email)
