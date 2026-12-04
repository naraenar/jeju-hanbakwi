"""탈퇴 (docs/api.md 의 DELETE /me).

순서가 중요합니다: 구글 연결 끊기 → 계정 지우기.
계정을 먼저 지우면, 구글 연결 끊기가 실패했을 때 다시 시도할 길이 없습니다.
"""

from collections.abc import Callable


class AccountDeleteFailed(Exception):
    """로그인 계정을 지우지 못함 (Supabase 에 닿지 못했거나 거절당함)."""


def delete_account(user_id: str, google_token: str | None, repo, revoke: Callable[[str], bool]) -> bool:
    """계정을 지웁니다. 구글 연결까지 끊었으면 True.

    구글 연결 끊기에 실패해도 탈퇴는 막지 않습니다(막으면 계정을 지울 길이 없어지므로).
    계정을 지우지 못하면 AccountDeleteFailed.
    """
    google_disconnected = bool(google_token) and revoke(google_token)
    try:
        repo.delete_user(user_id)
    except Exception as error:
        raise AccountDeleteFailed() from error
    return google_disconnected
